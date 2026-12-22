import bpy,sys,math,numpy as np;sys.path.insert(0,'.')
from anatomie import *;from nets import nets
def mesh(name,v,q,x=0,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata(v.tolist(),[],q.tolist());m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);m.polygons.foreach_set('use_smooth',[True]*len(m.polygons));return o
def rendu(out,objs,res=(1600,900),z=.95,h=1.95,angs=(0,50,90,180)):
    sc=bpy.context.scene
    for o in objs:
        o.data.transform(o.matrix_world) if o.name in('Tete','Hair') else None;o.matrix_world.identity()
    for i,a in enumerate(angs):
        for o in objs:
            c=o if i==0 else o.copy()
            if i:sc.collection.objects.link(c)
            c.rotation_euler=(0,0,math.radians(a));c.location=(i*.62,0,0)
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=h*res[0]/res[1];co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    co.location=((len(angs)-1)*.62/2,-10,z);co.rotation_euler=(math.pi/2,0,0)
    sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.cycles.max_bounces=2
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.35,.42,1);w.node_tree.nodes['Background'].inputs[1].default_value=.5
    for rot,e in (((1.0,.1,-.9),3.4),((1.2,0,1.6),.9)):
        l=bpy.data.lights.new('l','SUN');l.energy=e;lo=bpy.data.objects.new('l',l);lo.rotation_euler=rot;sc.collection.objects.link(lo)
    sc.render.resolution_x,sc.render.resolution_y=res;sc.render.filepath=out;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    f,lo=(tissu,(-.42,-.24,.84)) if len(sys.argv)>2 and sys.argv[2]=='t' else (corps,(-.56,-.30,.10));F,ax=champ(f,lo,(-lo[0],.20,1.66),.007);v,q=nets(F,ax);o=mesh('corps',v,q);print(len(v))
    C=lambda z,lo=-1,hi=1:v[(abs(v[:,2]-z)<.006)&(abs(v[:,0])<hi)]
    for z in(1.60,1.47,1.36,1.10,.95):
        s=C(z,hi=.21 if z<1.2 or z>1.45 else .19);print(z,'demi-largeur',s[:,0].max().round(3),'avant',s[:,1].min().round(3),'arrière',s[:,1].max().round(3))
    print('épaules',2*v[v[:,2]>1.38][:,0].max())
    for n,a,b,t in(('bras',SH,EL,.55),('avant-bras',EL,HA,.25),('cuisse',HI,KN,.45),('mollet',KN,AN,.3)):
        p=a+(b-a)*t;u=(b-a)/np.linalg.norm(b-a);w=v-p;k=(abs(w@u)<.006)&(np.linalg.norm(w,axis=1)<.13);r=np.linalg.norm(w[k]-np.outer(w[k]@u,u),axis=1);print(n,'tour',round(2*math.pi*r.mean()*100,1),'cm')
    m=bpy.data.materials.new('c');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.42,.33,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55;o.data.materials.append(m)
    bpy.ops.wm.append(directory='parts.blend/Object/',files=[{'name':'Tete'},{'name':'Hair'}]) 
    extra=[x for x in bpy.data.objects if x.name in('Tete','Hair')]
    for x in extra:x.parent=None
    rendu(''+sys.argv[1],[o]+extra,z=1.3,h=1.15)
