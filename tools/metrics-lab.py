"""Reproduce teaching diagnostics with Python 3.10+ and the CSV extracts listed in docs/labs/METRICS-LAB.md."""
import csv
import math
import sys
from collections import defaultdict
from itertools import combinations
from pathlib import Path
from statistics import mean, variance, NormalDist
from zipfile import ZipFile

folder = Path(sys.argv[1])
def read(name):
    with (folder / name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def show(name, *values):
    print(name, *(round(x, 6) if isinstance(x, float) else x for x in values))

def cov(x, y):
    a, b = mean(x), mean(y)
    return mean((i-a)*(j-b) for i,j in zip(x,y, strict=True))

def lm(x, y, w):
    def avg(v):
        return sum(a*b for a,b in zip(v,w, strict=True))/sum(w)
    mx, my = avg(x), avg(y)
    slope = avg([(i-mx)*(j-my) for i,j in zip(x,y)])/avg([(i-mx)**2 for i in x])
    return my-mx*slope, slope

def training():
    rows = read('lalonde.csv')
    # Descriptive restandardization, not an unconfoundedness claim.
    means = {}
    for t in (0,1):
        group = [r for r in rows if int(r['treat'])==t]
        for z in (0,1):
            v = [float(r['re78']) for r in group if int(r['nodegree'])==z]
            means[t,z] = len(v)/len(group), mean(v)
    for t in (0,1):
        show('standardize to group', t, sum(means[t,z][0]*(means[1,z][1]-means[0,z][1]) for z in (0,1)))
    p = mean(int(r['treat']) for r in rows)
    q = mean(int(r['nodegree']) for r in rows)
    # Independent resampling from these two empirical marginals, select on OR.
    show('collider: before, selected covariance', 0, p*q/(p+q-p*q)-p*q/(p+q-p*q)**2)

def schooling():
    rows = read('card.csv')
    x,y,a,z,w = [[float(r[k]) for r in rows] for k in ('educ','lwage','age','nearc4','weight')]
    def residual(v):
        b,c = lm(a,v,w)
        return [s-b-c*t for s,t in zip(v,a)]
    rx,ry = residual(x),residual(y)
    b = lm(rx,ry,w)[1]
    short = lm(x,y,w)[1]
    gamma = lm(a,[v-b*u for u,v in zip(x,y)],w)[1]
    bias = gamma*lm(x,a,w)[1]
    assert abs(short-b-bias)<1e-10
    show('short, partial, difference, unweighted residual fit',short,b,bias,lm(rx,ry,[1]*len(x))[1])
    def diff(v):
        return mean(t for t,s in zip(v,z) if s)-mean(t for t,s in zip(v,z) if not s)
    fs,rf=diff(x),diff(y)
    show('first, reduced, Wald, first minus 0.05',fs,rf,rf/fs,rf/(fs-.05))
    def ar(beta):
        groups=[[v-beta*u for u,v,s in zip(x,y,z) if s==g] for g in (0,1)]
        return (rf-beta*fs)**2/sum(variance(v)/len(v) for v in groups)
    show('AR robust Wald statistics at 0, .1, .2',*[ar(t) for t in (0,.1,.2)])

def adoption():
    rows=read('castle.csv')
    years={r['sid']:int(r['year']) for r in rows if int(r['lag0'])}
    # Explicitly use the event indicator, not the source's separate post definition.
    panel={(r['sid'],int(r['year'])):float(r['l_homicide']) for r in rows}
    groups=defaultdict(list)
    for sid in sorted({r['sid'] for r in rows}):
        groups[years.get(sid,0)].append(sid)
    def delta(g,t,base,level=False):
        f=math.exp if level else float
        return mean(f(panel[i,t])-f(panel[i,base]) for i in groups[g])
    def did(g,t,base,level=False):
        return delta(g,t,base,level)-delta(0,t,base,level)
    show('cohorts',dict((k,len(v)) for k,v in sorted(groups.items())))
    show('2006 relative to 2005',*[did(2006,t,2005) for t in (2003,2004,2006,2007)])
    show('2006 level comparison',did(2006,2006,2005,True))
    def component(g,t,u):
        changes=lambda year: [panel[i,year]-panel[i,2005] for i in groups[g]]
        return cov(changes(t),changes(u))/(len(groups[g])-1)
    a,b,c=[sum(component(g,t,u) for g in (0,2006)) for t,u in [(2003,2003),(2003,2004),(2004,2004)]]
    x,y=(did(2006,t,2005) for t in (2003,2004))
    assert a*c>b*b
    show('pretrend quadratic form (independent states)',(c*x*x-2*b*x*y+a*y*y)/(a*c-b*b))
    credit=read('credit_cards.csv')
    show('credit observations, late April, late September',len(credit),
         *(sum(r[k]=='TRUE' for r in credit) for k in ('LateApril','LateSept')))
    clean=did(2007,2007,2006)
    contaminated=delta(2007,2007,2006)-delta(2006,2007,2006)
    assert abs(clean-contaminated-did(2006,2007,2006))<1e-10
    show('2007 vs never, early, weighted event zero',clean,contaminated,
         sum(len(v)*did(g,g,g-1) for g,v in groups.items() if g)/len(years))
    # Mechanical two-period feedback term, not a causal test.
    ids=list(groups[0])+list(years)
    initial=[panel[i,2004]-panel[i,2003] for i in ids]
    future=[int(years.get(i)==2005) for i in ids]
    show('lead covariance and within contribution',cov(initial,future),-cov(initial,future)/2)

def discontinuity():
    rows=[r for r in read('gov_transfers.csv') if all(v not in ('','NA') for v in r.values())]
    show('complete cases',len(rows))
    scores=[float(r['Income_Centered']) for r in read('gov_transfers_density.csv')]
    show('density counts left/right .001',sum(-.001<=t<0 for t in scores),sum(0<=t<.001 for t in scores))
    for h,hole in [(.01,0),(.01,.001),(.015,0)]:
        def side(left):
            sample=[r for r in rows if (float(r['Income_Centered'])<0)==left and hole<=abs(float(r['Income_Centered']))<h]
            x=[float(r['Income_Centered']) for r in sample]
            a,b,c=len(x),sum(x),sum(t*t for t in x)
            weights=[(c-b*t)/(a*c-b*b) for t in x]
            assert abs(sum(weights)-1)<1e-9 and abs(sum(u*v for u,v in zip(x,weights)))<1e-9
            out=[]
            for key in ('Support','Participation','Education','Age'):
                y=[float(r[key]) for r in sample]
                alpha,beta=lm(x,y,[1]*a)
                assert abs(alpha-sum(u*v for u,v in zip(y,weights)))<1e-8
                out.append((alpha,sum((w*(v-alpha-beta*t))**2 for w,v,t in zip(weights,y,x))))
            return out
        pairs=list(zip(side(True),side(False)))
        jumps=[l[0]-r[0] for l,r in pairs]
        show('left-right',h,hole,*jumps,jumps[0]/jumps[1])
        if not hole and h==.01:
            for name,j,(l,r) in zip(['education','age'],jumps[2:],pairs[2:]):
                margin=1.96*math.sqrt(l[1]+r[1])
                show(name,'HC0 pointwise',j-margin,j+margin)
                adjusted=NormalDist().inv_cdf(1-.05/(2*2))*math.sqrt(l[1]+r[1])
                show(name,'HC0 Bonferroni',j-adjusted,j+adjusted)

def retirement():
    rows=read('rcp.csv')
    for h in (4,7,10):
        def side(positive):
            group=[r for r in rows if 0<abs(int(r['elig_year']))<h and (int(r['elig_year'])>0)==positive]
            x=[int(r['elig_year']) for r in group]
            w=[1-abs(t)/h for t in x]
            def intercept(key,fn):
                return lm(x,[fn(float(r[key])) for r in group],w)[0]
            return intercept('retired',float),intercept('cn',math.log)
        (d,y),(d0,y0)=side(True),side(False)
        show('retirement',h,d-d0,y-y0,(y-y0)/(d-d0))

def donors():
    panel=defaultdict(dict)
    for r in read('organ_donations.csv'):
        panel[r['State']][int(r['Quarter_Num'])]=float(r['Rate'])
    # Best convex mix with at most two donors. Resolve ties by state name.
    def fit(target,exclude=()):
        def gap(i,j,t):
            return panel[i][t]-panel[j][t]
        def pair(i,j):
            x=[gap(i,j,t) for t in (1,2,3)]
            y=[gap(target,j,t) for t in (1,2,3)]
            den=sum(t*t for t in x)
            w=max(0,min(1,sum(a*b for a,b in zip(x,y))/den)) if den else 0
            err=[gap(target,j,t)-w*gap(i,j,t) for t in range(1,7)]
            rms=lambda v: math.sqrt(mean(t*t for t in v))
            return rms(err[:3]),i,j,w,rms(err[3:]),mean(err[3:])
        return min(pair(i,j) for i,j in combinations(sorted(set(panel)-{target,'California',*exclude}),2))
    pre,i,j,w,post,e=fit('California')
    show('California',pre,i,j,w,post,e)
    show('leave one out',fit('California',[i])[-1],fit('California',[j])[-1])
    fake=[fit(state) for state in panel if state!='California']
    show('placebos above observed RMS ratio',sum(v[4]*pre>=post*v[0] for v in fake),len(fake))

def pricing():
    with ZipFile(folder/'factors.zip') as z:
        rows=[list(map(float,r[1:4])) for r in csv.reader(z.read(z.namelist()[0]).decode('latin1').splitlines())
              if r and len(r[0])==6 and '200001'<=r[0]<='202012']
    assert len(rows)==252
    m,s,h=([r[j]/100 for r in rows] for j in range(3))
    # Two zero-cost portfolios and one market exposure; M=1-b*m.
    a,c=mean(s),mean(h)
    d,e=mean(i*j for i,j in zip(s,m)),mean(i*j for i,j in zip(h,m))
    init=(a*d+c*e)/(d*d+e*e)
    u,v=([x*(1-init*f) for x,f in zip(y,m)] for y in (s,h))
    def hac(x,y):
        val=cov(x,y)
        mx,my=mean(x),mean(y)
        for lag in range(1,4):
            val+=(1-lag/4)*sum((x[i]-mx)*(y[i-lag]-my)+(y[i]-my)*(x[i-lag]-mx) for i in range(lag,len(x)))/len(x)
        return val
    A,B,C=hac(u,u),hac(u,v),hac(v,v)
    assert A*C>B*B
    def inner(x,y,r,t):
        return (C*x*r-B*(x*t+y*r)+A*y*t)/(A*C-B*B)
    b=inner(d,e,a,c)/inner(d,e,d,e)
    p,q=a-d*b,c-e*b
    assert abs(inner(d,e,p,q))<1e-9
    show('identity, HAC, errors, J (nominal df=1)',init,b,p,q,len(m)*inner(p,q,p,q))

for check in (training,schooling,adoption,discontinuity,retirement,donors,pricing):
    check()
