# Vesper-Nord. Marquise et virole de la porte monumentale, repère P-0.
zone='voie'
for s in (-1,1):
    for i in range(3):
        q=3.36+i*.32
        path=[(s*q,.05,66.39),(s*q,5.74,66.39),(s*(q-.29),6.37,66.39),(s*(q-1.11),6.82,66.39),(0,6.82,66.39)]
        sweep(path,steel if i!=1 else honey,.22,.21)
    for x in (6.6,14,22,29):
        pipe([(s*x,12.76,66.29),(s*x,8.41,66.6),(s*(x+.72),7.69,66.61),(s*(x+3.16),7.69,66.6)],.24,jade)
    for i in range(8):
        x=s*(6.36+i*.73)
        plate((x,4.21,66.32),.58,5.87,.18,ink if i%2 else rust)
        beam((x,2.07,66.47),(x,6.37-i*.21,66.47),.038,honey)
    for x in [s*4.52,s*11.74]:
        sweep([(x,7.44,66.33),(x,7.44,70.67),(x,7.84,71.22),(x,8,66.34)],black,.24,.21)
        beam((x,9.98,66.37),(x,7.63,70.3),.054,alloy)
    plaque((s*14.14,4.43,66.59),Z,4.37,5.2,'06',honey)
    fixture((s*7.72,7.19,69.3),X,5.96,ice)
    light(s*3,67.1,2.1,5.32,honey,1.56)
for i in range(13):
    beam((-12,7.61,66.56+i*.35),(12,7.61,66.56+i*.35),.32,steel,.12)
plaque((0,8.21,71.12),Z,18.3,1.94,'V E S P E R    /    N O R D',white)
plaque((0,10.65,66.43),Z,15.4,1.55,'F O N D E R I E     P - 0',honey)
for i in range(3):
    pipe([(-29,11.87+i*.57,66.56),(17,11.87+i*.57,66.56),(19,10.82+i*.57,66.56),(84,10.82+i*.57,66.56)],.21,[rust,steel,ink][i])
for i in range(16):
    x=-27+i*7.6
    sweep([(x,10.41,66.23),(x,10.41,67),(x,13.43,67),(x,13.43,66.27)],brass,.063,.078)
# Caténaire. Pieds indépendants derrière la voie de fret, hors du gabarit des wagons.
for x in [-25,-11,5,21,35]:
    sweep([(x,-.36,100.54),(x,7.36,100.54),(x,8,99.9),(x,8,89.3),(x,7.72,88.6)],ink,.2,.24)
    beam((x,4.58,100.54),(x,8,90.23),.092,steel)
    lathe((x,0,100.54),Y,[(-.29,.43),(.23,.41),(.45,.24),(1.2,.173)],steel,8)
    for y in (3.83,4.16,6.1,7.2):
        lathe((x,y,100.54),Y,[(0,.18),(.05,.203),(.12,.18)],brass,8)
    for dx in [-.15,.15]:
        beam((x+dx,.34,100.55),(x+dx,4.58,100.55),.038,black)
    beam((x,6.07,100.53),(x,8,95.3),.055,alloy)
    for z in [91.2,94.82]:
        lathe((x,7.98,z),-Y,[(0,.08),(.24,.08),(.32,.23),(.39,.09),(.45,.22),(.54,.075),(.78,.08)],paper,8)
    fixture((x,7.8,90),Z,1.67,honey)
    if x<35:
        for z in [91.2,94.82]:sag((x,7.2,z),(x+(14 if x in [-25,21] else 16),7.2,z),.39,.036,black)
for y in [4.6,5.58]:beam((-30,y,80.99),(-30,y,87.04),.13,jade,.2)
plaque((-29.87,5.09,84),X,5.88,1.01,'PARC   /   TRI',ice)
for z in [81.19,86.81]:
    sweep([(-30,.12,z),(-30,5.92,z),(-30,6.61,84)],ink,.2,.22)
    beam((-29.89,.3,z),(-29.89,4.43,z),.048,ice)
light(-30,84,5.8,3,ice,1.3)
# La grue de tri est portée aux extrémités par les massifs de la presse et de la clôture.
zone='ferraille'
for x in [-58.12,-53.88]:
    beam((x,3.8,62),(x,10.6,62),.4,ink,.38)
    beam((x,4.31,61.76),(x,9.37,61.76),.053,honey)
    girder((x,9.18,62),(x,9.18,96),1.25,steel)
    beam((x,0,96),(x,10.58,96),.41,steel,.41)
for z in (62,74,95.95):
    girder((-58.25,9.18,z),(-53.75,9.18,z),1.22,brass)
    fixture((-56,9.06,z),X,3.68,honey)
plaque((-56,5.55,61.68),-Z,4.84,1.16,'PRESSE  03',honey)
for i in range(4):
    a=i*pi/2;u=Z*cos(a)+X*sin(a)
    c=V((-56,6.31,74))
    beam(c+u*.88,c+u*.66+Y*2.9,.05,black)
    sweep([c+u*.41,c+u*1.23-Y*.61,c+u*1.49-Y*1.43,c+u*.72-Y*2.24],ochre,.25,.35)
    beam(c+u*.57-Y*.05,c+u*1.21-Y*1.26,.085,alloy)
lathe((-56,6.27,74),Y,[(0,.7),(.16,.88),(.53,.73),(.63,.48),(.82,.48)],ink)
for j in range(5):
    x=-91+12*j
    for z in (30,96):
        beam((x,.2,z),(x,5.77,z),.21,ink,.23)
        fixture((x,5.55,z+(.32 if z==30 else -.32)),X,3.37,ice)
    sag((x,5.6,30),(x+12,5.6,30),1.09,.043,black)
# Traces d'impact sous le grappin.
light(-56,74,4,5,honey,1.2)
