# Seuil et réseau radial, les boucles de refroidissement délimitent l'arène de N-08.
zone='coulee'
for s in [-1,1]:
    for j in range(3):
        q=3.36+j*.34
        sweep([(10+q*s,0,-19.58),(10+q*s,5.26,-19.58),(10+(q-.81)*s,6.53,-19.58),(10,6.53,-19.58)],phase if j==1 else ink,.23,.22)
    beam((10+3.46*s,6.5,-19.54),(10+3.46*s,10.38,-19.54),.21,brass,.16)
    light(10+s*3,-19,1.9,5.74,phase,1.51)
plaque((10,7.44,-19.49),Z,7.34,1.53,'N - 08    /    NOYAU',phase)
zone='coeur'
o=V((0,0,-70))
for i in range(12):
    a=i*tau/12
    n=Z*cos(a)+X*sin(a);u=Y.cross(n)
    # Nervures gainées et retour d'eau, manchons au point haut.
    for j in [-1,1]:
        p=o+u*(j*.62)
        path=[p+n*r+Y*y for r,y in [(2.32,6.3),(3.16,7.91),(5.4,8.48),(8.3,9.3),(11.81,12.58),(13.7,13.07),(18.34,13.19),(19.42,15.92)]]
        pipe(path,.25,steel if j==-1 else rust)
        sweep([v-Y*.26 for v in path[1:-1]],phase,.065)
        sag(path[3],path[6],1.81,.062,black)
    p=o+n*3.23
    plate(p+Y*4.4,1.1,4.27,.68,ink,n)
    for j in range(8):
        plate(p+Y*(2.88+j*.432)+n*.359,.78,.14,.07,phase if j<(3+i*5)%9 else steel,n)
    bloom(p+n*.46+Y*4.18,u*1.85,Y*4.5,phase,.89)
    p=o+n*9.41+Y*10.36
    plate(p,3.54,1.24,.39,black,n)
    for j in [-1,1]:
        beam(p+u*j*1.35-Y*.87,p+u*j*1.35+Y*1.72,.091,brass)
    beam(p-u*1.44+n*.23,p+u*1.44+n*.23,.094,phase)
    bloom(p+n*.31,u*3,Y*2,phase)
    light((o+n*6).x,(o+n*6).z,4.1,4.1,phase,1.92)
    for r in [7.6,12.1,12.7,19.1]:
        arc=[o+(Z*cos(a+t)+X*sin(a+t))*r for t in [.015+k*.081 for k in range(7)]]
        for j in range(6):
            poly([p+Y*.029+(p-o).normalized()*b for p,b in [(arc[j],0),(arc[j],.099),(arc[j+1],.099),(arc[j+1],0)]],phase if r==12.1 and i%2 else brass)
for r,y,c,t in [(9.41,10.06,black,.23),(9.41,9.73,phase,.066),(14.43,12.44,ink,.42),(14.58,12.09,phase,.086)]:
    sweep([o+Y*y+(X*sin(i*tau/84)+Z*cos(i*tau/84))*r for i in range(85)],c,t)
for i,b in enumerate(b for b in colliders if b['kind']=='server'):
    x,z=b['x'],b['z']
    n=Z if b['hx']>1 else X
    pipe([(x,6.41,z),(x,8.7,z),(x,10.3,z+1.6),(x,15.91,z+1.6)],.23,jade)
    fixture((x,6.79,z),Y.cross(n),2.51,ice)
    enamel(V((x,7.58,z))+n*.49,n,2.4,.91,'SY / %02d'%(i+1),ice)
    light(x+n.x,z+n.z,4,5,ice,.9)
for x in [-42,-22,22,42]:
    girder((x,12,-95.7),(x,12,-20.3),1.29,steel)
    for z in range(-88,-22,16):fixture((x,11.76,z),Z,5.44,ice)
for x in [-2.7,2.7]:
    sweep([(x,1.31,-66.43),(x,5.58,-66.43),(x*.6,6.71,-66.43),(0,6.71,-66.43)],black,.34,.47)
    beam((x,1.52,-66.21),(x,5.31,-66.21),.056,phase)
plaque((0,5.69,-66.1),Z,5.41,1.81,'N - 08',phase)
fixture((0,4.61,-65.94),X,3.64,white)
for x in [-.73,.73]:beam((x,.16,-62.772),(x,.98,-62.772),.035,ice)
light(0,-62.62,2.4,3.52,ice,1.91)
plaque((-59.6,6.24,-68),X,7.8,1.55,'QUAI   /   04',lime)
for s in [-1,1]:
    beam((-59.59,.05,-68+s*3.24),(-59.59,6.5,-68+s*3.24),.09,lime)
    light(-59,-68+s*3,5,2.63,lime,1.5)
