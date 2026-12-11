"""PINK / Mobiler de la salle de lecture des archives."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
def hull(k,rings):
    bm=a.bm(k);rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for lo,hi in zip(rings,rings[1:]):
        for i in range(len(lo)):
            j=(i+1)%len(lo);bm.faces.new([lo[i],lo[j],hi[j],hi[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def clip(x,y,w,h,c):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    return [(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
def panel(k,x,y,w,h,c,z1,z2):
    hull(k,[[(xx,yy,z) for xx,yy in clip(x,y,w,h,c)] for z in [z1,z2]])
def plate(k,y,w,d,c,x=0,z=0,t=.05):
    hull(k,[[(xx,Y,zz) for xx,zz in clip(x,z,w,d,c)] for Y in [y-t/2,y+t/2]])
def hose(k,pts,r,n=8):
    rings=[]
    for i,coords in enumerate(pts):
        p=Vector(coords);direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*v)) for s in range(n)])
    hull(k,rings)



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'tan':(.63,.51,.36),'paper':(.87,.86,.78),'slate':(.35,.42,.46),'screen':(.39,.66,.65),'pane':(.52,.75,.80)}
def save(a, name):
 objects=[]
 for (mat,_),bm in a.parts.items():
     bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
     me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
     uv=me.uv_layers.new()
     for poly in me.polygons:
         axis=max(range(3),key=lambda j: abs(poly.normal[j]))
         for li in poly.loop_indices:
             u,v,h=me.vertices[me.loops[li].vertex_index].co
             uv.data[li].uv=((v if axis==0 else u)*.62,(v if axis==2 else h)*.62)
     m=bpy.data.materials.get(mat) or bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
     o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
 root=pathlib.Path(__file__).resolve().parents[2]
 print(json.dumps(export_pwm(objects,root/('dist/assets/m15/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m15_archive_reading.py')))



def new(name):
 global a
 a=Asset(name);a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
 hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
def cabinet(x,z,w,d,h,n=3):
 panel('slate',x,h*.5,w,h,.066,z-d/2,z+d/2)
 plate('steel',h,w+.04,d+.035,.056,x=x,z=z,t=.07)
 for j in range(n):
    v=h*(j+.5)/n
    panel('steel',x,v,w*.86,h/n*.76,.027,z+d/2-.012,z+d/2+.021)
    panel('dark',x,v,w*.29,.039,.010,z+d/2+.019,z+d/2+.043)
    panel('paper',x-w*.29,v,w*.15,.038,.007,z+d/2+.018,z+d/2+.024)
def case(x,y,z,w=.63,d=.42):
 plate('dark',y+.106,w,d,.065,x=x,z=z,t=.211)
 plate('slate',y+.235,w+.020,d+.020,.050,x=x,z=z,t=.054)
 for q in [-1,1]:a.box('steel',(x+q*w*.270,y+.207,z+d*.50),(.066,.079,.045))
 panel('paper',x,y+.136,w*.252,.065,.016,z+d*.47,z+d*.524)
def desk(x,z,w=1.64):
 plate('steel',.856,w,.923,.109,x=x,z=z,t=.096)
 for q in [-1,1]:
    panel('slate',x+q*(w/2-.16),.424,.169,.824,.044,z-.392,z+.389)
    plate('dark',.062,.240,.79,.047,x=x+q*(w/2-.16),z=z,t=.09)
 for q in [-1,1]:a.box('dark',(x+q*w*.31,.784,z-.306),(.043,.144,.082))
def chair(x,z):
 plate('slate',.472,.56,.52,.085,x=x,z=z,t=.087)
 for q in [-1,1]:
    for k in [-1,1]:a.box('steel',(x+q*.206,.225,z+k*.182),(.042,.45,.042))
    a.box('steel',(x+q*.198,.688,z+.205),(.050,.43,.053))
 panel('slate',x,.899,.54,.339,.062,z+.177,z+.263)
def ledger(x,y,z,w=.42,d=.34):
 plate('dark',y+.016,w+.023,d+.026,.028,x=x,z=z,t=.031)
 for q in [-1,1]:
    plate('paper',y+.040,w*.495,d,.018,x=x+q*w*.251,z=z,t=.021)
    for k in range(4):a.box('slate',(x+q*w*.251,y+.051,z-.095+.047*k),(w*.304,.003,.008))
def handLamp(x,z):
 plate('dark',.934,.212,.231,.030,x=x,z=z,t=.056)
 hose('steel',[(x,.966,z),(x,1.116,z),(x,1.369,z-.032),(x+.16,1.461,z+.016)],.023,7)
 panel('dark',x+.232,1.453,.319,.14,.033,z-.026,z+.233)
 plate('paper',1.386,.243,.172,.022,x=x+.235,z=z+.106,t=.012)
def nameplate(x,y,z,w=.68):
 panel('slate',x,y,w,.136,.020,z-.025,z)
 for k in range(4):a.box('paper',(x-w*.28+k*w*.18,y+.012,z+.006),(w*.118,.028,.015))

# The optical reader and its paper reference surface stand side by side.
new('PINK / lecteurs de microfilms et table de dépouillement')
for x in [-.58,.58]:
 plate('tan',.85,1.10,.55,.062,x=x,z=-.195,t=.073)
 for q in [-1,1]:
    panel('slate',x+q*.449,.441,.067,.80,.018,-.444,.024)
    plate('dark',.038,.117,.55,.02,x=x+q*.449,z=-.177,t=.068)
 chair(x,.237)
 # The seat is parked within the existing collision envelope.
x=-.58
plate('dark',.916,.78,.419,.072,x=x,z=-.238,t=.071)
panel('slate',x,1.224,.719,.55,.063,-.445,-.138)
panel('dark',x,1.230,.652,.466,.054,-.138,-.114)
panel('screen',x,1.229,.567,.378,.037,-.114,-.106)
for j in range(7):
    a.box('paper',(x-.016*(j%3),1.344-j*.031,-.102),(.416-.043*(j%3),.007,.007))
plate('steel',.97,.412,.194,.028,x=x,z=-.015,t=.046)
for dx in [-.143,.143]:
 a.cyl('dark',(x+dx,.997,-.023),.070,.047,seg=12)
 a.cyl('steel',(x+dx,1.023,-.023),.022,.010,seg=8)
hose('dark',[(x-.32,.921,-.42),(x-.46,.881,-.45),(x-.49,.812,-.448),(x-.49,.25,-.438),(x-.49,.084,-.441)],.015)
ledger(.56,.887,-.19,.53,.34)
plate('paper',.942,.234,.147,.014,x=.92,z=-.238,t=.018)
a.box('slate',(.77,.945,.028),(.197,.021,.015))
save(a,'archives-lecture')

new('PINK / index de bobines et dossiers')
cabinet(-.59,0,1.08,.82,1.78,8)
for j in range(4):
 y=.171+j*.415
 for side in [-1,1]:a.box('steel',(.57+side*.481,y+.179,.0),(.055,.378,.918))
 plate('steel',y,1.01,.92,.043,x=.57,z=0,t=.05)
 for i in range(4):
    x=.235+i*.22
    plate('tan' if (i+j)%3 else 'slate',y+.122,.19,.68,.018,x=x,z=.029,t=.198)
    panel('paper',x,y+.157,.137,.049,.008,.37,.378)
plate('steel',1.805,1.06,.92,.041,x=.57,z=0,t=.051)
case(.45,1.833,0,.49,.43)
save(a,'archives-index')

# One open rack for boxed paper records; glass and films are kept separately.
new('PINK / réserve de fonds papier')
for yy in [.115,.575,1.035,1.495,1.955]:
 plate('steel',yy,2.266,.88,.054,z=-.021,t=.054)
 for xx in [-1.104,1.104]:
  a.box('dark',(xx,yy,.407),(.089,.070,.050))
for xx in [-1.067,0,1.067]:
 for zz in [-.421,.390]:
  panel('slate',xx,1.020,.088,2.04,.018,zz-.034,zz+.034)
  plate('steel',.029,.164,.156,.023,x=xx,z=zz,t=.053)
  for yy in [.385,.845,1.305,1.765]:
   panel('dark',xx,yy,.026,.067,.006,zz+.034,zz+.041)
for xx in [-.544,.544]:
 for yy in [.575,1.495]:
  a.box('dark',(xx,yy+.205,-.448),(.972,.070,.032),yaw=0)
for i,(y,n,length) in enumerate([(.143,5,.36),(.603,6,.300),(1.063,4,.425),(1.523,5,.34)]):
 for j in range(n):
  x=(j-(n-1)/2)*(length+.035)+(i%2-.5)*.11
  z=.015+(j%3-.75)*.024
  h=.174+(i+j)%3*.047
  w=length
  plate('tan' if (j+i)%3!=0 else 'paper',y+h*.5,w,.664,.026,x=x,z=z,t=h)
  plate('paper' if j%3==0 else 'tan',y+h+.014,w+.023,.682,.021,x=x,z=z,t=.028)
  panel('paper',x,y+h*.63,w*.63,.062,.007,z+.331,z+.340)
  panel('dark',x,y+h*.65,w*.37,.009,.002,z+.340,z+.344)
  panel('slate',x,y+h*.25,w*.21,.025,.008,z+.332,z+.341)
save(a,'archives-fonds-papier')

new('PINK / armoire de stabilisation des négatifs')
panel('slate',-.285,.996,1.723,1.966,.062,-.457,.373)
plate('dark',.051,2.268,.867,.045,x=.0,z=-.026,t=.09)
for x in [-.704,.134]:
 panel('dark',x,1.005,.786,1.746,.038,.373,.404)
 panel('steel',x,1.008,.741,1.686,.041,.404,.431)
 panel('slate',x,1.307,.541,.380,.034,.431,.442)
 panel('paper',x,1.315,.331,.115,.014,.442,.453)
 for j in range(3):panel('dark',x,1.342-j*.030,.191,.009,.003,.453,.459)
 hose('dark',[(x+.272,.82,.432),(x+.272,.86,.484),(x+.272,1.16,.484),(x+.272,1.20,.432)],.025)
 for y in [.349,1.65]:panel('slate',x-.35,y,.077,.148,.019,.423,.473)
panel('dark',.875,.995,.526,1.834,.045,-.422,.397)
panel('screen',.875,1.493,.320,.157,.012,.399,.421)
for x in [.784,.875,.966]:
 panel('steel',x,1.312,.051,.041,.012,.404,.430)
for j in range(11):panel('steel',.875,.365+j*.049,.293,.016,.005,.400,.420)
plate('steel',2.021,2.24,.877,.047,z=-.024,t=.070)
save(a,'archives-negatifs')

# Analytical chemistry: two low benches separate instrument runs from sample preparation.
def chem_bench():
 plate('steel',.783,2.25,.913,.062,z=-.016,t=.087)
 for x in [-1.03,1.03]:
    for z in [-.397,.374]:
        panel('slate',x,.383,.082,.752,.016,z-.043,z+.043)
        plate('dark',.023,.141,.129,.026,x=x,z=z,t=.044)
    panel('slate',x,.293,.074,.112,.014,-.392,.370)
 plate('dark',.188,2.10,.36,.046,z=-.236,t=.052)
def instrument(x,y,z,w,h,d,family='steel'):
 for q in [-1,1]:
    panel('dark',x+q*w*.35,y+.022,.093,.042,.013,z-d*.32,z+d*.33)
 panel(family,x,y+h*.5+.039,w,h,.032,z-d/2,z+d/2)
def bottle(x,y,z,h=.133):
 a.cyl('paper',(x,y+h*.43,z),.035,h*.855,seg=8)
 a.cyl('screen',(x,y+h*.93,z),.028,h*.14,seg=8)
 panel('tan',x,y+h*.44,.054,.047,.005,z+.033,z+.038)

new('PINK / chaîne de spectrométrie')
chem_bench()
for i,(y,h) in enumerate([(.827,.185),(1.043,.152)]):
 instrument(-.482,y,-.105,1.021,h,.581,'paper')
 face=-.105+.581/2
 panel('dark',-.477,y+h*.52+.035,.846,h*.65,.024,face,face+.015)
 panel('screen',-.704,y+h*.53+.035,.251,h*.31,.009,face+.015,face+.022)
 for j in range(5):panel('steel',-.422+j*.074,y+h*.46+.035,.035,.025,.006,face+.015,face+.025)
instrument(.638,.827,-.106,.738,.335,.591,'slate')
panel('dark',.636,1.023,.653,.258,.026,.188,.207)
plate('dark',.848,.636,.225,.037,x=.633,z=.310,t=.032)
for x in [.424,.562,.699,.837]:bottle(x,.866,.292,.106)
panel('steel',.682,1.066,.242,.051,.011,.207,.232)
hose('dark',[(-.717,1.121,-.391),(-.383,1.141,-.453),(.216,1.143,-.456),(.666,1.099,-.412)],.020)
hose('screen',[(-.955,1.048,-.158),(-1.019,.980,-.225),(-1.050,.824,-.329),(-1.052,.759,-.403),(-1.052,.280,-.425)],.012)
save(a,'chimie-spectrometrie')

new('PINK / paillasse de préparation des échantillons')
chem_bench()
# Bent stainless rim, enamel well and faucet, surrounded by a defined work zone.
plate('slate',.837,.707,.548,.064,x=-.610,z=-.058,t=.059)
panel('dark',-.612,.778,.632,.104,.057,-.292,.174)
plate('steel',.879,.682,.519,.063,x=-.612,z=-.055,t=.033)
plate('slate',.898,.510,.334,.059,x=-.612,z=-.055,t=.008)
hose('steel',[(-.893,.863,-.292),(-.893,1.185,-.292),(-.844,1.212,-.277),(-.808,1.207,-.150),(-.810,1.156,-.129)],.026)
plate('dark',.847,.410,.370,.033,x=.143,z=.061,t=.038)
plate('paper',.873,.391,.349,.028,x=.143,z=.061,t=.024)
for x in [.000,.095,.193,.289]:
 for z in [-.038,.075]:bottle(x,.886,z,.122)
instrument(.690,.828,-.137,.618,.181,.421,'paper')
panel('dark',.692,.975,.484,.107,.013,.072,.089)
panel('screen',.677,.979,.312,.045,.009,.089,.097)
plate('steel',1.064,.450,.324,.039,x=.690,z=-.138,t=.031)
plate('tan',1.103,.293,.224,.016,x=.683,z=-.119,t=.045)
hose('slate',[(-.618,.751,-.182),(-.618,.565,-.182),(-.619,.458,-.277),(-.623,.458,-.424),(-.623,.555,-.457),(-.623,.109,-.453)],.028)
hose('dark',[(.937,.923,-.350),(1.023,.890,-.412),(1.042,.725,-.430),(1.041,.217,-.436)],.015)
save(a,'chimie-echantillons')

# Optical inspection rather than a copy of the chemistry benches.
# The microscopy display shows fictional outlines, not experimental data.
def optical_contour(x,y,z,rx,ry,r,mat='screen',phase=0):
 pts=[(x+rx*math.cos(j*math.tau/12)*(1+.12*math.sin(3*j*math.tau/12+phase)),y+ry*math.sin(j*math.tau/12),z) for j in range(13)]
 hose(mat,pts,r,5)
new('PINK / observation et microscopie')
chem_bench()
for q in [-1,1]:
 for z in [-.31,.284]:
    plate('dark',.844,.164,.123,.022,x=-.57+q*.272,z=z,t=.031)
plate('slate',.876,.726,.656,.077,x=-.57,z=-.041,t=.059)
panel('paper',-.804,1.022,.222,.237,.051,-.339,.124)
panel('paper',-.603,1.169,.482,.129,.045,-.331,.096)
panel('dark',-.571,1.076,.371,.078,.024,-.122,.205)
a.cyl('steel',(-.545,1.128,.074),.139,.044,seg=12)
for x,z,h in [(-.646,.04,.055),(-.535,.136,.072),(-.464,.013,.046)]:
 a.cyl('dark',(x,1.117+h*.5,z),.038,h,seg=8)
 a.cyl('steel',(x,1.116,z),.049,.021,seg=8)
plate('steel',.980,.431,.384,.035,x=-.537,z=.065,t=.050)
plate('paper',1.010,.163,.088,.015,x=-.523,z=.066,t=.012)
a.cyl('screen',(-.522,1.018,.069),.031,.008,seg=10)
for x in [-.689,-.495]:
 hose('dark',[(x,1.175,.083),(x,1.209,.155),(x,1.209,.235)],.037,8)
panel('steel',-.903,.991,.094,.084,.013,.143,.177)

plate('dark',.857,.370,.254,.050,x=.594,z=-.227,t=.044)
panel('steel',.590,.950,.096,.213,.015,-.320,-.252)
panel('slate',.614,1.089,.754,.316,.040,-.274,-.188)
panel('dark',.614,1.098,.721,.279,.025,-.190,-.176)
panel('screen',.345,1.099,.091,.206,.010,-.177,-.168)
for x,y,rx,ry,phase in [(.499,1.134,.064,.043,.6),(.652,1.045,.055,.036,2),(.805,1.143,.078,.042,1.5)]:
 optical_contour(x,y,-.169,rx,ry,.004,'screen',phase)
 optical_contour(x+.004,y-.002,-.167,rx*.36,ry*.36,.003,'tan',phase)
plate('dark',.853,.435,.149,.032,x=.552,z=.118,t=.031)
for i in range(4):
 for j in range(8):a.box('slate',(.398+j*.043,.873,.067+i*.029),(.034,.009,.023))
hose('screen',[(-.354,.923,-.288),(-.269,.858,-.380),(.187,.826,-.431),(.497,.849,-.336),(.589,.876,-.292)],.019)
save(a,'biologie-microscopie')

new('PINK / station de documentation des lames')
chem_bench()
instrument(-.52,.829,-.126,.855,.315,.568,'paper')
panel('dark',-.52,1.036,.746,.211,.024,.157,.181)
panel('slate',-.527,1.065,.599,.130,.018,.180,.200)
panel('screen',-.531,1.066,.408,.051,.009,.200,.204)
# Half-withdrawn slide tray, still within its own tabletop footprint.
plate('steel',.913,.511,.312,.026,x=-.531,z=.245,t=.034)
for x in [-.706,-.587,-.469,-.350]:
 plate('dark',.934,.077,.219,.009,x=x,z=.241,t=.013)
 plate('paper',.946,.069,.178,.009,x=x,z=.245,t=.014)
 a.cyl('screen',(x,.955,.223),.023,.008,seg=8)
for x in [.235,.62]:
 case(x,.827,-.175,.326,.398)
ledger(.594,.828,.216,.523,.317)
hose('dark',[(-.873,.935,-.395),(-.932,.857,-.432),(-.950,.722,-.441),(-.957,.238,-.442)],.016)
save(a,'biologie-documentation')

# Fictional clean enclosure, with no modeled operating procedure.
new('PINK / préparation protégée')
plate('steel',.715,2.24,.947,.057,z=-.011,t=.079)
for x in [-1.019,1.019]:
 for z in [-.379,.383]:
    panel('slate',x,.339,.071,.66,.017,z-.037,z+.037)
    plate('dark',.023,.140,.127,.020,x=x,z=z,t=.044)
plate('dark',.226,2.13,.37,.043,z=-.257,t=.063)
# The enclosure is split into bottom, overhead housing and recessed glazing.
panel('paper',-.181,.797,1.618,.081,.016,-.444,.394)
panel('steel',-.181,.997,1.58,.409,.028,-.423,-.365)
for x in [-.986,.627]:
 panel('paper',x,.997,.067,.417,.019,-.419,.383)
panel('paper',-.181,1.191,1.693,.110,.036,-.461,.395)
panel('dark',-.186,1.189,1.434,.067,.019,.399,.421)
panel('screen',.419,1.190,.147,.037,.008,.421,.430)
for j in range(13):
 panel('slate',-.797+j*.085,1.184,.049,.015,.003,.421,.428)
plate('paper',1.125,1.277,.574,.027,x=-.184,z=-.094,t=.017)
panel('pane',-.181,1.043,1.493,.142,.017,.319,.326)
for x in [-.905,.540]:
 panel('steel',x,1.039,.037,.160,.010,.312,.345)
panel('dark',-.184,.965,1.514,.031,.011,.315,.342)
for j in range(13):panel('dark',-.694+j*.080,.849,.049,.019,.005,-.366,-.353)
plate('steel',.865,.468,.282,.052,x=-.276,z=.008,t=.028)
plate('paper',.885,.183,.091,.010,x=-.373,z=.01,t=.014)
plate('paper',.885,.127,.141,.010,x=-.182,z=.024,t=.014)
for x in [-.333,-.264]:
 a.cyl('slate',(x,.898,-.048),.026,.018,seg=10)
case(.87,.757,.064,.392,.348)
hose('dark',[(.668,1.171,-.426),(.702,1.150,-.459),(.735,.819,-.454),(.736,.51,-.444),(.726,.252,-.429)],.018)
save(a,'sterile-enceinte')

new('PINK / préparation et matériel fermé')
chem_bench()
for i,y in enumerate([.267,.45,.632]):
 panel('slate',-.70,y,.624,.154,.027,-.43,.275)
 panel('steel',-.70,y,.561,.112,.019,.274,.296)
 panel('dark',-.70,y+.014,.206,.029,.008,.297,.313)
panel('steel',-.696,.456,.06,.538,.013,-.421,-.368)
for x,w in [(-.674,.53),(-.052,.468)]:
 case(x,.829,-.134,w,.477)
plate('steel',.851,.721,.405,.032,x=.647,z=.03,t=.027)
plate('pane',.928,.683,.371,.038,x=.646,z=.025,t=.112)
for z in [-.088,.024,.133]:
 plate('paper',.887,.392,.077,.009,x=.644,z=z,t=.028)
panel('paper',.649,.943,.259,.062,.010,.212,.226)
for x in [.531,.751]:
 panel('dark',x,.932,.051,.041,.009,.214,.239)
save(a,'sterile-rangement')

# A seated review console; the reader sees a local fictional feed, not a CCTV menu.
new('PINK / console de suivi de l’observation')
for x in [-.58,.58]:
 plate('dark',.83,1.10,.55,.067,x=x,z=-.195,t=.073)
 for q in [-1,1]:
    panel('slate',x+q*.449,.441,.067,.80,.018,-.444,.024)
    plate('dark',.038,.117,.55,.020,x=x+q*.449,z=-.177,t=.068)
 chair(x,.237)
 plate('steel',.905,.270,.148,.037,x=x,z=-.261,t=.025)
 panel('steel',x,1.009,.070,.219,.015,-.310,-.255)
 panel('slate',x,1.095,.751,.288,.038,-.244,-.180)
 panel('dark',x,1.104,.707,.254,.026,-.180,-.161)
 for row in range(5):
    panel('screen',x-.237,1.181-row*.036,.139,.009,.003,-.162,-.153)
 samples=[(x-.08+j*.04,1.075+(.01,.015,.055,.022,.010,.038,.027,.073,.064,.034)[j],-.150) for j in range(10)]
 hose('screen',samples,.004,5)
 plate('dark',.885,.404,.125,.023,x=x,z=-.004,t=.029)
 for j in range(8):
    for k in range(2):a.box('slate',(x-.15+j*.041,.904,-.037+k*.049),(.029,.008,.024))
 hose('screen',[(x,1.049,-.292),(x-.053,.916,-.445),(x-.073,.793,-.443),(x-.078,.224,-.434)],.015)
save(a,'observation-consoles')

new('PINK / enregistreurs et consultation')
chem_bench()
for n in range(2):
 x=-.641+.720*n
 instrument(x,.829,-.125,.657,.210,.541,'slate')
 panel('steel',x,.977,.601,.157,.023,.146,.175)
 panel('screen',x-.157,.991,.216,.036,.009,.176,.185)
 for j in range(5):panel('dark',x+.016+j*.040,.972,.019,.017,.004,.176,.188)
 panel('dark',x,1.082,.555,.025,.009,-.331,.069)
 for j in range(6):a.box('slate',(x-.173+.068*j,1.088,-.192),(.027,.016,.281))
case(.801,.829,-.203,.401,.351)
ledger(.627,.832,.255,.461,.300)
for x in [-.848,-.126]:
 hose('dark',[(x,.942,-.386),(x,.882,-.436),(x+.017,.764,-.434),(x+.031,.221,-.428)],.021)
save(a,'observation-enregistreurs')

new('PINK / Registres reliés')
for x in [-1.104,1.104]:
 panel('slate',x,1.002,.097,1.995,.019,-.446,.419)
 plate('steel',.035,.162,.91,.036,x=x,z=-.014,t=.052)
panel('dark',0,1.00,2.139,1.976,.021,-.492,-.439)
for y in [.116,.558,1.,1.442,1.907]:
 plate('steel',y,2.19,.877,.047,z=-.013,t=.051)
for j,y in enumerate([.143,.585,1.027,1.469]):
 for i in range(10):
  if i==(j*3+1)%10:continue
  x=-.99+i*.211
  h=.299+(i+j)%3*.029
  front=.376-(i%3)*.035
  mat=['tan','slate','paper'][(i+j*2)%3]
  panel(mat,x,y+h/2,.132+(i%3)*.012,h,.016,-.382,front)
  panel('paper',x,y+h*.68,.095,.044,.008,front,front+.009)
  panel('dark',x,y+h*.32,.067,.019,.006,front,front+.009)
save(a,'registres-rayons')

new('PINK / dépouillement des registres')
chem_bench()
ledger(-.37,.827,.029,.776,.518)
ledger(.485,.827,-.112,.483,.357)
plate('tan',.857,.296,.343,.023,x=-.878,z=-.077,t=.044)
for j in range(3):
 plate('paper',.883+j*.009,.281-j*.014,.335-j*.013,.012,x=-.868+j*.008,z=-.071,t=.009)
for x in [.715,.959]:
 panel('dark',x,1.046,.164,.391,.019,-.414,-.115)
 panel('paper',x,1.110,.114,.046,.006,-.113,-.103)
case(.011,.827,-.306,.344,.273)
plate('dark',.86,.154,.167,.029,x=.865,z=.255,t=.050)
hose('steel',[(.865,.885,.248),(.865,1.153,.209),(.789,1.312,.051),(.706,1.350,-.013)],.024,7)
panel('slate',.660,1.349,.208,.089,.025,-.091,.056)
plate('paper',1.300,.155,.106,.017,x=.657,z=-.018,t=.012)
save(a,'registres-depouillement')

new('PINK / numérisation des transferts')
chem_bench()
plate('dark',.856,1.179,.726,.061,x=-.508,z=-.026,t=.054)
plate('slate',.883,1.021,.651,.036,x=-.508,z=.001,t=.032)
ledger(-.510,.903,.018,.732,.493)
for x in [-.962,-.044]:
 panel('steel',x,1.104,.100,.474,.021,-.375,-.273)
panel('slate',-.505,1.354,1.029,.107,.022,-.368,.078)
plate('paper',1.291,.917,.267,.026,x=-.509,z=-.051,t=.018)
panel('dark',-.490,1.359,.862,.048,.009,.079,.095)
panel('screen',-.107,1.360,.083,.025,.006,.094,.102)
plate('dark',.859,.372,.272,.028,x=.613,z=-.201,t=.046)
panel('steel',.613,1.022,.094,.294,.014,-.266,-.224)
panel('slate',.613,1.182,.720,.313,.031,-.216,-.148)
panel('dark',.613,1.182,.655,.274,.021,-.148,-.135)
for j in range(6):panel('screen' if j%2==0 else 'paper',.574,1.243-j*.025,.396-j*.018,.007,.002,-.135,-.128)
plate('dark',.854,.432,.141,.032,x=.583,z=.124,t=.029)
hose('dark',[(-.045,1.309,-.348),(.165,1.163,-.405),(.366,.888,-.438),(.606,.887,-.282)],.018)
save(a,'transferts-numerisation')

new('PINK / expédition des fonds')
# Two compact shipping tiers on rubber casters, parked entirely within the old bay.
for q in [-1,1]:
 for z in [-.332,.332]:
    panel('steel',q*.956,.594,.083,.984,.019,z-.037,z+.037)
    a.cyl('dark',(q*.956,.102,z),.098,.070,seg=10,axis='z')
    a.cyl('steel',(q*.956,.102,z+.04),.038,.017,seg=8,axis='z')
for y in [.273,.879]:
 plate('slate',y,2.08,.842,.070,t=.071)
 for z in [-.392,.392]:
    panel('steel',0,y+.045,1.989,.066,.016,z-.021,z+.021)
for x,y,w,d in [(-.642,.309,.574,.579),(.00,.309,.563,.611),(-.593,.915,.662,.582),(.294,.915,.538,.461)]:
 case(x,y,0,w,d)
 for q in [-1,1]:plate('steel',y+.261,.038,d+.023,.009,x=x+q*w*.244,t=.019)
hose('steel',[(1.005,.775,-.302),(1.095,.99,-.302),(1.125,1.094,-.238),(1.125,1.094,.235),(1.094,.991,.306),(1.005,.775,.306)],.037,7)
save(a,'transferts-expedition')

# Server pairs: each cabinet is a distinct 0.6 m frame rather than a single slab.
def rack_shell(x):
 for q in [-1,1]:
    panel('slate',x+q*.272,1.016,.052,2.025,.018,-.538,.513)
    panel('steel',x+q*.235,1.024,.048,1.909,.010,.435,.514)
    for z in [-.391,.395]:
        plate('dark',.023,.102,.136,.021,x=x+q*.247,z=z,t=.044)
 plate('steel',2.042,.588,1.095,.032,x=x,z=-.015,t=.065)
 plate('dark',.097,.558,1.057,.029,x=x,z=-.018,t=.091)
 panel('dark',x,1.050,.506,1.933,.012,-.532,-.479)
 plate('steel',2.078,.227,.268,.025,x=x,z=-.150,t=.035)
def module(x,y,h,mode=0):
 panel('dark',x,y,.427,h,.012,-.460,.465)
 panel('steel' if mode==1 else 'slate',x,y,.409,h*.89,.012,.465,.488)
 for q in [-1,1]:
    a.box('dark',(x+q*.182,y,.497),(.028,h*.62,.020))
 if mode==1:
    for j in range(3):panel('dark',x-.094+j*.088,y,.058,h*.43,.003,.489,.500)
 else:
    panel('screen',x-.093,y+.006,.122,.019,.005,.489,.496)
    for j in range(3):panel('dark',x+.028+j*.061,y,.034,h*.28,.004,.490,.502)
new('PINK / deux armoires de calcul')
for k,x in enumerate([-.308,.308]):
 rack_shell(x)
 for j in range(8):
    module(x,.233+j*.202,.163,j%3!=k)
 module(x,1.928,.157,0)
 for y in [.343,1.663]:
    hose('dark',[(x+.137,y,.496),(x+.166,y+.032,.534),(x+.184,y+.089,.533)],.013,5)
save(a,'donnees-calcul')

new('PINK / distribution optique')
for k,x in enumerate([-.308,.308]):
 rack_shell(x)
 for j in range(4):module(x,.238+j*.178,.144,1)
 for j in range(3):module(x,1.237+j*.231,.187,1)
 plate('steel',1.004,.475,.393,.013,x=x,z=.279,t=.051)
 for j in range(5):
    a0=x-.140+j*.063
    mat='screen' if (j+k)%3 else 'tan'
    hose(mat,[(a0,1.421,.494),(a0-.034,1.312,.570),(a0-.064,1.167,.552),(a0+.009,.772,.498)],.013,5)
    panel('paper',a0,1.425,.023,.027,.005,.496,.516)
 for y in [.936,1.040]:
    panel('slate',x,y,.423,.037,.005,.452,.481)
save(a,'donnees-optique')

# Distinguish cold storage from ordinary servers: magazine slots, cartridges and a handler rail.
new('PINK / réserve magnétique')
for x in [-.301,.301]:
 rack_shell(x)
 for y in [.365,.719,1.073,1.427,1.781]:
    panel('slate',x,y-.109,.473,.058,.012,-.477,.474)
    panel('dark',x,y+.018,.464,.206,.014,-.303,-.109)
    for k in range(6):
        if (k==4 and y==1.073):continue
        xx=x-.168+k*.067
        a.box('tan' if (k+x)%2<.8 else 'steel',(xx,y+.019,.120),(.051,.175,.458))
        a.box('paper',(xx,y+.055,.353),(.035,.035,.012))
        a.box('dark',(xx,y+.020,.360),(.019,.034,.010))
 for z in [.418]:
    panel('steel',x,1.920,.467,.078,.015,z,z+.034)
    panel('screen',x-.131,1.929,.120,.027,.008,z+.034,z+.043)
plate('dark',1.034,.095,.134,.016,x=0,z=.478,t=1.793)
for xx in [-.003,.061]:
 panel('steel',xx,1.041,.019,1.684,.006,.500,.524)
panel('steel',.051,1.716,.226,.183,.017,.504,.560)
a.box('tan',(.137,1.714,.555),(.099,.045,.080))
save(a,'donnees-cartouches')

new('PINK / console de supervision')
plate('steel',.825,1.181,.626,.063,z=-.242,t=.068)
for q in [-1,1]:
 panel('slate',q*.495,.419,.072,.804,.016,-.488,.049)
 plate('dark',.031,.137,.552,.028,x=q*.495,z=-.223,t=.06)
 panel('dark',q*.49,.613,.061,.092,.012,-.48,-.011)
chair(0,.24)
plate('dark',.899,.40,.119,.024,z=-.099,t=.031)
for i in range(8):
 for j in range(2):a.box('slate',(-.149+i*.043,.918,-.13+j*.049),(.030,.008,.024))
for q in [-1,1]:
 x=q*.259
 plate('slate',.877,.259,.162,.024,x=x,z=-.437,t=.037)
 panel('steel',x,1.02,.067,.265,.012,-.445,-.391)
 panel('slate',x,1.185,.459,.279,.026,-.392,-.327)
 panel('dark',x,1.186,.415,.239,.018,-.328,-.314)
 for r in range(4):panel('screen',x-.099,1.246-.036*r,.123,.009,.003,-.313,-.303)
 trace=[(x+.016+j*.022,1.144+(.010,.018,.014,.048,.045,.079,.062,.088)[j],-.303) for j in range(8)]
 hose('screen',trace,.004,5)
 hose('dark',[(x,1.116,-.411),(x-.055,.892,-.48),(x-.051,.763,-.462),(x-.05,.222,-.462)],.014)
save(a,'donnees-supervision')

new('PINK / automate et télémétrie')
rack_shell(0)
for y in [.257,.476,.708,.94]:module(0,y,.178,1)
panel('slate',0,1.493,.442,.752,.033,-.453,.484)
panel('dark',0,1.578,.335,.318,.023,.486,.512)
for j in range(6):
 for i in range(2):panel('screen' if (j+i)%3 else 'tan',-.077+.155*i,1.669-j*.037,.095-j*.006,.011,.003,.512,.521)
for x in [-.097,0,.097]:
 panel('steel',x,1.319,.043,.043,.012,.487,.518)
hose('dark',[(.190,.710,.488),(.204,.876,.551),(.171,1.038,.570),(.187,1.196,.505)],.018,6)
save(a,'donnees-telemetrie')

# Two fictional service rooms with distinct equipment and recognizable silhouettes.
new('PINK / contrôle thermique')
plate('slate',.125,2.25,.950,.068,t=.140)
for x in [-.94,.94]:
 plate('dark',.038,.171,.845,.026,x=x,t=.073)
for x,y,w,h in [(-.542,.630,1.055,.861),(.615,.572,.830,.715)]:
 panel('slate',x,y,w,h,.064,-.402,.419)
 panel('steel',x,y,w*.883,h*.78,.043,.417,.455)
for j in range(7):
 panel('dark',-.543,.392+j*.067,.772,.023,.009,.455,.472)
for q in [-1,1]:
 a.cyl('steel',(.617+q*.196,.697,.452),.125,.048,seg=14,axis='z')
 a.cyl('dark',(.617+q*.196,.697,.479),.097,.018,seg=14,axis='z')
 a.box('screen',(.617+q*.196,.700,.492),(.071,.014,.006))
for x,y in [(-.841,1.071),(-.384,1.071),(.352,.946),(.791,.946)]:
 a.cyl('steel',(x,y,-.149),.143,.085,seg=12)
 a.cyl('dark',(x,y+.05,-.149),.09,.043,seg=10)
hose('steel',[(-.841,1.129,-.149),(-.821,1.180,-.170),(-.636,1.183,-.205),(-.454,1.169,-.212),(-.384,1.126,-.149)],.045,9)
hose('tan',[(.352,1.001,-.149),(.353,1.111,-.199),(.485,1.134,-.238),(.724,1.134,-.245),(.790,1.002,-.149)],.050,9)
save(a,'technique-thermique')

new('PINK / module de filtration latéral')
plate('slate',.084,1.211,.671,.044,t=.116)
for x in [-.29,.29]:
 panel('steel',x,.608,.116,.853,.018,-.285,.285)
 for z in [-.084,.097]:
    a.cyl('steel',(x,.556,z),.087,.736,seg=12)
    a.cyl('dark',(x,.883,z),.104,.097,seg=12)
    a.cyl('steel',(x,.944,z),.076,.051,seg=10)
for x in [-.472,.471]:
 plate('dark',.034,.137,.59,.031,x=x,t=.066)
hose('tan',[(-.482,.957,.046),(-.400,1.104,.046),(-.216,1.146,.046),(.216,1.146,.046),(.40,1.091,.046),(.48,.957,.046)],.044,8)
panel('slate',0,.512,.316,.436,.025,-.278,.293)
panel('screen',0,.607,.171,.062,.010,.292,.302)
save(a,'technique-filtration')

new('PINK / distribution secondaire')
plate('dark',.078,2.245,.931,.054,t=.120)
for x in [-.740,0,.740]:
 panel('slate',x,.692,.715,1.072,.053,-.449,.384)
 panel('steel',x,.705,.637,.950,.043,.382,.43)
 panel('dark',x,.976,.532,.321,.019,.429,.452)
 for q in [-1,1]:
    panel('slate',x+q*.174,.731,.131,.086,.016,.43,.448)
    panel('steel',x+q*.271,.405,.055,.139,.014,.431,.466)
 for j in range(4):panel('screen',x-.150+j*.102,1.042,.040,.027,.005,.451,.466)
 for j in range(5):panel('dark',x,.283+j*.037,.434,.014,.005,.430,.445)
 hose('dark',[(x,1.220,-.230),(x+.065,1.192,-.421),(x+.112,1.077,-.468),(x+.121,.798,-.477)],.019,7)
save(a,'technique-distribution')

new('PINK / vérification des départs')
plate('dark',.095,1.184,.658,.052,t=.121)
panel('slate',0,.601,1.067,.872,.051,-.288,.237)
panel('steel',0,1.087,1.055,.260,.043,-.283,.234)
panel('dark',0,1.106,.958,.205,.023,.232,.264)
panel('screen',-.223,1.122,.336,.075,.011,.264,.277)
for x in [.070,.174,.278,.383]:panel('paper',x,1.116,.038,.041,.009,.263,.277)
for y in [.334,.565,.796]:
 panel('dark',0,y,.884,.164,.021,.236,.253)
 for x in [-.292,-.13,.027,.189,.349]:panel('steel',x,y,.093,.076,.012,.253,.277)
hose('tan',[(-.444,.958,-.207),(-.532,.858,-.267),(-.537,.615,-.305),(-.531,.180,-.314)],.016,6)
save(a,'technique-verification')

new('PINK / contrôle d’isolement')
plate('slate',.082,2.246,.92,.065,t=.111)
for x in [-.737,0,.737]:
 panel('dark',x,.663,.71,1.10,.058,-.448,.399)
 panel('steel',x,.654,.608,.974,.042,.398,.43)
 for y in [.382,.947]:panel('slate',x-.291,y,.073,.118,.015,.427,.466)
 panel('dark',x,.900,.502,.207,.026,.429,.452)
 panel('tan',x-.099,.914,.217,.078,.014,.451,.473)
 for j in range(3):panel('screen',x+.054+j*.060,.901,.027,.022,.005,.451,.478)
 panel('slate',x+.169,.673,.121,.121,.022,.429,.460)
 hose('tan',[(x+.168,.722,.463),(x+.168,.721,.490),(x+.168,.609,.490),(x+.169,.608,.464)],.019,7)
 for y in [.303,.350]:panel('dark',x,y,.427,.018,.006,.430,.445)
for x in [-.83,0,.83]:
 plate('dark',1.224,.242,.356,.049,x=x,z=-.110,t=.043)
save(a,'technique-isolement')

new('PINK / coffre de balisage')
plate('slate',.073,1.182,.677,.044,t=.116)
panel('dark',0,.409,1.115,.606,.059,-.322,.285)
plate('tan',.742,1.180,.645,.064,t=.115)
panel('steel',0,.435,1.011,.471,.034,.283,.316)
for x in [-.411,.411]:
 panel('dark',x,.656,.137,.116,.018,.311,.342)
 panel('tan',x,.655,.070,.077,.010,.343,.351)
panel('paper',0,.565,.280,.092,.012,.314,.327)
for x in [-.32,-.095,.138,.371]:
 plate('slate',.831,.149,.271,.019,x=x,z=-.039,t=.063)
 panel('tan',x,.833,.099,.042,.008,.102,.114)
save(a,'technique-balisage')

new('PINK / établi de maintenance')
chem_bench()
for j,y in enumerate([.273,.453,.633]):
 panel('slate',-.770,y,.531,.159,.024,-.422,.354)
 panel('steel',-.770,y,.461,.096,.014,.352,.375)
 panel('dark',-.770,y+.014,.163,.028,.007,.377,.392)
plate('tan',.851,1.164,.588,.048,x=.376,z=.069,t=.035)
# Bench vise clearly attached to the top, safe static prop.
plate('slate',.874,.335,.329,.037,x=.742,z=.161,t=.064)
panel('steel',.742,1.001,.247,.179,.033,-.028,.255)
panel('dark',.742,1.095,.284,.063,.015,-.051,.071)
panel('dark',.742,1.095,.284,.063,.015,.202,.274)
hose('steel',[(.599,.997,.279),(.747,.997,.279),(.891,.997,.279)],.019)
for x in [.599,.891]:a.cyl('slate',(x,.997,.279),.029,.026,seg=8,axis='x')
case(-.436,.829,-.249,.493,.305)
for j,(x,z) in enumerate([(-.432,.087),(-.147,.203),(.149,-.038)]):
 hose('steel',[(x-.082,.875,z-.02),(x,.877,z),(x+.086,.875,z+.018)],.018,6)
 a.cyl('dark',(x+.068,.878,z+.019),.037,.019,seg=10)
 a.cyl('steel',(x-.08,.876,z-.02),.023,.015,seg=8)
save(a,'technique-etabli')

new('PINK / servante des pièces')
for q in [-1,1]:
 for z in [-.242,.240]:
    panel('steel',q*.529,.489,.071,.805,.015,z-.026,z+.026)
    a.cyl('dark',(q*.528,.085,z),.081,.058,seg=9,axis='z')
for y in [.225,.545,.842]:
 plate('slate',y,1.156,.583,.034,t=.058)
 panel('steel',0,y+.016,1.048,.061,.012,.263,.299)
for x,y in [(-.30,.254),(.275,.254),(-.312,.574),(.301,.574),(-.293,.871)]:
 case(x,y,0,.408,.384)
hose('steel',[(.529,.727,-.234),(.571,.914,-.234),(.593,.966,-.189),(.593,.966,.188),(.571,.914,.234),(.529,.727,.234)],.026,7)
save(a,'technique-servante')

# Stasis annexes: furniture for staff and recovery; the story capsules are not touched.
def clinic_base(z=0):
 plate('dark',.142,.86,1.773,.113,z=z,t=.114)
 for x in [-.325,.325]:
    for q in [-1,1]:
        a.cyl('dark',(x,.084,z+q*.719),.074,.042,seg=10,axis='x')
        panel('steel',x,.207,.093,.241,.016,z+q*.719-.037,z+q*.719+.037)
 plate('steel',.311,.81,.889,.095,z=z,t=.081)
 for q in [-1,1]:
    panel('slate',q*.256,.470,.120,.351,.023,z-.302,z+.311)
def mattress(z,y,w,d):
 plate('slate',y-.075,w+.043,d+.071,.116,z=z,t=.093)
 plate('paper',y,w,d,.104,z=z,t=.115)
def short_rail(x,y,z1,z2):
 hose('steel',[(x,y-.135,z1),(x,y,z1+.088),(x,y,z2-.088),(x,y-.135,z2)],.024,8)

new('PINK / contrôle de surveillance')
plate('steel',.828,1.355,.724,.089,z=-.56,t=.078)
for q in [-1,1]:
 panel('slate',q*.559,.417,.093,.80,.018,-.891,-.247)
 plate('dark',.030,.172,.725,.028,x=q*.559,z=-.57,t=.057)
chair(0,.15)
plate('dark',.882,.318,.142,.030,z=-.679,t=.037)
panel('steel',0,1.011,.089,.256,.017,-.781,-.726)
panel('slate',0,1.115,1.087,.255,.035,-.724,-.622)
panel('dark',0,1.115,1.033,.209,.022,-.623,-.612)
for j in range(4):panel('screen',-.341,1.169-j*.034,.166,.010,.003,-.612,-.604)
for r in [1.078,1.154]:
 points=[(-.143+j*.058,r+[0,.013,.012,.048,.009,.020,.019,.011,.022,.007][j],-.604) for j in range(10)]
 hose('screen',points,.004,5)
plate('dark',.882,.392,.136,.029,z=-.297,t=.031)
for i in range(8):
 for j in range(2):a.box('slate',(-.154+i*.043,.904,-.329+j*.045),(.032,.009,.026))
case(.452,.867,-.441,.318,.329)
hose('dark',[(0,1.08,-.759),(-.227,.897,-.889),(-.522,.794,-.894),(-.534,.184,-.892)],.019)
save(a,'stase-surveillance')

new('PINK / divan d’examen')
clinic_base()
mattress(.285,.717,.804,1.198)
plate('paper',.809,.791,.499,.093,z=-.606,t=.122)
plate('paper',.903,.612,.251,.075,z=-.690,t=.079)
for x in [-.422,.422]:
 short_rail(x,.884,-.225,.551)
panel('slate',0,.596,.825,.204,.062,.882,.991)
panel('screen',.239,.625,.110,.038,.012,.989,1.004)
hose('dark',[(-.283,.630,-.751),(-.399,.552,-.783),(-.449,.331,-.805),(-.449,.131,-.827)],.017)
save(a,'stase-divan')

new('PINK / lit d’assistance')
clinic_base()
mattress(.211,.730,.868,1.440)
plate('paper',.801,.864,.450,.110,z=-.574,t=.130)
plate('paper',.895,.634,.289,.083,z=-.666,t=.082)
for q in [-1,1]:
 for z in [-.139,.473]:short_rail(q*.457,.945,z-.259,z+.264)
panel('slate',0,.823,.916,.327,.072,.939,1.021)
panel('paper',0,.793,.589,.115,.033,1.014,1.033)
panel('slate',0,.901,.885,.321,.069,-.956,-.861)
panel('screen',.247,.904,.130,.061,.013,-.860,-.846)
for d in [-.26,-.144,.058]:
 panel('dark',d,.809,.049,.043,.010,-.857,-.844)
save(a,'stase-lit')

new('PINK / chariot d’assistance')
plate('slate',.145,1.097,.662,.069,z=.014,t=.086)
for x in [-.422,.422]:
 for z in [-.236,.246]:
    a.cyl('dark',(x,.072,z),.066,.052,seg=10,axis='x')
panel('slate',-.12,.546,.803,.740,.057,-.267,.278)
for y in [.356,.545,.734]:
 panel('steel',-.12,y,.718,.146,.029,.274,.312)
 panel('dark',-.12,y+.017,.215,.025,.007,.312,.331)
plate('steel',.971,1.111,.657,.079,z=.025,t=.059)
panel('slate',-.116,1.109,.594,.206,.037,-.274,-.169)
panel('dark',-.116,1.106,.550,.162,.024,-.168,-.157)
panel('screen',-.116,1.109,.485,.100,.014,-.156,-.149)
hose('steel',[(.422,.758,-.258),(.518,.924,-.258),(.553,1.008,-.175),(.553,1.008,.182),(.492,.902,.273),(.420,.758,.273)],.026,7)
plate("tan",1.059,.341,.242,.029,x=.248,z=.145,t=.114)
plate("steel",1.123,.352,.253,.023,x=.248,z=.145,t=.018)
save(a,'stase-chariot')

new('PINK / contrôle d’accès alpin')
plate('slate',.090,1.482,.956,.062,t=.117)
panel('dark',-.427,.460,.505,.673,.045,-.416,.397)
for y in [.310,.513,.690]:
 panel('steel',-.427,y,.427,.133,.026,.398,.424)
 panel('dark',-.427,y+.016,.177,.024,.006,.424,.442)
plate('steel',.847,1.514,.996,.082,t=.086)
panel('slate',.333,1.020,.634,.276,.041,-.367,.162)
panel('dark',.333,1.040,.551,.181,.025,.160,.183)
panel('screen',.299,1.061,.366,.069,.011,.182,.194)
for x in [.167,.298,.429]:panel('paper',x,.995,.053,.025,.006,.182,.194)
ledger(-.438,.892,.103,.461,.339)
for x in [-.12,.166,.460]:
 plate('dark',.912,.186,.121,.023,x=x,z=.321,t=.038)
plate('steel',.511,.576,.54,.050,x=.336,z=-.061,t=.044)
for x in [.08,.575]:panel('steel',x,.466,.060,.665,.017,-.418,-.346)
hose('dark',[(.583,1.082,-.293),(.644,.944,-.368),(.648,.818,-.432),(.65,.231,-.448)],.018,6)
save(a,'abri-controle-acces')

new('PINK / poste de garde et radio')
plate('slate',.06,1.457,.921,.061,t=.101)
for x in [-.573,.573]:
 panel('slate',x,.439,.157,.764,.039,-.432,.421)
plate('steel',.852,1.503,.965,.067,t=.086)
case(-.412,.897,-.103,.507,.488)
instrument(.323,.899,-.139,.548,.224,.524,'slate')
panel('dark',.323,1.056,.467,.155,.018,.128,.145)
panel('screen',.263,1.076,.234,.049,.008,.145,.154)
a.cyl('steel',(.495,1.047,.159),.046,.028,seg=10,axis='z')
for j in range(5):panel('dark',.162+j*.040,1.010,.021,.023,.004,.145,.158)
hose('dark',[(.522,1.05,-.399),(.631,.889,-.446),(.655,.774,-.457),(.657,.159,-.459)],.018,6)
hose('steel',[(.351,.929,.189),(.428,.934,.248),(.519,.928,.335)],.030,7)
plate('dark',.920,.536,.358,.040,x=-.421,z=.211,t=.035)
plate('paper',.946,.474,.306,.025,x=-.421,z=.211,t=.015)
for j in range(5):a.box('slate',(-.431,.958,.107+j*.047),(.348-j%2*.032,.005,.009))
save(a,'abri-garde-radio')

# Alpine rescue, communications, reception, and equipment storage. Each asset
# stays inside its pre-existing 1.6 x 1.1 m furniture footprint (local +Z entry).
def shelter_table(drawers=False):
    for x in [-.63,.63]:
        plate('dark',.056,.144,.938,.050,x=x,t=.097)
        panel('slate',x,.414,.113,.717,.036,-.438,.427)
    plate('steel',.793,1.492,1.011,.086,t=.074)
    panel('slate',0,.400,1.271,.588,.043,-.469,-.382)
    if drawers:
        panel('slate',-.323,.472,.558,.531,.036,-.387,.313)
        for y in [.334,.532,.679]:
            panel('steel',-.323,y,.491,.127,.020,.310,.344)
            panel('dark',-.323,y+.008,.177,.020,.007,.342,.367)

new('PINK / desserte de premiers secours')
shelter_table(True)
case(-.405,.840,-.137,.556,.492)
panel('paper',-.406,.966,.208,.136,.024,.116,.133)
a.box('slate',(-.407,.966,.134),(.031,.088,.010))
a.box('slate',(-.407,.966,.135),(.085,.028,.012))
for j in range(3):
 plate('paper',.868+j*.071,.48-j*.015,.477,.057,x=.393,z=-.101,t=.068)
for x in [.250,.535]:
 panel('dark',x,.935,.032,.24,.010,.142,.162)
a.cyl('steel',(.454,.363,-.111),.108,.589,seg=12)
a.cyl('dark',(.454,.678,-.111),.055,.080,seg=10)
hose('dark',[(.46,.714,-.111),(.541,.702,-.097),(.584,.556,.011),(.615,.543,.164)],.013,6)
save(a,'abri-premiers-secours')

new('PINK / transmissions et suivi des équipes')
shelter_table(True)
instrument(-.342,.839,-.233,.638,.248,.466,'slate')
panel('dark',-.341,1.009,.524,.116,.014,.025,.060)
panel('screen',-.439,1.022,.244,.065,.016,.059,.071)
a.cyl('steel',(-.144,1.010,.084),.051,.045,seg=12,axis='z')
for x in [-.62,-.54,-.453,-.365,-.286]:panel('paper',x,.963,.036,.022,.005,.060,.074)
ledger(.365,.839,.154,.490,.365)
hose('dark',[(-.210,.976,-.474),(-.029,.882,-.494),(.398,.804,-.499),(.579,.567,-.480),(.560,.127,-.437)],.014,6)
hose('dark',[(-.171,.988,.091),(-.022,.875,.131),(.024,.863,.374),(-.181,.866,.449),(-.274,.877,.376)],.011,6)
panel('dark',-.336,.896,.204,.074,.023,.278,.373)
save(a,'abri-transmissions')

new('PINK / accueil de l’évacuation')
shelter_table(True)
ledger(-.275,.834,.137,.61,.399)
case(.409,.835,-.151,.486,.439)
panel('slate',-.365,1.013,.661,.297,.041,-.417,-.372)
panel('paper',-.365,1.020,.594,.229,.025,-.372,-.364)
for j in range(7):
 panel('slate',-.381+(j%2)*.082,1.092-j*.022,.361-(j%2)*.167,.006,.002,-.363,-.361)
for x in [-.636,-.094]:panel('steel',x,1.044,.026,.172,.008,-.361,-.349)
for x in [.18,.51]:
 plate('dark',.851,.147,.092,.019,x=x,z=.335,t=.059)
save(a,'abri-accueil-evac')

new('PINK / réserve de départ')
for x in [-.707,.707]:
 for z in [-.410,.410]:
    panel('steel',x,.601,.073,1.148,.019,z-.037,z+.037)
    plate('dark',.061,.132,.131,.020,x=x,z=z,t=.119)
for y in [.164,.584,1.179]:
 plate('slate',y,1.468,.923,.057,t=.074)
 panel('steel',0,y,1.451,.080,.019,.443,.470)
case(-.389,.206,.039,.521,.670);case(.353,.206,-.024,.568,.516)
for side in [-1,1]:
 for j in range(3):
    plate('tan' if side>0 else 'paper',.659+j*.105,.517-j*.008,.532,.067,x=side*.361,z=-.020,t=.098)
 for dx in [-.127,.127]:
    panel('slate',side*.361+dx,.765,.029,.317,.011,.245,.268)
save(a,'abri-reserve-evac')
