# ancien décor (GLB) → src/<fichier>.json : objets, matière, boîte (repère moteur)
import os
import json,struct,sys,numpy as np,os
D=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../../dist/assets/m03-reconstruction')+'/';OUT=os.path.dirname(os.path.abspath(__file__))+'/src/';os.makedirs(OUT,exist_ok=True)
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    M=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(n.get('scale',[1,1,1]));M[:3,3]=n.get('translation',[0,0,0]);return M
for f in sorted(os.listdir(D)):
    if not f.endswith('.glb'): continue
    b=open(D+f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);O=[]
    def va(i,M,nom):
        nd=J['nodes'][i];M=M@mat(nd);nom=nd.get('name',nom)
        if 'mesh' in nd:
            for p in J['meshes'][nd['mesh']]['primitives']:
                a=J['accessors'][p['attributes']['POSITION']];lo,hi=np.array(a['min']),np.array(a['max']);c=np.array([[x,y,z,1] for x in(lo[0],hi[0]) for y in(lo[1],hi[1]) for z in(lo[2],hi[2])])@M.T
                O.append(dict(n=nom,m=J['materials'][p['material']].get('name') if 'material' in p else None,b=[c[:,:3].min(0).round(2).tolist(),c[:,:3].max(0).round(2).tolist()],t=J['accessors'][p['indices']]['count']//3 if 'indices' in p else a['count']//3))
        for k in nd.get('children',[]): va(k,M,nom)
    for r in J['scenes'][J.get('scene',0)]['nodes']: va(r,np.eye(4),'')
    json.dump(O,open(OUT+f[:-4]+'.json','w'),ensure_ascii=False)
    A=np.array([o['b'] for o in O]);print(f,len(O),sum(o['t'] for o in O),A[:,0].min(0).tolist(),A[:,1].max(0).tolist(),list(J.get('extensionsUsed',[])))
