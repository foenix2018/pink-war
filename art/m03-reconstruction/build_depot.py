"""03.04 — Dépôt logistique du Directoire, sans géométrie héritée."""
import bpy
import math
from mathutils import Vector

def build_depot(S,y0,box,bar,mat,lamp,typeface):
    old=set(S.objects)
    concrete=mat('Dépôt / béton taloché gris',(.205,.218,.221),.63,bump=.031)
    wall=mat('Dépôt / voile béton strié',(.258,.262,.256),.78,bump=.021)
    metal=mat('Dépôt / acier galva',(.31,.36,.38),.33,.68,bump=.003)
    dark=mat('Dépôt / acier structurel carbone',(.056,.067,.077),.51,.53,bump=.006)
    yellow=mat('Dépôt / acier ocre de manutention',(.52,.275,.046),.51,.35,bump=.010)
    cobalt=mat('Dépôt / montant bleu ardoise',(.071,.147,.207),.53,.39,bump=.009)
    rubber=mat('Dépôt / caoutchouc',(.027,.029,.029),.71,bump=.006)
    paint=mat('Dépôt / peinture au sol usée',(.43,.29,.066),.73,bump=.017)
    wood=mat('Dépôt / bois de palette',(.29,.194,.113),.82,bump=.024)
    board=mat('Dépôt / contreplaqué vieilli',(.25,.213,.171),.80,bump=.014)
    bluecase=mat('Dépôt / plastique de caisse technique',(.09,.18,.23),.53,bump=.005)
    label=mat('Dépôt / étiquette ivoire',(.55,.53,.44),.73)
    pink=mat('Dépôt / témoin de cellule magenta',(.68,.045,.255),.35,e=1.6)
    lampmat=mat('Dépôt / diffuseur industriel',(.67,.81,1),.29,e=2.7)

    def b(n,x,y,z,w,d,h,m,bevel=0):return box(n,x,y0+y,z,w,d,h,m,bevel)
    def rod(n,a,c,t,m):return bar(n,(a[0],y0+a[1],a[2]),(c[0],y0+c[1],c[2]),t,m)
    def sign(n,x,y,z,k,normal=(-1,0,0),m=label):return typeface(n,(x,y0+y,z),k,m,normal)
    def ring(n,a,c,r,m,N=16):
        A,C=Vector(a),Vector(c);diff=C-A;Q=diff.to_track_quat('Z','Y')
        mid=(A+C)*.5;mid.y+=y0
        points=[Q@Vector((r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z))+mid for z in (-diff.length/2,diff.length/2) for i in range(N)]
        faces=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]
        faces.extend((i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N))
        me=bpy.data.meshes.new(n);me.from_pydata(points,[],faces);me.materials.append(m)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
        for p in me.polygons:p.use_smooth=N>6 and len(p.vertices)==4
        return o

    b('Dépôt · dalle continue depuis la rue',25.31,0,.066,28.96,12.00,.134,concrete)
    b('Dépôt · seuil renforcé',11.02,0,.124,.47,4.52,.025,metal,.004)
    for y in (-5.85,5.85):
        b('Dépôt · voile latéral',25.23,y,3.98,28.48,.26,7.70,wall)
        b('Dépôt · pare-chocs maçonné',25.38,y-math.copysign(.166,y),.51,27.56,.14,.53,dark,.020)
    for y in (-4.20,4.20):
        b('Dépôt · jambage sur avenue',11.25,y,4.0,.38,3.38,7.73,wall,.027)
    b('Dépôt · façade au-dessus du quai',11.25,0,5.93,.38,5.15,3.88,wall,.026)
    b('Dépôt · marquise de quai',10.71,0,4.16,1.71,5.79,.215,dark,.033)
    b('Dépôt · bandeau d’identification',9.84,0,4.38,.14,4.01,.36,dark,.032)
    sign('DÉPÔT DU DIRECTOIRE',9.752,0,4.38,.188)
    for y in (-2.32,2.32):
        b('Dépôt · rail de porte sectionnelle',11.10,y,2.10,.15,.13,3.98,metal)
        b('Dépôt · butoir d’entrée',11.20,y,.38,.31,.16,.53,rubber,.026)
    for i in range(6):b('Dépôt · porte sectionnelle relevée',11.13,0,3.79+i*.063,.155,4.57,.059,metal,.008)
    b('Dépôt · mur arrière du quai',39.45,0,4.0,.28,11.67,7.74,wall)
    for y in (-2.80,2.8):
        b('Quai · cadre de porte sectionnelle',39.21,y,2.37,.19,4.26,4.05,dark,.055)
        for k in range(11):b('Quai · panneau de porte',39.085,y,.60+k*.302,.078,4.00,.281,metal,.012)
        for dy in (-2.09,2.09):b('Quai · butoir de déchargement',38.93,y+dy,.56,.27,.15,.68,rubber,.037)
        b('Quai · lèvre de pont',38.43,y,.147,1.15,3.00,.038,metal,.010)
    for i,x in enumerate((12.1,17.1,22.3,27.55,32.8,38.16)):
        for y in (-5.53,5.53):
            b('Poteau de dépôt · patin',x,y,.194,.48,.51,.114,metal,.022)
            b('Poteau de dépôt · âme',x,y,3.83,.24,.14,7.26,dark)
            for dy in (-.123,.123):b('Poteau de dépôt · semelle',x,y+dy,3.83,.33,.06,7.26,dark)
        b('Ferme de dépôt · entrait',x,0,7.27,.23,11.25,.25,dark,.018)
        for y in (-5.67,5.67):
            rod('Ferme de dépôt · pente',(x,y,7.29),(x,0,8.52),.138,dark)
            rod('Ferme de dépôt · diagonale',(x,y*.51,7.45),(x,0,8.52),.081,dark)
            rod('Ferme de dépôt · suspente',(x,y*.40,7.36),(x,y*.40,8.11),.067,dark)
    for y in (-2.88,2.88):
        roof=b('Bac acier du dépôt',25.21,y,7.95,29.03,6.21,.153,dark)
        roof.rotation_euler[0]=-math.copysign(.212,y)
    for x in (11.26,39.43):
        pts=[(x,y0-5.86,7.77),(x,y0+5.86,7.77),(x,y0,8.592)]
        data=bpy.data.meshes.new('Dépôt · pignon fermé');data.from_pydata(pts,[],[(0,1,2)]);data.materials.append(dark)
        o=bpy.data.objects.new('Dépôt · pignon fermé',data);S.collection.objects.link(o)

    for i,(x,y) in enumerate([(12.98,0),(18.0,-2.14),(18.7,2.65),(25.91,-2.19),(26.53,2.64),(34.31,0),(37.58,2.87)]):
        b('Luminaire suspendu · boîtier',x,y,5.63,1.62,.36,.12,dark,.030)
        b('Luminaire suspendu · diffuseur',x,y,5.56,1.52,.28,.036,lampmat,.010)
        for dx in (-.66,.66):rod('Luminaire suspendu · câble',(x+dx,y,5.7),(x+dx,y,7.33),.020,dark)
        lamp('Dépôt / zone '+str(i),(x,y0+y,5.52),(x+.5,y0+y,.55),355 if i else 315,(.77,.84,1) if i not in (0,5) else (1,.81,.56),1.27)
    for y in (-2.18,2.18):
        for i in range(24):b('Marquage discontinu · axe de chariot',12.15+1.062*i,y,.135,.63,.057,.003,paint)

    def pallet(x,y,z):
        for yy in (-.42,0,.42):b('Palette · patin',x,y+yy,z+.055,1.20,.119,.110,wood,.010)
        for xx in (-.43,0,.43):
            for yy in (-.42,0,.42):b('Palette · dé',x+xx,y+yy,z+.143,.147,.137,.099,wood,.008)
        for yy in (-.43,-.216,0,.216,.43):b('Palette · planche',x,y+yy,z+.211,1.22,.164,.057,wood,.008)
    def crate(x,y,z,w,d,h,m):
        b('Caisse · panneau assemblé',x,y,z+h/2,w,d,h,m,.031)
        for dx in (-w/2+.065,w/2-.065):
            b('Caisse · ceinture latérale',x+dx,y,z+h*.5,.087,d+.045,h+.025,dark,.013)
            for dy in (-d/2-.027,d/2+.027):b('Caisse · verrou',x+dx,y+dy,z+h*.69,.059,.046,.078,metal,.009)
        for yy in (-.30,.30):
            b('Caisse · pied anti-choc',x-w/2-.010,y+yy*d,z+.065,.018,.104,.101,rubber,.009)
        b('Caisse · étiquette de destination',x-w/2-.020,y-.13*d,z+h*.54,.020,min(.23,d*.36),.121,label,.004)
    for side in (-1,1):
        for i,x in enumerate((16.74,20.56,24.38,28.20,32.02)):
            y=side*4.52
            for dx in (-1.68,1.68):
                for dy in (-.64,.64):
                    b('Rack · poteau profilé',x+dx,y+dy,2.78,.086,.084,5.23,cobalt,.014)
                    b('Rack · pied boulonné',x+dx,y+dy,.18,.24,.24,.087,metal,.018)
                for z in (.47,2.05,3.60):
                    rod('Rack · écharpe',(x+dx,y-.61,z),(x+dx,y+.61,z+1.20),.042,cobalt)
            for level,z in enumerate((.52,2.11,3.72)):
                for dy in (-.68,.68):b('Rack · traverse de charge',x,y+dy,z-.10,3.34,.101,.21,yellow,.016)
                for dx in (-1.19,-.66,0,.66,1.19):b('Rack · traverse porte-palette',x+dx,y,z-.009,.090,1.35,.043,metal)
                for j,dx in enumerate((-.86,.83)):
                    if (i*3+level+j+side)%7==0:continue
                    pallet(x+dx,y,z)
                    if (i+level+j)%3==0:
                        crate(x+dx,y,z+.238,1.06,.87,.61,bluecase)
                        crate(x+dx,y,z+.85,.97,.78,.38,bluecase)
                    else:crate(x+dx,y,z+.238,1.07,.88,.79,board)

    # Parked manual pallet truck: no propulsion or hazard mechanics.
    tx,ty=14.32,3.62
    for dy in (-.265,.265):
        b('Transpalette · bras de fourche',tx+.51,ty+dy,.217,1.35,.159,.119,yellow,.027)
        ring('Transpalette · galet',(tx+1.00,ty+dy-.057,.185),(tx+1.00,ty+dy+.057,.185),.063,rubber,14)
    b('Transpalette · bloc de pompe',tx-.23,ty,.329,.33,.48,.35,yellow,.049)
    for dy in (-.16,.16):
        ring('Transpalette · roue directrice',(tx-.20,ty+dy-.06,.24),(tx-.20,ty+dy+.06,.24),.108,rubber)
    rod('Transpalette · timon',(tx-.22,ty,.48),(tx-.74,ty,1.04),.079,dark)
    for dy in (-.17,.17):rod('Transpalette · retour de poignée',(tx-.74,ty,1.04),(tx-.78,ty+dy,1.14),.036,dark)
    rod('Transpalette · prise uréthane',(tx-.78,ty-.17,1.14),(tx-.78,ty+.17,1.14),.036,rubber)

    # Cell housings are nested in a marked transfer trolley, not markers on the floor.
    cx,cy=35.28,3.13
    b('Cellules · chariot de transfert',cx,cy,.48,1.75,1.27,.12,metal,.035)
    for dx in (-.66,.66):
        for dy in (-.49,.49):
            b('Cellules · pied de chariot',cx+dx,cy+dy,.30,.083,.086,.32,dark,.016)
            ring('Cellules · roulette',(cx+dx,cy+dy-.034,.191),(cx+dx,cy+dy+.034,.191),.071,rubber,14)
    for dy in (-.32,.32):
        b('Cellule · noyau de transport',cx,cy+dy,.827,1.43,.488,.54,dark,.049)
        b('Cellule · bande réfléchissante sous grille',cx-.722,cy+dy,.847,.027,.41,.136,pink,.012)
        for j in range(5):b('Cellule · protection de connecteur',cx-.741,cy+dy-.15+j*.075,.847,.045,.020,.185,metal,.008)
        for dx in (-.51,.51):b('Cellule · sangle de retenue',cx+dx,cy+dy,1.109,.087,.50,.040,yellow,.013)
        for dx in (-.41,.41):b('Cellule · socle isolant',cx+dx,cy+dy,.566,.22,.46,.075,rubber,.012)
    b('Cellules · plaque de repérage',cx-.89,cy,.563,.045,.69,.109,dark,.014)
    sign('CELLULES',cx-.919,cy,.57,.081)
    lamp('Dépôt / reflet des cellules',(cx-.56,y0+cy,.90),(cx-1.6,y0+cy,.21),21,(1,.19,.44),.48)
    b('Poste expéditions · bureau abrité',36.05,-4.43,.76,1.61,.94,.13,metal,.035)
    b('Poste expéditions · caisson',36.39,-4.43,.46,.71,.83,.63,cobalt,.038)
    b('Poste expéditions · pied',35.34,-4.43,.47,.093,.82,.59,dark,.014)
    b('Poste expéditions · terminal',36.14,-4.64,1.02,.148,.57,.32,dark,.039)
    b('Poste expéditions · écran',36.056,-4.64,1.03,.024,.48,.235,bluecase,.012)
    for dx in (.1,.45,.75):
        b('Poste expéditions · dossier',35.31+dx,-4.18,.85,.23,.33,.028,label,.006)

    target=bpy.data.collections.new('03.04 Dépôt logistique');S.collection.children.link(target)
    for o in set(S.objects)-old:
        for collection in list(o.users_collection):collection.objects.unlink(o)
        target.objects.link(o)
    S['depot_cellules_anchor']=[cx-.92,y0+cy,.835]
    S['depot_quai_front']=[39.0,y0,0.134]


def validate_depot(S,y0):
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    pairs=[((9.5,-1.45),(37.9,-1.45)),((9.5,0),(37.9,0)),((9.5,1.45),(37.9,1.45)),
           ((34.2,.15),(34.2,3.20)),((36.99,0),(36.99,-3.18))]
    for a,b in pairs:
        for z in (.45,1.70):
            p=Vector((a[0],y0+a[1],z));q=Vector((b[0],y0+b[1],z));d=q-p
            hit,*_,o,_m=S.ray_cast(deps,p,d.normalized(),distance=d.length)
            assert not hit,(p,q,o.name)
    for x in (14,22,32,37):
        pos=Vector((x,y0+1.1,1.75))
        hit,p,*_=S.ray_cast(deps,pos,Vector((0,0,1)),distance=8)
        assert hit and p.z>4.0,(x,p)
    print('DÉPÔT : 10 rayons libres dans le quai et les allées ; 4 vérifications de toiture.',flush=True)
