"""Python 3.10+. Supply the French three-factor zip used in METRICS-LAB."""
from statistics import NormalDist, mean, stdev, covariance as cov, variance, correlation
from math import sqrt, prod, isclose, exp, log
from zipfile import ZipFile
import sys, csv

def out(group,*xs):
    print(group,*(round(x,6) for x in xs))

with ZipFile(sys.argv[1]) as z:
    rows=[list(map(float,r[1:5])) for r in csv.reader(z.read(z.namelist()[0]).decode('latin1').splitlines()) if r and len(r[0])==6 and '200001'<=r[0]<='202012']
assert len(rows)==252
m,s,h,f=([r[i]/100 for r in rows] for i in range(4))
def blend(x,y,w):
    return [w*a+(1-w)*b for a,b in zip(x,y,strict=True)]
def minvar(x,y,rho=1):
    a,b,c=variance(x),variance(y),rho*cov(x,y)
    assert a*b>c*c
    return (b-c)/(a+b-2*c)
w=minvar(s,h)
v=blend(s,h,w)
assert abs(cov(s,v)-cov(h,v))<1e-12
out('SH',w,minvar(s,h,.5),mean(v),stdev(v),cov(s,h)/stdev(s)/stdev(h))
out('risk',w*cov(s,v)/variance(v),(1-w)*cov(h,v)/variance(v))
def es(x):
    losses=sorted([-a for a in x],reverse=True)
    d=len(x)*.05
    n=int(d)
    return losses[n],(sum(losses[:n])+(d-n)*losses[n])/d
out('tail',*es(v),*es(m))
def report(x):
    wealth=peak=1
    dd=0
    for a in x:
        wealth*=1+a
        peak=max(peak,wealth)
        dd=max(dd,1-wealth/peak)
    return wealth,dd,mean(x)/sqrt(mean(min(0,a)**2 for a in x))
out('market total',*report([a+b for a,b in zip(m,f)]))
out('active',mean(v)*12,stdev(v)*sqrt(12),mean(v)*sqrt(12)/stdev(v))
def fit(x,y):
    b=cov(x,y)/variance(x)
    return b,mean(y)-b*mean(x)
out('SMB on M',*fit(m,s),*fit(m[:126],s[:126]),*fit(m[126:],s[126:]))
market_loading=fit(m,h)[0]
u=[a-b*market_loading for a,b in zip(h,m)]
bh=fit(u,s)[0]
bm=fit(m,s)[0]-bh*fit(m,h)[0]
out('joint',bm,bh,mean(s)-bm*mean(m)-bh*mean(h))
out('HJ',abs(mean(m))/stdev(m),abs(mean(s))/stdev(s))
out('train-test',minvar(s[:126],h[:126]),stdev(blend(s[126:],h[126:],minvar(s[:126],h[:126]))),stdev(blend(s[126:],h[126:],.5)))
# Apple 2024 Form 10-K, USD millions, 52 weeks. Purchases approximated by cost of sales.
ds=364*(33410+29508)/2/391035
di=364*(7286+6331)/2/210352
dp=364*(68960+62611)/2/210352
out('cycle',ds,di,dp,ds+di-dp,152987-176392,118254-9447,93736/15343.783)
# MIT 15.433 final 3,4,9
def price(n,y):
    return sum(100/(1+y)**k for k in range(1,n+1))+1000/(1+y)**n
p=price(6,.08)
out('bond',p,price(5,.07),(price(5,.07)+100)/p-1,(price(6,.0799)-price(6,.0801))/2)
d1,d2=.93197,.89
out('swap',(1-d2)/(d1+d2),d1/d2-1)
# NYU Stern spring 2025
af=lambda r,n: (1-(1+r)**-n)/r
out('NY',.11-.04+.8*(.04+.75*.04*1.25+.25*.06*1.4),.8*(.04+.75*.04*1.25+.25*.06*1.4)+.045)
out('projects',(.045+1.2*1.15*.05+.2*.07*.75)/1.2,120*(1-1.09**-3)/(.6*af(.09,5)),15*af(.12,3)-30)

# MIT 15.401, Fixed Income 46. Amounts in millions, annual compounding.
flows=[10.60,11.24,11.91,12.62]
pv=[v/1.06**t for t,v in enumerate(flows,1)]
L=sum(pv)
D=sum(t*v for t,v in enumerate(pv,1))/L
w10=(D-1)/9
out('pension',L,D,w10,40*w10)
assert isclose(D,1-w10+10*w10)
def surplus(rates):
    return L*((1-w10)/(1+rates[0]/1.06)+w10/(1+rates[-1]/1.06)**10)-sum(v/(1.06+rates[t-1])**t for t,v in enumerate(flows,1))
out('surplus normalized',surplus([.001]*10),surplus([-.001]*10),surplus([-.001]*4+[0]*5+[.001]))
# MIT 15.401, Fixed Income 48, assuming figures are market values.
bonds=[(2,.07,10),(5,.0725,20),(10,.075,20),(20,.08,10)]
def bond(n,c,r):
    amounts=[(c/2+(t==2*n))/(1+r/2)**t for t in range(1,2*n+1)]
    return sum(amounts),sum((t+1)/2*v for t,v in enumerate(amounts))/sum(amounts)
durations=[bond(n,c,.06)[1] for n,c,_ in bonds]
port=sum(d*v/60 for d,(_,_,v) in zip(durations,bonds))
actual=sum(v*(bond(n,c,.062)[0]/bond(n,c,.06)[0]-1) for n,c,v in bonds)/60
out('duration',*durations,port,-port*.002/1.03,actual)
# MIT 15.401 Common Stock 16, residual income versus dividends.
book=100
ri=book
div=0
for t in range(1,4):
    earnings=.15*book
    div+=.3*earnings/1.1**t
    ri+=(earnings-.1*book)/1.1**t
    book+=.7*earnings
div+=.06*book/(.1-.04)/1.1**3
assert isclose(div,ri)
out('equity',book,div,ri)
# French monthly data. Rebalance a constant-mix portfolio of factor sleeves.
assert isclose(variance(v),cov(s,v))
assert isclose(variance(v),cov(h,v))
assert isclose(fit(m,s)[1],mean(s)-bm*mean(m)-bh*mean(h)+bh*fit(m,h)[1])
hedge_ratio=fit(h,s)[0]
assert isclose(variance(s)-cov(s,h)**2/variance(h),variance([a-hedge_ratio*b for a,b in zip(s,h)]))
out('corr',correlation(s[:126],h[:126]),correlation(s[126:],h[126:]))
out('hedge',cov(s,h)/variance(h),stdev(s)*sqrt(1-correlation(s,h)**2))
out('target 10%',.1/(sqrt(12)*stdev(v)))
out('index',prod(1+x+y for x,y in zip(m,f)))
# Nested comparison, annual validation, fixed 126-month holdout.
def choose(y):
    folds=[]
    for end in range(54,126,12):
        prem=minvar(s[:end],h[:end],y)
        folds.append(variance(blend(s[end:end+12],h[end:end+12],prem)))
    return mean(folds)
shrink=min([0,.5,1],key=choose)
weight=minvar(s[:126],h[:126],shrink)
out('nested',shrink,weight,stdev(blend(s[126:],h[126:],weight)))
# AAPL statement cross-checks
out('Apple',9967+10912+85750,29943+35228+91479,391035/383285-1,93736/15744.231,118254-9447-94949-15234)
# Cross-check two-stage valuation and taxes with disclosed exam inputs.
npv=sum(.8*(1.15/1.14)**t for t in range(1,6))+2.4*1.15**5*1.06*.6/(.12-.06)/1.14**5
out('NJUST',npv)
assert abs(npv-30.682)<.0001
assert isclose((1-.89)/(.93197+.89)*(.93197+.89),1-.89)
assert isclose(120/1.09**3+11.713982*.6*af(.09,5),120,abs_tol=.00001)

# Reuse only published inputs. Stress transformations are diagnostics, not original exams.
def check(label,value,target,tol=1e-5):
    if not isclose(value,target,abs_tol=tol):
        raise ValueError((label,value,target))
    out(label,value)

# NYU 2025 Quiz 1, contract and treasury exposure. Quiz 2: nominal and equity cash flows.
check('guaranteed',(.6*900+1.2*150)/1500*(1+.75*500/1000),.66)
check('post repurchase',(1.2*300+.6*1200)/1500*(1+.75*1000/500),1.8)
check('increment',15*.75+10*.25,13.75)
check('midyear identity',15*af(.12,3)*sqrt(1.12),sum(15/1.12**(t-.5) for t in range(1,4)))
# MIT 15.433 9, replication of the two original discount factors by a par bond.
K=(1-d2)/(d1+d2)
check('bootstrap',(1-K*d1)/(1+K),d2)
check('forward realized roll',d2**-1/(1+(d1/d2-1)),1/d1)
# NJUST 2023 431, half-year periods
d3=(102-3*(.98+.95))/103
d4=(105-4*(.98+.95+d3))/104
out('replication',d3,d4,2.5*(.98+.95+d3)+102.5*d4)
# Card-level parity. MIT 15.433 midterm stock, quarterly rate and contract terms.
r=1.06184**.25
pr=(r-.9)/.2
stock=10
price0=2.1*(pr/r)**2
delta1=2.1/(12.1-9.9)
cash1=-delta1*9.9/r
up=11*delta1+cash1
delta0=up/2
cash0=-9*delta0/r
check('replication options',stock*delta0+cash0,price0)
out('stale delta up error',delta0*12.1+cash0*r*r-2.1)
# NAV-based, equal notional sleeves. Zero costs assumed; no actual exchange trading data here.
mix=blend(s,h,.5)
turn=mean(abs(.5*(1+a)/(1+b)-.5) for a,b in zip(s,mix))
out('unit funded sleeve turnover',turn)
out('realized GMV normal equation',cov(s,v)-cov(h,v))
slope,error=fit(m,s)
out('slope nominal se',sqrt(sum((y-slope*x-error)**2 for x,y in zip(m,s))/(len(m)-2)/(variance(m)*(len(m)-1))))
out('information annual lag adjustment',sqrt(12*variance(v)+2*sum((12-l)*cov(v[l:],v[:-l]) for l in range(1,12))))
# Corporate finance: payout and debt servicing in the equity project from NYU 2025.
check('equity flow',-30+sum((5+30-20)/(1.12**t) for t in range(1,4)),6.02747)
check('2016 funding',(5*20+4*6+0)/10,12.4)
# DDM growth decomposition, MIT 15.401, common stock 14.
k=.10
g=.08
R=g/.70
check('growth franchise',5*(1-g/R)/(k-g)-5/k,25)
check('no growth spread',5*(1-g/k)/(k-g),5/k)
# Distribution at the VaR cutoff and SDF bound tests
for x in (m,v):
    var95,es95=es(x)
    assert es95>=var95
    check('tail identity',var95+mean(max(0,-t-var95) for t in x)/.05,es95)
    normalized=[1-mean(x)*(a-mean(x))/(variance(x)*(len(x)-1)/len(x)) for a in x]
    check('zero excess moment',mean(a*b for a,b in zip(normalized,x)),0)
    out('sample SDF min',min(normalized))

# Additional sensitivity checks anchored to the same observed data or exams
out('NAU parity',40*exp(.05),40-30*exp(-.05))
out('NYU overdiscount',15*af(.12,3)-30,15*af(.10375,3)-30)
out('S H mean/target',mean(s),mean(h),(0-mean(h))/(mean(s)-mean(h)))
out('lag compare',mean(s)-mean(h),variance(s)-variance(h))
out('annual HPR',prod(1+a+b for a,b in zip(m,f))**(1/21)-1)
out('common',1.2**2*.2**2+.01,1.2**2*.2**2)
out('cross check fx',1.6*1.04/1.06,(1.6*1.04/1.06)/1.6*1.06)
out('tax limit',sum(.4*100/1.1**t for t in range(1,21)))
out('AAPL',93736/62146,(93736-15234)/62146,15234/93736)
# NYU 2025 Quiz 2, 4: unknown interest rates prevent an absolute tax shield.
out('debt notional-years',sum([60,40,20]),(60+40+20)*.25)
assert isclose(1-.995**2,.009975)
out('index multiple attempts independent',1-.95**3)
out('two-state prices', (100-95)/(105-95), (120+110)/2)
out('shape test',log(1.0513),40*.995**2*sqrt(1.0513))

# National Grid: dividend-adjusted price in pence, 2024 rights announcement.
cum=1127.5-39.12
ex=(24*cum+7*645)/31
out('rights',cum,ex,1-645/ex,cum/ex,58.52*ex/cum)
check('rights cash',24*(cum-ex),7*(ex-645))
# ExxonMobil and Pioneer S-4, Oct 5, 2023. Simplify to outstanding common shares.
n,t,ratio=3962917886,233308884,2.3234
A,B=n*108.99,t*214.96
stake=t*ratio/(n+t*ratio)
floor=max(A/(1-stake),B/stake)
out('merger',ratio*108.99,ratio*110.45,stake,(floor-A-B)/1e9)
check('bid threshold',n*(floor-A)/(t*A),ratio)
out('swap lower bound',B*n/(t*(floor-B)))
# BSM between ex-dividend dates. Keep discrete proportional dividend factors fixed.
N=NormalDist()
r=log(1.0513)
def call(spot,tau,sigma=.28):
    prepaid=spot*.995**2
    d=(log(prepaid/45)+(r+sigma**2/2)*tau)/(sigma*sqrt(tau))
    return prepaid*N.cdf(d)-45*exp(-r*tau)*N.cdf(d-sigma*sqrt(tau))
p=call(40,.5)
delta=(call(40.01,.5)-call(39.99,.5))/.02
gamma=(call(40.01,.5)+call(39.99,.5)-2*p)/.01**2
theta=(call(40,.49999)-call(40,.50001))/.00002
check('PDE residual',theta+r*40*delta+.5*(40*.28)**2*gamma-r*p,0)
out('call',p,delta,gamma)
# Verify target and refit with factor exposures; no realized risk premium inferred.
check('factor decomposition',variance(s),bm*cov(m,s)+bh*cov(h,s)+variance([x-bm*y-bh*z for x,y,z in zip(s,m,h)]))
# MIT 15.433 final 17 M2
check('risk matched',.06+(.18-.06)*.22/.3-.14,.008)
