zone='halles'
# Échoppes suspendues aux poutres, sans pied dans les lignes de tir.
for i,o in enumerate(b for b in colliders if b['kind']=='stall'):
    x,z=o['x'],o['z'];h=2.83+.18*(i%3)
    c=[red,jade,'be6a2c','377397'][i%4]
    for s in [-1,1]:
        beam((x+s*1.72,h,z),(x+s*1.72,8.94,z),.025,ink)
        beam((x+s*1.72,h-.34,z-1.11),(x+s*1.72,h-.34,z+1.11),.042,steel)
    beam((x-1.79,h,z),(x+1.79,h,z),.059,brass)
    for k in range(10):
        a=x-1.8+.36*k;b=a+.36
        for s in [-1,1]:
            col=c if k%3!=0 else paper
            poly([(a,h,z),(b,h,z),(b,h-.36,z+s*1.11),(a,h-.36,z+s*1.11)],col)
            poly([(a,h-.36,z+s*1.11),(b,h-.36,z+s*1.11),(b,h-.57,z+s*1.11),(a+.18,h-.64,z+s*1.11),(a,h-.57,z+s*1.11)],col)
    beam((x-1.5,h-.45,z),(x+1.5,h-.45,z),.035,honey)
    light(x,z,2.4,2.8,honey,1.15)
# La travée cède au centre. Les deux tronçons plongent dans le bassin, pas dans les allées.
for j,z in enumerate([-27,-17]):
    for s in [-1,1]:
        a=V((66+s*25,7.77,z));b=V((66+s*10,7.77,z))
        for d in [0,.83]:beam(a+Y*d,b+Y*d,.23,jade,.24)
        for k in range(6):beam(a.lerp(b,k/6)+Y*(k%2*.83),a.lerp(b,(k+1)/6)+Y*((k+1)%2*.83),.06,brass,.086)
        end=V((66+s*(3.28+j),-.65,z+s*(1+j)))
        for d in [0,.84]:
            beam(b+Y*d,end+X*s*d,.21,steel,.24)
        for k in range(9):beam(b.lerp(end,k/9)+(Y+X*s)*(.4*(k%2)),b.lerp(end,(k+1)/9)+(Y+X*s)*(.4*((k+1)%2)),.09,rust)
        for k in range(3):sag(b+X*k*.4,end+X*k*.24,1+k*.59,.046,black)
        beam(b-V((0,.24,0)),end.lerp(b,.22)-Y*.14,.045,ice)
        light(b.x,z,3.8,4,ice,1.05)
    sag((55,7.9,z),(77,7.9,z),5.64,.045,red)
for x,z,n in [(52,-20,-X),(80,-20,-X),(52,-44,Z),(64,0,-Z),(88,0,-Z)]:
    p=V((x,4.76,z))+n*.57
    enamel(p,n,2.43,3.42,'9',honey,jade)
    light(x,z,2.8,2.8,honey,1.22)
zone='quai'
# Portiques de caténaire avec isolateurs, plaques émaillées et double horloge.
for x in [34,46,58,70,82,92]:
    for s in [-1,1]:
        path=[(x,7.64,48+s*3.1),(x,6.52,48+s*3.1),(x,5.91,48+s*2.85),(x,5.45,48+s*2.23),(x,5.45,48)]
        sweep(path,jade,.22,.21)
        beam((x,5.37,48+s*.24),(x,5.37,48+s*2.13),.04,ice)
        for k in range(4):lathe((x,5.23-.13*k,48+s*1.51),Y,[(-.095,.055),(-.035,.152),(0,.14)],paper,8)
    light(x,43,3.8,3.2,ice,1.35)
for s in [-1,1]:
    beam((30,4.78,48+s*1.51),(94,4.78,48+s*1.51),.038,brass)
for x in [40,52,64,76]:
    for n in [X,-X,Z]:
        enamel(V((x,2.36,32))+n*.59,n,1,1.73,'9',white,jade)
    light(x,32,1.8,3,ice,1.1)
for x in [38,56,74,89]:
    for z in [39,41.9]:
        beam((x,4.29,z),(x,7.7,z),.04,brass)
    for s in [-1,1]:
        enamel((x+s*.08,3.94,40.5),X*s,4.9,.97,'09   /   O R M E',honey)
    light(x,40,2.13,3.9,honey,1.24)
for s in [-1,1]:clock((66+s*.18,4,36),s*X,.77)
beam((66,4,36),(66,7.35,36),.065,steel)
zone='tunnel'
# Nappes de puissance au-dessus de la cote de submersion et repères de maintenance.
for k,c in enumerate([red,ink,brass]):
    beam((-59.84,2.05+k*.2,37.7),(29.88,2.05+k*.2,37.7),.078,c)
for i,x in enumerate(range(24,-60,-8)):
    sweep([(x,1.91,37.79),(x,1.91,37.57),(x,2.59,37.57),(x,2.59,37.8)],steel,.035,.065)
    enamel((x,1.33,34.28),Z,1.36,.62,'P9  /  %02d'%(i+1),honey)
    light(x,34.49,2.1,1.9,honey,.69)
zone='pompes'
# Cols de cygne reliés au collecteur, brides, chemins de levage et tiges de suspension.
for i,z in enumerate([26,36,46]):
    for s in [-1,1]:
        x=-86+s*.82
        sweep([(x,3.53,z),(x,6.4,z),(x-.16,7.1,z),(x-.65,7.58,z),(x-1.31,7.8,z),(-90.7,7.8,z),(-91.42,8.1,z),(-91.7,8.8,z),(-91.7,12.92,z)],jade if s==1 else rust,.47,n=14)
        for y in [4.23,6.24]:
            lathe((x,y,z),Y,[(-.25,.48),(-.14,.57),(-.1,.65),(.1,.65),(.14,.57),(.25,.48)],steel,16)
            for k in range(8):
                t=tau*k/8
                beam((x+.57*cos(t),y-.15,z+.57*sin(t)),(x+.57*cos(t),y+.15,z+.57*sin(t)),.06,brass)
        lathe((x,5.25,z),Y,[(-.08,.48),(.08,.48)],ice)
    enamel((-84,7.32,z),X,4.82,1.71,'P9  /  0'+str(i+1),honey)
    for s in [-1,1]:beam((-84,8.16,z+s*2),(-84,13.81,z+s*2),.055,steel)
    light(-84,z,4.75,4.6,ice,1.43)
    light(-90,z,3.7,4,honey,1.26)
for x in [-89,-74,-65]:
    for h in [9.56,11.44]:beam((x,h,20.2),(x,h,51.8),.39,ochre,.31)
    for i in range(14):
        z=20.24+i*2.25
        beam((x,9.56+1.88*(i%2),z),(x,9.56+1.88*((i+1)%2),z+2.25),.15,rust,.16)
    for z in [24,36,48]:
        beam((x,9.36,z-2),(x,9.36,z+2),.073,honey)
        beam((x,11.4,z),(x,14,z),.12,steel)
        light(x,z,3.74,4.35,honey,.71)
zone='sas'
for z in [64.36,77.64]:
    for x in [-88,-81,-74,-66]:
        sweep([(x,.22,z),(x,6.7,z),(x+1,7.69,z),(x+3,7.69,z)],rust,.18,n=11)
        for y in [1.32,3.81,6.46]:lathe((x,y,z),Y,[(-.12,.18),(-.08,.27),(.08,.27),(.12,.18)],brass,10)
        beam((x,2.8,z),(x,5.8,z),.194,honey)
        light(x,z,2.6,3.8,honey,1.12)
enamel((-89.62,5.5,71),X,8.24,2.1,'É C L U S E   /   9',ice)
light(-88,71,3.6,4,ice,1.65)
zone='voie'
ribs('voie',True,72,[-60,-56,-52,-48,-44,-41],4,4.1,ice)
for z in (68.44,75.56):
    for x in [-59,-51,-43]:
        sag((x-2,3.83,z),(x+2,3.83,z),.64,.083,black)
        beam((x-1.77,.66,z),(x+1.77,.66,z),.047,ice)
        light(x,z,2,2,ice,.87)
zone='chambre'
# JANUS : faisceaux de refroidissement et couronne de distributeurs radiaux.
for i in range(12):
    a=tau*i/12;v=X*cos(a)+Z*sin(a);u=Y.cross(v)
    p=V((-10,0,80))
    path=[p+v*r+Y*y for r,y in [(2.35,4.41),(3,4.41),(3.54,4.83),(3.74,5.52),(3.74,7.97),(4.33,8.81),(5.4,9.25),(9.46,9.25),(10.46,9.64),(11.52,11.95)]]
    sweep(path,steel,.57,.67)
    for s in [-1,1]:sweep([j+u*(s*.38) for j in path],phase if i%2 else ice,.063)
    for h,r in [(4.34,3.19),(8.2,3.92),(9.25,8)]:
        lathe(p+v*r+Y*h,Y,[(-.51,.45),(-.34,.66),(.34,.66),(.51,.45)],ink,10)
        lathe(p+v*r+Y*h,Y,[(-.09,.68),(.09,.68)],phase,10)
    q=p+v*5;light(q.x,q.z,3.25,3.25,phase,.89)
    q=p+v*10;light(q.x,q.z,2.4,2.4,ice,.73)
for x,z,n,org in [(-34,95.57,-Z,'H E L I X'),(14,60.43,Z,'O R D R E')]:
    enamel((x,4.24,z),n,7.81,2.48,org,ice)
    for s in [-1,1]:
        for j in range(3):
            xx=x+s*(4.12+j*.4)
            beam((xx,.2,z),(xx,10.65,z),.15,jade)
            beam((xx,1.14,z+n.z*.16),(xx,8.13,z+n.z*.16),.036,ice)
    light(x,z,5,5,ice,1.67)
zone='orme'
# Synoptique du poste et liaisons au pupitre.
for j in range(3):
    x=26+j*6.6
    enamel((x,2.22,76.32),Z,6.37,1.45,['09   HALLES','P9   /   ORME','09   ÉCLUSE'][j],ice)
    for i in range(8):
        xx=x-2.73+i*.78
        beam((xx,.51,76.38),(xx,.51+.74*random.random(),76.38),.06,hot if i%4==0 else honey)
    light(x,77,2.92,3.3,ice,1.32)
for x in [29.5,31,33,34.6]:
    beam((x,2.28,84.36),(x,3.61,84.36),.031,steel)
    enamel((x,2.31,84.37),Z,1.45,.49,['P9','SAS','09','ORME'][[29.5,31,33,34.6].index(x)],honey)
    light(x,85,1.8,1.8,honey,.7)
zone='cerbere-arena'
for x in [57.13,63.14,69.14,75.15]:
    for s in [-1,1]:
        sweep([(x,2.42,81.5+s*11.52),(x,4.39,81.5+s*11.52),(x,6.09,81.5+s*9.15),(x,6.09,81.5+s*5.2)],ochre,.47,.35)
        beam((x,4.26,81.5+s*11.4),(x,5.88,81.5+s*9.15),.067,hot)
        light(x,81.5+s*10,2.95,4.41,hot,.88)
enamel((80.64,3.39,81.56),-X,11.8,2.9,'C E R B È R E',honey)
light(79,81,4.25,5,hot,1.29)
zone='cabine'
for s in [-1,1]:
    z=86+s*3.71
    for h in [.66,.97,2.52]:
        sweep([(44.3,h,z),(49.25,h,z),(49.68,h,z-s*.43),(49.68,h,z-s*1.42)],brass if h<2 else honey,.042)
    light(47,z,2.6,2.8,honey,.87)
enamel((49.68,2.28,86),-X,3.31,.53,'BAS-NIVEAUX',ice)
light(49,86,1.8,1.86,ice,.91)
