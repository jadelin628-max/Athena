"""List identical and similar card text without discarding mathematical operators."""
from collections import defaultdict,Counter
from pathlib import Path
import json,re

subjects = 'macro mon corp inv acct fsa econ metrics stats math3'.split()
cards = {}
edges = 0
for sid in subjects:
    data = json.loads((Path(__file__).resolve().parents[1]/'content/subjects'/f'{sid}.json').read_bytes())
    ids = {c['id'] for c in data['DATA']}
    if len(ids) != len(data['DATA']):
        raise ValueError(sid)
    for c in data['DATA']:
        cards[sid+':'+c['id']] = c
    incoming = {}
    for k in ids:
        links = data['REL'].get(k,[])
        incoming[k] = [r['to'] for r in links if r['tag']=='前置']
        edges += len(links)
        for r in links:
            if r['to'] not in ids or r['to']==k:
                raise ValueError((sid,k,r))
    seen = set()
    def visit(k,path):
        if k in path: raise ValueError((sid,path,k))
        if k not in seen:
            for p in incoming[k]:
                visit(p,path+[k])
            seen.add(k)
    for k in ids: visit(k,[])
print(len(cards),'cards',edges,'relations')
for field in ('title','front','back'):
    index = defaultdict(list)
    lengths = {}
    counts = Counter()
    for k,c in cards.items():
        value = re.sub(r'\s+', '',c[field])
        grams = {value[i:i+3] for i in range(len(value)-2)} or {value}
        lengths[k] = len(grams)
        for gram in grams:
            for prev in index[gram]: counts[prev,k]+=1
            index[gram].append(k)
    for (a,b),n in sorted(counts.items()):
        dice = 2*n/(lengths[a]+lengths[b])
        if dice>=0.70:
            print(field,round(dice,3),a,b,cards[a]['title'][:30])
