# Trois portiques de soudage indépendants au-dessus du défilement des BR-11.
zone='chaine'
for i,z in enumerate([44,28,12,-4]):
    girder((40.24,10.8,z),(95.72,10.8,z),1.06,brass)
    for s in [-1,1]:
        x=68+s*6.4;w=z+(6 if s==1 else 0)
        sweep([(x,3.37,w),(x,6.93,w),(x-.72*s,7.91,w),(68,7.91,w)],ink,.68,.79)
        sweep([(x,4.06,w+.38),(x,6.93,w+.38),(x-.72*s,7.91,w+.38),(68,7.91,w+.38)],ochre,.095,.16)
        for k in [-1,1]:
            pipe([(x+k*.21,3.04,w),(x+k*.21,9.3,w),(x+k*.21,10.13,w-.76),(x+k*.21,10.13,w-3)],.095,rust)
        for y in [4.23,6,6.25,6.5]:beam((x-.32,y,w+.41),(x+.32,y,w+.41),.043,honey)
        # Aimants et bras de contrôle suspendus
        lathe((68,7.54,w),-Y,[(0,.69),(.2,.73),(.32,.54),(.71,.51),(.77,.43),(.91,.42),(1,.23)],steel,12)
        lathe((68,6.96,w),Y,[(0,.535),(.09,.535)],ice,12)
        fixture((68,6.35,w),X,3.82,ice)
        light(x,w,4.3,3,honey,1.12)
        if s==1:continue
        for sign in [-1,1]:
            plaque((x+sign*.38,5.31,w),X*sign,1.22,1.27,'%02d'%(i+1),honey)
    for x in (47,59,80,89):fixture((x,10.66,z),X,4.56,ice)
    for s in [-1,1]:
        a=68+2*s
        # Fentes chauffantes intégrées aux bords du convoyeur.
        for j in range(6):
            zz=z+j*1.82
            if zz>50:break
            beam((a,.92,zz),(a,.92,zz+1.61),.043,hot)
        bloom((a,.97,z+2),Z*7.75,Y*2,hot)
for x in [61.6,74.4]:
    for k in range(2):
        pipe([(x+.45*k,10.83,-20),(x+.45*k,10.83,65.66)],.17,ink if k else jade)
for z in [-6,14,34,54]:
    for s,x in [(1,40.46),(-1,95.54)]:
        rib((x,5.71,z),(x+s*4,11.17,z),(x+s*9.39,11.17,z),ice)
plaque((68,9.1,52.4),Z,11.72,1.94,'B R - 1 1    /    03',honey)
for x in [62.74,73.26]:beam((x,8.6,52.4),(x,10.85,50),.086,steel)
for i,x,z in [(1,50,60),(2,95,46),(3,50,-14)]:
    for s in [-1,1]:
        zz=z+s*1.23
        pipe([(x,2.33,zz),(x,5.43,zz),(x,6.13,zz+.31*s),(x,9.31,zz+.31*s),(x,13.94,zz+.31*s)],.113,jade)
        beam((x-.125,2.53,zz),(x-.125,5.13,zz),.027,ice)
    plaque((x-.33,4.42,z),-X,2.73,1.16,'D   /   0'+str(i),honey)
    light(x-1,z,3.7,3.1,honey,1.23)
# Pont roulant. Ferme en treillis et chemin de câbles moulé dans la main courante.
zone='pont'
for z in [-18.04,-11.99]:
    girder((50,4.77,z),(88,4.77,z),.91,brass)
    for j in range(5):fixture((54+j*7.3,4.55,z),X,3.94,ice)
    for j in range(2):
        beam((51,5.58-j*.33,z),(88,5.58-j*.33,z),.097,black)
for x in [88.31,93.69]:
    beam((x,.081,2),(x,6.09,-12),.071,ice)
    for j in range(14):beam((x-.26,.1+j*6/14,1.93-j),(x+.26,.1+j*6/14,1.93-j),.057,ochre)
    light(x,1,1.93,4.4,ice,1.43)
for x in [55,64,73,82,91]:
    y=11.36
    for z in [-17.62,-12.34]:
        beam((x,y,z),(x,13.84,z),.09,alloy)
    girder((x,y,-18),(x,y,-12),.77,ink)
    fixture((x,y-.19,-15),Z,3.24,honey)
    if x==73:
        for xx in [x-.94,x+.94]:beam((xx,9.68,-15),(xx,11.68,-15),.049,steel)
        plaque((x,9.88,-15),X,3.97,.78,'PONT   02',ice)
for j in range(4):
    pipe([(55,6.13,-19.45+j*.28),(55,9.66,-19.45+j*.28),(87,9.66,-19.45+j*.28),(87,13.88,-19.45+j*.28)],.077,[jade,ink,rust,steel][j])
plaque((60,8.34,-19.47),Z,6.86,1.34,'PONT    /    K - 2',ice)
plaque((91,8.59,-19.45),Z,6.21,1.5,'LEVAGE',honey)
# Deux chemins d'entretien peints au sol, en retrait des chariots.
zone='chaine'
for s in [-1,1]:
    for j in range(15):
        p=V((68+s*8.15,.036,-7+j*3.86))
        beam(p,p+Z*3.77,.028,ochre)
        for k in range(3):
            q=p+Z*(.29*k+.055)
            poly([q,q+Z*.13,q+X*.42*s+Z*.37,q+X*.42*s+Z*.24],paper)
zone='pont'
for z in [-17.27,-12.8]:
    for j in range(18):
        x=51.21+j*2
        beam((x,6.037,z),(x+.97,6.037,z),.02,honey)
# Berceaux d'outillage en surplomb de la voie.
for x in [57.35,66.8,80.8]:
    for z in [-17.61,-12.42]:
        p=V((x,9.54,z))
        beam(p,p+Y*2.7,.1,brass)
        lathe(p,Y,[(-.24,.17),(-.19,.25),(.1,.26),(.27,.12)],ink)
        lathe(p-Y*.21,Y,[(0,.15),(.067,.18)],honey)
        bloom(p-Y*.27,X*1.1,Y*1.1,honey)
    fixture((x,9.6,-15),Z,4.95,white)
