import sys,os;sys.path.insert(0,'.')
from rendu import *
from tetes import glb as lire
D='/home/user/pink-war/dist/assets/humans/';S=scene(2400,760,6.9,3.02,.92,12)
G=sys.argv[2:] or [('civ_m01','uniforme'),('civ_m05','blouse'),('civ_m09','tee'),('civ_work','sweat'),('civ_f01','uniforme'),('civ_f07','blouse'),('civ_med','tee'),('civ_f03','sweat')]
if isinstance(G[0],str):G=[tuple(g.split(':')) for g in G]
LT='-lite' if os.environ.get('LITE') else ''
ang=float(os.environ.get('ANG','0'));MT={}
for k,(c,t) in enumerate(G):
    sx='f' if c in('civ_f01','civ_f03','civ_f07','civ_med') else 'h';R=Matrix.Translation((k*.86,0,0))@Matrix.Rotation(ang,4,'Z')
    jb,ac=lire(f'sortie/tenues-{sx}{LT}.glb');bas={'uniforme':'bas-service','blouse':'bas-blouse','tee':'bas-civil','sweat':'bas-civil'}[t]
    for n in(t,bas,'mains')+(('bras',) if t=='tee' else ()):
        m=next(x for x in jb['meshes'] if x['name']==n)['primitives'][0];P=ac(m['attributes']['POSITION']);N=ac(m['attributes']['NORMAL']);U=ac(m['attributes']['TEXCOORD_0'])/65535;I=ac(m['indices']).reshape(-1,3)
        tx={'bas-blouse':'bas-service','mains':'peau-'+('m' if sx=='h' else 'f'),'bras':'peau-'+('m' if sx=='h' else 'f')}.get(n,n)
        TEINTE={'sweat':(.045,.05,.058),'tee':(.33,.33,.335),'bas-civil':(.048,.048,.038)}
        if tx not in MT:MT[tx]=mat(tx,f'sortie/{tx}.png',f'sortie/{tx}-n.png' if os.path.exists(f'sortie/{tx}-n.png') else None,.8)
        o=objet(n,np.c_[P[:,0],-P[:,2],P[:,1]],I,U,MT[tx],np.c_[N[:,0],-N[:,2],N[:,1]]);o.matrix_world=R
    e=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=D+c+'.glb')
    for o in set(bpy.data.objects)-e:
        if o.type=='MESH' and len(o.data.materials)>1 or o.type=='MESH' and 'civ' in o.name:
            import bmesh;b=bmesh.new();b.from_mesh(o.data);nm=[m.name for m in o.data.materials];bmesh.ops.delete(b,geom=[f for f in b.faces if any(x in nm[f.material_index] for x in('body','helmet','tools','work_opacity'))],context='FACES');b.to_mesh(o.data)
        if o.parent is None:o.matrix_world=R@o.matrix_world
S.render.filepath=os.path.abspath(sys.argv[1]);bpy.ops.render.render(write_still=True)
