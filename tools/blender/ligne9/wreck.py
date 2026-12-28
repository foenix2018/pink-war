# Automotrice échouée sur la voie extérieure, vitrages disparus. Les baies traversent la caisse.
zone='quai'
train=next(o for o in colliders if o['kind']=='rame')
cx,cz=train['x'],train['z']
def rail(y,z,extent,w,h,c):beam((cx-extent,y,cz+z),(cx+extent,y,cz+z),w,c,h)
rail(-.39,0,10.86,2.77,.41,ink)
rail(-.14,0,10.81,2.96,.14,steel)
for s in [-1,1]:
    # Joues de caisse, baies ouvrantes et montants repliés.
    for y,h,c in [(.32,.93,jade),(.71,.21,paper),(.625,.053,brass),(2.09,.21,paper)]:
        rail(y,1.44*s,10.38,.13,h,c)
    for i in range(11):
        x=cx-10+2*i
        plate((x,1.42,cz+s*1.44),.3,1.35,.14,paper,s*Z)
        for t in [-1,1]:
            path=[(x,1.99,cz+s*1.505),(x+t*.81,1.99,cz+s*1.505),(x+t*.88,1.9,cz+s*1.505),(x+t*.88,.94,cz+s*1.505),(x+t*.8,.84,cz+s*1.505),(x,.84,cz+s*1.505)]
            sweep(path,ink,.029,n=5)
        if i not in (2,7):
            plate((x,.36,cz+s*1.13),1.75,.13,.5,'895338',-s*Z)
            plate((x,.59,cz+s*1.32),1.75,.46,.085,'b17143',-s*Z)
        else:
            for t in [-1,1]:
                plate((x+t*.59,.99,cz+s*1.49),1.13,2.15,.048,jade,s*Z)
                for j in range(4):beam((x+t*.89,.2+.064*j,cz+s*1.52),(x+t*.26,.2+.064*j,cz+s*1.52),.019,ink)
        if i%2==0:
            beam((x,.01,cz+s*.65),(x,2.27,cz+s*.65),.034,ochre)
            railY=1.94
            beam((x-1,railY,cz+s*.65),(x+1,railY,cz+s*.65),.032,brass)
    for x in [54,61,69,72]:
        beam((x-.59,2.09,cz+s*.48),(x+.59,2.09,cz+s*.48),.035,honey if x!=61 else ice)
    text((cx,.32,cz+s*1.515),'V E S P E R    /    09',.27,paper,s*Z)
    for x in [55,57,69,71]:
        lathe((x,-.99,cz+s*.81),s*Z,[(-.13,.37),(-.08,.46),(.09,.46),(.15,.36),(.21,.21)],rust,14)
    # Retour de capot et cabine, optiques à double réflecteur.
    x=cx+s*10.51
    plate((x,.34,cz),2.90,1.22,.81,jade,s*X,.32)
    plate((x,1.46,cz),2.91,1.52,.62,paper,s*X,.31)
    for t in [-1,1]:
        plate((x+s*.316,1.42,cz+.64*t),1.17,.92,.07,'0a1a22',s*X,.18)
        lathe((x+s*.39,.42,cz+t*.99),s*X,[(-.06,.22),(.015,.22),(.06,.17)],alloy,12)
        lathe((x+s*.451,.42,cz+t*.99),s*X,[(0,.13),(.017,.12)],honey if t==1 else white,12)
    enamel((x+s*.39,2.11,cz),s*X,2.14,.42,'09   ORME',honey)
    for i in range(4):
        beam((x+s*.41,.24+i*.082,cz-.57),(x+s*.41,.24+i*.082,cz+.57),.031,ink)
    beam((x+s*.45,-.08,cz-.97),(x+s*.45,-.08,cz+.97),.082,black)
    bloom((x+s*.51,.51,cz),Z*3.4,Y*1.47,honey,.78)
profile=[(-1.51,2.17),(-1.34,2.36),(-.86,2.47),(.86,2.47),(1.34,2.36),(1.51,2.17)]
for (u,y),(v,h) in zip(profile,profile[1:]):
    poly([(52.23,y,cz+u),(73.77,y,cz+u),(73.77,h,cz+v),(52.23,h,cz+v)],'76817b')
for x in [53,56,59,62,65,68,71,73]:
    sweep([(x,y,cz+u)for u,y in profile],steel,.037)
# Collecteurs et caillebotis de seuil.
zone='rue'
for z in [-86.87,-90.66]:
    for s in [-1,1]:
        beam((s*.05,4.212,z),(s*5.26,4.212,z),.31,ink,.022)
        for i in range(41):
            x=s*(.084+i*.128)
            beam((x,4.224,z-.13),(x,4.224,z+.13),.041,steel,.025)
        for d in [-.15,.15]:beam((s*.04,4.225,z+d),(s*5.27,4.225,z+d),.018,brass)
zone='halles'
for i,o in enumerate(b for b in colliders if b['kind']=='barrow'):
    x,z=o['x'],o['z']
    for s in [-1,1]:
        for t in [-1,1]:
            p=V((x+s*.67,.302,z+t*.91))
            lathe(p,X,[(-.095,.26),(-.06,.3),(.06,.3),(.095,.26)],black,12)
            lathe(p,X*s,[(.095,.21),(.13,.135)],brass,10)
            beam((p.x,.36,p.z),(p.x,1.12,p.z),.047,ink)
        for h in [.66,.82,.98]:
            beam((x+s*.72,h,z-1.26),(x+s*.72,h,z+1.26),.086,'936649',.133)
            beam((x-.71,h,z+s*1.23),(x+.71,h,z+s*1.23),.086,'8c5734',.133)
    for k in range(8):
        xx=x-.62+k*.176
        beam((xx,.56,z-1.29),(xx,.56,z+1.29),.159,'805238',.082)
    for j in range(12):
        xx=x+random.uniform(-.48,.48);zz=z+random.uniform(-.96,.96)
        lathe((xx,.62,zz),Y,[(0,.13),(.18,.18),(.39,.14),(.48,.07)],random.choice([rust,brass,jade]),9)
    light(x,z,2.1,2.2,honey,.6)
# Fragments des arcs de soutènement, câbles et fers à nu, à l'intérieur de la faille.
for i in range(21):
    x=random.uniform(57,75);z=random.choice([-31,-13])+random.uniform(-.48,.48)
    beam((x,-.81,z),(x+random.uniform(-1,1),random.uniform(-.36,.63),z+random.uniform(-.68,.68)),.49,steel if i%4==0 else '766554',.39)
for z in [-29.8,-25.5,-21,-15.2]:
    for s in [-1,1]:
        x=66+s*9.67
        sweep([(x,-.83,z),(x,.13,z),(x-s*.27,.44,z),(x-s*.74,.54,z),(x-s*2.7,.58,z+.28),(x-s*3.14,.96,z+.36)],rust,.041)
