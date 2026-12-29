zone='moulin'
# Charpente ouverte de la salle des blés. Entrait rompu côté roue.
for z in [-32.83,-28.43,-23.13]:
    a=V((6,6.45,z));b=V((18,6.45,z));c=V((11.68,9.45,z))
    for p in ([a,b] if z!=-23.13 else [a,b-X*1.14]):
        beam(p-Y*1.25,p+Y*.5,.37,'#71472d',.38)
        beam(p,c,.36,'#885938',.39)
        beam(p-Y*.6,p.lerp(c,.47),.21,'#c38c46',.16)
        lathe(p,Y,[(-.33,.27),(-.21,.29),(-.08,.27)],brass,6)
    if z!=-23.13:
        beam(a,b,.35,'#513021',.4)
        beam(c,c-Y*3,.27,'#856141',.27)
    for x in [7,10,14,17]:
        ivy((x,6.44,z+.53),Z,1.35)
for x in [6,7.56,9.1,11.68,14.7,16.3,18]:
    y=9.51-abs(x-11.68)*.48
    beam((x,y,-33.5),(x,y,-22.75 if x<16.45 else -26.69),.23,'#9b704d',.29)
    for i in range(13):
        if random.random()>.43 or x>16 or (x>8 and i>6):continue
        z=-33.54+i*.85
        beam((x-.9,y+.22+( .45 if x<11.68 else -.45),z),(x+.9,y+.22+(-.45 if x<11.68 else .45),z),.15,'#895735',.74)
sag((6,6,-23),(16.76,6,-23),1.2,.045,ink)
for x,y,z in [(10.5,4.87,-22.44),(15.5,4.93,-22.45),(9,5.48,-30),(17.44,5.25,-28)]:
    p=V((x,y,z))
    beam(p,p-Y*.59,.034,ink);lantern(p-Y*.65,Z,flame,.89)
    if z<-23:beam(p,p+Y*(6.45-y),.032,ink)
# Tambour d'entraînement et courroies de la meule sur le pignon du fond
for x,y,r in [(10,4.47,1.36),(13,5.32,.82),(15.25,4,.65)]:
    p=V((x,y,-32.46))
    lathe(p,Z,[(-.35,.27),(.17,.33),(.21,.22),(.27,.18)],brass)
    for d in [0,.16]:
        ring=[p+Z*d+(X*cos(a*tau/32)+Y*sin(a*tau/32))*r for a in range(33)]
        sweep(ring,'#9b5e33',.114,.144)
    for i in range(20):
        u=X*cos(tau*i/20)+Y*sin(tau*i/20)
        if i%2==0:beam(p,p+u*r,.074,verdigris,.087)
        beam(p+u*r+Z*.09,p+u*(r+.16)+Z*.09,.093,brass,.135)
sweep([(9.9,5.92,-32.34),(13,6.22,-32.34),(15.68,4.65,-32.34)],black,.09,.19)
for z in [-31,-28,-25]:
    for s in [-1,1]:
        if z==-25 and s>0:continue
        x=6.48 if s<0 else 17.53
        beam((x,2.38,z),(x,6.7,z),.18,'#87542e',.23)
for i in range(83):
    herbs(rand(6,10.43) if i%2 else rand(15.75,18.1),rand(-22.8,-20.3),rand(.4,1.14))
# Le chemin d'eau traverse le vallon. Les consoles de visite reprennent le cintre des arches.
def viaduct(points,normal,exit=False):
    u=Y.cross(normal)
    for i,q in enumerate(points):
        p=V((q['x'],5.81,q['z']))+normal*1.16
        for sign in [-1,1]:
            a=p+u*.83*sign
            sweep([a-Y*1.3,a+Y*.18,a+Y*1.66+normal*.57],verdigris,.103,.155)
            beam(a+Y*1.66,a+Y*1.66+normal*.78,.153,copper,.116)
        if i%2==0 or exit:
            leaf(p+normal*.06,normal,.77,brass)
            lantern(p-Y*1.36+normal*.16,normal,opal if exit else flame,.87)
        if i:
            sag(last,p+Y*1.81,1.28,.046,black)
        last=p+Y*1.81
        for j in range(4):ivy(p+Y*rand(1.23,3.54)+normal*.12+u*rand(-.68,.7),normal,rand(.6,2.6))
zone='arches'
viaduct([q for q in colliders if q['kind']=='pier' and -20<q['x']<41],V((.068,0,.998)))
zone='cascade'
# La prise d'eau disparaît dans le calcaire. Les contreforts du déversoir sont taillés dans la falaise.
for x in [12,22.64]:
    p=V((x,2.5,-68.5))
    for dx in [-.48,.13,.61]:
        a=p+X*dx
        sweep([a+Z*1.3,a+Z*.26+Y*3,a-Z*.51+Y*9,a+Y*16-Z*1.42],'#706b50',.37,.59)
    for dy in [3.2,7.8,11.8]:
        a=p+Y*dy+Z*(.69-dy*.1)
        beam(a-X*1.15,a+X*1.15,.27,verdigris,.32)
        lantern(a+Z*.27,Z,opal,.85)
        ivy(a+Z*.18,Z,2.69)
    for j in range(8):ivy((x+rand(-3,2),rand(7,17),-68.7),Z,rand(1,3))
    bloom(p+Z*2+Y*.8,X*5,Y*2.7,ice,.65)
for x in [16,19,21]:
    bloom((x,3.14,-64.7),X*6,Y*2.85,ice,.58)
for i in range(78):
    herbs(rand(28.48,30.85),rand(-66.6,-53.5),rand(.65,1.45))
for j in range(12):
    ivy((23.1+j*.53,6.72+sin(j*.37),-67.99),Z,1.36)
