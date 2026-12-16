"""03.10 — Gare de fret, voie sanitaire et séquence Blender d'arrimage."""
import bpy
import math
from mathutils import Vector

def build_rail(S,box,bar,mat,lamp,typeface,vehicle=None):
    old=set(S.objects); cx=-5.35
    wet=mat('Gare / asphalte humide',(.071,.083,.086),.38,bump=.016)
    conc=mat('Gare / béton de quai',(.225,.227,.221),.61,bump=.023)
    ballast=mat('Gare / ballast compacté',(.113,.105,.094),.89,bump=.047)
    steel=mat('Gare / acier des rails',(.23,.25,.263),.37,.74,bump=.004)
    dark=mat('Gare / acier carbone',(.051,.063,.071),.52,.62,bump=.008)
    coat=mat('Gare / tôle ardoise du train',(.113,.149,.174),.38,.54,bump=.008)
    amber=mat('Gare / peinture de portique',(.54,.257,.038),.56,.32,bump=.012)
    pink=mat('Gare / bande de secours magenta',(.51,.037,.19),.38,e=.75)
    glass=mat('Gare / vitrage feuilleté bleuté',(.73,.84,.92),.17)
    gp=glass.node_tree.nodes.get('Principled BSDF')
    gp.inputs['Transmission Weight'].default_value=.92
    gp.inputs['IOR'].default_value=1.48
    cabglass=glass.copy();cabglass.name='Gare / vitre de régulation'
    wind=mat('Gare / glace fumée de locomotive',(.069,.14,.18),.19,.25)
    approach=wet.copy();approach.name='Gare / goudron usé du raccord'
    platform=conc.copy();platform.name='Gare / dalle de quai jointée'
    brushed=mat('Gare / acier satiné de protection',(.286,.328,.36),.44,.68,bump=.006)
    textile=mat('Gare / textile sanitaire froid',(.16,.29,.315),.86,bump=.011)
    paper=mat('Gare / pages du registre',(.72,.74,.72),.81,bump=.003)
    diag=mat('Gare / données lumineuses',(.072,.55,.63),.39,e=.9)
    rubber=mat('Gare / caoutchouc de cale',(.033,.039,.037),.74,bump=.005)
    wood=mat('Gare / bois des palettes',(.31,.211,.119),.78,bump=.018)
    cream=mat('Gare / inscriptions claires',(.59,.57,.45),.57)
    lampface=mat('Gare / diffuseur blanc chaud',(.97,.72,.44),.36,e=3)
    note=mat('Gare / carton du registre',(.475,.385,.263),.80,bump=.007)
    screen=mat('Gare / moniteur de régulation',(.067,.23,.35),.39,e=.75)
    def b(n,x,y,z,w,d,h,m,bev=0):return box(n,x,y,z,w,d,h,m,bev)
    def rod(n,a,c,t,m):return bar(n,a,c,t,m)
    def label(n,x,y,z,size,d=(0,-1,0)):return typeface(n,(x,y,z),size,cream,d)
    def group(n,p=(0,0,0)):
        o=bpy.data.objects.new(n,None);S.collection.objects.link(o);o.location=p;return o
    def parent(h,parts):
        bpy.context.view_layer.update()
        for o in parts:
            m=o.matrix_world.copy();o.parent=h;o.matrix_world=m
    def mesh(n,pts,faces,m):
        me=bpy.data.meshes.new(n);me.from_pydata(pts,[],faces);me.materials.append(m)
        o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
    def axis(n,p,q,r,m,N=18):
        p,q=Vector(p),Vector(q);a=q-p;Q=a.to_track_quat('Z','Y')
        pts=[Q@Vector((r*math.cos(j*2*math.pi/N),r*math.sin(j*2*math.pi/N),z))+(p+q)*.5 for z in (-a.length/2,a.length/2) for j in range(N)]
        f=[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]
        f.extend((j,(j+1)%N,(j+1)%N+N,j+N) for j in range(N))
        o=mesh(n,pts,f,m)
        for p in o.data.polygons:p.use_smooth=N>7 and len(p.vertices)==4
        return o

    # 01 · Continue the previous asphalt grade through the freight approach.
    b('Gare · dalle de fret au niveau de la voie basse',-2.7,196,-.160,44,86,.33,wet)
    b('Gare · voie routière de raccordement',-2.03,161,-.095,13.12,17,.202,approach)
    # 04 · Textured dark ballast, steel rails and foot clamps.
    for x in (-11.6,cx,4.76):
        y0,y1=(171.63,252.95) if x==cx else (168.3,252.95)
        b('Voie · lit de ballast',x,(y0+y1)/2,.028,2.79,y1-y0,.052,ballast,.009)
        for i in range(math.floor((y1-y0)/.72)+1):
            y=y0+.72*i
            b('Voie · traverse et selles',x,y,.081,2.48,.21,.103,conc,.020)
            if i%2==0:
                for dx in (-.717,.717):
                    b('Voie · selle de rail',x+dx,y,.139,.219,.164,.036,dark,.008)
        for dx in (-.717,.717):
            for z,w,h in [(.142,.147,.033),(.188,.054,.084),(.235,.083,.026)]:
                b('Voie · profil de rail',x+dx,(y0+y1)/2,z,w,y1-y0,h,steel,.004)
    # Siding forks in a clear section of yard, away from the loading path.
    for dx in (-.717,.717):
        points=[(4.76+dx,231.7,.231),(5.09+dx,236,.231),(6.10+dx,242,.231),(7.81+dx,250,.231),(8.05+dx,252.95,.231)]
        for p,q in zip(points,points[1:]):rod('Aiguillage · branche de garage',p,q,.080,steel)
    b('Aiguillage · boîtier de commande',6.82,235.55,.18,.64,.59,.22,dark,.034)
    rod('Aiguillage · tringle mécanique',(5.2,235.28,.154),(6.61,235.28,.154),.038,steel)
    # 02 · Unique jointed concrete material across the original quay surfaces.
    for x,w in [(-14.65,3.8),(.75,5.71),(8.82,4.2)]:
        b('Quai · dalle sur soutènement',x,194,.492,w,49.0,.940,platform,.041)
        for i in range(35):
            y=170.2+i*1.35
            b('Quai · nez de rive',x-w/2+.088,y,.959,.22,1.34,.073,steel,.014)
        b('Quai · bordure de sécurité',x-w/2+.264,194,.969,.13,47.8,.027,amber,.007)
    # 03 · Small steel protection plates, without reducing the loading or walking width.
    for x,y in [(-1.61,170.72),(-1.61,173.08),(-1.61,175.44),(-1.61,177.81)]:
        b('Quai · borne tire-câble',x,y,1.241,.225,.21,.59,dark,.028)
        b('Quai · platine de borne',x,y,.990,.305,.302,.038,brushed,.011)
        for dx in (-.108,.108):
            for dy in (-.106,.106):
                b('Quai · tête de fixation de borne',x+dx,y+dy,1.019,.043,.039,.025,dark,.005)
    for y in (172.7,178.65,185.03,192.56,200.43,208.3,216.14):
        for x in (-16.45,11.02):
            b('Halle · dé de fondation',x,y,.303,.93,.95,.594,conc,.055)
            b('Halle · poteau de charpente',x,y,4.68,.22,.33,8.24,dark,.014)
            for dx in (-.165,.165):b('Halle · aile de poteau',x+dx,y,4.68,.076,.52,8.24,steel,.014)
        b('Halle · ferme transversale',-2.73,y,8.71,27.23,.21,.26,dark)
        for x in (-16.25,10.85):
            rod('Halle · arbalétrier',(x,y,8.45),(-2.70,y,10.05),.17,dark)
            rod('Halle · diagonale',(x*.48-2.7*.52,y,8.59),(-2.70,y,10.02),.092,dark)
    # 05 · Roof liner ribs follow both steel slopes, with guarded lights.
    for x in (-9.69,4.17):
        panel=b('Halle · couverture à pente douce',x,194.44,9.30,14.18,49.08,.182,dark)
        panel.rotation_euler[1]=.112 if x>0 else -.112
        slope=panel.rotation_euler[1]
        for j in range(9):
            dx=-6.66+j*1.665
            zz=9.30-math.sin(slope)*dx-.099
            b('Halle · nervure sous toiture',x+math.cos(slope)*dx,194.44,zz,.046,48.66,.054,brushed,.003).rotation_euler[1]=slope
    for side in (-1,1):
        for i in range(12):
            y=171.55+3.99*i;x=-16.64 if side<0 else 11.19
            b('Halle · allège béton',x,y,.627,.22,3.96,1.20,conc,.018)
            b('Halle · bardage de rive',x,y,4.21,.17,3.96,5.05,coat,.018)
            for j in range(4):b('Halle · nervure du bardage',x-side*.099,y-1.42+j*.95,4.21,.067,.033,4.97,steel,.006)
    for i,y in enumerate((173.91,179.91,185.92,192.03,198.07,204.96,211.84,217.25)):
        for x in (-8.63,3.71):
            b('Quai · rampe lumineuse carénée',x,y,7.44,1.53,.319,.161,dark,.029)
            b('Quai · lentille',x,y,7.337,1.42,.236,.043,lampface,.014)
            for dy in (-.081,.081):
                b('Quai · arceau sous luminaire',x,y+dy,7.301,1.34,.022,.021,brushed,.004)
            for dx in (-.53,.53):rod('Quai · suspente de luminaire',(x+dx,y,7.52),(x+dx,y,9.33),.035,steel)
            lamp('Gare / lumière '+str(i)+' '+str(x),(x,y,7.28),(x,y,1.05),560 if x<0 else 470,(.78,.86,1) if i%3 else (1,.77,.50),1.25)
    for i,y in enumerate((179.65,204.33)):
        for x in (-10.37,7.09):
            b('Portique · socle boulonné',x,y,1.01,.92,.85,.193,dark,.032)
            b('Portique · montant',x,y,3.88,.42,.49,5.59,amber,.038)
            rod('Portique · gousset',(x,y,5.37),(x+(.93 if x<0 else -.93),y,6.52),.142,amber)
        b('Portique · poutre ocre',-1.64,y,6.72,17.49,.42,.56,amber,.030)
        for z in (6.43,7.02):b('Portique · semelle longitudinale',-1.64,y,z,17.50,.54,.057,steel)
        b('Portique · chariot du palan',cx+.90,y,6.22,.72,.66,.29,amber,.035)
        for dy in (-.12,.12):axis('Portique · élingue', (cx+.90,y+dy,6.11),(cx+.90,y+dy,4.82),.019,dark,10)
        b('Portique · palonnier',cx+.90,y,4.76,.83,.279,.124,dark,.024)
    cabin=(6.12,190.24)
    x,y=cabin
    b('Cabine · dalle côté quai',x,y,.961,4.05,4.92,.145,conc)
    vv=[p for d in (.066,0) for p in [(3.54,y-.96,.963-d),(4.30,y-.96,1.034-d),(4.30,y+.96,1.034-d),(3.54,y+.96,.963-d)]]
    mesh('Cabine · seuil en pente continue',vv,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],steel)
    # 08 · Existing stretcher and axle dimensions are retained.
    for yy in (185.35,188.52):
        xg=-14.02
        b('Secours · drap technique sur brancard',xg,yy,1.741,.65,1.68,.125,textile,.058)
        b('Secours · coussin lavable',xg,yy+.565,1.826,.451,.306,.102,textile,.046)
        for dy in (-.45,.31):
            b('Secours · sangle du brancard',xg,yy+dy,1.807,.62,.083,.012,rubber,.005)
        for dx in (-.35,.35):
            rod('Secours · longeron du brancard',(xg+dx,yy-.93,1.656),(xg+dx,yy+.93,1.656),.045,steel)
            for dy in (-.58,.58):
                rod('Secours · pied tubulaire',(xg+dx,yy+dy,1.655),(xg+dx*.79,yy+dy*.82,1.054),.044,steel)
                axis('Secours · roulette',(xg+dx*.79-.035,yy+dy*.82,1.038),(xg+dx*.79+.035,yy+dy*.82,1.038),.067,rubber,14)
    for yy in (y-2.34,y+2.34):b('Cabine · paroi latérale',x,yy,2.49,4.19,.18,2.89,coat)
    b('Cabine · mur arrière',x+2.05,y,2.49,.20,4.59,2.89,coat)
    # 06 · Window openings are glazed between visible framed seats.
    for yy in (y-1.65,y+1.65):
        b('PW_RailCabGlass',x-2.04,yy,2.287,.017,1.213,1.502,cabglass,.004)
        for dy in (-.616,.616):
            b('Cabine · montant fin de baie',x-2.043,yy+dy,2.287,.109,.055,1.555,brushed,.008)
        for z in (1.531,3.046):
            b('Cabine · traverse de la baie',x-2.045,yy,z,.126,1.302,.067,brushed,.009)
        b('Cabine · soubassement',x-2.03,yy,1.399,.16,1.26,.81,coat,.017)
    b('Cabine · linteau de l’accès',x-2.05,y,3.52,.20,2.29,.48,coat)
    b('Cabine · toiture de régulation',x,y,3.97,4.28,4.85,.19,dark,.019)
    # Service lining inside the same shell, with screws and short ceiling cassettes.
    b('Cabine · parement de sol incombustible',x,y,1.035,3.98,4.55,.006,platform,.002)
    for k in range(4):
        yy=y-1.66+1.106*k
        for z,hh in ((1.588,.97),(2.659,1.12)):
            b('Cabine · module mural arrière',x+1.929,yy,z,.051,1.080,hh,coat,.009)
        b('Cabine · joint cache-câble arrière',x+1.897,yy,2.079,.024,1.102,.045,brushed,.004)
    for side in (-1,1):
        for k in range(3):
            xx=x-1.33+1.32*k
            b('Cabine · module mural latéral',xx,y+side*2.236,2.20,1.297,.055,2.19,coat,.011)
        b('Cabine · rive de parement',x,y+side*2.205,1.143,4.01,.026,.097,brushed,.006)
    for i in range(3):
        for j in range(3):
            b('Cabine · cassette de plafond',x-1.33+1.33*i,y-1.51+1.51*j,3.857,1.308,1.475,.035,dark,.007)
    b('Cabine · barrette LED au plafond',x,y,3.816,.130,1.452,.041,lampface,.010)
    b('Cabine · goulotte fixée au mur',x+1.887,y+.481,2.00,.065,.097,1.40,brushed,.008)
    b('Cabine · boîtier de terminaison',x+1.870,y+.481,2.784,.108,.220,.213,coat,.014)

    label('RÉGULATION',x-2.165,y,3.48,.168,(-1,0,0))
    # 07 · Integrated desk, bound open register and a screen with content.
    b('Registre · console de quai',x+1.18,y-.62,1.452,1.21,.86,.97,steel,.046)
    b('Registre · plateau incliné',x+1.03,y-.65,1.971,1.34,1.03,.099,dark,.021)
    b('Registre · couverture du livre',x+.81,y-.49,2.045,.38,.30,.026,note,.012)
    for dx in (-.093,.093):
        b('Registre · cahier ouvert',x+.81+dx,y-.49,2.066,.174,.276,.021,paper,.010)
        for i in range(5):
            b('Registre · ligne imprimée',x+.81+dx,y-.579+i*.039,2.078,.119,.007,.002,dark)
    b('Registre · support écran',x+1.47,y-.88,2.119,.10,.135,.26,brushed,.012)
    b('Registre · écran du poste',x+1.47,y-.88,2.321,.083,.48,.36,screen,.018)
    for d,w in ((.095,.34),(.047,.27),(-.012,.32)):
        b('Registre · ligne de données',x+1.421,y-.88,2.321+d,.008,w,.013,diag,.004)
    lamp('Gare / cabine',(x,y,3.77),(x+.7,y,1.1),176,(.65,.81,1),.72)
    # The train is a moving group. Wheelsets use the central track gauge.
    train=group('Train sanitaire 7 · ancre du convoi')
    moving=set(S.objects)
    for Y in (174.75,184.56,190.77,200.75,206.00,214.02):
        b('Train · bogie avec châssis',cx,Y,.559,2.23,1.82,.375,dark,.052)
        for dy in (-.52,.52):
            axis('Train · essieu', (cx-1.03,Y+dy,.521),(cx+1.03,Y+dy,.521),.083,steel)
            for side in (-1,1):
                X=cx+side*.746
                axis('Train · roue à boudin', (X-.107,Y+dy,.520),(X+.107,Y+dy,.520),.293,steel,24)
                axis('Train · moyeu', (X+side*.11,Y+dy,.520),(X+side*.185,Y+dy,.520),.144,dark,20)
    # Flatbed clear width is greater than the actual 2.55 m Tevy van.
    decktop=1.135
    b('Wagon · berceau de transport',cx,179.42,.908,3.35,13.11,.454,coat,.061)
    for side in (-1,1):
        X=cx+side*1.62
        b('Wagon · longeron apparent',X,179.42,.909,.14,13.18,.287,steel,.028)
        b('Wagon · rebord de retenue',X,179.39,1.218,.111,12.99,.160,steel,.016)
        for i in range(7):
            yy=174.24+1.62*i
            b('Wagon · ancrage de sangle',X,yy,1.271,.084,.162,.091,amber,.014)
    label('SANITAIRE 7',cx+1.707,178.84,.951,.188,(1,0,0))
    # 09 · Patient car keeps the same external envelope, with real framed openings.
    b('Wagon sanitaire · plancher de caisse',cx,195.55,.862,3.33,16.91,.094,coat,.032)
    b('Wagon sanitaire · gorge de toit',cx,195.54,3.524,2.98,16.46,.325,dark,.115)
    for yy in (187.16,203.94):
        b('Wagon sanitaire · cloison de bout',cx,yy,2.18,3.33,.142,2.69,coat,.046)
    for side in (-1,1):
        X=cx+side*1.608
        b('Wagon sanitaire · bandeau inférieur',X,195.55,1.45,.116,16.91,1.23,coat,.035)
        b('Wagon sanitaire · bandeau supérieur',X,195.55,3.273,.116,16.91,.532,coat,.027)
        b('Wagon sanitaire · liseré',X+side*.065,195.55,3.183,.017,16.62,.092,pink,.006)
        last=187.1
        for yy in (189.95,192.92,195.93,198.86,201.15):
            left=yy-.926;right=yy+.926
            b('Wagon sanitaire · panneau entre baies',X,(last+left)/2,2.541,.116,left-last-.008,.935,coat,.024)
            for dy in (-.874,.874):
                b('Wagon sanitaire · montant de baie',X+side*.018,yy+dy,2.539,.135,.095,.934,dark,.017)
            for zz in (2.116,2.961):
                b('Wagon sanitaire · traverse de baie',X+side*.018,yy,zz,.139,1.819,.096,dark,.013)
            b('Wagon sanitaire · vitre feuilletée',X+side*.069,yy,2.530,.014,1.691,.754,glass,.007)
            b('Wagon sanitaire · montant de vitre',X+side*.087,yy,2.52,.030,.046,.738,brushed,.008)
            b('Wagon sanitaire · banquette intérieure',cx+side*1.218,yy,1.298,.565,1.64,.246,textile,.044)
            b('Wagon sanitaire · dossier intérieur',cx+side*1.464,yy,1.789,.096,1.61,.836,textile,.035)
            last=right
        b('Wagon sanitaire · fermeture de flanc',X,(last+204.0)/2,2.541,.116,204.0-last,.935,coat,.024)
        b('Wagon sanitaire · panneau d’accès',X+side*.066,188.01,2.13,.027,1.19,2.24,brushed,.022)
    def profile(y,w,zlo,zhi,taper):
        return [(cx-w,y,zlo+.22),(cx-w+.20,y,zlo),(cx+w-.20,y,zlo),(cx+w,y,zlo+.22),
                (cx+w,y,zhi-.47),(cx+w-taper,y,zhi),(cx-w+taper,y,zhi),(cx-w,y,zhi-.47)]
    pts=sum([profile(y,w,lo,hi,t) for y,w,lo,hi,t in [(204.30,1.60,.91,3.64,.35),(215.35,1.62,.91,3.62,.36),
        (219.03,1.47,1.03,3.23,.38),(221.41,1.13,1.17,2.50,.19)]],[])
    faces=[tuple(range(7,-1,-1)),tuple(range(24,32))]
    faces.extend((k*8+j,k*8+(j+1)%8,(k+1)*8+(j+1)%8,(k+1)*8+j) for k in range(3) for j in range(8))
    mesh('Locomotive 7 · carrosserie polygonale ajustée',pts,faces,coat)
    for side in (-1,1):
        x=cx+side*.71
        g=b('Locomotive · pare-brise incliné',x,219.45,2.922,1.13,.061,.46,wind,.025)
        g.rotation_euler[0]=-.33
        b('Locomotive · optique protégée',cx+side*.735,221.464,1.912,.385,.105,.150,lampface,.034)
        b('Locomotive · veilleuse magenta',cx+side*1.06,221.433,1.615,.078,.073,.28,pink,.019)
        b('Locomotive · plaque de flanc',cx+side*1.609,213.72,2.01,.032,2.67,.546,dark,.014)
        label('SANITAIRE 7',cx+side*1.632,213.72,2.012,.192,(side,0,0))
    b('Locomotive · traverse frontale',cx,221.42,1.298,2.01,.285,.215,steel,.034)
    b('Locomotive · croix latérale',cx+1.627,210.39,2.73,.039,.443,.113,pink,.008)
    b('Locomotive · croix latérale',cx+1.628,210.39,2.73,.039,.113,.443,pink,.008)
    for yy in (186.57,204.06):
        b('Train · attelage intercaisse',cx,yy,1.089,.46,.74,.195,dark,.048)
        b('Train · flasque d’attelage',cx,yy,1.18,.73,.147,.130,steel,.021)
    parent(train,set(S.objects)-moving)

    # 10 · Continuous load ramp, with striae seated on its pitch.
    # Ramp follows a continuous grade; used by the same ambulance asset in rail preview.
    ramp_start=164.0;ramp_end=172.89;gz=.016;roofz=decktop
    ramp=group('Arrimage · rampe sur charnière',(cx,ramp_end,roofz))
    verts=[p for d in (.069,0) for p in [(cx-1.57,ramp_start,gz-d),(cx+1.57,ramp_start,gz-d),
      (cx+1.57,ramp_end,roofz-d),(cx-1.57,ramp_end,roofz-d)]]
    rest=[mesh('Arrimage · tablier embouti',verts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],steel)]
    for j in range(26):
        t=(j+.37)/26;y=ramp_start+(ramp_end-ramp_start)*t;z=gz+(roofz-gz)*t
        rest.append(b('Arrimage · strie antidérapante',cx,y,z+.008,3.02,.049,.015,brushed,.002))
    for side in (-1,1):
        rest.append(rod('Arrimage · rive balisée',(cx+side*1.535,ramp_start,gz+.046),(cx+side*1.535,ramp_end,roofz+.047),.077,amber))
    for side in (-1,1):
        for j in (3,10,17,24):
            t=(j+.37)/26;y=ramp_start+(ramp_end-ramp_start)*t;z=gz+(roofz-gz)*t
            rest.append(b('Arrimage · tête de fixation en rive',cx+side*1.465,y,z+.016,.041,.045,.009,dark,.002))
    parent(ramp,rest)
    chocks=[]
    for side in (-1,1):
        for yy in (176.79,181.16):
            o=b('Arrimage · cale de pneumatique',cx+side*.96,yy,decktop+.087,.522,.437,.154,rubber,.035)
            chocks.append(o)
    parent(train,chocks)
    for i in range(5):
        X=1.80+(i%2)*1.20;Y=177.30+i*.91
        for dx in (-.41,.41):b('Fret · lisse de palette',X+dx,Y,1.026,.117,.88,.094,wood,.008)
        for yy in (Y-.34,Y,Y+.34):b('Fret · planche de palette',X,yy,1.094,1.25,.134,.072,wood,.009)
        b('Fret · caisse à brancard',X,Y,1.34,1.06,.77,.42,coat,.034)
        for dx in (-.37,.37):b('Fret · feuillard',X+dx,Y,1.367,.081,.79,.448,steel,.010)
    c=bpy.data.collections.new('03.10 Gare de fret et train sanitaire');S.collection.children.link(c)
    for o in set(S.objects)-old:
        for collection in list(o.users_collection):collection.objects.unlink(o)
        c.objects.link(o)
    if vehicle is not None:
        vehicle.parent=train
        vehicle.rotation_mode='XYZ'
    S['gare_arrimage_secondes']=45
    S['gare_registre_ancre']=[6.93,189.75,2.045]
    S['gare_transition']='Le Protocole Interdit'
    def z_at(y):
        return gz if y<ramp_start else roofz if y>ramp_end else gz+(roofz-gz)*(y-ramp_start)/(ramp_end-ramp_start)
    def set_state(progress,leave=0):
        prog=max(0,min(1,progress));depart=max(0,min(1,leave))
        train.location.y=24*depart
        # The loading ramp is left secured on the quay before the consist departs.
        ramp.rotation_euler.x=math.radians(-18)*min(1,depart*3)
        for ob in chocks:ob.hide_render=prog<.99
        if vehicle is not None:
            y=159.14+(179.05-159.14)*prog;front=z_at(y+1.80);rear=z_at(y-1.80)
            vehicle.location=(cx,y,(front+rear)/2+.008)
            vehicle.rotation_euler=(-math.atan2(front-rear,3.60),0,math.pi)
        S['gare_arrimage']=round(prog,4);S['gare_depart']=round(depart,4)
    set_state(0,0)
    return set_state,(train,ramp,chocks,vehicle),(cx,ramp_start,ramp_end,gz,decktop)


def validate_rail(S,state,parts,dimensions):
    train,ramp,chocks,vehicle=parts
    cx,y0,y1,z0,z1=dimensions
    state(0,0);bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    for x in (cx-1.24,cx,cx+1.24):
        levels=[]
        for f in (.06,.26,.46,.66,.86,1.025,1.14):
            y=y0+(y1-y0)*f
            hit,p,*_=S.ray_cast(deps,Vector((x,y,1.62)),Vector((0,0,-1)),distance=1.69)
            assert hit and abs(p.z-(z0+min(1,f)*(z1-z0)))<.081,(x,y,p)
            levels.append(p.z)
        assert all(b>=a-.021 for a,b in zip(levels,levels[1:]))
    for x in (cx-1.14,cx,cx+1.14):
        hit,*_,o,_m=S.ray_cast(deps,Vector((x,164.1,4.20)),Vector((0,1,0)),distance=18.45)
        assert not hit,(x,o.name)
    for x in (3.62,3.84,4.10,4.34):
        hit,p,*_=S.ray_cast(deps,Vector((x,190.24,1.3)),Vector((0,0,-1)),distance=.41)
        assert hit and .96<=p.z<=1.042,(x,p)
    for h in (1.10,1.67):
        a,b=Vector((3.65,190.24,h)),Vector((6.41,190.24,h));q=b-a
        hit,*_,o,_m=S.ray_cast(deps,a,q.normalized(),distance=q.length)
        assert not hit,(h,o.name)
    if vehicle is not None:
        state(.55,0);bpy.context.view_layer.update()
        nose=vehicle.matrix_world@Vector((0,-1.80,0))
        tail=vehicle.matrix_world@Vector((0,1.80,0))
        assert nose.z>tail.z+.30,(tuple(nose),tuple(tail),vehicle.rotation_euler[:])
        state(1,0);bpy.context.view_layer.update();a=vehicle.matrix_world.translation.copy()
        state(1,1);bpy.context.view_layer.update();b=vehicle.matrix_world.translation.copy()
        assert vehicle.parent==train and abs(b.y-a.y-24)<.005 and abs(a.x-cx)<.005
        assert abs(a.z-z1-.008)<.005 and all(not o.hide_render for o in chocks)
        coords=[o.matrix_world@Vector(p) for o in vehicle.children_recursive if o.type=='MESH' for p in o.bound_box]
        assert max(p.x for p in coords)-min(p.x for p in coords)<3.05
        assert max(p.z for p in coords)<4.20
    state(0,0)
    print('GARE : contrôle du plan de rampe, du quai et de la cabine ; arrimage contrôlé =',vehicle is not None,flush=True)


def bake_rail(S,state,parts):
    train,ramp,chocks,vehicle=parts
    for f,p,d in [(1,0,0),(20,0,0),(51,.42,0),(80,.78,0),(95,1,0),(113,1,0),(150,1,1),(180,1,1)]:
        state(p,d)
        train.keyframe_insert('location',frame=f);ramp.keyframe_insert('rotation_euler',frame=f)
        for o in chocks:o.keyframe_insert('hide_render',frame=f)
        if vehicle is not None:
            vehicle.keyframe_insert('location',frame=f);vehicle.keyframe_insert('rotation_euler',frame=f)
    S.frame_end=max(S.frame_end,180)
    S.frame_set(1);state(0,0)
