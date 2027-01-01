# pièces mobiles : dix-sept portes, quatre caméras ; chacune porte le nom que le jeu lui connaît
from zones.prison import *
import json
PLAN=(.10,1.0);CENTRE=(0.,2.,0.);DMAX=90;SALE=.55;MOUILLE=0;EXPO=2.9;COUPE=1.;POSE=0;KVU=1
MAN=json.load(open('/home/user/pink-war/dist/assets/prison/prison-v93-collisions.json'))
MM=('acps','acpc','acp','tolep','portep','portepc','noir','jaunep','rou','lampa','lampr','caout')
def P_(k,nom): piece(k,MM,nom);return lambda m:m+'@'+nom
def grille_mobile(k,d):
    """porte coulissante de cellule : cadre, barreaux, serrure, galets"""
    q=P_(k,d['name']);x,z,h=d['x'],d['z'],d['height'];s=np.sign(x);a,b=z-.9,z+.9
    for t in(a+.03,b-.03): k.boite(q('acps'),x,h/2+.02,t,.07,h-.06,.06,.005)
    for y in(.06,1.08,2.1,h-.05): k.boite(q('acps'),x,y,z,.06,.07,1.8,.005)
    for i in range(1,15): k.cyl(q('acp'),(x,.06,a+1.8*i/15),(x,h-.05,a+1.8*i/15),.0135,n=8,bouts=False)
    k.boite(q('portep'),x,1.20,b-.17,.13,.42,.30,.012);k.boite(q('acpc'),x-s*.075,1.22,b-.17,.02,.16,.05,.006);k.cyl(q('noir'),(x-s*.066,1.08,b-.17),(x-s*.070,1.08,b-.17),.018,n=10);k.boite(q('tolep'),x,1.12,z-.18,.05,.20,.46,.008);k.boite(q('acps'),x-s*.05,1.00,z-.18,.12,.02,.50,.004)
    for t in(-.6,.6): k.boite(q('acps'),x-s*.06,h+.06,z+t,.03,.22,.07,.006)
def tablier(k,d,blinde=False):
    """porte pleine : tablier nervuré, cadre, hublot barreaudé, bandes d'usure ; glisse vers le haut ou de côté"""
    q=P_(k,d['name']);x,z,y,h=d['x'],d['z'],d['y'],d['height'];w=2*d['hx'];e=.16 if blinde else .10;k.boite(q('acps'),x,y+h/2,z,w-.02,h-.03,e,.012)
    for v in(-1,1):
        f=z+v*e/2
        for s in(-1,1): k.boite(q('tolep'),x+s*(w/2-.10),y+h/2,f+v*.02,.16,h-.04,.05,.01)
        n=max(1,int(round(h/.8)))
        for i in range(n+1): k.boite(q('tolep'),x,y+.09+(h-.18)*i/n,f+v*.018,w-.362,.14,.05,.01)
        for i in range(n):
            c=y+.09+(h-.18)*(i+.5)/n;H=(h-.18)/n-.20;k.boite(q('portep'),x,c,f+v*.008,w-.40,H,.025,.008)
            if h<2: [k.boite(q('acps'),x,c-H/2+.08+j*.09,f+v*.03,w-.5,.03,.02,.003,rx=.5*v) for j in range(int(H/.09))]
        for s in(-1,1):
            for t in np.linspace(y+.2,y+h-.2,6 if h>2 else 3): k.cyl(q('acpc'),(x+s*(w/2-.10),float(t),f+v*.044),(x+s*(w/2-.10),float(t),f+v*.060),.022,n=8)
        m=int((w-.3)/.24)
        for j in range(m): k.boite(q('jaunep' if j%2 else 'noir'),x-w/2+.15+(w-.3)*(j+.5)/m,y+.09,f+v*.048,(w-.3)/m,.10,.006,0)
        if h>2: k.boite(q('noir'),x,y+h*.60,f+v*.022,.46,.20,.01,.01);k.boite(q('acpc'),x,y+h*.60,f+v*.028,.52,.26,.012,.01) if 0 else [k.boite(q('acpc'),x+b*.25,y+h*.60,f+v*.03,.04,.28,.03,.006) for b in(-1,1)]+[k.boite(q('acpc'),x,y+h*.60+b*.12,f+v*.03,.54,.04,.03,.006) for b in(-1,1)];[k.cyl(q('acps'),(x-.15+.1*j,y+h*.60-.1,f+v*.034),(x-.15+.1*j,y+h*.60+.1,f+v*.034),.008,n=6) for j in range(4)]
        if blinde: [k.boite(q('rou'),x,y+t,f+v*.05,w-.5,.10,.05,.01) for t in(h*.30,h*.86)];[k.cyl(q('acpc'),(x+s*(w/2-.3),y+t,f+v*.07),(x+s*(w/2-.3),y+t,f+v*.10),.05,n=14,ch=.01) for s in(-1,1) for t in(h*.30,h*.86)]
def camera_(k,c):
    """caméra de surveillance sur rotule ; l'objectif regarde vers +z au repos, le jeu la fait pivoter autour de sa fixation"""
    q=P_(k,c['name']);x,y,z=c['x'],c['y'],c['z'];B=lambda m,u,v,w,a,b,d,ch=.01:k.boite(q(m),x+u,y+v,z+w,a,b,d,ch);B('acps',0,0,.02,.20,.18,.44,.03);B('tolep',0,.11,.05,.25,.025,.56,.008);k.cyl(q('acpc'),(x,y,z+.24),(x,y,z+.30),.075,n=18,ch=.008);k.cyl(q('noir'),(x,y,z+.30),(x,y,z+.305),.058,n=18);k.cyl(q('lampr'),(x+.07,y+.065,z+.24),(x+.07,y+.065,z+.25),.011,n=8);k.cyl(q('acps'),(x,y-.09,z-.05),(x,y-.17,z-.05),.045,n=14);B('acps',0,-.20,-.05,.14,.07,.14,.02)
    [B('noir',s*.102,0,-.06+.05*j,.006,.10,.018,0) for s in(-1,1) for j in range(5)]
def geometrie():
    k=debutp();k.mat('caout','1c1d1e','peint',.9) if 'caout' not in k.T else None
    for d in MAN['doors']:
        if abs(d['x'])>3.4: grille_mobile(k,d)
        else: tablier(k,d,'Isolation' in d['name'] or 'Exit' in d['name'])
        x,z,y=d['x'],d['z'],d['y']
        for s in(-1,1): lum((x+(s*1.9 if abs(x)>3.4 else 0),y+min(3.2,d['height']+.2)*.9,z+(0 if abs(x)>3.4 else s*2.)),17 if abs(x)>3.4 else 30,FD if s>0 else CH,r=.15)
    for c in MAN['cameras']: camera_(k,c);lum((c['x'],c['y']+.5,c['z']+1.3),9,FD,r=.1)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(d['x']+(s*u if abs(d['x'])>3.4 else 0),d['y']+h,d['z']+(0 if abs(d['x'])>3.4 else s*u)) for d in MAN['doors'] for s in(-1,1) for u in(.9,2.2) for h in(.9,1.8)]+[(c['x']+a,c['y']-.5,c['z']+1.4) for c in MAN['cameras'] for a in(-.8,.8)]
def lumieres(g): g['nuit'](.02,(.42,.52,.75));lampes8(g,geometrie.lum)
