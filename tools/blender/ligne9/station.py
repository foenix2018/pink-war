# Rue des Tanneurs. Marquise de laiton sur ferronnerie verte et émail.
zone='rue'
enamel((0,8.17,-86.34),-Z,6.53,1.19,'H A L L E S  -  B A S S E S',white,jade)
for s in (-1,1):
    for j in range(2):
        path=[(s*x,y-.32+j*.115,-86.39) for x,y in [(3.12,4.53),(3.12,6.9),(3.04,7.31),(2.81,7.6),(2.41,7.71),(0,7.71)]]
        # Le numéro se lit depuis la rue, hors de la signalétique de destination.
        sweep(path,brass if j==0 else honey,.056,.062)
    for k in range(7):
        x=s*(3.46+k*.67)
        plate((x,7.55,-84.12),.63,6.62,.26,ink if k%2 else jade,-Z)
        for t in [-.24,.24]:beam((x+t,4.6,-84.29),(x+t,10.73,-84.29),.032,brass)
        beam((x,5.13,-84.32),(x,8.62-.58*cos(k),-84.32),.041,honey if k%2 else ice)
    enamel((s*5.45,7.13,-84.6),-Z,2.1,3.54,'9',white)
    for j in range(3):
        beam((s*3.13,7.48+j*.09,-89.25),(s*3.13,7.48+j*.09,-86.15),.026,ice if j==1 else brass)
    light(4.85*s,-85.7,1.6,4.8,honey,1.35)
    light(s*2.85,-87.5,.92,3.7,ice,1.5)
light(0,-86.3,2.8,1.9,white,.7)
zone='escalier'
for s in [-1,1]:
    for j in range(0,33,3):
        z=-74-(j+.5)*10/33;y=4.2*(j+1)/33
        beam((s*2.25,y+.012,z+.09),(s*2.93,y+.012,z+.09),.014,honey)
    for j in range(4):
        z=-83+j*3
        plate((3*s,5.99,z),.31,1.94,.145,ink,-X*s)
        for k in [-.06,.06]:beam((2.91*s,5.22,z+k),(2.91*s,6.76,z+k),.028,ice)
        light(s*2.7,z,.98,1.75,ice,.7)
zone='hall'
for x in [-12,-6,0,6,12]:
    beam((x,3.55,-56),(x,5.63 if abs(x)<10 else 5.19,-56),.05,brass)
    if x:enamel((x,3.3,-56),-Z,4.92,.74,'9    /    O R M E' if abs(x)==6 else 'G U I C H E T S',honey)
    else:clock((x,3.38,-56),-Z,.89)
    light(x,-56,2,2.8,honey,.7)
for z in [-68,-61,-52]:
    for s in [-1,1]:
        path=[(s*x,y,z)for x,y in [(15.65,3.5),(14.6,4.14),(12.47,4.77),(8,5.18),(3,5.35),(0,5.35)]]
        sweep(path,jade,.24,.31)
        sweep([(x,y-.17,z) for x,y,z in path],honey,.025)
        light(10*s,z,3.25,1.7,ice,.56)
# Baies de distribution et gaines à isolation textile dans les locaux.
def feeds(zoneId,wallX,sign,z0,z1,h,code):
    global zone
    zone=zoneId
    for j,c in enumerate([brass,red,steel,ink]):
        x=wallX+sign*(.49+j*.23)
        sweep([(x,.22,z1),(x,h-.92,z1),(x,h-.54,z1-.08),(x,h-.32,z1-.35),(x,h-.32,z0+.32),(x,h-.45,z0+.1),(x,.45,z0+.1)],c,.093,n=9)
        for z in [z0+.74,z1-.74]:
            lathe((x,h-.32,z),Z,[(-.1,.105),(-.07,.145),(.07,.145),(.1,.105)],alloy,8)
    enamel((wallX+sign*2.61,h-.76,z1),-Z,2.53,.61,code,honey)
    light(wallX+sign*1.6,z1-1,2.1,2.1,honey,.94)
feeds('local',26,-1,-65.7,-56.36,3.6,'SECOURS  /  09')
feeds('ventilation',-24,1,38.3,45.68,4,'AIR  /  P9')
# Cadres de voussoirs en correspondance. Les supports s’arrêtent au-dessus des portes.
def ribs(room,along,at,offsets,half,high,tint):
    global zone
    zone=room
    for i,o in enumerate(offsets):
        pt=lambda u,y:(o,y,at+u) if along else (at+u,y,o)
        for s in [-1,1]:
            path=[pt(s*x,high-y)for x,y in [(half-.25,.94),(half-.27,.65),(half-.43,.39),(half-.74,.22),(0,.22)]]
            sweep(path,ink,.12,.19)
            sweep([(x,y-.075,z) for x,y,z in path[1:4]],tint if i%3!=1 else brass,.029)
            x,_,z=path[1];light(x,z,1.76 if along else .91,.91 if along else 1.76,tint,.76)
ribs('couloir1',False,0,[-46,-42,-38,-33,-29,-25,-21],2,3.4,ice)
ribs('couloir2',True,-20,range(4,40,4),2,3.4,honey)
ribs('couloirE',False,84,[4,8,12,16,20,24],2,3.4,ice)
ribs('couloirEcluse',False,-76,[53.3,56.2,59.1,62],2,3.4,honey)
ribs('cerbere-corridor',True,78,[45,47.5,50],2,3.82,hot)
for zone,along,at,start,end,side,hue in [('couloir1',0,0,-47.6,-18.48,-1,ice),('couloir2',1,-20,2.35,39.6,1,honey),('couloirE',0,84,2.3,25.6,-1,ice),('tunnel',1,36,-59.6,29.7,-1,honey),('couloirEcluse',0,-76,52.4,63.6,-1,honey),('cerbere-corridor',1,78,44.2,50.75,1,hot)]:
    pt=lambda v,y,u:(v,y,at+side*u) if along else (at+side*u,y,v)
    for h,c,r in [(.22,brass,.046),(.38,jade,.07),(.51,ink,.035)]:
        beam(pt(start,h,1.72),pt(end,h,1.72),r,c)
    for i in range(int(start+1),int(end),3):
        beam(pt(i,.21,1.63),pt(i,.57,1.63),.038,steel)
        beam(pt(i,.52,1.66),pt(i+1,.52,1.66),.018,hue)
        x,_,z=pt(i,.5,1.56);light(x,z,1.3,1.3,hue,.68)
# Rideaux plissés sur glissières et pare-vent de récupération.
def canvas(p,axis,w,h,c,folds=16):
    p=V(p);cross=axis.cross(Y)
    def pt(i,k):
        t=i/folds
        return p+axis*w*t+cross*(.08*cos(4*pi*t+k)+.064*cos(i*2.6)) - Y*(k*(h+.12*sin(5*t)+.032*sin(i)))
    for i in range(folds):
        for a,b in [(0,.72),(.72,.79),(.79,1)]:
            poly([pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b)],paper if a==.72 else c)
zone='secours'
for x in [5.66,9.3,12.4]:
    beam((x,3.14,-39.55),(x,2.3,-39.55),.026,alloy)
    beam((x,2.3,-41.7),(x,2.3,-38.7),.032,steel)
    canvas((x,2.28,-41.6),Z,1.55,1.75,'579c96')
enamel((13.67,2.22,-36),-X,3.44,.75,'+   A E G I S   +',ice)
light(12,-36,3,2.7,ice,1.22)
zone='abri'
canvas((87,2.71,19.58),X,2.46,2.36,'a95334',24)
canvas((92.56,2.71,19.58),X,2.9,2.36,'a95334',24)
for z in (11,18.75):
    sag((86.2,2.78,z),(95.91,2.81,z),.54,.013,ink)
    for i in range(9):
        x=86.85+i;y=2.78-.54*sin((x-86.2)/9.71*pi)
        lathe((x,y,z),Y,[(-.15,.035),(-.1,.065),(0,.031)],honey,6)
    light(91,z,4.8,2,honey,1.1)
enamel((95.68,2.28,15),-X,3.37,.68,'L E S   É P A R S',honey)
for o in [v for v in colliders if v['kind']=='bunk']:
    x,z=o['x'],o['z']
    for s in (-1,1):
        for t in (-1,1):
            beam((x+s*.99,0,z+t*.45),(x+s*.99,1.73,z+t*.45),.035,steel)
        beam((x+s*.99,1.73,z-.45),(x+s*.99,1.73,z+.45),.033,steel)
        for h in [.076,1.31]:
            beam((x-1.02,h,z+s*.45),(x+1.02,h,z+s*.45),.068,jade,.079)
    for k in range(10):
        beam((x-.92+k*.2,1.34,z-.45),(x-.92+k*.2,1.34,z+.45),.096,brass,.036)
    plate((x,1.43,z),1.92,.17,.86,'7d8870')
    plate((x-.62,1.55,z),.42,.09,.62,paper)
    for j in range(3):lathe((x+.54,1.57+j*.053,z),Z,[(-.34,.039),(-.28,.074),(.29,.074),(.34,.04)],'466280',10)
    for j in range(4):beam((x+.56,.35+j*.25,z+.45),(x+.98,.35+j*.25,z+.45),.02,steel)
    beam((x+.56,.12,z+.45),(x+.56,1.35,z+.45),.032,steel)
    light(x,z,1.86,2.1,honey,1.44)
# Poêle de fortune à double enveloppe et tuyau de fumée.
lathe((95.2,0,13),Y,[(.03,.28),(.09,.36),(.44,.36),(.53,.32),(.59,.24)],rust,14)
for i in [-1,0,1]:beam((94.83,.21+.08*i,12.86),(94.83,.21+.08*i,13.14),.018,honey)
sweep([(95.2,.53,13),(95.2,2.37,13),(95.42,2.59,13),(95.91,2.59,13)],ink,.105)
