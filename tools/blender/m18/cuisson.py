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
def visible(P,n,obs,oc=None):
    """triangle vu d'au moins un point d'observation"""
    import hashlib;os.makedirs('vu',exist_ok=True);fv='vu/'+hashlib.md5(np.round(P,3).tobytes()+repr(obs).encode()+(b'' if oc is None else oc.tobytes())).hexdigest()+'.npy'
    if os.path.exists(fv): return np.load(fv)
    Q=P if oc is None else P[oc];bv=BVHTree.FromPolygons([tuple(x) for x in Q.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(Q))],epsilon=0);pts=(P*.86+P.mean(1,keepdims=True)*.14);pts=np.concatenate([P.mean(1)[:,None],pts],1);vu=np.zeros(len(P),bool);obs=np.array(obs,'f4')
    def part(w):
        v=np.ones(len(P),bool);v[w::4]=False
        for o in obs:
            for k in range(4):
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
    s=bpy.context.scene;h,w=a.shape[:2];im=bpy.data.images.new('d',w,h,float_buffer=True);im.colorspace_settings.name='Non-Color';b=np.ones((h,w,4),'f4');b[...,:3]=a[...,:3];im.pixels.foreach_set(b.reshape(-1));f=f'./_d{os.getpid()}';im.filepath_raw=f+'i.exr';im.file_format='OPEN_EXR';im.save()
    import subprocess;subprocess.run([sys.executable,'oidn.py',f+'i.exr',f+'o.npy'],check=True,stdout=subprocess.DEVNULL);r=np.load(f+'o.npy');os.remove(f+'i.exr');os.remove(f+'o.npy');return r
def panorama(centre,fichier,L=512,spp=96):
    s=bpy.context.scene;c=bpy.data.cameras.new('p');c.type='PANO';c.panorama_type='EQUIRECTANGULAR' if hasattr(c,'panorama_type') else None;o=bpy.data.objects.new('p',c);bpy.context.collection.objects.link(o);o.location=B(np.array(centre));o.rotation_euler=(math.pi/2,0,-math.pi/2);s.camera=o;s.render.resolution_x=L;s.render.resolution_y=L//2;s.cycles.samples=spp;s.cycles.use_denoising=True;s.render.image_settings.file_format='OPEN_EXR';s.render.filepath=os.path.abspath(fichier);bpy.ops.render.render(write_still=True)
