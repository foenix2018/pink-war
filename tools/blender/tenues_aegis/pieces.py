from couture import *
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def subdiv(p):
    A=[a for a in p.A];m={};F=[]
    def mi(i,j):
        k=(min(i,j),max(i,j))
        if k not in m:m[k]=len(A);A.append((p.A[i]+p.A[j])/2)
        return m[k]
    for f in p.F:
        c=len(A);A.append(p.A[f].mean(0));n=len(f)
        for a in range(n):F.append([f[a],mi(f[a],f[(a+1)%n]),c,mi(f[a-1],f[a])])
    q=Piece(np.array(A),F);q.A[:,3:6]/=np.linalg.norm(q.N,axis=1,keepdims=True)+1e-9;return q
def plaque(b,g,h,t=None,sub=False,lisere=False):
    """pièce rapportée : zone g>=0 de la surface, décollée de h (mètres, constant ou fonction de g)"""
    q=b.copie();q.A=np.c_[q.A,g]
    if sub:q=subdiv(q)
    q=q.coupe(q.A[:,-1]);gg=q.A[:,-1].copy();q.A=q.A[:,:-1]
    d=h(gg,q) if callable(h) else h;q=q.offset(d);return q.ourlet(t or (h if not callable(h) else .01)+.004)
def boucle(p,sel):
    """bord ouvert le plus long dans la zone sel, ordonné"""
    k=cle(p.P);N={};Q={}
    for i,j in p.bords():
        if sel(p.P[i]) and sel(p.P[j]):N.setdefault(k[i],[]).append(k[j]);N.setdefault(k[j],[]).append(k[i]);Q[k[i]]=i;Q[k[j]]=j
    best=[]
    vu=set()
    for s in sorted(N,key=lambda a:len(N[a])):
        if s in vu:continue
        c=[s];vu.add(s)
        while 1:
            n=[x for x in N[c[-1]] if x not in vu]
            if not n:break
            vu.add(n[0]);c.append(n[0])
        if len(c)>len(best):best=c
    return [Q[i] for i in best]
def reech(C,n):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];u=np.linspace(0,L[-1],n);return np.c_[[np.interp(u,L,C[:,a]) for a in range(C.shape[1])]].T
def lissec(C,k=3):
    for _ in range(k):C[1:-1]=.5*C[1:-1]+.25*(C[2:]+C[:-2])
    return C
MIR=lambda Q,c:[(2*c-x,y) for x,y in Q]
def chemise(b,v,Q,uvo,haut,cl,prof=.007):
    """maillot visible dans l'ouverture : plaque en retrait, dépliage à plat de face"""
    x,y=v.face(b.P);g=np.where(b.N[:,1]<.25,sd_poly(x,y,Q),-50.);q=b.coupe(g).offset(-prof);x,y=v.face(q.P)
    q.A[:,6]=(uvo[0]+(x-min(a for a,_ in Q))*S/S_)/T;q.A[:,7]=(uvo[1]+(max(a for _,a in Q)-y)*S/S_)/T;q.A[:,8]=1
    q.coul=lambda P,x=None:cl;return q.ourlet(.003)
# ---------- hauts ----------
def col_droit(p,b,H,D,uv,n=46,ep=.004,bomb=.002,sel=None):
    L=boucle(p,sel or (lambda a:abs(a[0])<.14 and a[2]>1.34 and not(a[2]<1.45 and a[1]>0)));C=p.P[L]
    if C[0,0]>C[-1,0]:C=C[::-1]
    C=lissec(reech(C,n),2);d=D(C);h=H(C);q=bande(C,d,h,b,ep=ep,bomb=bomb,uv=uv);return q
def cou(b,v,rx=.078,ry=.080):
    P=b.P;X=(np.hypot(P[:,0]/rx,(P[:,1]-.026)/ry)-1)*.07;h=1.38+.165*ss(-.01,.06,P[:,1]);return np.maximum(X,(h-P[:,2])*.9)
def uniforme():
    b,z=base('uni','haut');v=Vue(z);x,y=v.face(b.P);xp,yp=v.profil(b.P);av=b.N[:,1]<.3;br=bras(b)
    V=[(298,90),(299,140),(300,158),(306,171),(318,187),(327,205),(331,226),(333,233),(335,226),(341,203),(350,187),(361,172),(367,158),(367,140),(368,90)]
    g=np.minimum(np.where(av,-sd_poly(x,y,V),40)/S_,cou(b,v));g=np.minimum(g,np.where(br<.5,b.P[:,2]-1.083,1))
    j=b.coupe(g)
    L=[j.ourlet(.012)]
    L.append(chemise(b,v,[(286,142),(296,142),(303,154),(315,161),(333,163),(350,161),(362,153),(369,142),(380,142),(384,175),(352,212),(341,245),(326,245),(316,212),(284,175)],(620,850),None,'tee'))
    def H(C):
        yi=SOL-C[:,2]*S_;h=np.interp(yi,[120,150,160,172,188,205,233],[.045,.046,.047,.030,.011,.005,.002]);return np.where(C[:,1]>.0,.045,h)
    def D(C):
        a=ss(-.045,.02,C[:,1])[:,None];s=np.sign(C[:,0]);o=C[:,:2]-[0,.02];o/=np.linalg.norm(o,axis=1,keepdims=True)
        return np.c_[s*.95,-.22+0*s,.12+0*s]*(1-a)+np.c_[o*.22,1+0*s]*a
    L.append(col_droit(j,b,H,D,(20,850,1.0)))
    # renforts de coude, poche de bras, épaulettes
    tb=t_bras(b.P);ax=np.interp(-b.P[:,2],[-1.19,-.945],[.038,-.045]);ext=np.maximum(np.abs(b.P[:,0])-np.interp(-b.P[:,2],[-1.428,-1.19,-.945],[.205,.288,.342]),(b.P[:,1]-ax)*.9)
    g=np.minimum(.13-np.abs(tb-.985),(ext+.012)*6)*.25;L.append(plaque(b,np.where(br>.5,g,-1),.0045))
    g=np.where((b.P[:,0]>0)&(br>.35)&(b.N[:,0]>0),sd_poly(xp,yp,[(769,219),(821,221),(818,289),(769,290)]),-50.);L.append(plaque(b,g,.011,sub=True))
    g=np.where((b.P[:,0]>0)&(br>.35)&(b.N[:,0]>0),sd_poly(xp,yp,[(768,217),(823,219),(822,244),(768,242)]),-50.);L.append(plaque(b,g,.015,sub=True))
    return joint(L),dict(b=b,v=v,t='uni',cols=[L[2]],che=[L[1]])
def blouse():
    b,z=base('blo','haut');v=Vue(z);x,y=v.face(b.P);av=b.N[:,1]<.3;br=bras(b)
    V=[(297,90),(298,125),(303,155),(318,183),(333,213),(346,186),(357,160),(362,125),(363,90)]
    g=np.minimum(np.where(av,-sd_poly(x,y,V),40)/S_,cou(b,v));g=np.minimum(g,np.where(br<.5,b.P[:,2]-.985,1));j=b.coupe(g)
    L=[j.ourlet(.01),chemise(b,v,[(286,142),(296,142),(303,154),(315,161),(333,163),(350,161),(362,153),(369,142),(380,142),(372,185),(340,232),(326,232),(290,185)],(620,850),None,'tee')]
    sub=subdiv(b);xs,ys=v.face(sub.P);f=sub.N[:,1]<.35
    for Q,h in(([(303,155),(298,167),(287,183),(326,217),(334,211),(318,183)],.0055),([(357,158),(366,168),(376,183),(336,222),(326,232),(325,222),(333,212),(346,186)],.0075),([(299,128),(285,138),(276,152),(271,171),(297,168),(304,155)],.0095),([(360,128),(372,140),(385,158),(390,171),(364,168),(356,156)],.0095)):
        L.append(plaque(sub,np.where(f,sd_poly(xs,ys,Q),-50.),h,t=.004))
    for Q,h in(([(361,257),(408,259),(407,312),(366,314),(361,306)],.005),):L.append(plaque(sub,np.where(f,sd_poly(xs,ys,Q),-50.),h,t=.006))
    def H(C):return .044*ss(-.05,-.005,C[:,1])+.002
    def D(C):
        o=C[:,:2]-[0,.02];o/=np.linalg.norm(o,axis=1,keepdims=True);return np.c_[o*.45,1+0*o[:,:1]]
    L.append(col_droit(j,b,H,D,(20,850,1.0),ep=.008,bomb=.004));co=L[-1]
    pans=pans_blouse(j,b,v);L+=pans;return joint(L),dict(b=b,v=v,t='blo',cols=[co],che=[L[1]],pans=pans)
def pans_blouse(j,b,v):
    """bas de la blouse : sections tirées des silhouettes de face et de profil, fentes latérales"""
    m=cv2.imread('blo-m.png',0)>0;q=j.P;k=(np.abs(q[:,2]-.985)<1e-4)&(bras(j)<.5);R=q[k];n=40
    zs=np.r_[.99,.96,.925,.885,.84,.795,.75,.70,.655,.625];cy=(R[:,1].min()+R[:,1].max())/2
    th=np.linspace(0,2*np.pi,n,endpoint=False)+np.pi/2+1e-4      # 0 = côté gauche (+x)… arêtes sur les côtés
    dR=np.arctan2(R[:,1]-cy,R[:,0]);o=np.argsort(dR);rr=np.hypot(R[:,0],R[:,1]-cy)[o];r0=np.interp(np.angle(np.exp(1j*(th))),dR[o],rr,period=2*np.pi)
    def ext(row,a,c):g=np.where(m[row,a:c])[0]+a;return g[0],g[-1]
    sec=[]
    for z in zs:
        row=int(SOL-z*S_)
        rows=range(row-3,row+4);fx=np.median([ext(r,205,445) for r in rows],0);px=np.median([ext(r,665,860) for r in rows],0)
        hx=(fx[1]-fx[0])/2/S_;y0,y1=[(a-v.cyp)/S_ for a in px];hy=(y1-y0)/2;c=(y0+y1)/2;e=2.5
        r=(np.abs(np.cos(th)/hx)**e+np.abs(np.sin(th)/hy)**e)**(-1/e);w=ss(.985,.90,z);X=np.c_[np.cos(th)*(r0*(1-w)+r*w),np.sin(th)*(r0*(1-w)+r*w)+cy*(1-w)+c*w,np.full(n,z)];sec.append(X)
    sec=np.array(sec);ou=[]
    for cote in(0,1):      # pan avant (y<0) puis arrière : chacun va de côté à côté
        ang=np.angle(np.exp(1j*th));idx=[i for i in np.argsort((ang if cote else -ang)%(2*np.pi)) if (ang[i]>0)==bool(cote)]
        idx=sorted(idx,key=lambda i:abs(ang[i]) if cote else abs(ang[i]))
        pts=sec[:,idx].copy()
        # bords exactement sur la ligne latérale
        g=sec[:,[int(np.argmin(np.abs(ang)))]];d=sec[:,[int(np.argmin(np.abs(np.abs(ang)-np.pi)))]]
        for e_ in(g,d):e_[:,:,0]=e_[:,:,0]*1.0
        side=np.concatenate([g*[1,1,1],pts,d],1);side[:,0,1]=side[:,-1,1]=(g[:,0,1]+d[:,0,1])/2
        dy=0 if cote else .012*ss(.99,.95,zs);side[:,0,1]+=dy;side[:,-1,1]+=dy
        if cote==0:rz=.004*ss(.99,.95,zs);side[:,0,0]-=rz;side[:,-1,0]+=rz
        r,c_=side.shape[:2];A=[];F=[]
        larg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(side[4],axis=0),axis=1))]
        for a in range(r):
            for i in range(c_):
                A.append(np.r_[side[a,i],0,0,0,(700+(zs[0]-zs[a])*S)/T,(20+cote*(440) +larg[i]*S)/T,0,np.zeros(NB)])
        for a in range(r-1):
            for i in range(c_-1):
                f=[a*c_+i,(a+1)*c_+i,(a+1)*c_+i+1,a*c_+i+1];F.append(f if cote==0 else f)
        p=Piece(np.array(A),F);
        fn=np.cross(p.P[p.F[40][1]]-p.P[p.F[40][0]],p.P[p.F[40][2]]-p.P[p.F[40][0]])
        if (fn[1]>0)!=bool(cote):p.F=[f[::-1] for f in p.F]
        W=np.zeros((len(A),NB));z=p.P[:,2];t=ss(.99,.68,z)*.8;gch=ss(-.09,.09,p.P[:,0]);iL,iR,iP=[GN.index('Bip01 '+k) for k in('L Thigh','R Thigh','Pelvis')]
        wb=poids_proche(p.P,b);h=ss(.99,.93,z)[:,None];W[:,iL]=t*gch;W[:,iR]=t*(1-gch);W[:,iP]=1-t;p.A[:,9:]=wb*(1-h)+W*h
        p=lisse_n(p,.2);ou.append(p.ourlet(.008,sel=lambda a:a[2]<.985))
    return ou
def tee():
    b,z=base('tee','haut');v=Vue(z);x,y=v.face(b.P);av=b.P[:,1]<.02;br=bras(b)
    V=[(284,90),(284,142),(295,157),(311,167),(327,169),(344,166),(358,156),(368,141),(370,90)]
    g=np.minimum(np.where(av,-sd_poly(x,y,V)/S_,40),cou(b,v));g=np.minimum(g,np.where(br<.5,b.P[:,2]-(.972),1))
    tb=t_bras(b.P);g=np.minimum(g,np.where(br>.3,(.328-tb)*.25,1));j=b.coupe(g)
    return joint([j.ourlet(.008)]),dict(b=b,v=v,t='tee',cols=[],che=[])
def sweat():
    b,z=base('swe','haut');v=Vue(z);x,y=v.face(b.P);av=b.N[:,1]<.3;br=bras(b)
    V=[(290,90),(292,140),(286,165),(283,186),(292,196),(300,207),(305,220),(308,240),(309,280),(307,330),(304,400),(301,463),(301,490),(371,490),(371,463),(367,400),(357,330),(353,290),(353,245),(355,225),(360,210),(368,198),(377,185),(374,165),(366,140),(368,90)]
    ou=np.minimum(np.where(av,-sd_poly(x,y,V),40)/S_,cou(b,v,.083,.086));g=np.minimum(ou,np.where(br<.5,b.P[:,2]-.945,1));j=b.coupe(g)
    Q=[(278,142),(290,142),(297,156),(312,165),(330,168),(347,165),(361,155),(367,142),(382,142),(384,190),(366,230),(364,330),(376,400),(380,470),(380,478),(292,478),(294,400),(298,330),(297,230),(276,190)]
    L=[j.ourlet(.012),chemise(b,v,Q,(700,10),None,'tee',prof=.011)]
    s2=subdiv(b);xs,ys=v.face(s2.P);xd,yd=v.dos(s2.P);fr=s2.P[:,1]<.035
    A_=[(301,128),(290,136),(280,143),(266,146),(253,157),(262,168),(284,187),(291,176),(294,163),(292,146)];Bk=[(1128,160),(1147,141),(1163,139),(1180,126),(1207,120),(1235,126),(1255,139),(1275,142),(1287,158),(1278,180),(1255,210),(1230,228),(1207,234),(1188,228),(1163,210),(1139,185)]
    g=np.where(fr,np.maximum(sd_poly(xs,ys,A_),sd_poly(xs,ys,MIR(A_,330.5))),sd_poly(xd,yd,Bk))
    def h(g,q):
        xd,yd=v.dos(q.P);pli=yd-np.interp(xd,[1128,1160,1207,1255,1290],[140,148,174,148,140]);ar=ss(.0,.06,q.P[:,1]);d=np.clip(g,0,40)
        return .007+(1-ar)*.010*ss(0,9,d)+ar*(.030*ss(0,16,d)*ss(-4,6,pli)+.008*ss(4,-6,pli))
    L.append(plaque(s2,g,h,t=.012))
    def H(C):return .026*ss(-.045,.01,C[:,1])+.002
    def D(C):
        o=C[:,:2]-[0,.02];o/=np.linalg.norm(o,axis=1,keepdims=True);return np.c_[o*.35,1+0*o[:,:1]]
    L.append(col_droit(j,b,H,D,(20,850,1.0),ep=.009,bomb=.003));return joint(L),dict(b=b,v=v,t='swe',cols=[L[3]],che=[L[1]])
# ---------- bas ----------
def pantalon(service,court=False):
    t='uni' if service else 'tee';b,z=base(t,'bas');v=Vue(z);x,y=v.face(b.P);xp,yp=v.profil(b.P);av=b.N[:,1]<.15;Pz=b.P[:,2];de=b.N[:,0]*np.sign(b.P[:,0])
    j=b.coupe(np.minimum((.76 if court else 1.10 if service else 1.03)-Pz,Pz-(.125 if service else .148)));j=j.offset(-.006*ss(1.06,1.085,j.P[:,2]) if service else -.016*ss(.955,.985,j.P[:,2]));L=[j.ourlet(.010)]
    if not service:return joint(L),dict(b=b,v=v,t=t)
    s2=subdiv(b);xs,ys=v.face(s2.P);xsp,ysp=v.profil(s2.P);xd,yd=v.dos(s2.P);ds=s2.N[:,0]*np.sign(s2.P[:,0]);f=s2.N[:,1]<.35
    if court:
        s2=s2.coupe(.76-s2.P[:,2]);xs,ys=v.face(s2.P);xsp,ysp=v.profil(s2.P);ds=s2.N[:,0]*np.sign(s2.P[:,0])
    else:L.append(plaque(s2,.0245-np.abs(s2.P[:,2]-1.061),.0055))                                       # ceinture
    if not court:L.append(plaque(s2,np.where(f,sd_poly(xs,ys,[(321,404),(353,404),(353,426),(321,426)]),-50.),.013,t=.012))
    for a,c in(() if court else((281,290),(376,385))):L.append(plaque(s2,np.where(f,sd_poly(xs,ys,[(a,399),(c,399),(c,429),(a,429)]),-50.),.0085,t=.006))
    # genouillères
    for Q in([(243,646),(299,653),(294,690),(287,742),(276,758),(262,763),(247,762),(234,752),(217,742),(224,700),(236,668)],):
        gf=np.maximum(sd_poly(xs,ys,Q),sd_poly(xs,ys,MIR(Q,327)));lim=np.interp(ysp,[648,742,765],[751,779,742])-xsp
        g=np.where(s2.N[:,1]<.1,np.where(ds>.55,np.minimum(lim,np.minimum(ysp-648,764-ysp)),np.minimum(np.maximum(gf,np.where(ds>.3,np.minimum(ysp-648,755-ysp),-50)),np.minimum(ysp-646,764-ysp))),-50.)
        L.append(plaque(s2,g,.0055))
    if court:return joint(L),dict(b=b,v=v,t=t)
    # poches cargo et rabats
    for Q,h in(([(730,548),(806,545),(806,632),(729,634)],.012),([(727,526),(809,524),(810,556),(769,561),(727,564)],.0165)):
        L.append(plaque(s2,np.where(ds>.05,sd_poly(xsp,ysp,Q),-50.),h,t=h))
    # rabats arrière
    for Q in([(1120,434),(1186,432),(1182,453),(1124,460)],[(1233,432),(1297,435),(1294,458),(1238,455)]):L.append(plaque(s2,np.where(s2.N[:,1]>.2,sd_poly(xd,yd,Q),-50.),.0045))
    return joint(L),dict(b=b,v=v,t=t)
def chaussure(service,ref):
    """chaussure : sections horizontales d'après la silhouette de profil ; repère : talon en y=0, pointe vers -y"""
    t='uni' if service else 'tee';m=cv2.imread(t+'-m.png',0)>0
    def ext(y):
        g=np.where(m[y,655:835])[0]+655;return g[0],g[-1]
    Y=[974,970,962,953,945,937,929,921,913,905,897,890];R=[]
    for y in Y:
        if y>=913:a,c=np.median([ext(min(q,972)) for q in(y-2,y-1,y,y+1,y+2)],0)
        else:a,c=(np.interp(y,[876,896,913],[748,744,R[8][0]+6]),np.interp(y,[876,905],[818,821]))
        R.append([a,c])
    R=np.array(R);x1=R[:6,1].max();x0=R[:6,0].min();L=(x1-x0)/S_;half=20;n=2*half
    uu=[0,.025,.09,.3,.5,.7,.86,.95,1];pr=np.array([0,.42,.66,.70,.80,1,.90,.58,0])*(.054 if service else .051)
    A=[];F=[];mer=0
    for r,(y,(a,c)) in enumerate(zip(Y,R)):
        z=(SOL-y)/S_;ya=(a-x1)/S_;yc=(c-x1)/S_;mi=(ya+yc)/2;h=(yc-ya)/2;th=np.arange(n)/n*2*np.pi;yy=mi-h*np.cos(th);u=(-yy/L).clip(0,1)
        w=np.interp(u,uu,pr);k=np.interp(z,[0,.03,.045,.09,.19],[1.,1.03,.95,.80,.74]);el=np.sqrt(np.clip(1-((yy-mi)/h)**2,0,1))**.62*np.interp(z,[0,.06,.12,.19],[.06,.056,.046,.044]);ww=np.minimum(w*k,el)
        for i in range(n):
            s=np.sin(th[i]);A.append(np.r_[np.sign(s)*ww[i] if abs(s)>1e-6 else 0,yy[i],z,0,0,0,(30+min(i,n-i)/half*330)/T,(690+r/(len(Y)-1)*215)/T,0,np.zeros(NB)])
    for r in range(len(Y)-1):
        for i in range(n):q=(i+1)%n;F.append([r*n+i,r*n+q,(r+1)*n+q,(r+1)*n+i])
    c=len(A);A.append(np.r_[0,A[0][1]/2,0.,0,0,0,A[n//4][6],A[0][7],0,np.zeros(NB)]);F+=[[i,c,(i+1)%n] for i in range(n)]
    p=Piece(np.array(A),F);q=p.P[p.F[n//4]];
    if np.cross(q[1]-q[0],q[2]-q[0])[0]<0:p.F=[f[::-1] for f in p.F]
    p=lisse_n(p,.3);p.x1=x1;p.L=L;return p
if __name__=='__main__':
    for f in(uniforme,blouse,tee,sweat):p,i=f();print(f.__name__,len(p.F),sum(len(a)-2 for a in p.F))
    for s in(1,0):
        p,i=pantalon(s);print('pantalon',s,sum(len(a)-2 for a in p.F));c=chaussure(s,None);print('chaussure',sum(len(a)-2 for a in c.F),c.L)
