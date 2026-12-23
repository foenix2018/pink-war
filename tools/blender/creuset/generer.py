# collisions, pièces mobiles et lampes déclarées par les fichiers de zone → dist/m01-creuset-solides.js
import json,os,math
Z=['descente','securite','assemblage','fonderie','controle','passerelles','arene','sortie'];O=[];M={};L={}
f=lambda v:('%.3f'%v).rstrip('0').rstrip('.') if isinstance(v,float) else str(v)
for z in Z:
    B=[]
    for b in json.load(open(f'cuit/{z}-col.json')):
        q=[b['x'],b['z'],b['hx'],b['hz'],b['y'],b['h'],b['s'],b.get('yaw',0.),1 if b.get('disque') else 0,b.get('pente',0.),b.get('parts',0)]
        while q and q[-1]==0: q.pop()
        B.append('['+','.join(json.dumps(v) if isinstance(v,str) else ('['+','.join('['+','.join(f(float(w)) for w in p)+']' for p in v)+']' if isinstance(v,list) else f(v)) for v in q)+']')
    O.append(f" {z}:[\n  "+',\n  '.join(B)+'\n ]')
    M[z]=json.load(open(f'cuit/{z}-mob.json')) if os.path.exists(f'cuit/{z}-mob.json') else []
    # lampes visibles : position, direction, demi-angle, teinte (les lampes vives appartiennent au métal)
    A=[]
    for t,p,v,w,c,a,vif in json.load(open(f'cuit/{z}-lum.json')):
        if vif or w<=0: continue
        d=[v[i]-p[i] for i in range(3)];n=math.sqrt(sum(x*x for x in d));A.append([round(x,2) for x in p]+[round(x/n,3) for x in d]+[round(n,1),round(min(a,120)/2),'%02x%02x%02x'%tuple(int(255*x) for x in c),round(w)])
    L[z]=A
open('../../../dist/m01-creuset-solides.js','w').write('// Généré par tools/blender/creuset/generer.py : ne pas modifier à la main.\n// Meubles, murs et garde-corps visibles : [x, z, demi-largeur, demi-profondeur, sol, hauteur, matière, orientation, rond, pente, barres touchées par les tirs [ax, ay, az, bx, by, bz, rayon]].\nexport const CREUSET_SOLIDES=Object.freeze({\n'+',\n'.join(O)+'\n});\n// Pièces mobiles : pivot des bras, pont roulant, chaînes aériennes, volet, filet de coulée.\nexport const CREUSET_MOBILES=Object.freeze('+json.dumps(M,separators=(',',':'))+');\n// Lampes allumées : [x, y, z, dx, dy, dz, portée, demi-angle, teinte, puissance].\nexport const CREUSET_LAMPES=Object.freeze('+json.dumps(L,separators=(',',':'))+');\n')
print({z:len(json.load(open(f'cuit/{z}-col.json'))) for z in Z},os.path.getsize('../../../dist/m01-creuset-solides.js'))
