# Une branche alterne rameaux et feuilles repliées selon sa direction.
def bough(p,d,l):
    if p.z>74 and d.z>0:
        l=min(l,1.58)
    tip=p+d*l+Y*rand(-.8,1.2)
    line=bend(p,p+d*l*.63+Y*1.44,tip,5)
    sweep(line,'#71452c',.086,n=5)
    u=Y.cross(d)
    for i in range(2,6):
        for s in [-1,1]:
            a=line[i];b=a+d*.91+u*s*rand(.64,1.67)-Y*rand(.2,1.9)
            col=pick(['~326446','~5a7437','~416a4b','~879841','~425932'])
            for j in range(7):
                m=a.lerp(b,j/7)+Y*.37*sin(j*.375);w=u*rand(.1,.45)
                e=m+d*.6-Y*rand(.32,.68)
                poly([m-w,m+w+Y*.14,e+w*.79,e-w*.79],col)
                poly([m,m-u*s*.43,m-u*s*.51-Y*rand(.37,.78),m-Y*.47],col)
def linden(p,r):
    rays=[X*cos(tau*j/10)+Z*sin(tau*j/10)for j in range(10)]
    rows=[]
    for h,k in [(-.26,1.64),(.5,1.08),(1.2,.94),(2.65,.96),(3.8,.85),(5.8,.59),(9,.18)]:
        rows.append([p+v*r*k*rand(.82,1.14)+Y*h+Z*max(h-4,0)*.1 for v in rays])
    skin(rows,'#795134')
    for j in range(0,10,2):
        a,b,c=[rows[i][j] for i in [1,2,4]]
        end=p+rays[j]*r*rand(2,3.3)-Y*.04
        poly([end,a+.24*rays[j-1],b,a-.24*rays[j-1]],'#615032')
        sweep(bend(c,c+rays[j]*.5+Y*1.65,c+rays[j]*2.7+Y*2.7,3),'#684636',r*.37,n=5)
        bough(c+Y*rand(.26,1.8),rays[j],rand(2.6,5.4))
        bough(c+Y*rand(2.6,4.1),rays[j-1],rand(2.5,4.41))
def herbs(x,z,h=1):
    p=pt(x,z,-.11)
    for j in range(8):
        a=j*2.399
        d=V((cos(a),0,sin(a)));u=Y.cross(d)
        col=pick(['~729240','~91a84a','~327050','~3e7453','~808535'])
        q=p+d*rand(.06,.22);m=q+Y*rand(.28,.65)*h+d*.32
        e=m+d*.47-Y*.25*h
        poly([q-u*.08,q+u*.08,m+u*.19,m-u*.19],col);poly([m-u*.19,m+u*.19,e+u*.16,e-u*.16],col)
    if random.random()<.23:
        a=p+Y*.74*h
        sweep([p,a], '~668156',.015,n=3)
        for i in range(5):
            q=a+Y*.069*i
            poly([q,q+X*.09-Y*.044,q+X*.06+Z*.1-Y*.12,q+Z*.07],pick(['~ffaa8a','~ffe7ae','~ffab57']))
zone='lisiere'
for s in [-1,1]:
    p=V((-84.25+s*4,1.54,82))
    lathe(p,Y,[(-.33,.29),(.34,.33),(.52,.205),(2.31,.16),(2.51,.21),(3.65,.14),(3.75,.28),(4,.28),(4.1,.07)],verdigris,10)
    lantern(p+Y*2.62+Z*.32,Z,flame,1.19)
    for i in range(3):
        q=p+Y*(2.52+.24*i)
        sweep(bend(q,q+Y*1.42-X*s*.41,p+Y*4-X*s*(1.9-.5*i)),brass,.058)
    ivy(p+Y*3.94+Z*.19,Z,1.38)
arch((-88.25,5.3,82),(-80.25,5.3,82),1,verdigris,flame)
sag((-99,4.1,82),(-88.25,5.4,82),.61,.045,ink)
sag((-80.25,5.4,82),(-61,4.5,82),.96,.045,ink)
enamel((-84.25,5.39,82.08),Z,5.78,.78,'L E S   S O U R C E S',white)
leaf(V((-84.25,6.52,82.24)),Z,.68,honey)
for x in [-96,-92,-77,-71,-66]:
    p=pt(x,82,2.4)
    lantern(p,Z if x<-80 else -Z,flame,.71)
for i in range(77):
    herbs(rand(-97,-88.5) if i%2 else rand(-80,-63),rand(78,84.6))
# Patins du rack sur le pavillon du fourgon. Les optiques du véhicule restent éteintes.
for x in [-72.83,-69.84]:
    z=90.5+.203*(x+72)
    p=V((x,4.76,z))
    for side in [-1,1]:
        a=p+V((.15,0,-.735))*side
        lathe(a,Y,[(-.29,.19),(-.13,.14),(.02,.081)],black,8)
    beam(p+V((.21,0,-1.04)),p-V((.21,0,-1.04)),.075,verdigris,.13)
for dz in [-.54,-.22,.19,.56]:
    a=V((-72.83,4.84,90.34+dz))
    beam(a,a+V((2.99,0,.607)),.055,steel,.078)
for x in [-72.73,-69.94]:
    a=V((x,4.82,90.5+.203*(x+72)))
    sweep([a-Z*.81,a-Z*.66+Y*.29,a+Z*.65+Y*.29,a+Z*.79],copper,.054)
for j,b in enumerate(q for q in colliders if q['kind']=='tilleul'):
    x=b['x'];z=b['z'];zone='bois%02d'%(j//5)
    p=pt(x,z)
    linden(p,b['hx'])
    if j in [2,5,10,13,16,19,23,25]:
        n=Z if z>35 else -X
        q=p+Y*2.12+n*(b['hx']+.12)
        lantern(q,n,flame,.78);leaf(q-Y*.74,n,.24,brass)
    for i in range(10):herbs(x+rand(-1.75,1.75),z+rand(-1.75,1.75),rand(.62,1.55))
for i,(a,b) in enumerate(zip(trail[1:7],trail[2:8])):
    zone='bois%02d'%i
    v=V((b[0]-a[0],0,b[1]-a[1]));d=Y.cross(v.normalized())
    for j in range(70 if i!=5 else 14):
        q=V((a[0],0,a[1]))+v*rand(0,1 if i!=5 else .22)+d*pick([-1,1])*rand(1.84,4.72)
        herbs(q.x,q.z,rand(.46,1.24))
zone='gue'
# Frein de treuil, contreventement et feu de rive
for s in [-1,1]:
    x=-14+s*.51
    sweep([(x,2.14,7.23),(x,3.58,7.29),(x,3.84,7.5),(x,3.84,7.83)],verdigris,.102,.107)
    lantern((x,3.99,7.58),Z,opal,.43)
sweep([(-14.59,3.82,7.63),(-14,4.05,7.63),(-13.41,3.82,7.63)],brass,.079,.153)
leaf(V((-14,3.82,7.8)),Z,.23,white)
for i in range(140):
    x=pick([-34,-15])+rand(-1.8,1.54);z=rand(1.3,15)
    if abs(z-7) > 2.2:herbs(x,z,rand(.7,1.88))
