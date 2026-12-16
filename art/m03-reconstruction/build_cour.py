"""03.05 : cour du Directoire, montage scénique et vérifications des accès."""
import math
import bpy
from mathutils import Vector

def build_cour(S,y0,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    slab=mat('Cour / béton ruisselant',(.095,.106,.114),.34,bump=.031)
    wall=mat('Cour / béton coffré gris',(.21,.22,.21),.72,bump=.028)
    steel=mat('Cour / acier bleui',(.10,.141,.15),.41,.63,bump=.006)
    frame=mat('Cour / acier carbone',(.037,.053,.057),.56,.54,bump=.012)
    paint=mat('Cour / tôle ardoise',(.13,.185,.21),.56,.45,bump=.006)
    rubber=mat('Cour / caoutchouc',(.029,.032,.033),.76)
    ash=mat('Cour / huile et flaques',(.052,.063,.071),.19)
    ivory=mat('Cour / lettres d’identification',(.54,.55,.49),.57)
    alert=mat('Cour / état de verrou rouge',(.57,.043,.026),.39,e=1.35)
    safe=mat('Cour / état de verrou vert',(.045,.31,.19),.39,e=1.35)
    lit=mat('Cour / projecteur blanc',(.8,.87,1),.31,e=2.7)
    screen=mat('Cour / terminal cyan',(.105,.30,.39),.37,e=.55)
    glass=mat('Cour / vitrage fumé de guérite',(.067,.098,.108),.13,.19)
    booth_glass=mat('Cour / guérite verre feuilleté',(.76,.87,.94),.14)
    glass_bsdf=next(n for n in booth_glass.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    glass_bsdf.inputs['Transmission Weight'].default_value=.92
    glass_bsdf.inputs['IOR'].default_value=1.48
    gasket=mat('Cour / joint EPDM guérite',(.031,.039,.043),.77)
    dull=mat('Cour / peintures de circulation',(.43,.39,.272),.57,bump=.009)
    def b(n,x,y,z,w,d,h,m,bevel=0):return box(n,x,y0+y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m):return bar(n,(a[0],y0+a[1],a[2]),(c[0],y0+c[1],c[2]),t,m)
    def sign(n,x,y,z,k,normal=(-1,0,0)):return typeface(n,(x,y0+y,z),k,ivory,normal)
    def group(n,x,y,z):
        o=bpy.data.objects.new(n,None);S.collection.objects.link(o);o.location=(x,y0+y,z);return o
    def parent(parent,parts):
        bpy.context.view_layer.update()
        for o in parts:
            m=o.matrix_world.copy();o.parent=parent;o.matrix_world=m
    def fence(n,posts):
        # One mesh for all the welds and wires, with full three-dimensional wire depth.
        verts=[];faces=[]
        def wire(p,q,t):
            p,q=Vector(p),Vector(q);e=(q-p).normalized()
            a=e.cross(Vector((0,0,1)))
            if a.length<.05:a=e.cross(Vector((0,1,0)))
            a.normalize();a*=t/2;c=e.cross(a)
            k=len(verts)
            for base in (p,q):
                for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:verts.append(base+i*a+j*c)
            for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:faces.append(tuple(k+i for i in f))
        for (x,y),(xx,yy) in zip(posts,posts[1:]):
            p=Vector((x,y0+y,0));q=Vector((xx,y0+yy,0));span=(q-p).length
            for i in range(math.ceil(span/.16)):
                w=p.lerp(q,i/math.ceil(span/.16));wire(w+Vector((0,0,.60)),w+Vector((0,0,2.50)),.023)
            for z in (.62,.93,1.24,1.55,1.86,2.17,2.48):
                wire(p+Vector((0,0,z)),q+Vector((0,0,z)),.027)
        me=bpy.data.meshes.new(n);me.from_pydata(verts,[],faces);me.materials.append(steel)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
        for x,y in posts:
            b('Poteau de clôture · ancrage',x,y,.45,.28,.28,.65,wall,.034)
            b('Poteau de clôture · tube capuchonné',x,y,1.58,.105,.105,2.14,frame,.022)
    b('Cour · dalle dans le prolongement de l’atelier',43.23,0,.066,23.93,11.87,.134,slab)
    for y in (-5.85,5.85):
        b('Cour · soubassement de clôture',43.34,y,.31,23.77,.25,.37,wall,.02)
        fence('Clôture soudée latérale',[(31.51+i*3.90,y) for i in range(7)])
    b('Cour · soubassement arrière',55.04,0,.31,.25,11.68,.37,wall,.02)
    fence('Clôture soudée arrière',[(55.04,-5.85+i*2.925) for i in range(5)])
    for i,(x,y,w,d) in enumerate([(34.5,-1.7,1.74,.69),(39.7,2.81,1.17,.71),(42.5,-.87,2.06,.47),(48.15,.85,1.06,1.3),(52.2,2.45,1.72,.65)]):
        coords=[(x+w*.5*(.84+.13*math.cos(j*2.5))*math.cos(j*2*math.pi/14),y0+y+d*.5*(.86+.11*math.sin(j))*math.sin(j*2*math.pi/14),.135) for j in range(14)]
        mesh=bpy.data.meshes.new('Nappe irrégulière sur dalle');mesh.from_pydata(coords,[],[tuple(range(14))]);mesh.materials.append(ash)
        o=bpy.data.objects.new('Nappe d’eau au sol',mesh);S.collection.objects.link(o)
    for y in (-2.05,2.05):
        for i in range(12):b('Démarcation délavée de l’axe',33.1+i*1.5,y,.136,.66,.046,.004,dull)

    # Guard hut; the opening is to the side, and the walk to the cells remains clear.
    for y in (2.66,5.62):b('Guérite · paroi latérale',35.36,y,1.53,4.22,.19,2.80,paint,.029)
    b('Guérite · fond',37.40,4.14,1.53,.22,2.96,2.80,paint,.022)
    b('Guérite · soubassement de guichet',33.24,4.13,.58,.21,2.96,.89,paint,.029)
    b('PW_BoothGlass',33.24,4.13,1.71,.034,2.70,1.28,booth_glass)
    for z in (1.095,2.326):
        b('Guérite · joint horizontal',33.218,4.13,z,.031,2.65,.029,gasket)
    for y in (2.788,5.472):
        b('Guérite · joint vertical',33.218,y,1.711,.031,.027,1.22,gasket)
    b('Guérite · appui plié avec goutte d’eau',33.132,4.13,1.043,.18,2.85,.044,steel,.008)
    b('Guérite · retombée de l’appui',33.048,4.13,1.023,.024,2.81,.046,steel,.006)
    for z in (1.04,2.37):b('Guérite · traverse du vitrage',33.20,4.13,z,.16,2.84,.086,steel,.016)
    for y in (2.78,4.12,5.48):b('Guérite · cadre du vitrage',33.19,y,1.70,.16,.089,1.37,steel,.014)
    b('Guérite · toiture et bavette',35.31,4.13,2.85,4.55,3.24,.23,frame,.038)
    b('Guérite · bandeau',33.10,4.13,2.49,.12,2.14,.24,frame,.018)
    sign('CONTRÔLE',33.028,4.13,2.49,.132)
    b('Guérite · tablette de travail',34.06,4.61,.91,1.29,1.54,.15,steel,.024)
    b('Guérite · terminal encastré',34.42,4.43,1.14,.17,.56,.47,frame,.031)
    b('Guérite · écran du terminal',34.321,4.43,1.16,.031,.45,.32,screen,.014)
    for y,z in [(3.14,.38),(3.68,.38),(4.37,.38),(4.92,.38)]:b('Guérite · casier de consignation',36.61,y,z,.73,.47,.48,frame,.035)
    # Desktop equipment lies on the original work surface; conduit stays on
    # the return wall and never crosses the opening used in gameplay.
    b('Guérite · base de lampe',34.21,5.18,1.009,.28,.22,.036,frame,.008)
    rod('Guérite · bras de lampe',(34.21,5.18,1.02),(34.30,5.18,1.52),.040,steel)
    rod('Guérite · potence de lampe',(34.30,5.18,1.52),(34.01,5.18,1.60),.036,steel)
    b('Guérite · lampe de travail',33.92,5.18,1.577,.25,.13,.060,frame,.013)
    b('Guérite · optique de travail',33.92,5.18,1.544,.207,.092,.012,lit,.006)
    b('Guérite · boîtier radio',34.04,3.98,1.075,.26,.25,.174,frame,.013)
    b('Guérite · écran radio',33.896,3.98,1.097,.031,.15,.058,screen,.009)
    for j in range(3):b('Guérite · touche radio',33.885,3.93+j*.048,1.042,.022,.023,.022,steel,.005)
    b('Guérite · goulotte murale',34.20,5.508,1.79,.075,.074,1.44,frame,.012)
    for z in (1.20,1.58,2.02,2.42):
        b('Guérite · bride de goulotte',34.20,5.479,z,.12,.07,.040,steel,.007)
    b('Guérite · coffret de répartition',34.20,5.469,1.20,.31,.16,.238,paint,.017)
    rod('Guérite · raccord de lampe',(34.21,5.18,1.025),(34.20,5.38,1.025),.022,gasket)
    rod('Guérite · retour de câble',(34.20,5.38,1.025),(34.20,5.45,1.18),.022,gasket)
    b('Guérite · caméra sous auvent',33.04,2.81,2.58,.38,.16,.151,frame,.025)
    b('Guérite · optique protégée',32.824,2.81,2.58,.075,.097,.097,glass,.018)
    lamp('Cour / lumière dans la guérite',(35.66,y0+4.05,2.58),(33.36,y0+4.14,1.25),62,(.59,.78,1),.55)

    doors=[]
    for idx,cy in enumerate((-3.25,3.25),1):
        for y in (cy-2.27,cy+2.27):
            b('Module · tôle latérale',46.91,y,1.58,7.23,.23,2.87,paint,.025)
            for x in (43.62,44.89,46.18,47.48,48.77,50.02):b('Module · raidisseur embouti',x,y,1.54,.115,.084,2.50,steel,.021)
        b('Module · cloison arrière',50.47,cy,1.58,.25,4.59,2.87,paint,.027)
        b('Module · toiture démontable',46.91,cy,3.08,7.40,4.73,.19,frame,.030)
        b('Module · seuil en acier',43.30,cy,.122,.41,2.04,.025,steel,.005)
        for y in (cy-1.67,cy+1.67):
            b('Module · joue de façade',43.34,y,1.58,.26,1.15,2.86,paint,.025)
        b('Module · linteau',43.34,cy,2.66,.26,2.08,.73,paint,.031)
        b('Module · emplacement numéro',43.185,cy,2.68,.09,1.25,.27,frame,.022)
        sign('R-0'+str(idx),43.125,cy,2.68,.21)
        for y in (cy-1.08,cy+1.08):
            b('Module · dormant acier',43.25,y,1.23,.229,.14,2.21,steel,.023)
        b('Module · rail de translation',43.10,cy+(1.05 if cy<0 else -1.05),2.34,.173,4.20,.158,steel,.022)
        door=group('R-0'+str(idx)+' · Porte coulissante',43.06,cy,1.21)
        door['objectif']='detenus';door['course_m']=2.08
        panels=[b('Porte · panneau blindé',43.07,cy,1.23,.19,1.99,2.19,frame,.028)]
        for dy in (-.88,.88):panels.append(b('Porte · montant soudé',42.955,cy+dy,1.25,.07,.092,2.10,steel,.012))
        for zz in (.39,1.24,2.08):panels.append(b('Porte · renfort',42.951,cy,zz,.07,1.78,.11,steel,.014))
        panels.append(b('Porte · prise encastrée',42.902,cy+.70,1.07,.08,.173,.07,rubber,.015))
        parent(door,panels)
        reader_y=cy+math.copysign(1.66,cy)
        b('Module · pupitre latéral',43.05,reader_y,1.27,.235,.42,.49,frame,.049)
        b('Module · lecteur de contrôle',42.916,reader_y,1.39,.039,.316,.172,screen,.021)
        indicator=b('PW_CellStatus_R-0'+str(idx),42.909,reader_y,1.12,.032,.176,.09,alert,.015)
        b('Module · banc fixé',48.9,cy+1.24,.50,2.17,.53,.147,steel,.042)
        b('Module · pied du banc',49.24,cy+1.24,.314,.35,.40,.37,frame,.021)
        b('Module · grille d’aération',46.26,cy-2.13,2.43,.93,.12,.43,frame,.042)
        for i in range(5):b('Module · ailette de ventilation',46.26,cy-2.05,2.274+i*.077,.78,.062,.025,steel)
        b('Module · capot du projecteur',43.02,cy,2.95,.38,.32,.187,frame,.033)
        b('Module · vitrine du projecteur',42.813,cy,2.95,.035,.23,.117,lit,.014)
        lamp('Cour / projecteur module '+str(idx),(42.79,y0+cy,2.88),(39.40,y0+cy*.51,.20),185,(.76,.86,1),.48)
        lamp('Cour / néon intérieur '+str(idx),(46.55,y0+cy,2.89),(44.24,y0+cy,.45),43,(.80,.84,1),.75)
        # Both panels slide inwards. Verify the reader cabinet sits well
        # beyond the entire lateral travel, not just the closed footprint.
        read_clear=abs(reader_y-cy)-.42/2-1.99/2
        assert read_clear>=.40,(idx,read_clear)
        assert abs((cy-math.copysign(2.08,cy))-reader_y)>3.7
        doors.append((door,door.location.y,indicator))
    b('Cour · armoire électrique autonome',52.70,4.20,1.02,1.17,.97,1.74,frame,.059)
    b('Cour · panneau de l’armoire',52.056,4.20,1.03,.15,.86,1.58,paint,.038)
    for j in range(9):b('Cour · persienne de l’armoire',51.965,4.20,.52+j*.099,.086,.59,.050,steel,.010)
    for y in (-5.20,5.20):
        pole=39.27 if y<0 else 51.62
        b('Cour · massif de projecteur',pole,y,.29,.45,.48,.30,wall,.035)
        b('Cour · mât de projecteur',pole,y,2.53,.15,.15,4.58,frame,.024)
        rod('Cour · potence',(pole,y,4.67),(pole,y-math.copysign(.48,y),4.78),.083,steel)
        b('Cour · boîtier de projecteur',pole,y-math.copysign(.55,y),4.77,.39,.27,.198,frame,.029)
        b('Cour · diffuseur',pole,y-math.copysign(.55,y),4.65,.32,.220,.073,lit,.024)
        lamp('Cour / lumière de mât '+str(y),(pole,y0+y-math.copysign(.55,y),4.60),(43.45,y0,.20),470,(1,.79,.53),.53)

    # Service buildings behind the yard extend the skyline without blocking the route.
    for index,(x,y,w,d,h) in enumerate([(62,-11.3,9,13,9.4),(65,-1.4,9,6.8,14.2),(68,8.0,12,10,11.1),(74,18,14,9,18.3)]):
        b('Fond urbain · bâtiment de service',x,y,h/2,w,d,h,wall)
        b('Fond urbain · acrotère',x,y,h,w+.14,d+.14,.26,frame)
        b('Fond urbain · local de toit',x+.6,y+.37,h+.57,w*.60,d*.49,1.14,frame)
        for floor in range(1,int(h/2.6)):
            for j in range(3):
                ywin=y+(j-1)*d*.24
                matwin=screen if (index*3+floor+j*5)%11==0 else glass
                b('Fond urbain · baie technique',x-w/2-.022,ywin,floor*2.52,.045,min(d*.122,.81),.92,matwin)
    collection=bpy.data.collections.new('03.05 Cour de rétention');S.collection.children.link(collection)
    for o in set(S.objects)-old:
        for c in list(o.users_collection):c.objects.unlink(o)
        collection.objects.link(o)
    S['cour_parcours_sortie']=[[48,y0-3.25],[42,y0-3.25],[39,y0],[31,y0],[11,y0]]
    def set_doors(opened):
        for door,start,indicator in doors:
            move_direction=1 if start<y0 else -1
            door.location.y=start+(2.08*move_direction if opened else 0)
            indicator.data.materials[0]=safe if opened else alert
        S['cour_modules_ouverts']=bool(opened)
    return set_doors

def validate_cour(S,y0,door_state):
    def ray(a,b,z):
        p=Vector((a[0],y0+a[1],z));q=Vector((b[0],y0+b[1],z));delta=q-p
        return S.ray_cast(bpy.context.evaluated_depsgraph_get(),p,delta.normalized(),distance=delta.length)
    for enabled in (False,True):
        door_state(enabled);bpy.context.view_layer.update()
        for cy in (-3.25,3.25):
            for z in (.56,1.62):
                hit,*_,o,_m=ray((42.2,cy),(46.55,cy),z)
                assert hit!=enabled and (not hit or o.name.startswith('Porte · panneau blindé')),(cy,z,hit,o)
    for z in (.52,1.62):
        for a,b in [((39,0),(29.7,0)),((42,-3.25),(39,-3.25)),((39,-3.25),(39,0)),((42,3.25),(39,3.25)),((39,3.25),(39,0))]:
            hit,*_,o,_m=ray(a,b,z)
            assert not hit,(a,b,o.name)
    door_state(False)
    print('COUR : 8 contrôles des vantaux et 10 contrôles sur le trajet du retour.',flush=True)
