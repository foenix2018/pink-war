# Tour-facing side of hall: cable ladders, an actual socket-to-cabinet path,
# circuit identifiers instead of repeated arbitrary sci-fi decoration.
C=hall=col('10 · Distribution, serveurs et utilités')
rib=mt('Charbon | appareils usinés',(.045,.054,.058),.56,.36)
zinc=mt('Aluminium | ondulations',(.185,.19,.20),.68,.37)
gold=mt('Peinture | jaune ocre',(.54,.277,.035),.37,.48)
led=mt('Diodes | fibre froide',(.025,.39,.61),.3,.21,2.1)
stdwhite=mt('Opale blanche | atelier',(.97,.95,.9),.05,.29,3.8)
ruby=mt('Rose AEGIS | cheminement',(.69,.018,.14),.32,.37,1.25)
# Corridor is steel on both sides and overhead, from apron to the reveal.
for sg in [-1,1]:
 for j in range(6):
  z=9.95+1.84*j
  box('Panneau / doublure étanche',sg*2.70,z,1.98,.16,1.86,4.15,metal,.065)
  line('Cintre intérieur',[(sg*2.60,z-.88,.03),(sg*2.60,z-.88,3.50),(sg*2.25,z-.88,3.98),(0,z-.88,3.98)],.083,zinc,4)
  box('Plaque de service emboutie',sg*2.59,z,1.63,.045,1.48,2.40,rib,.08)
  box('Liseré de passage',sg*2.56,z,1.2,.02,1.37,.025,gold)
  if j%2==0:box('Applique de cadence',sg*2.55,z,2.92,.05,.79,.09,stdwhite)
for j in range(6):
 z=9.96+j*1.84;box('Cassette plafond nickel',0,z,4.075,5.55,1.86,.19,metal,.04)
 box('Nervure haute',0,z,3.95,4.30,.12,.085,rib,.035)
for x in [-2.7,2.7]:
 for j in range(19):
  z=21+j*2
  box('Joint de caniveau',x,z,.014,.22,1.99,.024,rib)
  for q in range(7):box('Barrette drain',x,z-.81+q*.27,.033,.20,.041,.016,zinc)
  box('Filet continu / rose',x*.90,z,.022,.087,1.98,.016,ruby)
# Server bay with recessed spine, distinct blade heights and linking jumpers.
for j in range(6):
 x=-8.1;z=27.8+1.8*j
 box('Socle du rack',x,z,.09,1.22,1.64,.18,rib,.09)
 box('Coffret serveur / tôle pliée',x,z,1.50,1.16,1.58,2.68,metal,.085)
 for sg in (-1,1):
  box('Châssis montant',x+.586,z+sg*.735,1.54,.06,.085,2.65,zinc)
 # Unequal equipment: fibre patch panels, compute blades and closed UPS bays.
 counts=[(1,)*9,(2,1,1,2,1,2),(1,1,2,1,1,1,2),(3,2,2,2),(1,2,1,3,2),(2,2,1,1,1,2)][j]
 unit=0
 for k,height in enumerate(counts):
  h=.244+(unit+height*.5)*.272;unit+=height
  box('Module de calcul / format '+str(height)+'U',x+.59,z,h,.085,1.30,.272*height-.055,rib if height<3 else metal,.035)
  box('Poignée arrondie',x+.654,z+.47,h,.049,.12,.105,zinc,.025)
  if (k+j)%3==0:
   box('Afficheur système',x+.646,z-.25,h,.016,.32,.10,dark,.02)
   box('Lecture service',x+.657,z-.25,h+.012,.009,.21,.023,led,.005)
  else:
   box('LED activité',x+.65,z-.48,h,.014,.077,.034,led)
  for u in [-.10,.10,.30]:
   box('Aération perforée',x+.645,z+u,h-.051,.014,.14,.037,metal)
  if height>1:
   for q in range(3):box('Filtre module',x+.645,z-.08+q*.17,h+.08,.012,.14,.055,dark,.015)
 for k in [0,1]:
  zz=z-.24+k*.48
  line('Jarretière optique',[(x-.53,zz,2.72),(x-.56,zz,3.01),(x-.64,zz+.16,3.16),(x-.83,zz+.34,3.21),(x-.95,zz+.38,3.55)],.028,ruby if k else dark,6)
for x in [-9.1,-8.7]:box('Rails chemin de fibres',x,32.1,3.64,.065,11,.10,zinc)
for j in range(18):box('Échelon fibres',-8.9,27.0+j*.6,3.61,.46,.05,.05,metal)
# The low guards separate service circulation from the unrestricted central lane.
for z in [27.1,29,31,33,35,37,38.9]:
 box('Semelle boulonnée',-5.8,z,.055,.23,.26,.11,metal)
 line('Potelet', [(-5.8,z,.08),(-5.8,z,1.0)],.046,gold,8)
for h in [.49,.99]:line('Lisse de protection', [(-5.8,27,h),(-5.8,39,h)],.044,gold,10)
for j in range(4):
 x=-12.4;z=31.55+j*1.58
 box('Armoire de puissance / embase',x,z,.13,1.48,1.53,.25,rib)
 box('Cellule de distribution',x,z,1.56,1.39,1.48,2.70,zinc,.085)
 box('Panneau laqué',x+.71,z,1.59,.07,1.29,2.46,metal,.06)
 box('Écran contrôle',x+.75,z-.34,2.11,.03,.38,.31,rib,.03)
 box('Témoin ambré',x+.78,z-.35,2.13,.02,.22,.035,gold)
 for l in range(5):box('Grille de décharge',x+.761,z,.56+l*.11,.025,1.06,.035,dark)
 box('Verrou',x+.77,z+.43,1.45,.07,.07,.26,zinc)
 line('Raccord de puissance',[(x,z,2.93),(x,z,3.47),(x+.14,z,3.62),(x+.5,z,3.68),(x+.64,z,3.8),(x+.64,z,4.42)],.076,brass,12)
# Twin overhead hardware systems: grounded to symmetrical piers and roof ties.
for sg in [-1,1]:
 x=sg*3.05
 for xx in [x-.26,x+.26]:box('Longeron chemin de câbles',xx,38,5.12,.065,35.7,.16,zinc)
 for j in range(70):box('Échelon galvanisé',x,20.5+j*.5,5.09,.55,.045,.045,zinc)
 for i in range(4):
  xx=x-.18+i*.12
  line('Faisceau continu',[(xx,z,5.19-.018*(j%3)) for j,z in enumerate([20.4,22,25,27,29,32,35,38,41,43.8,46,49,52,55.8])],.045,ruby if i==0 else dark,7)
 for j in range(8):
  z=22+j*4.8
  line('Console haute',[(x-.42,z,5.03),(x+.43,z,5.03)],.04,zinc,4)
  for xx in [x-.31,x+.31]:line('Tige ancrée en voûte',[(xx,z,5.0),(xx,z,13.55)],.031,metal,6)
  l=x*.69
  line('Conduit / driver',[(x,z,5.16),(l,z,5.16),(l,z,4.91)],.03,dark,7)
  box('Luminaire | boîtier anti-poussière',l,z,4.9,.48,1.02,.16,metal,.10)
  box('Optique opale plate',l,z,4.805,.404,.90,.05,stdwhite,.08)
  for a in [-.35,.35]:box('Bride inox',l,z+a,4.79,.417,.027,.02,zinc)
# GOELAND exhibition / maintenance apron. Never animates the prop.
C=bay=col('11 · Atelier Goéland et portique')
for x in [-14.45,3.55]:
 for z in [41.9,53.8]:
  box('Soubassement du pont',x,z,.15,.65,.68,.30,metal)
  for xx in [x-.12,x+.12]:box('Aile de poteau IPN',xx,z,3.05,.08,.33,5.8,zinc)
  box('Âme de poteau',x,z,3.05,.23,.085,5.8,metal)
  line('Gousset',[(x,z,4.95),(x,z+(.62 if z<48 else -.62),5.87)],.10,gold,4)
 box('Sommier | course pont',x,47.85,5.99,.37,12.6,.31,metal)
for z in [47.9,48.9]:
 box('Poutre de levage',-5.45,z,5.75,18.05,.26,.52,gold,.06)
 for h in [5.48,6.06]:box('Semelle de poutre',-5.45,z,h,18.10,.4,.09,gold)
 for j in range(22):box('Nervure',-13.28+j*.80,z-.155,5.74,.051,.035,.43,zinc)
for x in [-14.27,3.38,-9.05]:
 box('Traverse du chariot',x,48.4,6.10,.64,1.55,.29,metal,.09)
box('Palan capoté',-9.05,48.4,5.42,.85,.66,.58,gold)
# Two ground cradles, beneath the display, not a functional transport system.
for x in [-11.1,-7.0]:
 for z in [46.0,50.8]:
  box('Berceau / sabot',x,z,.10,.55,.72,.20,zinc)
  box('Berceau / montant',x,z,.265,.32,.49,.33,gold,.055)
 box('Support longitudinal',x,48.4,.29,.45,5.6,.20,metal)
box('Plaque inspection',-9.05,48.4,.025,9.54,9.24,.048,rib,.18)
for dx in [-.15,.15]:line('Câble rangé du palan', [(-9.05+dx,48.4,5.15),(-9.05+dx,48.4,4.15)],.023,dark,7)
# Wide door 16.8x4.5, trim and fixed enclosure. The deck ends at a rear rock wall.
gx=-5.4;gz=55;gw=16.8
for sg in [-1,1]:
 x=gx+sg*(gw/2+.19)
 box('Jambage de hangar',x,gz,2.55,.38,.51,5.1,zinc,.075)
 box('Rail de volet',gx+sg*(gw/2+.06),gz,2.25,.13,.61,4.5,metal)
 for q in range(7):box('Ancrage guidage',x,gz-.30,.30+q*.65,.21,.08,.12,dark)
for x,w in [(9.095,11.8),(-14.67,.66)]:
 box('Cloison du hangar',x,gz,2.46,w,.42,4.92,metal)
 for j in range(max(1,round(w/1.18))):
  ww=w/max(1,round(w/1.18));xx=x-w/2+ww*(j+.5)
  box('Module de tôle',xx,gz-.23,2.47,ww-.05,.095,4.70,rib,.08)
  line('Renfort embouti',[(xx-ww*.32,gz-.3,.55),(xx-ww*.32,gz-.3,1.9),(xx+ww*.32,gz-.3,2.62),(xx+ww*.32,gz-.3,4.58)],.053,zinc,4)
box('Caisson de levée',gx,gz+.02,6.95,17.42,.84,4.83,metal,.15)
box('Fronton',gx,gz-.48,4.86,17.02,.13,.58,zinc,.08)
text('Nom baie','A E G I S    /    G O É L A N D    •    H A N G A R    0 2',gx,gz-.59,4.86,.27,paper)
for xx in [gx-gw/2+.4,gx+gw/2-.4]:box('Marquage d’ouverture',xx,gz-.48,4.59,.48,.11,.08,stdwhite)
for zz in [53.9,56.1]:
 box('Station de porte | embase',3.24,zz,.10,.34,.35,.20,metal)
 box('Pupitre | pied',3.24,zz,.70,.13,.16,1.1,zinc)
 box('Pupitre | coffret',3.23,zz,1.34,.35,.21,.44,metal,.06)
 for sg in [-1,1]:
  box('Pupitre | affichage',3.23,zz+sg*.115,1.44,.24,.02,.10,led)
  box('Pupitre | touche',3.23,zz+sg*.13,1.28,.14,.035,.10,gold)
box('Seuil acier doux',gx,gz,.012,gw+.02,.32,.024,zinc)
C=doors;before=set(C.objects)
for j in range(10):
 h=.225+j*.45
 box('Volet | section',gx,gz,h,gw,.19,.45,metal,.045)
 for face in [-1,1]:
  zz=gz+face*.12
  for k in range(8):
   xx=gx-gw/2+gw*(k+.5)/8
   box('Volet | panneau anti-torsion',xx,zz,h,gw/8-.08,.061,.32,zinc,.07)
  for xx in [gx-gw/2+.19,gx+gw/2-.19]:box('Œil de guidage',xx,zz+face*.039,h,.13,.034,.15,rib,.035)
box('Joint bas du volet',gx,gz,.048,gw,.27,.09,dark)
grp=[o for o in C.objects if o not in before];bpy.ops.object.select_all(action='DESELECT')
for o in grp:o.select_set(True)
bpy.context.view_layer.objects.active=grp[0];bpy.ops.object.join();grp[0].name='RD_Hangar_Gate'
C=bay
