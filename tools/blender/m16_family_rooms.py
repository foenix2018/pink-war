"""Original furniture for the PINK gate and family archive rooms.
Run: blender -b -t 2 -P tools/blender/m16_family_rooms.py
"""
from pathlib import Path
import sys
import bpy, bmesh
sys.path.insert(0,str(Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset

OUT=Path(__file__).resolve().parents[2]/'dist/assets/m16'
OUT.mkdir(parents=True,exist_ok=True)
PALETTE={'dark':(.22,.25,.29),'steel':(.53,.58,.59),'tan':(.61,.47,.30),'paper':(.85,.84,.77),'slate':(.35,.42,.46),'screen':(.39,.66,.65)}
def save(a, name, limits):
    objs=[]
    for (mat,edge),bm in a.parts.items():
        if edge:
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.009,segments=1,clamp_overlap=True,affect='EDGES')
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
        uv=me.uv_layers.new()
        for face in me.polygons:
            axis=max(range(3),key=lambda j:abs(face.normal[j]))
            for j in face.loop_indices:
                p=me.vertices[me.loops[j].vertex_index].co
                uv.data[j].uv=([p[1],p[0],p[0]][axis]*.82,[p[2],p[2],p[1]][axis]*.82)
        m=bpy.data.materials.get(mat) or bpy.data.materials.new(mat)
        m.diffuse_color=(*PALETTE[mat],1);me.materials.append(m)
        o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
        for v in me.vertices:
            x,z,y=v.co
            assert abs(x)<=limits[0] and 0<=y<=limits[1] and abs(z)<=limits[2],(name,tuple(v.co))
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m16_family_rooms.py'))

def screen(a, x, y, z, w, h):
    a.box('slate',(x,y,z),(w,h,.09))
    a.bevel=False
    a.box('dark',(x,y,z+.052),(w*.92,h*.86,.019))
    for j in range(4):
        a.box('screen',(x-w*.1,y+h*(.24-j*.140),z+.066),(w*(.58-j*.061),.013,.011))
    a.bevel=True

def base(a):
    for x in [-.655,.655]:
        a.box('slate',(x,.41,-.106),(.133,.79,.64))
        a.box('dark',(x,.063,-.11),(.18,.114,.73))
    a.box('tan',(0,.834,-.132),(1.62,.079,.65))

def open_ledger(a, x, z, width=.53):
    a.box('slate',(x,.89,z),(width+.024,.035,.28))
    a.bevel=False
    for side in [-1,1]:
        a.box('paper',(x+side*width*.247,.912,z),(width*.48,.025,.27))
        for j in range(5):a.box('slate',(x+side*width*.247,.927,z-.078+j*.042),(width*.34-j*.014,.003,.008))
    a.bevel=True

a=Asset('PINK / contrôle d’accès')
a.box('dark',(0,.114,0),(.914,.21,1.31))
a.box('slate',(0,.49,-.10),(.82,.61,1.01))
a.box('steel',(0,.819,.010),(.96,.078,1.41))
a.box('dark',(-.12,.92,-.27),(.51,.136,.34))
screen(a,-.127,1.088,-.28,.53,.244)
a.box('slate',(.237,.912,.31),(.237,.106,.39))
a.box('screen',(.24,.973,.35),(.169,.022,.121))
for x in [-.32,-.22,-.12,-.02]:
    a.cyl('paper',(x,.878,.381),.025,.038,seg=8)
a.bevel=False
a.pipe('dark',[(-.34,1.08,-.32),(-.39,.94,-.39),(-.399,.853,-.558),(-.401,.144,-.544)],.017,bend=.04,seg=6)
save(a,'controle-sas',(.50,1.25,.875))

a=Asset('PINK / réserve de bobines et cassettes')
for x in [-.755,.755]:
    for z in [-.39,.39]:
        a.box('steel',(x,.978,z),(.068,1.9,.072))
        a.box('dark',(x,.052,z),(.126,.092,.126))
for y in [.167,.626,1.103,1.574,1.916]:
    a.box('slate',(0,y,-.021),(1.56,.061,.874))
a.bevel=False  # circular stored media already have profiled rims
for d,r in [(-.489,.158),(-.134,.164),(.222,.151),(.52,.131)]:
    for y,m in [(.197,'steel'),(.657,'slate')]:
        a.cyl(m,(d,y+r+.017,.21),r,.116,seg=16,axis='z')
        a.cyl('dark',(d,y+r+.017,.275),r*.56,.019,seg=12,axis='z')
        a.cyl('paper',(d,y+r+.017,.286),r*.26,.014,seg=10,axis='z')
for j in range(8):
    x=-.607+j*.17
    a.box('slate' if j%3!=1 else 'tan',(x,1.302,-.031),(.129,.308,.611))
    a.box('paper',(x,1.347,.279),(.089,.070,.014))
for j in range(5):
    x=-.578+j*.29
    a.box('dark',(x,1.716,-.005),(.239,.199,.649))
    a.box('paper',(x,1.731,.326),(.173,.061,.015))
save(a,'conservation-bobines',(.875,2,.5))

a=Asset('PINK / écoute et visionnage')
base(a)
a.box('steel',(-.20,.951,-.228),(.81,.158,.401))
screen(a,-.2,1.182,-.291,.78,.39)
for x in [-.467,-.365,-.264]:
    a.cyl('dark',(x,.945,-.017),.029,.049,seg=8,axis='z')
a.box('tan',(.424,.885,-.125),(.352,.055,.38))
a.bevel=False
a.torus('dark',(.425,.92,-.13),.139,.016,seg=12,tseg=5,arc=3.14)
a.box('slate',(.317,.939,-.124),(.075,.045,.089))
a.box('slate',(.533,.939,-.124),(.075,.045,.089))
a.bevel=True
a.box('slate',(0,.489,.293),(.512,.074,.37))
for x in [-.19,.19]:
    for z in [.156,.43]:
        a.box('steel',(x,.231,z),(.039,.452,.042))
    a.box('steel',(x,.687,.444),(.039,.342,.045))
a.box('tan',(0,.879,.446),(.477,.226,.069))
save(a,'consultation-famille',(.875,2,.5))

a=Asset('PINK / registre des transferts')
base(a)
open_ledger(a,-.43,.013)
a.box('dark',(.323,.956,-.213),(.66,.158,.417))
a.box('steel',(.323,1.086,-.213),(.578,.095,.367))
a.box('slate',(.323,1.154,-.289),(.524,.057,.206))
a.box('screen',(.323,1.187,-.289),(.36,.012,.123))
for j in range(3):
    a.box('paper',(.099+j*.088,.982,.003),(.031,.029,.017))
for j in range(4):
    a.box('dark' if j%2 else 'slate',(.495,.231+j*.106,-.075),(.472,.085,.48))
    a.box('paper',(.495,.229+j*.106,.171),(.179,.041,.018))
a.box('steel',(.507,.179,-.109),(.531,.051,.568))
save(a,'registre-transferts',(.875,2,.5))

# These medical assets are authored within the same 2.15 × 1.50 m local
# footprint; their local forward axis will face each original west door.
def casters(a,xs,zs):
    for x in xs:
        for z in zs:
            a.box('steel',(x,.144,z),(.11,.092,.084))
            a.bevel=False
            a.cyl('dark',(x,.069,z),.066,.051,seg=10,axis='z')
            a.cyl('steel',(x,.069,z+.038),.032,.027,seg=8,axis='z')
            a.bevel=True

a=Asset('PINK / pupitre de triage')
for x in [-.81,.81]:
    a.box('slate',(x,.405,-.11),(.146,.78,1.03))
    a.box('dark',(x,.050,-.11),(.178,.090,1.19))
a.box('steel',(0,.82,-.093),(1.99,.084,1.08))
for j in range(3):
    a.box('slate',(-.576,.286+j*.177,-.036),(.472,.150,.902))
    a.box('steel',(-.576,.285+j*.177,.445),(.294,.031,.087))
a.box('dark',(.461,.886,-.452),(.49,.075,.281))
screen(a,.461,1.102,-.444,.606,.261)
a.box('paper',(-.421,.878,.123),(.401,.028,.285))
a.bevel=False
for i in range(5):a.box('slate',(-.44,.896,.056+i*.034),(.271-i*.011,.006,.010))
a.pipe('dark',[(.71,.949,-.476),(.773,.902,-.511),(.819,.872,-.582),(.824,.81,-.593),(.824,.109,-.591)],.017,bend=.040,seg=6)
a.bevel=True
a.box('slate',(.452,.900,.164),(.356,.077,.279))
a.box('paper',(.452,.948,.166),(.255,.027,.169))
# Slim work chair tucked in beneath the free knee space.
a.box('slate',(-.02,.459,.492),(.49,.071,.396))
for x in [-.203,.163]:
    for z in [.341,.644]:
        a.box('steel',(x,.227,z),(.041,.44,.037))
    a.box('steel',(x,.668,.652),(.041,.406,.043))
a.box('slate',(-.02,.873,.661),(.456,.237,.065))
save(a,'triage-pupitre',(1.075,1.25,.75))

a=Asset('PINK / brancard d’observation')
casters(a,[-.718,.718],[-.387,.391])
a.box('dark',(0,.226,0),(1.62,.130,.811))
a.bar('steel',(-.62,.270,-.33),(.62,.656,-.33),.047,square=True)
a.bar('steel',(.62,.270,.33),(-.62,.656,.33),.047,square=True)
a.box('slate',(0,.686,.003),(2.02,.138,1.01))
a.box('paper',(0,.833,.005),(1.927,.179,.903))
a.box('paper',(-.679,.964,.014),(.453,.094,.582))
a.box('tan',(.556,.946,.007),(.75,.045,.940))
a.bevel=False
for z in [-.521,.521]:
    a.pipe('steel',[(-.64,.742,z),(-.64,1.076,z),(-.49,1.153,z),(.454,1.153,z),(.655,1.086,z),(.655,.743,z)],.028,bend=.05,seg=6)
a.pipe('steel',[(.936,.684,-.323),(1.022,.852,-.323),(1.022,.964,-.238),(1.022,.964,.235),(1.022,.852,.324),(.936,.684,.324)],.025,bend=.04,seg=6)
save(a,'observation-brancard',(1.075,1.25,.75))

a=Asset('PINK / chariot d’assistance et consommables')
casters(a,[-.785,-.012],[-.430,.429])
for x in [-.843,.037]:
    for z in [-.435,.436]:
        a.box('steel',(x,.626,z),(.055,.949,.057))
for y in [.254,.650,1.092]:
    a.box('slate',(-.405,y,-.002),(1.045,.071,1.025))
    a.box('steel',(-.405,y+.053,.495),(1.041,.056,.055))
for y,m in [(.337,'tan'),(.756,'slate')]:
    a.box(m,(-.63,y,-.023),(.442,.15,.696));a.box('paper',(-.647,y+.013,.329),(.235,.063,.021))
for x in [-.53,-.214]:
    a.box('paper',(x,1.158,-.123),(.262,.056,.564))
a.box('dark',(.583,.105,0),(.715,.199,.766))
for x in [.388,.778]:
    a.bevel=False
    a.cyl('slate',(x,.561,0),.162,.729,seg=14,r2=.139)
    a.cyl('steel',(x,.950,0),.068,.183,seg=10)
    a.cyl('dark',(x,1.057,0),.050,.058,seg=8)
    a.pipe('steel',[(x,1.059,0),(x+.062,1.070,.083),(x+.075,1.014,.135)],.019,bend=.029,seg=6)
    a.bevel=True
    a.box('paper',(x,.587,.146),(.151,.117,.023))
a.box('steel',(.602,.468,-.17),(.624,.068,.084))
save(a,'assistance-chariot',(1.075,1.25,.75))

# These two alcoves run along the walls of the memory hall. Their models
# leave the real doors and the original 1.75 × 1.00 m collider untouched.
a=Asset('PINK / réserve des témoignages')
a.box('slate',(0,.955,-.12),(.938,1.76,1.19))
a.box('steel',(0,.092,-.12),(.966,.158,1.24))
for s in [-1,1]:
    a.box('dark',(s*.415,.969,.498),(.13,1.651,.131))
for j in range(5):
    y=.310+j*.320
    a.box('steel',(0,y,.503),(.671,.244,.157))
    a.box('dark',(.034,y+.048,.593),(.292,.043,.039))
    a.box('paper',(-.216,y-.034,.59),(.104,.068,.025))
    a.box('screen',(.253,y-.052,.600),(.044,.045,.019))
for z in [-.499,.178]:
    a.box('dark',(0,1.863,z),(.793,.045,.237))
    for j in range(5):
        a.box('steel',(-.294+j*.146,1.888,z),(.067,.016,.16))
save(a,'coffre-memoires',(.50,2,.875))

a=Asset('PINK / index d’écoute')
for s in [-1,1]:
    a.box('slate',(s*.405,.419,-.27),(.118,.787,.924))
    a.box('dark',(s*.405,.051,-.27),(.165,.084,1.01))
a.box('tan',(0,.849,-.244),(.967,.081,1.039))
a.box('dark',(0,.954,-.521),(.641,.128,.401))
screen(a,0,1.191,-.626,.672,.357)
for x in [-.228,0,.228]:
    a.box('steel',(x,.947,-.307),(.130,.042,.044))
a.box('paper',(.149,.905,.056),(.48,.029,.284))
for j in range(5):
    a.box('slate',(.122,.925,-.024+j*.038),(.330-j*.026,.006,.009))
a.box('slate',(0,.465,.537),(.503,.078,.501))
for x in [-.192,.192]:
    for z in [.361,.731]:
        a.box('steel',(x,.216,z),(.04,.421,.043))
    a.box('steel',(x,.698,.737),(.039,.402,.042))
a.box('tan',(0,.863,.749),(.482,.243,.072))
save(a,'index-memoires',(.50,2,.875))

def tech_bench(a,w,d):
    for x in [-w*.40,w*.40]:
        for z in [-d*.37,d*.37]:
            a.box('steel',(x,.381,z),(.092,.743,.105))
            a.box('dark',(x,.029,z),(.113,.053,.125))
    a.box('slate',(0,.794,0),(w,.087,d))
    a.box('dark',(0,.233,-d*.11),(w*.845,.061,d*.64))

a=Asset('PINK / banc de diagnostic')
tech_bench(a,.93,1.49)
a.box('dark',(0,.899,-.43),(.831,.126,.583))
screen(a,-.049,1.110,-.52,.724,.249)
a.box('steel',(.316,1.044,-.295),(.136,.17,.086))
for x in [-.29,-.179,-.068,.043,.154,.265]:
    a.cyl('paper',(x,.986,-.117),.021,.038,seg=8,axis='z')
a.box('steel',(.16,.872,.288),(.46,.058,.642))
a.box('slate',(.16,.919,.28),(.363,.063,.382))
for x in [-.039,.094,.227]:
    a.box('paper',(x,.953,.281),(.056,.013,.26))
a.bevel=False
a.pipe('dark',[(-.29,.99,-.14),(-.346,.859,-.041),(-.334,.847,.252),(-.196,.848,.412),(-.082,.948,.399)],.015,bend=.041,seg=6)
save(a,'diagnostic-banc',(.50,1.25,.875))

a=Asset('PINK / instrumentation des circuits')
tech_bench(a,1.633,.883)
a.box('dark',(-.48,.966,-.143),(.572,.247,.484))
screen(a,-.543,1.049,.011,.369,.189)
for dz in [-.11,.041,.192]:
    a.cyl('steel',(-.243,.981,dz),.038,.026,seg=8,axis='x')
a.box('steel',(.34,.869,.134),(.646,.056,.442))
a.box('slate',(.34,.915,.137),(.531,.032,.328))
for x in [.158,.271,.384,.497]:
    a.box('dark',(x,.947,.111),(.062,.04,.207))
    a.box('paper',(x,.967,.073),(.046,.027,.090))
for x in [0,.101,.202]:
    a.bevel=False
    a.pipe('steel',[(-.225,.941+x*.09,.24),(-.125,.862,.311+x*.28),(.012,.857,.373+x*.27),(.153+x,.933,.280)],.010,bend=.024,seg=6)
save(a,'instrumentation-banc',(.875,1.25,.50))

a=Asset('PINK / établi à étau et servante')
tech_bench(a,.923,1.52)
a.box('slate',(-.035,.446,.338),(.657,.558,.578))
for j in range(3):
    a.box('steel',(-.035,.288+j*.165,.643),(.578,.109,.045))
    a.box('dark',(-.035,.300+j*.165,.677),(.287,.036,.055))
a.cyl('dark',(.236,.872,-.258),.158,.085,seg=12)
a.box('steel',(.236,.952,-.258),(.297,.098,.341))
for z in [-.392,-.131]:
    a.box('slate',(.236,1.082,z),(.358,.176,.105))
    a.box('steel',(.236,1.153,z),(.340,.030,.083))
a.bevel=False
a.bar('steel',(.064,1.014,-.079),(.365,1.014,.042),.024,seg=8)
for z in [.21,.35,.49]:
    a.bar('slate',(-.381,.866,z),(-.064,.866,z-.041),.021,seg=8)
    a.cyl('steel',(-.057,.866,z-.04),.044,.031,seg=8)
save(a,'atelier-etau',(.50,1.25,.875))

a=Asset('PINK / contrôle de passage')
tech_bench(a,1.63,.90)
a.box('slate',(-.459,.518,-.078),(.491,.433,.72))
for y in [.417,.610]:
    a.box('steel',(-.459,y,.304),(.428,.138,.047))
    a.box('dark',(-.459,y+.028,.337),(.177,.024,.044))
a.box('dark',(-.087,.946,-.264),(.784,.172,.347))
screen(a,-.087,1.100,-.279,.745,.271)
a.box('steel',(.494,.873,.158),(.301,.057,.385))
a.box('screen',(.494,.914,.209),(.205,.023,.091))
a.box('paper',(-.334,.87,.198),(.476,.030,.284))
for k in range(5):a.box('slate',(-.362,.889,.129+k*.036),(.372-k*.029,.005,.009))
a.bevel=False
a.pipe('dark',[(.301,.967,-.202),(.351,.885,-.187),(.433,.855,-.066),(.463,.880,.004)],.015,bend=.041,seg=6)
save(a,'sas-supervision',(.875,1.25,.50))

a=Asset('PINK / relais de service')
tech_bench(a,1.63,.92)
for x in [-.492,0,.492]:
    a.box('dark',(x,1.014,-.15),(.430,.349,.458))
    a.box('slate',(x,1.018,.092),(.396,.309,.045))
    a.box('steel',(x,.966,.123),(.272,.100,.040))
    for j in range(3):a.box('screen',(x-.115+j*.076,1.104,.124),(.039,.042,.024))
    a.box('paper',(x,1.165,.125),(.163,.029,.019))
for x in [-.492,.492]:
    a.bevel=False
    a.pipe('steel',[(x,.940,.156),(x,.871,.229),(x*.77,.849,.328),(x*.28,.875,.342)],.017,bend=.035,seg=6)
a.bevel=True
a.box('steel',(0,.899,.292),(.551,.119,.243))
save(a,'sas-relais-service',(.875,1.25,.50))

def case_prop(a,x,y,z,w,d,h):
    a.box('dark',(x,y+h*.45,z),(w,h*.87,d))
    a.box('slate',(x,y+h*.93,z),(w+.026,h*.18,d+.022))
    for k in [-1,1]:
        a.box('steel',(x+k*w*.26,y+h*.80,z+d*.52),(w*.117,h*.217,.026))
    a.box('paper',(x,y+h*.48,z+d*.51),(w*.32,h*.245,.021))

a=Asset('PINK / réserve de passage')
tech_bench(a,1.63,.88)
case_prop(a,-.399,.84,-.032,.592,.601,.338)
case_prop(a,.405,.84,.013,.527,.512,.272)
a.box('slate',(0,.496,-.04),(1.17,.404,.636))
for k in [-1,1]:a.box('paper',(k*.257,.515,.294),(.165,.102,.018))
save(a,'abri-passage',(.875,1.25,.50))

a=Asset('PINK / radio de secours')
tech_bench(a,.939,1.46)
a.box('dark',(0,.961,-.431),(.791,.251,.438))
screen(a,-.096,1.021,-.207,.471,.131)
for x in [-.232,-.14,-.05,.05,.14]:
    a.cyl('steel',(x,.91,-.188),.023,.024,seg=8,axis='z')
a.cyl('slate',(.265,.999,-.168),.048,.065,seg=10,axis='z')
a.box('slate',(.246,.899,.256),(.171,.103,.341))
a.box('paper',(-.208,.864,.430),(.374,.04,.469))
for k in range(5):a.box('dark',(-.235,.89,.28+k*.055),(.260-k*.014,.004,.012))
a.bevel=False
a.pipe('dark',[(.281,.911,.384),(.338,.860,.482),(.390,.855,.266),(.357,.869,-.057),(.329,.934,-.216)],.015,bend=.036,seg=6)
save(a,'radio-secours',(.50,1.25,.875))

a=Asset('PINK / secours en repli')
tech_bench(a,.944,1.51)
case_prop(a,0,.84,-.352,.686,.565,.333)
a.box('paper',(0,.990,-.040),(.262,.158,.016))
a.box('slate',(0,.991,-.026),(.035,.117,.020))
a.box('slate',(0,.991,-.025),(.132,.032,.018))
for j in range(3):
    a.box('paper' if j!=1 else 'tan',(0,.875+j*.073,.361),(.677-j*.023,.069,.471))
a.box('slate',(0,.396,.205),(.636,.323,.716))
for k in [-1,1]:a.box('steel',(k*.188,.507,.581),(.067,.080,.016))
save(a,'repli-premiers-soins',(.50,1.25,.875))

a=Asset('PINK / contrôle et mesure d’air')
tech_bench(a,.933,1.5)
a.box('dark',(0,.970,-.398),(.797,.266,.528))
screen(a,.049,1.037,-.117,.560,.142)
a.cyl('steel',(-.278,.927,-.097),.051,.045,seg=12,axis='z')
a.box('slate',(0,.937,.343),(.471,.201,.607))
a.box('steel',(0,1.060,.343),(.486,.056,.590))
for x in [-.149,0,.149]:
    a.cyl('steel',(x,1.121,.352),.042,.079,seg=10)
    a.cyl('dark',(x,1.176,.352),.026,.041,seg=10)
a.bevel=False
a.pipe('steel',[(.287,.952,-.108),(.348,.868,.024),(.343,.866,.330),(.235,.963,.385)],.024,bend=.05,seg=6)
save(a,'controle-air',(.50,1.25,.875))

a=Asset('PINK / soute de logistique')
for x in [-.417,.417]:
    for z in [-.678,.678]:
        a.box('steel',(x,.589,z),(.066,1.142,.081))
for y in [.152,.609,1.149]:
    a.box('slate',(0,y,0),(.919,.075,1.501))
case_prop(a,0,.192,.220,.737,.682,.335)
case_prop(a,0,.649,.246,.720,.674,.335)
for x in [-.281,.252]:
    a.box('paper',(x,.849,-.283),(.196,.204,.552))
    a.box('slate',(x,.757,.021),(.145,.033,.014))
save(a,'soute-aegis',(.50,1.25,.875))
