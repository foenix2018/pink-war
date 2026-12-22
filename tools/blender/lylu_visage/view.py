# view.py blend sortie "[(az,el),..]" taille "[objets]" 
import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]);out=sys.argv[2];views=eval(sys.argv[3]);S=int(sys.argv[4]);names=eval(sys.argv[5]) if len(sys.argv)>5 else ('Tete','Eyes','Eyebrows','Eyelashes');N=int(sys.argv[6]) if len(sys.argv)>6 else 12
sc=bpy.context.scene
for o in sc.objects: o.hide_render=o.name not in names
import os
if os.environ.get('SKIN'):
    im=bpy.data.images.load(os.path.abspath(os.environ['SKIN']))
    for n in ('Tete','Avant-bras'):
        for nd in bpy.data.objects[n].data.materials[0].node_tree.nodes:
            if nd.type=='TEX_IMAGE' and 'rough' not in nd.image.name: nd.image=im
if os.path.exists('eyes2.png'):
    for nd in bpy.data.objects['Eyes'].data.materials[0].node_tree.nodes:
        if nd.type=='TEX_IMAGE': nd.image=bpy.data.images.load(os.path.abspath('eyes2.png'))
# FACTEUR : textures affichées telles quelles
for n in ('Tete','Hair','Avant-bras'):
    if n in bpy.data.objects:
        nt=bpy.data.objects[n].data.materials[0].node_tree;bs=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED');im=next(x for x in nt.nodes if x.type=='TEX_IMAGE' and 'rough' not in x.image.name)
        nt.links.new(im.outputs[0],bs.inputs['Base Color'])
        if n=='Hair': bs.inputs['Roughness'].default_value=.5
sc.render.engine='CYCLES';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.render.resolution_x=S;sc.render.resolution_y=int(S*1.2);sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('v');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.15,1);sc.world=w
c=Vector((0,-.08,1.69))
def area(p,e,col,sz):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=col;l.size=sz;ob=bpy.data.objects.new('a',l);sc.collection.objects.link(ob);ob.location=c+Vector(p);ob.rotation_euler=(c-ob.location).to_track_quat('-Z','Y').to_euler()
area((.9,-1.6,1.0),26,(1,.93,.86),.8);area((-1.2,-1.1,.2),7,(.8,.88,1),1.2);area((-.6,1.3,.9),22,(.55,.75,1),.6)
cam=bpy.data.cameras.new('c');cam.lens=85;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
for i,(az,el) in enumerate(views):
    a,e=math.radians(az),math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    co.location=c+d*.92;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f'{out}-{i}.png';bpy.ops.render.render(write_still=True)
