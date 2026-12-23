from zones.commun import *
from zones.mobilier import *
import json
# Meubles du refuge : chaque volume solide du jeu (« AEGIS / … ») reçoit ici son modèle complet, à sa place et à ses dimensions
PLAN=json.load(open(__file__.replace('zones/meubles.py','plan.json')))
class R:
    """repère local d'un meuble : u largeur, h hauteur, v vers l'avant"""
    def __init__(s,k,x,y,z,ry): s.k=k;s.M=repere(x,y,z,ry);s.ry=ry
    def b(s,m,u,h,v,w,H,d,c=.006,seg=1,ry=0,rx=0,rz=0):
        s.k.boite(m,*s.M(u,h,v),w,H,d,c,seg=seg,ry=s.ry+ry,rx=rx,rz=rz)
    def c(s,m,a,b,r,r2=None,n=16,ch=0,bouts=True): s.k.cyl(m,s.M(*a),s.M(*b),r,r2,n=n,ch=ch,bouts=bouts)
    def t(s,m,P,r,n=8,coude=.05,q=4): s.k.tuyau(m,[s.M(*p) for p in P],r,n,coude,q)
    def m(s,m,u,h,v,w,H,d,n=4,q=7,ry=0,**o): mou(s.k,m,*s.M(u,h,v),w,H,d,n,q,ry=s.ry+ry,**o)
    def n(s,v=1): a=s.M(0,0,0);b=s.M(0,0,v);return (b[0]-a[0],0,b[2]-a[2])
def bureau(r,w,d,rg,img=('ecransys','ecrancarte'),bois='noyer'):
    r.b(bois,0,.735,0,w,.035,d,.006,2);r.b('acierb',0,.70,0,w-.16,.04,.05,.004)
    for u in(-w/2+.16,w/2-.16): r.b('acierb',u,.37,0,.09,.68,.09,.008);r.b('acierb',u,.02,0,.08,.04,d-.06,.008,2);r.b('acierb',u,.705,0,.06,.03,d-.12,.004)
    r.b('grisc',0,.60,-d/2+.05,w-.5,.22,.012,.003)
    n=2 if w>1.45 else 1
    for i in range(n):
        u=(i-(n-1)/2)*.60;q=r.M(u,.752,-d/2+.17);ecran(r.k,img[i%len(img)],*q,r.ry+(.16 if i==0 else -.16)*(n>1),.56,.33)
    q=r.M(-.04,.752,.10);clavier(r.k,*q,r.ry);r.m('noir',.27,.768,.12,.06,.030,.10,2.6,6);r.b('caoutn',.27,.754,.12,.22,.003,.19,.001)
    q=r.M(w/2-.16,.752,-.02);tasse(r.k,*q,str(rg.choice(['ivoireu','bleul','bordl','ocrel'])),float(rg.uniform(0,6)))
    for i in range(int(rg.integers(2,5))): r.b(str(rg.choice(['papier','kraft','papier','bleul'])),-w/2+.20,.757+i*.009,.03,.21,.007,.29,.001,ry=float(rg.normal(0,.10)))
    r.b('gris',w/2-.17,.34,-.02,.30,.56,.50,.008,2) if w>1.5 else None
    if w>1.5: [(r.b('grisc',w/2-.17,.17+j*.175,.236,.28,.160,.012,.004),r.b('acierc',w/2-.17,.21+j*.175,.246,.12,.012,.012,.003)) for j in range(3)]
    r.t('noir',[(-.1,.72,-d/2+.06),(-.1,.45,-d/2+.10),(.1,.38,-d/2+.10),(.1,.02,-d/2+.12)],.009)
def chaisebureau(r,rg,m='lainef'):
    r.c('noir',(0,.11,0),(0,.17,0),.045,n=14);r.c('acierc',(0,.17,0),(0,.43,0),.022,n=14)
    for a in np.arange(5)*1.2566+float(rg.uniform(0,1)):
        c,s_=float(np.cos(a)),float(np.sin(a));r.t('noir',[(0,.125,0),(c*.12,.12,s_*.12),(c*.235,.075,s_*.235)],.017,8,.03,2);r.c('caout',(c*.235-s_*.018,.032,s_*.235+c*.018),(c*.235+s_*.018,.032,s_*.235-c*.018),.031,n=14,ch=.004)
    r.b('noir',0,.435,0,.22,.03,.22,.008);r.m(m,0,.485,.01,.47,.085,.46,3.6,9,plis=.0008);r.m(m,0,.76,-.205,.43,.46,.075,3.4,9,plis=.0008);r.b('noir',0,.56,-.235,.07,.28,.025,.008,2)
    for e in(-1,1): r.t('noir',[(e*.18,.44,0),(e*.255,.45,0),(e*.255,.64,-.02)],.013);r.b('caoutn',e*.255,.655,-.01,.05,.025,.24,.010,2)
def baie(r,w,d,h,rg,lum=('ledb','ledv','ledb','ambre')):
    """armoire réseau : montants, porte de tôle perforée entrouverte sur les serveurs, câbles vers le plafond"""
    r.b('acierb',0,h/2,-.01,w,h,d-.05,.010,2);r.b('noir',0,h/2,d/2-.045,w-.09,h-.16,.03,.004)
    y=.14
    while y<h-.22:
        e=float(rg.choice([.045,.09,.09,.135]));q=int(rg.integers(4))
        if y+e>h-.14: break
        r.b(('sombre','charp','gris','noir')[q],0,y+e/2,d/2-.030,w-.13,e-.006,.022,.003)
        if q!=3:
            for i in range(3 if e<.05 else 7): r.b(str(rg.choice(lum)),-w/2+.10+i*.028,y+e*.5,d/2-.018,.009,.006,.003,0)
            for i in range(int(rg.integers(2,6))): r.b('noir',w/2-.12-i*.045,y+e/2,d/2-.018,.030,e*.55,.004,.001)
        else:
            for i in range(9): r.b('acierc',-w/2+.10+i*(w-.2)/8,y+e/2,d/2-.018,.018,.014,.004,.001)
        y+=e
    for u in(-w/2+.035,w/2-.035): r.b('acierb',u,h/2,d/2-.02,.05,h-.02,.04,.006)
    r.b('acierb',0,h-.05,d/2-.02,w,.09,.04,.006);r.b('acierb',0,.05,d/2-.02,w,.09,.04,.006);r.b('grisc',0,h-.05,d/2+.002,.16,.035,.003,0)
    for i,m in enumerate(('bleul','ocrel','caoutn','bordl')): r.t(m,[(-w/2+.09+i*.03,.3+.35*i,d/2-.01),(-w/2+.055,.45+.35*i,d/2+.012),(-w/2+.055,h-.25,d/2+.012),(-w/2+.10+i*.03,h-.15,d/2-.02)],.007,6,.04,3)
    [r.c('caoutn',(-.12+i*.08,h-.02,-.1),(-.12+i*.08,3.2,-.1),.016,n=8,bouts=False) for i in range(3)]
def rayonbacs(r,w,d,h,rg,corps=('vertl','grisl','noir','bleul'),lab=('ocret','roset','bleuc'),n=4):
    for u in(-w/2+.025,w/2-.025): [r.b('acierb',u,h/2,v,.042,h,.042,.005) for v in(-d/2+.025,d/2-.025)]
    H=[.10+i*(h-.14)/n for i in range(n+1)]
    for i,y in enumerate(H):
        r.b('gris',0,y,0,w-.03,.026,d-.03,.003);r.b('acierb',0,y,d/2-.012,w-.03,.045,.014,.003)
        if i==n: continue
        m=max(2,int(w/.56));q=(w-.10)/m
        for j in range(m):
            z=rg.random();u=-w/2+.05+(j+.5)*q;hh=min(H[i+1]-y-.09,.36)
            if z<.72:
                a=hh*float(rg.uniform(.72,1));c=str(rg.choice(corps));r.b(c,u,y+.014+a/2,0,q-.05,a,d-.10,.012,2);r.b('noir',u,y+.012+a,0,q-.04,.020,d-.09,.006,2);r.b('papier',u,y+a*.42,d/2-.049,q*.42,a*.22,.003,0);r.b(str(rg.choice(lab)),u-q*.17,y+a*.42,d/2-.047,.018,a*.22,.003,0);r.b('noir',u,y+a*.72,d/2-.040,q*.3,.016,.020,.004)
            elif z<.90: [r.b(str(rg.choice(['kraft','cartonf'])),u,y+.014+hh*(.22+.46*e),.0,q-.10-.05*e,hh*.44,d-.14,.005,ry=.05*(1-2*e)) for e in range(2)]
            else: [r.m(str(rg.choice(['laine','lainec','bleut','bordt'])),u,y+.05+e*.065,0,q-.12,.06,d-.16,5,5,graine=e) for e in range(3)]
def fiches(r,w,d,h,rg,m='gris',f='grisc'):
    """fichier à tiroirs : porte-étiquette, poignée, un tiroir entrouvert"""
    r.b(m,0,h/2,-.01,w,h-.02,d-.03,.010,2);r.b('acierb',0,.03,0,w-.04,.06,d-.08,.003);nx=max(2,round(w/.45));ny=max(4,round((h-.12)/.30));a=(w-.05)/nx;b=(h-.14)/ny;o=(int(rg.integers(nx)),int(rg.integers(1,ny-1)))
    for i in range(nx):
        for j in range(ny):
            u=-w/2+.025+(i+.5)*a;y=.10+(j+.5)*b;v=d/2-.022+(.13 if (i,j)==o else 0);r.b(f,u,y,v,a-.012,b-.012,.016,.004);r.b('acierc',u,y+b*.16,v+.012,a*.34,.012,.014,.003);r.b('papier',u,y-b*.12,v+.009,a*.36,b*.20,.002,0)
            if (i,j)==o: [r.b(str(rg.choice(['kraft','papier','bleul'])),u,y+.02,v-.12+q*.022,a-.06,b-.05,.004,0) for q in range(5)];r.b(m,u,y-b/2+.02,v-.07,a-.03,.006,.13,0)
def chariot(r,w,d,h,rg,m='rouges',quoi='livres'):
    for u in(-w/2+.03,w/2-.03): [r.c('acierc',(u,.09,v),(u,h-.02,v),.014,n=10) for v in(-d/2+.04,d/2-.04)];r.t('acierc',[(u,h-.03,-d/2+.04),(u,h,-d/2+.10),(u,h,d/2-.10),(u,h-.03,d/2-.04)],.013)
    for a in(-1,1):
        for b in(-1,1): r.c('caout',(a*(w/2-.03)-.012,.045,b*(d/2-.04)),(a*(w/2-.03)+.012,.045,b*(d/2-.04)),.044,n=16,ch=.004)
    for y in(.18,.52,.84):
        if y>h-.1: continue
        r.b(m if y>.8 else 'grisc',0,y,0,w-.05,.022,d-.06,.004,2)
        if quoi=='livres': 
            u=-w/2+.08
            while u<w/2-.10: b=float(rg.uniform(.02,.05));H=float(rg.uniform(.18,.26));r.b(str(rg.choice(['bordl','bleul','vertl','kraft','ocrel','grisl'])),u+b/2,y+.012+H/2,0,b-.003,H,.17,.003,rz=float(rg.normal(0,.03)));u+=b
        else:
            if y>.8: [r.c(c,(u,y+.012,v),(u,y+.012+H,v),.030,n=16,ch=.004) for c,u,v,H in(('blancm',-.22,.05,.12),('verrebt',-.12,-.08,.15),('ocrel',-.02,.08,.10),('blancm',.10,-.05,.13))];r.b('acierc',.22,y+.022,.02,.20,.022,.30,.006,2)
            elif y>.5: r.b(m,0,y+.13,0,w-.12,.22,d-.12,.010,2);[r.b('acierc',0,y+.08+e*.10,d/2-.052,.18,.012,.016,.003) for e in(0,1)]
            else: [r.m(c,0,y+.05+e*.065,0,w-.2,.062,d-.2,5,6,graine=e) for e,c in enumerate(('cremet','bleuc','cremet'))]
def sacsport(r,w,d,h,m,f):
    r.m(m,0,h*.36,0,w*.98,h*.70,d*.96,3.4,10,plis=.005,graine=3);r.b(f,0,h*.38,0,w*.20,h*.71,d*.98,.02,2);r.t('noir',[(-w*.26,h*.62,d*.2),(-w*.18,h*.96,d*.10),(w*.18,h*.96,d*.10),(w*.26,h*.62,d*.2)],.011);r.b('acierc',0,h*.71,0,w*.7,.008,.014,.001)
def caisse_(r,w,d,h,m='vertl',lab='papier'):
    r.b(m,0,h/2,0,w,h-.02,d,.018,2);r.b('noir',0,h*.72,0,w+.006,.018,d+.006,.003);[r.b('acierc',u,h*.72,d/2+.004,.045,.07,.014,.004) for u in(-w*.28,w*.28)];r.b('caout',0,h*.45,d/2+.012,w*.28,.026,.024,.006,2);r.b(lab,-w*.24,h*.30,d/2+.002,w*.26,h*.18,.002,0);[r.b('caoutn',a*(w/2-.02),h/2+b*(h/2-.035),c*(d/2-.02),.05,.05,.05,.008) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
def secours(r,w,d,h):
    caisse_(r,w,d,h,'rouges','blancm');r.b('blancm',.06,h*.42,d/2+.003,.15,.045,.003,0);r.b('blancm',.06,h*.42,d/2+.003,.045,.15,.003,0)
def touret(r,w,d,h,rg,m='bordl'):
    e=.045;R_=h/2
    for u in(-w/2+e/2,w/2-e/2): r.c('planche',(u-e/2,R_,0),(u+e/2,R_,0),R_-.002,n=40,ch=.004);[r.c('acierc',(u+(e/2+.001)*(1 if u>0 else -1),R_+.22*np.cos(a),.22*np.sin(a)),(u+(e/2+.010)*(1 if u>0 else -1),R_+.22*np.cos(a),.22*np.sin(a)),.014,n=8) for a in np.arange(5)*1.2566]
    r.c('cartonf',(-w/2+e,R_,0),(w/2-e,R_,0),R_*.42,n=30)
    for j,q in enumerate((.50,.56,.62,.68)):
        n=int((w-2*e)/.034)
        for i in range(n): r.c(m,(-w/2+e+(i)*.034+.002,R_,0),(-w/2+e+(i+1)*.034-.002,R_,0),R_*q+.017,n=30,ch=.012) if j==3 else None
    r.t(m,[(.05,R_*.32,R_*.60),(.06,.10,R_*.9),(.10,.018,R_*1.0+.05)],.014)
def pompe(r,w,d,h,rg):
    r.b('acierb',0,.05,0,w,.10,d,.010,2);[r.b('caoutn',a*(w/2-.08),.012,b*(d/2-.07),.10,.024,.10,.006) for a in(-1,1) for b in(-1,1)]
    r.c('vertl',(-w*.42,.42,.02),(-w*.02,.42,.02),.20,n=36,ch=.020);[r.c('vertl',(-w*.40+i*.05,.42,.02),(-w*.385+i*.05,.42,.02),.218,n=36) for i in range(int(w*.36/.05))];r.b('noir',-w*.22,.65,.02,.16,.08,.14,.010,2)
    r.c('fonte',(w*.02,.42,.02),(w*.16,.42,.02),.24,n=36,ch=.018);r.c('acierc',(-w*.02,.42,.02),(w*.02,.42,.02),.05,n=16);[r.c('acierc',(w*.16,.42+.17*np.cos(a),.02+.17*np.sin(a)),(w*.175,.42+.17*np.cos(a),.02+.17*np.sin(a)),.014,n=6) for a in np.arange(8)*.7854]
    [r.b('acierb',u,.16,.02,.12,.14,.30,.008) for u in(-w*.34,-w*.10,w*.09)]
    r.t('bleul',[(w*.16,.42,.02),(w*.30,.42,.02),(w*.30,h-.12,.02),(w*.30,h-.12,-d/2+.06)],.055,14,.12,5);r.t('bleul',[(w*.09,.64,.02),(w*.09,1.05,.02),(-w*.24,1.05,.02),(-w*.24,1.05,-d/2+.06)],.045,14,.10,5)
    for u,y in((w*.30,.86),(-w*.08,1.05)): r.c('laiton',(u,y,.02),(u,y,.16),.022,n=12);r.t('rouge',[(u+.075*np.cos(a),y+.075*np.sin(a),.16) for a in np.arange(9)*.7854],.009,6,.02,2)
    for u,y in((w*.09,.86),): r.c('laiton',(u,y,.06),(u,y,.13),.016,n=10);r.c('blancm',(u,y,.13),(u,y,.155),.062,n=26,ch=.004);r.b('noir',u,y+.015,.157,.004,.05,.002,0,rz=.5)
    r.b('gris',-w*.36,1.12,-d/2+.10,.30,.42,.14,.010,2);[r.c(c,(-w*.36-.07+i*.07,1.22,-d/2+.17),(-w*.36-.07+i*.07,1.22,-d/2+.185),.014,n=10) for i,c in enumerate(('vVert','ambre','vRouge'))];r.c('rouge',(-w*.36,1.06,-d/2+.17),(-w*.36,1.06,-d/2+.20),.032,n=18,ch=.005)
def fauteuil_(r,w,d,h,m='bordt',b='noyer',rg=None):
    for a in(-1,1): [r.c(b,(a*(w/2-.07),.0,v),(a*(w/2-.05),.22,v*.96),.018,.024,n=10) for v in(-d/2+.10,d/2-.10)];r.m(m,a*(w/2-.065),.44,.02,.12,.36,d*.86,4,8);r.b(b,a*(w/2-.065),.625,.03,.09,.022,d*.70,.008,2)
    r.b(b,0,.235,0,w-.10,.05,d-.12,.008,2);r.m(m,0,.38,.04,w-.24,.18,d*.78,4.2,9,plis=.0015);r.m(m,0,h*.60,-d/2+.13,w-.20,h*.66,.17,4,10,plis=.0015);coussin(r.k,'cremet',*r.M(.02,.56,-.10),.36,.34,.13,ry=r.ry,rx=-.35)
def culture(r,w,d,h,rg):
    """étagère de culture : bacs de semis, rampes horticoles, irrigation"""
    for u in(-w/2+.02,w/2-.02): [r.b('acierb',u,h/2,v,.035,h,.035,.004) for v in(-d/2+.02,d/2-.02)]
    n=4 if h>2 else 3
    for i in range(n):
        y=.22+i*(h-.40)/n+.02;r.b('grisc',0,y,0,w-.05,.022,d-.05,.003);r.b('noir',0,y+.05,0,w-.10,.075,d-.10,.006,2);r.b('terre',0,y+.085,0,w-.13,.010,d-.13,0)
        for u in np.arange(-w/2+.14,w/2-.10,.17):
            q=r.M(float(u),y+.085,float(rg.uniform(-.04,.04)));buisson(r.k,q[0],q[1]+.05,q[2],.085,float(rg.uniform(.10,.20)),rg,9)
        yl=.22+(i+1)*(h-.40)/n-.03;r.b('acierb',0,yl,0,w-.06,.022,.13,.004);r.b('lrose' if i%2==0 else 'neutre',0,yl-.014,0,w-.14,.006,.05,0)
    r.t('caoutn',[(w/2-.03,.05,-d/2+.05),(w/2-.03,h-.1,-d/2+.05)],.010);r.b('bleul',0,.10,0,w*.4,.16,d-.12,.02,2)
def epicerie(r,w,d,h,rg):
    for u in(-w/2+.02,w/2-.02): r.b('noyer',u,h/2,0,.035,h,d,.005)
    n=5;H=[.10+i*(h-.14)/n for i in range(n+1)]
    for i,y in enumerate(H):
        r.b('noyer',0,y,0,w-.05,.026,d,.004)
        if i==n: continue
        hh=H[i+1]-y-.05;u=-w/2+.09
        while u<w/2-.10:
            q=int(rg.integers(6));b=.10
            if q==0: r.c('acierc',(u,y+.014,.05),(u,y+.014+.12,.05),.042,n=18,ch=.004);r.c(str(rg.choice(['bordl','vertl','ocrel'])),(u,y+.03,.05),(u,y+.11,.05),.0428,n=18,bouts=False);r.c('acierc',(u,y+.014,-.08),(u,y+.134,-.08),.042,n=16)
            elif q==1: H2=min(hh,.24);r.c('verrebt',(u,y+.014,0),(u,y+.014+H2*.7,0),.040,n=18);r.c('verrebt',(u,y+.014+H2*.7,0),(u,y+.014+H2*.95,0),.030,.014,n=14)
            elif q==2: a=min(hh,.22);r.b(str(rg.choice(['kraft','ocrel','bordl','cremet'])),u+.02,y+.014+a/2,.02,.13,a,.16,.006,2);b=.16
            elif q==3: r.c('passp',(u,y+.014,.02),(u,y+.014+.15,.02),.050,n=20);r.c('laiton',(u,y+.164,.02),(u,y+.184,.02),.047,n=20)
            elif q==4: r.b('planche',u+.05,y+.07,0,.22,.12,d-.10,.006);[r.m(str(rg.choice(['fruitr','fruito','fruitv'])),u+.05+a*.06,y+.13,c*.07,.075,.07,.075,2.1,6) for a in(-1,0,1) for c in(-1,0,1)];b=.26
            else: b=.07
            u+=b
def froid(r,w,d,h):
    r.b('blancm',0,h/2+.03,-.01,w,h-.06,d-.06,.030,3);r.b('noir',0,.04,0,w-.06,.08,d-.10,.004)
    for y0,y1 in((.10,.78),(.80,h-.03)): r.b('blancm',0,(y0+y1)/2,d/2-.030,w-.008,y1-y0,.045,.020,3);r.b('acierc',-w/2+.07,(y0+y1)/2+.08*(1 if y0<.5 else -1),d/2+.010,.022,min(.5,(y1-y0)*.6),.026,.008,2)
    r.b('ecrane',w*.22,h-.35,d/2-.006,.12,.05,.003,0);r.b('ocrel',-.05,1.50,d/2-.006,.07,.07,.003,0,rz=.1);r.b('papier',.08,1.42,d/2-.006,.12,.16,.002,0,rz=-.05)
def banquette_(r,w,d,h,rg,m='cuirn'):
    r.b('noyer',0,.24,0,w,.34,d-.03,.010,2);n=max(2,round(w/.6));[r.b('noyerf',-w/2+(i+.5)*w/n,.24,d/2-.010,w/n-.03,.27,.010,.003) for i in range(n)];r.b('noir',0,.035,0,w-.06,.07,d-.10,.003);r.m(m,0,h-.10,0,w-.01,.13,d-.01,7,10,plis=.0012)
def patere_(r,w,d,h,rg,cols=('bordt','lainef','bleut','laine'),n=4):
    """portemanteau de bois mural : lattes, tablette, vestes suspendues"""
    a=(0,0,0);zb=-d/2+.02;r.b('noyerf',0,h*.52,zb,w,h*.98,.02,.003)
    for u in np.arange(-w/2+.035,w/2-.01,.085): r.b('noyer',float(u),h*.52,zb+.022,.060,h*.98,.022,.004)
    r.b('noyer',0,1.78,zb+.045,w-.06,.12,.03,.006,2);r.b('noyer',0,h-.05,zb+.15,w,.034,.29,.006,2)
    for i in range(n):
        u=-w/2+(i+.5)*w/n;r.c('laiton',(u,1.78,zb+.05),(u,1.80,zb+.15),.009,n=10);r.m('laiton',u,1.805,zb+.155,.028,.028,.028,2.2,4)
        if i!=2: veste(r.k,*r.M(u,1.74,zb+.07),r.n(),cols[i%len(cols)],cols[(i+1)%len(cols)])
    for i in range(int(rg.integers(2,4))): r.b(str(rg.choice(['kraft','grisl','cartonf'])),-w*.32+i*w*.30,h-.033+.09,zb+.15,.30,.18,.23,.006,ry=float(rg.normal(0,.05)))
def litmed(r,w,d,h,rg,c='bleuc'):
    """lit médicalisé (tête en −v) : châssis à vérin, dossier relevé, barrières, potence"""
    r.b('grisc',0,.20,0,w*.62,.10,d*.62,.02,2);[(r.c('caout',(a*w*.36-.02,.06,b*d*.38),(a*w*.36+.02,.06,b*d*.38),.058,n=20,ch=.005),r.c('acierc',(a*w*.36,.10,b*d*.38),(a*w*.36,.26,b*d*.38),.018,n=10)) for a in(-1,1) for b in(-1,1)]
    [r.b('acierc',a*w*.24,.33,0,.05,.22,.40,.008) for a in(-1,1)];r.b('grisc',0,.45,0,w*.84,.05,d*.90,.014,2)
    for v,H in((-d/2+.04,.42),(d/2-.04,.30)): r.b('laqueb',0,.48+H/2,v,w*.86,H,.05,.030,3);r.b('noyer',0,.48+H*.60,v+(.028 if v<0 else -.028)*-1,w*.60,H*.34,.008,.004)
    r.m('drapb',0,.54,.16,w*.80,.15,d*.66,8,11,plis=.0015);A=.52;r.k.boite('drapb',*r.M(0,.655,-d*.30),w*.80,.14,d*.30,.05,seg=3,ry=r.ry,rx=A if abs(np.cos(r.ry))>.5 else A);r.m('drap',0,.80,-d*.37,w*.52,.13,.34,3.4,9,plis=.004)
    r.m(c,0,.60,.34,w*.83,.09,d*.50,7,12,plis=.004,graine=5);r.m('drap',0,.635,.02,w*.82,.045,.24,6,8,plis=.003)
    for a in(-1,1): r.t('acierc',[(a*w*.45,.50,-.35),(a*w*.45,.80,-.33),(a*w*.45,.80,.25),(a*w*.45,.50,.27)],.012);r.t('acierc',[(a*w*.45,.65,-.34),(a*w*.45,.65,.26)],.008)
    r.c('acierc',(w*.42,.45,-d*.42),(w*.42,1.95,-d*.42),.011,n=10);r.t('acierc',[(w*.42-.11,1.98,-d*.42),(w*.42-.09,1.95,-d*.42),(w*.42+.09,1.95,-d*.42),(w*.42+.11,1.98,-d*.42)],.007);r.m('verres',w*.42-.10,1.80,-d*.42,.10,.22,.045,3,7);r.t('verres',[(w*.42-.10,1.69,-d*.42),(w*.42-.10,1.20,-d*.42),(w*.30,.90,-d*.30)],.004,6)
def armoiremed(r,w,d,h,rg):
    """armoire vitrée à pharmacie : corps laqué, portes de verre, flacons et boîtes rangés, éclairage intérieur"""
    r.b('laqueb',0,h/2,-d/2+.012,w,h,.024,0);[r.b('laqueb',u,h/2,0,.028,h,d,.004) for u in(-w/2+.014,w/2-.014)];n=max(2,round(w/1.0));[r.b('laqueb',-w/2+i*w/n,h/2,0,.022,h,d-.01,.003) for i in range(1,n)]
    for y in(.05,.62,h-.014): r.b('laqueb',0,y,0,w,.028,d,.004)
    r.b('laqueb',0,.33,d/2-.012,w-.03,.52,.020,.004);[(r.b('acierc',-w/2+(i+.5)*w/n+e*.05,.36,d/2+.008,.014,.16,.016,.004)) for i in range(n) for e in(-1,1)];[r.b('noir',-w/2+(i+.5)*w/n,.33,d/2-.001,.006,.52,.002,0) for i in range(n)]
    ys=[.62+i*(h-.66)/4 for i in range(5)]
    for y in ys[1:4]: r.b('verreopa',0,y,-.02,w-.05,.012,d-.09,.001)
    for y in ys[:4]:
        u=-w/2+.09
        while u<w/2-.09:
            q=int(rg.integers(5));H=float(rg.uniform(.09,.20))
            if q<2: r.c(str(rg.choice(['blancm','verrebt','ocrel','bleuc'])),(u,y+.01,.04),(u,y+.01+H*.8,.04),.030,n=14,ch=.003);r.c('blancm',(u,y+.01+H*.8,.04),(u,y+.01+H,.04),.018,n=12);u+=.075
            elif q<4: r.b(str(rg.choice(['blancm','bleuc','cremet','roset','blancm'])),u+.04,y+.01+H/2,.0,.10,H,.17,.003);u+=.125
            else: u+=.06
    r.b('neutre',0,h-.036,d/2-.06,w-.10,.008,.02,0)
    for i in range(n): c=-w/2+(i+.5)*w/n;r.b('verre',c,(.65+h-.03)/2,d/2-.006,w/n-.03,h-.70,.006,0);[r.b('acierc',c+e*(w/n/2-.02),(.65+h-.03)/2,d/2-.006,.018,h-.70,.012,.002) for e in(-1,1)];r.b('acierc',c+.10,1.2,d/2+.010,.014,.18,.016,.004)
def etabli_(r,w,d,h,rg,theme=0):
    """établi de laboratoire (h plateau) : piètement d'acier, tiroirs, plan épais, matériel posé"""
    y=h-.05;r.b('chene' if theme else 'laqueb',0,y+.02,0,w,.055,d,.008,2);r.b('acierc',0,y+.02,d/2+.002,w,.058,.008,.002)
    for a in(-1,1): [r.b('acierb',a*(w/2-.06),y/2,b*(d/2-.06),.06,y,.06,.006,2) for b in(-1,1)];r.b('acierb',a*(w/2-.06),.16,0,.045,.045,d-.14,.004)
    r.b('gris',0,.20,-.05,w-.16,.024,d*.56,.003);r.b('acierb',0,y-.05,-d/2+.06,w-.14,.07,.04,.004)
    r.b('gris',w/2-.42,y-.26,-.02,.56,.44,d-.16,.008,2);[(r.b('grisc',w/2-.42,y-.43+j*.145,d/2-.092,.54,.130,.014,.004),r.b('acierc',w/2-.42,y-.40+j*.145,d/2-.078,.24,.013,.016,.003)) for j in range(3)]
    for i in range(3): u=-w/2+.35+i*.44;r.b(str(rg.choice(['kraft','noir','grisl','vertl'])),u,.212+.13,-.05,.36,.26,.40,.010,2)
    Y=y+.048
    if theme==0:
        ecran(r.k,'ecranonde',*r.M(-w*.33,Y,-d*.24),r.ry+.2,.56,.33);clavier(r.k,*r.M(-w*.33,Y,.12),r.ry+.1)
        r.b('laqueb',.10,Y+.17,-.12,.42,.34,.40,.02,3);r.b('noir',.06,Y+.19,.083,.26,.20,.006,.003);r.b('ecrane',.24,Y+.24,.084,.07,.06,.004,0);[r.c('acierc',(.24,Y+.10+e*.05,.08),(.24,Y+.10+e*.05,.10),.014,n=12) for e in(0,1)]
        r.b('noyer',w*.30,Y+.04,.05,.32,.08,.11,.004);[(r.c('verre',(w*.30-.13+i*.052,Y+.03,.05),(w*.30-.13+i*.052,Y+.17,.05),.013,n=12),r.c(str(rg.choice(['lrose','lbleu','bleuc'])),(w*.30-.13+i*.052,Y+.032,.05),(w*.30-.13+i*.052,Y+.10,.05),.010,n=10)) for i in range(6)]
    elif theme==1:
        r.b('caoutn',-.15,Y+.003,.05,1.2,.006,d*.62,.002);q=r.M(-w*.38,Y,-d*.28);lampebureau(r.k,*q,r.ry+.3,'noir')
        r.b('acierc',-.30,Y+.07,-.02,.36,.12,.26,.008,2);r.b('noir',-.30,Y+.135,-.02,.30,.012,.20,.003);[r.c('cuivre',(-.42+i*.05,Y+.14,-.06),(-.42+i*.05,Y+.17,-.06),.014,n=12) for i in range(5)];[r.t(str(rg.choice(['bordl','bleul','ocrel'])),[(-.14,Y+.08,-.05+i*.03),(.02,Y+.05,-.03+i*.05),(.16,Y+.012,.02+i*.06)],.004,6) for i in range(4)]
        [(r.c('acierc',(.20+i*.05,Y+.012,-.05),(.22+i*.05,Y+.012,.12),.005,n=6),r.c(('bordl','bleul','ocrel')[i%3],(.22+i*.05,Y+.014,.12),(.23+i*.05,Y+.014,.22),.013,n=10,ch=.003)) for i in range(5)]
        for i in range(3): r.b(('ocrel','grisl','bordl')[i],w*.34,Y+.035+0*i,-d*.30+i*.16,.26,.07,.13,.008,2)
    else:
        r.c('acierb',(-w*.30,Y,-.10),(-w*.30,Y+.03,-.10),.15,n=30,ch=.006);r.c('acierc',(-w*.30,Y+.03,-.20),(-w*.30,Y+.62,-.20),.028,n=16);r.b('vertl',-w*.30,Y+.52,-.10,.20,.22,.34,.03,3);r.c('acierc',(-w*.30,Y+.41,.0),(-w*.30,Y+.24,.0),.018,.008,n=14);[r.t('noir',[(-w*.30+.10,Y+.52,-.04),(-w*.30+.17,Y+.52+.13*np.cos(a),-.04+.13*np.sin(a))],.006) for a in(0,2.1,4.2)]
        r.b('fonte',w*.05,Y+.045,.10,.16,.09,.24,.012,2);r.b('fonte',w*.05,Y+.13,.05,.18,.10,.07,.010,2);r.b('fonte',w*.05,Y+.13,.17,.18,.10,.05,.010,2);r.c('acierc',(w*.05,Y+.11,.05),(w*.05,Y+.11,.34),.015,n=12)
        for i in range(4): r.c(str(rg.choice(['acierc','cuivre','laiton'])),(w*.26+i*.07,Y,-.15),(w*.26+i*.07,Y+.05+.03*(i%3),-.15),.030,n=20,ch=.004)
        ecran(r.k,'ecransys',*r.M(w*.30,Y,-d*.10),r.ry-.25,.50,.30)
def cellule(r,w,d,h,rg,c='lbleu'):
    """cellule d'essai vitrée : bâti d'acier, bras de mesure, pièce suspendue, lumière dans les angles"""
    r.b('acierb',0,.10,0,w,.20,d,.012,2);r.b('acierb',0,h-.09,0,w,.18,d,.012,2);[r.b('acierb',a*(w/2-.035),h/2,b*(d/2-.035),.07,h-.3,.07,.006,2) for a in(-1,1) for b in(-1,1)]
    r.b('larm',0,.206,0,w-.14,.012,d-.14,.002)
    for a in(-1,1): r.b('verre',a*(w/2-.03),h/2,0,.010,h-.38,d-.14,0)
    r.b('verre',0,h/2,d/2-.03,w-.14,h-.38,.010,0);r.b('gris',0,h/2,-d/2+.03,w-.14,h-.38,.03,.004);[r.b(c,a*(w/2-.085),h/2,-d/2+.075,.014,h-.46,.014,0) for a in(-1,1)];r.b('neutre',0,h-.186,0,w*.5,.010,d*.4,0)
    r.c('acierb',(0,.21,-.02),(0,.50,-.02),.16,.11,n=32,ch=.01);r.c('acierc',(0,.50,-.02),(0,.54,-.02),.20,n=32,ch=.006);r.b('laqueb',0,.70,-.02,.26,.30,.22,.03,3);r.c('cuivre',(0,.85,-.02),(0,.92,-.02),.08,n=26,ch=.006);r.c(c,(0,.92,-.02),(0,.945,-.02),.05,n=22)
    r.t('ocrel',[(-w*.28,h-.18,-.25),(-w*.28,1.65,-.25),(-w*.12,1.42,-.12),(-w*.05,1.14,-.04)],.035,12,.06,4);[r.c('acierb',p,(p[0],p[1],p[2]+.07),.055,n=18,ch=.006) for p in((-w*.28,1.65,-.285),(-w*.12,1.42,-.155))]
    r.b('ecrane',w*.30,1.30,d/2-.012,.16,.12,.010,.002)
FACES={'n':np.pi,'s':0.,'e':np.pi/2,'o':-np.pi/2}   # vers −z, +z, +x, −x
def pose(k,rg,x0,x1,z0,z1,y=0.,faces=None,sauf=(),themes={}):
    """pose les modèles sur tous les volumes AEGIS de la pièce ; face : opposée au mur le plus proche, ou imposée"""
    faces=faces or {};N={};fait=[]
    for c in PLAN['colliders']:
        n=c.get('kind') or '';yy=c.get('y',0) or 0
        if not(x0<c['x']<x1 and z0<c['z']<z1 and abs(yy-y)<.3): continue
        q=n.replace('AEGIS / ','');i=N.get(q,0);N[q]=i+1
        if q in sauf or f'{q}{i}' in sauf: continue
        hx,hz,h=c['hx'],c['hz'],c['height'];x,z=c['x'],c['z'];f=faces.get(f'{q}{i}',faces.get(q))
        if f is None:
            D={'s':z-hz-z0,'n':z1-z-hz,'e':x-hx-x0,'o':x1-x-hx};L=('s','n') if hx>=hz else ('e','o');f=min(L,key=lambda a:D[a])
        ry=FACES[f] if isinstance(f,str) else f;w,d=(2*hx,2*hz) if f in('n','s') or not isinstance(f,str) else (2*hz,2*hx);r=R(k,x,y,z,ry);t=themes.get(f'{q}{i}',themes.get(q));ok=True
        if q=='bureau assis': bureau(r,w,d,rg,t or ('ecransys','ecrancarte'))
        elif q=='chaise de bureau': chaisebureau(r,rg,t or 'lainef')
        elif q=='baie réseau': baie(r,w,d,h,rg)
        elif q=='rayonnage': rayonnage(k,x,z,ry,w,d,h,rg,5,'noyer','acierb',t or ['livres','livres','boites','livres','objets'],y)
        elif q=='reserve': rayonbacs(r,w,d,h,rg)
        elif q=='fiches': fiches(r,w,d,h,rg)
        elif q=='retours': chariot(r,w,d,h,rg,'noyer')
        elif q=='soins': chariot(r,w,d,h,rg,'rouges','soins')
        elif q=='vestes': patere_(r,w,d,h,rg,t or ('bordt','lainef','bleut','laine'))
        elif q[:4]=='sac-': sacsport(r,w,d,h,*{'sac-rose':('roset','bordt'),'sac-bleu':('bleuc','bleut'),'sac-kaki':('vertl','laine')}[q])
        elif q=='transit': caisse_(r,w,d,h,t or 'vertl')
        elif q=='secours': secours(r,w,d,h)
        elif q=='touret': touret(r,w,d,h,rg,t or 'bordl')
        elif q=='pompe': pompe(r,w,d,h,rg)
        elif q=='fauteuil': fauteuil_(r,w,d,h,t or 'bordt',rg=rg)
        elif q=='culture': culture(r,w,d,h,rg)
        elif q=='epicerie': epicerie(r,w,d,h,rg)
        elif q=='froid': froid(r,w,d,h)
        elif q=='banquette': banquette_(r,w,d,h,rg,t or 'cuirn')
        elif q=='lit médical': litmed(r,w,d,h,rg,t or 'bleuc')
        elif q=='armoire médicale': armoiremed(r,w,d,h,rg)
        elif q=='établi': etabli_(r,w,d,h,rg,t or 0)
        elif q=='cellule technique': cellule(r,w,d,h,rg,t or 'lbleu')
        else: ok=False
        fait.append((q,i,ok,(round(x,2),round(z,2),round(w,2),round(d,2),round(h,2)),f))
    return fait
# ---- coques de pièces
def dalles_sol(k,mat,x0,x1,z0,z1,pas=1.2,y=0.,joint='joint'):
    k.boite(joint,(x0+x1)/2,y-.045,(z0+z1)/2,x1-x0,.05,z1-z0,0)
    for x in np.arange(x0,x1-.02,pas):
        for z in np.arange(z0,z1-.02,pas): k.boite(mat,(x+min(x+pas,x1))/2,y-.012,(z+min(z+pas,z1))/2,min(pas,x1-x)-.005,.024,min(pas,z1-z)-.005,.002)
def poutres(k,x0,x1,L,H,h=.19): [k.ipe('acierb',(x0,H-h/2-.005,z),(x1,H-h/2-.005,z),h,.11,.010) for z in L]
def reglette(k,x,z,l,H,axe='z',mat='tube',larg=.16,pend=.21):
    w,d=(larg,l+.1) if axe=='z' else (l+.1,larg);k.boite('acierb',x,H-pend-.025,z,w,.05,d,.008,seg=2);w,d=(larg-.06,l) if axe=='z' else (l,larg-.06);k.boite(mat,x,H-pend-.052,z,w,.010,d,.003)
    for e in(-1,1): a,b=(x,z+e*l*.36) if axe=='z' else (x+e*l*.36,z);k.cyl('acierb',(a,H-pend,b),(a,H,b),.004,n=5,bouts=False)
def soubassement(k,x0,x1,z0,z1,y=0.,trous=(),m='acierb',h=.10):
    """plinthes d'acier au pied des quatre murs ; trous : (côté, a, b)"""
    for c,(a,b) in(('n',(x0,x1)),('s',(x0,x1)),('o',(z0,z1)),('e',(z0,z1))):
        S=[a];[S.extend((u,v)) for q,u,v in sorted(trous) if q==c];S.append(b)
        for u,v in zip(S[::2],S[1::2]):
            if v-u<.03: continue
            if c in 'ns': k.boite(m,(u+v)/2,y+h/2,(z0+.008 if c=='n' else z1-.008),v-u,h,.016,.003)
            else: k.boite(m,(x0+.008 if c=='o' else x1-.008),y+h/2,(u+v)/2,.016,h,v-u,.003)
