"""LOBSTER AMZN 2012-06-21, five levels. No redistribution of order data."""
from bisect import bisect_right
from sys import argv
from zipfile import ZipFile

with ZipFile(argv[1]) as z:
    def read(kind):
        key, = [k for k in z.namelist() if k.endswith('_'+kind+'_5.csv')]
        with z.open(key) as f:
            for row in f:
                yield row.strip().split(b',')
    times, mids, trades = [], [], []
    for message, prices in zip(read('message'),read('orderbook'),strict=True):
        t,kind,_,size,price,side = message
        book = list(map(int,prices))
        if len(book)!=20 or not 0 < book[2] <= book[0] < 9999999999:
            raise ValueError(book)
        if not times:
            # Liquidate against displayed bids at the first snapshot.
            bids = list(zip(book[2::4],book[3::4]))
            shares = sum(q for p,q in bids)
            cash = sum(p*q for p,q in bids)/10000
            print('depth, cash, difference from best bid',shares,cash,shares*bids[0][0]/10000-cash)
        if kind==b'4' and mids and float(t)<=57595:
            trades.append((float(t),-int(side),int(price)/10000,mids[-1],int(size)))
        times.append(float(t))
        mids.append((book[0]+book[2])/20000)
    if times!=sorted(times): raise ValueError('time order')
    volume = effective = realized = impact = 0
    for t,d,p,m,n in trades:
        after = mids[bisect_right(times,t+5)-1]
        effective += 2*n*d*(p-m)
        realized += 2*n*d*(p-after)
        impact += 2*n*d*(after-m)
        volume += n
    if abs(effective-realized-impact)>1e-6: raise ValueError('spread identity')
    print('fills, volume, effective, realized, impact',len(trades),volume,
          *(round(v/volume,7) for v in (effective,realized,impact)))
