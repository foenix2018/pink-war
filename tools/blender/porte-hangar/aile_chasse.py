"""Alvéole du monoplace. Lancer grand_hall.py -- --chasse pour partager sa palette et sa cuisson."""
Z = 66.9
X = -23.2
# Dalles désolidarisées, joints sombres, roche ancrée derrière le cuvelage.
bloc('noir',-32.5,-14.24,-.35,-.025,60.3,73.5,0)
for i in range(5):
    for k in range(4):
        x,z=-32.25+i*3.6,60.5+k*3.2
        bloc('dalle',x+.01,x+3.59,-.18,0,z+.01,z+3.19,.01)
for side in [-1,1]:
    def bord(d):return Z+side*d
    paroi(lambda u,w,d:B(u,w,bord(6.6-d)),(-32.8,-14.35),(-.3,7.3),35,18,.48)
    for i in range(5):
        a=-32.4+i*3.6
        prisme('beton',[(bord(d),y)for d,y in [(6.34,0),(6,0),(6,.56),(6.16,1),(6.16,2),(6.34,2.2)]],'x',a,a+3.58,.025)
        for y in [2.4,2.59,2.78]:
            rond('clair' if y!=2.59 else 'jaune',bord(5.96),y,a,.064,'x',3.6,8,0)
        for y in (3.45,4.7):
            bloc('acier',a+1.6,a+2,y-.2,y+.2,*sorted([bord(5.95),bord(6.9)]),.035)
            rond('clair',a+1.8,y,min(bord(5.88),bord(6)),.09,'z',.12,6,0)
    # Conduite de service et flèches d'alignement au sol.
    for j in range(18):
        x=-31.7+j*.96
        peinture([(x,bord(4.32)),(x+.5,bord(4.32)),(x+.25,bord(4.63)),(x-.25,bord(4.63))],.011,'jaune')
    for j in range(8):
        x=-31.4+j*2.15
        bloc('acier',x,x+1.88,.001,.012,*sorted([bord(3.82),bord(4.01)]),.004)
        bloc('guide',x+.08,x+1.80,.012,.018,*sorted([bord(3.88),bord(3.94)]),0)
# Voûte et membrures, les jambages repoussent l'équipement hors des trajectoires des turbines.
bloc('beton',-32.6,-14.1,6.6,6.94,60.36,73.52,.04)
for x in [-31.7,-28.3,-24.7,-21.1,-17.5,-14.75]:
    for s in (-1,1):
        def arc(P,m,dx=.18):
            prisme(m,[(Z+s*d,y)for d,y in P],'x',x-dx,x+dx,.025)
        arc([(5.55,0),(6.47,0),(6.47,6.62),(-.02,6.62),(-.02,6.06),(4.18,6.06),(5.72,4.56),(5.72,.92)],'acier')
        arc([(5.55,0),(6.1,0),(6.1,1.36),(5.73,1.36),(5.55,.98)],'jaune',.21)
        arc([(5.70,4.46),(4.09,6.08),(4.59,6.08),(5.7,5.02)],'clair',.205)
        arc([(5.55,4.7),(4.46,5.79),(4.57,5.79),(5.55,4.81)],'lampe',.12)
        for y in (1.54,1.76,3.8):
            rond('clair',x,y,min(Z+s*5.67,Z+s*5.75),.057,'z',.08,6,0)
for s in (-1,1):
    for z in [Z+s*2.55,Z+s*3]:
        bloc('acier',-32.35,-14.46,5.86,6.21,z-.09,z+.09)
    for j in range(5):
        a=-31+j*3.55
        bloc('noir',a,a+1.92,5.74,5.95,Z+s*2.77-.35,Z+s*2.77+.35,.05)
        for d in [2.65,2.9]:
            bloc('lampe',a+.11,a+1.81,5.71,5.75,Z+s*d-.077,Z+s*d+.077,.01)
# Fond technique, déflecteur de souffle à ailettes et batteries de piste.
bloc('beton',-32.65,-32,0,6.68,60.48,73.36)
for z in [63,66.9,70.8]:
    prisme('acier',[(z+d,y)for d,y in [(-1.75,0),(1.75,0),(1.75,4.34),(1.29,4.8),(-1.29,4.8),(-1.75,4.34)]],'x',-32.1,-31.66,.055)
    bloc('noir',-31.67,-31.61,.62,3.5,z-1.42,z+1.42)
    for k in range(12):
        y=.7+k*.23
        prisme('clair',[(-31.66,y),(-31.43,y+.09),(-31.43,y+.16),(-31.66,y+.08)],'z',z-1.32,z+1.32,.014)
    bloc('guide',-31.68,-31.63,3.82,3.91,z-.96,z+.96,.01)
texte('B  0  3',-31.59,5.16,Z,.82,rot=math.pi/2,mat='lampe')
for s in [-1,1]:
    z=Z+s*5.15
    for i in range(2):
        x=-30.65+i*1.14
        prisme('acier',[(x+dx,y) for dx,y in [(-.48,0),(.48,0),(.48,1.84),(.29,2.08),(-.48,2.08)]],'z',z-.44,z+.44,.036)
        for h in (.28,.56,.84,1.12):bloc('clair',x-.39,x+.39,h,h+.09,z-.46,z+.46,.015)
        bloc('ecran',x-.32,x+.32,1.47,1.68,z-.465,z+.465,.02)
    tube('caoutchouc', [(-29.1,1,z),(-28.84,.12,z-s*.17),(-28.92,.05,z-s*.68),(-29.82,.05,z-s*.82),(-30.4,.15,z)],.048)
# Table d'inspection affleurante avec quatre empreintes et marquage de périmètre.
for i in range(48):
    a=math.tau*i/48
    for r,w,m,h in [(4.78,.115,'blanc',.012),(4.52,.045,'guide',.013)]:
        peinture([(X+k*math.cos(t),Z+k*.75*math.sin(t))for t,k in [(a,r),(a+.118,r),(a+.118,r-w),(a,r-w)]],h,m)
for s in (-1,1):
    for x in [-25.46,-21.15]:
        z=Z+1.08*s
        prisme('acier',[(x+dx,z+dz)for dx,dz in [(-.75,-.24),(-.55,-.44),(.65,-.44),(.75,-.17),(.75,.36),(-.75,.36)]],'y',.001,.022,.008)
for x in [-17,-15.7,-14.4,-13.1,-11.8,-10.5,-9.2]:
    peinture([(x+dx,Z+dz)for dx,dz in [(-.36,-.62),(-.11,-.62),(.4,0),(-.11,.62),(-.36,.62),(.14,0)]],.018,'jaune')
# Portique biseauté et cartouche lisible depuis l'axe du sas.
for s in [-1,1]:
    z=Z+5*s
    bloc('acier',-14.64,-13.94,0,5.57,z-.22,z+.22,.04)
    for i in range(6):
        y=.14+i*.28
        bloc('jaune' if i%2==0 else 'noir',-14.66,-13.91,y,y+.26,z-.23,z+.23,.008)
    bloc('guide',-13.95,-13.88,2.12,4.75,z-.051,z+.051,.013)
prisme('acier',[(61.51,5.4),(62.05,4.97),(71.75,4.97),(72.29,5.4),(72.29,6.44),(61.51,6.44)],'x',-14.55,-13.87,.05)
texte('SHAHEEN  C',-13.83,5.69,Z,.63,rot=math.pi/2,mat='lampe')
texte('AIR - AIR     /     AIR - SOL',-13.83,5.22,Z,.26,rot=math.pi/2,mat='guide')
for s in [-1,1]:
    texte('03',-13.83,5.56,Z+s*4.23,.62,rot=math.pi/2,mat='jaune')
# Guidage au débouché du laboratoire, bien avant le virage à droite.
texte('B03    SHAHEEN C',0,.024,57.04,.4,True,math.pi)
for dx in [0,-.55,-1.1]:
    peinture([(x+dx,58.14+z)for x,z in [(-.38,0),(0,-.47),(.19,-.47),(-.15,0),(.19,.47),(0,.47)]],.022,'guide')
