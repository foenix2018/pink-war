from zones.commun import *
CENTRE=(8.6,1.8,-109.5);CIBLE=0.34;ZA,ZB=-102.72,-119.16
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','b7a78f','platre',.8);M('sol','8b6a48','parquet',.32);M('solb','a9aca8','carreau',.24);M('mat','6f675a','peint',.95);M('tapis','54303a','peint',.95);M('plante','3d5a2f','peint',.6);M('terre','8d4f32','peint',.7);M('plaf','c9c4b8','platre',.85);M('murb','a9b3b0','platre',.7)
    P,N,m,j=reprise(k,{223:'img',224:'img',225:'img',226:'img',227:'img',228:'sol',229:'mur',230:'joint',231:'bois',232:'gris',233:'soub',234:'neutre',235:'charp',236:'chaud',237:'acier',238:'papier',239:'ecran',240:'boisf',241:'blanc',242:'verre',243:'cuivre',244:'acier',245:'noir',246:'gris',247:'papier',248:'drap',249:'bleu',250:'tissu'},{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>3.9)&(c[:,0]<19.1),{229:(0,12.42)})
    c=P.mean(1);j[(m==229)&(c[:,0]>12.42)]=k.T['murb'];n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;j[(m==229)&(n[:,1]<-.9)&(c[:,1]>4)]=k.T['plaf'];P[m==250]+=np.where(P[m==250][:,:,1:2]>.5,[[0,.022,0]],[[0,0,0]]).astype('f4')
    for a,b in((-106.4,-112.1),(-112.12,-117.4)): k.quad('solb',(12.46,.012,a),(18.72,.012,a),(18.72,.012,b),(12.46,.012,b));k.quad('joint',(12.46,-.01,a),(12.46,.012,a),(12.46,.012,b),(12.46,-.01,b))
    rg=np.random.default_rng(12)
    # bibliothèque murale du chercheur (mur gauche, après le lit)
    z0,z1=-112.2,-115.9
    for z in np.linspace(z0,z1,5): k.boite('boisf',4.36,1.2,z,.36,2.4,.035,.004)
    for y in(.06,.45,.84,1.23,1.62,2.01,2.38): k.boite('boisf',4.36,y,(z0+z1)/2,.36,.03,z0-z1,.004)
    k.boite('boisf',4.19,1.2,(z0+z1)/2,.014,2.4,z0-z1,0)
    Z=np.linspace(z1,z0,5)
    for a in range(4):
        for y in(.475,.855,1.245,1.635,2.025):
            if rg.random()<.86: livres(k,4.2,y,Z[a]+.03,Z[a+1]-.03-rg.uniform(0,.3),.27,1,rg,.31)
            else: k.boite('carton',4.38,y+.12,(Z[a]+Z[a+1])/2,.28,.22,.36,.01);k.boite('papier',4.525,y+.13,(Z[a]+Z[a+1])/2,.004,.06,.12,0)
    # plante en pot, patère et blouse, tapis, cadres de liège et feuillets
    k.cyl('terre',(4.62,0,-117.4),(4.62,.32,-117.4),.14,.19,n=24);k.cyl('mat',(4.62,.3,-117.4),(4.62,.31,-117.4),.175,n=24)
    for i in range(26):
        a=i*2.4;L=rg.uniform(.35,.85);p=np.array([4.62,.3,-117.4]);d=np.array([np.cos(a)*L*.42,L,np.sin(a)*L*.42]);q=p+d*.6;e=p+d*np.array([1.25,.95,1.25]);w=np.cross(d,[0,1,0]);w/=np.linalg.norm(w)+1e-9;w=w*.045
        e[0]=max(e[0],4.2);k.tri('plante',[[p,q+w,q-w],[q-w,q+w,e],[p,q-w,q+w],[q+w,q-w,e]])
    k.boite('tapis',8.9,.008,-111.6,2.1,.012,3.2,.004);k.boite('mat',8.9,.012,-111.6,1.8,.012,2.9,.003)
    k.boite('boisf',4.19,1.85,-106.9,.03,1.0,1.5,.008);k.boite('bois',4.205,1.85,-106.9,.012,.92,1.42,0)
    for i in range(11): y,z=1.85+rg.uniform(-.34,.34),-106.9+rg.uniform(-.6,.6);k.boite(str(rg.choice(['papier','papier','drap','ivoire'])),4.214+i*.0006,y,z,.002,rg.uniform(.14,.24),rg.uniform(.11,.2),0,rx=rg.uniform(-.12,.12));k.cyl('rouge',(4.216,y+.08,z),(4.23,y+.08,z),.007,n=8)
    k.boite('boisf',4.18,1.78,-104.3,.025,.1,.9,.006)
    for z in(-104.0,-104.3,-104.6): k.tuyau('laiton',[(4.19,1.78,z),(4.27,1.76,z),(4.27,1.83,z)],.007,8,.03)
    n=10;
    for i in range(n): a0,a1=[(-.17+.34*t/n) for t in(i,i+1)];f=lambda a,y:(4.27+.045*np.cos(a*22)+(.03 if y<1.3 else 0),y,-104.3+a*(1.25 if y<1.3 else .75));k.quad('drap',f(a0,.72),f(a1,.72),f(a1,1.76),f(a0,1.76));k.quad('drap',f(a1,.72),f(a0,.72),f(a0,1.76),f(a1,1.76))
    # bureau : lampe, tasse, piles, livres
    k.cyl('laiton',(8.75,.77,-116.2),(8.75,.79,-116.2),.08,n=24);k.tuyau('laiton',[(8.75,.79,-116.2),(8.75,1.12,-116.25),(8.9,1.28,-116.1)],.009,8,.08);k.cyl('vert',(8.9,1.29,-116.1),(8.96,1.2,-116.04),.035,.085,n=24,bouts=False);k.cyl('chaud',(8.935,1.235,-116.065),(8.95,1.215,-116.05),.03,n=12)
    k.cyl('rouge',(10.35,.78,-115.85),(10.35,.875,-115.85),.038,n=20);k.cyl('noir',(10.35,.868,-115.85),(10.35,.877,-115.85),.033,n=20)
    for i in range(7): k.boite(str(rg.choice(['bleu','rouge','kraft','vert','papier'])),10.5+rg.uniform(-.02,.02),.79+i*.028,-116.15+rg.uniform(-.02,.02),.17,.026,.24,.003,ry=rg.uniform(-.2,.2))
    # corniches, plinthes, chemin de câbles des annexes, prises
    k.boite('boisf',4.19,.08,-110.9,.03,.16,16.2,.006);k.boite('blanc',4.2,4.28,-110.9,.06,.12,16.2,.015)
    k.chemin('galva',(18.45,3.75,-106.6),(18.45,3.75,-117.3),.26,.06,[('cable',.015),('noir',.012),('cable',.01)],None)
    for z in(-107.2,-113.3): k.extincteur('rouge','noir',18.8,.8,z,(-1,0,0))
    for z in(-103.6,-111.6,-117.9): prises(k,4.17,.35,z,(1,0,0))
    # verrerie et flacons sur les paillasses des annexes
    for i in range(9):
        z=-108.4-i*.2 if i<5 else -113.7-(i-5)*.42;h=rg.uniform(.1,.2);r=rg.uniform(.028,.05);k.cyl('ivoire',(17.86,.99,z),(17.86,.99+h,z),r,n=16);k.cyl(str(rg.choice(['bleu','rouge','noir'])),(17.86,.99+h,z),(17.86,1.02+h,z),r*.6,n=14)
    return fin(k)
def observateurs(): return [(x,y,z) for x in(5.8,8,10.5,14,16.6) for y in(.5,1.7,3.3) for z in(-103.5,-107.5,-110.8,-114,-118.4)]+[(10.4,1.7,-98),(6,1.7,-123)]
def lumieres(g): g['monde'](HDR,.6,ROT)
