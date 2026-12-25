# flaques : eau sombre mais pas noire (sol mouillé vu au travers)
import json,os,sys
for n in sys.argv[1:]:
    f=f'cuit/{n}-mt.json';t0=os.path.getmtime(f'cuit/{n}.npz');m=json.load(open(f))
    for t in m:
        if t['n']=='eau': print(n,t);t['c']=[.028,.029,.033];t['r']=max(t.get('r',.1),.09)
    json.dump(m,open(f,'w'));os.utime(f,(t0-5,t0-5))
