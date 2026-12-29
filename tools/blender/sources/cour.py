zone='triage'
arch((30,6.02,7.38),(30,6.02,-1.37),1.02,verdigris,opal)
enamel((29.86,6.69,3),-X,3.42,.51,'T R I A G E',white)
for z in [-1.34,7.34]:
    lantern((29.54,5.16,z),-X,opal,.91)
# Avant-toit de décontamination à l'entrée de l'infirmerie
for x in [41.76,43.72,46.8,48.76]:
    p=V((x,5.94,2.48))
    sweep([p-Y*.41,p+Y*.14+Z*.67,p+Z*1.91],verdigris,.13,.14)
    ivy(p+Z*1.7,Z,.58)
for i in range(7):
    z=2.65+i*.28
    beam((41.66,6.17,z),(48.86,6.17,z),.106,brass,.17)
enamel((45.26,6.28,4.39),Z,4.45,.62,'+    SECOURS    +',white,'813221')
fixture((45.26,5.99,4.21),X,2.41,flame)
p=V((45.26,4.78,-4.06))
for j in [-.4,.02,.56]:beam(p-X*3.47+Y*j,p+X*3.47+Y*j,.046,steel)
for i in [-1,1]:
    q=p+X*(2.12*i)
    plate(q,2.09,1.46,.091,verdigris)
    plate(q+Z*.061,1.8,1.27,.05,paper)
    for j in range(3):
        a=q+X*.56*(j-1)+Z*.13
        plate(a,.506,1.12,.069,ink)
        for k in range(3):
            lathe(a+Z*.041+Y*(k-1)*.34,Z,[(0,.148),(.01,.112),(.023,.126),(.027,.076)],pick([jade,brass,red]))
    b=q+Z*.24-Y*.6
    sweep(bend(b-X*.6,b-Y*.83,b+X*.5),black,.038)
    fixture(q+Z*.38+Y*1.16,X,2,opal)
leaf(p+Z*.072+Y*.36,Z,.71,honey)
for s in [-1,1]:
    for k in range(3):
        x=45.26+s*(1.9+k*.31)
        pipe([(x,5.28,-4.04),(x,6.29,-3.99),(x,6.29,1.99),(x,5.74,2.13)],.089,brass if k==1 else verdigris)
zone='cour'
# Éclairage du quai des ambulances et départ des brancards.
for x in [31.5,39.87,53.66,65.53,78.24]:
    a=V((x,4.24,32.01))
    lathe(a,Y,[(-.33,.16),(.3,.136),(.49,.085),(2.81,.071),(3,.156)],verdigris,8)
    lantern(a+Y*3,-Z,flame if x<65 else opal,1.09)
    if x>32:
        sag(last,a+Y*2.81,1.13,.052,black)
    last=a+Y*2.81
for s in [-1,1]:
    a=V((58+s*1.56,4.35,31.72))
    sweep([a-Y*.89,a+Y*2.83,a+Y*3.28-X*s*.43],verdigris,.22,.28)
    for j in range(4):
        lathe(a+Y*(2.15+j*.136),Y,[(0,.158),(.042,.23),(.099,.166)],brass,10)
    lantern(a+Y*1.19-Z*.15,-Z,opal,.77)
enamel((58,7.51,31.64),-Z,3.15,.54,'AEGIS   /   LIAISON',ice)
fixture((58,6.99,31.59),X,2.51,opal)
for i in range(46):
    x=rand(32,64)
    if abs(x-58)>2.01:ivy((x,4.47,31.61),-Z,.65)
zone='sortie'
viaduct([q for q in colliders if q['kind']=='pier' and q['z']>0],V((-.423,0,.906)),True)
for q in colliders:
    if q['kind']!='pier' or q['z']<0:continue
    for j in range(23):herbs(q['x']+rand(-1.8,1.8),q['z']+rand(-1.8,1.8))
    a=V((q['x'],5.43,q['z']))+V((.423,0,-.906))*1.21
    lantern(a,V((.423,0,-.906)),opal,.96)
for j in range(83):herbs(rand(74,99),rand(51,55.92))
