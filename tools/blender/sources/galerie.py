# Les couleurs restent passives. Aucun émetteur derrière la cascade.
zone='grotte'
passage=[(25.46,-69.84),(27.36,-74.26),(29.98,-79.24),(33.59,-83.58),(38.9,-86.69),(45,-88.34),(50,-89.55)]
last=None
for i,(x,z) in enumerate(passage):
    p=V((x,2.858,z));a,b=passage[max(0,i-1)],passage[min(i+1,6)]
    n=V((a[0]-b[0],0,a[1]-b[1])).normalized();u=Y.cross(n)
    h=3.54-.105*i
    path=[p+u*r+Y*y for r,y in [(-2.01,-.12),(-2.12,1.56),(-1.85,h-.78),(-1.27,h-.29),(-.52,h),(0,h+.04),(.52,h),(1.27,h-.29),(1.85,h-.78),(2.12,1.56),(2.01,-.12)]]
    for k in [-.13,.13]:sweep([a+n*k for a in path],'526763',.122,.185)
    for j in range(1,len(path)-1):beam(path[j]-n*.25,path[j]+n*.25,.13,brass,.155)
    leaf(p+Y*(h-.26)+n*.16,n,.34,brass)
    for s in [-1,1]:
        a=p+u*s*1.995
        for j in range(3):plate(a+Y*(.84+.187*j),.29,.109,.11,ochre,n)
    anchor=p+u*1.7+Y*1.58
    if last:
        for dy in [0,.22]:sag(last+Y*dy,anchor+Y*dy,.22,.047,ochre if dy else ink)
    last=anchor
# Volute et diffuseur de la turbine sur la paroi du fond
p=V((60.77,4.92,-91.96));n=-X
for r in [.43,.86,1.04]:
    sweep([p+(Z*cos(a*tau/36)+Y*sin(a*tau/36))*r for a in range(37)],verdigris,.11,.14)
for i in range(16):
    a=tau*i/16;d=Z*cos(a)+Y*sin(a);t=n.cross(d)
    poly([p+d*.44,p+d*.86+t*.13,p+d*.89+t*.31+n*.08,p+d*.5+t*.13+n*.16],brass)
for k in [0,.19]:
    pipe([(55.7,6.78+k,-95.84),(59.13,6.78+k,-95.84),(60.55,5.67+k,-94.5),(60.55,5.67+k,-92.31)],.087,brass)
zone='veille'
for i,x in enumerate([63.45,67.1,71.62,76.4,79.7]):
    for s in [-1,1]:
        p=V((x,5.66,-88.92))
        sweep([p+Z*s*2.11-Y*.57,p+Z*s*1.48,p],steel,.21,.23)
        for k in [0,.29]:
            pipe([(x,5.67,-88.92+s*(1+k)),(x+3.83,5.67,-88.92+s*(1+k))],.086,copper if k else jade)
        plate(p+Z*s*1.74-Y*.24,.14,.21,.264,ochre,-X)
    enamel((x-.17,5.48,-88.92),-X,1.02,.244,'V  /  0'+str(i+1),paper)
# Fibre arrachée et nappes de données derrière le pupitre de contrôle
for i in range(8):
    z=-91.75+i*.95
    pipe([(84,6.1,z),(88.93,6.1,z),(88.93,5.14,z)],.05,brass if i%2 else jade)
    for j in range(3):sag((87.36,6.11,z),(88.74,5.24,z+.2*j),.38+j*.25,.022,black)
