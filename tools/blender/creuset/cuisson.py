# lumière d'une zone dans Cycles : lightmap (plans) + sondes par sommet (détails) + panorama de reflets
import bpy,sys,time,math,os;import numpy as np
from mathutils import Vector;from mathutils.bvhtree import BVHTree
from prep import *
B=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1).astype('f4')   # moteur → Blender
T0=time.time();log=lambda *a:print('%5.1fs'%(time.time()-T0),*a,flush=True)
def scene0():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_light_tree=True;c.max_bounces=6;c.diffuse_bounces=5;c.transparent_max_bounces=12;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=6;s.render.bake.margin=3;s.render.bake.use_clear=True;s.render.bake.margin_type='EXTEND';s.view_settings.view_transform='Raw';return s
def mat(nom,c,em=0,verre=0):
    M=bpy.data.materials.new(nom);M.use_nodes=True;N,L=M.node_tree.nodes,M.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial')
    if em: e=N.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=em
    elif verre: e=N.new('ShaderNodeBsdfTransparent');e.inputs[0].default_value=(*c,1)
    elif nom.endswith('f'): # feuillage : laisse passer une part de lumière
        a=N.new('ShaderNodeBsdfDiffuse');a.inputs[0].default_value=(*c,1);t=N.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(*c,1);z=N.new('ShaderNodeBsdfTransparent');q=N.new('ShaderNodeMixShader');q.inputs[0].default_value=.4;L.new(a.outputs[0],q.inputs[1]);L.new(t.outputs[0],q.inputs[2]);e=N.new('ShaderNodeMixShader');e.inputs[0].default_value=.62;L.new(q.outputs[0],e.inputs[1]);L.new(z.outputs[0],e.inputs[2])
    elif nom.endswith('g'): # caillebotis : à moitié vide
        a=N.new('ShaderNodeBsdfDiffuse');a.inputs[0].default_value=(*c,1);z=N.new('ShaderNodeBsdfTransparent');e=N.new('ShaderNodeMixShader');e.inputs[0].default_value=.5;L.new(a.outputs[0],e.inputs[1]);L.new(z.outputs[0],e.inputs[2])
    else: e=N.new('ShaderNodeBsdfDiffuse');e.inputs[0].default_value=(*c,1)
    L.new(e.outputs[0],o.inputs[0]);return M
def maille(nom,P,ma,uv=None):
    n=len(P);me=bpy.data.meshes.new(nom);me.vertices.add(n*3);me.vertices.foreach_set('co',B(P).reshape(-1));me.loops.add(n*3);me.loops.foreach_set('vertex_index',np.arange(n*3,dtype='i4'));me.polygons.add(n);me.polygons.foreach_set('loop_start',np.arange(0,n*3,3,dtype='i4'));me.polygons.foreach_set('loop_total',np.full(n,3,'i4'))
    if uv is not None: me.uv_layers.new(name='lm').data.foreach_set('uv',uv.reshape(-1).astype('f4'))
    me.update();me.materials.append(ma);ob=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(ob);return ob
def monde(hdr,force,rot=0,sun=None,sunf=0,sunc=(1,.72,.45),ang=.02):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;N,L=w.node_tree.nodes,w.node_tree.links;t=N.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load(os.path.abspath(hdr));m=N.new('ShaderNodeMapping');m.inputs['Rotation'].default_value=(0,0,rot);c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Generated'],m.inputs[0]);L.new(m.outputs[0],t.inputs[0]);b=N['Background'];L.new(t.outputs[0],b.inputs[0]);b.inputs[1].default_value=force
    if sun is not None:
        l=bpy.data.lights.new('soleil','SUN');l.energy=sunf;l.color=sunc;l.angle=ang;o=bpy.data.objects.new('soleil',l);bpy.context.collection.objects.link(o);o.rotation_euler=Vector(B(np.array(sun))).to_track_quat('Z','Y').to_euler();return o
def nuit(force=0.,c=(.5,.6,.8)):
    """sous terre : aucun ciel"""
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=force
def projecteur(p,vers,w,c,angle=60,r=.12,flou=.5,vif=False):
    """faisceau d'un projecteur visible dans le décor"""
    l=bpy.data.lights.new('spot','SPOT');l.energy=w;l.color=c;l.spot_size=math.radians(angle);l.spot_blend=flou;l.shadow_soft_size=r;o=bpy.data.objects.new('vif' if vif else 'spot',l);bpy.context.collection.objects.link(o);p,q=Vector(B(np.array(p,'f8'))),Vector(B(np.array(vers,'f8')));o.location=p;o.rotation_euler=(p-q).to_track_quat('Z','Y').to_euler()
def surface(p,vers,w,c,l=1.,h=1.,vif=False):
    q=bpy.data.lights.new('aire','AREA');q.energy=w;q.color=c;q.shape='RECTANGLE';q.size=l;q.size_y=h;o=bpy.data.objects.new('vif' if vif else 'aire',q);bpy.context.collection.objects.link(o);a,b=Vector(B(np.array(p,'f8'))),Vector(B(np.array(vers,'f8')));o.location=a;o.rotation_euler=(a-b).to_track_quat('Z','Y').to_euler()
def rayons(P,n,obs,op,N=240000):
    """premier triangle touché par des rayons tirés dans toutes les directions : rattrape ce qu'on ne voit que par un joint"""
    import tempfile;ix=np.where(op)[0];Q=P[ix];bv=BVHTree.FromPolygons([tuple(x) for x in Q.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(Q))],epsilon=0);obs=np.array(obs,'f8');d=tempfile.mkdtemp(dir='vu');pid=[]
    def part(w):
        g=np.random.default_rng(w);D=g.normal(size=(N//4,3));D/=np.linalg.norm(D,axis=1)[:,None];K=g.integers(len(obs),size=N//4);t=set()
        for i in range(N//4):
            h=bv.ray_cast(Vector(obs[K[i]]),Vector(D[i]),80)
            if h[0] is not None and n[ix[h[2]]]@D[i]<0: t.add(h[2])
        return np.array(sorted(t),int)
    for w in range(4):
        e=os.fork()
        if e==0:
            try: np.save(f'{d}/{w}.npy',part(w))
            finally: os._exit(0)
        pid.append(e)
    for e in pid: os.waitpid(e,0)
    vu=np.zeros(len(P),bool)
    for w in range(4): vu[ix[np.load(f'{d}/{w}.npy')]]=True;os.remove(f'{d}/{w}.npy')
    os.rmdir(d);return vu
def visible(P,n,obs,oc=None,kv=4):
    """triangle vu d'au moins un point d'observation"""
    import hashlib;os.makedirs('vu',exist_ok=True);fv='vu/'+hashlib.md5(np.round(P,3).tobytes()+repr(obs).encode()+(b'' if oc is None else oc.tobytes())).hexdigest()+'.npy'
    if os.path.exists(fv): return np.load(fv)
    Q=P if oc is None else P[oc];bv=BVHTree.FromPolygons([tuple(x) for x in Q.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(Q))],epsilon=0);pts=(P*.86+P.mean(1,keepdims=True)*.14);pts=np.concatenate([P.mean(1)[:,None],pts],1);vu=np.zeros(len(P),bool);obs=np.array(obs,'f4')
    def part(w):
        v=np.ones(len(P),bool);v[w::4]=False
        for o in obs:
            for k in range(kv):
                q=np.where(~v)[0];d=o-pts[q,k];f=(d*n[q]).sum(1);q=q[f>1e-3]
                for i in q:
                    p=pts[i,k]+n[i]*.004;d=Vector(o-p);L=d.length
                    if bv.ray_cast(Vector(p),d/L,L-.01)[0] is None: v[i]=True
        return v
    import tempfile;d=tempfile.mkdtemp(dir='vu');pid=[]
    for w in range(4):
        e=os.fork()
        if e==0:
            try: np.save(f'{d}/{w}.npy',part(w))
            finally: os._exit(0)
        pid.append(e)
    for e in pid: os.waitpid(e,0)
    vu=np.all([np.load(f'{d}/{w}.npy') for w in range(4)],0);[os.remove(f'{d}/{w}.npy') for w in range(4)];os.rmdir(d)
    np.save(fv,vu);return vu
def bake(ob,S,spp,type_='DIFFUSE',filtre={'DIRECT','INDIRECT'}):
    im=bpy.data.images.new('b',S,S,float_buffer=True,alpha=True);im.colorspace_settings.name='Non-Color'
    for ma in ob.data.materials:
        t=ma.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;ma.node_tree.nodes.active=t
    for o in bpy.context.selected_objects:o.select_set(False)
    ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.context.scene.cycles.samples=spp;bpy.ops.object.bake(type=type_,pass_filter=filtre,margin=3)
    a=np.empty(S*S*4,'f4');im.pixels.foreach_get(a);return a.reshape(S,S,4)
def debruite(a):
    """OIDN par le compositeur"""
    s=bpy.context.scene;h,w=a.shape[:2];im=bpy.data.images.new('d',w,h,float_buffer=True);im.colorspace_settings.name='Non-Color';b=np.ones((h,w,4),'f4');b[...,:3]=a[...,:3];im.pixels.foreach_set(b.reshape(-1));f=f'_d{os.getpid()}';im.filepath_raw=f+'i.exr';im.file_format='OPEN_EXR';im.save()
    import subprocess;subprocess.run([__import__('sys').executable,'oidn.py',f+'i.exr',f+'o.npy'],check=True,stdout=subprocess.DEVNULL);r=np.load(f+'o.npy');os.remove(f+'i.exr');os.remove(f+'o.npy');return r
def panorama(centre,fichier,L=512,spp=96):
    s=bpy.context.scene;c=bpy.data.cameras.new('p');c.type='PANO';c.panorama_type='EQUIRECTANGULAR' if hasattr(c,'panorama_type') else None;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);o.location=B(np.array(centre));o.rotation_euler=(math.pi/2,0,-math.pi/2);s.camera=o;s.render.resolution_x=L;s.render.resolution_y=L//2;s.cycles.samples=spp;s.cycles.use_denoising=True;s.render.image_settings.file_format='OPEN_EXR';s.render.filepath=os.path.abspath(fichier);bpy.ops.render.render(write_still=True)

def salete(force=1.):
    """matière unique : crasse des angles, coulures verticales, pieds de mur, plaques au sol ; sa couleur multiplie la lumière cuite"""
    M=bpy.data.materials.new('salete');M.use_nodes=True;N,L=M.node_tree.nodes,M.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial');d=N.new('ShaderNodeBsdfDiffuse');L.new(d.outputs[0],o.inputs[0])
    def m(op,a,b=None,c=None,cl=False):
        x=N.new('ShaderNodeMath');x.operation=op;x.use_clamp=cl
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: L.new(v,x.inputs[i])
        return x.outputs[0]
    g=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Normal'],sp.inputs[0]);nz=m('ABSOLUTE',sp.outputs[2]);vert=m('SUBTRACT',1.,nz,cl=True);pos=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],pos.inputs[0])
    def bruit(e,s_,det=4.,ro=.6):
        q=N.new('ShaderNodeVectorMath');q.operation='MULTIPLY';q.inputs[1].default_value=e;L.new(g.outputs['Position'],q.inputs[0]);t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=s_;t.inputs['Detail'].default_value=det;t.inputs['Roughness'].default_value=ro;L.new(q.outputs[0],t.inputs['Vector']);return t.outputs[0]
    ramp=lambda v,a,b:m('DIVIDE',m('SUBTRACT',v,a),b-a,cl=True)
    ao=N.new('ShaderNodeAmbientOcclusion');ao.samples=6;ao.inputs['Distance'].default_value=.55;angle=ramp(m('SUBTRACT',1.,ao.outputs['AO']),.12,.75);angle=m('MULTIPLY',angle,ramp(bruit((1,1,1),1.7),.25,.6))
    coul=m('MULTIPLY',ramp(bruit((1,1,.09),4.2,5.),.53,.72),vert);pied=m('MULTIPLY',m('MULTIPLY',ramp(m('SUBTRACT',.75,m('FRACT',m('MULTIPLY',m('MAXIMUM',pos.outputs[2],0.),.0999))),.55,.75),vert),ramp(bruit((1,1,1),2.6),.3,.62));plaque=m('MULTIPLY',ramp(bruit((1,1,1),.42,6.,.62),.5,.68),m('ADD',m('MULTIPLY',nz,.75),.25))
    f=m('MULTIPLY',m('ADD',m('ADD',m('MULTIPLY',angle,.62),m('MULTIPLY',coul,.34)),m('ADD',m('MULTIPLY',pied,.40),m('MULTIPLY',plaque,.36))),force);f=m('MINIMUM',f,.8)
    x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(f,x.inputs[0]);x.inputs[6].default_value=(1,1,1,1);x.inputs[7].default_value=(.30,.265,.215,1);L.new(x.outputs[2],d.inputs[0]);return M
def teinte(ob,S,M,spp=6):
    a=[s.material for s in ob.material_slots]
    for i in range(len(a)): ob.material_slots[i].material=M
    r=bake(ob,S,spp,filtre={'COLOR'})
    for i,x in enumerate(a): ob.material_slots[i].material=x
    return r[...,:3]
