# dans.py x0 x1 z0 z1 y0 y1 : collisions et objets d'origine dans une boîte
import json,sys
x0,x1,z0,z1,y0,y1=map(float,sys.argv[1:7]);D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/';L=json.load(open(D+'plan.json'))
for c in L['colliders']:
    if c['x']+c['hx']>x0 and c['x']-c['hx']<x1 and c['z']+c['hz']>z0 and c['z']-c['hz']<z1 and c.get('y',0)<y1 and c.get('y',0)+c['height']>y0:
        print('C %-30s x %.2f..%.2f z %.2f..%.2f y %.2f..%.2f'%((c.get('id') or c['kind'])[:30],c['x']-c['hx'],c['x']+c['hx'],c['z']-c['hz'],c['z']+c['hz'],c.get('y',0),c.get('y',0)+c['height']))
if len(sys.argv)>7:
    import collections;G=collections.OrderedDict()
    for q in json.load(open(D+"src/meta.json")):
        if not q['box']: continue
        a,b=q['box'];
        if a[0]>=x0-.2 and b[0]<=x1+.2 and a[2]>=z0-.2 and b[2]<=z1+.2 and b[1]>y0 and a[1]<y1:
            e=G.setdefault(q["top"][:58],[0,0,list(a),list(b)]);e[0]+=1;e[1]+=q["tri"];e[2]=[min(u,v) for u,v in zip(e[2],a)];e[3]=[max(u,v) for u,v in zip(e[3],b)]
    for k,e in G.items(): print("O",k,e[0],e[1],[round(v,2) for v in e[2]+e[3]])
