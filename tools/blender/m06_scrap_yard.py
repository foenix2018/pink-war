"""Model the Vesper-Nord scrap yard with Blender against the authored game layout."""
import bpy, json, math, random, sys
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
here=Path(__file__).parent
manifest=json.loads((here/'m06_scrap_layout.json').read_text())
dest=Path(sys.argv[sys.argv.index('--')+1])
rng=random.Random(60698)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={
 'scrapBallast':(.15,.17,.19,.95,.05),'scrapLane':(.19,.21,.23,.87,.04),'walkSlab':(.31,.33,.32,.88,.04),
 'seal':(.045,.054,.06,.92,.1),'grid':(.16,.18,.17,.68,.55),'servicePaint':(.52,.38,.08,.82,.16),
 'oxidised':(.22,.15,.11,.84,.53),'rust':(.25,.22,.16,.82,.47),'plate':(.31,.34,.36,.53,.73),
 'steel':(.34,.38,.41,.42,.76),'dark':(.045,.052,.061,.79,.53),'graphite':(.095,.12,.145,.63,.64),
 'black':(.03,.036,.041,.88,.08),'pressPaint':(.60,.44,.105,.76,.25),'aegis':(.14,.20,.26,.68,.5),
 'glass':(.11,.23,.28,.2,.6),'fenceMesh':(.21,.23,.24,.8,.55),'ledYellow':(.99,.48,.06,.49,0),
 'scrapBlue':(.18,.28,.34,.69,.45),'scrapRed':(.31,.15,.12,.77,.44),'scrapGrey':(.35,.38,.38,.73,.45),
 'rubberSalvage':(.04,.04,.04,.87,.02),'scrapGlass':(.18,.31,.35,.3,.40),'ledWhite':(.81,.88,.94,.33,0),'white':(.60,.63,.62,.75,.30)
}
mats={}
for k,(r,g,b,rough,metal) in palette.items():
    material=bpy.data.materials.new(k); material.diffuse_color=(r,g,b,1)
    material.use_nodes=True; sh=material.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=(r,g,b,1);sh.inputs['Roughness'].default_value=rough;sh.inputs['Metallic'].default_value=metal
    if k.startswith('led'):
        sh.inputs['Emission Color'].default_value=(r,g,b,1);sh.inputs['Emission Strength'].default_value=1.8
    mats[k]=material
groups={}; current='Ground'
def bucket(k):
    global current
    current=k
    if k not in groups: groups[k]=[]
def B(p): return (p[0],-p[2],p[1])
def mesh(label,pts,faces,mat,smooth=False,uv=None):
    data=bpy.data.meshes.new(label);data.from_pydata([B(p) for p in pts],[],faces);data.update()
    obj=bpy.data.objects.new(label,data);bpy.context.collection.objects.link(obj)
    data.materials.append(mats[mat]); groups.setdefault(current,[]).append(obj)
    for poly in data.polygons:poly.use_smooth=smooth
    if uv:
        layer=data.uv_layers.new(name='Surface UV')
        for loop in data.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    return obj
def bevel(o,width=.032):
    mod=o.modifiers.new('Usinage des arêtes','BEVEL');mod.width=width;mod.segments=1;mod.affect='EDGES'
    mod=o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL');mod.keep_sharp=True
def box(label,x,z,y,w,d,h,mat,edge=0):
    pts=[(x+u*w*.5,y+k*h,z+v*d*.5) for k in (0,1) for u,v in ((-1,-1),(-1,1),(1,1),(1,-1))]
    a=mesh(label,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat)
    if edge:bevel(a,edge)
    return a
def cyl(label,a,b,r1,r2,mat,n=10):
    va,vb=Vector(B(a)),Vector(B(b));axis=(vb-va).normalized();q=Vector((0,0,1)).rotation_difference(axis)
    points=[]
    for p,r in [(va,r1),(vb,r2)]:
        points.extend(p+q@Vector((r*cos(i*2*pi/n),r*sin(i*2*pi/n),0)) for i in range(n))
    g=[(v.x,v.z,-v.y) for v in points]
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    obj=mesh(label,g,faces,mat); 
    for p in obj.data.polygons:p.use_smooth=len(p.vertices)==4
    return obj
def plane(label,pts,mat):
    return mesh(label,pts,[tuple(range(len(pts)))],mat)
def rect(label,a,b,c,d,y,mat):
    return plane(label,[(a,y,c),(a,y,d),(b,y,d),(b,y,c)],mat)
def slab_profile(label,x,z,y,w,d,h,mat):
    c=min(w,d)*.11
    outline=[(-w/2+c,-d/2),(-w/2,-d/2+c),(-w/2,d/2-c),(-w/2+c,d/2),(w/2-c,d/2),(w/2,d/2-c),(w/2,-d/2+c),(w/2-c,-d/2)]
    pts=[(x+u,y+layer*h,z+v) for layer in (0,1) for u,v in outline]
    return mesh(label,pts,[tuple(range(7,-1,-1)),tuple(range(8,16))]+[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)],mat)
def lathe(label,x,z,profile,mat,n=10):
    pts=[(x+r*cos(i*2*pi/n),y,z+r*sin(i*2*pi/n)) for y,r in profile for i in range(n)]
    faces=[]
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n;faces.append((a,a+n,b+n,b))
    a=mesh(label,pts,faces,mat,True);return a

# Yard surface, using authored footprints and slab joints. Thin borders are recessed
# visually; the walkable reference remains the original collision plane at y=0.
bucket('Ground')
rect('Fond de cour en granulats',-96,-30,30,96,.008,'scrapBallast')
for a in manifest['inlays']:
    if a['type']=='ballast':continue
    m={'dalle':'walkSlab','worn':'scrapLane','service':'plate'}[a['type']]
    rect(a['type'],a['x1'],a['x2'],a['z1'],a['z2'],a['y'],m)
for pts in manifest['access']:
    poly=[(x,.025,z) for x,z in pts]
    area=sum(x*z1-x1*z for (x,y,z),(x1,y1,z1) in zip(poly,poly[1:]+poly[:1]))
    plane('Accès béton de la brèche',poly if area<0 else poly[::-1],'scrapLane')
for x in [-32.2,-37.4,-42.25,-46.69]:
    rect('Joint scié',x,x+.034,82.04,85.94,.027,'seal')
for x in [-44.85,-39.8,-33.25]:
    for z in [82.098,85.81]:
        rect('Peinture de bord usée',x,x+1.23,z,z+.09,.028,'servicePaint')
for x in [-64,-60.4,-56.4,-52.55,-48.3]:
    for z in [54.1,57.8,61.45,65.1,68.6]:
        if -63.6<x<-45.8 and z<69:rect('Joint du tablier',x-.03,x+.03,z,z+3.45,.021,'seal')
for x in [-52.6,-53.4,-54.1]:
    rect('Châssis du caniveau',x-.25,x+.25,67.48,67.91,.026,'seal')
    rect('Grille de sol',x-.219,x+.219,67.51,67.88,.028,'grid')
    for z in [67.57,67.65,67.73,67.80]:rect('Rainure',x-.183,x+.183,z,z+.017,.030,'seal')
for x,z,s in [(-34.4,83.37,1),(-45.1,83.95,.8),(-51.05,71.72,.42),(-60,66.1,1.42),(-74,80.8,1.8)]:
    poly=[(x+u*s,.032,z+v*s) for u,v in [(-1.10,-.38),(-.91,.37),(.43,.45),(1.21,.08),(.77,-.47),(-.32,-.62)]]
    plane('Reprise irrégulière d’enrobé',poly,'scrapLane' if x<-54 else 'seal')

# Perimeter and the exact passage at z=84. Real posts, sockets, cross-braces and a
# translucent chain-link panel are separate surfaces, with no wire across the breach.
bucket('Fences')
def fence(x1,z1,x2,z2,h):
    dx,dz=x2-x1,z2-z1;length=math.hypot(dx,dz);n=math.ceil(length/3.3)
    for i in range(n+1):
        x,z=x1+dx*i/n,z1+dz*i/n
        box('Pied scellé',x,z,.006,.42,.42,.18,'walkSlab',.028)
        box('Montant',x,z,.14,.118,.118,h-.10,'steel')
        box('Capuchon',x,z,h+.027,.15,.15,.048,'plate',.012)
        if i%4==0 and i<n:
            u,v=dx/n,dz/n
            cyl('Jambe de force',(x,h*.44,z),(x+u*.36,.16,z+v*.36),.033,.033,'steel',6)
    for y in [.31,h*.56,h-.10]:
        cyl('Lisse galvanisée',(x1,y,z1),(x2,y,z2),.026,.026,'steel',6)
    mesh('Grillage tressé',[(x1,.19,z1),(x2,.19,z2),(x2,h-.17,z2),(x1,h-.17,z1)],[(0,1,2,3)],'fenceMesh',False,[(0,0),(length/2,0),(length/2,h/2),(0,h/2)])
for o in manifest['wall']:
    x,z,h=o['x'],o['z'],o['height']
    if o['hx']>o['hz']:fence(x-o['hx'],z,x+o['hx'],z,h)
    else:fence(x,z-o['hz'],x,z+o['hz'],h)
fence(-97.6,33,-97.6,97.6,3.2);fence(-97.6,97.6,-31.6,97.6,3.2)
for z in [80.76,87.24]:
    box('Douille de la brèche',-30,z,.12,.32,.24,.48,'oxidised',.018)
    for y in [.22,.48]:box('Collier',-30,z,y,.39,.27,.055,'steel',.008)

# Smooth aggregate banks. Homogeneous ground coordinates and bounded silhouettes
# remain inside the original collider. Oily torn plates and grounded robot parts.
def mound(o):
    x,z,r=o['x'],o['z'],o['mound']; peak=.60+.155*r; n=16;turn=rng.uniform(-pi,pi)
    pts=[(x+r*.13,peak*.86,z-r*.12)]
    for frac,y in [(.22,.96),(.49,.65),(.72,.33),(.975,.012)]:
        for i in range(n):
            a=i*2*pi/n+turn
            f=frac*r*(.86+.085*cos(a*3+turn)+.075*sin(a*5+turn))
            tilt=1+.22*cos(a-turn+.3)+.15*sin(3*a+turn)
            pts.append((x+cos(a)*f+r*.12*(1-frac),max(.012,peak*y*tilt*(1+rng.uniform(-.09,.10))),z+sin(a)*f-r*.11*(1-frac)))
    faces=[]
    for i in range(n):
        j=(i+1)%n;faces.append((0,1+j,1+i))
        for ring in range(3):
            a=1+ring*n;b=a+n;faces.extend([(a+i,a+j,b+j),(a+i,b+j,b+i)])
    mesh('Talus de scories compactées',pts,faces,'scrapBallast',True)
    def bed(xq,zq):
        for ia,ib,ic in faces:
            ax,ay,az=pts[ia];bx,by,bz=pts[ib];cx,cy,cz=pts[ic]
            den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
            if abs(den)<1e-8:continue
            u=((bz-cz)*(xq-cx)+(cx-bx)*(zq-cz))/den
            v=((cz-az)*(xq-cx)+(ax-cx)*(zq-cz))/den
            if min(u,v,1-u-v)>=-.0005:return u*ay+v*by+(1-u-v)*cy
        return .011
    for i in range(26):
        a=rng.uniform(-pi,pi);d=r*rng.uniform(.34,.81);cx=x+cos(a)*d;cz=z+sin(a)*d
        w=rng.uniform(.18,.50)*(1.55 if i%7==0 else 1);z0=bed(cx,cz)
        if z0<.08 and d<.55*r:continue
        vs=[];phi=rng.uniform(-pi,pi)
        for u,v in [(-.84,-.32),(-.57,-.61),(.55,-.49),(.87,-.04),(.46,.51),(-.49,.42)]:
            dx=(u*cos(phi)-v*sin(phi))*w;dz=(u*sin(phi)+v*cos(phi))*w
            h=bed(cx+dx,cz+dz)+.03
            vs.append((cx+dx,h,cz+dz))
        pts2=vs+[(a,h+w*(.16+.42*rng.random()),b) for a,h,b in vs]+[(cx,z0+w*.39,cz)]
        faces2=[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]
        faces2 += [(12,i+6,(i+1)%6+6) for i in range(6)]
        mesh('Chute froissée / tôle arrachée',pts2,[f[::-1] for f in faces2],'oxidised' if i%3 else 'plate')
    # Distinct salvage silhouettes: each base is sunk into its local bank, not floated.
    cx=x+r*.13;cz=z-.11*r;top=bed(cx,cz)-.13
    cyl('Embase boulonnée',(cx,top-.12,cz),(cx,top+.21,cz),.49,.39,'pressPaint',12)
    mode=int(abs(x+z))%3
    d=(cos(turn),sin(turn));u=(-d[1],d[0])
    joint=(cx+d[0]*(.43+mode*.22),top+.71+mode*.12,cz+d[1]*(.43+mode*.22))
    tip=(joint[0]+d[0]*(.59+mode*.15),joint[1]+(.25,-.43,.46)[mode],joint[2]+d[1]*(.59+mode*.15))
    for k in [-1,1]:
        a=(cx+u[0]*.15*k,top+.19,cz+u[1]*.15*k)
        b=(joint[0]+u[0]*.15*k,joint[1],joint[2]+u[1]*.15*k)
        cyl('Joue de bras récupéré',a,b,.102,.13,'pressPaint',6)
        c=(tip[0]+u[0]*.095*k,tip[1],tip[2]+u[1]*.095*k)
        cyl('Section télescopique éventrée',b,c,.098,.065,'plate',8)
    cyl('Axe de rotule',(joint[0]+u[0]*.24,joint[1],joint[2]+u[1]*.24),(joint[0]-u[0]*.24,joint[1],joint[2]-u[1]*.24),.135,.135,'steel',10)
    cyl('Vérin de récupération',(cx+d[0]*.26,top+.20,cz+d[1]*.26),joint,.071,.047,'steel',9)
    c=(joint[0]+d[0]*.1,joint[1]-.37,joint[2]+d[1]*.1)
    cyl('Flexible pendant',joint,c,.022,.021,'black',5)
    for dx,dz in [(-.56,.73),(.73,.64)]:
        box('Berceau tordu',cx+dx,cz+dz,max(.08,top-.3),.40,.64,.26,'rust',.042)
    for dx,dz in [(-.88,-.28),(.69,-.47)]:
        cyl('Roue de service',(cx+dx-.09,top-.14,cz+dz),(cx+dx+.09,top-.14,cz+dz),.26,.27,'black',12)
for o in manifest['masses']:
    if o['kind']=='scrap':
        bucket('Mounds west' if o['x']<-66 else 'Mounds east');mound(o)

bucket('Press')
o=next(a for a in manifest['masses'] if a['kind']=='press');x,z=o['x'],o['z']
slab_profile('Semelle ancrée',x,z,.013,4.65,4.55,.37,'dark')
slab_profile('Plateau inférieur',x,z,.39,3.89,3.88,.22,'plate')
slab_profile('Traverse haute',x,z,3.55,4.50,4.25,.62,'pressPaint')
for dx in [-1.76,1.76]:
    for dz in [-1.63,1.63]:
        xx,zz=x+dx,z+dz
        box('Poteau de presse',xx,zz,.42,.57,.60,3.14,'pressPaint',.08)
        box('Nervure',xx+(.273 if dx>0 else -.273),zz,.77,.10,.27,2.50,'plate',.018)
        for y in [.66,.89,3.21]:
            box('Bride mécano-soudée',xx,zz,y,.67,.67,.10,'oxidised',.025)
    cyl('Retour hydraulique',(x+dx,.51,z-1.99),(x+dx,3.52,z-1.99),.069,.069,'steel')
# Flanged box beam, stiffener webs, twin end brackets and a plumbed return manifold.
for dz in [-2.08,2.08]:
    box('Lèvre supérieure de traverse',x,z+dz,4.075,4.39,.11,.08,'steel',.022)
    box('Semelle inférieure de traverse',x,z+dz,3.54,4.42,.15,.13,'graphite',.022)
    for dx in [-1.88,-1.34,1.34,1.88]:
        pts=[(x+dx+u*.16,y,z+dz+v*(.10 if y>3.9 else .17)) for u in (-1,1) for y,v in [(3.67,-1),(3.67,1),(4.06,-1)]]
        a=mesh('Gousset soudé',pts,[(0,1,2),(5,4,3),(0,3,4,1),(2,5,3,0),(1,4,5,2)],'plate')
        bevel(a,.014)
    for dx in [-1.67,-.65,.65,1.67]:
        cyl('Boulon de bride',(x+dx,3.77,z+dz-.049),(x+dx,3.77,z+dz+.10),.063,.055,'steel',6)
for dx in [-1.70,1.70]:
    for dz in [-1.94,1.94]:
        for dd in [-.24,.24]:
            cyl('Ancrage de platine',(x+dx+dd,.369,z+dz),(x+dx+dd,.454,z+dz),.065,.047,'steel',6)
box('Centrale hydraulique arrière',x,z+1.74,.61,1.43,.66,.47,'graphite',.045)
for dz in [1.32,1.47,1.62,1.77,1.92]:
    box('Nervure du carter de pompe',x,z+dz,1.065,1.21,.04,.055,'plate')
for dx in [-.48,.48]:
    path=[(x+dx,.99,z+1.84),(x+dx,1.32,z+1.84),(x+dx,1.49,z+2.01),(x+dx,3.33,z+2.01),(x+dx,3.48,z+1.88)]
    for aa,bb in zip(path,path[1:]):cyl('Ligne hydraulique de retour',aa,bb,.032,.032,'steel',6)
for dx in [-.67,.67]:
    cyl('Corps de piston',(x+dx,2.11,z),(x+dx,3.57,z),.32,.37,'graphite',16)
    cyl('Tige de piston',(x+dx,1.41,z),(x+dx,2.38,z),.12,.12,'steel',16)
slab_profile('Table mobile',x,z,1.31,2.65,2.53,.29,'steel')
for zz in [z-.85,z-.2,z+.45]:
    box('Rail de chargement',x,zz,.61,2.82,.11,.16,'oxidised')
box('Coffret latéral',x+1.8,z+1.86,1.4,.57,.39,.77,'graphite',.048)
for i,m in enumerate(['ledYellow','ledWhite','dark']):
    cyl('Voyant protégé',(x+1.65+i*.147,1.94,z+2.068),(x+1.65+i*.147,1.94,z+2.115),.033,.033,m)
for y in [1.73,1.83,1.91]:
    box('Évent du coffret',x+1.8,z+2.058,y,.39,.035,.038,'steel')
key=manifest['key'];x,z=key['x'],key['z']
bucket('Key stand')
slab_profile('Semelle du porte-clé',x,z,.01,.49,.43,.09,'plate')
for dx in [-.146,.146]:
    box('Pied du support',x+dx,z-.058,.095,.075,.09,.91,'oxidised',.012)
    box('Soudure du support',x+dx,z-.058,.095,.135,.17,.06,'steel')
slab_profile('Bac du porte-clé',x,z-.023,1.003,.53,.33,.08,'steel')
box('Logement antidérapant',x,z-.02,1.08,.24,.157,.013,'black')
bucket('Key item')
slab_profile('Clé numérique du chantier',x,z,1.093,.108,.13,.023,'pressPaint')
box('Matrice et contact',x,z-.031,1.117,.067,.041,.01,'dark')
box('Témoin de la clé',x,z+.014,1.118,.046,.017,.007,'ledYellow')

# The prefabricated sorting room. Every frame stays inside the authored walls;
# the opening is built from separated returns, with no panel over the walk line.
bucket('Shelter')
for o in manifest['shelter']['walls']:
    x,z,y,w,d,h=[o[k] for k in ('x','z','y','w','d','h')]
    box('Panneau d’abri',x,z,y,w,d,h,'plate' if o['kind']=='partition' else 'dark',.023)
    if o['kind']=='partition' and h>2:
        box('Souple de soubassement',x,z,y+.04,w,d,.38,'oxidised',.012)
        along=w>d;n=max(1,int(max(w,d)/.48))
        for i in range(n):
            u=(i+.5-n/2)*(max(w,d)/n)
            if along:box('Nervure pliée',x+u,z+d*.52,y+.42,.048,.045,h-.53,'steel')
            else:box('Nervure pliée',x+w*.52,z+u,y+.42,.045,.048,h-.53,'steel')
for o in manifest['shelter']['shelters']:
    x,z,y,w,d=[o[k] for k in ('x','z','y','w','d')]
    rect('Dalle du local de tri',x-w*.5,x+w*.5,z-d*.5,z+d*.5,y+.022,'walkSlab')
    for u in [-1.55,0,1.55]:
        box('Poutrelle de plafond',x+u,z,y+3.17,.085,d-.18,.12,'graphite')
    for v in [-1.35,1.35]:
        box('Plafonnier fixé',x,z+v,y+3.14,1.64,.18,.07,'dark')
        box('Diffuseur mat',x,z+v,y+3.125,1.47,.12,.018,'ledWhite')
for o in manifest['shelter']['doors']:
    x,z,y,h,g=[o[k] for k in ('x','z','y','h','gap')]
    for s in [-1,1]:
        box('Jambage de la baie',x+s*(g/2+.080),z,y,.154,.28,h,'steel',.015)
        box('Panneau mobile rangé',x+s*(g/2+.63),z+.21,y+.054,1.05,.10,h-.15,'oxidised',.026)
    box('Rail double',x,z+.112,y+h,g+2.24,.23,.18,'steel',.016)
for o in manifest['shelter']['furniture']:
    x,z,y,w,d=[o[k] for k in ('x','z','y','w','d')]
    for u in [-w*.42,w*.42]:
        for v in [-d*.38,d*.38]:box('Pied établi',x+u,z+v,y,.09,.09,.91,'graphite')
    box('Plateau rainuré',x,z,y+.895,w,d,.086,'steel',.026)
    box('Bloc tiroirs',x-w*.28,z,y+.146,.57,.75,.71,'plate',.04)
    for i in range(3):box('Poignée de tiroir',x-w*.28,z+.385,y+.32+i*.16,.23,.05,.034,'steel',.008)
    box('Bac outils',x+w*.26,z-.19,y+.99,.37,.31,.11,'oxidised',.023)
    box('Lecteur incliné',x+w*.27,z+.07,y+1.016,.18,.21,.19,'graphite',.025)

# Exterior roof seams and a real recessed threshold. No geometry crosses the door.
x,z=-76.584,39.035
for dx in [-2.56,2.56]:
    box('Potelet de façade sur platine',x+dx,z+.155,.045,.112,.14,3.32,'steel',.014)
    box('Platine du potelet',x+dx,z+.15,.009,.29,.26,.046,'plate',.009)
box('Solin plié du bandeau',x,z+.152,3.508,7.44,.19,.115,'steel',.024)
box('Gouttière d’abri',x,z+.356,3.413,7.44,.18,.09,'graphite',.012)
for dx in [-3.45,3.45]:
    path=[(x+dx,3.46,z+.357),(x+dx,3.28,z+.21),(x+dx,.32,z+.21),(x+dx,.22,z+.45)]
    for aa,bb in zip(path,path[1:]):cyl('Descente de pluie',aa,bb,.049,.049,'steel',8)
    for y in [.65,2.2]:
        cyl('Collier de descente',(x+dx,y,z+.21),(x+dx,y+.035,z+.21),.064,.064,'plate',8)
for dx in [-2.67,-1.78,-.89,0,.89,1.78,2.67]:
    box('Joint debout du toit',x+dx,35.735,3.595,.049,6.65,.023,'plate')
box('Seuil affleurant nervuré',x,z+.15,.012,2.78,.41,.035,'plate',.008)
box('Corps de réglette sous linteau',x,z+.28,2.764,2.16,.11,.076,'plate',.012)
box('Diffuseur sous linteau',x,z+.286,2.755,1.91,.068,.015,'ledWhite',.004)
for dx in [-1,1]:
    box('Protection basse du vantail rangé',x+dx*2.15,z+.285,.18,.88,.049,.075,'steel',.008)
    box('Poignée de manutention',x+dx*1.72,z+.285,1.025,.057,.091,.23,'steel',.009)
    box('Butée fin de course',x+dx*2.51,z+.306,2.51,.18,.155,.091,'servicePaint',.012)

# Low-poly environmental props: integrated end caps and beads, tubular mast supports,
# broken coachwork, chassis and separately modelled tyres with an open centre.
def barrel(o):
    x,z=o['x'],o['z']
    box('Palette de rétention',x,z,.025,1.93,1.92,.09,'oxidised',.02)
    for i in range(4):
        xx=x+(i%2-.5)*.81;zz=z+(i//2-.5)*.81;dy=.115
        mat=['aegis','graphite','oxidised','pressPaint'][(i+int(abs(x)))%4]
        lathe('Fût à bords roulés',xx,zz,[(dy,.28),(dy+.07,.3),(dy+.13,.285),(dy+.44,.30),(dy+.49,.28),(dy+.78,.282),(dy+.85,.305),(dy+.89,.28)],mat,10)
        cyl('Fond embouti',(xx,dy+.875,zz),(xx,dy+.897,zz),.276,.276,'dark',10)
        cyl('Bonbonnet étanche',(xx+.092,dy+.897,zz-.081),(xx+.092,dy+.934,zz-.081),.06,.051,'steel',8)
def mast(o):
    x,z=o['x'],o['z'];box('Socle de projecteur',x,z,0,.81,.81,.33,'walkSlab',.035)
    box('Semelle galvanisée',x,z,.326,.64,.64,.105,'steel',.016)
    cyl('Fût du mât',(x,.41,z),(x,11.50,z),.156,.098,'steel',10)
    for y in [3.7,7.3]:cyl('Bride du mât',(x,y,z),(x,y+.12,z),.175,.175,'oxidised',8)
    box('Traverse du mât',x,z,11.43,2.72,.28,.21,'graphite',.03)
    for d in [-.93,-.31,.31,.93]:
        box('Corps de projecteur',x+d,z,11.56,.41,.39,.30,'dark',.045)
        box('Lentille protégée',x+d,z+.208,11.60,.31,.041,.22,'ledWhite',.008)
def car(o):
    x,z=o['x'],o['z'];variant=int(abs(x+z)*10)%3
    mat=['scrapBlue','scrapRed','scrapGrey'][variant]
    # One continuous coachwork shell: shaped shoulders and real, unfilled wheel openings.
    axles=(-1.42,1.39)
    profile=[(-2.22,.71),(-1.96,.68)]
    for ax in axles:
        profile += [(ax+.49*cos(pi-i*pi/6),.423+.49*sin(pi-i*pi/6)) for i in range(7)]
        if ax<0:profile += [(-.89,.52),(.85,.52)]
    profile += [(2.19,.67)]
    for d in [-1,1]:
        skin=[]
        for u,y in profile:
            w=.995+.060*math.exp(-((abs(u)-1.4)/.50)**2)-.16*(abs(u)/2.22)**9
            skin.extend([(x+u,y,z+d*w),(x+u,1.02 if abs(u)<1.70 else .97,z+d*(w+.025)),(x+u,1.21-.11*(abs(u)/2.22)**2,z+d*(w-.10))])
        faces=[]
        for i in range(len(profile)-1):
            j=i*3;faces.extend([(j,j+3,j+4,j+1),(j+1,j+4,j+5,j+2)])
        mesh('Peau d’aile galbée et ouverture de roue',skin,[f if d>0 else f[::-1] for f in faces],mat,True)
        for ax in axles:
            cyl('Pneu ancré au sol',(x+ax,.429,z+d*.813),(x+ax,.429,z+d*1.087),.422,.417,'rubberSalvage',14)
            cyl('Jante emboutie',(x+ax,.429,z+d*1.082),(x+ax,.429,z+d*1.105),.204,.197,'oxidised',12)
            cyl('Moyeu saillant',(x+ax,.429,z+d*1.102),(x+ax,.429,z+d*1.140),.091,.074,'steel',8)
            for i in range(5):
                ang=i*2*pi/5;xx=x+ax+.124*cos(ang);yy=.429+.124*sin(ang)
                cyl('Écrou roue',(xx,yy,z+d*1.109),(xx,yy,z+d*1.132),.024,.019,'steel',5)
        for u in [-.69,.06,.75]:
            box('Ligne de porte',x+u,z+d*1.064,.74,.015,.017,.26,'dark')
        for u in [-.45,.43]:
            box('Poignée encastrée',x+u,z+d*1.047,.965,.136,.029,.028,'steel',.006)
    h=1.77 if variant==1 else 1.91
    A=(x-1.10,1.17);B2=(x-.64,h);C=(x+.63,h);D=(x+1.18,1.17)
    for d in [-1,1]:
        coords=[(A[0],A[1],z+d*.91),(B2[0],B2[1],z+d*.741),(C[0],C[1],z+d*.741),(D[0],D[1],z+d*.91)]
        plane('Vitre latérale fumée',coords[::-1] if d>0 else coords,'scrapGlass')
        for j,k in [(0,1),(1,2),(2,3),(3,0)]:cyl('Encadrement de cabine',coords[j],coords[k],.032,.032,mat,6)
        cyl('Montant central', (x,1.17,z+d*.91),(x,h,z+d*.741),.037,.033,'graphite',6)
    # Visible through the glazing: dashboard, cockpit seats and a solid rear bulkhead.
    box('Tapis et plancher de cabine',x,z,.81,2.25,1.66,.26,'dark',.036)
    box('Planche de bord galbée',x+.94,z,1.11,.29,1.64,.15,'graphite',.048)
    box('Plage arrière',x-.91,z,1.11,.3,1.64,.12,'dark',.032)
    for dz in [-.41,.41]:
        slab_profile('Assise de siège',x-.04,z+dz,1.06,.54,.50,.13,'dark')
        back=box('Dossier incliné',x-.32,z+dz,1.11,.14,.48,.42,'graphite',.04)
        box('Appuie-tête rembourré',x-.36,z+dz,1.53,.115,.267,.16,'dark',.029)
    for side,(u,v),(u2,v2) in [(-1,A,B2),(1,D,C)]:
        pts=[(u,v,z-.91),(u,v,z+.91),(u2,v2,z+.741),(u2,v2,z-.741)]
        plane('Pare-brise incliné',pts if side>0 else pts[::-1],'scrapGlass')
        sgn=-1 if side<0 else 1
        slab_profile('Capot nervuré' if side>0 else 'Coffre',x+sgn*1.64,z,1.056,1.13,1.78,.114,mat)
        box('Tablier pleine largeur sous capot',x+sgn*2.045,z,.755,.22,1.83,.32,mat,.052)
        box('Traverse inférieure solidaire',x+sgn*2.056,z,.62,.20,1.73,.14,'graphite',.023)
        box('Pare-chocs assemblé',x+sgn*2.12,z,.62,.18,1.89,.24,'graphite',.049)
        box('Grille de bouclier',x+sgn*2.212,z,.81,.046,.74,.139,'grid',.009)
        for dz in [-.66,.66]:
            box('Optique cassée',x+sgn*2.12,z+dz,.993,.112,.37,.104,'steel',.013)
    slab_profile('Pavillon arrondi',x,z,h,1.41,1.53,.102,mat)
    box('Traverse sous châssis',x,z,.44,2.86,1.52,.15,'dark')
def tires(o):
    x,z=o['x'],o['z']
    for k in range(3):
        a=k*2*pi/3;xx=x+.54*cos(a);zz=z+.54*sin(a)
        for i in range(3):
            y=.025+i*.31;profile=[(y+.033,.265),(y+.029,.38),(y+.074,.475),(y+.21,.47),(y+.274,.39),(y+.29,.267),(y+.22,.244),(y+.06,.243),(y+.033,.265)]
            lathe('Pneu creux à flanc affaissé',xx+rng.uniform(-.07,.07),zz+rng.uniform(-.07,.07),profile,'black',10)
for o in manifest['props']:
    bucket('Props west' if o['x']<-67 else 'Props east')
    {'barrels':barrel,'mast':mast,'cars':car,'tires':tires}[o['kind']](o)

# Chunk static geometry by sector. In-game material names are retained, so
# no duplicate textures travel with the asset. UV exists only for mesh screening.
for name,objects in groups.items():
    if not objects: continue
    for o in objects:
        if o.modifiers:
            bpy.context.view_layer.objects.active=o
            for mod in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    ob=bpy.context.object;ob.name=name
    ob.data.name=name
    ob.data.calc_loop_triangles()
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')))
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
print('Built', dest)
