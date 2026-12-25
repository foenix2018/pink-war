# apercu.py sortie "zone[,zone…]" "x,y,z>x,y,z[>focale]" … : rendu Cycles direct (matières unies, vraies lumières), pour juger forme et ambiance avant cuisson
import sys,importlib,os;sys.path.insert(0,'.')
from cuisson import *
from PIL import Image
out=sys.argv[1];Zs=sys.argv[2].split(',');V=sys.argv[3:];W=int(os.environ.get('L','800'));H=W*9//16;spp=int(os.environ.get('SPP','20'))
s=scene0();ex=float(os.environ.get('EX','0'))
for i,z in enumerate(Zs):
    C=importlib.import_module('zones.'+z);P,N,U,m,mt=C.geometrie()
    for j,t in enumerate(mt):
        q=m==j
        if not q.any(): continue
        if t.get('img') is not None:
            n=t['img'] if isinstance(t['img'],str) else None;f=f'img/{n}.png'
            M=bpy.data.materials.new(f'i{i}{j}');M.use_nodes=True;ns,L=M.node_tree.nodes,M.node_tree.links;b=ns['Principled BSDF'];b.inputs['Roughness'].default_value=.8
            if n and os.path.exists(f): x=ns.new('ShaderNodeTexImage');x.image=bpy.data.images.load(os.path.abspath(f));L.new(x.outputs[0],b.inputs['Base Color']);L.new(x.outputs[1],b.inputs['Alpha'])
            u=U[q].copy();maille(f'z{i}i{j}',P[q],M,u);continue
        if hasattr(C,'peindre') and t['n'] in('therbe','tchemin','trocher','paroi','parois','bloc','iroc','iherbe','icendre'):
            col=C.peindre(P[q],N[q],np.full((q.sum(),3),j),[x['n'] for x in mt],np.zeros((q.sum(),3,3)));M=bpy.data.materials.new(f'pt{i}{j}');M.use_nodes=True;ns,L=M.node_tree.nodes,M.node_tree.links;v=ns.new('ShaderNodeVertexColor');v.layer_name='col';ns['Principled BSDF'].inputs['Roughness'].default_value=.95;L.new(v.outputs[0],ns['Principled BSDF'].inputs['Base Color'])
            o=maille(f'z{i}m{j}',P[q],M);o=o if o is not None else bpy.data.objects[f'z{i}m{j}'];k_=o.data.color_attributes.new('col','FLOAT_COLOR','CORNER');k_.data.foreach_set('color',np.concatenate([col,np.ones(col.shape[:2]+(1,))],2).astype('f4').ravel())
            fl=np.ones(len(P[q]),bool);o.data.polygons.foreach_set('use_smooth',fl);o.data.normals_split_custom_set(np.array([B(n_) for n_ in N[q].reshape(-1,3)]) if False else B(N[q].reshape(-1,3)));continue
        em=t.get('em',0);c=np.clip(np.array(t['c']),.02,.85) if not t.get('verre') else (.85,.9,.93);M=mat(f'z{i}m{j}'+('f' if t['role'] in('feuille','lierre','fleur') else 'g' if t['role']=='caillebotis' else ''),c,em=em,verre=t.get('verre',0))
        if not em and not t.get('verre') and t['role'] in('metal','vitre','eau','peint','sol','asphalte','tole'):
            ns,L=M.node_tree.nodes,M.node_tree.links;b=ns.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=max(.12,float(t.get('r',.5)));b.inputs['Metallic'].default_value=float(t.get('m',0) or 0);o=[x for x in ns if x.type=='OUTPUT_MATERIAL'][0];L.new(b.outputs[0],o.inputs[0])
        maille(f'z{i}m{j}',P[q],M)
    if i==0 or os.environ.get('LUM'): C.lumieres(globals())
    print(z,len(P),flush=True)
r=s.render;r.resolution_x,r.resolution_y=W,H;r.image_settings.file_format='PNG';s.cycles.samples=spp;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';s.view_settings.exposure=ex;r.film_transparent=False;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3
L=[]
for i,v in enumerate(V):
    a=v.split('>');p,q=(np.array([float(x) for x in a[k].split(',')]) for k in(0,1));c=bpy.data.cameras.new('c');c.clip_end=1e4;c.lens=float(a[2]) if len(a)>2 else 20;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=B(p);o.rotation_euler=(Vector(B(p))-Vector(B(q))).to_track_quat('Z','Y').to_euler();s.camera=o;r.filepath=f'/tmp/claude-0/s/257660981116/scratchpad/n19/vu/ap{i}.png';bpy.ops.render.render(write_still=True);L.append(Image.open(r.filepath).convert('RGB'));log('vue',i)
n=2 if len(L)>1 else 1;S=Image.new('RGB',(W*n,H*((len(L)+n-1)//n)));[S.paste(a,((i%n)*W,(i//n)*H)) for i,a in enumerate(L)];S.save(out,quality=88)
