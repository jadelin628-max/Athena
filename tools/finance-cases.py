"""Offline checks for FINANCE-CASES.md. Python 3.10+, no package dependencies."""
import csv
from datetime import date
from math import prod, log, sqrt, isclose, ceil, exp
from pathlib import Path
from statistics import mean, stdev, variance, covariance
from sys import argv
from zipfile import ZipFile

def show(label, *values):
    print(label, *(round(x, 7) for x in values))

def check(a, b):
    if not isclose(a, b, abs_tol=1e-10):
        raise ValueError((a, b))

def read_months(file, n):
    out = {}
    with ZipFile(file) as z:
        for row in csv.reader(z.read(z.namelist()[0]).decode('latin1').splitlines()):
            if row and row[0] in months and row[0] not in out:
                v = list(map(float, row[1:n+1]))
                if len(v) != n or min(v) <= -99.99:
                    raise ValueError(row)
                out[row[0]] = [x/100 for x in v]
    return [out[m] for m in months]

def fred(file):
    with open(file, encoding='utf-8-sig') as f:
        rows = csv.reader(f)
        next(rows)
        return {d[:7].replace('-', ''):float(x) for d,x in rows if x not in ('','.')}

def transpose(a):
    return list(zip(*a, strict=True))

def dot(a, b):
    return sum(x*y for x,y in zip(a,b,strict=True))

def solve(a,b):
    rows = [list(r)+[y] for r,y in zip(a,b,strict=True)]
    for k in range(len(rows)):
        p = max(range(k,len(rows)),key=lambda j:abs(rows[j][k]))
        rows[p],rows[k] = rows[k],rows[p]
        rows[k] = [v/rows[k][k] for v in rows[k]]
        for j,r in enumerate(rows):
            if j != k:
                rows[j] = [v-r[k]*z for v,z in zip(r,rows[k])]
    result = [r[-1] for r in rows]
    for r,v in zip(a,b): check(dot(r,result),v)
    return result

def quad(x,matrix):
    return dot(x,solve(matrix,x))

def scatter(columns):
    return [[dot(x,y)/len(x) for y in columns] for x in columns]

def centered(x):
    return [v-mean(x) for v in x]

# Univariate market exposures and joint three-factor intercept test.
months = [f'{y}{m:02}' for y in range(2000,2021) for m in range(1,13)]
industries, factors, usd_eur, consumption, deflator = argv[1:]
y = read_months(industries,5)
f = read_months(factors,4)
market = [m+r for m,s,h,r in f]
excess = [[v-r[-1] for v in row] for row,r in zip(y,f)]
for start,end in [(0,120),(120,252)]:
    x = [r[0] for r in f[start:end]]
    manuf = [r[1] for r in excess[start:end]]
    beta = covariance(x,manuf)/variance(x)
    residual = [v-beta*m for v,m in zip(manuf,x)]
    check(variance(manuf),beta**2*variance(x)+variance(residual))
    show('Manufacturing beta, monthly residual SD',beta,stdev(residual))

T,N,K = 120,5,3
X = [[1]+r[:K] for r in f]
cols = transpose(X[:T])
coef = [solve(scatter(cols),[dot(v,r)/T for v in cols]) for r in transpose(excess[:T])]
def errors(start,end):
    return [[v-dot(x,b) for v,b in zip(row,coef)] for x,row in zip(X[start:end],excess[start:end])]
err = transpose(errors(0,T))
for e in err:
    for x in cols: check(dot(e,x),0)
a = [b[0] for b in coef]
mu = list(map(mean,cols[1:]))
grs = (T-N-K)/N*quad(a,scatter(err))/(1+quad(mu,scatter(list(map(centered,cols[1:])))))
show('GRS F(5,112), intercepts',grs,*a)
show('Frozen model 2010-20 mean errors',*map(mean,transpose(errors(T,len(X)))))
active = [r[1]-m for r,m in zip(y[T:],market[T:])]
show('Manufacturing minus broad market annual TE',sqrt(12)*stdev(active))

fx = fred(usd_eur)
eur = [fx[k]/fx[m]-1 for k,m in zip(['199912']+months,months)]
cross = mean([(1+r)*(1+s)-1 for r,s in zip(market,eur)])
cov = covariance(market,eur)*(len(eur)-1)/len(eur)
check(cross,mean(market)+mean(eur)+mean(market)*mean(eur)+cov)
show('EUR unhedged monthly return, covariance',cross,cov)

c,p = fred(consumption),fred(deflator)
rows = []
prev = '199910'
for j in range(0,len(f),3):
    m = months[j]
    price = p[m]/p[prev]
    g = log(c[m]/c[prev])
    R = prod(1+r for r in market[j:j+3])/price
    Rf = prod(1+r[-1] for r in f[j:j+3])/price
    rows.append([g,log(R),log(Rf),0.99*(c[m]/c[prev])**-2*(R-Rf)])
    prev = m
g,r,rf,e = transpose(rows)
check(len(e),84)
show('SDF excess moment, log premium + half variance, 2cov',mean(e),
     mean(r)-mean(rf)+variance(r)*83/168,2*covariance(g,r)*83/84)

# Independent verification of NYU Stern spring Quiz 3, nominal amounts in millions.
check((.0864-.8*(.03+(.09-.03)*(1+.6*.25)))/(.2*.6),.06)
check(1000-.4*100+.1*.3*1000,990)
check((250*6+500*10.5)/750,(1000*6+500*15)/1500)
check(.4*.06*.75+.6*(.025+(.241-.025)/(1+.75*4)*(1+.75*2/3)),.0816)
check((1000*(.08-.025)/(.075-.025)-250-25*11)/(75-25),11.5)
check((200*4+480*8+320*3)/1000,(800*11+1200*2)/2000)
ref = 1127.5-39.12
terp = (24*ref+7*645)/31
check(24*(ref-terp),7*(terp-645))
show('National Grid TERP, discount, right per old share',terp,1-645/terp,ref-terp)

# Equity tail risk on observed sector returns, empirical left quantile and
# exact upper-tail mass. Binary breaches are NOT loan defaults.
def risk(loss):
    tail = sorted(loss,reverse=True)
    whole,part = divmod(len(loss),20)
    return sorted(loss)[ceil(.95*len(loss))-1], (sum(tail[:whole])+part/20*tail[whole])/(len(loss)/20)
for j in (0,1):
    show('VaR, ES',*risk([-v[j] for v in y]))
show('50/50 VaR, ES',*risk([-(v[0]+v[1])/2 for v in y]))
# Quantile discontinuity: two threshold indicators, worst ten months per sector.
events = [set(sorted(range(len(y)),key=lambda j:y[j][k])[:10]) for k in (0,1)]
flags = [[int(j in s) for j in range(len(y))] for s in events]
show('Tail counts and indicator VaRs',len(events[0]|events[1]),*(risk(r)[0] for r in flags),
     risk([a+b for a,b in zip(*flags)])[0])

# Contract 7.3: gross invoice normalized to one; 365-day annualization.
show('20d, simple annual, repeated annual',2/98,2/98*365/20,(100/98)**(365/20)-1)
check(13518-1984,1488+10046)
check(1272-376,144+752)
check(14790-2360,12430)
check(400000*1000*.065,26000000)
show('Apple CFO less capex less buybacks and dividends',118254-9447-94949-15234)
show('Receivables growth vs sales growth',33410/29508-1,391035/383285-1)

# Treasury reopening. Dollar amounts per $1,000 face, Actual/Actual.
start,settle,end = [date(2024,m,15) for m in (2,3,8)]
elapsed = (settle-start)/(end-start)
cash = [20]*19+[1020]
at_coupon = sum(v/(1+.04166/2)**j for j,v in enumerate(cash))
dirty = at_coupon/(1+.04166/2*(1-elapsed))
clean = (dirty-20*elapsed)/10
show('Accrued, dirty, clean per 100',20*elapsed,dirty,clean)
check(round(20*elapsed,5),3.18681)
check(round(clean,6),98.656761)

# Frozen unconstrained fully invested minimum-variance mix vs equal weight.
sample = list(map(centered,transpose(y[:T])))
raw = solve(scatter(sample),[1]*N)
weights = [v/sum(raw) for v in raw]
check(sum(weights),1)
show('Min variance weights',*weights)
for v in scatter(sample):
    check(dot(v,weights),1/sum(raw))
holdout = [dot(r,weights) for r in y[T:]]
for ref in (market[T:],list(map(mean,y[T:]))):
    diff = [a-b for a,b in zip(holdout,ref)]
    show('Annualized active mean, TE, IR',12*mean(diff),sqrt(12)*stdev(diff),sqrt(12)*mean(diff)/stdev(diff))
show('Holdout annualized SD min variance, equal',sqrt(12)*stdev(holdout),
     sqrt(12)*stdev(list(map(mean,y[T:]))))
# Ex post numeraire consistency, no assumption of perfect foresight for investors.
nominal = prod(1+m for m in market)
inflation = p['202010']/p['199910']
real = exp(sum(r))
check(nominal/inflation,real)
show('Nominal, deflator, real terminal multiples',nominal,inflation,real)
