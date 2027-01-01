# locaux techniques : tableaux, baies de surveillance, chaufferie, sas de service avant la détention
from zones.prison import *
PLAN=(.10,1.0);CENTRE=(0.,2.,10.);DMAX=40;SALE=.6;MOUILLE=.0;EXPO=2.8;COUPE=.9;POSE=0;KVU=2
def baie_s(k,x,z,rg,w=2.18,d=1.64,h=2.45):
    """armoire électrique double : portes, ventelles, poignées, voyants, sectionneur"""
    s=-np.sign(x);k.boite('acps',x,.05,z,d-.06,.10,w-.04,.01);k.boite('peintg',x,h/2+.05,z,d,h-.10,w,.02);f=x+s*d/2;n=3
    for i in range(n):
        v=z-w/2+w*(i+.5)/n;k.boite('tolep',f+s*.012,1.22,v,.024,2.16,w/n-.03,.008);[k.boite('acps',f+s*.028,.34+.035*j,v,.008,.014,w/n-.20,.001) for j in range(8)];k.boite('acpc',f+s*.045,1.25,v+w/n*.38,.04,.20,.025,.006)
        k.boite('noir',f+s*.028,1.86,v,.008,.24,w/n-.24,.002);[k.boite(('ledg','leda','ledg','ledr','ledg')[int(rg.integers(5))],f+s*.034,1.80+.06*a,v-.16+.08*b,.006,.018,.018,0) for a in range(3) for b in range(5)];k.boite('jaunep',f+s*.027,1.52,v,.006,.10,.11,.001)
    for j in range(3): k.cyl('acps',(x-.3*s+j*.3*s,h,z),(x-.3*s+j*.3*s,h+.9,z),.05,n=10)
    k.boite('acps',x,h+.95,z,.95,.10,w*.9,.004)
def geometrie():
    k=debutp();rg=np.random.default_rng(1405);dallage(k,('bdalle','bdalle'),[(-6.2,6.2,4.,29.2)],2.5,.012,.005);k.boite('bprisons',0,5.72,16.6,12.6,.24,25.4,0)
    W=Face(k,'z',-6.2,1);E=Face(k,'z',6.2,-1);N=Face(k,'x',29.,-1);S_=Face(k,'x',4.,1)
    for F in(W,E):
        for z in np.arange(4.,29,5.): F.e('bprison',z+.012,z+4.988,1.2,5.6,-.2,0,.02);F.e('portepc',z+.006,z+4.994,0,1.18,-.2,.01,.012);F.e('bprisons',z-.25,z+.25,0,5.6,0,.22,.03)
        F.e('acps',4,29,1.18,1.23,0,.03,.004);cables(F,4.3,28.8,3.7,rg,.45,9,.30);cables(F,4.3,28.8,4.3,rg,.3,6,.30)
    for F,tr in((N,(0,3.34,2.97)),(S_,(0,3.14,3.12))):
        for s in(-1,1): F.e('bprison',s*tr[1]/2,s*6.2,1.2,5.6,-.3,0,.02);F.e('portepc',s*tr[1]/2,s*6.2,0,1.18,-.3,.01,.012);F.e('acps',s*(tr[1]/2-.04),s*(tr[1]/2+.14),0,tr[2]+.1,-.1,.10,.01)
        F.e('bprison',-tr[1]/2,tr[1]/2,tr[2],5.6,-.3,0,.02);F.e('acps',-tr[1]/2-.14,tr[1]/2+.14,tr[2]-.02,tr[2]+.2,-.1,.12,.01)
    S_.img('p-bloc',0,3.72,2.7,.30,.01,1.,True);N.img('p-coll',0,3.52,2.1,.25,.01,1.,True)
    for z in(27.,23.6,20.2,16.8,13.4,10.,6.6): [baie_s(k,s*4.71,z,rg) for s in(-1,1)]
    for z in(22.,10.):
        for s in(-1,1):       # répartiteurs bas avec conduites
            k.boite('peintv',s*2.65,.52,z,1.22,1.0,1.04,.03);k.boite('acps',s*2.65,1.04,z,1.26,.05,1.08,.01);[k.boite('tolep',s*2.65+q*.29,.55,z+.53,.54,.78,.02,.008) for q in(-1,1)];k.boite('jaunep',s*2.65,.72,z+.545,.16,.15,.006,.002);conduite(k,[(s*2.65,1.05,z),(s*2.65,4.75,z),(s*2.65,4.75,z-3.)],.10,'peintv',12,1.3,.25);volant(k,s*2.65,1.9,z+.10,(0,0,1),.14)
    for x in(-2.65,2.65): conduite(k,[(x,4.75,4.2),(x,4.75,28.9)],.14,'peintv',14,2.8)
    conduite(k,[(-3.5,5.05,4.2),(-3.5,5.05,28.9)],.09,'rou',12,2.3);gaine8(k,(0,5.15,28.8),(0,5.15,4.3),1.1,.55);[k.ipe('acps',(-6.2,5.42,z),(6.2,5.42,z),.24,.13,.012) for z in np.arange(6.5,29,4.5)]
    # pupitre : plan de la prison, serrure de la porte du bloc
    k.boite('portep',2.5,.55,13.,.86,1.1,.56,.02);k.boite('acps',2.5,1.22,13.,.90,.20,.62,.014,rx=.30);image(k,'registre-pc',(2.5,1.33,13.06),(0,.95,.30),.62,.36,1.7,.02);k.cyl('acps',(2.25,1.1,12.8),(2.25,1.43,12.8),.02,n=8)
    # traces de vie des gardes : table pliante, thermos, blousons
    k.boite('tolep',-2.6,.74,26.6,1.1,.04,.65,.01);[k.cyl('acps',(-2.6+a*.5,0,26.6+b*.27),(-2.6+a*.5,.74,26.6+b*.27),.016,n=7) for a in(-1,1) for b in(-1,1)];tasse(k,-2.4,.76,26.7,'acpc');k.cyl('peintv',(-2.85,.76,26.5),(-2.85,1.04,26.5),.045,n=16,ch=.01);k.cyl('acpc',(-2.85,1.04,26.5),(-2.85,1.10,26.5),.038,n=16,ch=.006);pose(k,'office-chair@1',-2.6,0,27.5,ry=2.6,dims=(.56,.95,.56));pose(k,'metal_tool_chest@1',-5.3,0,28.5,ry=math.pi,dims=(.8,.95,.45)) if 0 else None
    N.img('p-silence',-4.,2.4,1.5,.56,.012);N.img('p-regle',4.,2.4,1.5,.38,.012)
    for z,w,c,m in((26.4,110,FD,'lampf'),(19.,120,FD,'lampf'),(12.2,0,FD,'noir'),(7.,100,CH,'lampc')): [plafonnier(k,x,4.62,z,1.5,'z',w/2,c,m,susp=5.4) for x in(-1.25,1.25)]
    for s in(-1,1): hublot(k,s*6.0,3.1,15.,(-s,0,0),20,CH)
    # sas de service
    dallage(k,('bdalle','bdalle'),[(-3.75,3.75,-12.,4.)],1.9,.012,.005);k.boite('bprisons',0,4.46,-4.,7.9,.24,16.2,0)
    for s in(-1,1):
        F=Face(k,'z',s*3.75,-s)
        for z in np.arange(-12.,4.,4.): F.e('bprison',z+.012,z+3.988,1.2,4.35,-.2,0,.02);F.e('portepc',z+.006,z+3.994,0,1.18,-.2,.01,.012);F.e('bprisons',z-.2,z+.2,0,4.35,0,.16,.03)
        F.e('acps',-12,4,1.18,1.23,0,.03,.004);coulures(F,[(1.6,4.3,1.,2.4,'n'),(-6.5,4.3,1.2,2.9,'s')],rg,.008);cables(F,-11.6,3.6,3.5,rg,.2,5,.18)
        # bancs et patères du vestiaire des détenus : tout ce qu'on leur prend en entrant
        k.boite('boisp',s*3.35,.46,-4.,.38,.05,3.4,.01);[k.boite('acps',s*3.35,.22,-4.+q,.30,.44,.05,.006) for q in(-1.5,0,1.5)]
        for j in range(8):
            z=-5.5+j*.43;k.cyl('acps',(s*3.72,1.75,z),(s*3.60,1.78,z),.010,n=6)
            if (j*7+(s>0)*3)%5<3: veste(k,('toileg','toilec','toile')[j%3],s*3.61,1.76,z,s,j+20)
        for j in range(6):
            z=-9.6+.34*j
            if s>0: [k.boite('tolep',s*3.52,.20+.36*a,z,.40,.34,.32,.012) for a in range(4)];[k.boite('papierp',s*3.315,.24+.36*a,z,.004,.07,.14,0) for a in range(4)]
    conduite(k,[(-3.3,3.95,3.9),(-3.3,3.95,-11.9)],.12,'peintv',14,2.3);plafonnier(k,0,4.24,.5,1.5,'x',48,FD);plafonnier(k,0,4.24,-8.,1.5,'x',40,CH,'lampc')
    Q=Face(k,'x',-12.,1);[Q.e('bprison',s*3.24,s*3.75,0,4.35,-.2,0,.02) for s in(-1,1)];Q.e('bprisons',-3.3,3.3,3.55,4.35,-.2,.06,.03);Q.img('p-silence',0,3.95,1.6,.60,.07);[Q.e('acps',s*3.20,s*3.34,0,3.6,-.15,.08,.01) for s in(-1,1)]
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,h,z) for x in(-3.3,-1.5,0,1.5,3.3) for z in np.arange(5.,29,2.6) for h in(1.,1.8)]+[(x,h,z) for x in(-2.6,0,2.6) for z in np.arange(-11.2,4,2.4) for h in(1.,1.8)]
def lumieres(g): g['nuit'](.008,(.42,.52,.75));lampes8(g,geometrie.lum)
