import json
D=''
R=json.load(open(D+'map/maps.json'));M=json.load(open(D+'src/meta.json'));use={}
for m in M:
    for x in m['ms']:
        for k in('map','emap'):
            if x.get(k): use.setdefault(x[k],[]).append((m['i'],x['n'][:34],m['chemin'][-34:]))
for k,r in R.items():
    u=use.get(k,[('?','','')]);print(r['n'],r['w'],r['h'],' '.join('%.2f'%v for v in r['avg']),len(u),[a[0] for a in u][:8],u[0][1],'|',u[0][2],'|', r['src'][-30:])
