# Travée d'expédition, marquage de rebut à la verticale des morceaux récupérables.
zone='quai'
for z in [-80,-70,-60,-50]:
    girder((-95.6,7.62,z),(-60.39,7.62,z),.89,ink)
    for x in [-90,-81,-72,-63]:fixture((x,7.41,z),X,4,ice)
for x in [-76,-72]:
    sweep([(x,8.61,-74),(x,7.28,-74),(x,7.28,-54),(x,8.61,-54)],ochre,.34,.31)
    for z in [-65.4,-62.6]:
        beam((x,7.12,z),(x,4.52,z),.046,steel)
        lathe((x,4.31,z),Y,[(0,.27),(.17,.28),(.31,.1),(.48,.098)],ink)
        lathe((x,4.29,z),Y,[(0,.225),(.07,.225)],lime)
        bloom((x,4.24,z),X*1.2,Y*1.35,lime)
        light(x,z,2.13,2.68,lime,.85)
    beam((x,4.68,-65.4),(x,4.68,-62.6),.089,brass,.13)
plaque((-74,4.68,-65.4),Z,4.18,.75,'REBUT    /    NX - 1',honey)
plaque((-72,4.68,-64),X,3.04,.75,'REFONTE',honey)
for s in [-1,1]:
    x=-74+s*1.81
    for j in range(10):
        p=V((x,.024,-65.42+j*.29))
        poly([p,p+X*.25+Z*.09,p+X*.25+Z*.23,p+Z*.14],ochre)
    beam((-75.81,.021,-64+s*1.55),(-72.81,.021,-64+s*1.55),.024,honey)
light(-74,-64,2.3,2.6,honey,1.32)
for j,b in enumerate(b for b in colliders if b['kind']=='container-stack'):
    for n in [Z,-Z]:
        p=V((b['x'],4,b['z']))+n*1.36
        enamel(p,n,3.8,1,'VSN    /    %03d'%(106+j),white,rust)
    for n in [X,-X]:
        p=V((b['x'],2.61,b['z']))+n*3.056
        for s in [-1,1]:
            q=p+Z*.92*s
            beam(q-Y*2.35,q+Y*2.35,.052,brass)
            beam(q+Y*1.53,q+Y*2.24,.034,honey)
        plaque(p,n,1.69,.55,'Q - %02d'%j,white)
# Fourgon de secours. Cabine blindée, trains de roulement et cellule sanitaire à volet.
o=V((-85.25,0,-65.35))
def coach(profile,width,c):
    skin([[o+X*x+Y*y+Z*z for x,y in profile] for z in [-width,width]],c)
coach([(-4.39,.81),(-3.85,.54),(3.78,.54),(4.18,.86),(3.71,1.13),(-4.03,1.16)],1.26,black)
coach([(-4.18,1.05),(-4.16,1.86),(-3.43,2.01),(-2.87,2.97),(-1.3,3.09),(-1.19,1.05)],1.39,jade)
coach([(-1.21,.95),(-1.21,3.12),(-.98,3.33),(3.52,3.33),(3.83,3.05),(3.83,.95)],1.43,paper)
plate(o+X*3.87+Y*2.03,2.49,2.14,.14,ink,X)
for i in range(9):plate(o+X*3.954+Y*(1.21+.219*i),2.25,.182,.046,steel,X)
plate(o+X*4+Y*2.1,1.76,.51,.054,black,X)
text(o+X*4.033+Y*2.1,'AEGIS',.29,lime,X,1.44)
plate(o+X*4+Y*.72,2.93,.31,.52,black,X)
for s in [-1,1]:
    n=Z*s
    for x in [-2.82,1.25,2.77]:
        a=o+X*x+Y*.624+n*1.12
        lathe(a,n,[(-.24,.46),(-.19,.603),(.32,.628),(.42,.54),(.43,.39)],black,18)
        lathe(a,n,[(.42,.39),(.447,.365),(.46,.19),(.498,.167)],steel,12)
        sweep([a+X*(cos(t)*.77)+Y*(sin(t)*.77)+n*.363 for t in [i*pi/8 for i in range(9)]],ink,.14,.22)
        for j in range(6):
            angle=tau*j/6
            lathe(a+n*.47+(X*cos(angle)+Y*sin(angle))*.24,n,[(0,.042),(.038,.044)],brass,6)
    a=o+n*1.455
    plate(a+X*1.28+Y*1.69,4.86,.34,.04,jade,n)
    plate(a+X*.74+Y*2.47,1.68,.78,.045,ink,n)
    text(a+X*.74+Y*2.47+n*.03,'AEGIS',.42,white,n,1.49)
    for w,h in [(1.07,.32),(.32,1.07)]:plate(a+X*2.63+Y*2.44,w,h,.14,red,n)
    poly([a+X*x+Y*y for x,y in [(-3.21,2.04),(-2.73,2.83),(-1.59,2.86),(-1.6,2.04)]],black)
    beam(a-X*3+Y*1.82,a-X*1.49+Y*1.82,.043,brass)
    p=o+X*3.91+n*1.31
    for c,y in [(hot,1.38),(honey,2.83)]:
        plate(p+Y*y,.18,.43,.14,c,X)
        bloom(p+Y*y+X*.093,Z*.91,Y*1.14,c,1.14)
    lathe(o+X*3.5+Y*3.3+n*1.1,Y,[(0,.14),(.21,.14),(.28,.11)],ice)
    light(p.x,p.z,2.7,1.5,hot,1.1)
    beam(p+Y*1.76,p+Y*2.5,.051,alloy)
    plate(o-X*4.2+Y*1.53+n*.96,.61,.24,.14,white,-X)
    light(-89.5,-65.35+s,4,1.9,white)
poly([o+X*x+Y*y+Z*z for x,y,z in [(-3.44,2.11,-1.23),(-3.44,2.11,1.23),(-2.99,2.87,1.23),(-2.99,2.87,-1.23)]],black)
fixture(o+X*3.97+Y*3.13,Z,2.56,lime)
for z in [-67.8,-62.9]:
    beam((-91,.027,z),(-77,.027,z),.034,jade)
    beam((-91,5.31,z),(-91,7.66,z),.072,steel)
plaque((-91,5.46,-65.35),X,6.1,1.26,'SORTIE    /    04',lime)
