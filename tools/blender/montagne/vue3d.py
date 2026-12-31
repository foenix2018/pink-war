"""Vues en perspective du relief nu (contrôle rapide). python vue3d.py <travail> <sortie.jpg>"""
import bpy,sys,numpy as np,cv2;from mathutils import Vector
W,O=sys.argv[1:3];M=np.load(W+'/massif.npz',allow_pickle=True);h=M['h'].astype(float);n=641;s=bpy.context.scene;bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
x=-640+np.arange(n)*2.;z=-720+np.arange(n)*2.;X,Z=np.meshgrid(x,z);P=np.stack([X,-Z,h],2).reshape(-1,3);I=np.arange(n*n).reshape(n,n);F=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],2)[~M['interieur'][:-1,:-1]]
me=bpy.data.meshes.new('t');me.from_pydata(P,[],F.tolist());me.shade_smooth();gz,gx=np.gradient(h,2.);p=np.hypot(gx,gz)
c=np.where((p>.85)[...,None],(.20,.18,.17),(.055,.075,.03));c[(h>200)&(p<1.1)]=(.6,.62,.68);c[M['eP']<3.6]=(.22,.16,.11);c=np.dstack([c,np.ones_like(h)])
a=me.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',c.reshape(-1).astype('f4'));m=bpy.data.materials.new('m');m.use_nodes=True;v=m.node_tree.nodes.new('ShaderNodeVertexColor');v.layer_name='c';b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;m.node_tree.links.new(v.outputs[0],b.inputs[0]);me.materials.append(m)
o=bpy.data.objects.new('t',me);s.collection.objects.link(o)
bpy.ops.mesh.primitive_circle_add(vertices=64,radius=1,fill_type='NGON',location=(M['lac'][0],-M['lac'][1],M['lac'][2]));e=bpy.context.object;e.scale=(110,60,1);w=bpy.data.materials.new('w');w.use_nodes=True;q=w.node_tree.nodes['Principled BSDF'];q.inputs[0].default_value=(.02,.05,.08,1);q.inputs['Roughness'].default_value=.05;e.data.materials.append(w)
l=bpy.data.lights.new('s','SUN');l.energy=4;l.color=(1,.62,.42);lo=bpy.data.objects.new('s',l);s.collection.objects.link(lo);lo.rotation_euler=Vector((-.43,-.88,.34)).to_track_quat('Z','Y').to_euler()
wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.42,.38,.62,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.8
cam=bpy.data.cameras.new('c');cam.angle=1.25;cam.clip_end=6000;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=True;s.render.resolution_x,s.render.resolution_y=800,450;s.view_settings.view_transform='AgX' if 0 else 'Standard'
H=lambda x,z:h[int((z+720)/2),int((x+640)/2)]
V=[((20,H(20,170)+6,170),(0,90,-150)),((-60,330,420),(0,60,-150)),((-60,H(-60,-500)+14,-500),(-70,80,-700)),((-340,H(-340,-150)+12,-140),(-200,60,140)),((-34,H(-34,-92)+5,-92),(0,-20,200)),((420,300,-560),(0,120,-250))];L=[]
for a,b in V:
    p=Vector((a[0],-a[2],a[1]));t=Vector((b[0],-b[2],b[1]));co.location=p;co.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler();s.render.filepath=W+'/_v.png';bpy.ops.render.render(write_still=True);L.append(cv2.imread(W+'/_v.png'))
cv2.imwrite(O,np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,88])
