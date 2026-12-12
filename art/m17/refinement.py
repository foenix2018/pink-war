"""Détails légers du chapitre 17 : les volumes jouables et la collision ne changent pas."""
import gzip, json, math, random, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import bpy
import kit
import zones

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'dist/assets/m17'
DETAILS={
    1:('barrage', [(-5.6,6.5,5.35),(6.4,6.5,7.05)], [(-7.3,-13), (7.5,10)]),
    2:('atelier', [], [(-5.4,-12),(5.4,11)]),
    3:('aegis', [], [(-15,-12),(15,-7)]),
    4:('nef', [], [(-2.41,-16),(2.41,12)]),
    5:('relais', [], [(-9.7,-9),(6.9,-12)]),
    6:('fret', [], [(11.8,-9),(11.8,12)]),
    7:('ordre', [(17.5,17.5,5.8),(-17,16,5.6)], [(-16,-11),(16,2)]),
    8:('mémoire', [], [(-11,-15),(15,12)]),
    9:('helix', [(-9,10.5,7.0),(9,10.5,7.0)], [(-8.1,-13),(8.3,1)]),
}

def grille(F,s,u,y=.105,w=.49,d=.68):
    """Cadre et jours lisibles ; l'objet ne dépasse pas un ressaut de bordure."""
    F.box('Fonte noire',s,y,u,w,.018,d)
    for k in (-1,1):
        F.box('Rail acier',s+k*(w-.036)/2,y+.012,u,.028,.016,d)
        F.box('Rail acier',s,y+.012,u+k*(d-.032)/2,w,.016,.027)
    for i in range(9):
        F.box('Acier rouillé',s,y+.012,u+(i-4)*d/11,w-.065,.017,.024)
    for ds in (-.17,.17):
        for dz in (-.25,.25):
            F.cyl('Rail acier',(s+ds,y+.018,u+dz),(s+ds,y+.025,u+dz),.012,6)

def beacon(F,s,u,y):
    # Bras du projecteur, câblage, isolateurs et optique encastrée.
    F.cyl('Fonte noire',(s,y+.26,u-.88),(s,y+.26,u),.042,7)
    a=(s,y+.32,u-.88); b=(s,y+.54,u-1.10)
    F.cyl('Fonte noire',a,b,.055,8)
    F.box('Fonte noire',s,y+.56,u-1.15,.42,.26,.23)
    F.box('Projecteur',s,y+.56,u-1.274,.31,.17,.013)
    for q in (-.15,.15):
        F.cyl('Rail acier',(s+q,y+.57,u-1.28),(s+q,y+.57,u-1.292),.014,6)
    kit.cable_run(F,[(s,y+.58,u-1.04),(s+.17,y+.39,u-.82),(s+.27,y+.23,u-.72),(s+.36,y-.65,u-.62)],r=.018)
    F.light(s,y+.59,u-1.33,0xffdca8,.85,16)

def edge(F,s,u,y,kind):
    # Coffret maintenu sur platines, jamais au centre du passage.
    F.box('Fonte noire',s,y,u,.13,.37,.48)
    F.box('Acier échafaudage',s+.076,y,u,.033,.31,.42)
    for d in (-.17,.17):
        F.box('Rail acier',s+.098,y,u+d,.012,.22,.025)
    F.box('Balise rouge' if kind=='ordre' else 'Ampoule chaude',s+.10,y+.085,u+.08,.012,.024,.05)
    kit.cable_run(F,[(s+.02,y-.179,u),(s+.04,y-.25,u),(s+.04,max(.07,y-.88),u+.09),(s-.02,max(.07,y-.97),u+.33)],r=.018)

def grounded_details(F,g,role,points):
    rng=random.Random(801+F.zone)
    for s,u in points: grille(F,s,u)
    # Dépôts stratifiés composés de petits fragments sur le bord, jamais dans l'axe utile.
    for s,u in points:
        for i in range(16):
            x=s+rng.uniform(-.86,.86); z=u+rng.uniform(-1.7,1.7)
            w=rng.uniform(.028,.12); d=rng.uniform(.05,.17)
            m=rng.choice(('Feuillage brun','Feuillage automne','Gravats')) if role in ('mémoire','aegis','barrage') else rng.choice(('Pierre sombre','Gravats','Rouille'))
            F.P(m,[(x-w,.069,z),(x+.02,.076,z-d),(x+w,.070,z+.025),(x-.025,.071,z+d)])
        for k in range(3):
            # Micro-joints sombres très fins à surface, distincts des flaques.
            ds=.25+k*.11
            F.P('Pierre sombre',[(s+ds,.072,u+.38),(s+ds+.022,.072,u+.38),(s+ds+.06,.072,u+.83),(s+ds+.038,.072,u+.83)])

def accents(n,g):
    F=zones.frame(g,n); role,towers,points=DETAILS[n]
    grounded_details(F,g,role,points)
    for s,u,y in towers: beacon(F,s,u,y)
    if n==1:
        for s in (-5.99,6.77): edge(F,s,5.48,1.2,role)
    if n==2:
        for s, u in ((-8.5,-12.5),(-8.5,8.5),(8.5,12)):
            edge(F,s,u,1.9,role)
            bw=s+(.45 if s<0 else -.45)
            for k in range(4):
                F.cyl('Acier rouillé',(bw-.23,.96,u+k*.12),(bw+.22,.96,u+k*.12),.018,6)
    if n==3:
        for s in (-14.0,12.5):
            for u in (-8.0,8.5):
                F.cyl('Fonte noire',(s,4.75,u),(s,4.55,u-.88),.035,7)
                beacon(F,s,u,4.22)
    if n==4:
        # Anneaux de suspension, câble haut et lampes de lecture contre les colonnes.
        for u in (-11,11):
            for s in (-5.85,5.85):
                F.cyl('Acier échafaudage',(s,8.6,u),(s,4.42,u),.016,6)
                F.cyl('Fonte noire',(s,4.45,u),(s,4.2,u),.08,9,r2=.27)
                F.cyl('Ampoule chaude',(s,4.19,u),(s,4.16,u),.135,9)
                F.light(s,4.15,u,0xffd19d,.55,10)
    if n==5:
        for u in (-19.8,-14.5,-10.7,10,18):
            edge(F,-11.6,u,4.4,role)
            kit.cable_run(F,[(-11.55,4.3,u),(-11.55,4.1,u+.22),(-11.55,3.8,u+.23),(-11.5,2.1,u+.26)],r=.025)
        for u in (-19.4,-12,6,16.5):
            F.box('Acier échafaudage',-11.45,5.9,u,.62,.045,2.25)
            for d in (-.9,-.45,0,.45,.9):
                F.box('Rail acier',-11.45,5.93,u+d,.62,.03,.045)
    if n==6:
        for u in (-12,-8,-4,4,8,12):
            # Bandes d'attente et boulons en bord du quai / non sur les rails.
            F.box('Peinture jaune',-15.31,.908,u,.10,.006,2.3)
            for k in (-.7,.7):
                F.cyl('Fonte noire',(-15.43,.906,u+k),(-15.43,.923,u+k),.028,6)
    if n==7:
        for s in (10.2,20.8):
            edge(F,s,13.55,3.8,role)
        for s,u,y in towers:
            F.cyl('Fonte noire',(s,y+.31,u-.9),(s,y+.42,u-1.11),.04,7)
    if n==8:
        # Plaque en relief et joints de pierre au pied du mémorial.
        for s in (-7.9,-6.8,-5.7):
            F.box('Pierre sombre',s,.906,12.85,.021,.009,1.15)
        for s in (-7.5,-6.5):
            F.cyl('Bronze',(s,.907,12.3),(s,.933,12.3),.045,8)
    if n==9:
        for s in (-9.8,9.8): edge(F,s,10.7,1.22,role)
        for s in (-6.5,6.5):
            for u in (22,27,34,41):
                F.box('Peinture blanche',s,.068,u,.095,.006,1.9)

def clinic(F):
    # The rebuilt shelter owns its cloth, shelving and beds. Keeping the old
    # overlays would leave a duplicate tent and dangling supplies at their former positions.
    for u in (-16.5,-11,-5.5,5.5,11,16.5):
        for s in (-6,6):
            F.cyl('Pierre humide nef',(s,.038,u),(s,.133,u),.791,10,r2=.761)
            F.cyl('Bronze',(s,.421,u),(s,.454,u),.754,10,caps=False)
    for u in (-14,-2,10):
        for k in (-1,1):
            # Lignes de toile fixées à la voûte, hors parcours.
            kit.cable_run(F,[(k*6,8.35,u),(k*4,7.68,u),(k*2,7.30,u)],r=.019)
        for x in (-2,2):
            F.cyl('Fonte noire',(x,7.30,u),(x,6.17,u),.026,7)
            F.cyl('Fonte noire',(x,6.22,u),(x,6.05,u),.07,9,r2=.27)
            F.cyl('Ampoule chaude',(x,6.052,u),(x,6.035,u),.115,8)
            F.light(x,6.0,u,0xffbb87,.65,13)

def relay(F):
    # Independent service rail in the upper workshop and actual light supports.
    # No extra front trim over the revised screen wall or the new cable tray.
    for u in (-18.0,-8.2,6.4,16.5):
        F.box('Acier échafaudage',-2,8.65,u,20,.17,.22)
        for s in (-9.0,4.0):
            F.cyl('Acier rouillé',(s,8.57,u),(s,6.46,u),.021,6)
            F.box('Fonte noire',s,6.46,u,1.42,.09,.24)
            F.box('Mica relais',s,6.404,u,1.24,.016,.159)
            F.light(s,6.31,u,0xffd9a0,.67,13)
    for u in (11.4,16.8,20.0):
        kit.cable_run(F,[(-11.30,7.67,u),(-11.04,7.31,u+.39),(-10.92,7.05,u+1.23),
                         (-10.63,6.23,u+1.81)],r=.025,mat='Métal cuivre relais')

def freight(F):
    # Palette de quai arrimée et outillage dans l'emprise de la plateforme existante.
    for u in (-17.7,-12.1,-5.9,4.7,12.0,17.2):
        for x in (-20.1,-19.7,-19.3,-18.9):
            F.box('Bois caisse',x,.963,u,.34,.085,1.26)
        for dz in (-.48,0,.48):
            F.box('Fonte noire',-19.5,.922,u+dz,1.56,.045,.092)
        for i in range(2):
            kit.crate(F,-19.5+(i-.5)*.67,1.28,u,.63,.54,.91,military=True,logo=False)
        F.box('Acier jaune',-19.5,1.559,u-.22,1.45,.017,.068)
        F.col('Palette de fret arrimée',-19.5,u,1.56,1.26,.68,y=.9)
    for u in (-20,-15,-10,-5,0,5,10,15,20):
        F.box('Peinture jaune',-15.45,.905,u,.085,.007,3.5)
        for dz in (-1.6,1.6):
            F.box('Fonte noire',-15.22,.921,u+dz,.102,.016,.14)
    # Boîtes d'essieu, marchepieds et attelage visibles dans les silhouettes existantes.
    for s, u0, count in ((-12,-17,3),(-7.5,-4,2)):
        for i in range(count):
            u=u0+14.2*i
            for b in (-4.6,4.6):
                for edge in (-1.25,1.25):
                    F.box('Rail acier',s+edge,.49,u+b,.18,.25,.32)
                    F.cyl('Acier rouillé',(s+edge-.04,.52,u+b-.53),(s+edge-.04,.52,u+b+.53),.046,8)
            for sign in (-1,1):
                F.box('Fonte noire',s,.94,u+sign*6.79,.56,.14,.12)
                for x in (-.86,.86):
                    F.cyl('Acier échafaudage',(s+x,.98,u+sign*6.68),(s+x,.98,u+sign*6.76),.12,8)
            F.box('Acier rouillé',s+1.40,1.03,u+1.35,.105,.038,1.4)
    for u in (-14.6,-7.3,0,7.3,14.6):
        # Nervures sur le dessous du quai, avec une texture acier déjà partagée.
        F.box('Acier rouillé',-15.09,.49,u,.09,.72,.16)

def facade_overlays(n,g):
    # Rejoue l'implantation Blender existante sans en publier de seconde copie.
    # Chaque ajout est posé dans la baie déjà en retrait ou fixé à son trumeau.
    original=kit._building
    def authored(base,s,a,b,side,height,stone,bays,lit,shops,balconies,ivy,depth,rng,awnings,graffiti,civic=None):
        original(base,s,a,b,side,height,stone,bays,lit,shops,balconies,ivy,depth,rng,awnings,graffiti,civic)
        F=kit.Frame(g,base.cx,base.cz,base.fx,base.fz,base.y)
        nrm=-side; bw=(b-a)/bays
        for i in range(bays):
            middle=a+(i+.5)*bw
            aperture=bw-.84
            if aperture<.55:continue
            # Menuiseries et imposte dans la profondeur, pas collées au nu extérieur.
            face=s-nrm*.41
            F.box('Menuiserie',face,2.63,middle,.065,.067,aperture-.04)
            for e in (-.31,.31):
                F.box('Menuiserie',face,1.64,middle+e*aperture,.068,3.23,.055)
            if (i+n)%2:
                F.box('Fonte noire',face+nrm*.05,1.11,middle+.13*aperture,.025,.11,.08)
            if i%2==0:
                F.box('Bordure granit',s+nrm*.035,.105,middle,.16,.08,aperture-.22)
        p=a+.14; top=4.3+max(3,int((height-4.3-3.2)/kit.STORY))*kit.STORY
        if b-a>2.6:
            pipe=s+nrm*.095
            F.cyl('Zinc toiture',(pipe,.13,p),(pipe,top-.24,p),.042,7)
            for y in (1.3,4.1,7.2,10.1):
                F.box('Fonte noire',pipe,y,p,.14,.034,.098)
            F.cyl('Zinc toiture',(pipe,.13,p),(pipe+nrm*.19,.095,p),.045,7)
            F.cyl('Zinc toiture',(pipe,top-.24,p),(s+nrm*.21,top-.08,p),.045,7)
    kit._building=authored
    try:zones.BUILD[n](kit.Geo(seed=170+n))
    finally:kit._building=original

def export(n):
    g=kit.Geo(seed=17017+n); accents(n,g); facade_overlays(n,g)
    if n in (4,5,6): {4:clinic,5:relay,6:freight}[n](zones.frame(g,n))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mats=kit.MATERIALS
    triangles=0
    for name,(verts,faces,uvs) in sorted(g.buckets.items()):
        col,rough,metal,emit=mats[name]
        m=bpy.data.materials.new(name);m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=(*col,1)
        bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
        bs.inputs['Emission Color'].default_value=(*col,1);bs.inputs['Emission Strength'].default_value=emit
        mesh=bpy.data.meshes.new(f'Z{n:02d} / {name}')
        mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);mesh.update()
        uv=mesh.uv_layers.new(name='UVMap')
        for k,loop in enumerate(mesh.loops):uv.data[k].uv=uvs[loop.vertex_index]
        mesh.materials.append(m)
        obj=bpy.data.objects.new(mesh.name,mesh);bpy.context.scene.collection.objects.link(obj)
        triangles+=sum(len(f)-2 for f in faces)
    OUT.mkdir(parents=True,exist_ok=True)
    p=OUT/f'finition-{n}.glb'
    bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False)
    data=p.read_bytes();p.unlink()
    (OUT/f'finition-{n}.glb.gz').write_bytes(gzip.compress(data,9,mtime=0))
    return dict(zone=n,bytes=len(data),triangles=triangles,role=DETAILS[n][0],lights=g.lights,**({'colliders':g.colliders} if g.colliders else {}))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
selection={int(n) for n in args} or set(range(1,10))
manifest=ROOT/'dist/m17-refinement-data.js'
prev={item['zone']:item for item in json.loads(manifest.read_text().split('export const REFINEMENT=',1)[1].strip().rstrip(';'))} if manifest.exists() else {}
for n in sorted(selection):prev[n]=export(n)
out=[prev[n] for n in sorted(prev)]
(ROOT/'dist/m17-refinement-data.js').write_text('// Généré par art/m17/refinement.py.\nexport const REFINEMENT='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print('M17 FINITIONS',json.dumps(out,ensure_ascii=False))
