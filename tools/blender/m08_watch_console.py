"""JANUS tower workstation, original Blender 4.3 mesh; runtime coordinates in metres."""
import bpy, math, sys, pathlib, gzip, json, os
from mathutils import Vector
PATH=pathlib.Path(__file__).resolve()
sys.path.insert(0,str(PATH.parent))
from pwm_export import export_pwm
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
OUT=PATH.parents[2]/'dist/assets/m08/models'
OUT.mkdir(parents=True,exist_ok=True)
names={'alloy':(.30,.37,.42),'graphite':(.056,.076,.087),'rubber':(.017,.024,.031),'rim':(.54,.62,.68),'key':(.114,.151,.18),'signal':(.26,.64,.71)}
mats={}
for k,c in names.items():
    m=bpy.data.materials.new(k);m.diffuse_color=(*c,1);mats[k]=m
parts=[]
def bv(x,y,z): return (x,-z,y)
def make(name,V,F,key,r=0,steps=2):
    me=bpy.data.meshes.new(name);me.from_pydata([bv(*p) for p in V],[],F);me.update()
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(mats[key]);parts.append(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    if r:
        m=o.modifiers.new('Arêtes usinées','BEVEL');m.width=r;m.segments=steps;m.affect='EDGES';m.harden_normals=True
        n=o.modifiers.new('Normales de tôle','WEIGHTED_NORMAL');n.keep_sharp=True
    return o
def loft(name,rings,key,r=0,steps=2):
    n=len(rings[0]);f=[tuple(range(n-1,-1,-1)),tuple(n*(len(rings)-1)+i for i in range(n))]
    for j in range(len(rings)-1):
        for i in range(n):
            a=n*j+i;b=n*j+(i+1)%n;f.append((a,b,b+n,a+n))
    return make(name,[v for ring in rings for v in ring],f,key,r,steps)
def octo(x1,x2,z1,z2,c):
    return [(x1+c,z1),(x2-c,z1),(x2,z1+c),(x2,z2-c),(x2-c,z2),(x1+c,z2),(x1,z2-c),(x1,z1+c)]
def slab(name,x1,x2,z1,z2,y1,y2,key,c=.022,r=.006,steps=2,tilt=0):
    if name.startswith('Capuchon'):
        rings=[]
        for y,f in [(y1,0),(y2,.0027)]:
            rings.append([(x,y+tilt*(x-(x1+x2)/2),z) for x,z in octo(x1+f,x2-f,z1+f,z2-f,c)])
        return loft(name,rings,key)
    if name.startswith('Gravure'): r=0
    return loft(name,[[(x,y+tilt*(x-(x1+x2)/2),z) for x,z in octo(x1,x2,z1,z2,c)] for y in (y1,y2)],key,r,steps)
def face(name,x1,x2,y1,y2,z1,z2,key,c=.018,r=.005):
    outline=octo(y1,y2,z1,z2,c)
    return loft(name,[[(x,y,z) for y,z in outline] for x in (x1,x2)],key,r)
def tube(name,coords,r,key):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=6;c.bevel_depth=r;c.bevel_resolution=1;c.use_fill_caps=True
    s=c.splines.new('BEZIER');s.bezier_points.add(len(coords)-1)
    for p,q in zip(s.bezier_points,coords):
        p.co=bv(*q);p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);c.materials.append(mats[key])
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH');parts.append(bpy.context.object)
def pod(name,x,z,r,h,y,key,sides=12):
    rings=[[(x+r*math.cos(2*math.pi*i/sides),Y,z+r*math.sin(2*math.pi*i/sides)) for i in range(sides)] for Y in (y,y+h)]
    return loft(name,rings,key,.002,1)

# Separate adjustable feet and recessed base; the silhouette tapers both ways.
for x in [1.617,1.932]:
 for z in [.003,1.009]:pod('Pied réglable en élastomère',x,z,.040,.054,.005,'rubber')
slab('Socle de châssis',1.575,1.979,-.062,1.066,.045,.099,'graphite',.066,.013)
# Pressed side panels, sculpted main cabinet with four distinct levels.
rings=[]
for h,x1,x2,z1,z2,c in [
 (.085,1.603,1.982,-.065,1.070,.070),
 (.189,1.514,1.994,-.119,1.128,.074),
 (.585,1.511,1.994,-.119,1.128,.077),
 (.726,1.469,1.993,-.143,1.150,.080)]:
 rings.append([(x,h,z) for x,z in octo(x1,x2,z1,z2,c)])
loft('Coque monocoque à épaulements galbés',rings,'graphite',.019,3)
for j,(z1,z2) in enumerate([(-.075,.462),(.541,1.083)]):
    face('Trappe encastrée '+str(j),1.489,1.523,.212,.567,z1,z2,'alloy',.037,.008)
    face('Bac inférieur ventilé',1.478,1.491,.252,.407,z1+.073,z2-.071,'rubber',.032,.004)
    # Real spaced and tilted vent louvers, with dark cavity behind.
    for i in range(5):
      y=.273+i*.025
      loft('Ailette emboutie',[[(1.477,y,z),(1.476,y+.011,z),(1.490,y+.024,z),(1.497,y+.018,z)] for z in [z1+.111,z2-.109]],'graphite',.002,1)
    face('Logement de loquet',1.480,1.495,.489,.542,z1+.202,z2-.064,'rubber',.010,.003)
    face('Loquet satiné',1.468,1.493,.502,.522,z1+.231,z2-.086,'rim',.007,.002)
for z in [-.088,1.102]:
    slab('Équerre inclinée de table',1.684,1.972,z-.043,z+.043,.642,.783,'alloy',.022,.010)
    pod('Boulon captif',1.79,z,.014,.014,.778,'rim',8)
# The palm rest is shaped from a stepped shell instead of a thick rectangular plank.
slab('Carénage du tablier',1.179,2.002,-.228,1.225,.758,.817,'graphite',.108,.019,3)
slab('Plateau usiné',1.159,2.005,-.219,1.214,.806,.850,'alloy',.109,.012,3)
slab('Bandeau avant affleurant',1.151,1.199,-.163,1.166,.802,.829,'rubber',.016,.005)
slab('Rail arrière des traversées',1.911,1.998,-.137,1.150,.846,.901,'graphite',.024,.007)
# Recessed keyboard on a shallow angled deck, staggered fitted cap rows and long space bar.
slab('Logement de touches incliné',1.226,1.554,.261,1.011,.848,.887,'rubber',.031,.006,2,.122)
for row,xx in enumerate([1.300,1.355,1.410,1.465]):
 for j in range(13):
    z=.291+(j+.50+(row%2)*.16)*.052
    y=.888+.122*(xx-1.39)
    slab('Capuchon de touche',xx-.019,xx+.022,z-.021,z+.021,y-.004,y+.012,'key',.007,.0025,1,.122)
    if row==3 and j<12:
      slab('Gravure de touche',xx-.003,xx+.004,z-.007,z+.007,y+.012,y+.013,'rim',.002,.0005,1)
slab('Barre espace',1.251,1.277,.463,.797,.867,.882,'key',.010,.003,1)
slab('Affleurant du pavé tactile',1.238,1.506,-.086,.199,.848,.872,'graphite',.042,.006,2)
slab('Pavé tactile céramique',1.270,1.477,-.065,.181,.869,.878,'key',.031,.004)
pod('Molette striée',1.401,1.098,.041,.036,.850,'graphite',16)
pod('Insert de commande',1.401,1.098,.029,.010,.880,'alloy',12)
pod('Voyant discret',1.300,1.104,.015,.008,.852,'signal',10)
# Both displays have shallow, bevelled housings; their live surfaces are added by the renderer.
for z,w in [(.692,.806),(-.001,.439)]:
    face('Écran : châssis à dos moulé',1.697,1.784,.967,1.329,z-w/2-.022,z+w/2+.022,'graphite',.018,.006)
    face('Coque arrière profilée',1.771,1.817,.996,1.303,z-w/2+.024,z+w/2-.024,'alloy',.035,.007)
    face('Lèvre de dalle fine',1.690,1.711,.980,.994,z-w/2-.008,z+w/2+.008,'rim',.006,.002)
    slab('Socle à rainure',1.734,1.954,z-.101,z+.101,.849,.881,'graphite',.038,.009)
    loft('Bras court incliné',[
      [(x,.873,Z) for x,Z in octo(1.835,1.923,z-.053,z+.053,.018)],
      [(x,1.038,Z) for x,Z in octo(1.777,1.854,z-.038,z+.038,.013)]],'alloy',.008)
    pod('Tourillon axe de bras',1.812,z,.035,.045,1.022,'rim',12)
    tube('Faisceau protégé',[(1.801,1.041,z+.08),(1.864,.987,z+.092),(1.903,.939,z+.108),(1.955,.900,z+.120),(1.954,.855,z+.121)],.010,'rubber')
    pod('Presse-étoupe',1.955,z+.121,.023,.032,.875,'rim',10)

meta={k:{'alpha':1,'color':list(c),'metalness':.65,'roughness':.48} for k,c in names.items()}
asset=OUT/'janus_watch_console.pwm.gz'
stats=export_pwm(parts,asset,meta,'PinkWars_N08_Pupitre_Janus.blend')
(OUT/'janus_watch_console_stats.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2)+'\n')
if os.environ.get('JANUS_BLEND_OUT'):
 bpy.ops.wm.save_as_mainfile(filepath=os.environ['JANUS_BLEND_OUT'])
print(stats,flush=True)
