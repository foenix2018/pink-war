"""Objective stations for Archives PINK. Local +Z faces the existing interaction."""
import json,math,pathlib,sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / commandes des archives');a.bevel=False
def hull(k,rings):
    bm=a.bm(k);rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for lo,hi in zip(rings,rings[1:]):
        for i in range(len(lo)):
            j=(i+1)%len(lo);bm.faces.new([lo[i],lo[j],hi[j],hi[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def panel(k,x,y,w,h,c,z1,z2):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    pts=[(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
    hull(k,[[(xx,yy,z) for xx,yy in pts] for z in [z1,z2]])
def wire(k,points,r):
    rings=[]
    for i,coords in enumerate(points):
        p=Vector(coords);direction=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/6)*u+math.sin(s*math.tau/6)*v)) for s in range(6)])
    hull(k,rings)
for kind in ['copy','exit']:
    panel(kind+'-dark',0,.085,.66,.146,.039,-.327,.300)
    panel(kind+'-metal',0,.165,.59,.071,.027,-.274,.263)
    post=.42 if kind=='copy' else .31
    panel(kind+'-shell',0,.584,post,.940,.068,-.215,.137)
    panel(kind+'-dark',0,.545,post-.082,.664,.061,.132,.170)
    for vx in [-1,1]:
        a.box(kind+'-metal',(vx*(post/2-.055),.569,.161),(.032,.64,.029))
        wire(kind+'-dark',[(vx*.112,.143,-.205),(vx*.132,.248,-.259),(vx*.143,.63,-.266),(vx*.151,.904,-.266),(vx*.166,1.027,-.247),(vx*.167,1.105,-.229)],.014)
        a.box(kind+'-metal',(vx*.144,.53,-.241),(.077,.058,.103))
        a.cyl(kind+'-dark',(vx*.115,.159,-.206),.030,.063,seg=6)
    h=1.255 if kind=='copy' else 1.22
    panel(kind+'-metal',0,h,.687,.577,.087,-.229,.203)
    panel(kind+'-dark',0,h,.620,.509,.073,.202,.240)
    for vx in [-1,1]:
        panel(kind+'-shell',vx*.278,h,.088,.43,.033,.239,.282)
        a.box(kind+'-metal',(vx*.282,h-.131,.284),(.039,.042,.024))
    panel(kind+'-screen',0,h+.075,.474,.211,.028,.237,.252)
    panel(kind+'-metal',0,h+.239,.538,.083,.025,.236,.251)
    for i in range(5):a.box(kind+'-dark',(-.17+i*.085,h+.242,.254),(.046,.018,.019))
    if kind=='copy':
        panel('copy-dark',-.074,1.105,.311,.105,.018,.238,.264)
        panel('copy-tray',-.074,1.105,.240,.069,.015,.261,.287)
        a.box('copy-tray',(-.074,1.102,.297),(.128,.034,.034))
        for x in [.12,.181,.235]:a.box('copy-shell',(x,1.102,.264),(.032,.033,.034))
    else:
        panel('exit-dark',.132,1.069,.214,.112,.027,.236,.277)
        panel('exit-lever',.132,1.074,.136,.075,.015,.266,.317)
        a.box('exit-lever',(.131,1.112,.308),(.086,.048,.045))
        for x in [-.20,-.144,-.088]:a.box('exit-shell',(x,1.076,.267),(.032,.033,.032))
# Entry read-head mounted directly on an existing rack upright, not a new hurdle.
panel('entry-dark',0,1.43,.340,.536,.045,-.039,.137)
panel('entry-metal',0,1.43,.309,.467,.044,.136,.159)
panel('entry-screen',0,1.480,.232,.194,.026,.153,.175)
for x in [-.097,.097]:a.box('entry-dark',(x,1.323,.165),(.049,.04,.031))
a.box('entry-dark',(0,1.151,-.016),(.088,.09,.078))
wire('entry-dark',[(0,1.153,-.014),(0,1.067,-.026),(.008,.994,-.08),(.032,.938,-.13),(.035,.820,-.145)],.013)
palette={'dark':(.22,.25,.28),'metal':(.54,.59,.64),'shell':(.43,.51,.55),'screen':(.29,.40,.48),'tray':(.54,.50,.29),'lever':(.74,.49,.21)}
objs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.75,(v if axis==2 else h)*.75)
    m=bpy.data.materials.new(mat);m.diffuse_color=(*palette[mat.split('-')[1]],1);me.materials.append(m)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objs,root/'dist/assets/m13/archive-controls.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objs},'m13_archive_controls.py')))
