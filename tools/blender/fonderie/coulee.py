zone='coulee'
# Collecteurs calorifugés et évents du four. La chute de métal du jeu reste dégagée.
for s in [-1,1]:
    for j in range(3):
        x=-12+s*(4.08+.81*j);z=5.56-j*2.52
        pipe([(-12+s*3.2,6+j*.7,z),(x,6+j*.7,z),(x,11.38+j*.64,z),(x+s*3,11.38+j*.64,z),(x+s*3,14.95,z)],.335,[rust,steel,ink][j])
        for h in (8.18,10.43):
            lathe((x,h,z),Y,[(-.07,.42),(0,.44),(.07,.39)],brass,12)
        beam((x,7.88,z+.345),(x,10.29,z+.345),.047,hot)
    pipe([(-12+s*1.14,1.22,18.96),(-12+s*1.14,1.22,9.12),(-12+s*1.14,3.55,9)],.083,rust)
    for i in range(9):
        z=9.33+i*1.13
        beam((-12+s*1.26,1.24,z),(-12+s*1.26,1.24,z+.76),.023,honey)
        bloom((-12+s*1.47,1.4,z),Y*1.9,Z*2.06,hot,1.08)
    for x in (-12+s*1.88,-12+s*3.88):
        light(x,13,2.1,7.72,hot,2.4)
    bloom((-12,4,9.48),X*6,Y*8,hot,1.2)
plaque((-12,8.94,9.4),Z,7.21,1.02,'C O U L É E    01',honey)
for x in [-15.4,-8.6]:beam((x,8.49,9.41),(x,10.38,7.67),.081,steel)
for z in [1,19,37,55]:
    for x,s in [(-29.56,1),(39.58,-1)]:
        rib((x,6.65,z),(x+6*s,12.42,z),(x+16*s,12.42,z),honey)
    girder((-29.5,12.65,z),(39.63,12.65,z),1.27,steel)
    for x in [-20,0,18,33]:
        for dx in [-2,2]:beam((x+dx,9.05,z),(x+dx,12.65,z),.032,black)
        fixture((x,9.13,z),X,4,ice if x>0 or z>31 else honey)
for x in [0,21]:
    for j in range(3):
        xx=x+(j-1)*.52
        pipe([(xx,11.36,-19.94),(xx,11.36,62.12),(xx,9.14,62.12),(xx,9.14,66)],.165,[black,steel,jade][j])
        for z in range(-16,65,10):
            lathe((xx,11.36,z),Z,[(0,.215),(.16,.215)],brass,8)
# Balisage sous les commandes. Largeur de voie conservée, bandes affleurantes.
for s in [-1,1]:
    for z in range(23,65,5):
        beam((s*2,.032,z),(s*2,.032,z+2.2),.081,ochre,.009)
        beam((s*2,.034,z),(s*2,.034,z+.44),.018,honey,.008)
    for h in [5.59,6.19]:beam((39.58,h,27.13),(39.58,h,32.87),.12,jade,.12)
plaque((39.46,5.91,30),-X,5.81,.94,'CHAÎNE    /    BR-11',ice)
# Le poste de Varenne est au-dessus de la nef.
zone='cabine'
for z in [44.64,51.36]:
    for k in range(3):
        x=-27.39+k*4.4
        if k!=1:sweep([(x,.14,z),(x,3.91,z),(x+.53,4.36,z)],brass,.135,.17)
    girder((-27.36,3.38,z),(-18.65,3.38,z),.85,jade)
    fixture((-22.6,3.31,z),X,3.3,ice)
plaque((-17.77,3.16,48),X,6.62,1.43,'C O N T R Ô L E',ice)
for z in [45.66,50.34]:
    beam((-17.74,2.44,z),(-18.8,4.45,z),.085,ink)
for z in [46.16,49.84]:
    beam((-17.98,4.57,z),(-8,.055,z),.052,ice)
    for i in range(10):
        beam((-17.88+i,4.54-i*.45,z-.13),(-17.88+i,4.54-i*.45,z+.13),.04,ochre)
light(-10,48,3.3,3.4,ice,1.38)
# Synoptique à aiguilles, relais et câblage sous plafond.
plaque((-27.68,6.64,48),X,5.94,.76,'VESPER     /     FOUR  01',honey)
for i in range(3):
    p=V((-27.71,5.84,46.6+i*1.4));plate(p,1.32,.78,.16,black,X)
    lathe(p+X*.09,X,[(0,.37),(.08,.33),(.1,.30)],brass,20)
    lathe(p+X*.18,X,[(0,.29),(.016,.29)],white,20)
    v=Y*cos(i-1)+Z*sin(i-1)
    beam(p+X*.215,p+X*.215+v*.26,.025,red)
    for j in range(7):
        a=(j-3)*.51;t=Y*cos(a)+Z*sin(a)
        beam(p+X*.202+t*.2,p+X*.202+t*.26,.011,black)
for z in (44.52,51.48):
    for k in range(2):
        pipe([(-27.51,5.03,z+.22*k),(-27.51,7.59,z+.22*k),(-18.46,7.59,z+.22*k),(-18.46,6.77,z+.22*k)],.082,[rust,jade][k])
    fixture((-23.2,7.49,z),X,4.4,ice)
# Frise au débouché de la rampe, visible depuis le bas et ancrée aux deux poutres.
for z in [45.23,50.77]:
    sweep([(-18.32,4.32,z),(-18.32,7.56,z),(-18.32,7.92,48)],steel,.14,.18)
    beam((-18.22,5.32,z),(-18.22,7.34,z),.03,ice)
plaque((-18.18,7.52,48),X,5.61,.777,'C A B I N E   /   01',ice)
