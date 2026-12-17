"""Three original conifer silhouettes in two geometric levels of detail."""
import bpy,math,random,sys
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
destination=Path(sys.argv[sys.argv.index('--')+1])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
material=bpy.data.materials.new('Conifères · écorce et aiguilles');material.use_nodes=True
nodes=material.node_tree.nodes
a=nodes.new('ShaderNodeVertexColor');a.layer_name='Teintes forestières'
material.node_tree.links.new(a.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
material.use_backface_culling=False
def cutout(name,path):
    m=material.copy();m.name=name
    ns=m.node_tree.nodes;pr=ns.get('Principled BSDF')
    img=bpy.data.images.load(str(path),check_existing=True);img.pack()
    tx=ns.new('ShaderNodeTexImage');tx.image=img
    vc=next(n for n in ns if n.type=='VERTEX_COLOR')
    mul=ns.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
    m.node_tree.links.new(vc.outputs['Color'],mul.inputs[1]);m.node_tree.links.new(tx.outputs['Color'],mul.inputs[2])
    m.node_tree.links.new(mul.outputs[0],pr.inputs['Base Color'])
    m.node_tree.links.new(tx.outputs['Alpha'],pr.inputs['Alpha'])
    return m
maps=Path(__file__).with_name('conifer_maps')
leafmat=cutout('Aiguilles',maps/'rameau.png')
farcards=[cutout('Canopée '+str(i),maps/f'lointain_{i}.png') for i in range(3)]
params=[
 {'name':'Epicéa','h':10.7,'spread':3.04,'lean':(.46,.22),'rings':8,'branches':4,'lo':.20,'hi':.93,'palette':(.045,.109,.051)},
 {'name':'Pin','h':9.55,'spread':3.77,'lean':(.81,-.32),'rings':6,'branches':5,'lo':.43,'hi':.97,'palette':(.071,.117,.056)},
 {'name':'Conifère Fendu','h':11.8,'spread':2.99,'lean':(-.48,.67),'rings':7,'branches':4,'lo':.25,'hi':.92,'palette':(.051,.092,.057)},
]
for species,p in enumerate(params):
 for detail in (True,False):
    rng=random.Random(9202+819*species+int(detail))
    H=p['h'];W=p['spread'];L=p['lean']
    vv=[];cc=[];ff=[];uvs=[];mi=[]
    def add(pts,faces,color,uv=None,mat=0):
        ia=len(vv);vv.extend(pts);cc.extend(color);ff.extend(tuple(ia+k for k in f) for f in faces)
        uvs.extend(uv or [(0,0)]*len(pts));mi.extend([mat]*len(faces))
    def center(t):
        return Vector((L[0]*t*t+.14*sin(6*t),L[1]*t*t+.12*sin(7*t),H*t))
    def colors(tone,n,w=.19):
        return [tuple(x*(1+rng.uniform(-w,w)) for x in tone)+(1.,) for _ in range(n)]
    def wood(path,radii,n=5):
        pts=[];faces=[]
        for i,(pnt,r) in enumerate(zip(path,radii)):
            axis=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
            rot=Vector((0,0,1)).rotation_difference(axis)
            pts.extend(pnt+rot@Vector((r*cos(k*2*pi/n),r*sin(k*2*pi/n),0)) for k in range(n))
        for j in range(len(path)-1):
            faces.extend((j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k) for k in range(n))
        add(pts,faces,colors((.093,.052,.028),len(pts),.29))
    ts=[-.019,0,.33,.62,.86,1] if detail else [-.019,.42,1]
    if detail:wood([center(t) for t in ts],[max(.032,.35*(1-t)**1.17) for t in ts],6)
    if detail:
      def frond(root,angle,length,width,sag):
        axis=Vector((cos(angle),sin(angle),0));side=Vector((-sin(angle),cos(angle),0))
        def xyz(t,b,y):return root+axis*(t*length)+side*(b*width)+Vector((0,0,y))
        # Open pockets along serrated edges give needles readable silhouettes, not solid cones.
        coords=[(0,0,0),(.21,-.37,.13),(.36,-.62,-.13),(.51,-.39,-.08),(.67,-.30,-.20),(1,0,sag),(.69,.31,-.21),(.49,.53,-.14),(.32,.68,-.08),(.20,.35,.10)]
        pts=[xyz(*c) for c in coords]+[xyz(.39,.02,.13)]
        faces=[(10,i,(i+1)%10) for i in range(10)]
        tone=tuple(x*(.82+rng.random()*.32) for x in p['palette'])
        add(pts,faces,colors(tone,11,.13),[(u,.5+v*.70) for u,v,_ in coords]+[(.39,.51)],1)
      for j in range(p['rings']):
        t0=p['lo']+(p['hi']-p['lo'])*j/max(1,p['rings']-1)
        for k in range(p['branches']):
            if (j+2*k)%11==8:continue
            t=t0+rng.uniform(-.041,.039);root=center(t)
            phase=2*pi*k/p['branches']+j*2.39+rng.uniform(-.23,.27)
            f=(1-t)**(.76 if species==0 else .44)
            length=W*f*(.76+rng.random()*.49)*(1 if species!=2 or cos(phase)>-.38 else .62)+.30
            axis=Vector((cos(phase),sin(phase),0))
            tip=root+axis*length+Vector((0,0,-.17 if j<3 else .22))
            hinge=root+axis*(length*.46)+Vector((0,0,-.26))
            if j<5:wood([root,hinge,tip],[.107*(1-t)+.031,.057,.013],4)
            frond(root+axis*(length*.05),phase,length*.99,1.46*(1-t)+.45,.29+rng.uniform(-.1,.22))
            frond(root+axis*(length*.17)+Vector((0,0,-.09)),phase+.42,length*.80,1.27*(1-t)+.29,.08)
            if (j+k)%2==0:frond(hinge,phase-.46,length*.55,.84*(1-t)+.18,-.21)
      for j in range(3):frond(center(.92+j*.025),j*2.1,.62-j*.13,.47-j*.07,.30)
    else:
      # Three crossed needle cards, baked to the same three silhouettes.
      for az in (0,pi/3,2*pi/3):
        axis=Vector((cos(az),sin(az),0));w=W*1.27
        p0=center(-.023);p1=center(1.02)
        pts=[p0-axis*w,p0+axis*w,p1+axis*w,p1-axis*w]
        tone=tuple(x*1.31 for x in p['palette'])
        add(pts,[(0,1,2,3)],[(*tone,1)]*4,[(0,0),(1,0),(1,1),(0,1)],0)
    name=('Proche' if detail else 'Loin')+' '+str(species)
    m=bpy.data.meshes.new(name);m.from_pydata(vv,[],ff);m.update()
    q=m.color_attributes.new(name='Teintes forestières',type='FLOAT_COLOR',domain='POINT');q.data.foreach_set('color',[v for c in cc for v in c])
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    o.data.materials.append(material if detail else farcards[species])
    if detail:o.data.materials.append(leafmat)
    for face,mid in zip(m.polygons,mi):face.material_index=mid
    layer=m.uv_layers.new(name='Needle UV')
    layer.data.foreach_set('uv',[x for f in ff for i in f for x in uvs[i]])
    o['Arbre']=p['name'];o['Niveau de détail']='proche' if detail else 'lointain'
bpy.ops.wm.save_as_mainfile(filepath=str(destination.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(destination),export_format='GLB',export_animations=False)
