rand=random.uniform
pick=random.choice
verdigris='437269';copper='b77542';flame='+ffab58';opal='+69fce4';rose='+ff604e'
def bend(a,b,c,count=8):
    a,b,c=map(V,[a,b,c])
    return [a.lerp(b,t).lerp(b.lerp(c,t),t) for t in (i/count for i in range(count+1))]
def leaf(p,n,r,col):
    # Tilleul repoussé dans le cuivre, nervure axiale et limbe plissé.
    u=Y.cross(n);p=V(p)
    for s in [-1,1]:
        path=[p+r*(u*a*s+Y*b)for a,b in [(0,.52),(.29,.76),(.61,.69),(.78,.32),(.69,-.1),(.42,-.45),(0,-1)]]
        for a,b in zip(path,path[1:]):poly([p+n*.17*r,a,b],verdigris)
        sweep(path,col,.033*r,n=4)
        for i in [2,3,4]:sweep([p+n*.17*r,path[i]],brass,.019*r,n=4)
    sweep([p+Y*.96*r,p+n*.17*r,p-Y*r],col,.03*r,n=5)
def lantern(p,n,c=flame,k=1):
    p=V(p);u=Y.cross(n)
    lathe(p,Y,[(a*k,b*k) for a,b in [(-.39,.1),(-.28,.21),(-.21,.227),(.18,.24),(.22,.38),(.37,.13),(.44,.07)]],ink,8)
    lathe(p,Y,[(a*k,b*k)for a,b in [(-.25,.18),(-.18,.246),(.14,.265),(.18,.225)]],c,8)
    for s in [-1,1]:
        a=p+u*s*.166*k+n*.17*k
        beam(a-Y*.22*k,a+Y*.22*k,.022*k,brass)
    bloom(p+n*.28*k,u*1.35*k,Y*1.55*k,c,1.08)
    light(p.x+n.x*.54,p.z+n.z*.54,3.8*k,3.8*k,c,.96*k)
def ivy(p,n,d=1):
    u=Y.cross(n);p=V(p)
    for i in range(6):
        base=p+u*rand(-.6,.6)+n*rand(.01,.09)
        l=rand(.36,1.8)*d
        for j in range(1,round(l*7)+2):
            s=(-1)**j
            a=base-Y*j*.133+u*.14*sin(j*.7)
            w=u*s*rand(.07,.17)
            b=a+w*.95-Y*.19+n*.04
            poly([a,a+w-Y*.03,b,a-Y*.106],pick(['~417955','~476139','~8c913e','~286450']))
def arch(a,b,h,c,glow):
    a=V(a);b=V(b);u=(b-a).normalized()
    for v in [0,.49]:
        sweep(bend(a+Y*v,(a+b)*.5+Y*(2*h+v),b+Y*v,18),c,.29,.19)
    path=bend(a,(a+b)*.5+Y*(2*h),b,18)
    for i in range(18):
        t=i%2
        beam(path[i]+Y*t*.49,path[i+1]+Y*(1-t)*.49,.045,brass)
    sweep([p-Y*.10 for p in path],glow,.028,n=5)
