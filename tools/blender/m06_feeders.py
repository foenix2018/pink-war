"""Model four industrial substations, each in local metres for in-game terrain seating."""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Vector
dest=Path(sys.argv[sys.argv.index('--')+1])
plans=json.loads(Path(__file__).with_name('m06_feeder_dimensions.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={'concrete':(.39,.41,.42), 'plate':(.44,.49,.5),'steel':(.53,.56,.58),
 'oxidised':(.33,.22,.17),'corrugated':(.36,.39,.42),'dark':(.06,.069,.074),
 'scrapBlue':(.18,.25,.30),'ledWhite':(.83,.86,.92),'scrapGlass':(.26,.41,.48)}
mats={}
for k,c in palette.items():
    mat=bpy.data.materials.new(k);mat.diffuse_color=(*c,1);mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=mat.diffuse_color
    p.inputs['Roughness'].default_value=.96 if k=='concrete' else .68
    p.inputs['Metallic'].default_value=.04 if k=='concrete' else .61
    mats[k]=mat
def body(label,verts,faces,mat):
    m=bpy.data.meshes.new(label);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(label,m);bpy.context.collection.objects.link(o);o.data.materials.append(mats[mat]);return o
def box(label,x,y,z,w,d,h,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.name=label
    o.dimensions=(w,d,h);o.data.materials.append(mats[mat]);return o
def tube(label,a,b,r,mat,n=8):
    a,b=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=(b-a).length,location=(a+b)*.5)
    o=bpy.context.object;o.name=label;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    o.data.materials.append(mats[mat]);return o
for i,P in enumerate(plans):
    w,d,h=(P[k] for k in ('w','d','h'))
    existing=set(bpy.data.objects)
    # The skirt reaches below the sampled uphill and downhill corners.
    box('Radier béton ancré',0,0,-3.15,w+1.6,d+1.6,8.5,'concrete')
    box('Parement de socle',0,0,1.42,w+.53,d+.43,.56,'plate')
    box('Clos industriel',0,0,(h+1.13)/2,w-.20,d-.20,h-1.13,'scrapBlue' if i in (0,2) else 'corrugated')
    for s in (-1,1):
        for j in range(7):
            y=(j-3)*d*.134
            box('Bac acier à joint creux',s*w/2,y,h*.51,.17,d*.128,h*.72,'corrugated')
            box('Joint de bardage vertical',s*(w*.5+.09),y+d*.065,h*.52,.094,.069,h*.72,'plate')
        for z in [2.19,h*.58,h-.42]:
            box('Lisse vissée / latéral',s*(w*.5+.10),0,z,.20,d+.24,.112,'plate')
        for y in [-d*.47,-d*.13,d*.18,d*.47]:
            box('Pilastre métallique en U',s*(w*.5+.18),y,h*.52,.38,.35,h*.85,'steel')
    roof=.8+i*.25
    vs=[(-w*.54,-d*.53,h),(0,-d*.53,h+roof),(w*.54,-d*.53,h),
        (-w*.54,d*.53,h),(0,d*.53,h+roof),(w*.54,d*.53,h)]
    body('Toiture à deux versants',vs,[(0,1,4,3),(1,2,5,4)],'corrugated')
    for side in (-1,1):
        for k in range(1,7):
            x=side*k*w*.072;yroof=h+roof*(1-abs(x)/(w*.54))
            box('Joint debout du toit',x,0,yroof+.026,.066,d*1.058,.09,'plate')
        box('Gouttière pliée',side*w*.553,0,h-.05,.21,d*1.061,.21,'steel')
        for y in [-d*.45,d*.44]:
            tube('Descente de pluie',(side*w*.542,y,1.3),(side*w*.542,y,h-.05),.09,'steel')
    for y in [-d*.502,d*.502]:
        for x in [-w*.42,w*.42]:
            box('Pilastre de façade',x,y,h*.54,.47,.42,h*.80,'steel')
        box('Larmier frontal',0,y,h*.932,w*.95,.52,.21,'plate')
    # East/west face visible from the yard: three taller vent panels with fins.
    side=1 if P['x']<0 else -1
    x=side*w*.5
    for y in [d*.24,0,-d*.24]:
        box('Caisson de ventilation creusé',x+side*.36,y,h*.50,.60,2.52,2.53,'steel')
        box('Intérieur sombre de ventilation',x+side*.674,y,h*.50,.022,2.29,2.25,'dark')
        for j in range(7):
            box('Lame inclinée du ventilateur',x+side*.71,y,h*.50-.95+j*.306,.15,2.32,.132,'oxidised')
    # Real mounted access, piers, canopy and protective studs are outside the level bounds.
    for y in [-d*.34,d*.34]:
        box('Bloc-porte de service',x+side*.22,y,1.87,.28,2.18,3.54,'plate')
        box('Porte principale',x+side*.38,y,1.65,.046,1.68,2.92,'oxidised')
        box('Traverse / dessous de marquise',x+side*.88,y,3.57,1.68,2.60,.26,'steel')
        box('Marche béton',x+side*.64,y,.55,1.40,2.44,1.1,'concrete')
        for s in (-1,1):
            tube('Borne de protection',(x+side*1.12,y+s*1.08,.7),(x+side*1.12,y+s*1.08,1.86),.105,'steel')
        box('Applique de service',x+side*.429,y,3.19,.051,.47,.134,'ledWhite')
    # The yard-facing doors sit above a downhill grade. One continuous service
    # gallery connects them to a long steel stair rather than a floating doorstep.
    walk=x+side*1.48;edge=x+side*2.35;top=.60
    box('Galerie continue de maintenance',walk,0,top-.084,2.1,d-.65,.175,'grid' if 'grid' in mats else 'plate')
    for y in [-d*.43,-d*.20,d*.13,d*.43]:
        box('Jambe de galerie scellée',edge-side*.17,y,-3.02,.37,.45,7.21,'steel')
        tube('Écharpe de galerie',(edge-side*.16,y,-1.5),(x+side*.21,y,.43),.068,'steel')
    for y in [-d*.41,-d*.25,-d*.08,d*.10,d*.27,d*.45]:
        tube('Montant de garde-corps',(edge,y,top),(edge,y,top+1.11),.042,'steel')
    for z in [top+.52,top+1.10]:
        tube('Lisse de garde-corps',(edge,-d*.475,z),(edge,d*.47,z),.039,'steel')
    along=-d*.483;level=[-6.1,-3.8,-4.75,-6.2][i]
    count=round((top-level)/.17);run=count*.253
    for j in range(count):
        q=(j+1)/count
        box('Marche pliée antidérapante',walk,along-run+(j+.50)*.253,level+q*(top-level)-.046,1.30,.236,.093,'plate')
    for dx in [-.63,.63]:
        xx=walk+dx
        tube('Limons de l’escalier',(xx,along-run,level-.12),(xx,along,top-.12),.098,'steel',6)
        tube('Main courante rampante',(xx,along-run,level+1.05),(xx,along,top+1.05),.042,'steel')
        for q in [.06,.30,.53,.76,.98]:
            z=level+q*(top-level);y=along-run+q*run
            tube('Appui de main courante',(xx,y,z),(xx,y,z+1.05),.036,'steel')
    box('Semelle escalier contre terre',walk,along-run-.19,level-.73,1.75,1.10,1.22,'concrete')
    for j in range(i%3+1):
        ox=(j-.5)*2.1;oy=d*.28
        box('Embase de gaine toiture',ox,oy,h+roof*.66,1.28,1.28,.39,'plate')
        tube('Évacuation industrielle',(ox,oy,h+roof*.64),(ox,oy,h+roof+1.45+j*.24),.32,'oxidised')
        tube('Chapeau anti-pluie',(ox,oy,h+roof+1.42+j*.24),(ox,oy,h+roof+1.56+j*.24),.45,'steel')
    for dy in [-.42,.42]:
        tube('Conduite murale',(x+side*.28,dy,1.12),(x+side*.28,dy,h*.30),.107,'steel')
    bpy.ops.object.select_all(action='DESELECT')
    parts=list(set(bpy.data.objects)-existing)
    parts.sort(key=lambda o:o.name)
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.ops.object.join();o=bpy.context.object;o.name=f'Feeder {i}'
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False)
