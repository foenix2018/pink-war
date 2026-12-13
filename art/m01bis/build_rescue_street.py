"""Quartier des secours, décor Blender autonome, dimensions en mètres."""
import bpy, math, sys, random
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
random.seed(107)
def mat(name,c,r=.88,m=0,e=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 return a
cement=mat('Béton gris · façade',(.19,.20,.205));concrete=mat('Béton humide · sol',(.072,.078,.084),.59);asphalt=mat('Asphalte humide',(.034,.042,.049),.38)
wet=mat('Nappes urbaines',(.052,.062,.073),.19,.15);brick=mat('Brique sombre',(.183,.114,.081));dark=mat('Acier thermolaqué',(.056,.067,.077),.59,.48)
steel=mat('Acier brossé',(.245,.263,.273),.45,.64);wine=mat('Acier peint AEGIS',(.239,.062,.077),.74,.22)
tan=mat('Bois et papier',(.30,.224,.141),.87);paper=mat('Papier jauni',(.55,.41,.26),.8)
glass=mat('Vitrage fumé',(.032,.070,.087),.21,.17);amber=mat('Diffuseur ambre',(.92,.44,.126),.48,.06,2.7);rose=mat('Tube de signalisation rose',(.63,.026,.148),.53,0,2.6)
moss=[mat('Lierre '+str(i),c) for i,c in enumerate([(.095,.132,.061),(.14,.17,.077),(.062,.103,.057)])]
greens=mat('Vigne sèche',(.095,.075,.039),.93)
tiles=mat('Carrelage technique · station',(.33,.31,.29),.80)
plaster=mat('Enduit plafond · sec',(.19,.178,.161),.97)
def v(x,y,z):return (x,-z,y)
def obj(name,verts,faces,m):
 g=bpy.data.meshes.new(name);g.from_pydata(verts,[],faces);g.update()
 o=bpy.data.objects.new(name,g);S.collection.objects.link(o);g.materials.append(m);return o
def box(name,x,y,z,w,h,d,m,b=0):
 pts=[v(x+u*w*.5,y+q*h*.5,z+t*d*.5) for q in (-1,1) for u,t in ((-1,-1),(1,-1),(1,1),(-1,1))]
 o=obj(name,pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
 if b:
  be=o.modifiers.new('Chanfrein réel','BEVEL');be.width=b;be.segments=1
 return o
def bar(name,a,b,r,m,n=8):
 a,b=Vector(v(*a)),Vector(v(*b));d=b-a
 q=d.to_track_quat('Z','Y')
 vs=[tuple(a+q@Vector((r*math.cos(j*2*math.pi/n),r*math.sin(j*2*math.pi/n),z))) for z in (0,d.length) for j in range(n)]
 return obj(name,vs,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m)
def text(name,message,x,y,z,size,m,fac=1):
 t=bpy.data.curves.new(name,'FONT');t.body=message;t.size=size;t.extrude=.003;t.align_x='CENTER';t.materials.append(m)
 o=bpy.data.objects.new(name,t);S.collection.objects.link(o);o.location=v(x,y,z);o.rotation_euler=(math.pi/2,0,0 if fac==1 else math.pi)
 return o
rubber=mat('Caoutchouc des pneus',(.031,.035,.038),.95)
road=mat('Asphalte humide · quartier',(.036,.044,.052),.41)
wall=mat('Brique sombre · quartier Vesper',(.17,.14,.12),.9)
st=mat('Acier thermolaqué · façade industrielle',(.08,.095,.102),.78,.45)
light=mat('Fenêtre · verre bleu acier',(.09,.15,.20),.31,.17,.1)
rose=mat('Liseré enseigne · magenta',(.46,.052,.154),.59,0,.91)
gold=mat('Verre de lanterne ambre',(.83,.43,.134),.45,0,2.4)
pale=mat('Ivoire vieilli · signal secours',(.49,.43,.34),.83,.07)
suit=mat('Acier peint AEGIS · flanc secours',(.30,.072,.088),.75,.22)
box('Chaussée · asphalte continu',40.0,-.17,-41.8,53.8,.34,18.64,road)
for x in range(16,66,8):
 for z in (-48.0,-35.58):
  box('Trottoir · dalle ciment',x,.029,z,7.92,.057,2.55,concrete)
 for z in (-46.66,-36.90):
  box('Trottoir · bordure de granit',x,.036,z,7.94,.075,.19,cement,.014)
 for z in (-42.65,-40.85):
  box('Chaussée · trait usé',x,.009,z,2.15,.008,.075,pale)
# Hauteurs et matériaux d'îlot différenciés : le nu du mur recule derrière
# les vitrages ; les joues et les appuis donnent une embrasure visible.
coal=mat('Brique sombre · quartier anthracite',(.104,.109,.114),.90)
drab=mat('Béton gris · quartier érodé',(.16,.17,.176),.92)
glaze=mat('Vitrine · vitrage plombé',(.115,.155,.16),.54,.20,.06)
shopglass=mat('Vitrine · verre sale translucide',(.21,.26,.27),.47,.05,.05)
shopglass.surface_render_method='BLENDED'
shopglass.diffuse_color=(.21,.26,.27,.25)
shopglass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.25
counter=mat('Bois · meuble gorgé d’eau',(.168,.117,.086),.95)
dust=mat('Vitrine · reflet ambre en retrait',(.29,.187,.10),.69,0,.24)

def shop(n,x,z,w,h,side):
 f=z+side*1.63
 mode=2 if side<0 and 30<x<33 else (int(x)+(2 if side<0 else 0))%3
 skin=(wall,coal,drab)[mode]
 box(n+' · fond du rez-de-chaussée',x,1.52,z-side*.39,w,3.04,1.94,skin,.025)
 # Rear shell behind genuine upper window recesses (no wall behind the glass until 49 cm).
 box(n+' · maçonnerie de fond',x,(h+3.03)*.5,z-side*.33,w,h-3.03,2.77,skin,.03)
 box(n+' · façades en retour sur pignons',x-w*.5+.09,(h+3.03)*.5,f-side*.37,.20,h-3.03,.82,skin,.022)
 box(n+' · façades en retour sur pignons',x+w*.5-.09,(h+3.03)*.5,f-side*.37,.20,h-3.03,.82,skin,.022)
 cornice=drab if mode==1 else cement
 box(n+' · assise de corniche sur chaînage',x,h-.16,f-side*.14,w+.08,.31,.63,cornice,.034)
 box(n+' · rive de zinc à double pli',x,h+.025,f-side*.18,w+.16,.058,.72,st,.011)
 box(n+' · couvertine de parapet',x,h+.16,z,w+.14,.12,3.04,cornice,.028)
 for sx in (-1,1):
  u=x+sx*(w*.5-.18)
  box(n+' · chaînage d’angle en pierre',u,h*.5,f-side*.034,.29,h,.35,cornice,.028)
  for y in range(1,int(h),2):
   box(n+' · boutisse sur angle',u-sx*.10,y,f+side*.015,.45,.17,.22,cornice,.014)
 spans=[-.32,0,.32] if w>7 else [-.225,.225]
 bounds=[x-w*.5+.27]+[x+(spans[j]+spans[j+1])*.5*w for j in range(len(spans)-1)]+[x+w*.5-.27]
 levels=[y for y in range(4,int(h),3) if y+1.01<h]
 lower=3.06
 for row,y in enumerate(levels):
  height=(1.34,1.58,1.13)[mode];head=y+height*.5;toe=y-height*.5
  def F(label,u,yy,proj,ww,hh,dd,m,bevel=0):
   return box(n+' · '+label,u,yy,f+side*proj,ww,hh,dd,m,bevel if 'larmier' in label or 'linteau acier' in label else 0)
  if toe-lower>.035:F('bande de maçonnerie entre niveaux',x,(lower+toe)*.5,-.22,w,toe-lower+.019,.47,skin,.014)
  lower=head
  for j,off in enumerate(spans):
   u=x+off*w
   ww=min((bounds[j+1]-bounds[j])*.67,1.79 if mode!=1 else 1.53)
   for low,high in [(bounds[j],u-ww*.5),(u+ww*.5,bounds[j+1])]:
    if high-low>.015:F('trumeau maçonné',(.5*(low+high)),y,-.22,high-low+.012,height,.48,skin,.018)
   for sx in (-1,1):
    F('jambage et retour profond',u+sx*(ww*.5-.075),y,-.104,.126,height,.36,cornice,.013)
   F('appui de fenêtre incliné avec larmier',u,toe-.055,.028,ww+.20,.102,.41,cornice,.017)
   if mode==0:
    # Shallow segmental arch, formed by nine stone voussoirs rather than a black rectangle.
    r=ww*.60;mid=head-r*.775
    for k in range(9):
     a=.92+k*1.30/9+.016;b=.92+(k+1)*1.30/9-.016
     pts=[v(u+rr*math.cos(t),mid+rr*math.sin(t),f+side*d) for d in (-.135,.045) for t,rr in ((a,r),(b,r),(b,r+.135),(a,r+.135))]
     obj(n+' · voussoir taillé',pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],cornice)
    F('sous-linteau discret du châssis',u,head-.054,-.157,ww-.19,.092,.24,st,.009)
   else:F('linteau acier ou béton débordant',u,head+.038,-.012,ww+.15,.145,.29,cornice,.016)
   for p in (-1,1):
    F('deux feuilles vitrées encastrées',u+p*(ww-.229)*.25,y,-.285,(ww-.23)*.50-.032,height-.21,.029,light if (j+p+row)%3 else glaze,.010)
   F('meneau vertical solidaire du dormant',u,y,-.239,.057,height-.16,.084,st,.008)
   F('imposte horizontale',u,y+height*.193,-.231,ww-.19,.055,.081,st,.008)
   if mode==1 and row==0 and j!=1:
    F('tablette profonde de garde-manger',u,toe-.154,.062,ww+.18,.135,.43,cornice,.022)
    F('lisse de balconnette',u,toe+.462,.201,ww+.06,.042,.049,st,.006)
    for bolt in range(5):F('barreau de balconnette ancré',u+(bolt-2)*ww*.20,toe+.172,.184,.023,.55,.033,st)
   if mode==2 and (j+row)%4==0:
    F('volet de maintenance partiellement tiré',u-ww*.197,y,-.13,ww*.37,height-.18,.064,st,.011)
  if mode!=0:F('bandeau de séparation des étages',x,toe-.22,-.030,w-.26,.10,.26,cornice,.014)
 if h-lower>.10:box(n+' · attique maçonné',x,(h+lower)*.5,f-side*.22,w,h-lower,.46,skin,.018)
 for yy in (2.90,6.28,9.2):
  if yy<h-.50:box(n+' · collier sur descente',x+w*.44,yy,f+side*.022,.18,.045,.112,cornice,.009)
 box(n+' · descente de corniche en zinc',x+w*.44,(h-.51)*.5,f+side*.014,.082,h-.55,.094,st,.012)
 if mode==2:
  for off in (-.24,.24):
   u=x+off*w
   box(n+' · soubassement de boutique',u,.425,f,w*.40,.85,.27,skin)
   box(n+' · tableau haut de vitrine',u,2.83,f,w*.40,.24,.31,st,.019)
   box(n+' · mur du fond visible',u,1.77,f-side*.84,w*.39,1.81,.039,st)
   box(n+' · tablette poussiéreuse',u,1.03,f-side*.49,w*.33,.084,.51,counter,.014)
   for k in (-1,1):
    uu=u+k*w*.094
    box(n+' · vitrage reculé de boutique',uu,1.77,f-side*.078,w*.176,1.61,.031,shopglass)
    box(n+' · traverse de vitrine',uu,1.55,f-side*.044,w*.174,.041,.067,st)
    box(n+' · étagère contre le fond',uu,1.59,f-side*.65,w*.127,.072,.28,counter,.015)
    if k==1:
     box(n+' · réflecteur intérieur voilé',uu,2.48,f-side*.71,w*.124,.063,.17,dust,.008)
    for j in range(3):
     yy=1.12 if j==0 else 1.67
     box(n+' · carton et bocal sous verre',uu+(.28*j-.27),yy+.10,f-side*(.48+j*.095),.12+j*.027,.20,.14,counter if j==0 else st,.012)
   for k in (-1,0,1):
    box(n+' · meneau de vitrine',u+k*w*.19,1.77,f,.078,1.90,.34,st,.014)
  box(n+' · panneau de fermeture de magasin',x,1.51,f-side*.005,w*.092,2.92,.28,skin,.027)
 else:
  for off in (-.24,.24):
   u=x+off*w
   box(n+' · cadre de rideau',u,1.43,f-side*.02,w*.417,2.88,.18,st,.022)
   box(n+' · rideau métallique de boutique',u,1.43,f-side*.111,w*.37,2.70,.11,st,.019)
   for i in range(10):
    box(n+' · pli de rideau',u,.29+i*.241,f-side*.039,w*.357,.032,.031,steel)
for x,z,w,h,side in [(19,-50.6,8.7,13.,1),(37.1,-50.6,8.2,13.2,1),(46.1,-50.6,8.7,15.2,1),(55.2,-50.6,8.4,11.8,1),(20,-32.95,10.8,10.4,-1),(31.4,-33,10.9,13.5,-1),(43,-33,11.1,14.7,-1),(54.6,-33,11.5,12.6,-1),(63.4,-34,5.1,14,-1)]:
 shop('Îlot de Vesper',x,z,w,h,side)
# Le grand porche voûté est le repère du concept, avec linteau en pierre taillée.
ax,az=27.93,-48.80
box('Centre de secours · volume haut',ax,7.44,-51.87,8.98,8.32,3.74,wall,.077)
# Upper dispatch room above the historical arch, with a folded canopy at the roof.
for u in (25.01,27.93,30.85):
 box('Centre de secours · appui travée haute',u,8.19,-49.92,1.83,.16,.51,cement,.023)
 box('Centre de secours · vitrage de transmission',u,9.04,-49.946,1.57,1.52,.045,glaze,.026)
 for sx in (-1,1):box('Centre de secours · retour et tableau de baie',u+sx*.83,9.04,-49.85,.141,1.68,.37,cement,.023)
 box('Centre de secours · linteau de baie',u,9.90,-49.84,1.85,.158,.36,cement,.026)
 box('Centre de secours · meneau vertical',u,9.05,-49.87,.072,1.49,.109,st,.009)
 box('Centre de secours · imposte horizontale',u,9.35,-49.87,1.56,.053,.101,st,.009)
box('Centre de secours · couvertine à goutte d’eau',ax,11.50,-49.91,9.03,.15,.69,st,.022)

for s in (-1,1):
 box('Porche · pilier d’appui',ax+s*3.49,2.26,az,.83,4.52,.98,cement,.069)
 for y in (.37,3.38):
  box('Porche · socle et imposte',ax+s*3.49,y,az,1.02,.28,1.04,st,.026)
for k in range(16):
 a=.006+math.pi*k/16;b=math.pi*(k+1)/16-.010
 pts=[v(ax+math.cos(t)*r,3.4+math.sin(t)*r,z) for z in (az+.5,az-.38) for (t,r) in ((a,3.02),(a,3.67),(b,3.67),(b,3.02))]
 obj('Porche · voussoir de pierre',pts,[(0,1,2,3),(7,6,5,4),(1,5,6,2),(4,0,3,7),(0,4,5,1),(3,2,6,7)],cement)
for k in range(22):
 a=k*math.pi/22;b=(k+1)*math.pi/22
 bar('Porche · réglette magenta sous l’arche',(ax+3.03*math.cos(a),3.4+3.03*math.sin(a),az+.33),(ax+3.03*math.cos(b),3.4+3.03*math.sin(b),az+.33),.034,rose,6)
box('Centre de secours · linteau du sas',ax,3.15,-49.99,5.56,.36,.33,st,.034)
# The care entrance uses hygienic enamel, ground-out safety glazing and an
# accessible threshold. Leave the existing large arch and moving opening alone.
clinic=mat('Céramique de soins · ivoire usé',(.44,.467,.441),.71)
clinicShadow=mat('Émail de soins · vert grisé',(.113,.198,.177),.57,.14)
opal=mat('Vitrage opale de soins · diffus',(.246,.364,.367),.33,.06)
diffuse=mat('Diffuseur opale sous marquise',(.81,.88,.84),.42,0,.82)
for s in (-1,1):
 xc=ax+s*4.18
 box('Annexe · assise de rive en béton',xc,.145,-49.23,.86,.29,.734,drab,.029)
 box('Annexe · jambage maçonné derrière le vitrage fixe',xc,1.63,-49.77,.91,3.26,.57,cement)
 box('Annexe · plaque émaillée du soubassement',xc,.51,-49.390,.74,.72,.103,clinicShadow)
 box('Annexe · châssis fixe avec retour profond',xc,1.98,-49.48,.788,1.92,.17,st,.016)
 box('Annexe · verre opale fixe',xc,1.99,-49.375,.633,1.65,.035,opal)
 for yy in (1.13,1.97,2.88):
  box('Annexe · traverse de la baie fixe',xc,yy,-49.341,.71,.057,.127,st)
 for sx in (-1,1):
  box('Annexe · encadrement de céramique en profondeur',xc+sx*.397,2.04,-49.351,.125,1.92,.29,clinic,.017)
 for j in range(3):
  box('Annexe · linteau de céramique jointoyée',xc,2.985+.095*j,-49.311,.81,.083,.176,clinic)
 # Protective strip only across the fixed side wings, no bar through a passage.
 for yy in (.865,1.012):
  box('Annexe · pare-chocs inox fixé sur vitre latérale',xc,yy,-49.221,.749,.041,.087,steel)
# Leave both animated leaf material buckets at exactly two per side.
for x in (ax-1.42,ax+1.42):
 box('Centre de secours · panneau de porte',x,1.52,-49.89,2.84,2.88,.085,steel,.022)
 for sx in (-1,1):
  u=x+sx*.529
  box('Centre de secours · oculus opale feuilleté',u,2.09,-49.828,.941,.92,.043,light)
  box('Centre de secours · panneau de porte dormant',u,2.616,-49.786,1.00,.046,.048,steel)
  box('Centre de secours · panneau de porte appui',u,1.60,-49.779,1.00,.050,.055,steel)
 box('Centre de secours · panneau de porte protection',x,.535,-49.822,2.60,.377,.058,steel)
 box('Centre de secours · panneau de porte poignée rentrante',x+(.93 if x<ax else -.93),1.25,-49.815,.067,.228,.062,steel)
 if x>ax:box('Centre de secours · panneau de porte couvre-joint central',ax+.018,1.51,-49.814,.092,2.80,.043,steel)

# Recessed transom, with three glass divisions, above the moving leaves.
for j in (-2,-1,0,1,2):
 xc=ax+j*1.03
 box('Annexe · imposte fixe opale sur cadre',xc,3.39,-49.788,.901,.218,.048,opal)
 for px in (-.473,.473):
  box('Annexe · intercalaire de l’imposte',xc+px,3.39,-49.734,.052,.228,.138,st)
box('Annexe · bandeau d’acier au-dessus du sas',ax,3.54,-49.70,5.56,.092,.287,clinicShadow)
# Antislip strip and drainage remain flush with the existing door threshold.
for j in range(4):
 z=-49.40+j*.087
 box('Annexe · rail affleurant du seuil antidérapant',ax,.021,z,5.42,.022,.035,steel)
# Porche : marquise et tirants fixés dans la maçonnerie, vitrage haut en retrait.
# Tous les ajouts au sol restent derrière les piliers et ne changent pas le trajet.
for s in (-1,1):
 x=ax+s*3.11
 box('Porche · pierre de rive du sas',x,1.69,-49.59,.43,3.38,.55,drab,.046)
 bar('Porche · jambe de force de marquise',(x,3.58,-48.42),(x,4.02,-47.18),.055,st,7)
 box('Porche · platine de marquise',x,4.02,-48.54,.26,.23,.111,steel,.016)
 for y in (3.77,4.23):
  bar('Porche · vis de platine',(x,y,-48.47),(x,y,-48.443),.024,steel,6)
for x in (ax-2.95,ax-2.25,ax-1.50,ax-.75,ax,ax+.75,ax+1.5,ax+2.25,ax+2.95):
 obj('Porche · rampant de marquise',[v(x-.38,4.18,-48.63),v(x+.38,4.18,-48.63),v(x+.38,3.94,-47.04),v(x-.38,3.94,-47.04)],[(0,1,2,3),(3,2,1,0)],st)
 bar('Porche · raidisseur de marquise',(x,4.18,-48.63),(x,3.94,-47.04),.026,steel,7)
box('Porche · égout de marquise',ax,3.94,-47.04,6.83,.123,.14,st,.021)
for x in (ax-2.40,ax+2.4):
 box('Porche · rail du diffuseur',x,3.845,-47.77,.67,.092,.29,st,.023)
 box('Porche · lampe chaude sous marquise',x,3.789,-47.77,.43,.045,.18,gold,.013)
# Lightweight white cassettes in the underside of the actual canopy.
for j in [-2,-1,0,1,2]:
 xc=ax+j*1.12
 box('Annexe · cassette émaillée sous la marquise',xc,4.007,-47.71,1.086,.072,.77,clinic,.009)
 for zz in [-47.862,-47.54]:
  box('Annexe · ligne opale encastrée au plafond',xc,3.966,zz,.889,.024,.062,diffuse)

# Half-round zinc collector under the canopy and shoes returning water to the kerb.
section=[(3.915-.154*math.sin(math.pi*k/10),-46.93+.154*math.cos(math.pi*k/10)) for k in range(11)]
vs=[v(x,y,z) for x in [ax-3.4,ax+3.4] for y,z in section]
obj('Gouttière roulée en demi-lune',vs,[(k,k+1,12+k,11+k) for k in range(10)],steel)
for side in (-1,1):
 x=ax+side*3.13
 path=[(x,3.80,-46.93),(x,3.55,-46.93),(x,3.19,-48.20),(x,.46,-48.20),(x,.19,-47.92)]
 for a,b in zip(path,path[1:]):bar('Chéneau · coude et chute',a,b,.084,steel,12)
 for h in (1.0,2.45):
  box('Collier de descente',x,h,-48.30,.20,.06,.24,st,.012)
for x in (ax-2.08,ax-1.05,ax,ax+1.05,ax+2.08):
 h=1.18 if abs(x-ax)>2 else 1.68
 box('Porche · baie d’imposte sombre',x,4.71+h*.23,-49.65,.90,h,.092,st,.023)
 box('Porche · verre d’imposte',x,4.71+h*.23,-49.590,.72,h-.14,.023,glaze)
 box('Porche · traverse vitrée',x,4.60,-49.562,.81,.065,.074,steel,.012)
 box('Porche · meneau porteur',x+.49,4.71+h*.23,-49.553,.095,h,.13,st,.015)
box('Centre de secours · cartouche peint',ax,7.75,-48.44,5.78,.74,.15,coal,.033)
text('Lettrage fonctionnel','SECOURS',ax,7.55,-48.355,.62,pale)
for x in (ax-2.40,ax+2.40):
 bar('Centre de secours · support du cartouche',(x,7.74,-49.91),(x,7.74,-48.50),.065,st,7)
for x in (21.9,38.2,54.2):
 z=-34.5
 bar('Rue · mât de lanterne',(x,.10,z),(x,6.2,z),.082,st,8)
 bar('Rue · potence',(x,6.2,z),(x,6.08,z-1.52),.052,st,8)
 box('Rue · capot du luminaire',x,6.025,z-1.53,.39,.19,.56,st,.047)
 box('Rue · réflecteur',x,5.916,z-1.54,.31,.05,.44,gold,.021)
for i in range(3):
 ps=[(15+j*2.7,6.75+.13*i-.88*math.sin(math.pi*j/6),-34.45-j*2.42) for j in range(7)]
 for a,b in zip(ps,ps[1:]):bar('Rue · réseau suspendu',a,b,.024+i*.006,st,6)
for x,z in [(25.2,-44.75),(24.12,-45.42),(38.4,-45.73),(48,-37.45)]:
 box('Rue · barrière acier embouti',x,.59,z,1.44,.88,.15,suit,.046)
 for dx in (-.57,.57):
  box('Rue · pied de barrière',x+dx,.123,z,.13,.245,.88,st,.017)
 for dx in (-.52,-.18,.18,.52):
  b=box('Rue · marquage patiné',x+dx,.69,z+.088,.15,.38,.023,pale,.013)
# Ferme le périmètre actuel par une vraie clôture. L’annexe n’est pas encore accessible.
for z in (-48.0,-34.9):
 box('Raccord de rue · paroi',14.03,1.7,z,2.64,3.4,.34,cement,.029)
for z in (-47.82,-35.64):
 box('Rue · cage technique de bout',64.8,1.72,z,.46,3.44,2.5,cement,.045)
for j in range(48):
 box('Rue · barreaudage de fermeture',64.88,1.58,-47.34+j*.228,.062,3.16,.052,st)
for y in (.36,1.54,2.78):
 box('Rue · traverse de fermeture',64.87,y,-41.98,.17,.13,11.5,steel,.018)
box('Passage · sol jointif',14.01,-.14,-41.8,2.8,.28,4.14,concrete)
for z in (-43.81,-39.77):
 box('Passage · main de mur',14.15,1.68,z,2.25,3.36,.18,cement,.017)

# Poste radio des Épars posé sur un socle mural, accessible depuis le trottoir.
box('Épars · coffret mural de transmission',27.65,1.30,-48.67,.51,.49,.25,st,.047)
box('Épars · plaque du récepteur',27.65,1.33,-48.522,.39,.33,.072,steel,.025)
for j in range(5):box('Épars · strie du haut-parleur',27.57,1.234+j*.038,-48.478,.135,.015,.013,dark,.004)
box('Épars · voyant de réception',27.76,1.426,-48.476,.075,.034,.023,gold,.009)
bar('Épars · antenne',(27.46,1.52,-48.65),(27.40,2.01,-48.63),.017,st,7)

# Vesper au loin : les silhouettes au-delà du grillage ne font pas partie du parcours.
for t,z,w,d,h in [(69,-49,5.6,7,18.3),(76,-43,6.6,8.2,25.3),(81,-37.9,5.9,6.4,22.2),(87,-48.9,7.8,8,31.0),(91,-32,7.5,9,27.8)]:
 box('Silhouette industrielle · noyau de Vesper',t,h*.5,z,w,h,d,st,.08)
 box('Silhouette industrielle · étage en retrait',t,h+.66,z,w*.71,1.32,d*.78,cement,.025)
 for dz in (-.26,0,.26):
  for j in range(3):
   box('Silhouette industrielle · vitrage distant',t-w*.5-.026,h-3-j*3.1,z+dz*d,.052,.39,d*.156,light)
 for dz in (-.22,.19):
  bar('Silhouette industrielle · hampe technique',(t,h,z+d*dz),(t,h+2.7,z+d*dz),.056,st,6)
# Passerelle rugueuse et enseignes de destination, au-dessus du tracé.
for z in (-48.6,-34.9):
 box('Rue · ancrage passerelle',55.76,3.98,z,.72,7.96,.52,cement,.041)
box('Rue · tablier de passerelle',55.76,6.55,-41.8,2.24,.40,14.06,st,.034)
for x in (54.70,56.82):
 for y in (6.86,7.77):box('Rue · lisse de passerelle',x,y,-41.8,.098,.101,13.8,steel,.016)
 for j in range(24):box('Rue · montant de passerelle',x,7.32,-48.48+j*.58,.052,.85,.047,st)
for z in (-48.47,-35.13):
 for s in (-1,1):
  bar('Rue · gousset sous tablier',(55.76+s*.9,6.31,z),(55.76,5.77,z),.065,steel,6)
for x in (30.4,44.5,51.4,62.2):
 z=-34.56
 bar('Boutique · barre de l’auvent',(x-1.42,3.20,z),(x+1.42,3.20,z),.052,steel,8)
 for s in (-1,1):
  bar('Boutique · compas oblique',(x+s*1.35,2.81,z),(x+s*1.35,2.62,z-1.17),.042,st,7)
 for j in range(8):
  l=x-1.42+j*.355;r=l+.355
  obj('Boutique · toile tendue',[v(l,3.12,z),v(r,3.12,z),v(r,2.67,z-1.11),v(l,2.67,z-1.11)],[(0,1,2,3),(3,2,1,0)],suit if j%2==0 else wall)
for x,z,s in [(22.20,-48.83,1),(39.8,-48.82,1),(36.87,-34.75,-1),(50.27,-34.74,-1)]:
 bar('Façade · potence du fanion',(x-.06,7.09,z),(x+1.10,7.09,z+s*.22),.042,st,7)
 for j in range(5):
  l=x+j*.196;r=l+.196
  q=.12*math.sin(j*.72)
  obj('Façade · fanion des secours',[v(l,7.05,z+s*(.22+q)),v(r,7.05,z+s*(.21+q)),v(r,4.93+j*.037,z+s*(.28+q)),v(l,4.91+j*.045,z+s*(.26+q))],[(0,1,2,3),(3,2,1,0)],suit if j in (0,4) else pale)

# L’ambulance et l’épave sont des modèles CC0 séparés, chargés par le moteur.
scrap=mat('Acier thermolaqué · tôle froissée',(.079,.093,.092),.74,.44)
salt=mat('Béton gris · éclat de bordure',(.155,.162,.167),.91)
# Facettes irrégulières de béton; elles occupent les bords, pas l’itinéraire.
for cx,cz,n in [(20.9,-36.92,16),(24.5,-37.43,18),(20.2,-46.61,18),(42.7,-36.79,15),(49.8,-47.18,13)]:
 for j in range(n):
  x=cx+(random.random()-.5)*2.65;z=cz+(random.random()-.5)*.64
  w=.08+random.random()*.32;d=.064+random.random()*.28;h=.041+random.random()*.104
  a=random.random()*math.tau;p=[]
  for y,k in [(0,1),(h,.67)]:
   for q in range(5):
    q=q/5*math.tau;a2=q+a
    p.append(v(x+math.cos(a2)*w*k,y,z+math.sin(a2)*d*k))
  obj('Rue · béton de bordure fracturée',p,[(9,8,7,6,5)]+[(i,(i+1)%5,(i+1)%5+5,i+5) for i in range(5)],salt if j%3 else scrap)
for x,z in [(18.4,-37.10),(28.78,-46.54),(42.88,-37.02),(51.8,-46.58)]:
 box('Rue · cadre d’avaloir',x,.031,z,.72,.041,.32,st,.009)
 for j in range(9):box('Rue · barre d’avaloir',x-.292+j*.073,.056,z,.043,.018,.27,steel)

# Point de veille : brancard plié et coffrets muraux à côté de la radio,
# pas dans le rayon d’interaction ni sur la chaussée.
for x in (29.50,30.29):
 box('Porche · support mural du matériel de veille',x,.88,-48.64,.18,.77,.24,st,.018)
bar('Porche · cadre de brancard replié',(29.44,.68,-48.44),(30.39,1.49,-48.44),.036,steel,8)
bar('Porche · cadre de brancard replié',(29.44,.80,-48.43),(30.39,1.62,-48.43),.036,steel,8)
for x in (29.56,29.88,30.21):
 y=.78+(x-29.44)*.85
 bar('Porche · traverse de brancard',(x,y,-48.44),(x,y+.16,-48.43),.027,steel,7)
for x in (26.12,26.49):
 box('Porche · coffret étanche de secours',x,.65,-48.54,.32,.49,.18,suit,.027)
 box('Porche · poignée de coffret',x,.70,-48.435,.128,.045,.045,steel,.01)
# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=(('Quartier04_Porte_'+('G' if sum(v.co.x for v in m.vertices)/len(m.vertices)<ax else 'D')) if ('panneau de porte' in o.name or '· oculus' in o.name) else 'Quartier04',material)
 if chunk not in buckets:buckets[chunk]=[[],[]]
 verts,faces=buckets[chunk];off=len(verts);verts.extend([tuple(w.co) for w in m.vertices]);faces.extend([[off+i for i in p.vertices] for p in m.polygons]);bpy.data.meshes.remove(m)
for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
for (section,material),(verts,faces) in sorted(buckets.items(),key=lambda i:(i[0][0],i[0][1].name)):
 o=obj(section+'_'+material.name,verts,faces,material);uv=o.data.uv_layers.new(name='SurfaceUV')
 for p in o.data.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=(co[a]/2.4,co[b]/2.4)
 o.select_set(True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'quartier-secours.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'quartier-secours.blend'),compress=True)
