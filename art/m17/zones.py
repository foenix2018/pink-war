"""Niveau 17 · composition des neuf zones d'après la planche « Le soulèvement des hommes ».

Chaque zone est un secteur de 44 × 44 m (dalle à y = 12 dans le jeu ; ici y = 0, le moteur
remonte le modèle). Le repère local suit le regard du joueur qui entre dans la zone :
u vers l'avant, s vers la droite. Les ouvertures laissent passer les liaisons (14 m) et les
itinéraires d'exploration (9 m). Le couloir central des objectifs (|s| < 4) reste libre.
"""
import math, random
import kit
from kit import Frame

H = 22.0          # demi-côté du secteur
LINK = 7.0        # demi-largeur d'une liaison
EXPLO = 4.5       # demi-largeur d'un départ d'exploration
SIDEWALK = 3.0

# centre, direction d'avancée (regard d'arrivée)
SECTORS = {
    1: ((-145, 125), (0, -1)),
    2: ((-145, 45), (0, -1)),
    3: ((-70, 45), (1, 0)),
    4: ((-70, -35), (0, -1)),
    5: ((10, -35), (1, 0)),
    6: ((10, -115), (0, -1)),
    7: ((105, -115), (1, 0)),
    8: ((105, -25), (0, 1)),
    9: ((105, 65), (0, 1)),
}


# sortie vers la zone suivante (côté du repère local) et départs d'exploration
EXITS = {1: 'front', 2: 'right', 3: 'left', 4: 'right', 5: 'left', 6: 'right', 7: 'right', 8: 'front', 9: None}
EXPLORE = {1: None, 2: 'left', 3: 'right', 4: 'left', 5: 'right', 6: 'front', 7: 'left', 8: 'left', 9: 'left'}


def frame(g, n):
    (cx, cz), (fx, fz) = SECTORS[n]
    F = Frame(g, cx, cz, fx, fz)
    F.zone = n
    return F


def link_len(n):
    """Longueur de la rue de liaison : de la limite du secteur n à celle du secteur suivant."""
    if n + 1 not in SECTORS:
        return 0.0
    (ax, az), _ = SECTORS[n]
    (bx, bz), _ = SECTORS[n + 1]
    return math.hypot(bx - ax, bz - az) - 2 * H


def turned(F, quarter):
    """Repère tourné d'un quart de tour vers la droite (quarter=1) ou la gauche (-1)."""
    if quarter > 0:
        fx, fz = F.rx, F.rz
    else:
        fx, fz = -F.rx, -F.rz
    return Frame(F.g, F.cx, F.cz, fx, fz)


def shell(F, W=H, back=None, front=None, left=None, right=None, seed=1, ivy=(0, 0), **kw):
    """Fronts bâtis : côtés gauche/droit à s = ±W (le long de u), fond et entrée à u = ±H
    (le long de s, entre -W et W). Les ouvertures sont exprimées le long de chaque côté :
    left/right en u, front/back en s."""
    lw = kw.pop('lit', .22)
    facade = kit.facade
    arches = kw.pop('ground_arches', {})
    joined = kw.pop('join_north_roofs',False)
    facade(F, -W, -H, H, -1, gaps=left or (), seed=seed, lit=lw, ivy=ivy[0],ground_arches=arches.get(-1,()),joined_gables=joined,**kw)
    facade(F, W, -H, H, 1, gaps=right or (), seed=seed + 1, lit=lw, ivy=ivy[1], ground_arches=arches.get(1, ()), **kw)
    # repère tourné à droite : s' = -u, u' = s
    R = turned(F, 1)
    facade(R, -H, -W + .01, W - .01, -1, gaps=front or (), seed=seed + 2, lit=lw, **kw)
    facade(R, H, -W + .01, W - .01, 1, gaps=back or (), seed=seed + 3, lit=lw, **kw)


def side_frame(F, side):
    """Repère dont u part du centre vers le côté indiqué ('front', 'right', 'left')."""
    return F if side == 'front' else turned(F, 1 if side == 'right' else -1)


def link_street(F, side, W=H, length=None, seed=7, banners=True, lights=True):
    """Rue de liaison vers la zone suivante : de la façade (u = W) jusqu'à la zone suivante."""
    if length is None:
        length = link_len(F.zone)
    S = side_frame(F, side)
    start = W if side != 'front' else H
    end = H + length
    if F.zone==1 and side=='front':
        kit.facade(S,-LINK,start,start+12,-1,seed=seed,lit=.16,height=16.5)
        kit.facade(S,-LINK-.63,start+12,start+24,-1,seed=seed+6,lit=.12,height=14.1)
        kit.facade(S,-LINK-.84,start+24,end,-1,seed=seed+10,lit=.10,height=11.7)
        kit.facade(S,LINK,start,start+19,1,seed=seed+1,lit=.20,height=17.8)
        kit.facade(S,LINK+.69,start+19,start+29,1,seed=seed+7,lit=.11,height=14.2)
        kit.facade(S,LINK+1.02,start+29,end,1,seed=seed+11,lit=.09,height=11.5)
    elif F.zone==3 and side=='left':
        # Les façades et leurs collisions restent au même endroit ; les combles de
        # la rue commencent après la profondeur de six mètres des façades de place.
        for sd,st in ((-1,seed),(1,seed+1)):
            kit.facade(S,sd*LINK,start,end,sd,seed=st,lit=.25,height=16.5,roof_front_cut=start+6.05)
    elif F.zone==7 and side=='right':
        # The next street steps down in two staggered blocks, retaining its original reserved width.
        slender=getattr(F.g,'slimAllRails',False)
        F.g.slimAllRails=True
        for sign,st in ((-1,seed),(1,seed+7)):
            split=start+(17.6 if sign<0 else 21.3)
            kit.facade(S,sign*LINK,start,split,sign,seed=st,lit=.16,height=18.0 if sign<0 else 17.3)
            kit.facade(S,sign*(LINK+.12),split,end,sign,seed=st+2,lit=.24,height=14.9 if sign<0 else 15.6)
        F.g.slimAllRails=slender
    else:
        kit.facade(S, -LINK, start, end, -1, seed=seed, lit=.25, height=16.5)
        kit.facade(S, LINK, start, end, 1, seed=seed + 1, lit=.25, height=16.5)
    repaved=F.zone in (1,2)
    pavement=('Pavés continus Vesper nord' if F.zone==1 else 'Pavés continus Vesper est') if repaved else 'Pavés mouillés'
    kit.street(S,-LINK,LINK,start if repaved else start-.02,end,sidewalk=2.2,puddles=4,seed=seed,
               surface=pavement,dry_ends=4.8 if repaved else 0.)
    rng = random.Random(seed)
    if banners:
        for k in range(3):
            u = start + 6 + k * (end - start - 10) / 2
            for sd in (-1, 1):
                if rng.random() < .75:
                    S.sign('Enseignes', 'banniere_pw', sd * (LINK - .35), 8.2, u, 1.5, 3.0, rot=math.pi / 2 * sd)
    if lights:
        for k in range(3):
            u = start + 4 + k * (end - start - 8) / 2.5
            kit.string_lights(S, (-LINK + .2, 6.6, u), (LINK - .2, 6.2, u + 3), sag=.6, n=10)


def vista_street(F, W, length=18.0, seed=31, half=LINK):
    """Perspective de rue au fond (sans issue) : deux fronts, chaussée, façade de clôture, bannières."""
    kit.facade(F, -half, H, H + length, -1, seed=seed, lit=.3, height=17.5)
    kit.facade(F, half, H, H + length, 1, seed=seed + 1, lit=.3, height=16.5)
    kit.street(F, -half, half, H - .02, H + length, sidewalk=2.0, puddles=3, seed=seed)
    R = turned(F, 1)
    kit.facade(R, -(H + length), -half + .01, half - .01, -1, seed=seed + 2, lit=.35, height=18)
    for k, sd in ((0, -1), (1, 1), (2, -1)):
        F.sign('Enseignes', 'banniere_pw', sd * (half - .35), 8.0, H + 4 + k * 5, 1.4, 2.8, rot=-sd * math.pi / 2)
    for k in range(2):
        kit.string_lights(F, (-half + .2, 6.4, H + 3 + k * 7), (half - .2, 6.8, H + 6 + k * 7), sag=.6, n=10)


def side_street(F, side, W, half=EXPLO, seed=9):
    """Départ d'exploration : rue transversale pavée de la façade au bord du secteur."""
    S = side_frame(F, side)
    kit.street(S, -half, half, W - .02, H + 4, sidewalk=1.6, puddles=1, seed=seed)


def ground(F, W=H, seed=1, puddles=8, surface='Pavés mouillés', open_ends=(), sidewalk_openings=None):
    """Chaussée pavée et trottoirs. Au débouché réel, pas de béton en travers."""
    kit.street(F,-W,W,-H,H,sidewalk=SIDEWALK,curb=True,puddles=puddles,seed=seed,
               surface=surface,sidewalk_openings=sidewalk_openings)
    for end,u0 in (('back',-H),('front',H-SIDEWALK)):
        gaps=[(-LINK,LINK)] if end in open_ends else []
        lanes=kit._split(-W+SIDEWALK,W-SIDEWALK,gaps) if gaps else [(-W+SIDEWALK,W-SIDEWALK)]
        for a,b in lanes:
            F.P('Trottoir',[(a,.058,u0),(b,.058,u0),(b,.058,u0+SIDEWALK),(a,.058,u0+SIDEWALK)])


def _frayed_cloth(F, region, s, top, u, width, height, phase=0, rot=0, material="Toile portée Épars",steps=24,rows=3):
    au,av,bu,bv=kit.atlas_uv(region)
    cs,sn=math.cos(rot),math.sin(rot)
    horizontal=region=='banderole_pw'
    anchors=(0.,.14,.33,.50,.68,.83,1.) if horizontal else (0.,.32,.67,1.)
    def point(a,b):
        x=(a-.5)*width
        pinch=min(abs(a-t) for t in anchors)
        slack=math.sin(math.pi*a)**.75
        wave=.17*math.sin(a*6.7*math.pi+phase)*(.25+.75*(1-b))
        wave+=.12*math.cos(a*12.7*math.pi+phase+.48*b)*(1-b)
        wave+=.17*math.sin(a*math.pi*2.3+.8)*((1-b)**1.35)
        sag=(.29 if horizontal else .14)*slack+(.35 if horizontal else .19)*pinch
        torn=(.10*math.sin(47*a+phase)+.07*math.cos(99*a))*(1-b)**3
        return F.W(s+x*cs-wave*sn,top-height*(1-b)-sag+torn,u+x*sn+wave*cs)
    for i in range(steps):
        a,b=i/steps,(i+1)/steps
        for j in range(rows):
            h,k=j/rows,(j+1)/rows
            F.g.poly(material,[point(a,h),point(b,h),point(b,k),point(a,k)],
                    [(au+(bu-au)*x,av+(bv-av)*y) for x,y in ((a,h),(b,h),(b,k),(a,k))])
        if i not in (4,18,21):
            F.g.poly('Ourlet Épars',[point(a,.008),point(b,.008),point(b,.034),point(a,.034)])
    for a in anchors:
        x,y,z=point(a,.957);tx,ty,tz=point(a,1.)
        F.g.cyl('Rail acier',(x,y,z),(tx,ty+.031,tz),.017,5)
        F.g.cyl('Câble',(tx,ty+.031,tz),(tx+sn*.06,ty+.093,tz-cs*.06),.012,5)
    return point


def _barrage_foreground(F):
    rng=random.Random(17517)
    # Éclats de corniche et ferraille au droit de la seconde masse d'éboulis.
    for i in range(15):
        t=rng.random()*math.tau;r=rng.uniform(.25,1.42)
        s=-7.65+math.cos(t)*r; u=-1.24+math.sin(t)*r
        h=rng.uniform(.12,.29)
        _fractured_epars_block(F,s,u,rng.uniform(.12,.29),rng.uniform(.12,.24),h,t,rng)
    for i in range(5):
        kit.cable_run(F,[(-8.14+i*.21,.19,-1.7),(-8.39+i*.24,.34,-1.5),(-8.50+i*.22,.43,-1.08)],r=.019,mat='Acier rouillé')
    # Charges et rideaux à l'intérieur de l'emprise déjà bloquée par les étals.
    for u in (-8.1,-5.7,-3.1):
        for d in (-.39,.38):
            F.box('Bois caisse',-9.60,.55,u+d,.76,.045,.58)
            F.box('Caisse militaire',-9.75,.31,u+d,.42,.33,.41)
        F.box('Toile écrue',-9.56,.86,u-.14,.75,.027,.49)
        F.box('Fonte noire',-9.20,1.14,u+.35,.24,.25,.27)
        F.box('Ampoule chaude',-9.20,1.17,u+.185,.15,.09,.026)
        kit.cable_run(F,[(-9.2,1.09,u+.42),(-9.61,.91,u+.50),(-10.25,.84,u+.52),(-10.80,1.06,u+.54)],r=.021)
    for s,u in ((-8.8,-8.25),(-8.85,-5.45),(-8.9,-2.8)):
        F.cyl('Fonte noire',(s,3.8,u),(s,2.77,u),.019,7)
        F.cyl('Fonte noire',(s,2.79,u),(s,2.55,u),.07,9,r2=.235)
        F.cyl('Ampoule chaude',(s,2.56,u),(s,2.52,u),.104,9)
        F.light(s,2.53,u,0xffad6a,1.68,13)
    # Des éclats de matière au sol plutôt qu'une plaque lisse.
    for i in range(57):
        s=rng.uniform(-7.3,7.3);u=rng.uniform(-16.5,15.3)
        if abs(s)<2.65 and rng.random()<.54: continue
        r=rng.uniform(.029,.11)
        F.P(rng.choice(('Feuillage brun','Gravats','Pierre sombre','Feuillage automne')),
            [(s-r,.079,u),(s+.03,.078,u-r*1.1),(s+r,.078,u+.025),(s-.02,.077,u+r*1.2)])

def _epars_wall(F,n,side):
    # Soubassement humide, parements déchaussés et piédroits ébréchés du vrai front bâti.
    rng=random.Random(610+side)
    inward=-side
    def surf(u,y,ds=.065):
        return (n+inward*ds,y,u)
    for u0,u1 in ((-12.6,-9.6),(-1.5,.9),(7.7,9.3),(15.4,17.1)):
        for i in range(9):
            u=rng.uniform(u0,u1);y=rng.uniform(.13,2.1)
            w=rng.uniform(.12,.48);h=rng.uniform(.10,.52)
            mat=rng.choice(('Pied de mur mouillé','Enduit délavé','Pierre sombre'))
            F.P(mat,[surf(u,y),surf(u+w,y+.045),surf(u+w*.86,y+h),surf(u+.12,y+h*.76)])
    for u in (-11.6,-1.15,8.35,16.3):
        F.box('Pierre sombre',n+inward*.074,.21,u,.19,.42,.39)
        for i in range(8):
            y=.43+i*.28
            depth=.14 if i%2 else .21
            F.box('Enduit délavé',n+inward*.064,y,u+(i%3-1)*.025,depth,.253,.34)
    for u in (-10.9,-1.5,9.8,16.55):
        F.cyl('Zinc toiture',(n+inward*.18,.18,u),(n+inward*.18,4.14,u),.046,8)
        F.cyl('Acier rouillé',(n+inward*.18,.18,u),(n+inward*.34,.11,u+.15),.049,7)
        for y in (.63,1.88,3.52):
            F.box('Fonte noire',n+inward*.151,y,u,.15,.044,.11)

def _epars_cracks(F):
    rng=random.Random(671)
    # Fractures et reprises réelles de chaussée, à fleur du sol.
    for s,u in ((-4.9,-12),(-3.9,-5.7),(-1.6,-7.2),(3.8,-10.7),(1.2,-4.8),(4.1,-.8),(-4.4,1.8),(-2.8,7.5),(3.1,10.4),(.85,16.9)):
        x,z=s,u
        for j in range(5):
            nx=x+rng.uniform(-.42,.44);nz=z+rng.uniform(.25,.76)
            d=rng.uniform(.013,.032)
            F.P('Fonte noire',[(x-d,.092,z),(nx-d*.8,.092,nz),(nx+d,.092,nz),(x+d,.092,z)])
            if j%2==0:
                F.P('Pierre sombre',[(x,.091,z),(x+d,.091,z),(x+rng.uniform(.15,.43),.091,z+.18)])
            x,z=nx,nz
    # Traces d'anciennes traversées; trait discontinu et rainuré par les pavés.
    for u in (-11.6,11.6):
        for i in range(7):
            s=-5.15+i*1.61
            if (i==2 and u<0) or (i==5 and u>0):continue
            for j in range(9):
                z=u+j*.194
                x=s+rng.uniform(-.05,.08); w=rng.uniform(.48,.75)
                F.P('Peinture blanche',[(x,.074,z),(x+w,.074,z+.007),(x+w*.92,.074,z+.132),(x+.042,.074,z+.152)])

def _fractured_epars_block(F,s,u,w,d,h,turn,rng,base=.055,tipped=0):
    # Cassure irrégulière sur deux étages ; feuillures en face et pans biseautés.
    n=7
    a,b=math.cos(turn),math.sin(turn)
    rings=[]
    for level,scale,shift in ((.05,1.,0),(.42,1.10,.038),(1.,.75,.10)):
        ring=[]
        for i in range(n):
            t=i/n*math.tau
            q=rng.uniform(.82,1.09)
            x=math.cos(t)*w*scale*q+shift
            z=math.sin(t)*d*scale*q
            y=base+h*(level+(rng.random()-.45)*.1)+math.sin(t)*tipped*(.8+.2*scale)
            ring.append((s+x*a-z*b,max(.048,y),u+x*b+z*a))
        rings.append(ring)
    for k in range(2):
        for i in range(n):
            j=(i+1)%n
            ring,nxt=rings[k:k+2]
            mat=('Épars mortier','Épars dalle brisée','Épars éclat pierre','Épars dalle brisée')[(i+2*k)%4]
            F.P(mat,[ring[i],ring[j],nxt[j],nxt[i]])
    c=(s+.025,h*1.03+base,u+.01)
    for i in range(n):
        F.P('Épars dalle brisée' if i%3 else 'Épars éclat pierre',[c,rings[-1][(i+1)%n],rings[-1][i]])

def _epars_epicerie(F):
    # Seconde peau d'une vraie devanture : montants, portes sur charnières,
    # bocaux et caisses derrière la marquise au lieu d'un rectangle lumineux.
    for u in (-10.9,-8.6,-6.2,-3.8,-1.62):
        F.box('Menuiserie',-10.83,1.63,u,.23,3.22,.21)
        F.box('Enduit délavé',-10.82,.15,u,.29,.26,.29)
        for y in (.63,2.52):
            F.box('Acier rouillé',-10.69,y,u,.032,.17,.13)
    for y,h in ((.38,.14),(.95,.12),(2.64,.15),(3.10,.18)):
        F.box('Menuiserie',-10.79,y,-6.15,.22,h,9.42)
    for u in (-9.8,-7.4,-5.0,-2.65):
        for y in (1.24,1.74,2.16):
            F.box('Bois caisse',-10.36,y,u,.66,.05,1.63)
            for i in range(4):
                z=u+(i-1.5)*.32
                if (i%2==0 and y>1.3):
                    F.cyl('Plastique bidon',(-10.16,y+.04,z),(-10.16,y+.26,z),.075,7,r2=.067)
                    F.cyl('Fonte noire',(-10.16,y+.26,z),(-10.16,y+.29,z),.052,7)
                else:
                    F.box('Bois caisse',-10.08,y+.161,z,.27,.25,.25)
                    F.box('Toile écrue',-9.94,y+.165,z,.012,.09,.13)
        for d in (-.77,.77):
            F.box('Acier rouillé',-10.38,.83,u+d,.57,.047,.045)
            F.box('Menuiserie',-10.65,1.48,u+d,.10,2.21,.06)
    for u in (-8.6,-3.8):
        F.cyl('Acier rouillé',(-10.79,3.12,u),(-8.34,2.63,u),.025,7)
        F.cyl('Acier rouillé',(-10.79,2.41,u),(-8.34,2.63,u),.019,7)
    for y in (3.15,3.28):
        F.box('Menuiserie',-10.65,y,-6.1,.11,.08,9.65)

def _epars_crate(F,s,y,u,w,d,h,rot,wood=False,compact=False):
    # Caisse à angles abattus. Le couvercle a son propre joint et ses charnières.
    cs,sn=math.cos(rot),math.sin(rot)
    def P(x,yy,z):
        return (s+x*cs-z*sn,y+yy,u+x*sn+z*cs)
    def box(m,x,yy,z,ww,hh,dd):
        xx,yy,zz=P(x,yy,z)
        F.box(m,xx,yy,zz,ww,hh,dd,rot=-rot)
    x,z=w*.5,d*.5
    c=min(.095,w*.095,d*.14)
    ring=[(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c),(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c)]
    base='Bois caisse' if wood else 'Caisse peinte Épars'
    rim='Acier rouillé' if wood else 'Fonte noire'
    for k in range(8):
        a,b=ring[k],ring[(k+1)%8]
        for lo,hi,scale,mat in ((.068,h-.102,1.,base),(h-.102,h-.069,1.023,rim),(h-.069,h-.025,1.047,base)):
            F.P(mat,[P(a[0]*scale,lo,a[1]*scale),P(b[0]*scale,lo,b[1]*scale),
                     P(b[0]*scale,hi,b[1]*scale),P(a[0]*scale,hi,a[1]*scale)])
    F.P(base,[P(a*1.047,h-.025,b*1.047) for a,b in ring][::-1])
    if compact:
        zf=-z-.014
        for offset in (-w*.32,w*.32):
            F.P(rim,[P(offset-.034,h*.105,zf),P(offset+.034,h*.105,zf),
                     P(offset+.034,h-.062,zf),P(offset-.034,h-.062,zf)])
            F.P('Rail acier',[P(offset-.046,h-.125,zf-.004),P(offset+.046,h-.125,zf-.004),
                              P(offset+.046,h-.052,zf-.004),P(offset-.046,h-.052,zf-.004)])
        box('Toile écrue',w*.113,h*.52,-z-.018,w*.203,.068,.015)
        return
    # Patins porteurs ; rainures et ferrures sur les faces exposées.
    for xx in (-w*.31,w*.31):
        box(rim,xx,.039,0,.12,.078,d*.94)
        box(rim,xx,h-.035,z+.022,.141,.107,.061)
        box('Rail acier',xx,h-.128,-z-.027,.084,.157,.045)
    for sign in (-1,1):
        zf=sign*(z+.012)
        for xx in (-w*.39,w*.39):
            F.P(rim,[P(xx-.032,h*.11,zf),P(xx+.032,h*.11,zf),P(xx+.032,h*.82,zf),P(xx-.032,h*.82,zf)])
        for yy in (.164,h-.159):
            mat='Menuiserie' if wood else rim
            F.P(mat,[P(-w*.33,yy-.022,zf),P(w*.33,yy-.022,zf),P(w*.33,yy+.022,zf),P(-w*.33,yy+.022,zf)])
    for xx in (-x-.012,x+.012):
        box(rim,xx,h*.56,-.112,.045,.093,.052)
        box(rim,xx*1.028,h*.54,0,.042,.038,.273)
    # Porte-étiquette et usure des points de prise.
    box('Toile écrue',w*.113,h*.52,-z-.018,w*.203,.092,.015)
    box('Fonte noire',w*.113,h*.49,-z-.029,w*.153,.013,.009)

def _epars_crate_group(F,s,u,seed):
    rng=random.Random(seed)
    for i,(off,w,d,h) in enumerate(((-.65,1.04,.72,.57),(.62,.91,.76,.52))):
        _epars_crate(F,s,.022,u+off,w,d,h,math.pi/2+rng.uniform(-.16,.12),wood=(i+seed)%3==0)
    _epars_crate(F,s+.025,.53,u+.62,.80,.61,.37,math.pi/2+.055,wood=seed%2==0)
    F.col('Caisses de ravitaillement',s,u,.91,2.53,.91)

def _epars_flanks(F):
    rng=random.Random(5751)
    # Premier plan peuplé aux deux bords : chicane garde son passage central large.
    # Éboulis en profil triangulaire : haut contre le mur, débris de plus en plus fins vers la voie.
    # Les masses et leur emprise ne débordent pas dans le passage central ou vers les objectifs.
    for s,u in ((-8.42,-8.95),(-7.88,-6.2)):
        outline=[(s-1.64,.071,u-1.83),(s+.1,.071,u-1.70),(s+1.42,.071,u-.73),(s+1.73,.071,u+.55),
                 (s+.58,.071,u+1.91),(s-1.1,.071,u+1.86),(s-1.75,.071,u+.77)]
        peak=(s-.78,.87,u-.38)
        for i in range(len(outline)):
            F.P('Épars poussière humide',[peak,outline[(i+1)%len(outline)],outline[i]])
        for j in range(19):
            ds=rng.uniform(-1.42,1.46);du=rng.uniform(-1.61,1.56)
            inside=max(0,1-abs(du)/1.71)*max(0,min(1.,(.95-ds)/2.0))
            h=rng.uniform(.075,.32)*(.78+inside*.65)
            wi=rng.uniform(.13,.50);de=rng.uniform(.12,.52)
            _fractured_epars_block(F,s+ds,u+du,wi,de,h,rng.uniform(0,math.tau),rng,
                                   base=.056+inside*.72,tipped=rng.uniform(-.07,.08)*inside)
        for j in range(18):
            ds=rng.uniform(.83,1.74);du=rng.uniform(-1.85,1.82)
            w=rng.uniform(.027,.098);h=rng.uniform(.016,.052)
            x,z=s+ds,u+du
            t=rng.uniform(0,math.tau);a,b=math.cos(t),math.sin(t)
            ring=[(x+v*a-d*b,.064,z+v*b+d*a) for v,d in ((-w,-.58*w),(.84*w,-.68*w),(.65*w,.66*w),(-.79*w,.57*w))]
            for k in range(4):
                F.P('Épars dalle brisée' if k%2 else 'Épars mortier',[(x+.14*w,.064+h,z-.12*w),ring[(k+1)%4],ring[k]])
        F.col('Éboulis de façade',s-.26,u,2.94,3.12,1.28)
    for i,(s,u,w,h,t) in enumerate(((-8.93,-8.47,.70,.38,.22),(-8.52,-7.57,.77,.43,-.18),
                                      (-8.19,-6.86,.62,.37,.28),(-9.05,-9.60,.73,.37,.33))):
        _fractured_epars_block(F,s,u,w,.51,h,rng.uniform(-.45,.65),rng,base=.29,tipped=t)
        for j in range(2):
            x=s-.23+j*.38
            kit.cable_run(F,[(x,.79,u-.02),(x+.20,.96,u-.08),(x+.42,1.09,u+.045),(x+.46,1.075,u+.20)],r=.014,mat='Acier rouillé')
    for j in range(4):
        a=-6.55-j*.18
        kit.cable_run(F,[(a,.11,-8.1),(a-.27,.21,-7.72),(a-.54,.32,-7.15),(a-.87,.44,-6.8)],r=.018,mat='Acier rouillé')
    for s,u in ((-7.2,-4.05),(6.0,-6.9)):
        kit.jersey(F,s,u,rot=math.pi/2,length=1.6)
        F.col('Chicane de premier plan',s,u,.73,1.72,.80)
        kit.sandbag_wall(Frame(F.g,F.cx,F.cz,F.fx,F.fz,F.y+.67),s,u,1.50,rows=1,rot=math.pi/2)
    for s,u in ((6.8,-10.75),(8.2,-8.6)):
        _epars_crate_group(F,s,u,141+int(u))
        for d in (-.31,0,.32):
            kit.cable_run(F,[(s+.29,.87,u+d),(s-.02,.35,u+d+.13),(s-.45,.079,u+d+.76),(s-.67,.08,u+d+1.23)],r=.024)
    _epars_epicerie(F)
    _epars_wall(F,-11,-1)
    _epars_wall(F,11,1)
    _epars_right_loge(F)

def _epars_right_loge(F):
    """Loge de contrôle ouverte sous une toiture basse ; mur et voie existants conservés."""
    u0,u1=1.75,5.95
    inner,outer=10.84,8.37
    F.box('Pied de mur mouillé',inner-.035,1.459,(u0+u1)/2,.075,2.89,4.18)
    F.box('Enduit délavé',9.62,.117,(u0+u1)/2,2.68,.22,4.28)
    for j in range(16):
        z=u0+(j+.5)*(u1-u0)/16
        F.box('Bois caisse',inner-.13,.49,z,.09,.53,.234)
    for z in (u0,u0+1.37,u0+2.84,u1):
        F.box('Menuiserie',outer,1.6,z,.17,2.96,.17)
        F.box('Fonte noire',outer,.33,z,.20,.13,.20)
        F.cyl('Acier rouillé',(outer,2.23,z),(inner-.07,3.31,z),.045,6)
    for z in (u0+.66,u0+2.09,u0+3.52):
        F.box('Bois caisse',9.77,1.09,z,.86,.133,1.27)
        F.box('Menuiserie',9.79,.65,z,.79,.73,1.14)
        F.box('Bois caisse',10.49,1.91,z,.55,.072,1.28)
        for i in range(3):
            F.box('Caisse militaire',10.50,2.043,z+(i-1)*.37,.37,.19,.31)
        F.box('Fonte noire',9.89,2.64,z,.17,.18,.42)
        F.box('Ampoule chaude',9.884,2.54,z,.11,.037,.34)
    for i in range(15):
        a=u0-.16+i*.303;b=a+.305
        F.P('Toile rose',[(inner,3.51,a),(outer-.25,3.01,a),(outer-.25,3.01,b),(inner,3.51,b)])
        F.box('Acier rouillé',outer-.25,2.995,(a+b)/2,.071,.09,.30)
    F.box('Fonte noire',outer-.29,2.90,(u0+u1)/2,.084,.14,4.49)
    # Le comptoir de bout et ses deux écharpes font face à l’arrivée.
    F.box('Menuiserie',9.53,.69,u0+.035,2.11,1.12,.20)
    F.box('Bois caisse',9.53,1.22,u0,2.19,.13,.54)
    for x in (8.76,10.24):
        F.cyl('Acier rouillé',(x,.31,u0-.072),(x+.30,1.10,u0-.072),.038,6)
    F.box('Ampoule chaude',9.53,2.60,u0+.29,.92,.038,.11)
    F.light(9.27,2.38,2.25,0xffa46a,1.86,9.5)
    F.col('Loge de contrôle adossée',9.58,3.78,2.61,4.69,2.15)
    # Pied de barrage avancé : ligne oblique et basse, pas de duplication de la chicane centrale.
    for x,z,a in ((6.83,-11.91,.33),(7.76,-10.89,.42)):
        kit.jersey(F,x,z,rot=a,length=1.45)
        F.col('Muret de protection avancé',x,z,1.48,1.02,.84)
    kit.cable_run(F,[(9.72,2.47,2.34),(9.76,1.42,1.15),(9.18,.22,.43),
                    (8.36,.09,-.55),(7.78,.08,-3.26),(7.14,.08,-8.16)],r=.041)


def _epars_wet(F):
    rng=random.Random(6754)
    for s,u,rx,rz in ((-2.6,-9.4,1.74,2.82),(2.4,-8.1,1.48,3.33),(.32,-2.8,1.55,2.25),(-2.2,3.0,1.83,2.17),(2.3,5.5,1.78,1.85),(.6,9.5,1.11,2.22),(-1.2,15.8,1.52,2.55)):
        ring=[]
        for i in range(21):
            a=i/21*math.tau;r=rng.uniform(.62,1.15)
            ring.append((s+math.cos(a)*rx*r,.081,u+math.sin(a)*rz*r))
        for i in range(len(ring)):
            F.P('Filigrane de pluie',[(s,.081,u),ring[(i+1)%len(ring)],ring[i]])
        for i in range(20):
            ds=rng.uniform(-rx*.55,rx*.55);du=rng.uniform(-rz*.6,rz*.6)
            d=rng.uniform(.011,.026);w=rng.uniform(.06,.22)
            F.P('Filigrane de pluie',[(s+ds-w,.088,u+du),(s+ds+w,.088,u+du+.018),(s+ds+w*.7,.088,u+du+d),(s+ds-w,.088,u+du+d)])

def _epars_skyline(F):
    # Silhouettes originales vues sous le portique, loin des surfaces jouables.
    G=F.g
    rng=random.Random(683)
    for i in range(19):
        x=-180+i*4.05; z=-144+rng.uniform(-11,11)
        h=rng.uniform(14,24)
        G.box(rng.choice(('Horizon pierre','Horizon parisien')),(x,h/2,z),(rng.uniform(3.2,5.6),h,6.6))
        G.box('Horizon parisien',(x,h+.35,z),(4.05,.74,6.2))
        if i%3!=1:
            G.box('Horizon pierre',(x+.66,h+1.22,z+.45),(.74,2.15,.85))
    for x,h in ((-147.1,42.4),(-140.8,41.6)):
        G.box('Horizon pierre',(x,h/2,-142.5),(5.1,h,5.7))
        G.box('Horizon parisien',(x,h+.32,-142.5),(5.58,.65,6.15))
        for dx in (-2.05,2.05):
            for dz in (-2.3,2.3):
                G.box('Horizon pierre',(x+dx,h+.97,-142.5+dz),(.65,1.8,.65))
        for dx in (-1.20,.95):
            G.box('Horizon parisien',(x+dx,h-2.45,-139.6),(.78,2.52,.038))
    for i,(x,z,h) in enumerate(((-165,-104,18),(-156,-126,21),(-142,-128,19),(-128,-117,19),(-113,-114,17))):
        G.box('Horizon pierre',(x,h*.5,z),(9,h,7.3))
        G.box('Horizon pierre',(x,h+.21,z),(9.4,.46,7.6))
        for d in (-1,1):
            G.poly('Horizon parisien',[(x-4.5,h+.43,z+d*3.77),(x+4.5,h+.43,z+d*3.77),(x+4.5,h+3.16,z),(x-4.5,h+3.16,z)])
        for dx in (-2.63,2.52):
            G.box('Horizon parisien',(x+dx,h+3.67,z-.4),(.57,1.6,.68))
        for j in range(4):
            G.box('Horizon parisien',(x+(j-1.5)*1.94,h-1.36,z+3.67),(.44,1.38,.024))
    # Toits étagés au-delà du verrou : percées de ciel et masse lisible sous la banderole.
    for x,z,w,h in ((-150.9,-107.5,5.7,22.6),(-136.3,-109,4.3,19.7),(-130.2,-123,3.2,23.2)):
        G.box('Horizon parisien',(x,h/2,z),(w,h,4.0))
        G.box('Horizon pierre',(x,h+.17,z),(w+.36,.35,4.45))
        for d in (-1,1):
            G.poly('Horizon pierre',[(x-w/2,h+.30,z+d*2.14),(x+w/2,h+.30,z+d*2.14),
                 (x+w*.34,h+2.26,z),(x-w*.34,h+2.26,z)])
    G.cyl('Horizon parisien',(-133.2,18,-155),(-133.2,42.1,-155),1.43,10,r2=1.09)
    G.cyl('Horizon pierre',(-133.2,42.1,-155),(-133.2,50.9,-155),1.14,9,r2=.06)

def _barrage_tower(F,s,u,height,pan):
    # Ossature d'avant-plan, tête de projecteurs et platelage visibles ; pas d'empreinte au sol ajoutée.
    t=height
    for ds in (-.92,.92):
        F.box('Bois caisse',s+ds*.45,t-.89,u-.97,.79,.095,.64)
        F.cyl('Acier rouillé',(s+ds,t-2.56,u-.82),(s+ds,t-.94,u-1.11),.037,7)
        F.cyl('Acier échafaudage',(s+ds,t-.92,u-1.13),(s+ds,t+.24,u-1.13),.04,7)
    for y in (t-.34,t+.18):
        F.cyl('Acier rouillé',(s-.94,y,u-1.13),(s+.94,y,u-1.13),.035,7)
    for i in range(6):
        x=s+(i-2.5)*.30
        F.cyl('Acier échafaudage',(x,t-.9,u-1.12),(x,t+.17,u-1.12),.018,6)
    F.box('Acier échafaudage',s,t+.35,u-1.10,1.98,.12,.19)
    for ds in (-.62,0,.62):
        kit.floodlight(F,s+ds,t+.44,u-1.19,n=1)
    if pan:
        _frayed_cloth(F,'banniere_pw',s+.36,t-.35,u-1.30,1.6,3.0,.8)
    F.light(s,t+.46,u-1.4,0xffd49c,2.2,20)

# ── Zone 1 · Barrage des Épars ────────────────────────────────────────────────────────────────
def _epars_fixed_portal(F,l,r,u):
    # Ossature d'une barricade habitée : maçonnerie basse, platines rivetées,
    # jambages métalliques et contreventements. Une baie centrale reste libre.
    deck=5.28
    _gantry(F,l,r,u,deck,cloth=True)
    for s,inside,wide in ((l,1,1.66),(r,-1,1.83)):
        outer=s-inside*.83
        for z in (u-1.0,u+.95):
            F.box('Béton barrière',s,.144,z,wide,.28,1.04)
            F.box('Fonte noire',s,.33,z,wide*.74,.08,.72)
            for x in (-.43,.43):
                for dz in (-.22,.22):
                    F.cyl('Rail acier',(s+x,.372,z+dz),(s+x,.414,z+dz),.044,6)
            F.box('Acier rouillé',s,2.64,z,.33,4.52,.40)
            F.box('Acier échafaudage',s+inside*.22,2.74,z,.095,4.74,.47)
            for y in (.63,1.34,2.16,3.04,3.93,4.61):
                F.box('Fonte noire',s+inside*.11,y,z-.19,.43,.075,.09)
                F.cyl('Rail acier',(s+inside*.17,y,z-.23),(s+inside*.17,y,z-.265),.023,6)
        for z in (u-1.25,u+1.12):
            F.cyl('Acier rouillé',(outer,.43,z),(s,4.63,z),.066,7)
        for i in range(7):
            z=u-1.33+i*.22
            h=.86+(i%3)*.10
            F.box('Bois caisse',outer,h+.78,z,.095,1.38,.26)
            F.box('Acier rouillé',outer+inside*.05,h+.11,z,.110,.087,.29)
        F.col('Châssis du barrage',s,u,wide,2.91,5.05)
    # Deux goussets éventail sous les extrémités. Ils portent la passerelle sans mordre sur la baie centrale.
    for s,side in ((l,1),(r,-1)):
        for z in (u-1.07,u+.94):
            a=(s+side*.36,2.61,z)
            for dx,dy in ((.70,4.73),(1.12,4.89),(1.62,5.07)):
                b=(s+side*dx,dy,z)
                F.cyl('Contreventement naval',a,b,.066,6)
            F.P('Contreventement naval',[(s+side*.30,2.51,z),(s+side*.54,3.41,z),
                  (s+side*1.49,4.92,z),(s+side*1.0,4.92,z)])
        # Couche de béton réparé et rondelles à la base du poteau.
        F.box('Béton reprise Épars',s,.225,u-1.47,1.44,.30,.095)
        F.box('Fonte noire',s,.355,u-1.52,1.43,.047,.11)
    F.box('Acier rouillé',(l+r)*.5,deck+.11,u-.96,r-l-.25,.36,.25)
    F.box('Acier échafaudage',(l+r)*.5,deck+1.31,u-.94,r-l,.115,.15)
    for i in range(11):
        x=l+(r-l)*(i+.5)/11
        F.cyl('Fonte noire',(x,deck+.11,u-1.10),(x,deck+.11,u-1.125),.042,7)
    for s in (l,r):
        for i in range(3):
            kit.cable_run(F,[(s+.11*i,deck+1.53,u+.27),(s+.11*i,deck+.43,u+.37),(s+.11*i,2.47,u+.95),(s+.37+i*.1,1.25,u+1.12)],r=.021)
    for a,b,y,z in ((l-.3,r+.30,7.44,u-1.31),(l+.13,r-.14,7.70,u-1.22),(l+.45,r+.26,7.92,u-1.08)):
        pts=[]
        for i in range(16):
            t=i/15
            pts.append((a+(b-a)*t,y+1.14*t-.65*math.sin(math.pi*t),z+.22*t))
        kit.cable_run(F,pts,r=.027)

def _epars_supply_stack(F,s,u):
    _epars_crate(F,s,.02,u,1.53,1.0,.81,-.032,wood=True)
    _epars_crate(F,s-.05,.805,u-.012,1.38,.89,.47,.054)
    for dz in (-.39,.37):
        F.box('Bois caisse',s,.039,u+dz,1.62,.064,.17)
    for i in range(3):
        kit.cable_run(F,[(s-.67+.13*i,.96,u-.34),(s-.93+.11*i,.47,u-.41),(s-1.10+.11*i,.093,u-.58),(s-1.24+.12*i,.085,u-.99)],r=.027)
    F.col('Ravitaillement de la chicane',s,u,1.68,1.11,1.28)

def _epars_watch_hut(F,s,u):
    # Le poste haut est habitable : quatre montants, plancher, trois retours ajourés et auvent affaissé.
    y=6.9
    for ds in (-.94,.94):
        for du in (-.94,.94):
            F.cyl('Acier rouillé',(s+ds,y-1.1,u+du),(s+ds,y+2.25,u+du),.073,8)
    F.box('Bois caisse',s,y-.035,u,2.12,.13,2.20)
    for z in (u-.94,u+.94):
        F.box('Menuiserie',s,y+.43,z,2.03,.86,.14)
        F.box('Acier rouillé',s,y+.9,z,2.14,.085,.17)
        for ds in (-.91,-.48,0,.49,.92):
            F.box('Fonte noire',s+ds,y+1.27,z,.042,.65,.072)
    for ds in (-.95,.95):
        F.box('Bois caisse',s+ds,y+.46,u,.11,.86,1.81)
        F.box('Fonte noire',s+ds,y+1.69,u,.12,.08,1.95)
    for i in range(16):
        t=i/16;w=(i+1)/16
        xa=s-1.17+t*2.35; xb=s-1.17+w*2.35
        ya=y+1.98+.11*math.sin(t*math.tau*2); yb=y+1.98+.11*math.sin(w*math.tau*2)
        F.P('Toile rose',[(xa,ya,u-1.2),(xb,yb,u-1.2),(xb,yb+.38,u+1.20),(xa,ya+.38,u+1.20)])
    _frayed_cloth(F,'banniere_pw',s+.64,y+1.83,u-1.24,1.1,2.6,.56)
    F.cyl('Fonte noire',(s+.75,y+2.21,u+.82),(s+.75,y+3.45,u+.82),.044,7)
    F.cyl('Acier rouillé',(s+.27,y+3.13,u+.82),(s+1.23,y+3.13,u+.82),.028,7)
    F.light(s,y+1.3,u-.98,0xff9f58,.95,10)

def _epars_corner_relief(F):
    # Coin haussmannien bombé et balcon courbe au-delà de la tour gauche.
    # Le rez-de-chaussée recule jusqu'à la ligne de façade existante.
    w=-10.89
    for floor in range(4):
        y=3.76+floor*2.86
        for i in range(9):
            def P(k,h):
                a=k/9*math.pi
                return (w+.73*math.sin(a),y+h,8.35+k*.69)
            for lo,hi,mat in ((0,.45,'Pierre haussmannienne'),(.45,2.12,'Vitre sombre' if i in (1,3,5,7) else 'Pierre ocre'),(2.12,2.79,'Pierre haussmannienne')):
                F.P(mat,[P(i,lo),P(i+1,lo),P(i+1,hi),P(i,hi)])
            # Bandeaux en pierre taillée, continus sur la courbe, sans tubes à facettes superposés.
            for h,depth,thick,mat in ((0,.151,.14,'Pierre ocre'),(2.77,.103,.10,'Pierre sombre')):
                a,b=P(i,h),P(i+1,h)
                aa=(a[0]+depth,a[1],a[2]); bb=(b[0]+depth,b[1],b[2])
                F.P(mat,[a,b,bb,aa])
                F.P(mat,[aa,bb,(bb[0],bb[1]-thick,bb[2]),(aa[0],aa[1]-thick,aa[2])])
            if i in (1,3,5,7):
                x,h,u=P(i+.5,1.2)
                F.box('Fonte noire',x+.046,h,u,.045,1.46,.06)
                kit.cable_run(F,[P(i,.73),P(i+1,.73)],r=.024,mat='Fonte noire')

def _vieille_lanterne(F,s,y,u,scale=1):
    # Lanterne vitrée : montants en fonte séparés du verre bruni, chapeau et crochet.
    q=scale
    def ring(r,z):
        return [(s+q*r*math.cos(i*math.tau/6),y+q*z,u+q*r*math.sin(i*math.tau/6)) for i in range(6)]
    lo,hi=ring(.125,-.19),ring(.185,.17)
    for i in range(6):
        j=(i+1)%6
        column=(i+(int(abs(s*1.7+u*2.35))%3))%3
        F.g.quad_uv('Verre lanterne Épars',[F.W(*p) for p in (lo[i],lo[j],hi[j],hi[i])],
                    ((column+.018)/3,.022,(column+.982)/3,.978))
        a,b=lo[i],hi[i]
        # Plat de fonte extrudé : les deux petites faces visibles suffisent pour la cage.
        F.P('Fonte noire',[(a[0]-.014*q,a[1],a[2]),(a[0]+.012*q,a[1],a[2]),
                           (b[0]+.012*q,b[1],b[2]),(b[0]-.014*q,b[1],b[2])])
        F.P('Fonte noire',[(a[0],a[1],a[2]-.014*q),(a[0],a[1],a[2]+.012*q),
                           (b[0],b[1],b[2]+.012*q),(b[0],b[1],b[2]-.014*q)])
    F.cyl('Ampoule chaude',(s,y-.12*q,u),(s,y+.095*q,u),.046*q,6)
    F.cyl('Fonte noire',(s,y-.21*q,u),(s,y-.19*q,u),.139*q,6)
    F.cyl('Fonte noire',(s,y+.173*q,u),(s,y+.273*q,u),.211*q,6,r2=.087*q)
    F.cyl('Fonte noire',(s,y+.273*q,u),(s,y+.355*q,u),.035*q,6,r2=.019*q)

def _epars_candelabre(F,s,u,h=4.15,arms=1):
    # Pied à embase chevillée, fût conique à bagues, bras cintrés avec lanternes.
    F.box('Pierre sombre',s,.071,u,.39,.134,.39,rot=math.pi/4)
    for x,z in ((-.12,-.12),(.12,-.12),(.12,.12),(-.12,.12)):
        F.cyl('Acier rouillé',(s+x,.135,u+z),(s+x,.163,u+z),.025,5)
    for y,r,Y,R in ((.13,.175,.27,.169),(.27,.169,.53,.103),(.53,.121,.66,.087),
                    (.66,.087,1.30,.065),(1.30,.073,h-.45,.042),(h-.45,.055,h+.06,.035)):
        F.cyl('Fonte noire',(s,y,u),(s,Y,u),r,8,r2=R)
    for side in ((-1,1) if arms==2 else ((1,) if s<0 else (-1,))):
        pts=[(s,h-.35,u),(s+side*.22,h-.14,u),(s+side*.51,h+.03,u),
             (s+side*.73,h+.04,u),(s+side*.82,h-.06,u)]
        for a,b in zip(pts,pts[1:]): F.cyl('Fonte noire',a,b,.037,6,caps=False)
        F.cyl('Acier rouillé',(s,h-.72,u),(s+side*.60,h-.02,u),.022,5)
        _vieille_lanterne(F,s+side*.82,h-.398,u,.98)
    F.col('candélabre',s,u,.40,.40,h-.35)
    c,p,falloff=((0xffa965,1.19,12),(0xffbf89,1.07,13),(0xeac09b,.94,11))[int(abs(s*1.5+u*.71))%3]
    F.light(s+(0 if arms==2 else (.82 if s<0 else -.82)),h-.43,u,c,p,falloff)

def zone1(g):
    """Le joueur part de u = -10 et regarde la rue ; le barrage des Épars ferme la rue à u = +6,
    une chicane centrale ouverte laisse passer vers la liaison et la rue des ateliers."""
    F = frame(g, 1)
    W = 11.0
    shell(F, W=W, front=[(-LINK, LINK)], seed=11, ivy=(1.0, .35))
    ground(F,W=W,seed=12,puddles=14,surface='Pavés continus Vesper nord',open_ends=('front',))
    link_street(F, 'front', W=W, seed=13)
    # ─ Façade gauche : marquise rose sur l'épicerie, bannières, pochoir de l'emblème, lierre
    _awning(F, -W, -11.9, -1.5, -1, depth=2.8, y=3.47)
    _awning(F, -W, 9.0, 15.0, -1, depth=2.2, y=3.5)
    _frayed_cloth(F,'banniere_pw',-W+.36,12.4,-3.5,2.30,5.70,.5,rot=math.pi/2)
    F.sign('Enseignes', 'banniere_pw', -W + .3, 8.0, 13.5, 2.0, 3.9, rot=math.pi / 2, back=False)
    F.sign('Enseignes', 'banniere_pw', W - .3, 8.2, 16.0, 1.8, 3.6, rot=-math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', -W + .06, 2.1, -12.8, 3.0, 1.5, rot=math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', W - .06, 2.3, -14.5, 2.4, 1.2, rot=-math.pi / 2, back=False)
    # étal sous la marquise : tables, caisses de ravitaillement
    for u in (-8.2, -5.6, -3.0):
        _stall_table(F, -W + 1.7, u)
    F.col('étal', -W + 1.7, -5.6, 1.2, 7.6, 1.0)
    # ─ Premier plan gauche : éboulis de façade, sacs de sable, barrières striées
    kit.rubble(F, -7.6, -1.2, r=2.4, n=19, seed=4)
    kit.sandbag_wall(F, -5.0, 1.6, 2.6, rows=3, rot=math.pi / 2)
    F.col('sacs de sable', -5.0, 1.6, .7, 2.7, .7)
    kit.jersey(F, -9.0, 2.6, rot=math.pi / 2)
    F.col('barrière', -9.0, 2.6, .6, 2.1, .8)
    # ─ Côté droit : caisses militaires à l'emblème, barrière, câbles
    _epars_crate_group(F,7.55,-4.1,15)
    _epars_crate_group(F,8.9,.35,18)
    kit.jersey(F, 5.6, -7.2, rot=math.pi / 2)
    F.col('barrière', 5.6, -7.2, .6, 2.1, .8)
    kit.cable_run(F, [(7.4, .07, -2.2), (6.0, .07, -.5), (6.2, .07, 3.0), (7.6, .07, 4.6), (6.6, 1.0, 5.9)])
    kit.cable_run(F, [(8.0, .07, -2.6), (6.8, .07, 1.0), (7.0, .07, 4.0), (8.6, .07, 5.2)], r=.028)
    kit.cable_run(F, [(-9.0, .07, -1.0), (-7.2, .07, 2.0), (-7.4, .07, 4.8), (-5.85, 1.0, 5.9)], r=.03)
    # ─ Le barrage : deux tours d'échafaudage et une passerelle bannière au-dessus de la rue
    gu = 6.5
    left, right = -5.6, 6.4
    kit.scaffold_tower(F, left, gu, w=2.51, h=5.35, levels=3, canopy=False,lights=False)
    kit.scaffold_tower(F, right, gu, w=2.66, h=7.0, levels=4, canopy=False,lights=False)
    _epars_fixed_portal(F,left,right,gu)
    # Gousset continu sur la face intérieure du montant droit : support de la commande.
    F.box('Acier rouillé',5.05,1.39,gu,.158,2.16,1.79)
    for du in (-.62,.62):
        F.box('Fonte noire',4.985,1.39,gu+du,.075,1.84,.065)
    for y in (.48,2.23):
        F.box('Acier échafaudage',5.31,y,gu,.74,.098,1.85)
    kit.cable_run(F,[(4.963,1.48,gu+.31),(4.968,1.81,gu+.31),
                    (5.02,2.18,gu+.31),(5.88,2.42,gu+.31),(6.32,3.32,gu+.34)],r=.026)
    _barrage_tower(F,left,gu,5.35,False)
    _barrage_tower(F,right,gu,7.05,False)
    _epars_watch_hut(F,right,gu)
    _epars_corner_relief(F)
    _epars_supply_stack(F,5.50,-.62)
    _barrage_foreground(F)
    _epars_flanks(F)
    _epars_wet(F)
    _epars_cracks(F)
    _epars_skyline(F)
    # barrières au pied du barrage, chicane centrale ouverte (|s| < 3,4)
    for s_ in (-5.6, -3.6, 3.6, 5.6):
        kit.jersey(F, s_ + (.2 if s_ > 0 else -.2), gu - 1.7)
    F.col('barrière', -4.8, gu - 1.7, 4.2, .6, .8)
    F.col('barrière', 4.8, gu - 1.7, 4.2, .6, .8)
    kit.sandbag_wall(F, -5.6, gu + .2, 2.2, rows=2)
    kit.sandbag_wall(F, 7.72, gu + .2, 1.8, rows=2)
    F.col('sacs de sable', -5.6, gu + .2, 2.3, .7, .5)
    F.col('sacs de sable', 7.72, gu + .2, 1.9, .7, .5)
    F.sign('Enseignes', 'chevrons', -6.0, 2.3, gu - 2.05, 1.4, .7)
    F.cyl('Acier échafaudage', (-6.55, 0, gu - 2.1), (-6.55, 1.98, gu - 2.1), .04, 6)
    F.cyl('Acier échafaudage', (-5.45, 0, gu - 2.1), (-5.45, 1.98, gu - 2.1), .04, 6)
    # ─ Guirlandes et candélabres
    for u, y0, y1 in ((-13.0, 6.6, 6.1), (-5.0, 6.9, 6.3), (1.5, 6.4, 6.8), (12.0, 6.6, 6.2)):
        kit.string_lights(F, (-W + .3, y0, u), (W - .3, y1, u + 2.0), sag=.9, n=7)
    for u in (-16.0, 0.0, 14.0):
        _epars_candelabre(F, -W + 2.4, u)
        _epars_candelabre(F, W - 2.4, u + 5)
    F.light(-W + 2.0, 3.0, -5.5, 0xffa060, 1.1, 12)
    for s,u0,y,w in ((-10.89,-14.22,.42,.58),(10.89,-10.1,.46,.51),(-10.86,-5.15,.34,.53),(10.91,4.9,.4,.44)):
        sd=-1 if s>0 else 1
        for i in range(3):
            ue=u0+i*w*.29
            F.P('Pied de mur mouillé',[(s,.078,ue),(s,.078,ue+w*.74),(s+sd*.05,y+(i%2)*.11,ue+w*.37)])
            F.P('Épars mortier',[(s+sd*.08,.082,ue),(s+sd*.55,.082,ue+w*.15),(s+sd*.11,.082,ue+w*.55)])
    if 'Pavés mouillés' in g.buckets:g.buckets['Pavés Épars']=g.buckets.pop('Pavés mouillés')
    g.buckets['Pierre Épars']=g.buckets.pop('Pierre haussmannienne')
    g.buckets['Béton Épars']=g.buckets.pop('Béton barrière')


def _awning(F, s, u0, u1, side, depth=2.4, y=3.6):
    """Marquise de toile rose sur armature, lambrequin."""
    n = -side
    hi, lo = y + .5, y - .05
    F.P('Toile rose', [(s, hi, u0), (s, hi, u1), (s + n * depth, lo, u1), (s + n * depth, lo, u0)])
    F.P('Toile rose', [(s + n * depth, lo, u0), (s + n * depth, lo, u1), (s + n * depth, lo - .4, u1), (s + n * depth, lo - .4, u0)])
    for u in (u0 + .1, (u0 + u1) / 2, u1 - .1):
        F.cyl('Fonte noire', (s, hi, u), (s + n * depth, lo + .02, u), .025, 5)
    F.cyl('Fonte noire', (s + n * depth, lo, u0), (s + n * depth, lo, u1), .03, 5)


def _stall_table(F, s, u, relief=False):
    F.box('Bois caisse', s, .82, u, 1.0, .06, 1.8, tile=1.2)
    for a in (-.42, .42):
        for b in (-.8, .8):
            F.box('Acier échafaudage', s + a, .41, u + b, .05, .82, .05)
    rng = random.Random(int(u * 10))
    for i in range(3):
        kit.crate(F, s + rng.uniform(-.25, .25), .85, u + (i - 1) * .55, w=.42, h=.28, d=.36, military=rng.random() < .5)
    if relief:
        # Caisses de secours et gourde, plutôt qu’un volume de plastique sans détail.
        if int(u*3)%3==0:
            _epars_crate(F,s+.06,.044,u-.42,.42,.49,.35,.08,wood=False)
        else:
            F.box('Caisse peinte Épars',s+.06,.233,u-.42,.41,.38,.35,rot=.09)
            F.box('Acier échafaudage',s+.06,.453,u-.42,.436,.059,.376,rot=.09)
            for x in (-.085,.205):
                F.box('Fonte noire',s+x,.381,u-.601,.061,.101,.034)
        F.cyl('Acier échafaudage',(s+.30,.048,u+.41),(s+.30,.120,u+.41),.106,8,r2=.116)
        F.cyl('Caisse peinte Épars',(s+.30,.119,u+.41),(s+.30,.367,u+.41),.115,8,r2=.096)
        F.cyl('Fonte noire',(s+.30,.367,u+.41),(s+.30,.426,u+.41),.066,8)
    else:
        F.box('Plastique bidon', s + .1, .25, u - .5, .32, .5, .25)


def _gantry(F, s0, s1, u, y, cloth=False):
    """Passerelle en treillis entre les deux tours, bâchée, bannière horizontale à l'emblème."""
    for k in (-.8, .8):
        F.cyl('Acier échafaudage', (s0, y, u + k), (s1, y, u + k), .06, 6)
        F.cyl('Acier échafaudage', (s0, y + 1.4, u + k), (s1, y + 1.4, u + k), .05, 6)
        n = int(abs(s1 - s0) / 1.2)
        for i in range(n):
            a = s0 + (s1 - s0) * i / n
            b = s0 + (s1 - s0) * (i + 1) / n
            F.cyl('Acier échafaudage', (a, y, u + k), (b, y + 1.4, u + k), .03, 5)
            F.cyl('Acier échafaudage', (b, y, u + k), (b, y + 1.4, u + k), .03, 5)
    F.box('Bois caisse', (s0 + s1) / 2, y + .05, u, abs(s1 - s0), .08, 1.7, tile=1.2)
    # bannière face au joueur et bâche à l'arrière
    if cloth:
        shape=_frayed_cloth(F,'banderole_pw',(s0+s1)*.5,y+1.62,u-1.12,8.8,1.60,.37)
    else:
        F.sign('Enseignes', 'banderole_pw', (s0 + s1) / 2, y + .7, u - .86, 9.0, 2.25)
    F.P('Toile rose', [(s0 + 1, y + .05, u + .82), (s1 - 1, y + .05, u + .82), (s1 - 1, y + 1.35, u + .82), (s0 + 1, y + 1.35, u + .82)])
    kit.string_lights(F, (s0, y + 1.6, u - .9), (s1, y + 1.6, u - .9), sag=.35, n=14)


# ── Zone 2 · Rue des ateliers ─────────────────────────────────────────────────────────────────
def zone2(g):
    """Entrée par le fond (u = -22), sortie à droite au milieu vers la place AEGIS, rue de service à gauche.
    Ateliers ouverts sur le trottoir gauche, étals abrités par des marquises arrimées à droite, guirlandes croisées."""
    F = frame(g, 2)
    W = 8.5
    shell(F, W=W, back=[(-LINK, LINK)], front=[(-LINK, LINK)], right=[(-LINK, LINK)], left=[(-EXPLO, EXPLO)],
          seed=21, ivy=(0,0),lit=.11,shops=False,
          ground_arches={sd: [(c-r,c+r) for side,_,c,r,_ in ATELIER_ARCS if side==sd] for sd in (-1,1)})
    _ateliers_vista(F)
    ground(F,W=W,seed=22,puddles=0,surface='Pavés continus Vesper nord',open_ends=('back','front'),
           sidewalk_openings={1:[(-4.8,4.8)]})
    link_street(F, 'right', W=W, seed=23)
    side_street(F, 'left', W=W, seed=24)
    rng = random.Random(25)
    # ─ ateliers du trottoir gauche, de part et d'autre de la rue de service
    for u0, u1, kind in ((-20.5, -14.0, 'meca'), (-13.2, -6.2, 'elec'), (6.4, 13.4, 'meca'), (14.2, 20.5, 'bois')):
        _atelier(F, -W, u0, u1, -1, kind, random.Random(int(u0 * 7)))
    # ─ trottoir droit : étals sous tentes, atelier de l'électricien en fond
    for u in (-18.9,-12.3):
        _atelier(F, W, u-2.3, u+2.25, 1, 'comptoir', random.Random(int(u*3)))
    _atelier(F, W, 9.0, 15.5, 1, 'elec', random.Random(77))
    _atelier(F,W,16.1,20.2,1,'bois',random.Random(91))
    _ateliers_ravitaillement(F)
    # ─ barrière striée et bobine de câble au premier plan gauche, comme sur la planche
    kit.jersey(F, -4.6, -17.5, rot=math.pi / 2 + .12)
    F.col('barrière', -4.6, -17.5, .6, 2.1, .8)
    _ateliers_bobine(F, -4.43, -14.83, .55)
    # ─ enseignes, bannières et pochoirs
    F.sign('Enseignes', 'chevrons', -W + .08, 5.9, -18.5, 2.0, 1.0, rot=math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', -W + .06, 2.4, -21.0, 2.6, 1.3, rot=math.pi / 2, back=False)
    for sd, u, y in ((-1, -15.5, 8.6), (-1, 9.5, 8.2), (1, -8.5, 8.4), (1, 16.5, 8.0)):
        _frayed_cloth(F,'banniere_pw',sd*(W-.38),y+1.65,u,1.78,4.3,phase=u*.22,rot=-sd*math.pi/2)
    # passerelle à bannière au fond de la rue
    for sd in (-1, 1):
        F.cyl('Acier échafaudage', (sd * 6.2, 0, 27.0), (sd * 6.2, 6.4, 27.0), .07, 6)
        F.col('pylône', sd * 6.2, 27.0, .4, .4, 6.4)
    F.cyl('Acier échafaudage', (-6.2, 6.2, 27.0), (6.2, 6.2, 27.0), .06, 6)
    F.cyl('Acier échafaudage', (-6.2, 4.6, 27.0), (6.2, 4.6, 27.0), .05, 6)
    _frayed_cloth(F,'banderole_pw',.40,6.13,26.88,7.58,1.65,.07)
    # Guirlandes de rue : portées irrégulières et quelques lanternes de récupération.
    for u in (-20.,-11.,-.5,10.5,16.):
        kit.string_lights(F,(-W+.15,6.4,u),(W-.22,5.96,u+3.4),sag=.81,n=8,bulbs=False)
        for i,t in enumerate((.22,.51,.78)):
            x=(-W+.15)+(2*W-.37)*t; y=6.4-.44*t-3.24*t*(1-t)
            _vieille_lanterne(F,x,y-.185,u+3.4*t,.60 if i!=1 else .74)
    for u in (-13.0,5.0,18.0):
        _epars_candelabre(F,-W+3.2,u,arms=2)
    for u in (-6.0,21.0):
        _epars_candelabre(F,W-3.2,u,arms=2)
    _leaves(F,-W+1,W-1,-21,21,130,rng)
    _ateliers_chausse(F)
    _ateliers_pierre_et_pignons(F)
    _ateliers_trolley(F,-6.15,-21.03,side=-1)
    _ateliers_trolley(F,6.70,-21.11,side=1)
    _ateliers_trolley(F,-6.65,7.65,side=-1)
    _ateliers_grounded_lines(F)
    _ateliers_plantations(F)
    _ateliers_devanture_service(F)
    if 'Pavés mouillés' in g.buckets:g.buckets['Pavés ateliers']=g.buckets.pop('Pavés mouillés')
    g.buckets['Pierre ateliers']=g.buckets.pop('Pierre haussmannienne')

def _ateliers_plantations(F):
    # Lierre sorti des fissures ou suspendu aux balcons, feuilles découpées et ombrées.
    for i,(side,u,y,w,h) in enumerate((
        (-1,-21.36,.41,.76,3.51),(-1,-18.95,5.25,1.68,3.88),
        (-1,-14.05,4.92,1.36,3.64),(-1,-8.25,7.14,1.66,3.83),
        (-1,10.65,4.62,1.43,3.69),(1,-18.05,5.00,1.51,4.02),
        (1,-13.07,5.95,1.57,3.44),(1,12.42,5.01,1.6,3.63))):
        s=side*8.46; n=-side
        for lap in range(2 if i%2==0 else 1):
            t=(i+lap*2)%4
            uu,vv=t%2*.5,t//2*.5
            z=u+lap*.42
            x=s+n*(.28+lap*.11)
            yy=y+lap*.43
            F.g.quad_uv('Lierre des ateliers',[F.W(x,yy,z-w*.5),F.W(x+n*.107,yy,z+w*.5),F.W(x+n*.034,yy+h,z+w*.46),F.W(x,yy+h,z-w*.47)],
                      (uu+.008,vv+.009,uu+.492,vv+.492))
    for side,u in ((-1,-21.45),(1,-15.58),(-1,15.26)):
        x=side*8.14;n=-side
        F.box('Pierre sombre',x,.214,u,.52,.39,.69)
        for du in (-.15,.146):
            F.cyl('Zinc toiture',(x,.385,u+du),(x+n*.07,.485,u+du),.073,6,r2=.04)
        F.col('Bac de trottoir',x,u,.56,.73,.407)

def _ateliers_devanture_service(F):
    # Racks de pièces et panneaux inclinés au bord de l’atelier, vissés à leurs appuis.
    for direction,u in ((-1,-16.15),(1,-11.26)):
        n=-direction; s=direction*8.47
        shelf=s+n*.66
        if direction>0:
            for du in (-.45,.45):
                F.box('Fonte noire',shelf,.85,u+du,.077,1.68,.084)
                F.box('Acier rouillé',shelf,.115,u+du,.24,.15,.166)
            for j,y in enumerate((.47,.90,1.32)):
                F.box('Bois caisse',shelf-n*.12,y,u,.51,.051,.966)
                for k in range(3):
                    z=u+(k-1)*.243
                    mat='Bois caisse' if (j+k)%3 else 'Caisse peinte Épars'
                    F.box(mat,shelf-.17*n,y+.09,z,.307,.14,.208)
                    F.box('Toile écrue',shelf-.014*n,y+.103,z,.012,.033,.081)
        if direction<0:
            s_=-6.93
            for z in (u-.51,u+.54):
                F.cyl('Acier rouillé',(s_,.12,z),(s_-.24,1.2,z),.033,7)
            F.P('Menuiserie',[(s_,.14,u-.51),(s_,.14,u+.54),(s_-.23,1.21,u+.54),(s_-.23,1.21,u-.51)])
            for j in range(5):
                z=u-.42+.19*j
                F.cyl('Acier échafaudage',(s_+.029,.22,z),(s_-.167,1.08,z),.021,5)
            F.col('Râtelier incliné des ateliers',s_-.106,u,.38,1.12,1.27)
    # Dalle abîmée au pied du premier étal, au contact du trottoir existant.
    for s,u in ((-5.22,-20.52),(5.38,-17.68),(5.68,-12.56)):
        for k in range(5):
            x=s+.17*math.sin(k*2.7);z=u+(.29*k)
            F.P('Épars mortier',[(x-.24,.074,z-.07),(x+.07,.074,z-.142),(x+.35,.074,z+.067),(x-.08,.074,z+.157)])

def _ateliers_bobine(F,s,u,r):
    # Tambour et collecteur : disques assemblés, axe traversant, spires et poignée.
    for sign in (-1,1):
        x=s+sign*.24
        F.cyl('Bois caisse',(x,r,u),(x+sign*.056,r,u),r,15)
        F.cyl('Acier rouillé',(x+sign*.057,r,u),(x+sign*.079,r,u),r*.32,12)
        F.cyl('Rail acier',(x+sign*.079,r,u),(x+sign*.138,r,u),r*.128,8)
        for i in range(4):
            a=math.tau*i/4
            yy=r+math.cos(a)*r*.37
            zz=u+math.sin(a)*r*.37
            F.cyl('Fonte noire',(x+sign*.056,yy,zz),(x+sign*.080,yy,zz),.027,6)
    F.cyl('Câble',(s-.21,r,u),(s+.21,r,u),r*.76,14)
    for i in range(6):
        x=s-.18+i*.068
        F.cyl('Fonte noire' if i%2 else 'Câble',(x,r,u),(x+.018,r,u),r*(.78+(i%3)*.016),14)
    F.cyl('Acier rouillé',(s-.34,r,u),(s-.46,r+.18,u-.08),.035,7)
    F.col('Bobine cerclée des ateliers',s,u,.92,1.10,1.10)
    kit.cable_run(F,[(s-.08,r+.23,u+.37),(s-.32,.17,u+.61),
                    (s-.45,.083,u+.67),(s-1.11,.083,u+.68),
                    (s-1.57,.087,u+.93),(s-2.37,.11,u+1.02)],r=.027)

def _ateliers_trolley(F,s,u,side):
    # Servante avec tiroirs, poignées et quatre roulettes orientables.
    near=-side
    F.box('Acier rouillé',s,.147,u,.64,.076,.91)
    for ds in (-.233,.233):
        for du in (-.325,.325):
            x=s+ds;z=u+du
            F.cyl('Fonte noire',(x-.049,.067,z),(x+.049,.067,z),.075,8)
            F.cyl('Rail acier',(x,.112,z),(x,.177,z),.037,6)
    F.box('Bouteille atelier',s,.55,u,.59,.78,.85)
    F.box('Bois caisse',s,.966,u,.706,.056,.944)
    for i,h in enumerate((.322,.511,.691,.841)):
        F.box('Caisse peinte Épars',s+near*.304,h,u,.062,.141,.765)
        for z in (u-.16,u+.16):
            F.P('Acier rouillé',[(s+near*.331,h-.021,z),(s+near*.39,h-.021,z),(s+near*.39,h+.021,z),(s+near*.331,h+.021,z)])
        F.cyl('Rail acier',(s+near*.38,h,u-.16),(s+near*.38,h,u+.16),.017,6)
        if i%2==0:F.box('Toile écrue',s+near*.34,h+.012,u+.264,.017,.041,.092)
    for z in (u-.29,u+.27):
        F.box('Acier rouillé',s,.995,z,.57,.031,.047)
    F.col('Servante sur roulettes',s,u,.80,.99,1.00)

def _ateliers_grounded_lines(F):
    # Les câbles suivent les montants des vraies baies puis remontent vers les coffrets.
    for side,u in ((-1,-16.03),(-1,-7.85),(1,-15.58),(1,-12.1),(-1,8.35)):
        s=side*8.46;n=-side
        F.box('Fonte noire',s+n*.13,2.50,u-.43,.221,.28,.238)
        F.box('Acier rouillé',s+n*.255,2.51,u-.43,.037,.19,.174)
        F.cyl('Rail acier',(s+n*.28,2.502,u-.46),(s+n*.287,2.502,u-.46),.023,5)
        kit.cable_run(F,[(s+n*.19,2.38,u-.42),(s+n*.23,2.17,u-.42),(s+n*.19,1.93,u-.66),
                         (s+n*.13,1.02,u-.66),(s+n*.12,.16,u-.66),(s+n*.49,.079,u-.83),
                         (s+n*1.28,.079,u-.88)],r=.021)
        for y in (.35,.98,1.53):
            F.P('Acier rouillé',[(s+n*.06,y-.02,u-.66),(s+n*.22,y-.02,u-.66),(s+n*.22,y+.02,u-.66),(s+n*.06,y+.02,u-.66)])

def _ateliers_ravitaillement(F):
    # Niche de retrait soldarisée au bâti, raccord haute tension derrière la borne.
    s,u=7.30,-9.0
    F.box('Pierre sombre',s,.116,u,.89,.222,1.46)
    F.box('Caisse peinte Épars',s,1.08,u,.73,1.84,1.28)
    F.box('Fonte noire',s-.355,1.20,u,.043,1.64,1.22)
    for offset in (-.53,.53):
        F.box('Acier rouillé',s-.335,1.10,u+offset,.095,1.65,.091)
        F.cyl('Fonte noire',(s+.26,1.87,u+offset),(8.48,2.14,u+offset),.035,6)
    F.box('Bois caisse',s-.11,.48,u,.43,.136,1.05)
    kit.cable_run(F,[(s+.29,1.89,u+.33),(8.0,2.08,u+.33),(8.32,2.23,u+.33),
                    (8.32,3.1,u+.33),(8.48,3.21,u+.33)],r=.032)
    F.col('Armoire de retrait des ateliers',s,u,.73,1.28,2.0)

def _ateliers_vista(F):
    # La rue se prolonge visuellement, sans créer de sortie jouable fictive.
    for sd,h in ((-1,13.2),(1,11.8)):
        kit.facade(F,sd*7,H,H+18,sd,seed=42+sd,lit=.10,shops=False,height=h)
    rng=random.Random(214)
    for side in (-1,1):
        for i in range(5):
            u=40+i*7.7; depth=rng.uniform(3.2,5.9); span=rng.uniform(6.6,8.35)
            wall=side*(8.1+.44*i+rng.uniform(-.42,.66)); h=rng.uniform(10.5,15.2)
            mat=('Pierre sombre','Pierre ocre','Pierre haussmannienne')[(i+side)%3]
            F.box(mat,wall+side*depth*.5,h*.5,u,depth,h,span)
            F.box('Pierre sombre',wall+side*depth*.48,h-.17,u,depth+.46,.41,span+.56)
            F.box('Zinc toiture',wall+side*(depth+.15)*.59,h+.95,u,depth*.69,1.94,span*.96)
            for k in range(2):
                z=u+(k-.5)*span*.46
                for level in range(2):
                    y=3.55+level*3.25
                    F.box('Pierre sombre',wall-side*.042,y,z,.092,2.0,.95)
                    F.box('Vitre sombre',wall-side*.096,y,z,.021,1.62,.75)
                    F.box('Pierre ocre',wall-side*.089,y-.88,z,.204,.088,1.12)
            if i<2:
                F.col('Façade lointaine des ateliers',wall+side*depth*.5,u,depth,span,h)
    kit.street(F,-7,7,H-.02,H+46,sidewalk=2.1,puddles=0,seed=43)
    # Véritable limite du fond : murets et grille ajourée, non un mur plein bouchant l’horizon.
    z=H+30.4
    for side in (-1,1):
        x=side*5.82
        F.box('Pierre sombre',x,1.23,z,2.40,2.4,.65)
        F.box('Pierre ocre',x,2.47,z,2.52,.23,.77)
    for u in (-4.65,.0,4.65):
        F.box('Fonte noire',u,1.92,z,.20,3.8,.22)
        F.box('Pierre sombre',u,.15,z,.58,.28,.59)
    for i in range(24):
        x=-4.53+i*.394
        F.box('Fonte noire',x,1.994,z,.048,3.36,.06)
    for y in (.45,2.54,3.52):
        F.box('Acier rouillé',0,y,z,9.34,.075,.09)
    F.col('Grille de fond des ateliers',0,z,14.4,.76,3.79)
    # Clochers et faîtes en chicane : leurs silhouettes encadrent la percée.
    for x,u,w,d,h in ((-.95,110,4.15,5.0,28.0),(3.3,112,4.03,4.8,25.9),(9.7,124,3.9,5.55,24.7)):
        F.box('Horizon pierre',x,h*.5,u,w,h,d)
        F.box('Horizon parisien',x,h+.29,u,w+.47,.56,d+.48)
        for dx in (-w*.37,w*.37):
            for dz in (-d*.38,d*.38):
                F.box('Horizon pierre',x+dx,h+1.06,u+dz,.47,1.14,.47)
        for dx in (-.81,.81):
            F.box('Horizon parisien',x+dx,h-2.33,u-d*.51,.51,1.88,.08)
    for x,u,h in ((4.8,136,35.6),(-10,157,31.0)):
        F.cyl('Horizon parisien',(x,h-12,u),(x,h-.9,u),1.01,8,r2=.46)
        F.cyl('Horizon pierre',(x,h-.9,u),(x,h+7.6,u),.47,8,r2=.05)
    for x,u,h in ((-6.2,53,7.1),(6.2,52,6.46)):
        F.cyl('Fonte noire',(x,0,u),(x,h,u),.085,7)
        kit.floodlight(F,x,h-.24,u-.15,n=2)

# Un référentiel unique pour la découpe du mur, les claveaux et les menuiseries.
ATELIER_ARCS = ((-1,-20.5,-18.48,1.34,(-15.53,1.20)),
                (-1,-13.2,-10.26,1.22,(-7.23,1.03)),
                (1,-21.2,-18.97,1.13,(-17.015,.60)))
ATELIER_SPRING, ATELIER_SEGMENTS = 2.69, 11

def _atelier_arch_point(mid, radius, j):
    a=math.pi*j/ATELIER_SEGMENTS
    return (mid+math.cos(a)*radius, ATELIER_SPRING+math.sin(a)*radius*.77)

def _atelier_arch_joinery(F, side, mid, width, finish):
    n=-side
    x=side*8.5
    sill,rail=.105,2.52
    def surf(mat, depth, coords):
        pts=[(x+n*depth,y,u) for u,y in coords]
        F.P(mat,pts if side>0 else list(reversed(pts)))
    def panel(mat, depth, a,b,lo,hi):
        surf(mat,depth,[(a,lo),(b,lo),(b,hi),(a,hi)])
    # Le tableau relie le vrai nu du mur aux vantaux en retrait ; ce n’est plus un décor plaqué.
    door=-.255
    for sign in (-1,1):
        u=mid+sign*width
        pts=[(x,sill,u),(x+n*door,sill,u),(x+n*door,ATELIER_SPRING,u),(x,ATELIER_SPRING,u)]
        F.P('Pierre sombre',pts if side==sign else list(reversed(pts)))
    F.box('Pierre sombre',x+n*door*.5,sill-.022,mid,-door,.052,width*2)
    for k in range(ATELIER_SEGMENTS):
        a,y=_atelier_arch_point(mid,width,k+1)
        b,z=_atelier_arch_point(mid,width,k)
        surf('Pierre haussmannienne',0,[(a,y),(b,z),(b,4.3),(a,4.3)])
        curve=[(x,y,a),(x,z,b),(x+n*door,z,b),(x+n*door,y,a)]
        F.P('Pierre sombre',curve if side>0 else list(reversed(curve)))
        surf('Vitre sombre',door-.017,[(a,rail),(b,rail),(b,z),(a,y)])
        F.cyl('Fonte noire',(x+n*(door+.022),y-.025,a),(x+n*(door+.022),z-.025,b),.031,6)
    for sign in (-1,1):
        u=mid+sign*(width-.043)
        F.box('Menuiserie',x+n*(door+.020),(ATELIER_SPRING+sill)*.5,u,.075,ATELIER_SPRING-sill,.088)
    F.box('Menuiserie',x+n*(door+.040),rail,mid,.096,.117,width*2-.08)
    F.box('Menuiserie',x+n*(door+.012),(sill+rail)*.5,mid,.037,rail-sill-.077,.073)
    for j in (2,4,5.5,7,9):
        u,h=_atelier_arch_point(mid,width-.021,j)
        if j==5.5: h-=.011
        F.cyl('Fonte noire',(x+n*(door+.016),rail+.025,mid+(u-mid)*.19),
              (x+n*(door+.016),h-.042,u),.019,6)
    # Deux vantaux séparés, chacun avec ses traverses et ses paumelles.
    for sign in (-1,1):
        a,b=sorted((mid+sign*.013,mid+sign*(width-.073)))
        c=(a+b)*.5; span=b-a
        F.box(finish,x+n*(door-.036),(rail+sill)*.5,c,.069,rail-sill-.078,span)
        for k in range(1,5):
            u=a+span*k/5
            panel('Menuiserie',door+.002,u-.005,u+.005,sill+.05,rail-.065)
        for yy in (.34,1.07,2.19):
            F.box('Menuiserie',x+n*(door+.027),yy,c,.050,.092,span-.021)
        for yy in (.36,2.17):
            u=mid+sign*(width-.102)
            F.box('Fonte noire',x+n*(door+.055),yy,u-sign*.115,.044,.054,.27)
            F.cyl('Fonte noire',(x+n*(door+.079),yy-.071,u),(x+n*(door+.079),yy+.082,u),.026,7)
        u=mid+sign*.097
        F.box('Fonte noire',x+n*(door+.029),1.145,u,.048,.145,.072)
        F.cyl('Rail acier',(x+n*(door+.084),1.195,u),(x+n*(door+.084),1.11,u),.016,6)

def _ateliers_pierre_et_pignons(F):
    # Arches en claveaux et pilastres creusés faisant lire deux ateliers historiques.
    for (side,_,mid,wide,_),finish in zip(ATELIER_ARCS,('Bois caisse','Menuiserie','Caisse peinte Épars')):
        x=side*8.46; n=-side
        for sign in (-1,1):
            z=mid+sign*(wide+.068)
            F.box('Pierre sombre',x+n*.14,.12,z,.36,.25,.432)
            F.box('Pierre ocre',x+n*.13,.47,z,.29,.45,.36)
            for k in range(6):
                F.box('Pierre ocre' if k%3 else 'Pierre haussmannienne',x+n*.14,.90+k*.31,z,
                      .29+(k%2)*.082,.302,.29)
            F.box('Pierre sombre',x+n*.15,2.615,z,.47,.12,.43)
        def arc(j,r,offset):
            u,y=_atelier_arch_point(mid,r,j)
            return (x+n*offset,y,u)
        for j in range(11):
            a,b=j+.055,j+1-.055
            lo,hi=wide,wide+( .285 if j==5 else .239)
            mat='Pierre sombre' if j in (0,10) else ('Pierre ocre' if j%3 else 'Pierre haussmannienne')
            F.P(mat,[arc(a,lo,.248),arc(b,lo,.248),arc(b,hi,.248),arc(a,hi,.248)])
            F.P('Pierre sombre',[arc(a,lo,.05),arc(b,lo,.05),arc(b,lo,.247),arc(a,lo,.247)])
        _atelier_arch_joinery(F,side,mid,wide,finish)
        F.box('Zinc toiture',x+n*.23,3.98,mid,.39,.09,wide*2+.78)
    # Les pignons qui apparaissent aux débouchés ont enfin fenêtres, balcons et vrais bandeaux.
    for side,u,normal in ((-1,-4.5,1),(-1,4.5,-1),(1,-7,1),(1,7,-1)):
        z=u+normal*.037
        for i in range(5):
            x=side*(8.8+i*1.075)
            F.box('Pierre ocre',x,1.45,z,.094,2.86,.075)
        for f in range(3):
            y=4.83+f*3.13
            F.box('Pierre ocre',side*11.11,y-.09,z,4.77,.122,.18)
            for j in range(2):
                x=side*(10.42+j*1.94)
                F.box('Pierre ocre',x,y+1.0,z,1.20,1.95,.10)
                F.box('Pierre sombre',x,y+1.02,z+normal*.065,.975,1.70,.052)
                F.box('Verre Épars froid',x,y+1.02,z+normal*.10,.813,1.49,.018)
                F.box('Fonte noire',x,y+1.02,z+normal*.117,.037,1.55,.026)
                F.box('Zinc toiture',x,y-.01,z+normal*.21,1.32,.08,.54)
                if f==0:
                    for k in range(5):
                        F.box('Fonte noire',x+(k-2)*.223,y+.34,z+normal*.47,.041,.59,.041)
                    F.box('Fonte noire',x,y+.66,z+normal*.47,1.19,.041,.066)
        F.cyl('Zinc toiture',(side*9.58,1.3,z+normal*.084),(side*9.58,12.66,z+normal*.084),.043,7)

def _ateliers_chausse(F):
    rng=random.Random(17302)
    # Regards à fleur. La pierre garde une humidité diffuse sans plaques de verre polygonales.
    for u in (-19.2,-12.4,-3.5,8.2,17.4):
        s=-.86-.30*rng.random()
        F.box('Fonte noire',s,.060,u,.89,.021,.44)
        for k in range(12):
            F.box('Rail acier',s+(k-5.5)*.063,.073,u,.031,.011,.411)
        # Préserver la disposition des détails conservés.
        for _ in range(58):rng.random()
    # Pas de second tapis de pavés sur la chaussée. Garder la disposition des détails existants.
    for _ in range(7*13):
        for j in range(3):rng.random() if j else rng.choice((-.09,0,.12))
    for side in (-1,1):
        for j in range(50):
            u=-21.8+j*.875
            s=side*(4.88+.20*rng.random())
            b=side*(5.32+.045*rng.random())
            end=u+.82+rng.random()*.09
            edge=s+side*.12*rng.random()
            if side<0 or end<=-4.8 or u>=4.8:
                F.P('Mortier de rive des ateliers',[(s,.0504,u),(b,.0504,u+.092),(b,.0504,end),(edge,.0504,end-.011)])
    # Les anciens tirets répétés ont disparu ; reproduire uniquement leur tirage.
    for _ in range(13*4):
        rng.random()
        if rng.random()>=.28:rng.random()
    for _ in range(25):
        s,u=rng.uniform(-6.3,6.3),rng.uniform(-20.6,20.6)
        F.P('Fonte noire',[(s,.080,u),(s+.23,.080,u+.18),(s+.30,.080,u+.44),(s+.12,.080,u+.19)])

def atelier_wall_aperture(side,u0):
    # Stone jambs measured from _ateliers_pierre_et_pignons. Windows,
    # limestone arches and their support volumes remain in the base facade.
    for sd,start,centre,radius,shelf in ATELIER_ARCS:
        if side==sd and abs(u0-start)<.03:
            return dict(rack=centre,jambs=(centre-radius-.068,centre+radius+.068),shelf=shelf)
    return None


ATELIER_BENCHES = {(-1,-18.48):(-16.86,-14.18),
                   (-1,-10.26):(-8.72,-6.30),
                   (1,-18.97):(-17.40,-16.08)}

def _atelier_canopy_stay(arch, u):
    if arch and abs(u-arch['rack']) < (arch['jambs'][1]-arch['rack'])+.31:
        return 4.12, None
    return 3.86, 3.01

def _atelier(F, s, u0, u1, side, kind, rng):
    """Atelier ouvert sur le trottoir : auvent incliné, lambrequin rose festonné, établi, étagères,
    lampes suspendues, bouteilles de gaz. `s` = plan de façade, `side` = -1 à gauche, +1 à droite."""
    n = -side
    arch=atelier_wall_aperture(side,u0)
    dep = 2.7
    edge = s + n * dep
    for u in (u0 + .1, u1 - .1):
        F.cyl('Acier rouillé', (edge, 0, u), (edge, 3.35, u), .05, 6)
    F.cyl('Acier rouillé', (edge, 3.35, u0), (edge, 3.35, u1), .06, 6)
    # Marquise de toile rapiécée, tendue de la façade aux jambes de force.
    for j in range(14):
        a=u0+(u1-u0)*j/14;b=u0+(u1-u0)*(j+1)/14
        def rim(q):
            # Lisses aux ancrages, toile basse par poches au milieu de chaque travée.
            t=q/14
            y=3.43-.34*math.sin(math.pi*t)**2-.11*math.sin(t*math.tau*3 + u0*.24)**2
            x=edge-n*(.13+.16*math.cos(t*math.tau*2+u1)**2)
            return x,y
        xa,ya=rim(j);xb,yb=rim(j+1)
        mat='Garance atelier' if kind in ('comptoir','elec') or (kind=='meca' and j<4) else 'Chanvre atelier'
        F.P(mat,[(s,4.17,a),(s,4.17,b),(xb,yb,b),(xa,ya,a)])
        F.P(mat,[(xa,ya,a),(xb,yb,b),(xb+n*.023,yb-.12,b),(xa+n*.014,ya-.19,a)])
    for u in (u0+.23,(u0+u1)*.5,u1-.23):
        high,low=_atelier_canopy_stay(arch,u)
        F.cyl('Acier rouillé',(s,high,u),(edge,3.40,u),.037,7,caps=False)
        if low is not None:
            F.cyl('Acier rouillé',(s,low,u),(edge,3.38,u),.030,6,caps=False)
        F.box('Fonte noire',s+n*.075,high-.17 if low is not None else high,u,.16,.28 if low is not None else .128,.145)
    # Les travées à claveaux utilisent un seul support, délimité par leurs vrais jambages.
    mid=(u0+u1)*.5
    if not arch:
        rack,scale,inset=mid,1.,0.
        F.box('Pied de mur mouillé',s+n*.076,1.71,mid,.085,2.62,u1-u0-.37)
        F.box('Menuiserie',s+n*(.156-inset),2.02,rack,.13,.73,1.82*scale)
        F.box('Bois caisse',s+n*(.227-inset),2.02,rack,.022,.59,1.59*scale)
        if kind in ('meca','elec'):
            for j in range(6):
                u=rack+(-.66+j*.221)*scale
                yl=1.77+.076*(j%3)
                F.cyl('Rail acier',(s+n*(.245-inset),yl,u),(s+n*(.245-inset),yl+.174,u+.027),.020,5)
                F.cyl('Rail acier',(s+n*(.250-inset),yl+.194,u+.029),(s+n*(.281-inset),yl+.194,u+.029),.041,6)
            for i in range(8):
                u=rack+(-.70+i*.197)*scale
                for y in (1.77,1.97,2.21):
                    zz=s+n*(.240-inset)
                    F.P('Fonte noire',[(zz,y-.011,u-.011),(zz,y+.011,u-.011),(zz,y+.011,u+.011),(zz,y-.011,u+.011)])
        else:
            F.box('Toile écrue',s+n*(.251-inset),2.045,rack+.3*scale,.014,.32,.31)
        for i in (-1,1):
            u=mid+i*.99
            F.box('Fonte noire',s+n*.16,2.13,u,.19,1.24,.34)
            kit.cable_run(F,[(s+n*.21,2.65,u),(s+n*.18,3.13,u),(s+n*.17,3.16,u+i*.64)],r=.019)
    # établi le long du mur
    bw = s + n * .45
    a,b=ATELIER_BENCHES[(side,arch['rack'])] if arch else (u0+.4,u1-.4)
    bc,span=(a+b)*.5,b-a
    F.box('Bois caisse',bw,.9,bc,.8,.07,span,tile=1.2)
    F.box('Acier échafaudage',bw,.45,bc,.7,.04,span-.2)
    for u in (a+.1,b-.1):
        for d in (-.33,.33):
            F.box('Fonte noire',bw+d,.45,u,.05,.9,.05)
    F.col('établi',bw,bc,.9,span if arch else u1-u0-.6,1.)
    # Limiter l'encombrement de l'établi court, sans modifier les tirages des autres accessoires.
    for i in range(int((u1 - u0) * 1.1)):
        z=rng.uniform(u0+.7,u1-.7)
        r=rng.random()
        u=z if not arch else a+.19+(span-.38)*(z-u0-.7)/(u1-u0-1.4)
        if arch and (i%2 or abs(u-bc)<(.69 if kind=='meca' else .43)):
            if r < .3: rng.uniform(-.2,.2); rng.uniform(-.3,.3)
            elif r < .55: rng.uniform(.12,.3); rng.uniform(.04,.09)
            elif r >= .75: rng.uniform(-.5,.5)
            continue
        if r < .3:
            xc=bw+rng.uniform(-.2,.2)
            yaw=rng.uniform(-.3,.3)
            F.box('Caisse militaire',xc,1.04,u,.32,.22,.26,rot=yaw)
            if side<0 and u1<0:
                # Deepen the existing case lid and mount a clasp on its near face.
                F.box('Fonte noire',xc,1.151,u,.33,.018,.27,rot=yaw,skip=('bottom',))
                F.box('Rail acier',xc+n*.169,1.094,u,.026,.072,.054,rot=yaw,skip=('back','bottom'))
        elif r < .55:
            F.cyl('Acier rouillé', (bw, .94, u), (bw, .94 + rng.uniform(.12, .3), u), rng.uniform(.04, .09), 7)
        elif r < .75:
            F.box('Fonte noire', bw, 1.0, u, .22, .16, .4)
            F.box('Écran rose' if kind == 'elec' else 'Acier échafaudage', bw + n * .12, 1.02, u, .02, .1, .3)
        else:
            F.box('Bois caisse', bw, .97, u, .5, .08, .14, rot=rng.uniform(-.5, .5))
    # Une étagère ne traverse jamais la pierre de taille ; dans les travées
    # à arche les étagères existantes libèrent la baie et longent le trumeau voisin.
    for si,old_u in enumerate((u0+.9,u1-.9)):
        for y in (1.6,2.15,2.7):
            if arch:
                u,span=arch['shelf']
                y=y if si==0 else .30+(y-1.6)*.30
                if si==1:
                    # Preserve the seeded assortment of unrelated objects, but
                    # don't create another pile in the same niche.
                    rng.random();rng.random()
                    continue
                ds=.16
            else:
                u,span,ds=old_u,1.2,.20
            F.box('Bois caisse',s+n*ds,y,u,.36,.04,span,tile=1.2)
            for j in range(2):
                du=(j-.5)*span*.46 if arch else (j-1)*.38
                F.box('Caisse militaire' if rng.random()<.5 else 'Bois caisse',s+n*ds,y+.13,u+du,
                      .246 if arch else .26,.22,min(.28,span*.38))
            if arch:
                for dv in (-span*.35,span*.35):
                    F.box('Fonte noire',s+n*.064,y-.078,u+dv,.139,.108,.073)
    # lampes suspendues à abat-jour
    for i in range(3):
        u = u0 + (u1 - u0) * (i + .5) / 3
        x = s + n * 1.6
        F.cyl('Câble', (x, 3.75, u), (x, 2.75, u), .01, 4, caps=False)
        F.cyl('Fonte noire', (x, 2.78, u), (x, 2.55, u), .03, 8, r2=.2)
        F.blob('Ampoule chaude', x, 2.55, u, .06, .06, .06, n=6, jitter=0)
    # Les lampes d'établi viennent d'installations différentes ; mêmes budgets de sources.
    kelvin,watts,range_=dict(meca=(0xffb778,1.03,8.0),elec=(0xecd8bc,.72,8.6),
                             bois=(0xf7a771,.91,8.8),comptoir=(0xffb267,.86,8.4))[kind]
    F.light(s+n*1.6,2.5,(u0+u1)/2,kelvin,watts,range_)
    # bouteilles de gaz et bobine
    for j in range(2 if kind in ('meca','elec') else 1):
        u=u1-.55-j*.35
        x=edge-n*.42
        F.cyl('Fonte noire',(x,.02,u),(x,.085,u),.132,8)
        F.cyl('Bouteille atelier',(x,.084,u),(x,.85,u),.132,8)
        F.cyl('Bouteille atelier',(x,.85,u),(x,.98,u),.132,8,r2=.045)
        F.cyl('Rail acier',(x,.98,u),(x,1.077,u),.055,7)
        F.cyl('Acier rouillé',(x,1.067,u),(x+n*.128,1.067,u),.025,6)
        F.box('Toile écrue',x+n*.132,.66,u,.015,.11,.086)
    if kind in ('meca','elec'):
        u=u1-.55
        x=edge-n*.42
        kit.cable_run(F,[(x+n*.128,1.06,u),(x+n*.21,1.10,u-.13),
                         (x+n*.18,.85,u-.49),(bw+n*.19,.88,bc-.5 if arch else u-.91)],r=.019)
    if kind == 'meca':
        _cable_reel(F,edge-n*.6,-13.80 if arch else u0+.9,.45)
    # Un équipement reconnaissable dans chaque travée : établi propre au métier.
    u=bc-.16 if arch else mid-.24
    if kind=='meca':
        F.box('Fonte noire',bw,1.015,u,.54,.118,1.32)
        F.cyl('Acier échafaudage',(bw,1.27,u-.53),(bw,1.27,u+.52),.086,8)
        F.cyl('Fonte noire',(bw,1.27,u-.58),(bw,1.27,u-.28),.197,10)
        F.cyl('Rail acier',(bw,1.27,u-.28),(bw,1.27,u-.20),.16,8)
        F.box('Acier rouillé',bw,1.21,u+.38,.33,.43,.25)
        F.box('Pierre sombre',bw+n*.13,1.22,u-.13,.18,.28,.18)
        F.cyl('Rail acier',(bw+n*.11,1.25,u-.13),(bw+n*.37,1.25,u-.13),.035,7)
        for a in (-.16,.16):
            F.box('Fonte noire',bw+a,.47,u-.72,.27,.71,.38)
        F.box('Caisse peinte Épars',bw,.50,u+.88,.51,.65,.53)
    elif kind=='elec':
        F.box('Fonte noire',bw,1.17,u,.39,.37,.64)
        F.box('Verre Épars froid',bw+n*.201,1.17,u-.105,.016,.201,.32)
        for zz in (u+.13,u+.228):
            F.cyl('Rail acier',(bw+n*.199,1.19,zz),(bw+n*.228,1.19,zz),.027,8)
        kit.cable_run(F,[(bw+n*.182,1.04,u+.18),(bw+n*.30,1.00,u+.25),(bw+n*.11,.94,u+.67),(s+n*.15,1.38,u+.82)],r=.024)
    elif kind=='bois':
        for j in range(4):
            F.box('Bois caisse',bw+n*.155,.955+j*.055,u,.35,.044,.92-j*.11,rot=.037*(j-1))
        F.box('Fonte noire',bw+n*.26,1.025,u+.67,.2,.17,.26)
        F.cyl('Rail acier',(bw+n*.33,.994,u+.67),(bw+n*.54,.994,u+.67),.022,6)
    else:
        items=2 if arch else 4
        for j in range(items):
            _epars_crate(F,bw,.91,bc+(j-(items-1)*.5)*.57,.476,.48,.235,.14*j,wood=j%2==0)
        for j in range(2):
            _epars_crate(F,bw+n*.04,.026,bc+(j-.5)*(.52 if arch else .76),.62,.62,.343,math.pi/2,wood=True)
    # Le chevalet parasite laisse la place à un vrai montant de baie.
    for u in (u0+.11,u1-.11):
        F.box('Fonte noire',edge,.12,u,.23,.18,.23)
    _finir_marquee_existante(F,s,u0,u1,side,arch)


def _finir_marquee_existante(F,s,u0,u1,side,arch=None):
    # Existing wall and cloth stay untouched. Close only the contacts between
    # the fabric, its wall, the existing stays and their existing feet.
    n=-side
    edge=s+n*2.7
    centre=(u0+u1)*.5
    # Folded zinc flashing covers the wall/cloth seam. The lower flange slopes over the existing canvas.
    a,b=u0+.037,u1-.037
    F.P('Zinc de Vesper',[(s+n*.012,4.237,a),(s+n*.007,4.237,b),(s+n*.127,4.147,b),(s+n*.127,4.147,a)])
    F.P('Fonte noire',[(s+n*.127,4.147,a),(s+n*.127,4.147,b),(s+n*.119,4.117,b),(s+n*.119,4.117,a)])
    # Actual shoes embrace the old braces at both masonry ends, not decorative beams across the shop.
    for u in (u0+.23,u1-.23):
        high,low=_atelier_canopy_stay(arch,u)
        y=high if low is None else 3.874
        F.box('Fonte noire',s+n*.075,y,u,.148,.12 if low is None else .213,.194,skip=('back','bottom'))
        for dv in (-.062,.062):
            bolt=y+(.018 if low is None else .041)
            F.cyl('Rail acier',(s+n*.148,bolt,u+dv),(s+n*.170,bolt,u+dv),.023,5)
    for u in (u0+.1,u1-.1):
        F.box('Zinc de Vesper',edge,.070,u,.275,.023,.276,skip=('bottom',))
        for g in (-.093,.093):
            F.cyl('Acier rouillé',(edge+g,.082,u+g),(edge+g,.110,u+g),.022,5)
        F.cyl('Rail acier',(edge,3.255,u),(edge,3.335,u),.073,6)
    # Adjacent slabs close the gap at the wall without laying a new sidewalk or a raised step.
    for k in (-1,1):
        u=centre+k*(u1-u0)*.32
        F.box('Bordure granit',s+n*.195,.0543,u,.364,.0227,.61,skip=('bottom',),tile=1.22)


def _cable_reel(F, s, u, r):
    for d in (-.25, .25):
        F.cyl('Bois caisse', (s + d, r, u), (s + d + .05, r, u), r, 12)
    F.cyl('Câble', (s - .2, r, u), (s + .2, r, u), r * .72, 12)
    F.col('bobine', s, u, .6, r * 2, r * 2)


def _market_tent(F, s, u, rng, w=3.0, d=3.2):
    """Tente de marché rose à faîtage : quatre poteaux, toit à deux pans, table chargée."""
    hs, hu = d / 2, w / 2
    for a in (-hs, hs):
        for b in (-hu, hu):
            F.cyl('Acier échafaudage', (s + a, 0, u + b), (s + a, 2.3, u + b), .035, 6)
    F.P('Toile rose', [(s - hs, 2.3, u - hu), (s - hs, 2.3, u + hu), (s, 2.95, u + hu), (s, 2.95, u - hu)])
    F.P('Toile rose', [(s, 2.95, u - hu), (s, 2.95, u + hu), (s + hs, 2.3, u + hu), (s + hs, 2.3, u - hu)])
    for b in (-hu, hu):
        F.P('Toile rose', [(s - hs, 2.3, u + b), (s + hs, 2.3, u + b), (s, 2.95, u + b)])
        F.P('Toile rose', [(s - hs, 2.3, u + b), (s + hs, 2.3, u + b), (s + hs, 2.05, u + b), (s - hs, 2.05, u + b)])
    F.box('Bois caisse', s - .5, .82, u, 1.0, .06, w - .4, tile=1.2)
    for b in (-hu + .4, hu - .4):
        F.box('Fonte noire', s - .5, .41, u + b, .9, .82, .05)
    for i in range(6):
        kit.crate(F, s - .5 + rng.uniform(-.25, .25), .85, u - hu + .55 + i * (w - 1.1) / 5, w=.36, h=.22, d=.32,
                  military=rng.random() < .5)
    F.col('étal', s - .5, u, 1.1, w - .2, 1.0)
    kit.string_lights(F, (s - hs, 2.28, u - hu), (s - hs, 2.28, u + hu), sag=.2, n=6)


def _leaves(F, s0, s1, u0, u1, n, rng, mats=None):
    for i in range(n):
        s, u = rng.uniform(s0, s1), rng.uniform(u0, u1)
        a, t = rng.uniform(.035, .06), rng.uniform(0, math.tau)
        c, sn = math.cos(t) * a, math.sin(t) * a
        y = .07
        F.P(rng.choice(mats) if mats else ('Feuillage automne' if rng.random() < .75 else 'Feuillage brun'),
            [(s - c, y, u - sn), (s + sn, y, u - c), (s + c, y, u + sn), (s - sn, y, u + c)])


# ── Zone 3 · Place AEGIS ──────────────────────────────────────────────────────────────────────
def zone3(g):
    """Grande place pavée : entrée au fond (u = -22), sortie à gauche vers l'abri des civils, rue de
    maintenance à droite. Hôtel de ville à droite, estrade de commandement et mât radio au fond,
    marché sous toile rose à gauche, emblème PW peint au sol."""
    F = frame(g, 3)
    W = H
    shell(F, W=W, back=[(-LINK, LINK)], front=[(-7.6,8.0)], left=[(-LINK, LINK)], right=[(-EXPLO, H)], seed=31, ivy=(0, 0), shops=False, lit=.14, civic=True, join_north_roofs=True)
    ground(F,W=W,seed=32,puddles=0,surface='Pavés continus Vesper est',open_ends=('back',))
    _aegis_road_and_depth(F)
    link_street(F, 'left', W=W, seed=33)
    side_street(F, 'right', W=W, seed=34)
    rng = random.Random(35)
    _civic(F, W, EXPLO + .2, H, 1)
    # ─ emblème PW peint sur les pavés (lu en perspective depuis l'entrée)
    F.g.quad_uv('Pochoir pavé AEGIS', [F.W(-4.0, .07, -13.0), F.W(4.0, .07, -13.0), F.W(4.0, .07, -4.0), F.W(-4.0, .07, -4.0)],
                _pochoir_full())
    # ─ estrade de commandement, mât radio, tentes roses
    # estrade décalée à droite : l'assemblée civile (V17) se rassemble à gauche, vers le poste PINK
    _stage(F, 1.5, 9.0)
    _aegis_cabinet(F,7.60,4.75,False)
    _aegis_cabinet(F,-11.65,3.40,True)
    _aegis_forecourt(F)
    _aegis_bordure_arrivee(F)
    _aegis_climbing_ivy(F,W)
    # ─ marché couvert le long de la façade gauche
    for u0, u1 in ((-19.5, -9.0), (9.0, 19.5)):
        _long_canopy(F, -W, u0, u1, -1, random.Random(int(u0)))
    # ─ grands candélabres à bannière
    for s_, u in ((-14.0, -8.0), (-14.0, 8.5), (12.5, -8.0), (12.5, 8.5)):
        _epars_candelabre(F,s_,u,h=5.28,arms=2)
        F.sign('Enseignes', 'banniere_pw', s_ + .35, 3.6, u, .8, 1.6, rot=math.pi / 2)
        F.sign('Enseignes', 'banniere_pw', s_ - .35, 3.6, u, .8, 1.6, rot=-math.pi / 2)
    # ─ barrières, caisses, sacs de sable et lanternes
    for s_, u, r in ((5.2, -15.0, .3), (7.6, -14.0, .25), (10.0, -14.6, -.2), (-6.0, -14.0, 1.4), (-9.5, 2.5, 1.6), (9.5, 3.0, 1.5)):
        kit.jersey(F, s_, u, rot=r)
        F.col('barrière', s_, u, 2.1, .7, .8)
    _epars_crate_group(F,9.0,-17.5,36)
    _epars_crate_group(F,12.4,-11.,37)
    kit.sandbag_wall(F, -8.5, -17.5, 3.4, rows=3, rot=.15)
    F.col('sacs de sable', -8.5, -17.5, 3.5, .8, .7)
    _epars_crate_group(F,-11.0,-13.,38)
    for s_, u in ((-11.0, -12.6), (9.0, -17.1), (-6.0, 6.0)):
        _vieille_lanterne(F,s_,.405,u,.9)
    _aegis_stage_power(F)
    for u in (-14.0, -2.0, 10.0):
        kit.string_lights(F,(-W+.3,7.2,u),(W-.3,7.6,u+6),sag=1.4,n=12,bulbs=False)
        for t in (.18,.44,.73,.89):
            _vieille_lanterne(F,-W+.31+(2*W-.61)*t,7.2+.4*t-5.6*t*(1-t)-.20,u+6*t,.66)
    _leaves(F,-W+1,W-1,-21,21,63,rng)
    if 'Pavés mouillés' in g.buckets:g.buckets['Pavés place AEGIS']=g.buckets.pop('Pavés mouillés')
    g.buckets['Pierre place AEGIS']=g.buckets.pop('Pierre haussmannienne')


def _aegis_climbing_ivy(F,W):
    for i,(side,u,y,w,h) in enumerate((
        (-1,-20.3,1.1,1.49,4.62),(-1,-18.95,4.81,1.48,5.21),
        (-1,-11.8,4.7,1.61,4.82),(-1,15.77,3.98,1.39,4.44),
        (1,19.92,.17,1.05,3.42))):
        x=side*(W-.19);n=-side
        for layer in (0,1):
            t=(i+2*layer)%4
            uu,vv=t%2*.5,t//2*.5
            z=u+layer*.37
            X=x+n*layer*.066
            yy=y+layer*.30
            F.g.quad_uv('Lierre des ateliers',[F.W(X,yy,z-w*.5),F.W(X+n*.09,yy,z+w*.5),
                    F.W(X+n*.18,yy+h,z+w*.48),F.W(X+n*.10,yy+h,z-w*.44)],
                    (uu+.008,vv+.009,uu+.492,vv+.492))


def _aegis_bordure_arrivee(F):
    # Avant-plan, caisses de secours et toile usée reprennent le cadrage de la planche.
    for side,s,u in ((-1,-5.52,-11.9),(1,6.19,-11.63)):
        _epars_crate(F,s,.041,u,1.55,1.22,.84,-.13*side,wood=side>0)
        _epars_crate(F,s+side*.072,.86,u+.025,1.18,.88,.57,.10*side)
        kit.cable_run(F,[(s+side*.22,1.22,u+.41),(s+side*.15,.78,u+.57),
                         (s+side*.19,.093,u+.73),(s+side*.74,.093,u+.88),(s+side*1.14,.093,u+.72)],r=.039)
        F.col('Ravitaillement de l’entrée de la place',s,u,1.68,1.30,1.45)
        for k in range(10):
            a=s-.80+1.6*k/10;b=a+.161
            ya=1.38-.093*math.sin(k*1.4);yb=1.38-.093*math.sin((k+1)*1.4)
            F.P('Chanvre atelier',[(a,ya,u-.605),(b,yb,u-.605),(b,yb-.52,u-.67),(a,ya-.43,u-.67)])
    _vieille_lanterne(F,-5.18,1.46,-12.32,.94)
    _vieille_lanterne(F,5.84,1.46,-12.05,.79)
    for s,u in ((-5.52,-11.9),(6.19,-11.63)):
        for t in (-1,1):
            F.box('Rail acier',s+t*.54,.76,u-.622,.079,.32,.052)
        F.box('Chanvre atelier',s+.11,1.421,u-.03,1.15,.028,1.01,tile=.72)
        F.box('Acier rouillé',s,.114,u-.682,1.36,.083,.30)

def _aegis_road_and_depth(F):
    # L'eau résiduelle est encodée dans la rugosité des pavés, à hauteur réelle.
    # Les cinq avaloirs d'origine restent les points bas visibles de la place.
    for ss,u in ((-12.4,-18.7),(10.26,-18.55),(-11.94,-4.7),(11.8,-1.8),(-7.5,12.8)):
        F.box('Fonte noire',ss,.060,u,.45,.026,1.25)
        for i in range(11): F.box('Rail acier',ss,.076,u+(i-5)*.107,.4,.009,.038)
    # Raccord de silhouettes, onze volumes organisés sur plusieurs plans derrière la grille.
    for side in (-1,1):
        for i in range(3):
            s=side*(8.1+i*.83); u=26.5+i*7.7; h=(12.7,16.3,13.4)[i]+(1.40 if side<0 else 0)
            F.box('Pierre sombre' if i==1 else 'Pierre ocre',s+side*2.00,h*.5,u,4.0,h,7.15)
            F.box('Pierre sombre',s+side*2,h-.065,u,4.23,.16,7.32)
            for d in (-1,1):
                F.P('Zinc patiné AEGIS',[(s,h,u+d*3.59),(s+side*4,h,u+d*3.59),
                      (s+side*3.35,h+2.3,u+d*2.69),(s+side*.9,h+2.3,u+d*2.69)])
            for xx in (s,s+side*4):
                F.P('Zinc patiné AEGIS',[(xx,h,u-3.59),(xx,h,u+3.59),
                   (xx+side*(.91 if xx==s else -.65),h+2.3,u+2.69),
                   (xx+side*(.91 if xx==s else -.65),h+2.3,u-2.69)])
            F.P('Zinc patiné AEGIS',[(s+side*.9,h+2.3,u-2.69),(s+side*.9,h+2.3,u+2.69),
                 (s+side*3.35,h+2.3,u+2.69),(s+side*3.35,h+2.3,u-2.69)])
            for j in range(3):
                z=u+(j-1)*2.12
                F.box('Vitre sombre',s-side*.065,h-3.41,z,.03,1.32,.81)
                F.box('Pierre sombre',s-side*.09,h-4.1,z,.17,.12,1.13)
    for i,(u,s,w,h) in enumerate(((47,-4.6,4.1,14.4),(50,1.3,6.1,17.4),(54,6.5,4.2,21.1),(60,-1.7,5.1,23.5),(67,6.08,4.2,26.8))):
        F.box('Horizon pierre',s,h*.5,u,w,h,4.0)
        F.box('Horizon parisien',s,h+.14,u,w+.46,.28,4.16)
        F.box('Zinc patiné AEGIS',s,h+.8,u,w*.77,1.29,3.43)
        for j in (-1,0,1):
            for y in (h-1.42,h-3.54):
                F.box('Vitre sombre',s+j*w*.27,y,u-2.024,.55,1.19,.039)
        if i in (1,3,4):
            F.box('Horizon pierre',s-.84,h+1.77,u+.61,.48,1.52,.62)
    # Guide praticable au premier plan, limite de décor matérialisée par l'ancien rail d'entretien.
    kit.street(F,-7.6,8.0,22,44.0,sidewalk=2.2,puddles=0,seed=36)
    U=37.6
    for s in (-7.36,7.76):
        F.box('Pierre sombre',s,1.36,U,1.24,2.72,.87)
        F.box('Zinc toiture',s,2.82,U,1.42,.19,1.02)
    for i in range(31):
        x=-6.66+i*.452
        F.box('Fonte noire',x,1.62,U,.057,3.21,.067)
    for y in (.22,1.43,2.96):
        F.box('Acier rouillé',.15,y,U,14.15,.095,.15)
    F.col('Grille lointaine de la place',.18,U,16.0,.92,3.32)
    G=F.g
    for x,z,h,w in ((134,37,29.3,4.9),(135.5,42.4,28.7,4.9),(147.2,48.9,37.2,2.9),(146.5,32.1,21.5,7.8),(141,53,22.7,6.3)):
        G.box('Horizon pierre',(x,h/2,z),(5.5,h,w))
        G.box('Horizon parisien',(x,h+.25,z),(6.0,.51,w+.48))
        for a,b in ((-2.0,-w*.335),(2.0,-w*.335),(2.0,w*.335),(-2.,w*.335)):
            G.box('Horizon pierre',(x+a,h+.89,z+b),(.47,1.28,.47))

def _aegis_cabinet(F,s,u,proof):
    # La commande réelle est fixée sur cette armoire, jamais sur pied au milieu de la place.
    col='Armoire des preuves PINK' if proof else 'Armoire du relais public AEGIS'
    F.box('Pierre sombre',s,.114,u,1.10,.215,.91)
    F.box('Caisse peinte Épars',s,1.075,u,1.06,1.91,.73)
    F.box('Fonte noire',s,1.16,u-.37,1.01,1.56,.078)
    for x in (-.43,.43):
        F.box('Acier rouillé',s+x,1.08,u-.41,.066,1.61,.055)
    F.col(col,s,u,1.08,.76,2.02)
    F.box('Rail acier',s,1.97,u,1.12,.074,.79)
    kit.cable_run(F,[(s+.35,1.9,u+.18),(s+.47,1.32,u+.29),(s+.57,.16,u+.45),
                     (s+.83,.086,u+.78),(s+1.23,.086,u+1.04)],r=.033)
    if proof:
        F.box('Garance atelier',s+.52,.42,u+.09,.047,.50,.66)

def _aegis_stage_power(F):
    """Deux fourreaux sous la chaussée, visibles seulement aux émergences."""
    metal='Zinc galvanisé Vesper'
    def hatch(x,z):
        # Couvercle à fleur des pavés (niveau .046) sur un cadre sombre.
        F.box('Fonte noire',x,.046,z,.385,.026,.29)
        F.box(metal,x,.061,z,.342,.011,.246)
        for side in (-1,1):
            F.cyl('Fonte noire',(x+side*.127,.066,z),(x+side*.127,.070,z),.018,5)
    for x,z,d in ((9.,-16.60,1),(-11.,-12.,-1)):
        hatch(x,z)
        F.box('Fonte noire',x+d*.23,.176,z-.29,.183,.22,.141)
        F.box(metal,x+d*.23,.205,z-.36,.151,.152,.025)
        kit.cable_run(F,[(x,.068,z-.076),(x+d*.11,.087,z-.15),
                         (x+d*.23,.102,z-.27),(x+d*.23,.126,z-.29)],r=.019)
    for x in (-.58,3.54):
        # L'émergence remonte contre la jupe et finit sur une prise de panneau.
        hatch(x,5.25)
        F.box('Fonte noire',x,.282,5.423,.159,.217,.132)
        F.box(metal,x,.30,5.35,.143,.152,.021)
        F.cyl(metal,(x,.164,5.36),(x,.192,5.36),.036,6)
        kit.cable_run(F,[(x,.070,5.25),(x,.093,5.30),(x,.136,5.36),
                         (x,.171,5.36)],r=.021)


def _aegis_forecourt(F):
    # Les bricoles lourdes et les lampes de premier plan restent hors du passage.
    for s,u,side in ((-11.82,-17.95,-1),(11.54,-16.73,1),(-13.90,7.7,-1),(15.1,5.3,1)):
        _epars_crate(F,s,.041,u,1.36,1.02,.66,.23*side,wood=side<0)
        _epars_crate(F,s+side*.12,.676,u-.08,1.08,.89,.45,.18*side)
        kit.cable_run(F,[(s+side*.16,.86,u-.2),(s-side*.12,.43,u-.3),
                         (s-side*.17,.084,u-.76),(s-side*.68,.084,u-1.11)],r=.027)
        _vieille_lanterne(F,s+side*.20,1.383,u-.29,1.02)
        F.col('Équipement de la place AEGIS',s,u,1.62,1.23,1.193)
    for s,u in ((-10.23,12.34),(14.91,8.42)):
        F.box('Acier rouillé',s,.66,u,1.87,1.19,.25)
        F.box('Caisse peinte Épars',s,1.125,u-.08,1.89,.28,.52)
        for x in (-.66,.66):
            F.cyl('Fonte noire',(s+x,.17,u),(s+x,.18,u-.39),.063,6)
        F.col('Repli de la place AEGIS',s,u,1.91,.47,1.24)

def _pochoir_full():
    x0, y0, x1, y1 = kit.atlas_uv('pochoir')
    cx, hw = (x0 + x1) / 2, (x1 - x0) / 4
    return (cx - hw, y0, cx + hw, y1)


def _civic(F, s, u0, u1, side):
    """Hôtel de ville néoclassique : soubassement à arcades, étage noble à pilastres, avant-corps à
    colonnes et fronton à horloge, comble mansardé et dôme, bannières et drapeau à l'emblème."""
    n = -side
    dep = 9.0
    uc = (u0 + u1) / 2
    L = u1 - u0
    # volumes
    F.box('Pierre ocre', s + side * dep / 2, 2.6, uc, dep, 5.2, L)
    F.box('Pierre haussmannienne', s + side * dep / 2, 10.0, uc, dep, 9.6, L)
    F.box('Pierre haussmannienne', s + side * dep / 2, 15.3, uc, dep + .6, .7, L + .6)          # corniche
    # Comble à la Mansart en deux pentes, avec retours fermés et joints debout.
    def roof(i, j): return (s+side*i[0], i[1], uc+j*(L/2-i[2]))
    profiles=((.34,15.68,.22),(1.72,18.43,1.19),(3.48,19.36,2.50),
              (5.70,19.36,2.50),(7.39,18.43,1.19),(8.70,15.68,.22))
    for a,b in zip(profiles,profiles[1:]):
        F.P('Zinc patiné AEGIS',[roof(a,-1),roof(a,1),roof(b,1),roof(b,-1)])
        for end in (-1,1):
            F.P('Zinc patiné AEGIS',[roof(a,end),roof(b,end),(s+side*b[0],15.68,uc+end*(L/2-.22)),
                   (s+side*a[0],15.68,uc+end*(L/2-.22))])
    for i in range(17):
        t=(-.94+i*.117)
        def seam(a): return (s+side*a[0],a[1]+.027,uc+t*(L/2-a[2]))
        for a,b in zip(profiles[:2],profiles[1:3]):
            F.cyl('Fonte noire',seam(a),seam(b),.028,4,caps=False)
    F.col('hôtel de ville', s + side * dep / 2, uc, dep, L, 16)
    bays = max(3, int(L / 3.4))
    for i in range(bays):
        u = u0 + L * (i + .5) / bays
        # arcades du soubassement
        _arch(F, s + n * .02, u, 0, 1.9, 4.2, 'Verre Épars froid' if i % 3 else 'Vitrine Épars')
        # fenêtres hautes et pilastres
        F.box('Fenêtre Épars' if rng_of(i) < .35 else 'Verre Épars froid', s + n * .02, 9.0, u, .05, 3.6, 1.6)
        F.box('Pierre haussmannienne', s + n * .15, 11.2, u, .3, .5, 2.2)
        F.box('Vitre sombre', s + n * .02, 13.1, u, .05, 1.4, 1.2)
        F.box('Pierre haussmannienne', s + n * .2, 9.6, u - L / bays / 2, .4, 9.2, .5)
        F.box('Fonte noire', s + n * .45, 7.4, u, .6, .08, 1.9)                                    # balconnet
        if i % 2 == 0:
            F.sign('Enseignes', 'banniere_pw', s + n * .45, 10.4, u + L / bays / 2, 1.5, 4.6, rot=-side * math.pi / 2, back=False)
        # lucarnes
        F.box('Pierre haussmannienne', s + side * 1.2, 17.8, u, 1.0, 1.6, 1.4)
        F.box('Verre Épars froid', s + side * .68, 17.63, u, .05, 1.02, .78)
        F.box('Pierre ocre',s+side*.61,17.04,u,.31,.16,1.11)
        F.P('Pierre ocre',[(s+side*.62,18.54,u-.83),(s+side*.62,18.54,u+.83),(s+side*.62,19.14,u)])
        F.P('Zinc patiné AEGIS',[(s+side*.57,18.54,u-.84),(s+side*.57,19.14,u),
                             (s+side*2.00,18.61,u),(s+side*1.63,18.03,u-.84)])
        F.P('Zinc patiné AEGIS',[(s+side*.57,19.14,u),(s+side*.57,18.54,u+.84),
                             (s+side*1.63,18.03,u+.84),(s+side*2.00,18.61,u)])
        F.box('Fonte noire',s+side*.63,17.66,u,.052,1.12,.048)
    F.box('Pierre ocre', s + n * .1, 5.4, uc, .4, .4, L)                                            # bandeau
    # avant-corps à colonnes et fronton
    ac = 6.4
    F.box('Pierre haussmannienne', s + n * .6, 10.0, uc, 1.2, 9.6, ac)
    for k in range(4):
        u = uc - ac / 2 + .6 + k * (ac - 1.2) / 3
        F.cyl('Pierre haussmannienne', (s + n * 1.6, 0, u), (s + n * 1.6, 5.0, u), .38, 12)
        F.box('Pierre ocre', s + n * 1.6, 5.15, u, .95, .3, .95)
        F.cyl('Pierre haussmannienne', (s + n * 1.25, 5.3, u), (s + n * 1.25, 14.6, u), .32, 12)
    F.box('Pierre haussmannienne', s + n * 1.4, 5.5, uc, 1.4, .5, ac + .6)
    tri = [F.W(s + n * 1.7, 14.9, uc - ac / 2 - .4), F.W(s + n * 1.7, 14.9, uc + ac / 2 + .4), F.W(s + n * 1.7, 17.6, uc)]
    F.g.poly('Pierre haussmannienne', tri)
    F.box('Pierre haussmannienne', s + n * 1.0, 14.75, uc, 1.6, .4, ac + 1.0)
    F.sign('Enseignes', 'horloge', s + n * 1.74, 15.85, uc, 1.4, 1.4, rot=-side * math.pi / 2, back=False)
    # dôme et drapeau
    for y0,y1,r0,r1 in ((18.9,19.62,2.56,2.40),(19.62,20.54,2.40,2.12),
                           (20.54,21.21,2.12,1.56),(21.21,21.60,1.56,.90)):
        F.cyl('Zinc patiné AEGIS',(s+side*4,y0,uc),(s+side*4,y1,uc),r0,16,r2=r1,caps=False)
    F.cyl('Pierre haussmannienne', (s + side * 4, 21.6, uc), (s + side * 4, 22.6, uc), .7, 10)
    F.cyl('Fonte noire', (s + side * 4, 22.6, uc), (s + side * 4, 27.5, uc), .05, 6)
    F.sign('Enseignes', 'banniere_pw', s + side * 4, 26.5, uc + .8, 1.6, 1.0, rot=0)
    # Pierres de refend et chapiteaux, retours de menuiserie et corniche de l'étage noble.
    for j in range(bays-1):
        uu=u0+L*(j+1)/bays
        x=s+n*.48
        for y,wide,d in ((5.63,.66,.51),(6.0,.41,.42),(10.81,.37,.38),(11.03,.69,.56),(11.30,.84,.64)):
            F.box('Pierre ocre',x,y,uu,d,.16,wide)
        F.box('Pierre haussmannienne',x,8.43,uu,.305,4.87,.334)
        for offset in (-.111,0,.111):
            F.cyl('Pierre sombre',(x+n*.158,6.20,uu+offset),(x+n*.158,10.64,uu+offset),.021,5,caps=False)
    for y,h,dep in ((4.73,.14,.56),(7.22,.13,.51),(11.46,.21,.56),(14.61,.22,.71),(14.98,.16,.66)):
        F.box('Pierre ocre',s+n*(dep*.40),y,uc,dep,h,L+.22)
    for k in range(19):
        u=u0+.46+k*(L-.9)/18
        F.box('Pierre sombre',s+n*.297,14.61,u,.44,.17,.13)
    # Perron, jambages, vitrines hautes détaillées et rails sur la façade historique.
    for k in range(5):
        height=.136+k*.143
        run=(4-k)*.42
        F.box('Pierre ocre',s+n*(1.85+run),height*.5,uc,.64,height,ac+2.36-k*.21)
    F.col('perron',s+n*2.77,uc,2.35,ac+2.40,.73)
    for j in range(bays):
        u=u0+L*(j+.5)/bays
        if abs(u-uc)<2.1: continue
        x=s+n*.105
        for du in (-1.20,1.20):
            F.box('Pierre sombre',x,1.49,u+du,.24,2.98,.31)
            F.box('Pierre ocre',x+n*.05,3.03,u+du,.37,.22,.46)
        for k in range(9):
            a=k*math.pi/9;b=(k+1)*math.pi/9
            def arc(theta,r,y):
                return (x+n*.155,y+math.sin(theta)*r,u+math.cos(theta)*r)
            F.P('Pierre ocre' if k%3 else 'Pierre haussmannienne',
                [arc(a,1.09,3.03),arc(b,1.09,3.03),arc(b,1.33,3.03),arc(a,1.33,3.03)])
        F.box('Menuiserie',x+n*.15,1.04,u,.047,2.08,1.64)
        F.box('Verre Épars froid',x+n*.18,1.1,u,.027,1.81,1.33)
        for du in (-.44,.0,.44):
            F.box('Fonte noire',x+n*.21,1.09,u+du,.047,1.98,.043)
        for yy in (.26,1.19,1.95):
            F.box('Menuiserie',x+n*.23,yy,u,.068,.071,1.64)
        for i in range(7):
            F.box('Fonte noire',x+n*.65,7.80,u+(i-3)*.258,.048,.81,.047)
        F.box('Fonte noire',x+n*.65,8.25,u,.08,.063,1.78)
    for du in (-1.19,1.19):
        for yy in (1.42,2.62):
            F.box('Pierre sombre',s+n*.94,yy,uc+du,.47,1.22,.28)
        F.box('Menuiserie',s+n*.92,1.31,uc+du*.53,.22,2.63,1.20)
        F.box('Verre Épars froid',s+n*1.07,1.50,uc+du*.53,.036,1.74,.81)
        _vieille_lanterne(F,s+n*2.08,3.54,uc+du*1.65,1.10)
    F.light(s+n*1.98,3.21,uc+1.42,0xffb27a,1.44,12)
    F.light(s+n*1.90,3.16,uc-1.43,0xffcf9a,1.22,10)
    _frayed_cloth(F,'banniere_pw',s+n*1.80,13.07,uc,2.79,7.62,phase=.33,rot=-side*math.pi/2)


def rng_of(i):
    return ((i * 2654435761) % 1000) / 1000


def _arch(F, s, u, y0, half, h, mat):
    """Baie en plein cintre : rectangle + demi-disque (éventail), posée sur le plan s."""
    F.P(mat, [(s, y0, u - half), (s, y0, u + half), (s, y0 + h - half, u + half), (s, y0 + h - half, u - half)])
    c = y0 + h - half
    k = 8
    for i in range(k):
        a, b = math.pi * i / k, math.pi * (i + 1) / k
        F.P(mat, [(s, c, u), (s, c + math.sin(a) * half, u + math.cos(a) * half), (s, c + math.sin(b) * half, u + math.cos(b) * half)])
    F.box('Pierre haussmannienne', s, c + half + .15, u, .25, .3, .5)


def _stage(F, s, u):
    """Estrade couverte, escaliers latéraux, portiques indépendants et mât radio principal."""
    w,d,h=14.,7.,1.5
    F.box('Bois caisse',s,h-.069,u,w,.14,d,tile=.9)
    # Skirting is recessed; its frame, bays and feet remain readable in side light.
    F.box('Fonte noire',s,.645,u+.32,w-.52,1.21,d-1.10)
    for dx in (-6.60,6.60):
        F.box('Rail acier',s+dx,.18,u-.08,.24,.14,6.30)
        F.box('Acier échafaudage',s+dx,1.26,u-.08,.24,.17,6.30)
        F.box('Pierre sombre',s+dx,.081,u-3.20,.56,.153,.44)
    for a,b in ((-3.28,-2.16),(-1.98,-.84),(-.72,.69),(.78,1.84),(2.02,3.19)):
        x=s+(a+b)*.5
        F.box('Acier rouillé',x,.216,u-3.26,b-a,.260,.128,tile=.62)
        F.box('Caisse peinte Épars',x,.53,u-3.25,b-a,.334,.152,tile=.68)
    F.box('Rail acier',s,.14,u-3.34,6.76,.115,.16)
    F.box('Fonte noire',s,.835,u-3.31,6.76,.076,.129)
    F.col('estrade',s,u+.50,w,d-1.,h)
    # Trois retours pleins, deux franchissements à la largeur exacte des escaliers.
    for a0,b0 in ((-7.,-6.06),(-3.42,3.42),(6.06,7.)):
        F.col('Retour de l’estrade',s+(a0+b0)*.5,u-3.0,b0-a0,1.0,h)
    # Cadres porteurs et niches, au lieu d’un bloc peint.
    for i in range(9):
        x=s-6.75+i*1.69
        F.box('Fonte noire',x,.702,u-3.48,.14,1.37,.165)
        if i%2==0:F.box('Pierre sombre',x,.106,u-3.45,.42,.202,.47)
        for z in (u-3.45,u+3.46):
            F.cyl('Acier rouillé',(x,.27,z),(x+(-1 if i%2 else 1)*.54,1.40,z),.035,6,caps=False)
    F.box('Bois caisse',s,1.373,u-3.51,w,.19,.23)
    _frayed_cloth(F,'banderole_pw',s+.18,1.33,u-3.63,5.0,1.13,.77)
    for side in (-1,1):
        x=s+side*4.74
        for k in range(6):
            zz=u-5.05+k*.258
            F.box('Bois caisse',x,(k+1)*.118,zz,1.99,(k+1)*.236,.50 if k==5 else .274,tile=.77)
            F.box('Rail acier',x,.238*(k+1),zz-.102,2.01,.024,.044)
        for sign in (-1,1):
            a=x+sign*1.04
            F.cyl('Acier échafaudage',(a,.49,u-5.05),(a,2.38,u-3.44),.042,7)
            for j in (0,2,4):
                z=u-5.04+j*.258
                F.cyl('Acier rouillé',(a,.2+j*.24,z),(a,.47+j*.30,z),.035,6)
    # Pupitre, armoires radio et alimentations séparées, câblées jusqu'à la tour.
    F.box('Fonte noire',s,h+.482,u-1.54,1.60,.906,.69)
    F.box('Caisse peinte Épars',s,h+.956,u-1.54,1.64,.18,.77)
    F.box('Verre Épars froid',s,h+1.125,u-1.87,1.08,.324,.039)
    F.box('Rail acier',s,h+1.111,u-1.893,.035,.327,.030)
    for j in range(6):
        F.box('Garance atelier' if j in (0,5) else 'Fresnel ambre AEGIS',
              s-.49+j*.196,h+1.004,u-1.899,.047,.036,.017)
    F.cyl('Fonte noire',(s+.30,h+1.01,u-1.58),(s+.40,h+1.52,u-1.64),.034,5)
    F.cyl('Acier échafaudage',(s+.40,h+1.52,u-1.64),(s+.43,h+1.57,u-1.71),.064,7,r2=.046)
    for side in (-1,1):
        x=s+side*6.37
        F.box('Fonte noire',x,h+.07,u-2.67,.67,.127,.53)
        F.box('Acier échafaudage',x,h+.318,u-2.67,.46,.39,.42)
        F.box('Fresnel ivoire AEGIS' if side>0 else 'Fresnel ambre AEGIS',x,h+.36,u-2.895,.316,.240,.031)
        F.box('Rail acier',x,h+.516,u-2.879,.53,.069,.187)
        F.cyl('Câble',(x+side*.14,h+.132,u-2.51),(x+side*.23,h+.037,u-.38),.025,5,caps=False)
    for z in (u+.65,u+2.10):
        for side in (-1,1):
            xx=s+side*3.47
            if z<u+1:
                F.box('Caisse peinte Épars',xx,h+.536,z,1.47,1.06,1.01,.06*side,tile=.81)
                F.box('Fonte noire',xx,h+1.092,z,1.50,.075,1.04,.06*side)
                for dx in (-.641,.641):
                    F.box('Rail acier',xx+dx,h+.584,z-.524,.08,.91,.057)
            else:
                _epars_crate(F,xx,h+.013,z,1.47,1.11,1.01,.06*side,wood=False)
            F.box('Fonte noire',xx,h+.644,z-.572,.42,.31,.043)
            for k in range(4):F.box('Rail acier',xx,h+.49+k*.068,z-.600,.38,.027,.02)
            kit.cable_run(F,[(xx,h+.82,z+.42),(xx,h+.54,z+.56),(xx-side*.31,h+.046,z+.66),
                             (s+side*.45,h+.046,z+.86),(s+side*.37,h+.063,u+3.26)],r=.022)
    for side in (-1,1):
        x=s+side*2.08
        # Deux châssis techniques à l'arrière laissent le centre et l'horizon ouverts.
        F.box('Caisse peinte Épars',x,h+.91,u+2.67,1.1,1.80,.43)
        F.box('Fonte noire',x,h+1.23,u+2.43,.94,.77,.07)
        F.box('Verre Épars froid',x,h+1.45,u+2.39,.76,.31,.026)
        for k in range(4):F.box('Rail acier',x,h+.45+k*.19,u+2.40,.63,.043,.039)
        F.box('Bois caisse',x,h+.72,u+1.68,1.20,.094,.74)
        for d in (-.45,.45):F.box('Fonte noire',x+d,h+.39,u+1.68,.084,.717,.57)
        kit.cable_run(F,[(x+.19,h+1.56,u+2.55),(x+.41,h+.77,u+2.66),
                          (x+.43,h+.12,u+2.67),(x-side*.66,h+.13,u+3.06)],r=.027)
    ytop=h+4.91
    for side in (-1,1):
        for z in (u-3.24,u+3.23):
            x=s+side*6.70
            F.box('Fonte noire',x,h+.08,z,.40,.101,.39)
            F.cyl('Acier échafaudage',(x,h+.12,z),(x,ytop,z),.064,8)
            F.cyl('Acier rouillé',(x,h+3.4,z),(x-side*.81,ytop-.08,z),.033,6)
    for z in (u-3.26,u+3.26):
        for y in (ytop,ytop-.82):
            F.cyl('Acier échafaudage',(s-6.72,y,z),(s+6.72,y,z),.052,7)
        for i in range(9):
            x=s-6.7+i*1.489
            F.cyl('Acier rouillé',(x,ytop-.82,z),(x+1.49,ytop,z),.035,6,caps=False)
    for i in range(18):
        x=s-6.90+i*.766; x1=x+.769
        y0=ytop-.154*math.sin(i*1.14); y1=ytop-.154*math.sin((i+1)*1.14)
        F.P('Garance atelier',[(x,y0,u-3.40),(x1,y1,u-3.40),(x1,ytop+.35,u+.06),(x,ytop+.35,u+.06)])
        F.P('Chanvre atelier',[(x,ytop+.35,u+.06),(x1,ytop+.35,u+.06),(x1,ytop-.21,u+3.38),(x,ytop-.21,u+3.38)])
    for i in range(5):
        x=s+(i-2)*2.24
        _vieille_lanterne(F,x,ytop-1.20,u-2.85,1.16)
    # Rails lumineux vissés sous l'auvent et doubles réflecteurs à l'arrière.
    for off in (-4.65,-1.62,1.84,4.90):
        F.box('Fonte noire',s+off,ytop-.91,u-1.08,1.31,.11,.203)
        F.box('Ampoule chaude',s+off,ytop-.982,u-1.085,1.06,.044,.116)
        F.cyl('Câble',(s+off,ytop-.84,u-.98),(s+off,ytop-.47,u+.13),.017,5)
    F.box('Garance atelier',s,ytop-1.0,u-3.34,13.43,.19,.075)
    F.light(s-2.32,ytop-1.44,u-2.85,0xffb378,4.12,17)
    F.light(s+2.58,ytop-1.44,u-2.85,0xffddaa,3.55,16)
    for sd in (-1,1):
        x=s+sd*9.82
        mat='Acier échafaudage'
        kit.scaffold_tower(F,x,u+1.92,w=2.19,h=7.9,levels=4,canopy=False,lights=False)
        for zz in (u+.74,u+2.97):
            F.box('Pierre sombre',x,.137,zz,2.33,.26,.33)
        for j,dx in enumerate((-.52,0,.52)):
            F.box('Fonte noire',x+dx,8.26,u+.78,.415,.342,.335)
            F.box('Rail acier',x+dx,8.26,u+.596,.373,.296,.045)
            F.box('Fresnel ambre AEGIS' if (j+(sd>0))%3 else 'Fresnel ivoire AEGIS',
                  x+dx,8.26,u+.570,.307,.223,.026)
            F.box('Fonte noire',x+dx,8.408,u+.547,.386,.033,.116)
        F.light(x,8.24,u+.70,0xffbf89 if sd<0 else 0xffae6d,2.46,21)
        _frayed_cloth(F,'banniere_pw',x+.19,7.4,u+.72,1.51,4.52,phase=sd)
    _mast(F,s+.41,u+4.6,0.,22.5,dish=False)
    _aegis_radio_array(F,s+.41,u+4.6)
    F.box('Pierre sombre',s+.42,.37,u+4.6,2.49,.74,2.49)
    # Les quatre pieds du treillis reposent sur des platines en acier galvanisé.
    # A y=.74, le pied effilé est à .879 m du centre du mât.
    for x in (-.879,.879):
        for z in (-.879,.879):
            px,pz=s+.41+x,u+4.6+z
            F.box('Zinc galvanisé Vesper',px,.751,pz,.31,.028,.28)
            for dx in (-.105,.105):
                F.cyl('Zinc galvanisé Vesper',(px+dx,.765,pz),(px+dx,.808,pz),.038,6)
    _frayed_cloth(F,'banniere_pw',s+.43,14.3,u+3.51,1.86,5.31,.86)
    for k in range(4):
        t=k*.22
        kit.cable_run(F,[(s+.57+t,16.11,u+4.10),(s+.67+t,14.5,u+3.98),
          (s+.74+t,11.38,u+3.93),(s+.77+t,7.32,u+3.86),(s+.73+t,2.28,u+3.60)],r=.023)

def _aegis_radio_array(F,s,u):
    """Parabole concave au-dessus d'un balcon de maintenance, avec focale et tirants visibles."""
    c=(s-2.34,15.93,u-.62)
    n=(.46,.60,-.655)
    h=(.818,0.,.575)
    v=(.345,-.800,-.491)
    def pt(r,theta,depth):
        return tuple(c[k]+n[k]*depth+r*(h[k]*math.cos(theta)+v[k]*math.sin(theta)) for k in range(3))
    def ring(r,i):
        return pt(r,math.tau*i/20,.23*r*r)
    radii=(.15,.62,1.32,1.88)
    for i in range(20):
        for a,b in zip(radii,radii[1:]):
            mat=('Rail acier' if i in (0,5,10,15) else 'Parabole aluminium AEGIS')
            F.P(mat,[ring(a,i),ring(b,i),ring(b,i+1),ring(a,i+1)])
        F.P('Fonte noire',[c,ring(radii[0],i),ring(radii[0],i+1)])
        F.cyl('Rail acier',ring(1.88,i),ring(1.88,i+1),.033,5,caps=False)
    focus=pt(0,0,1.75)
    for i in (2,9,16):
        F.cyl('Fonte noire',ring(1.77,i),focus,.038,5,caps=False)
    F.cyl('Rail acier',pt(0,0,1.52),pt(0,0,1.96),.112,8,r2=.073)
    F.box('Acier échafaudage',s-1.42,14.01,u-.53,3.54,.19,1.65)
    for sign in (-1,1):
        z=u-.53+sign*.73
        F.cyl('Acier rouillé',(s-.37,12.41,z),(s-2.92,13.97,z),.066,6)
        F.cyl('Fonte noire',(s-3.10,14.96,z),(s-.69,14.96,z),.042,5)
        for x in (-3.10,-1.92,-.72):
            F.cyl('Rail acier',(s+x,14.09,z),(s+x,14.98,z),.033,5)
        F.cyl('Acier échafaudage',(s-2.34,14.12,z),(c[0],15.87,c[2]),.072,6)
    for x,z,y in ((.63,-.54,20.8),(.42,.64,22.95),(-.58,.43,18.9)):
        F.cyl('Acier rouillé',(s, y-1.35,u),(s+x,y-1.24,u+z),.040,6)
        F.cyl('Rail acier',(s+x,y-1.25,u+z),(s+x,y+.53,u+z),.030,5)
        F.box('Fonte noire',s+x,y-.25,u+z,.174,.67,.24)
    F.box('Caisse peinte Épars',s-.49,14.66,u-.93,.65,.82,.36)
    kit.cable_run(F,[(s-2.34,15.82,u-.62),(s-2.07,15.0,u-1.15),
                     (s-1.12,14.19,u-1.14),(s-.46,14.44,u-1.11)],r=.037)



def _mast(F, s, mu, base, top, dish=True):
    """Mât radio en treillis effilé, parabole, balise rouge, projecteurs."""
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        F.cyl('Acier rouillé', (s + a * .9, base, mu + b * .9), (s + a * .25, top, mu + b * .25), .05, 6)
    k = int((top - base) / 1.9)
    for i in range(k):
        y0, y1 = base + (top - base) * i / k, base + (top - base) * (i + 1) / k
        r0, r1 = .9 - .65 * i / k, .9 - .65 * (i + 1) / k
        for a, b, c, d_ in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
            F.cyl('Acier rouillé', (s + a * r0, y0, mu + b * r0), (s + c * r1, y1, mu + d_ * r1), .022, 4, caps=False)
    F.cyl('Acier rouillé', (s, top, mu), (s, top + 3.0, mu), .04, 5)
    F.col('mât radio', s, mu, 2.0, 2.0, top)
    F.blob('Balise rouge', s, top + 3.1, mu, .14, .14, .14, n=8, jitter=0)
    if dish:
        y = base + (top - base) * .55
        F.cyl('Acier échafaudage', (s - .6, y, mu - .4), (s - 1.6, y + .7, mu - 1.2), 1.1, 14, r2=.15)
        F.cyl('Fonte noire', (s, y - .1, mu), (s - .9, y + .4, mu - .7), .04, 5)
    for y in (base + (top - base) * .4, base + (top - base) * .7):
        F.box('Fonte noire', s + .5, y, mu, .3, 1.4, .2)
    F.light(s, top + 2.8, mu, 0xff2020, .5, 10)
    kit.floodlight(F, s, base + (top - base) * .48, mu - .9, n=2)


def _long_canopy(F, s, u0, u1, side, rng):
    """Deux marchés de secours : toiture cousue sur ossature, mobilier et usages différents."""
    n=-side
    dep=4.2 if u0<0 else 3.38
    edge=s+n*dep
    span=u1-u0
    def hem(t): return (2.79+.41*t-.21*math.sin(math.pi*t)**2
                        -.16*math.cos(3.0*math.pi*t)-.10*math.sin(11.0*math.pi*t))
    def lip(t):return edge+n*(.11+ .24*math.sin(math.pi*t)**2+.15*math.sin(8.0*math.pi*t))
    for j in range(19):
        t=j/19.;q=(j+1)/19.
        a=u0+span*t;b=u0+span*q
        mat='Chanvre atelier' if (j in (2,3,13) and u0>0 or j in (15,16) and u0<0) else 'Garance atelier'
        mid=s+n*(dep*.50)
        F.P(mat,[(s,3.92-.27*t,a),(s,3.92-.27*q,b),(mid,hem(q)+.37,b),(mid,hem(t)+.37,a)])
        F.P(mat,[(mid,hem(t)+.37,a),(mid,hem(q)+.37,b),(lip(q),hem(q),b),(lip(t),hem(t),a)])
        F.P(mat,[(lip(t),hem(t),a),(lip(q),hem(q),b),
                 (lip(q)+n*.06,hem(q)-.18-.17*q,b),(lip(t)+n*.06,hem(t)-.18-.17*t,a)])
    for k,t in enumerate((.018,.33,.68,.982)):
        u=u0+span*t
        F.box('Pierre sombre',edge,.075,u,.29,.145,.29)
        F.box('Fonte noire',edge,1.42,u,.078,2.76,.078)
        F.cyl('Acier rouillé',(s+n*.04,3.78-.9*t,u),(edge,hem(t),u),.047,6,caps=False)
        F.cyl('Acier rouillé',(edge,2.11,u),(edge-n*.78,hem(t)+.12,u),.025,5,caps=False)
        F.col('Pied de marquise AEGIS',edge,u,.28,.28,2.74)
    for k in range(3):
        u=u0+1.83+k*3.25
        x=s+n*1.70
        _stall_table(F,x,u,relief=True)
        _vieille_lanterne(F,x+n*.11,2.48,u,.69)
        t=(u-u0)/span
        ceiling=hem(t)+.37+(3.92-.27*t-hem(t)-.37)*(1-2*1.81/dep) if dep>3.62 else hem(t)+.365
        F.cyl('Câble',(x+n*.11,2.72,u),(x+n*.11,ceiling,u),.016,4,caps=False)
        for j in range(2):
            F.box('Acier rouillé',x-.39,.39+j*.28,u,.08,.037,1.37)
        for j in range(2):
            d=(j-.5)*.49
            if (k+(u0>0))%2:
                F.box('Bois caisse',x+n*.48,.875,u+d,.47,.060,.39)
                for yy in (.91,1.00):
                    F.box('Chanvre atelier',x+n*.48,yy,u+d,.39,.082,.30,rot=.126*(j*2-1))
            else:
                F.cyl('Acier échafaudage',(x+n*.51,.855,u+d),(x+n*.51,1.055,u+d),.128,8,r2=.139)
                F.box('Chanvre atelier',x+n*.51,.982,u+d-.129,.141,.064,.026)
        if k==1:
            F.box('Fonte noire',x-n*.61,1.15,u,.078,.66,1.24)
            F.box('Verre Épars froid',x-n*.562,1.17,u,.021,.44,.98)
    F.col('étal',s+n*1.7,(u0+u1)/2,1.38,u1-u0-.6,1.0)
    F.light(s+n*1.7,2.4,(u0+u1)/2,0xffa968 if u0<0 else 0xffc48a,.8,10)

def _lantern(F, s, y, u):
    F.box('Fonte noire', s, y + .03, u, .26, .06, .26)
    F.box('Ampoule chaude', s, y + .2, u, .18, .28, .18)
    F.box('Fonte noire', s, y + .38, u, .28, .06, .28)
    F.cyl('Fonte noire', (s, y + .41, u), (s, y + .52, u), .04, 6)


# ── Zone 4 · Abri des civils ──────────────────────────────────────────────────────────────────
def _ogive(a, b, y0, rise, k=10):
    """Arc brisé de a à b (le long d'un axe), naissance y0, flèche `rise` : points (x, y)."""
    pts = []
    for i in range(k + 1):
        t = i / k
        pts.append((a + (b - a) * t, y0 + rise * math.sin(math.pi * t) ** .62))
    return pts


def zone4(g):
    """Nef d'église convertie en abri : entrée par le portail du fond, sortie par le portail latéral
    droit vers le relais des insurgés, porte gauche vers la voie de service. Lits de camp, paravents
    à l'emblème, tente médicale, réserves, vitraux, voûte percée, bannière PW au chœur."""
    F = frame(g, 4)
    W, L = 10.0, 22.0
    rng = random.Random(41)
    link_street(F, 'right', W=W + .8, seed=43)
    side_street(F, 'left', W=W + .8, seed=44)
    # Grande nef en ardoise, seuil sec et flaques irrégulières dans les joints.
    _abri_floor(F,W,L)
    _church_walls(F, W, L, rng)
    _church_vault(F, W, L, rng)
    F.col('toiture', 0, 0, 2 * W + 1.8, 2 * L + 1.8, .6, y=16.6)
    # colonnes de la nef (aucune au droit des portails latéraux)
    for sd in (-1, 1):
        for u in (-16.5, -11.0, -5.5, 5.5, 11.0, 16.5):
            F.cyl('Pierre patinée nef', (sd * 6, 0, u), (sd * 6, .5, u), .75, 10)
            F.cyl('Pierre patinée nef', (sd * 6, .5, u), (sd * 6, 8.4, u), .55, 12)
            F.box('Pierre patinée nef', sd * 6, 8.65, u, 1.4, .5, 1.4)
            F.col('colonne', sd * 6, u, 1.5, 1.5, 9)
            if u in (-16.5,-11.,5.5,16.5):
                _ivy_abri(F,sd,u)
    # lits de camp (rangs perpendiculaires à la nef), allée centrale libre
    for us in ((-19.0, -6.5), (6.5, 19.0)):
        for s_ in (-4.7, -8.3):
            u = us[0]
            while u <= us[1]:
                _cot(F, s_, u, rng)
                u += 1.55
            F.col('lits de camp', s_, (us[0] + us[1]) / 2, 2.0, us[1] - us[0] + 1.0, .7)
    for u in (9.1,10.65,12.20,13.75):
        _cot(F, 7.7, u, rng)
    F.col('lits de camp',7.7,11.43,2.0,5.6,.7)
    for i,u in enumerate((-13.50,-8.0,9.0,15.0)):
        _screen(F, -3.48, u, w=2.16, h=1.86+i%2*.18)
        F.col('paravent', -3.48, u, .43, 2.26, 2.07)
    for x,u in ((-4.9,-17.05),(-8.52,-12.56),(-4.83,11.86),(-8.60,17.90),(7.7,11.4)):
        _abri_bedding_mat(F,x,u)
    # Poste médical ouvert, deux celliers et un ravitaillement derrière leurs dessertes.
    _medical_tent(F, 7.7, -13.70)
    for u in (10.4,12.8):
        _supply_shelf(F, 9.25, u, rng)
    F.col('réserves', 9.25, 11.6, .7, 5.0, 2.2)
    for u in (-6.8, 6.8):
        _water_pallet(F, 8.4, u, rng)
        F.col('palette', 8.4, u, 1.3, 1.3, 1.0)
    for i,(x,u) in enumerate(((-7.93,-20.3),(-7.64,-11.83),(-8.65,20.0),(7.7,17.25))):
        _epars_crate(F,x,.056,u,1.22,1.10,.75,.13*(i-1),wood=i%2==1)
        _vieille_lanterne(F,x+.20,.99,u-.24,.72)
        F.col('Caisse de secours de la nef',x,u,1.32,1.21,.86)
    # Refuge furnished at player scale: two occupied bays visible from the entrance,
    # leaving a 3.2 m straight passage to the main objective and a separate exit.
    for u in (-12.45,-10.54):
        _cot(F,-2.62,u,rng)
        _abri_bedding_mat(F,-2.94,u)
        F.col('Lit de la première travée',-2.62,u,1.94,.76,.66)
    _abri_reception(F,4.90,-9.6)
    _abri_front_tables(F)
    _abri_furnished_threshold(F)
    # Three individual amber and ivory pools from suspended lanterns, away from the floor axis.
    for x,u,base,tint in ((-2.37,-12.1,4.38,0xffa260),(2.09,-3.15,5.08,0xffc28c),(-1.83,6.3,5.24,0xffa970)):
        side=-1 if x<0 else 1
        kit.cable_run(F,[(6*side,8.48,u+.11),(side*4.77,7.23,u+.48),
                         (x,6.92,u),(x,base+.30,u)],r=.019)
        _vieille_lanterne(F,x,base,u,1.28)
        F.light(x,base,u,tint,2.38 if u<0 else 2.15,16.3)
    # chœur : bannière, statue dans la niche, rosace
    F.sign('Enseignes', 'banniere_pw', 0, 10.6, L - 2.6, 4.6, 9.2)
    F.cyl('Fonte noire', (-2.5, 15.2, L - 2.6), (2.5, 15.2, L - 2.6), .03, 5)
    _abri_choir(F,L)
    F.col('chœur', 0, L - .8, 3.0, 1.6, 3)
    F.sign('Vitrail atlas', 'vitrail', 0, 13.2, L - .05, 4.6, 4.6, back=False)
    # Lanternes chaudes vissées dans les piliers et éclairage blanc au poste de soins.
    for side in (-1,1):
        for j,u in enumerate((-16.5,-11.,-5.5,5.5,11.,16.5)):
            if (j+int(side>0))%3==0:
                _frayed_cloth(F,'banniere_pw',side*6.02,8.32,u-.65,1.28,3.55,phase=side*j)
            x=side*5.36
            F.cyl('Fonte noire',(side*5.79,4.,u),(x,4.,u-.27),.035,5)
            F.cyl('Fonte noire',(x,4.,u-.27),(x,3.73,u-.27),.027,5)
            _vieille_lanterne(F,x,3.49,u-.27,.87)
            if j%2==side%2:
                F.light(x,3.49,u-.27,0xff9053 if side<0 else 0xffcc92,1.22,10.8)
    F.light(0,12.2,12.75,0xc7d9f9,1.31,20.2)
    F.light(6.41,2.52,-14.75,0xffdeb0,2.03,12.0)


def _abri_furnished_threshold(F):
    # Relief supplies flank the first two bays without taking space from the aisle or the porch.
    for s,u,medical in ((-2.70,-14.53,False),(3.85,-10.61,True)):
        F.box('Acier échafaudage',s,.147,u,.85,.155,.86)
        F.box('Caisse peinte Épars',s,.427,u,.85,.45,.84,tile=.72)
        F.box('Bois caisse' if not medical else 'Rail acier',s,.675,u,.91,.075,.92,tile=.67)
        for k in (-.31,.31):
            F.box('Fonte noire',s+k,.419,u-.427,.074,.46,.046)
            F.box('Rail acier',s+k*.76,.654,u-.462,.099,.10,.043)
        for dz in (-.335,.335):
            F.box('Acier rouillé',s,.108,u+dz,.91,.105,.087)
        if medical:
            F.box('Drap refuge',s,.793,u,.75,.152,.59,tile=.57)
            F.box('Marquage usé',s,.878,u-.12,.27,.026,.29,rot=-.12)
        else:
            for j in range(3):
                F.box('Linge épais refuge',s-.037*j,.742+j*.061,u+.026*j,.54-j*.054,.063,.49-j*.047,rot=.075*j)
        F.col('Ravitaillement de la première travée',s,u,.92,.95,.89)

    # A ruffled privacy canopy is tied to the first left arcade, clear of the aisle.
    for i in range(7):
        a,b=-17.0+i*.93,-17.0+(i+1)*.93
        ya,yb=3.31-.23*math.sin(math.pi*i/7),3.31-.23*math.sin(math.pi*(i+1)/7)
        xa,xb=-8.05+.13*math.sin(i*1.07),-8.05+.13*math.sin((i+1)*1.07)
        F.P('Garance atelier',[(-6.19,3.98,a),(-6.19,3.98,b),(xb,yb,b),(xa,ya,a)])
        F.P('Garance atelier',[(xa,ya,a),(xb,yb,b),(xb-.02,yb-.21,b),(xa-.02,ya-.25,a)])
    F.box('Acier échafaudage',-6.19,3.99,-13.75,.081,.070,6.52)
    for u in (-16.45,-11.03):
        F.cyl('Câble',(-5.96,4.21,u),(-8.05,3.27,u),.025,5,caps=False)

    # Real ashlar returns beside both exterior openings, not across the exit.
    for s,u in ((-10.43,-4.95),(10.43,5.48)):
        for y in (.16,.35,1.08,1.80,2.52,3.24,3.91):
            F.box('Pierre humide nef' if y<.4 else 'Pierre claire nef',s,y,u,
                  .46,.27 if y<.4 else .18,.73 if y<.4 else .47)


def _abri_front_tables(F):
    # At the two edges of the route: family belongings and an intake cart in tricolour materials.
    for s,u,side in ((-2.73,-16.22,-1),(4.51,-13.93,1)):
        F.box('Acier échafaudage',s,.49,u,1.04,.092,1.27)
        F.box('Bois caisse',s,.91,u,1.07,.090,1.36,tile=.63)
        for x in (-.44,.44):
            for z in (-.52,.52):
                F.box('Fonte noire',s+x,.51,u+z,.074,.79,.074)
                F.cyl('Rail acier',(s+x-.043,.107,u+z),(s+x+.043,.107,u+z),.073,6)
        for z in (-.57,.57):
            F.cyl('Acier rouillé',(s-.52,1.173,u+z),(s+.52,1.173,u+z),.028,6)
        if side<0:
            for j in range(3):
                F.box('Linge épais refuge',s-.21,1.00+j*.08,u-.27+j*.034,.45-j*.04,.078,.54)
            F.box('Garance atelier',s+.46,1.033,u+.21,.13,.245,.44)
            for x in (-.37,.35):
                F.cyl('Bouteille atelier',(s+x,.542,u+.31),(s+x,.663,u+.31),.075,7,r2=.061)
        else:
            F.box('Caisse peinte Épars',s,1.094,u-.18,.78,.28,.67,tile=.61)
            F.box('Rail acier',s,1.243,u-.18,.81,.048,.70)
            F.box('Marquage usé',s-.398,1.109,u-.19,.021,.077,.28)
            for j in (0,1,2):
                F.cyl('Drap refuge',(s+.16+j*.08,.547,u+.29),(s+.16+j*.08,.72,u+.29),.032,5)
        F.col('Chariot de la nef',s,u,1.13,1.41,1.26)
    # Warm textiles below the cart are floor-mounted and kept out of the worn central stone.
    _abri_bedding_mat(F,-3.55,-15.58)


def _ivy_abri(F,side,u):
    # Overlay cut foliage on the stone columns, hugging the curved silhouettes.
    for i,(z,w,h) in enumerate(((u-.26,.83,5.6),(u+.12,1.10,7.23),(u+.31,.58,4.4))):
        x=side*(5.32+i*.08)
        a,b=i%2*.5,i//2*.5
        F.g.quad_uv('Lierre des ateliers',[F.W(x,1.25,z-w*.5),F.W(x+side*.13,1.33,z+w*.50),
                 F.W(x+side*.33,1.23+h,z+w*.43),F.W(x+side*.22,1.23+h,z-w*.44)],
                 (a+.008,b+.009,a+.492,b+.492))


def _abri_reception(F,s,u):
    F.box('Bois caisse',s,.94,u,1.14,.095,2.38,tile=.75)
    for dx in (-.45,.45):
        for dz in (-1.05,1.05):
            F.box('Acier échafaudage',s+dx,.51,u+dz,.088,.925,.087)
    F.box('Rail acier',s,.24,u,.85,.047,2.16)
    F.box('Chanvre atelier',s,.998,u+.23,.92,.026,1.36)
    for j in range(3):
        F.box('Caisse peinte Épars',s+.11,1.10+j*.03,u-.70+j*.11,.43,.12,.20,rot=(j-1)*.06)
    F.box('Marquage usé',s-.40,1.047,u+.19,.284,.037,.39,rot=.08)
    _vieille_lanterne(F,s+.23,1.36,u+.81,.80)
    F.col('Accueil des civils',s,u,1.15,2.40,1.04)


def _abri_choir(F,L):
    """Niche réelle en pierre, dais à emmarchement et statue drapée dans le lointain."""
    U=L-.53
    for j in range(4):
        F.box('Pierre humide nef' if j==0 else 'Pierre patinée nef',0,.112+j*.167,U-j*.046,
              3.75-j*.39,.186+j*.071,1.00-j*.13)
    for side in (-1,1):
        for d in (1.13,1.61):
            F.box('Pierre humide nef',side*d,2.62,U+.26,.36,5.25,.25)
        F.cyl('Pierre humide nef',(side*1.14,1.03,U-.19),(side*1.14,4.24,U-.19),.19,7)
        F.box('Pierre claire nef',side*1.14,4.20,U-.19,.49,.30,.47)
    arch=_ogive(-1.19,1.19,4.28,1.24,10)
    for (a,y0),(b,y1) in zip(arch,arch[1:]):
        F.P('Pierre humide nef',[(0,1.05,U+.19),(a,y0,U+.19),(b,y1,U+.19)])
        F.cyl('Pierre claire nef',(a,y0,U-.18),(b,y1,U-.18),.112,6)
    F.box('Pierre patinée nef',0,.78,U-.18,1.40,.75,.93)
    # Continuous sculpted folds; narrower shoulders framed by the pale carved niche.
    X=-.045
    for k in range(18):
        t=math.tau*k/18;b=math.tau*(k+1)/18
        def p(a,y,wx,wz):return (X+math.cos(a)*wx*(.90+.13*math.cos(5*a)),y,U-.24+math.sin(a)*wz)
        F.P('Marbre' if k%4 else 'Pierre patinée nef',[p(t,1.17,.44,.28),p(b,1.17,.44,.28),p(b,2.29,.29,.21),p(t,2.29,.29,.21)])
        F.P('Marbre',[p(t,2.29,.29,.21),p(b,2.29,.29,.21),p(b,2.82,.33,.198),p(t,2.82,.33,.198)])
    F.blob('Marbre',X,3.015,U-.25,.185,.233,.185,n=10,jitter=.021)
    for side in (-1,1):
        F.cyl('Marbre',(X+side*.27,2.76,U-.29),(X+side*.32,2.38,U-.36),.098,8,r2=.074)
        F.cyl('Marbre',(X+side*.32,2.38,U-.36),(X+side*.14,2.21,U-.46),.078,7,r2=.064)


def _abri_floor(F,W,L):
    # A two-material running bond, with dark mortar visible between individual flagstones.
    F.P('Ardoise nef sombre',[(-W,.037,-L),(W,.037,-L),(W,.037,L),(-W,.037,L)])
    rng=random.Random(741)
    for row in range(32):
        u=-L+row*(2*L/32)
        stp=2*W/11
        for j in range(12):
            a=max(-W,-W+(j-.5*(row%2))*stp+.015)
            b=min(W,-W+(j+1-.5*(row%2))*stp-.014)
            if b-a<.08:continue
            y=.053+rng.uniform(-.002,.002)
            F.P('Ardoise nef' if rng.random()<.77 else 'Ardoise nef sombre',[(a,y,u+.014),
                (b,y,u+.018),(b,y,u+1.356),(a,y,u+1.354)])
    # Long ribbons in the low side of the flagstone courses, then a smaller number of pools.
    for x,u,w,d in ((-1.04,-17.1,.38,3.25),(1.92,-16.5,.51,3.8),
                   (-3.72,-12.1,.40,3.6),(.29,-8.6,.64,2.1),(2.62,-6.8,.72,3.6),
                   (-2.44,-4.35,.49,3.9),(.40,-1.62,.65,2.1),(3.36,.71,.44,3.25),
                   (-3.82,3.7,.64,3.7),(1.08,4.82,.81,4.15),(-1.3,11.44,.68,3.87),
                   (.70,15.46,1.2,3.84),(2.82,14.55,.47,3.81),(-3.59,14.0,.38,3.0),
                   (-2.84,-18.48,.46,1.32),(4.1,-13.21,.56,1.48)):
        ridge=[(x+rng.uniform(-w,w)*.56,.065,u-d+k*2*d/16) for k in range(17)]
        for j,(p,q) in enumerate(zip(ridge,ridge[1:])):
            taper=math.sin(math.pi*j/16)**.52
            if j in (5,10) and rng.random()<.62:continue
            pos=w*(.11+.78*taper)*rng.uniform(.61,.96)
            neg=w*(.11+.77*taper)*rng.uniform(.55,.89)
            F.P('Filigrane de pluie',[(p[0]-neg,p[1],p[2]),(q[0]-neg,q[1],q[2]-.01),
                (q[0]+pos,q[1],q[2]-.012),(p[0]+pos,p[1],p[2])])
    # Broken arrows are inlaid in the passage rather than hovering above it.
    for u in (-14.6,-11.3,-4.7,5.8,9.75):
        F.P('Marquage usé',[(-.85,.057,u-.15),(0,.057,u+.42),(.84,.057,u-.16),
                            (.56,.057,u-.23),(0,.057,u+.18),(-.49,.057,u-.24)])


def _abri_bedding_mat(F,x,u):
    for j in range(3):
        F.P('Garance atelier',[(x-1.10,.059,u-.75+j*.49),(x+1.22,.060,u-.75+j*.49),
                               (x+1.20,.060,u-.27+j*.49),(x-1.09,.059,u-.27+j*.49)])

def _blob_pts(s, u, rs, ru, rng, k=9):
    return [(s + math.cos(i / k * math.tau) * rs * rng.uniform(.7, 1.1), u + math.sin(i / k * math.tau) * ru * rng.uniform(.7, 1.1))
            for i in range(k)][:4]


def _church_walls(F, W, L, rng):
    T = .9
    h = 17.0
    def wall_u(s, a, b, y0=0.0, y1=h):
        F.box('Pierre patinée nef', s, (y0 + y1) / 2, (a + b) / 2, T, y1 - y0, b - a)
    def wall_s(u, a, b, y0=0.0, y1=h):
        F.box('Pierre patinée nef', (a + b) / 2, (y0 + y1) / 2, u, b - a, y1 - y0, T)
    # Stone jambs, genuine recesses, glass and lead tracery; door and wall collisions remain.
    for side in (-1,1):
        sx=side*(W+T/2);half=5.0 if side>0 else EXPLO;ht=6.5 if side>0 else 5.5
        for e,items in ((-1,(-19.0,-13.7,-8.2)),(1,(8.2,13.7,19.0))):
            a,b=(-L,-half) if e<0 else (half,L)
            tail=a
            for j,u in enumerate(items):
                left,right=u-1.15,u+1.15
                wall_u(sx,tail,left)
                wall_u(sx,left,right,0,2.55)
                wall_u(sx,left,right,7.74,h)
                _abri_window(F,sx,W,side,u,j+int(e>0)*3)
                tail=right
            wall_u(sx,tail,b)
            F.col('mur',sx,(a+b)*.5,T,b-a,h)
        wall_u(sx,-half,half,ht,h)
    # fond (entrée) : portail s ∈ [-4.5, 4.5] ; chevet plein
    wall_s(-L - T / 2, -W - T, -EXPLO); wall_s(-L - T / 2, EXPLO, W + T); wall_s(-L - T / 2, -EXPLO, EXPLO, 7.0, h)
    F.col('mur', (-W - T - EXPLO) / 2, -L - T / 2, W + T - EXPLO, T, h); F.col('mur', (W + T + EXPLO) / 2, -L - T / 2, W + T - EXPLO, T, h)
    wall_s(L + T / 2, -W - T, W + T)
    F.col('mur', 0, L + T / 2, 2 * W + 2 * T, T, h)
    # Real ashlar voussoirs and folded timber leaves aligned with the portal jambs.
    for side in (-1,1):
        half=5.0 if side>0 else EXPLO;top=6.5 if side>0 else 5.5
        a1=_ogive(-half,half,top-1.6,1.6,16)
        a2=_ogive(-half-.29,half+.29,top-1.49,1.89,16)
        for k,((a,y0),(b,y1)) in enumerate(zip(a1,a1[1:])):
            (c,y2),(d,y3)=a2[k:k+2]
            for x in (side*(W-.22),side*(W+.97)):
                F.P('Pierre humide nef' if k%4==0 else 'Pierre claire nef',[(x,y0,a),(x,y1,b),(x,y3,d),(x,y2,c)])
            F.P('Pierre patinée nef',[(side*(W-.22),y0,a),(side*(W-.22),y1,b),
                                        (side*(W+.97),y1,b),(side*(W+.97),y0,a)])
        for end in (-1,1):
            z=end*(half+.13)
            for x in (side*(W-.18),side*(W+.94)):
                F.box('Pierre claire nef',x,(top-1.6)*.5,z,.28,top-1.6,.33)
                F.box('Pierre humide nef',x,.26,z,.43,.48,.41)
            # Folded open, flush with the solid span. Never swings across the passage.
            x=side*(W-.19)
            F.box('Bois caisse',x,1.85,end*(half+.85),.16,3.54,1.29,tile=.73)
            for y in (.70,1.73,2.77):
                F.box('Fonte noire',x-side*.099,y,end*(half+.85),.055,.084,1.28)
            for j in range(4):
                F.box('Rail acier',x-side*.103,1.87,end*(half+.41+j*.228),.047,3.19,.018)
        F.box('Pierre humide nef',side*(W+.03),.037,0,1.45,.065,2*half-.04)
    outline=_ogive(-EXPLO,EXPLO,5.4,1.6,14)
    for (a,y0),(b,y1) in zip(outline,outline[1:]):
        F.P('Pierre claire nef',[(a,y0,-L+.04),(b,y1,-L+.04),(b,y1+.21,-L+.04),(a,y0+.21,-L+.04)])
        F.P('Pierre humide nef',[(a,y0,-L+.04),(b,y1,-L+.04),(b,y1,-L-.84),(a,y0,-L-.84)])
    for side in (-1,1):
        F.box('Pierre claire nef',side*(EXPLO+.17),2.68,-L+.04,.35,5.35,.35)
    F.box('Pierre humide nef',0,.038,-L,.0+2*EXPLO,.07,.87)

def _abri_window(F,sx,W,side,u,index):
    # The upper row forms the lancet, with stone spandrels occupying the actual opening.
    wall='Pierre patinée nef'
    inside=side*(W-.15)
    for off in (-1.20,1.20):
        F.box('Pierre claire nef',inside,4.62,u+off,.27,4.24,.25)
        F.box('Pierre patinée nef',inside-side*.08,6.39,u+off,.22,.21,.23)
    F.box('Pierre humide nef',inside,2.47,u,.34,.15,2.57)
    F.box('Pierre humide nef',inside,2.57,u,.64,.20,2.55)
    F.box('Pierre claire nef',inside,2.70,u,.33,.13,2.26)
    crown=_ogive(u-1.15,u+1.15,6.42,1.32,10)
    for (a,y0),(b,y1) in zip(crown,crown[1:]):
        F.P(wall,[(sx,y0,a),(sx,y1,b),(sx,7.74,b),(sx,7.74,a)])
        for k in (inside,side*(W+.83)):
            F.cyl('Pierre claire nef',(k,y0,a),(k,y1,b),.074,5,caps=False)
    def vitre(coords):
        def uv(v):
            x=(v[2]-(u-1.10))/2.20
            if index%2:x=1.-x
            return (x,(v[1]-2.68)/5.04)
        F.g.poly('Verrière travaillée refuge',[F.W(*v) for v in coords],[uv(v) for v in coords])
    vitre([(sx,2.69,u-1.10),(sx,2.69,u+1.10),(sx,6.42,u+1.10),(sx,6.42,u-1.10)])
    for ((a,y0),(b,y1)) in zip(crown,crown[1:]):
        a=max(a,u-1.10);b=min(b,u+1.10)
        vitre([(sx,6.42,a),(sx,6.42,b),(sx,y1,b),(sx,y0,a)])
    for off in (-.72,0.,.72):
        F.box('Pierre humide nef',sx-side*.057,4.58,u+off,.114,3.83,.078)
        F.cyl('Pierre humide nef',(sx-side*.057,6.43,u+off),(sx-side*.067,7.34,u+off*.60),.046,6,caps=False)
    for y in (3.40,4.91,6.33):
        F.box('Fonte noire',sx-side*.023,y,u,.083,.047,2.20)


def _church_vault(F, W, L, rng):
    """Voûte de la nef (arcs doubleaux et voûtains), bas-côtés plus bas, trou dans la voûte côté chœur."""
    us = [-L, -16.5, -11.0, -5.5, 0.0, 5.5, 11.0, 16.5, L]
    arcs = {u: _ogive(-6, 6, 8.9, 7.6, 12) for u in us}
    for u in us[1:-1]:
        for (a, y0), (b, y1) in zip(arcs[u], arcs[u][1:]):
            F.cyl('Pierre claire nef', (a, y0, u), (b, y1, u), .26, 6)
    for bay in (-16.5,-11.,-5.5,0.,5.5,16.5):
        for dir in (-1,1):
            points=[]
            for i in range(9):
                t=i/8
                side=6*(1.-t)*dir
                y=8.78+7.58*t**.68
                points.append((side,y,bay+2.74*t))
            for a,b in zip(points,points[1:]):
                F.cyl('Pierre claire nef',a,b,.108,5,caps=False)
        F.blob('Pierre humide nef',0,16.34,bay+2.74,.22,.14,.21,n=6,jitter=0)
    for u0, u1 in zip(us, us[1:]):
        hole = u0 >= 11.0 and u1 <= 16.5
        for i, ((a, y0), (b, y1)) in enumerate(zip(arcs[u0], arcs[u0][1:])):
            if hole and 3 <= i <= 8:
                # Quarried fragments cling to the two sides of the break, with no low obstacle.
                for U,V in ((u0,u1),(u1,u0)):
                    rem=(.38,.67,.23,.42,.71,.31)[i-3]
                    F.P('Pierre humide nef',[(a,y0,U),(b,y1,U),(b,y1,U+(V-U)*rem*.58),
                                      (a,y0,U+(V-U)*rem*.36)])
                continue
            F.P('Pierre patinée nef', [(a, y0, u0), (b, y1, u0), (b, y1, u1), (a, y0, u1)])
        # arcades longitudinales et écoinçons sur les deux files de colonnes
        for sd in (-1, 1):
            pts = _ogive(u0, u1, 6.4, 2.3, 8)
            for (a, y0), (b, y1) in zip(pts, pts[1:]):
                F.cyl('Pierre claire nef', (sd * 6, y0, a), (sd * 6, y1, b), .24, 6)
                F.P('Pierre patinée nef', [(sd * 6, y0, a), (sd * 6, y1, b), (sd * 6, 8.9, b), (sd * 6, 8.9, a)])
            # bas-côté : plafond en demi-berceau jusqu'au mur
            F.P('Pierre patinée nef', [(sd * 6, 8.9, u0), (sd * 6, 8.9, u1), (sd * W, 7.2, u1), (sd * W, 7.2, u0)])
    # Dust catching natural light under the actual broken vaulted bay.
    for side in (-1,1):
        for j in (0,1):
            t=.66 if j else 1.0
            x0=1.04+side*.37
            x1=-1.24+side*1.04
            points=[(x1-t*.58,4.52,10.48-j*.50),(x1+t*.58,4.52,11.50+j*.27),
                    (x0+t*.22,15.28,13.55+j*.32),(x0-t*.22,15.28,13.20-j*.29)]
            F.g.quad_uv('Jour poussiéreux refuge',[F.W(*v) for v in points],(0,0,1,1))
    # gravats sous le trou et lumière zénithale
    kit.rubble(F, 2.2, 14.6, r=1.4, n=12, seed=47)
    for s in (-1.3,1.25):
        F.cyl('Acier rouillé',(s,15.2,11.1),(s+.10,15.05,16.33),.063,6)
    F.cyl('Acier rouillé',(-2.51,14.58,13.36),(2.57,14.61,13.28),.042,5)


def _cot(F, s, u, rng):
    """Folding cot with crossed frames, a quilt, mattress, straps and a padded pillow."""
    l,w,y=1.89,.74,.50
    for side in (-1,1):
        z=u+side*w*.47
        F.cyl('Fonte noire',(s-l*.49,y-.06,z),(s+l*.49,y-.06,z),.032,5)
        for t in (-1,1):
            F.cyl('Acier échafaudage',(s+t*l*.38,.070,z),(s-t*l*.40,y-.062,z),.025,5,caps=False)
        F.box('Pierre humide nef',s+l*.36,.069,z,.15,.036,.13)
    for q in (-.90,.90):
        F.cyl('Fonte noire',(s+q,y-.06,u-w*.49),(s+q,y-.06,u+w*.49),.029,5)
    F.box('Linge épais refuge',s,y-.018,u,l-.10,.108,w,tile=.60)
    ps=s+(.64 if s<0 else -.64)
    F.blob('Linge épais refuge',ps,y+.113,u,.235,.092,.29,n=8,jitter=.032)
    a0=s+(-.85 if s<0 else -.43);span=rng.uniform(1.13,1.31)
    for j in range(6):
        a,b=a0+span*j/6,a0+span*(j+1)/6
        m='Linge épais refuge' if j not in (2,3) else 'Garance atelier'
        h0=y+.086+rng.uniform(-.017,.020);h1=y+.086+rng.uniform(-.019,.02)
        z=u-w*.51-.018
        F.P(m,[(a,h0,z),(b,h1,z),(b,h1,u+w*.47),(a,h0,u+w*.47)])
        F.P(m,[(a,h0,z),(b,h1,z),(b,.28+rng.uniform(-.04,.05),z-.045),(a,.29,z-.040)])

def _screen(F, s, u, w=2.0, h=1.9):
    for b in (-w / 2, w / 2):
        F.cyl('Acier échafaudage', (s, 0, u + b), (s, h, u + b), .025, 5)
        F.box('Fonte noire', s, .02, u + b, .4, .04, .06)
    F.cyl('Acier échafaudage', (s, h, u - w / 2), (s, h, u + w / 2), .02, 5)
    for i in range(8):
        a=u-w/2+.065+(w-.13)*i/8;b=u-w/2+.065+(w-.13)*(i+1)/8
        x=s+.062*math.sin(i*1.52);n=s+.062*math.sin((i+1)*1.52)
        F.P('Linge épais refuge',[(x,.50,a),(n,.50,b),(n,h-.04,b),(x,h-.04,a)])
        F.P('Garance atelier',[(x,.24,a),(n,.24,b),(n,.51,b),(x,.51,a)])
    for side in (-1,1):
        F.sign('Pochoir rose','pochoir',s+side*.074,1.13,u,1.30,.65,rot=side*math.pi/2,back=False)

def _medical_tent(F,s,u,w=5.,d=3.4,h=2.6):
    """Poste de soins intérieur, ouvert sur l’allée et bâti sur un véritable cadre."""
    hs,hu=d/2,w/2
    for k in (-hs,hs):
        for b in (-hu,hu):
            F.box('Pierre humide nef',s+k,.078,u+b,.23,.151,.22)
            F.box('Bois caisse',s+k,h*.50,u+b,.096,h,.104)
            F.cyl('Rail acier',(s+k,2.06,u+b),(s+k*.52,2.66,u+b),.029,6)
        F.box('Bois caisse',s+k,h,u,.084,.144,w+.10)
    for k in (-1,1):
        for i in range(14):
            a=u-hu+i*w/14;b=a+w/14
            f=lambda j:h+.59-.15*math.sin(j*.72)
            F.P('Chanvre atelier' if k<0 else 'Garance atelier',[(s+k*hs,h,a),(s+k*hs,h,b),
                (s,f(i+1),b),(s,f(i),a)])
    for b in (-hu,hu):
        F.box('Bois caisse',s, h*.46,u+b,2*hs,2.38,.14,tile=.7)
        for k in (-hs,-hs*.31,hs*.35,hs):
            F.box('Acier échafaudage',s+k,1.25,u+b+math.copysign(.078,b),.059,2.31,.044)
    F.box('Bois caisse',s+hs,1.21,u,.12,2.40,w)
    # Two drawn curtain wings frame the clear treatment entrance.
    for i in range(12):
        if i not in (0,1,2,3,10,11):continue
        a=u-hu+w*i/12;b=a+w/12
        x=s-hs-.03*math.sin(i);n=s-hs-.03*math.sin(i+1)
        F.P('Linge épais refuge',[(x,.22,a),(n,.24,b),(n,h-.04,b),(x,h-.04,a)])
    # Tie-back anchors, and lens hood, glance warm instead of reflecting like chrome.
    for z in (u-hu+.28,u+hu-.22):
        F.box('Garance atelier',s-hs-.042,1.03,z,.06,.105,.32)
        F.cyl('Rail acier',(s-hs,1.06,z),(s-hs+.16,1.10,z+.17),.019,5,caps=False)
    # Work surface, wheeled stretcher, trays, oxygen and cabinet with accessible face.
    _cot(F,s-.10,u+.50,random.Random(7404))
    _supply_shelf(F,s+hs-.38,u+.80,random.Random(7405),w=1.77,h=1.87)
    for j,z in enumerate((u-1.34,u-.97)):
        x=s+hs-.52 + j*.06
        F.cyl('Acier échafaudage',(x,.057,z),(x,.713,z),.151,10,r2=.142)
        F.cyl('Bouteille atelier',(x,.714,z),(x,.836,z),.143,9,r2=.083)
        F.cyl('Rail acier',(x,.836,z),(x,.909,z),.059,7)
        F.box('Chanvre atelier',x-.152,.552,z,.021,.15,.193)
    F.box('Fonte noire',s-hs+.49,h-.088,u-1.05,1.12,.08,.23)
    F.box('Fresnel ivoire AEGIS',s-hs+.49,h-.138,u-1.05,.93,.025,.113)
    F.col('poste médical',s,u,d,w,h)

def _supply_shelf(F,s,u,rng,w=2.2,h=2.2):
    """Bolted stretcher stock shelving with rolls, bandage packets, boxes, and bottles."""
    for b in (-w/2,w/2):
        F.box('Fonte noire',s,h*.50,u+b,.47,h,.052)
        F.box('Rail acier',s,.077,u+b,.52,.06,.12)
    n=4 if w<2 else 5
    for k in range(4):
        y=.16+k*(h-.29)/3.5
        F.box('Bois caisse',s,y,u,.56,.047,w,tile=.83)
        for j in range(n):
            if rng.random()<.17:continue
            u0=u+(j-(n-1)*.5)*w/n
            kind=(j+k*2+int(abs(u)*3))%4
            if kind==0:
                for q in (-.080,.08):
                    F.cyl('Drap refuge',(s-.14,y+.101,u0+q),(s+.17,y+.101,u0+q),.068,7)
                    F.cyl('Chanvre atelier',(s-.132,y+.101,u0+q),(s-.109,y+.101,u0+q),.071,7,caps=False)
            elif kind==1:
                F.box('Caisse peinte Épars',s,y+.131,u0,.42,.212,.31,tile=.72)
                F.box('Rail acier',s-.014,y+.243,u0,.435,.047,.321)
                F.box('Marquage usé',s-.213,y+.159,u0,.015,.077,.139)
            elif kind==2:
                for z in (u0-.099,u0+.087):
                    F.cyl('Verre Épars froid',(s-.047,y+.047,z),(s-.047,y+.200,z),.061,7,r2=.043)
                    F.cyl('Fonte noire',(s-.047,y+.200,z),(s-.047,y+.233,z),.034,7)
            else:
                F.box('Drap refuge',s-.034,y+.075,u0,.38,.089,.294,tile=.48)
                F.box('Chanvre atelier',s-.034,y+.162,u0+.045,.33,.079,.19,rot=.09)
                F.box('Garance atelier',s-.203,y+.150,u0+.018,.035,.086,.05)

def _water_pallet(F,s,u,rng):
    F.box('Bois caisse',s,.08,u,1.20,.16,1.20,tile=.72)
    for i in range(3):
        for j in range(3):
            x=s-.34+i*.34;z=u-.34+j*.34
            F.box('Drap refuge',x,.339,z,.285,.35,.28)
            F.cyl('Drap refuge',(x,.487,z),(x,.568,z),.128,8,r2=.091)
            F.cyl('Verre Épars froid',(x+.031,.566,z),(x+.031,.605,z),.048,8)
    for h in (.18,.44):
        F.box('Acier échafaudage',s,h,u+.552,1.15,.049,.043)
        F.box('Acier échafaudage',s,h,u-.552,1.15,.049,.043)
    for x in (-.56,.56):
        for z in (-.56,.56):
            F.box('Acier échafaudage',s+x,.31,u+z,.04,.48,.04)


# ── Zone 5 · Relais des insurgés ──────────────────────────────────────────────────────────────
def zone5(g):
    """Atelier de brique converti en relais radio : entrée au fond, sortie à gauche vers la gare de fret,
    côté droit ouvert sur une cour à antennes (voie de maintenance). Mur de commandement à gauche :
    emblème peint, plan de Paris, écrans, baies de serveurs, bureaux."""
    F = frame(g, 5)
    WL, WR, L = 12.0, 8.0, 22.0
    rng = random.Random(51)
    link_street(F, 'left', W=WL + .8, seed=53)
    side_street(F, 'right', W=H, seed=54)
    # Wet working aisle, raised cable supports and distinct dry floor around the operator's bench.
    _relay_floor(F,WL,WR,L)
    _relay_hall(F, WL, WR, L, rng)
    _relay_open_bays(F,WR)
    _relay_receiver_store(F)
    s0=-WL+.06
    _relay_command_wall(F,s0)
    for u in (-20.8,-19.8,9.0,10.0,11.0,17.5,18.5):
        _server_rack(F,s0+.5,u,rng)
    for a,b in ((-20.3,2.2),(10.0,3.2),(18.0,2.2)):
        F.col('baies',s0+.5,a,1.0,b,2.2)
    _relay_bench(F,-8.60,-15.0,5.4)
    _relay_bench(F,-6.25,-11.36,3.7,transverse=True)
    F.col('bureaux',-8.6,-15.0,1.16,5.6,1.0)
    F.col('bureaux',-6.25,-11.36,3.89,1.09,1.0)
    _chair(F,-7.2,-16.3)
    _chair(F,-7.0,-13.7)
    for s,u,v in ((-5.22,-16.35,0),(3.50,-16.82,1),(3.67,-12.15,2),(-9.4,9.8,3),(5.8,15.0,4)):
        _relay_power_case(F,s,u,v)
    # Secondary receiving bench and battery cage to fill the open side of the hangar.
    _relay_technical_cart(F,2.38,-5.7)
    _relay_technical_cart(F,4.91,8.52,relay=True)
    _relay_control_cabinet(F,-4.10,2.10,False)
    _relay_control_cabinet(F,5.80,-1.60,True)
    _relay_conduits(F)
    # Different physical circuits illuminate the desk, signal wall, and dry side of the control aisle.
    F.light(-9.55,3.05,-14.72,0xffcb89,2.15,13.4)
    F.light(-10.31,3.32,-10.65,0xee5389,1.07,9.8)
    F.light(-4.84,4.62,-10.22,0xffac69,2.05,15.8)
    F.light(4.62,5.15,-7.91,0xfed5a3,1.52,13.5)
    # cour à antennes
    _mast(F,15.5,-9.0,0.,18.,dish=False)
    _relay_dish(F,15.5,-9.0)
    _relay_depth(F)
    _mast(F, 17.5, 11.0, 0.0, 14.0, dish=False)
    for u in (-16.0, 4.0, 17.0):
        kit.crate_stack(F, 19.0, u, rot=math.pi / 2, n=2, seed=int(u) + 60)
    kit.scaffold_tower(F, 13.0, 18.0, w=2.2, h=4.0, levels=2, canopy=True)
    # bannières suspendues sous la charpente et à l'ouverture
    for u in (2.5, 13.0):
        F.sign('Enseignes', 'banniere_pw', WR - .6, 5.6, u, 1.6, 3.4, rot=-math.pi / 2)
    F.sign('Enseignes', 'banniere_pw', -WL + .3, 6.2, -14.5, 1.8, 3.6, rot=math.pi / 2, back=False)
    F.light(-6.0, 6.5, -10.0, 0xffb070, .9, 16)
    F.light(15.5, 10.0, -9.9, 0xfff0d8, .9, 18)


def _relay_open_bays(F,w):
    # Reuse the column grid; open bays remain walkable below the bolted steel lintels.
    for u in (-16.5,-11.,-5.5,5.5,11.,16.5):
        F.box('Acier porteur Vesper',w,.09,u,.71,.18,.72)
        F.box('Brique du relais',w,.37,u,.59,.56,.58)
        for d in (-.135,.135):
            F.box('Acier porteur Vesper',w+d,4.62,u,.066,8.48,.46)
        for y in (1.13,8.14):
            F.box('Acier échafaudage',w-.202,y,u,.054,.25,.49)
        for end in (-1,1):
            t=u+end*.88
            F.cyl('Acier porteur Vesper',(w,7.24,u),(w,8.19,t),.074,5)
            F.P('Acier porteur Vesper',[(w-.217,7.90,u),(w-.217,8.22,u),(w-.217,8.22,t)])
    for a,b in ((-16.5,-11.),(-11.,-5.5),(5.5,11.),(11.,16.5)):
        u=(a+b)/2
        F.box('Acier porteur Vesper',w,8.18,u,.33,.15,b-a-.13)
        F.box('Acier porteur Vesper',w,8.52,u,.47,.19,b-a-.11)
        F.box('Zinc patiné AEGIS',w-.014,8.35,u,.24,.25,b-a-.18)
        for k in range(3):
            t=a+1.05+k*1.67
            F.box('Rail acier',w-.177,8.34,t,.08,.23,.17)
    # Salvaged braided feeds: start at a junction, sag below their own support, terminate on the next column.
    for a,b in ((-16.5,-11.),(-11.,-5.5),(5.5,11.)):
        F.box('Fonte noire',w-.34,6.42,a,.35,.55,.44)
        F.box('Métal cuivre relais',w-.525,6.48,a,.04,.32,.30)
        for j in range(3):
            k=.07*j
            kit.cable_run(F,[(w-.49-k,6.40-k,a+.16),(w-.42-k,5.91-k,a+.61),
                (w-.39-k,5.56-k,a+1.47),(w-.38-k,5.47-k,a+2.7),
                (w-.38-k,5.81-k,b-.77),(w-.36-k,6.44-k,b-.23),(w-.31-k,6.45-k,b)],
                r=.024 if j!=1 else .018)
        F.box('Acier rouillé',w-.37,6.73,b,.44,.17,.22)
    # Fabric uses the existing faction texture; damage is cut into the silhouette, not painted.
    x=w-.36;u=-12.3;top=8.02
    F.cyl('Rail acier',(x,top+.035,u-1.11),(x,top+.035,u+1.11),.038,6)
    hems=(3.79,3.54,4.22,3.67,4.35,3.97,4.41,4.08,4.64)
    def pt(i,y):
        return (x + .072*math.sin(i*1.72+(top-y)*1.12),y,u-1+i*.25)
    a,b,c,d=kit.atlas_uv('banniere_pw')
    def uv(i,y):
        return (a+(c-a)*i/8,b+(d-b)*(y-3.48)/4.54)
    for i in range(8):
        if i%2==0:
            F.cyl('Rail acier',(x,top+.04,u-1+i*.25),(x-.03,top-.12,u-1+i*.25),.020,5)
        for lo,hi in ((top,6.47),(6.47,5.14),(5.14,None)):
            L,R=(hi,hi) if hi else (hems[i],hems[i+1])
            F.g.poly('Enseignes',[F.W(*pt(k,y)) for k,y in ((i,L),(i+1,R),(i+1,lo),(i,lo))],
                     [uv(k,y) for k,y in ((i,L),(i+1,R),(i+1,lo),(i,lo))])



def _relay_receiver_store(F):
    # Receiver cases near the open bay; the avenue is kept free between the gear and the desk.
    for idx,(s,u,w,d,h,turn) in enumerate(((5.82,-17.1,1.56,1.28,.93,.12),
            (6.14,-14.92,1.48,1.44,.89,-.06),(6.32,-8.6,1.20,1.04,.81,.04))):
        _epars_crate(F,s,.066,u,w,d,h,turn,wood=False)
        if idx<2:
            _epars_crate(F,s+.02,h+.043,u+.025,w*.83,d*.81,h*.65,turn+.03,wood=idx==1)
        F.col('Rangement radio',s,u,w+.17,d+.19,h*(1.65 if idx<2 else 1))
        # Frame and padded grip of a transport case, plus floor trolley on the second unit.
        F.cyl('Acier échafaudage',(s-.82,.58,u-.36),(s-.82,.58,u+.36),.026,6)
        for q in (-.36,.36):
            F.cyl('Rail acier',(s-.82,.58,u+q),(s-.66,.58,u+q),.022,5)
        if idx==1:
            for a in (-.58,.58):
                for b in (-.49,.49):
                    F.cyl('Fonte noire',(s+a-.04,.133,u+b),(s+a+.04,.133,u+b),.099,8)
    # Exterior receiver platform carried by plinths, with low radio bay and a normally open walk-in aisle.
    s,u=11.34,-10.0
    F.box('Béton Épars',s,.128,u,2.52,.184,3.34)
    F.col('Socle du récepteur extérieur',s,u,2.52,3.34,.23)
    for a in (-.88,.88):
        F.box('Acier rouillé',s+a,.265,u,.20,.127,2.85)
    F.box('Fonte noire',s+.21,1.065,u-.27,.82,2.13,.91)
    for y in (.39,.73,1.12,1.46,1.79):
        F.box('Acier échafaudage',s-.22,y,u-.27,.09,.275,.82)
        F.box('Rail acier',s-.279,y+.075,u-.34,.030,.023,.55)
        F.box('Mica relais',s-.288,y-.041,u-.02,.020,.051,.098)
    F.col('Baie du récepteur extérieur',s+.21,u-.27,1.08,1.03,2.13)
    F.box('Acier échafaudage',s+.78,.77,u-1.35,.13,1.16,.85)
    F.cyl('Rail acier',(s+.75,.87,u-.36),(s+.75,5.18,u-.36),.044,6)
    for k in range(3):
        y=4.44+k*.28
        F.cyl('Rail acier',(s+.75,y,u-.80),(s+.75,y,u+.02),.019,5)
    F.cyl('Balise rouge',(s+.75,5.13,u-.36),(s+.75,5.31,u-.36),.051,8)
    kit.cable_run(F,[(s+.48,.87,u-1.02),(s+.91,.65,u-.94),(s+1.08,.32,u-.30),
                      (s+1.08,.31,u+.56),(s+1.92,.17,u+1.29),(s+3.78,.11,u+1.20)],r=.033)


def _relay_floor(F,WL,WR,L):
    cut=-8.0
    F.P('Beton du relais',[(-WL,.042,-L),(cut,.042,-L),(cut,.042,L),(-WL,.042,L)])
    F.P('Pavés du relais',[(cut,.042,-L),(WR,.042,-L),(WR,.042,L),(cut,.042,L)])
    F.P('Pavés du relais',[(WR,.043,-L),(22,.043,-L),(22,.043,L),(WR,.043,L)])
    for u in (-17.9,-12.7,-9.5,-6.8,-2.61,4.1,10.35,15.85):
        F.box('Fonte noire',1.73,.050,u,.46,.018,1.16)
        for k in range(9):
            F.box('Rail acier',1.73,.064,u+(k-4)*.119,.39,.010,.030)
        F.P('Marquage usé',[(-.76,.048,u-.21),(0,.048,u+.12),(.75,.048,u-.14),
                            (.54,.048,u-.21),(0,.048,u-.02),(-.54,.048,u-.24)])
    rng=random.Random(1751)
    for k,(x,u,wx,wz) in enumerate(((-2.2,-17.2,1.36,2.05),(1.2,-15.7,.76,2.6),(5.92,-16.60,1.01,2.7),
                       (-4.2,-12.8,1.34,2.2),(3.8,-10.92,.87,2.6),(-1.6,-8.7,1.33,2.7),(1.94,-4.9,.92,3.1),
                       (-5.1,-3.23,.56,2.4),(5.9,-5.7,1.03,2.2),(7.7,-10.3,1.14,2.9),(7.9,5.4,.85,3.0),
                       (-1.6,5.8,1.08,2.9),(2.62,12.7,.66,3.6),(7.87,14.4,1.44,2.5))):
        p=[(x+rng.uniform(-wx,wx)*.51,.061,u-wz+j*2*wz/14) for j in range(15)]
        for j,(a,b) in enumerate(zip(p,p[1:])):
            taper=math.sin(math.pi*j/14)**.63
            if (j+k)%11==0:continue
            R=wx*(.15+.79*taper)*rng.uniform(.76,1.1)
            Q=wx*(.10+.68*taper)*rng.uniform(.70,.95)
            F.P('Filigrane de pluie',[(a[0]-Q,a[1],a[2]),(b[0]-Q,b[1],b[2]-.01),
                  (b[0]+R,b[1],b[2]-.01),(a[0]+R,a[1],a[2])])


def _relay_panel(F,s,y,u,w,h,kind):
    # Textured G-buffer independent of emissivity: map is printed; other panels are active screens.
    atlas={'plan':(0,0,512,512),'signal':(512,0,1024,256),'reseau':(512,256,1024,512),
           'antenne':(0,512,512,768),'journal':(512,512,1024,768)}
    a,b,c,d=atlas[kind]
    F.box('Bois caisse' if kind=='plan' else 'Fonte noire',s-.06,y,u,.134,h+.13,w+.15)
    face=s+.021
    pts=[F.W(face,y-h*.5,u-w*.5),F.W(face,y-h*.5,u+w*.5),F.W(face,y+h*.5,u+w*.5),F.W(face,y+h*.5,u-w*.5)]
    # Keep the ink/glass slightly in front of the metal housing, never under it.
    F.g.quad_uv('Plan imprimé du relais' if kind=='plan' else 'Écrans du relais',pts,
                ((a+3)/1024,1-(d-3)/1024,(c-3)/1024,1-(b+3)/1024))
    if kind!='plan':
        for offset in (-w*.42,w*.40):
            F.box('Rail acier',s-.013,y-h*.50-.035,u+offset,.058,.043,.125)
        F.box('Mica relais',s+.016,y-h*.5-.027,u+w*.425,.018,.028,.052)


def _relay_command_wall(F,s):
    F.box('Acier échafaudage',s+.19,2.55,-14.10,.28,.13,11.63)
    F.box('Métal cuivre relais',s+.26,5.26,-14.10,.31,.162,11.92)
    for u in (-19.13,-14.26,-9.52,-8.35):
        F.box('Acier échafaudage',s+.12,3.84,u,.14,2.58,.09)
    _relay_panel(F,s+.41,3.58,-16.64,4.52,2.82,'plan')
    for u,y,k in ((-13.15,4.31,'signal'),(-10.72,4.31,'reseau'),(-13.15,2.82,'antenne'),(-10.72,2.82,'journal')):
        _relay_panel(F,s+.42,y,u,2.22,1.28,k)
    for u,y,kind in ((14.,3.55,'signal'),(14.,2.15,'journal')):
        _relay_panel(F,s+.29,y,u,1.91,1.17,kind)
    F.sign('Pochoir rose','pochoir',s+.09,6.51,-16.88,3.55,2.28,rot=math.pi/2,back=False)
    for u in (-18.8,-14.6,-11.9):
        F.box('Fonte noire',s+.53,5.16,u,.39,.13,1.18)
        F.box('Mica relais',s+.59,5.081,u,.261,.033,.98)


def _relay_bench(F,s,u,length,transverse=False):
    if transverse:
        F.box('Bois caisse',s,.824,u,length,.078,.86,tile=.79)
        for a in (-1.64,1.64):
            for dz in (-.34,.34):F.box('Acier échafaudage',s+a,.432,u+dz,.073,.79,.068)
        for j in (-1,0,1):
            x=s+j*.98
            F.box('Fonte noire',x,1.19,u+.19,.66,.49,.21)
            F.sign('Enseignes lumineuses','ecran_relais',x,1.196,u+.074,.57,.37,back=False)
            F.box('Métal cuivre relais',x,.889,u-.225,.50,.037,.23)
        return
    F.box('Bois caisse',s,.824,u,.96,.08,length,tile=.86)
    for z in (-2.53,-.0,2.53):
        for x in (-.376,.376):
            F.box('Acier échafaudage',s+x,.423,u+z,.082,.791,.076)
    F.box('Métal cuivre relais',s-.355,.326,u,.104,.079,length-.41)
    for j in range(4):
        z=u-1.91+j*1.27
        kind=('signal','reseau','journal','antenne')[j]
        F.box('Fonte noire',s-.195,.965,z,.65,.209,1.04)
        _relay_panel(F,s+.082,1.40,z,1.05,.51,kind)
        F.box('Métal cuivre relais',s+.347,.905,z,.223,.060,.73)
        for k in range(6):
            F.box('Fonte noire',s+.388,.944,z+(k-2.5)*.102,.089,.019,.060)
        for k in range(3):
            F.cyl('Mica relais',(s+.115,1.018,z+.29+k*.10),(s+.151,1.018,z+.29+k*.10),.018,6)
    F.box('Drap refuge',s+.263,.883,u+.55,.39,.031,.61,rot=.09)
    F.cyl('Fonte noire',(s+.343,.87,u-.75),(s+.257,1.58,u-.67),.021,5)
    F.cyl('Métal cuivre relais',(s+.257,1.58,u-.67),(s+.49,1.66,u-.44),.021,6)
    F.cyl('Mica relais',(s+.51,1.63,u-.409),(s+.44,1.70,u-.51),.124,9,r2=.052)


def _relay_power_case(F,s,u,variant):
    sign=-1 if s<0 else 1
    mat='Caisse peinte Épars' if variant%2==0 else 'Bois caisse'
    _epars_crate(F,s,.066,u,1.19,1.14,.86,.06*(variant-2),wood=variant%2==1)
    F.box('Métal cuivre relais',s,.73,u-.55,.74,.39,.074)
    F.box('Verre Épars froid',s,.77,u-.599,.37,.11,.031)
    for j in range(3):
        F.cyl('Rail acier',(s-.27+j*.22,.90,u-.555),(s-.27+j*.22,.90,u-.651),.033,7)
    kit.cable_run(F,[(s-sign*.31,.92,u-.672),(s-sign*.30,.49,u-.719),
                      (s-sign*.44,.105,u-.82),(s-sign*1.12,.103,u-1.06),(s-sign*1.46,.092,u-.68)],r=.027)
    F.col('Caisse du réseau Vesper',s,u,1.27,1.32,.91)


def _relay_technical_cart(F,s,u,relay=False):
    for x in (-.46,.46):
        for z in (-.69,.69):
            F.box('Acier échafaudage',s+x,.483,u+z,.086,.81,.083)
            F.cyl('Fonte noire',(s+x-.062,.116,u+z),(s+x+.061,.116,u+z),.069,8)
    for y in (.238,.853):
        F.box('Métal cuivre relais' if y>.8 else 'Acier échafaudage',s,y,u,1.043,.075,1.52)
    for i in range(3):
        q=u+(i-1)*.44
        F.box('Caisse peinte Épars',s,y+.205,q,.79,.369,.380)
        for k in (-.131,.132):
            F.box('Rail acier',s-.405,y+.262,q+k,.049,.142,.058)
        F.box('Fonte noire',s-.421,y+.201,q,.018,.137,.126)
        F.box('Mica relais',s-.435,y+.252,q,.012,.029,.095)
        F.cyl('Rail acier',(s-.37,1.046,q),(s-.47,1.046,q),.036,6)
    d=-1 if relay else 1
    kit.cable_run(F,[(s-.33,1.08,u+d*.43),(s-.46,.69,u+d*.57),(s-.50,.132,u+d*.57),
                    (s-.67,.102,u+d*.79),(s-.76,.093,u+d*1.03)],r=.027,mat='Métal cuivre relais')
    F.col('Chariot de batteries du relais',s,u,1.10,1.59,1.28)


def _relay_control_cabinet(F,s,u,broadcast):
    y=1.86
    material='Acier échafaudage' if broadcast else 'Caisse peinte Épars'
    _epars_crate(F,s,.066,u,1.02,1.20,.85,.0,wood=False)
    F.box(material,s,1.32,u,.94,1.02,1.14)
    d=-1 if broadcast else 1
    x=s+d*.51
    F.box('Fonte noire',x,1.56,u,.070,.462,.94)
    F.box('Rail acier',x+d*.041,1.277,u,.062,.060,.79)
    for j in range(6):
        F.box('Mica relais' if j%3==0 else 'Fonte noire',x+d*.04,1.33,u-.39+j*.15,.051,.041,.046)
    for z in (-.29,.29):
        F.cyl('Rail acier',(x,1.078,u+z),(x+d*.087,1.078,u+z),.058,7,r2=.046)
    F.col('Console de diffusion Vesper' if broadcast else 'Armoire de rétablissement du relais',s,u,1.16,1.31,y)


def _relay_conduits(F):
    # The wall trunk stays entirely above the four displays. Drops remain beyond
    # their outer edges or behind the worktops, never across an active face.
    F.box('Acier échafaudage',-11.52,5.55,-14.35,.27,.12,12.19)
    for u in (-20.14,-18.31,-16.13,-13.90,-11.72,-9.27,-8.32):
        F.box('Fonte noire',-11.53,5.54,u,.36,.19,.075)
    for j in range(3):
        q=j*.043
        kit.cable_run(F,[(-11.53,2.1,-19.98-q),(-11.51,5.31,-19.98-q),
            (-11.51,5.63+q,-19.76),(-11.51,5.63+q,-8.35),
            (-11.50,5.40,-8.12-q),(-11.48,.57,-8.12-q)],
            r=.017,mat='Métal cuivre relais' if j==1 else 'Câble')
    for u in (-17.10,-13.37):
        kit.cable_run(F,[(-9.01,.71,u),(-8.99,.64,u),(-8.88,.59,u+.12),
            (-8.43,.58,u+.12),(-8.34,.73,u+.12)],r=.012)
    for u in (-14.6,-9.2,-4.4,3.4):
        F.box('Acier échafaudage',2.47,.062,u,.76,.032,1.68)
        for k in range(9):
            F.box('Rail acier',2.48,.085,u+(k-4)*.16,.60,.011,.048)


def _relay_dish(F,s,u):
    c=(s-1.58,13.23,u-.32);R=1.23;n=(.71,.52,-.47);h=(-.55,0.,-.83);v=(-.43,.86,.28)
    def p(r,i):
        a=math.tau*i/16
        return tuple(c[k]+n[k]*(.32*r*r)+r*(h[k]*math.cos(a)+v[k]*math.sin(a)) for k in range(3))
    for j in range(16):
        for a,b in ((.09,.62),(.62,R)):
            F.P('Métal cuivre relais' if j%4 else 'Rail acier',[p(a,j),p(b,j),p(b,j+1),p(a,j+1)])
        F.P('Rail acier',[c,p(.09,j),p(.09,j+1)])
        F.cyl('Rail acier',p(R,j),p(R,j+1),.018,5,caps=False)
    focus=tuple(c[k]+n[k]*.94 for k in range(3))
    for j in (0,5,11):
        F.cyl('Acier échafaudage',p(R,j),focus,.027,5,caps=False)
    F.cyl('Fonte noire',focus,(focus[0]+n[0]*.2,focus[1]+n[1]*.2,focus[2]+n[2]*.2),.08,7)
    for z in (u-.66,u+.36):
        F.cyl('Rail acier',(s-.31,11.96,z),(c[0],13.13,c[2]),.063,6)


def _relay_depth(F):
    # Masonry beyond the radio yard: end walls and roofs give the antenna silhouette depth.
    # Detail is on the wall facing the player. Keep the end of the maintenance lane open.
    for s,u,w,h in ((26.1,26.8,5.2,13.4),(35.2,40.93,6.4,20.2),(38.9,49.5,7.5,22.0)):
        F.box('Horizon pierre',s,h*.50,u,w,h,5.0)
        F.box('Zinc patiné AEGIS',s,h+.55,u,w-.31,1.10,4.61)
    for i,(s,u,length,h) in enumerate(((19.68,-17.54,8.0,5.71),(21.02,-8.46,7.20,7.44),(20.53,10.48,8.8,6.30))):
        near=s-1.16
        F.box('Brique du relais' if i!=1 else 'Béton reprise Épars',s,h*.5,u,2.32,h,length)
        F.box('Acier rouillé',s,h+.035,u,2.57,.14,length+.23)
        F.box('Zinc toiture',s+.16,h+.51,u,2.16,.22,length+.21,rot=0)
        F.box('Béton Épars',near-.063,.36,u,.18,.64,length)
        for end in (-1,1):
            F.box('Béton reprise Épars',near-.13,h*.5,u+end*(length*.5-.24),.32,h,.53)
        for q in (-.29,.29):
            x=u+length*q
            F.box('Fonte noire',near-.055,h*.69,x,.11,1.40,1.29)
            F.box('Verre Épars froid',near-.124,h*.69,x,.034,1.21,1.11)
            F.box('Acier rouillé',near-.154,h*.69,x,.041,1.30,.068)
            F.box('Béton Épars',near-.168,h*.69-.67,x,.25,.12,1.47)
        F.box('Menuiserie',near-.068,1.15,u+.75,.14,2.25,1.22)
        F.box('Acier rouillé',near-.145,1.14,u+.35,.05,.083,.29)
        F.col('Annexe de maintenance du relais',s,u,2.40,length,h)

def _relay_hall(F, WL, WR, L, rng):
    T = .7
    h = 9.0
    def wall_u(s, a, b, y0=0.0, y1=h, mat='Brique du relais'):
        F.box(mat, s, (y0 + y1) / 2, (a + b) / 2, T, y1 - y0, b - a)
    def wall_s(u, a, b, y0=0.0, y1=h, mat='Brique du relais'):
        F.box(mat, (a + b) / 2, (y0 + y1) / 2, u, b - a, y1 - y0, T)
    # mur gauche (porte de sortie u ∈ [-7, 7], rideau métallique relevé)
    s=-WL-T/2
    for A,B in ((-L,-LINK),(LINK,L)):
        wall_u(s,A,B,0,5.45)
        wall_u(s,A,B,8.48,h)
        tail=A
        for u in (A+2.4,A+6.15,A+9.92,A+13.54):
            wall_u(s,tail,u-1.36,5.45,8.48);tail=u+1.36
            F.box('Acier rouillé',s,6.958,u,.17,3.01,2.67)
            F.box('Verre Épars froid',s+.098,6.96,u,.035,2.84,2.49)
            for x in (u-.635,u,u+.635):
                F.box('Fonte noire',s+.128,6.96,x,.057,2.88,.07)
            for y in (6.14,6.96,7.78):
                F.box('Fonte noire',s+.157,y,u,.064,.068,2.51)
        wall_u(s,tail,B,5.45,8.48)
    wall_u(s,-LINK,LINK,5.0,h)
    F.col('mur', -WL - T / 2, (-L - LINK) / 2, T, L - LINK, h); F.col('mur', -WL - T / 2, (L + LINK) / 2, T, L - LINK, h)
    F.box('Acier rouillé', -WL - .1, 5.25, 0, .5, .5, 2 * LINK + .3)
    # fond (entrée) et pignon avant
    wall_s(-L - T / 2, -WL - T, -LINK); wall_s(-L - T / 2, LINK, WR + .3); wall_s(-L - T / 2, -LINK, LINK, 5.5, h)
    F.col('mur', (-WL - T - LINK) / 2, -L - T / 2, WL + T - LINK, T, h)
    gable=L+T/2
    wall_s(gable,-WL-T,WR+.3,0.,5.72)
    wall_s(gable,-WL-T,WR+.3,8.05,h)
    tail=-WL-T
    for end in (-8.4,-3.9,.61,5.08):
        wall_s(gable,tail,end-1.42,5.72,8.05)
        F.box('Acier rouillé',end,6.88,L+.19,2.84,2.33,.16)
        F.box('Verre Épars froid',end,6.88,L+.093,2.70,2.20,.029)
        for k in (-.88,0,.88):
            F.box('Fonte noire',end+k,6.88,L+.065,.072,2.23,.057)
        F.box('Fonte noire',end,6.88,L+.041,2.70,.065,.044)
        F.box('Béton reprise Épars',end,5.68,L+.01,3.04,.16,.66)
        tail=end+1.42
    wall_s(gable,tail,WR+.3,5.72,8.05)
    F.col('mur', (-WL + WR) / 2, L + T / 2, WL + WR + T, T, h)
    # rangée de poteaux d'acier côté cour (pas au droit du poste de veille u = 0)
    for u in (-16.5, -11.0, -5.5, 5.5, 11.0, 16.5, L - .3):
        F.box('Acier porteur Vesper', WR, h / 2, u, .35, h, .35)
        F.col('poteau', WR, u, .5, .5, h)
    F.box('Acier porteur Vesper', WR, h - .3, 0, .4, .6, 2 * L)
    # charpente : fermes en treillis, pannes, toiture, verrière partielle
    for u in (-16.5, -11.0, -5.5, 0.0, 5.5, 11.0, 16.5):
        F.cyl('Acier porteur Vesper', (-WL, h - .6, u), (WR, h - .6, u), .09, 6)
        F.cyl('Acier porteur Vesper', (-WL, h + .9, u), (WR, h + .9, u), .07, 6)
        n = 8
        for i in range(n):
            a = -WL + (WL + WR) * i / n
            b = -WL + (WL + WR) * (i + 1) / n
            F.cyl('Acier porteur Vesper', (a, h - .6, u), (b, h + .9, u), .04, 4)
        for k in range(2):
            x = -6.0 + k * 9.0
            F.cyl('Câble', (x, h - .6, u + 2.0), (x, 6.2, u + 2.0), .01, 4, caps=False)
            F.cyl('Fonte noire', (x, 6.25, u + 2.0), (x, 6.0, u + 2.0), .04, 8, r2=.3)
            F.blob('Ampoule chaude', x, 5.98, u + 2.0, .08, .06, .08, n=6, jitter=0)
    for j in range(9):
        a=-L-.35+j*4.97;b=a+4.98
        F.P('Zinc patiné AEGIS',[(-WL-.28,h+.79,a),(-WL-.28,h+.79,b),(1.89,h+1.25,b),(1.89,h+1.25,a)])
        if j not in (2,3,5):
            F.P('Zinc toiture',[(1.89,h+1.25,a),(1.89,h+1.25,b),(WR+.24,h+.76,b),(WR+.24,h+.76,a)])
        else:
            for k in range(6):
                x=1.89+k*1.058
                F.cyl('Acier porteur Vesper',(x,h+1.25-k*.08,a),(x,h+1.25-k*.08,b),.047,6)
            for v in (a+.84,a+2.49,b-.12):
                F.cyl('Acier porteur Vesper',(1.89,h+1.25,v),(WR+.24,h+.76,v),.047,6)
            F.P('Verre Épars froid',[(1.89,h+1.24,a),(1.89,h+1.24,a+1.24),(4.87,h+.99,a+1.24),(4.87,h+.99,a)])
    F.col('toiture', (-WL + WR) / 2, 0, WL + WR + 1.0, 2 * L + 1.4, .45, y=h + .55)
    # contrefort de brique et appui des fermes sur le mur gauche
    for u in (-16.5, -11.0, 11.0, 16.5):
        F.box('Brique du relais', -WL + .2, 4.5, u, .5, 9.0, .8)


def _server_rack(F,s,u,rng,h=2.1):
    F.box('Fonte noire',s,h/2,u,.88,h,.94)
    for z in (-.455,.455):
        F.box('Rail acier',s+.446,h*.50,u+z,.069,h+.041,.069)
    for k in range(9):
        y=.24+k*.202
        F.box('Métal cuivre relais' if k%4==0 else 'Acier échafaudage',s+.470,y,u,.073,.146,.77)
        for j in range(3):
            z=u-.287+j*.111
            F.box('Fonte noire',s+.510,y,z,.020,.025,.073)
        if k%3==0:
            F.cyl('Rail acier',(s+.512,y,u+.232),(s+.533,y,u+.232),.058,8)
            F.cyl('Fonte noire',(s+.534,y,u+.232),(s+.546,y,u+.232),.046,8)
        else:
            F.box('Mica relais',s+.516,y,u+.264,.020,.033,.121)
            F.box('Balise rouge' if k%3==1 else 'Mica relais',s+.513,y,u+.071,.018,.028,.038)
    for q in (-.17,.142):
        F.cyl('Câble',(s-.37,.28,u+q),(s-.45,.112,u+q-.06),.028,6)

def _desk(F, s, u, length, rng, rot=False):
    """Bureau de veille : plateau, piétement, moniteurs, clavier, lampe d'architecte, papiers."""
    w = .8
    if not rot:
        F.box('Bois caisse', s, .76, u, w, .05, length, tile=1.2)
        for b in (-length / 2 + .1, length / 2 - .1):
            F.box('Fonte noire', s, .38, u + b, w - .1, .76, .05)
        for k in range(int(length / .9)):
            uu = u - length / 2 + .5 + k * .9
            F.box('Fonte noire', s - .2, 1.04, uu, .06, .46, .68)
            F.box('Écran rose' if rng.random() < .6 else 'Projecteur', s - .16, 1.05, uu, .01, .38, .6)
            F.box('Fonte noire', s + .12, .8, uu, .16, .02, .44)
        F.cyl('Fonte noire', (s - .25, .79, u + length / 2 - .3), (s - .1, 1.3, u + length / 2 - .5), .015, 4)
        F.cyl('Ampoule chaude', (s - .1, 1.3, u + length / 2 - .5), (s + .05, 1.2, u + length / 2 - .6), .09, 8, r2=.03)
        for k in range(3):
            F.box('Toile blanche', s + .1, .79, u + rng.uniform(-length / 2 + .4, length / 2 - .4), .22, .006, .3, rot=rng.uniform(-.4, .4))
    else:
        F.box('Bois caisse', s, .76, u, length, .05, w, tile=1.2)
        for a in (-length / 2 + .1, length / 2 - .1):
            F.box('Fonte noire', s + a, .38, u, .05, .76, w - .1)
        for k in range(int(length / .9)):
            ss = s - length / 2 + .5 + k * .9
            F.box('Fonte noire', ss, 1.04, u + .2, .68, .46, .06)
            F.box('Écran rose', ss, 1.05, u + .16, .6, .38, .01)


def _chair(F, s, u):
    F.box('Fonte noire', s, .46, u, .5, .07, .5)
    F.box('Fonte noire', s + .23, .8, u, .06, .62, .48)
    F.cyl('Fonte noire', (s, .05, u), (s, .44, u), .03, 6)
    for k in range(5):
        a = k / 5 * math.tau
        F.cyl('Fonte noire', (s, .06, u), (s + math.cos(a) * .3, .04, u + math.sin(a) * .3), .02, 4)


# ── Zone 6 · Gare de fret ─────────────────────────────────────────────────────────────────────
def zone6(g):
    """Gare de fret : entrée au fond, sortie à droite vers le carrefour ORDRE, ravine droit devant.
    Halle à verrière métallique et horloge à gauche, wagons rouges, voies sur ballast, portique jaune
    G-06 portant un conteneur, piles de conteneurs à droite."""
    F = frame(g, 6)
    rng = random.Random(61)
    # sol : ballast entre quais de béton, allée de service au centre (guidage s = 0)
    F.P('Ballast', [(-H, .02, -H), (H, .02, -H), (H, .02, H + 40), (-H, .02, H + 40)])
    F.P('Pavés du fret', [(-3.2, .06, -H), (3.2, .06, -H), (3.2, .06, H + 40), (-3.2, .06, H + 40)])
    for sd in (-1, 1):
        F.P('Peinture jaune', [(sd * 2.9, .065, -H), (sd * 3.05, .065, -H), (sd * 3.05, .065, H + 40), (sd * 2.9, .065, H + 40)])
    F.P('Quai gris de fret', [(-21.5, .9, -H), (-15.0, .9, -H), (-15.0, .9, H), (-21.5, .9, H)])
    F.box('Béton sol', -15.2, .45, 0, .4, .9, 2 * H)
    F.col('quai', -18.2, 0, 6.6, 2 * H, .9)
    wet=random.Random(606)
    puddle_bounds=[]
    for center,uw,w,h in ((-.3,-20.3,1.08,1.90),(2.14,-16.2,.88,2.1),(-1.5,-11.3,.77,2.2),
            (1.3,-7.2,.93,2.83),(-.98,-2.36,.63,2.9),(1.2,3.8,.97,2.10),(-1.1,10.2,1.59,2.78),
            (1.52,16.3,1.01,2.92),(-1.45,22.4,.74,2.80),(1.73,29.3,.63,2.2),
            (-2.28,-6.1,.78,3.8),(2.42,8.1,.70,3.3),(-4.43,-12.1,.79,2.35),
            (-2.67,-22.1,.58,2.15),(-.95,-15.60,.69,2.9),(1.72,-12.3,.81,2.3),
            (2.31,-.92,.76,2.82),(-1.83,6.1,.69,3.3),(.95,12.16,.85,2.6),
            (4.78,-17.2,.92,3.46),(4.79,4.3,.72,3.5),(-4.78,24.9,.75,2.6),
            (4.72,-6.8,.72,3.9),(5.14,13.7,.76,3.8),(-4.74,16.9,.87,3.1)):
        # Unlike the corner-wetness patches on the other zones, these are closed
        # outlines. Shrink nearby islands before export to keep coplanar faces apart.
        for _ in range(7):
            if all(abs(center-x)>1.10*(w+rx)+.025 or abs(uw-u)>1.10*(h+ru)+.025
                   for x,u,rx,ru in puddle_bounds):
                break
            w*=.84;h*=.84
        else:
            continue
        puddle_bounds.append((center,uw,w,h))
        outline=[]
        for k in range(16):
            t=math.tau*k/16
            shape=wet.uniform(.66,1.08)
            outline.append((center+w*math.cos(t)*shape,uw+h*math.sin(t)*shape))
        for k,r in enumerate(outline):
            t=outline[(k+1)%len(outline)]
            F.P('Filigrane de pluie',[(center,.073,uw),(t[0],.073,t[1]),(r[0],.073,r[1])])
    _freight_drainage(F)
    # Passerelle ferroviaire et quais conservent leurs niveaux et leurs collisions.
    for s_ in (-12.0, -7.5, 6.5, 11.0):
        _track(F, s_, -H, H + 40)
    link_street(F, 'right', W=H, seed=65)
    # wagons couverts rouges sous la halle, wagons-citernes au loin
    for s_, u0, n in ((-12.0, -17.0, 3), (-7.5, -4.0, 2)):
        for k in range(n):
            _boxcar(F, s_, u0 + k * 14.2, rng)
    for k in range(2):
        _tanker(F, 11.0, 26.0 + k * 11.0)
    _tanker(F, -7.5, 34.0)
    # halle à verrière et pignon à horloge
    _train_shed(F, -21.5, -4.3, -H, H, rng)
    _freight_east_gallery(F,-4.3)
    _freight_clock_portal(F,-21.5,-4.3,-14.45)
    _freight_unloading_gears(F)
    # portique jaune G-06 et conteneur suspendu ; second portique au loin
    _gantry_crane(F, 3.6, 16.0, 3.5, 13.25, banner=True, load=True)
    _gantry_crane(F, 3.6, 16.0, 38.0, 10.1, banner=False, load=False)
    _freight_horizon(F)
    # piles de conteneurs à droite (sortie u ∈ [-7, 7] libre)
    for u0, u1 in ((-21.0, -8.5), (8.5, 21.0)):
        u = u0
        while u + 6.1 <= u1 + .1:
            for layer in range(2 if rng.random() < .7 else 1):
                _container(F, 18.6, layer * 2.62, u + 3.05, rng)
            u += 6.3
        F.col('conteneurs', 18.6, (u0 + u1) / 2, 2.6, u1 - u0, 5.3)
    kit.crate_stack(F, 14.6, -15.0, rot=math.pi / 2, n=3, seed=62)
    kit.crate_stack(F, 14.4, 12.0, rot=math.pi / 2 + .1, n=2, seed=63)
    # premier plan : barrières, gravats, câbles
    for s_, u, r in ((-4.0, -18.5, .1), (-4.6, -16.0, .2), (4.4, -14.0, -.15)):
        kit.jersey(F, s_, u, rot=r)
        F.col('barrière', s_, u, 2.1, .7, .8)
    kit.rubble(F, -4.8, -21.0, r=1.2, n=10, seed=64)
    kit.cable_run(F, [(3.68,.083,-20.0),(3.75,.084,-12.0),(3.65,.084,-4.0),(3.85,.084,2.34),
                     (3.65,.92,3.25),(3.62,2.18,3.50)], r=.031)
    F.box('Fonte de la halle',3.65,2.06,3.59,.48,.56,.42)
    # lampadaires de quai et guirlandes sous la halle
    for u in (-14.0, 0.0, 14.0):
        _epars_candelabre(F,3.6,u+6,h=4.75,arms=2)
        F.light(3.21,4.84,u+6,0xffbb78,.93,13.8)
    # Warm lamps hang from steel crossbars, not from wires across the railway.
    for u in (-17.6,-8.8,4.4,13.2):
        for x in (-17.90,-8.25):
            top=8.95+6.29*math.sin(math.pi*(x+21.5)/17.2)**.62
            F.cyl('Fonte de la halle',(x,top,u),(x,7.44,u),.028,5,caps=False)
            F.cyl('Acier rouillé',(x,7.42,u),(x,7.15,u),.08,8,r2=.335)
            F.cyl('Mica relais',(x,7.151,u),(x,7.12,u),.26,8)
        F.light(-8.25,7.07,u,0xffbd82,1.34,14.4)
    F.light(-12.0, 6.0, -6.0, 0xffb070, 1.1, 18)
    F.light(-12.0, 6.0, 12.0, 0xffb070, 1.0, 18)


def _freight_horizon(F):
    # Scenery beyond Vesper's south wall: layered rooflines, not an opening in the rempart.
    for i,(x,u,w,d,h) in enumerate(((-20,83,10,7,23),(-6,88,11,8,24),(12,91,10,8,30),
                                 (28,92,9,10,27),(43,87,12,8,19),(5,112,13,9,32),
                                 (24,120,14,9,36),(47,116,14,11,29))):
        F.box('Pignon du fret',x,h*.5,u,w,h,d,skip=('bottom',))
        F.box('Zinc toiture',x,h+.21,u,w+.24,.42,d+.22,skip=('bottom',))
        F.box('Pignon du fret',x+w*.19,h+1.25,u,w*.42,2.15,d*.55,skip=('bottom',))
        for c in (-1,0,1):
            t=x+c*w*.29
            for y in range(int(h)-2,15,-3):
                F.box('Vitre sombre',t,y,u-d/2-.021,w*.15,1.08,.04,skip=('bottom','top','back','left','right'))
        if i in (0,2,4,6):
            F.cyl('Fonte de la halle',(x+w*.21,h+1,u),(x+w*.21,h+4.0,u),.12,5,caps=False)


def _freight_east_gallery(F,edge):
    # Passenger-facing lattice stiffens the tall spring line without taking space from the aisle.
    for u in (-19.8,-13.2,-4.4,4.4,13.2,19.8):
        x=edge+.202
        F.box('Acier rouillé',edge,8.74,u,.72,.26,.56)
        for t in (-1,1):
            v=u+1.09*t
            F.cyl('Fonte de la halle',(x,7.1,u),(x,8.76,v),.067,5)
            F.P('Fonte de la halle',[(x,8.20,u),(x,8.80,u),(x,8.80,v)])
    for a,b in ((-22,-15.0),(-11.1,-.60),(2.18,13.12),(15.27,22)):
        F.box('Fonte de la halle',edge,9.51,(a+b)*.5,.20,.25,b-a)
        F.box('Rail acier',edge+.111,9.66,(a+b)*.5,.06,.062,b-a)
        step=(b-a)/3.
        for j in range(3):
            u=a+step*(j+.5)
            F.box('Acier rouillé',edge+.129,9.36,u,.075,.29,.124)
    # Recessed bays in the masonry crown above the station approach.
    for t in (0,1,2):
        u=-10.3+2.42*t
        F.box('Pierre Épars',edge-.16,10.30,u,.55,1.60,2.38)
        F.box('Verre de la halle',edge+.123,10.38,u,.060,.96,1.61)
        F.box('Fonte de la halle',edge+.167,10.38,u,.026,1.02,.051)
        F.box('Bordure granit',edge+.21,9.82,u,.24,.14,1.90)
    F.box('Pierre haussmannienne',edge-.115,11.16,-7.88,.925,.25,7.31)
    for x,u in ((-4.50,-17.45),(-4.50,-8.60),(-4.50,9.10)):
        F.light(x,5.84,u,0xffb372,1.24,14.7)


def _freight_drainage(F):
    # Feed the cross fall toward the two inset channels, without a curb through the route.
    for x in (-2.78,2.78):
        for u in (-19.7,-13.7,-7.7,-1.7,4.3,10.3,16.3,22.3):
            F.box('Fonte de la halle',x,.067,u,.205,.010,.77)
            for k in range(7):
                F.box('Rail acier',x,.075,u+(k-3)*.10,.169,.009,.023)
    for u in (-14.,-5.,4.,13.):
        F.box('Bordure granit',-15.06,.847,u,.088,.124,.58)


def _freight_clock_portal(F,s0,s1,u):
    # Actual cut-stone arch in front of the iron shed; train envelope is untouched.
    arc=_ogive(s0+.08,s1-.25,8.95,6.26,16)
    sc=(s0+s1)*.5
    def outer(p):
        x,y=p
        return (x+(.52 if x>=sc else -.52)*abs((x-sc)/((s1-s0)*.5)),y+.81)
    for idx,(p,q) in enumerate(zip(arc,arc[1:])):
        P,Q=outer(p),outer(q)
        for t in (u-.16,u+.29):
            F.P('Pierre haussmannienne' if idx%3 else 'Pierre Épars',
                [(p[0],p[1],t),(q[0],q[1],t),(Q[0],Q[1],t),(P[0],P[1],t)])
        F.P('Pierre Épars',[(p[0],p[1],u-.16),(q[0],q[1],u-.16),(q[0],q[1],u+.29),(p[0],p[1],u+.29)])
        F.cyl('Fonte de la halle',(p[0],p[1]-.12,u-.23),(q[0],q[1]-.12,u-.23),.065,5,caps=False)
    for x in (s0+.12,s1-.27):
        F.box('Pierre Épars',x,.54,u,1.04,1.08,.86)
        F.box('Pierre haussmannienne',x,4.95,u,.68,8.10,.61)
        F.box('Bordure granit',x,8.90,u,1.06,.28,.96)
        F.col('Pilier de l’horloge de fret',x,u,1.06,.96,9.04)
    end=s1-.77
    F.cyl('Fonte de la halle',(end,8.52,u+.32),(end,8.52,u-.48),.82,20,r2=.78)
    F.cyl('Acier rouillé',(end,8.52,u-.47),(end,8.52,u-.53),.73,20)
    F.sign('Enseignes','horloge',end,8.52,u-.555,1.38,1.38,back=False)
    for x in (end-.70,end+.70):
        F.cyl('Acier rouillé',(x,7.85,u+.26),(x,8.24,u-.36),.041,6)
    _frayed_cloth(F,'banniere_pw',s1-.56,7.36,u-.25,1.52,3.55,phase=2.3)
    _frayed_cloth(F,'banniere_pw',s1-.20,7.42,u+7.82,1.48,4.15,phase=1.3,rot=math.pi/2)
    F.light(s1-.82,7.68,u-.61,0xffbb79,1.51,15.4)
    # A double-faced platform clock is cantilevered off an existing column, readable down the aisle.
    x,v,y=s1+.75,u+5.63,6.65
    for dy in (-.58,.44):
        F.cyl('Fonte de la halle',(s1, y+dy,v),(x,y+.12,v),.048,6)
    F.cyl('Fonte de la halle',(x,y,v-.21),(x,y,v+.21),.63,16)
    F.cyl('Acier rouillé',(x,y,v-.231),(x,y,v-.20),.584,16)
    F.cyl('Acier rouillé',(x,y,v+.20),(x,y,v+.231),.584,16)
    F.sign('Enseignes','horloge',x,y,v-.252,1.08,1.08,back=False)
    F.sign('Enseignes','horloge',x,y,v+.252,1.08,1.08,rot=math.pi,back=False)


def _freight_unloading_gears(F):
    # Working kits sit on the side of the rails; no obstruction in the 6.4 m service aisle.
    for i,(s,u,stack) in enumerate(((12.92,-18.48,True),(14.12,-11.23,True),(12.47,13.2,False))):
        _epars_crate(F,s,.066,u,1.12,1.25,.84,.05*(i-1),wood=i==2)
        F.col('Caisse de manutention du fret',s,u,1.17,1.34,1.40 if stack else .87)
        if stack:_epars_crate(F,s+.02,.891,u-.031,.86,.956,.56,-.075,wood=i==1)
        if i==0:
            kit.cable_run(F,[(s+.48,.87,u+.13),(s+.57,.47,u+.13),(s+.54,.11,u-.42),
               (s+.42,.091,u-.72),(s+.13,.088,u-.91),(s-.57,.088,u-.92)],r=.027)
    # A shallow canopy tucked against the column line shelters the freight
    # labels and tools. Twin clearance boundaries: player lane and rail bed.
    for y in (3.57,4.22):
        F.box('Fonte de la halle',-4.39,y,0,.195,.11,43.98,skip=('bottom',))
    for i,(u0,u1) in enumerate(((-20.1,-13.6),(-11.82,-.63),(2.0,12.76),(15.1,20.23))):
        for j in range(5):
            a=u0+j*(u1-u0)/5
            b=u0+(j+1)*(u1-u0)/5
            F.P('Zinc toiture',[(-4.48,4.27,a),(-3.29,4.03,a),(-3.29,4.03,b),(-4.48,4.27,b)])
        F.box('Acier rouillé',-3.32,4.0,(u0+u1)/2,.095,.15,u1-u0,skip=('bottom',))
        for u in (u0+.2,u1-.2):
            F.cyl('Fonte de la halle',(-4.42,3.54,u),(-3.34,4.02,u),.072,5)
            F.box('Fonte de la halle',-4.41,3.70,u,.12,1.08,.22,skip=('bottom',))
        u=(u0+u1)/2
        F.cyl('Acier rouillé',(-3.88,4.12,u),(-3.88,3.81,u),.035,5,r2=.235)
        F.cyl('Mica relais',(-3.88,3.812,u),(-3.88,3.77,u),.194,7)
        if i==0:
            _frayed_cloth(F,'banderole_pw',-3.33,4.01,u-.53,2.4,.75,phase=1.44,rot=math.pi/2)
        F.light(-3.88,3.76,u,[0xffb779,0xffd0aa,0xf2dad0,0xffc28b][i],.83,10.5)
    # Low four-wheel trolley and old drum along the right service shoulder.
    # Neither the 6.4 m aisle nor the first track is narrowed.
    s,u=4.40,-20.4
    F.box('Acier rouillé',s,.46,u,.94,.13,1.55,skip=('bottom',))
    F.box('Bois caisse',s,.543,u,.89,.075,1.48,skip=('bottom',))
    for z in (-.58,.58):
        F.cyl('Rail acier',(s-.45,.21,u+z),(s+.45,.21,u+z),.052,6)
        for x in (-.42,.42):
            F.cyl('Fonte de la halle',(s+x-.08,.21,u+z),(s+x+.08,.21,u+z),.177,9)
    for x in (-.30,.30):
        F.cyl('Acier rouillé',(s+x,.46,u+.66),(s+x,.99,u+.82),.036,5)
    F.cyl('Rail acier',(s-.30,.99,u+.82),(s+.30,.99,u+.82),.035,6)
    _epars_crate(F,s+.01,.582,u-.18,.72,.82,.43,.018,wood=True)
    F.col('Chariot de quai du fret',s,u,1.02,1.80,1.04)
    _cable_reel(F,4.23,-17.55,.37)
    for u in (-17.45,-8.60,.25,9.1,17.90):
        F.cyl('Fonte de la halle',(-4.52,8.75,u),(-4.52,6.09,u),.035,5)
        _vieille_lanterne(F,-4.52,5.84,u,.83)


def _track(F, s, u0, u1):
    for d in (-.72, .72):
        F.box('Rail acier', s + d, .17, (u0 + u1) / 2, .07, .14, u1 - u0, skip=('bottom',))
    u = u0 + .3
    while u < u1:
        F.box('Bois caisse', s, .07, u, 2.5, .12, .24, tile=1.2, skip=('bottom','left','right') if u>0 else ('bottom',))
        u += .65


def _boxcar(F, s, u, rng, L=13.6):
    """Wagon couvert rouge : caisse nervurée, portes coulissantes, emblème au pochoir, bogies."""
    y0, h, w = 1.05, 3.4, 2.9
    F.box('Wagon rouge', s, y0 + h / 2, u, w, h, L)
    F.box('Wagon rouge', s, y0 + h + .12, u, w - .4, .24, L - .2)
    for k in range(int(L / .9) + 1):
        uu = u - L / 2 + k * L / int(L / .9)
        for sd in (-1, 1):
            F.box('Wagon rouge', s + sd * (w / 2 + .03), y0 + h / 2, uu, .06, h - .1, .08, skip=('bottom','left' if sd==1 else 'right'))
    for sd in (-1, 1):
        F.box('Fonte noire', s + sd * (w / 2 + .07), y0 + h / 2 - .1, u + 1.2, .04, h - .5, 2.8)
        F.box('Fonte noire', s + sd * (w / 2 + .09), y0 + h - .12, u + 1.2, .05, .08, 6.0)
        F.sign('Pochoir rose', 'pochoir', s + sd * (w / 2 + .1), y0 + 1.7, u - 3.2, 2.0, 1.0, rot=sd * math.pi / 2, back=False)
        F.sign('Enseignes', 'wagon', s + sd * (w / 2 + .1), y0 + 1.3, u + 4.6, 2.4, 1.2, rot=sd * math.pi / 2, back=False)
    F.box('Fonte noire', s, y0 - .1, u, w - .2, .2, L - .4)
    for b in (-L / 2 + 2.2, L / 2 - 2.2):
        F.box('Fonte noire', s, .62, u + b, 2.2, .45, 2.6)
        for d in (-.9, .9):
            for e in (-.72, .72):
                F.cyl('Fonte noire', (s + e - .06, .46, u + b + d), (s + e + .06, .46, u + b + d), .45, 8)
    F.col('wagon', s, u, w, L, y0 + h)


def _tanker(F, s, u, L=10.5):
    F.cyl('Citerne', (s, 2.35, u - L / 2 + .6), (s, 2.35, u + L / 2 - .6), 1.35, 14)
    F.cyl('Citerne', (s, 2.35, u - L / 2 + .6), (s, 2.35, u - L / 2), 1.35, 14, r2=.9)
    F.cyl('Citerne', (s, 2.35, u + L / 2 - .6), (s, 2.35, u + L / 2), 1.35, 14, r2=.9)
    F.box('Fonte noire', s, .9, u, 2.4, .25, L)
    for b in (-L / 2 + 1.6, L / 2 - 1.6):
        F.box('Fonte noire', s, .55, u + b, 2.1, .4, 2.4)
    F.col('wagon-citerne', s, u, 2.8, L, 3.7)


def _train_shed(F, s0, s1, u0, u1, rng):
    """Halle à verrière : arcs en fonte sur colonnes, pannes, quelques vitres, pignon maçonné à horloge."""
    spring, rise = 8.95, 6.29
    us = [u0 + k * (u1 - u0) / 10 for k in range(11)]
    arc = _ogive(s0, s1, spring, rise, 14)
    for u in us:
        for s_ in (s0, s1):
            F.box('Béton Épars',s_,.20,u,.59,.40,.65)
            F.box('Fonte de la halle',s_,.20+spring*.5,u,.24,spring-.30,.22)
            for d in (-.133,.133):
                F.box('Fonte de la halle',s_+d,.20+spring*.5,u,.065,spring-.30,.42)
            for q in (1.1,7.90):
                F.box('Acier rouillé',s_,q,u,.336,.15,.45)
            F.box('Fonte noire', s_, spring + .2, u, .5, .4, .5)
        for (a, y0), (b, y1) in zip(arc, arc[1:]):
            F.cyl('Fonte de la halle', (a, y0, u), (b, y1, u), .119, 5)
        F.col('colonne', s1, u, .5, .5, spring)
    for (a, y0) in arc[1:-1]:
        F.cyl('Fonte noire', (a, y0, u0), (a, y0, u1), .05, 4, caps=False)
    # Iron glazing bars follow each arch bay. Continuous panes, with a handful of
    # repairs and a single ragged missing pane near the south end.
    for i, ((a, y0), (b, y1)) in enumerate(zip(arc, arc[1:])):
        for k, (ua, ub) in enumerate(zip(us, us[1:])):
            pattern=(i*7+k*3)%17
            glass=pattern not in (2,9,13,16)
            def roof(t,q,drop=0):
                return (a+(b-a)*t,y0+(y1-y0)*t+drop,ua+(ub-ua)*q)
            kind='Verre de la halle' if glass else 'Zinc toiture'
            if (i,k)==(11,7):
                F.P(kind,[roof(0,0,.026),roof(.46,0,.026),roof(.20,.64,.026),roof(0,.82,.026)])
                F.P(kind,[roof(1,.17,.026),roof(1,1,.026),roof(.35,1,.026),roof(.76,.67,.026)])
            else:
                F.P(kind,[roof(0,0,.026),roof(1,0,.026),roof(1,1,.026),roof(0,1,.026)])
            if glass:
                for q in (.333,.666):
                    F.P('Fonte de la halle',[roof(0,q-.008,-.020),roof(1,q-.008,-.020),
                            roof(1,q+.008,-.020),roof(0,q+.008,-.020)])
                F.P('Fonte de la halle',[roof(.48,0,-.021),roof(.52,0,-.021),roof(.52,1,-.021),roof(.48,1,-.021)])
    # gouttière et poutre de rive
    F.box('Fonte noire', s1, spring + .45, (u0 + u1) / 2, .4, .5, u1 - u0)
    # pignon du fond : arc vitré, horloge, fronton
    sc = (s0 + s1) / 2
    w = s1 - s0
    F.box('Pierre haussmannienne', s0 - 1.0, 8.14, (u0 + u1) / 2, 2.0, 16.28, u1 - u0 + 2)
    F.col('halle', s0 - 1.0, (u0 + u1) / 2, 2.0, u1 - u0 + 2, 16.28)
    for side_u, face in ((u1 + .3, -1),):
        F.box('Pierre haussmannienne', s0 + 1.0, 7.0, side_u, 2.0, 14.0, .6)
        F.box('Pierre haussmannienne', s1 - .8, 7.0, side_u, 1.6, 14.0, .6)
        F.box('Pierre haussmannienne', sc, 15.1, side_u, w, 2.8, .6)
        F.sign('Enseignes', 'horloge', sc, 15.1, side_u - .32, 2.2, 2.2)
        F.sign('Enseignes', 'banniere_pw', s0 + 1.0, 8.5, side_u - .32, 1.6, 4.0)
        F.sign('Enseignes', 'banniere_pw', sc + 3.2, 6.8, side_u - .6, 2.2, 4.4)
        for (a, y0), (b, y1) in zip(_ogive(s0 + 2.0, s1 - 1.6, 8.95, 5.73, 10), _ogive(s0 + 2.0, s1 - 1.6, 8.95, 5.73, 10)[1:]):
            F.cyl('Fonte noire', (a, y0, side_u - .2), (b, y1, side_u - .2), .12, 5)
    for k in range(5):
        kit.ivy_patch(F, s0 + .02, 1, u0 + 4 + k * 8.5, rng.uniform(5, 10), rng, strands=5)


def _gantry_crane(F, s0, s1, u, h, banner=True, load=True):
    """Portique jaune sur rails : jambes en A, poutre caisson, cabine, panneau G-06, palan."""
    for s_ in (s0, s1):
        for d in (-1.8, 1.8):
            if not banner:
                F.cyl('Acier jaune',(s_,.25,u+d),(s_,h,u+d*.3),.20,6)
                continue
            z0,z1=u+d,u+d*.30
            for xc in (-.215,.215):
                F.cyl('Acier jaune',(s_+xc,.53,z0),(s_+xc,h,z1),.115,4)
            for i in range(5):
                t=(i+1)/6
                F.box('Acier rouillé',s_,h*t,z0+(z1-z0)*t,.51,.17,.28,skip=('bottom',))
            # The I-profile webs remain visible between the two load-bearing flanges.
            for xc in (-.094,.094):
                F.P('Acier jaune',[(s_+xc,.49,z0-.13),(s_+xc,h,z1-.13),
                    (s_+xc,h,z1+.13),(s_+xc,.49,z0+.13)])
        F.box('Acier jaune', s_, .4, u, .8, .8, 4.4)
        F.cyl('Acier jaune', (s_, h * .45, u - 1.25), (s_, h * .45, u + 1.25), .1, 6)
        F.col('portique', s_, u, 1.0, 4.6, h)
    c=(s0+s1)*.5
    F.box('Acier jaune',c,h+.6,u,s1-s0+3.0,1.20,1.4)
    if banner:
        for y in (h+.12,h+1.10):
            F.box('Acier rouillé',c,y,u-.742,s1-s0+2.92,.086,.092)
        for j in range(11):
            a=s0-1.11+j*(s1-s0+2.2)/10
            F.box('Acier rouillé',a,h+.59,u-.730,.070,.92,.058)
        for s in (s0,s1):
            for d in (-1.92,1.92):
                F.box('Fonte de la halle',s,.205,u+d,.92,.31,.39)
                F.cyl('Rail acier',(s-.37,.21,u+d),(s+.37,.21,u+d),.151,8)
            F.box('Acier jaune',s+.36,6.24,u+.55,.47,.77,.50)
            F.box('Béton Épars',s,.10,u,1.06,.20,4.54,skip=('bottom',))
            for d in (-1,1):
                F.cyl('Acier rouillé',(s,h-3.68,u+d*.92),(s+d*.84,h+.07,u+d*.68),.077,5)
            if s==s1:
                for d in (-.24,.24):
                    F.box('Fonte de la halle',s+.44,6.80,u-.12+d,.083,12.58,.073,skip=('bottom',))
                for i in range(21):
                    F.box('Rail acier',s+.44,.66+i*.6,u-.12,.060,.045,.51,skip=('bottom',))
        # Inspection deck, pieced guardrails, and black cable festoon under the beam.
        F.box('Acier rouillé',c,h+1.24,u-.35,s1-s0+2.35,.13,1.12,skip=('top',))
        F.box('Fonte de la halle',c,h+1.311,u-.35,s1-s0+2.31,.02,1.06,skip=('bottom',))
        for side in (-.92,.22):
            for i in range(8):
                x=s0-.85+i*(s1-s0+1.70)/7
                F.box('Acier rouillé',x,h+1.76,u+side,.043,.89,.043,skip=('bottom',))
            for y in (h+1.73,h+2.18):
                F.cyl('Fonte de la halle',(s0-.92,y,u+side),(s1+.92,y,u+side),.042,5,caps=False)
        for i in range(5):
            x=s0+1.0+i*1.14
            kit.cable_run(F,[(x,h+.03,u-.77),(x+.19,h-.38,u-.80),
                  (x+.56,h-.59,u-.83),(x+.88,h-.37,u-.81),(x+1.1,h+.03,u-.77)],r=.033)
        for s in (s0+.55,s1-.55):
            F.box('Acier rouillé',s,h+1.81,u-.74,.14,1.06,.14,skip=('bottom',))
            kit.floodlight(F,s,h+2.55,u-.74,n=2)
            F.light(s,h+2.53,u-.92,0xffcf99 if s<(s0+s1)*.5 else 0xffdab0,1.48,23)
        F.box('Fonte de la halle',s1-.7,h+.66,u-.79,2.82,1.02,.16)
    for k in range(int((s1 - s0) / 1.3)):
        a = s0 - 1.2 + k * 1.3
        F.cyl('Fonte noire', (a, h + 1.25, u - .7), (a + 1.3, h + 1.25, u - .7), .03, 4, caps=False)
    F.box('Acier jaune', s1 - 1.6, h - .7, u + 1.1, 1.8, 1.4, 1.4)
    F.box('Vitre sombre', s1 - 1.6, h - .6, u + .38, 1.5, .8, .02)
    if banner:
        F.sign('Enseignes', 'g06', s1 - .7, h + .66, u - .895, 2.55, .81)
        _frayed_cloth(F,'banderole_pw',c-1.3,h+1.1,u-.82,4.88,1.14,phase=2.1)
    if load:
        m = (s0 + s1) / 2 + 1.0
        F.box('Fonte noire', m, h - .1, u, 1.4, .5, 1.6)
        # Four lift lines terminate on the spreader, not on the sheet-metal face.
        for d in (-1,1):
            for e in (-1,1):
                F.cyl('Câble',(m+d*.49,h-.33,u+e*.49),(m+d*2.25,6.43,u+e*.29),.032,5,caps=False)
        F.box('Acier jaune',m,h-.43,u,1.15,.22,1.17,skip=('top',))
        F.box('Conteneur olive', m, 4.95, u, 6.0, 2.5, 2.45)
        for y in (3.78,6.14):
            F.box('Acier rouillé',m,y,u,6.09,.135,2.53)
        for x in (-2.89,2.89):
            for z in (-1.18,1.18):
                F.box('Acier rouillé',m+x,4.97,u+z,.137,2.30,.16)
        for x in (-2.47,-1.84,-1.21,-.58,.05,.68,1.31,1.94,2.57):
            F.box('Conteneur olive',m+x,4.94,u-1.239,.082,2.25,.042)
        F.box('Fonte de la halle',m,6.35,u,4.94,.19,.78)
        for x in (-2.25,2.25):
            F.cyl('Acier rouillé',(m+x,6.28,u),(m+x,6.43,u),.102,7)
        F.sign('Pochoir rose', 'pochoir', m, 4.95, u - 1.25, 2.0, 1.0)
        F.light(m, h - 1.0, u - 1.0, 0xfff0d8, .9, 16)


def _container(F, s, y, u, rng, L=6.0, h=2.55, w=2.45):
    mat = rng.choice(('Conteneur olive', 'Conteneur gris', 'Wagon rouge', 'Conteneur olive'))
    F.box(mat, s, y + h / 2, u, w, h, L)
    for k in range(9):
        uu = u - L / 2 + .3 + k * (L - .6) / 8
        F.box(mat, s - w / 2 - .03, y + h / 2, uu, .05, h - .2, .1)
    F.box('Fonte noire', s, y + .08, u, w + .04, .16, L + .04)
    if rng.random() < .6:
        F.sign('Pochoir rose', 'pochoir', s - w / 2 - .06, y + h / 2, u, 1.8, .9, rot=math.pi / 2, back=False)


# ── Zone 7 · Carrefour ORDRE ──────────────────────────────────────────────────────────────────
def zone7(g):
    """Carrefour ORDRE. The physical arena and the open exits keep their original axes."""
    F=frame(g,7);rng=random.Random(71)
    g.slimFacadeRails=True
    shell(F,W=H,front=[(-H,H)],back=[(-LINK,LINK)],right=[(-LINK,LINK)],left=[(-EXPLO,EXPLO)],
          seed=71,ivy=(.55,.29),civic=2)
    kit.street(F,-H,H,-H,H,sidewalk=SIDEWALK,puddles=0,surface='Pavés du carrefour')
    for u0 in (-H,H-SIDEWALK):
        F.P('Trottoir',[(-H+SIDEWALK,.058,u0),(H-SIDEWALK,.058,u0),
                         (H-SIDEWALK,.058,u0+SIDEWALK),(-H+SIDEWALK,.058,u0+SIDEWALK)])
    link_street(F,'right',W=H,seed=73,lights=False)
    side_street(F,'left',W=H,seed=74)
    _ordre_wet(F)
    # Marquage au sol sous la lame d’eau, effacé aux raccords de pavés.
    for k in range(10):
        x=-6.22+k*1.35
        for j in range(6):
            if (k,j) in ((0,1),(3,4),(8,5),(9,2)):
                continue
            u=-16.25+j*.82
            a=rng.uniform(-.07,.06);b=rng.uniform(.49,.61)
            F.P('Peinture du carrefour',[(x+a,.064,u+.04),
                (x+b,.064,u+rng.uniform(.01,.13)),(x+b-.04,.064,u+.77),(x+a+.06,.064,u+.70)])
        F.P('Peinture du carrefour',[(9.6,.063,x),(12.6,.063,x),(12.6,.063,x+.60),(9.6,.063,x+.68)])
    # Le hasard de décor ne dépend pas des marques de peinture.
    rng=random.Random(71)
    _rotunda(F,-.50,20.80,8.35,rng)
    _ordre_wings(F)
    for x in (-20.,-18.2,-16.4,-14.6,-12.8,-11.,11.,12.8,14.6,16.4,18.2,20.):
        _twall(F,x,9.0,ordre=abs(x) in (12.8,18.2))
    F.col('murs en T',-15.5,9.,10.8,1.2,3.6)
    F.col('murs en T',15.5,9.,10.8,1.2,3.6)
    for x in (-6.0,-3.8,3.8,6.0):
        kit.jersey(F,x,11.0,rot=.045 if x<0 else -.05)
    F.col('barrière',-4.9,11.0,4.3,.7,.8)
    F.col('barrière',4.9,11.0,4.3,.7,.8)
    R=side_frame(F,'right')
    _ordre_gate(R)
    _ordre_link_depth(R)
    _ordre_ivy(F)
    for i,(x,u) in enumerate(((17.8,12.7),(-15.2,12.0))):
        _ordre_watch(F,x,u,i)
    _ordre_streetpost(F,-6.45,-14.25)
    _ordre_supplies(F)
    for x,u in ((12.5,3.5),(-12.0,4.5),(11.5,-3.0),(-13.5,-2.0)):
        _hedgehog(F,x,u,rng.uniform(0,1.5))
        F.col('hérisson',x,u,1.6,1.6,1.1)
    _burnt_car(F,11.1,-11.5,.34)
    F.col('voiture brûlée',11.1,-11.5,2.29,4.32,1.51)
    for x,u in ((-21.55,-12),(-21.55,12),(21.50,-14)):
        _frayed_cloth(F,'banniere_pw',x,9.8,u,1.75,3.55,phase=1.1,rot=(math.pi/2 if x<0 else -math.pi/2),
                     material='Enseignes')
    _ordre_debris(F,-9.6,-17.4,1.9,75,heavy=True)
    _ordre_debris(F,18.5,2.,1.4,76,heavy=True)
    _ordre_debris(F,8.35,-18.95,1.3,172)
    _ordre_debris(F,-6.8,-19.05,.74,173)
    _ordre_projecteurs_bas(F)
    _ordre_chaussée(F)
    _ordre_abords(F)
    # Visible supply lines follow the actual diagonal steel control station.
    kit.cable_run(F,[(-6.48,5.63,-14.32),(-6.53,5.33,-12.15),
                     (-9.41,5.00,-6.95),(-13.04,5.51,3.02),(-15.35,6.41,11.50)],r=.029)


def _rotunda(F,s,u,r,rng):
    # Limestone, apertures behind real chambranles, a mansard and independent chimneys.
    n=14;h=19.25;depth=r*.55
    def p(i,y,offset=0):
        t=math.pi*i/n
        return (s+math.cos(t)*(r+offset),y,u-math.sin(t)*(depth+offset))
    def face(i,lo,hi,y0,y1,mat,offset=0):
        F.P(mat,[p(i+lo,y0,offset),p(i+hi,y0,offset),p(i+hi,y1,offset),p(i+lo,y1,offset)])
    for i in range(n):
        for j in range(5):
            y=3.0+j*3.13
            stone='Calcaire ombré ORDRE' if (i+j*3)%8 in (0,1) else 'Calcaire du carrefour'
            if i in (0,1,6,7,12,13) and j in (1,2,3):
                face(i,0,1,y,y+3.15,stone)
            else:
                w0,w1=.23,.77;bottom,top=y+.63,y+2.55
                for a,b,lo,hi in ((0,w0,y,y+3.15),(w1,1,y,y+3.15),(w0,w1,y,bottom),(w0,w1,top,y+3.15)):
                    face(i,a,b,lo,hi,stone)
                lit=rng.random()<.14
                face(i,w0,w1,bottom,top,'Fenêtre éclairée' if lit else 'Verre Épars froid',-.24)
                for x,e in ((w0,-1),(w1,1)):
                    F.P('Calcaire ombré ORDRE',[p(i+x,bottom,-.24),p(i+x,bottom,.065),p(i+x,top,.065),p(i+x,top,-.24)])
                    face(i,min(x,x+e*.07),max(x,x+e*.07),bottom-.025,top+.035,'Calcaire du carrefour',.065)
                for yy in (bottom,top):
                    F.P('Calcaire ombré ORDRE',[p(i+w0,yy,-.24),p(i+w1,yy,-.24),p(i+w1,yy,.065),p(i+w0,yy,.065)])
                face(i,.476,.526,bottom,top,'Fonte noire',-.215)
                face(i,w0,w1,y+1.86,y+1.92,'Fonte noire',-.215)
                face(i,.16,.84,bottom-.085,bottom+.045,'Bordure granit',.15)
                if i%2==0 or j in (0,2):
                    face(i,.15,.85,top,top+.11,'Bordure granit',.105)
                    F.P('Calcaire ombré ORDRE',[p(i+.15,top,0),p(i+.85,top,0),p(i+.85,top,.105),p(i+.15,top,.105)])
                if (i+3*j)%5==0:
                    face(i,w0-.15,w0-.025,bottom+.02,top-.02,'Volets ternis ORDRE',.095)
                    face(i,w1+.025,w1+.151,bottom+.02,top-.02,'Volets ternis ORDRE',.095)
                    for k in (.24,.59):
                        yk=bottom+(top-bottom)*k
                        face(i,w0-.17,w0-.013,yk,yk+.035,'Fonte de la halle',.103)
                if (i in (2,4,9,11)) and j==2:
                    # Worn balcony projecting along the real curved shell, not a floating block.
                    bay0,bay1=.08,.92
                    decl=(p(i+bay0,bottom-.07,.42),p(i+bay1,bottom-.07,.42))
                    F.P('Calcaire ombré ORDRE',[p(i+bay0,bottom-.09,.02),p(i+bay1,bottom-.09,.02),
                             decl[1],decl[0]])
                    for h0 in (bottom+.14,bottom+.71):
                        F.cyl('Fonte de la halle',p(i+bay0,h0,.42),p(i+bay1,h0,.42),.037,5,caps=False)
                    for k in (.08,.29,.51,.73,.92):
                        F.cyl('Fonte de la halle',p(i+k,bottom-.08,.42),p(i+k,bottom+.73,.42),.019,4,caps=False)
                    for k in (.22,.76):
                        F.cyl('Acier rouillé',p(i+k,bottom-.45,.04),p(i+k,bottom-.11,.36),.033,5,caps=False)
        if i not in (6,7):
            # Grand soubassement appareillé, coupures de pierre à la taille de chaque travée.
            for k in range(5):
                y=.13+k*.56
                face(i,0,1,y,y+.54,'Calcaire ombré ORDRE' if k%2==0 else 'Calcaire du carrefour',.055)
                face(i,0,1,y+.54,y+.56,'Pierre Épars',.02)
        else:
            face(i,0,1,2.92,3.02,'Bordure granit')
            face(i,0,1,.09,2.92,'Calcaire ombré ORDRE',-.20)
        for y in (.22,3.00,9.25,15.48,h):
            if y<.3 and i in (6,7):
                continue
            r0=.18 if y<h else .32
            r1=.09 if y<h else .19
            thick=.12 if y<h else .34
            face(i,0,1,y,y+thick,'Bordure granit',r0)
            F.P('Calcaire ombré ORDRE',[p(i,y-.05,r1),p(i+1,y-.05,r1),p(i+1,y,r0),p(i,y,r0)])
        if i%2==0:
            for y in (3.4,9.36,15.58):
                face(i,0,.13,y,y+2.91,'Pierre Épars',.055)
        F.P('Zinc de Vesper',[p(i,h+.32,.26),p(i+1,h+.32,.26),p(i+1,h+3.60,-1.62),p(i,h+3.60,-1.62)])
        F.P('Zinc de Vesper',[p(i,h+3.60,-1.62),p(i+1,h+3.60,-1.62),p(i+1,h+4.42,-3.5),p(i,h+4.42,-3.5)])
        F.P('Fonte de la halle',[p(i,h+.34,.275),p(i+.04,h+.34,.275),p(i+.04,h+3.60,-1.605),p(i,h+3.60,-1.605)])
        if i in (1,3,5,7,9,11,13):
            x,_,v=p(i+.5,h,-.51)
            F.box('Pierre Épars',x,h+1.67,v,.83,.97,.67,skip=('bottom',))
            F.box('Vitre sombre',x,h+1.63,v-.351,.53,.70,.033,skip=('bottom','top'))
            for z in (-1,1):
                F.P('Zinc de Vesper',[(x,h+2.48,v-.43),(x+.53*z,h+2.05,v-.43),
                      (x+.51*z,h+2.38,v+.45),(x,h+2.80,v+.45)])
        if i%2==0 and i not in (6,8):
            x,_,v=p(i+.38,h,-2.4)
            y=h+4.55+(i%3)*.36
            F.box('Brique du relais',x,y,v,.62,1.43,.57,skip=('bottom',))
            F.box('Bordure granit',x,y+.75,v,.77,.15,.68,skip=('bottom',))
    F.box('Zinc de Vesper',s,h+4.34,u-.37,2*r-6.70,.17,2.9,skip=('bottom',))
    F.col('rotonde',s,u-r*.24,2*r,r*1.10,h)
    # One large backed ivory cloth, two narrow magenta banners following the curved corner.
    for x,v,w,top,drop,rot,region in ((s,u-depth-.25,5.15,17.74,9.,0,'banniere_ordre'),
             (s-5.0,u-depth+.47,1.57,17.0,7.26,-.37,'banniere_pw'),
             (s+5.0,u-depth+.47,1.57,16.7,7.56,.37,'banniere_pw')):
        F.cyl('Rail acier',(x-w*.54,top+.035,v),(x+w*.54,top+.035,v),.048,6)
        _frayed_cloth(F,region,x,top,v,w,drop,phase=x,rot=rot,material='Enseignes')
    # Brass wall lanterns and bent pipes break the repetition across the plinth.
    for x,v in ((s-3.85,u-depth+.19),(s+3.78,u-depth+.19)):
        F.cyl('Fonte de la halle',(x,5.15,v),(x,4.76,v-.43),.034,5)
        _vieille_lanterne(F,x,4.60,v-.46,.80)
        F.light(x,4.60,v-.48,0xffbc82 if x<s else 0xffd5a5,1.04,14.5)
    # Porte cochère cintrée, arrière en retrait et claveaux saillants.
    depth0=u-depth-.28
    steps=11; spring=1.94; opening=1.065; curve=.78
    def arc(t,rad,yextra=0,v=depth0):
        return (s+rad*math.cos(t),spring+(curve+yextra)*math.sin(t),v)
    def wall_patch(x0,x1,y0,y1,mat,v):
        F.P(mat,[(x0,y0,v),(x1,y0,v),(x1,y1,v),(x0,y1,v)])
    for side in (-1,1):
        xa,xb=sorted((s+side*opening,s+side*(opening+.29)))
        for row in range(5):
            y=.15+row*.36
            wall_patch(xa,xb,y,y+.348,'Calcaire du carrefour' if row%3 else 'Bordure granit',depth0)
        x=s+side*opening
        F.P('Calcaire ombré ORDRE',[(x,.13,depth0),(x,.13,depth0+.19),(x,spring,depth0+.19),(x,spring,depth0)])
    for k in range(steps):
        aa=math.pi*(k+.026)/steps;bb=math.pi*(k+.974)/steps
        m='Bordure granit' if k==steps//2 else ('Calcaire du carrefour' if k%2 else 'Calcaire ombré ORDRE')
        F.P(m,[arc(aa,opening),arc(bb,opening),arc(bb,opening+.29,.20),arc(aa,opening+.29,.20)])
        F.P('Calcaire ombré ORDRE',[arc(aa,opening),arc(bb,opening),arc(bb,opening,0,depth0+.22),arc(aa,opening,0,depth0+.22)])
    F.box('Bordure granit',s,.114,depth0-.29,3.19,.224,1.35,skip=('bottom',))
    for j in range(12):
        x=s-.95+j*.171;q=(x-s)/opening
        y=spring+curve*math.sqrt(max(0,1-q*q))
        F.box('Acier rouillé' if j in (0,11) else 'Fonte de la halle',x,.13+(y-.13)*.5,depth0+.12,.041,y-.13,.055,skip=('bottom',))
    for y in (.46,1.31,1.94):
        F.box('Fonte de la halle',s,y,depth0+.134,2.09,.071,.074)


def _ordre_wings(F):
    """Two mansard blocks physically join the curved stone corner of the headquarters."""
    for side in (-1,1):
        inside=-.50+side*8.34
        outside=side*21.97
        eave0=19.25
        def P(t,y,d=0):
            x=inside+(outside-inside)*t
            u=20.80+2.01*t+(.54 if side<0 else -.25)*math.sin(t*math.pi)+d
            return (x,y,u)
        def panel(a,b,y0,y1,mat,d=0):
            F.P(mat,[P(a,y0,d),P(b,y0,d),P(b,y1,d),P(a,y1,d)])
        n=4
        panel(0,1,0,.53,'Bordure granit',-.045)
        for floor in range(5):
            y=3.0+floor*3.13
            material='Calcaire ombré ORDRE' if floor in (1,3) and side==1 else 'Calcaire du carrefour'
            for i in range(n):
                a,b=i/n,(i+1)/n
                k,m=a+.063,b-.063
                y0,y1=y+.57,y+2.53
                for l,r,lo,hi in ((a,k,y,y+3.13),(m,b,y,y+3.13),(k,m,y,y0),(k,m,y1,y+3.13)):
                    panel(l,r,lo,hi,material)
                panel(k,m,y0,y1,'Fenêtre éclairée' if (i+floor*3+side)%8==0 else 'Vitre sombre',.155)
                for x in (k,m):
                    F.P('Calcaire ombré ORDRE',[P(x,y0,0),P(x,y1,0),P(x,y1,.15),P(x,y0,.15)])
                for yy in (y0,y1):
                    F.P('Calcaire du carrefour',[P(k,yy,0),P(m,yy,0),P(m,yy,.15),P(k,yy,.15)])
                panel(k-.02,m+.019,y0-.067,y0+.018,'Bordure granit',-.105)
                t=(k+m)*.5
                panel(t-.003,t+.003,y0,y1,'Fonte de la halle',.137)
                if i%2==0 and floor in (0,2):
                    panel(k-.017,k-.001,y0+.09,y1-.05,'Volets ternis ORDRE',-.075)
                    panel(m+.001,m+.021,y0+.09,y1-.05,'Volets ternis ORDRE',-.075)
                if floor==2:
                    F.P('Calcaire ombré ORDRE',[P(a+.015,y0-.048,0),P(b-.013,y0-.048,0),
                            P(b-.013,y0-.048,-.57),P(a+.015,y0-.048,-.57)])
                    for yy in (y0+.24,y0+.69):
                        F.cyl('Fonte de la halle',P(a+.015,yy,-.57),P(b-.013,yy,-.57),.028,4,caps=False)
                    for j in range(5):
                        u=a+.027+j*(b-a-.054)/4
                        F.P('Fonte de la halle',[P(u-.0018,y0-.04,-.57),P(u+.0018,y0-.04,-.57),
                                 P(u+.0018,y0+.68,-.57),P(u-.0018,y0+.68,-.57)])
                    s=(a+b)*.5
                    F.cyl('Acier rouillé',P(s,y0-.52,.03),P(s,y0-.075,-.48),.035,5,caps=False)
        # Recessed entry bays and reveals; no open fake route behind the façade.
        for a,b in ((0,.51),(.51,1.)):
            c=(a+b)*.5;u0,u1=c-.049,c+.049
            panel(a,u0,.5,3.0,'Calcaire ombré ORDRE')
            panel(u1,b,.5,3.0,'Calcaire ombré ORDRE')
            panel(u0,u1,2.38,3.0,'Calcaire du carrefour')
            panel(u0,u1,.44,2.38,'Menuiserie',.18)
            for x in (u0,u1):
                F.P('Bordure granit',[P(x,.45,0),P(x,2.38,0),P(x,2.38,.18),P(x,.45,.18)])
            panel(c-.002,c+.002,.44,2.36,'Fonte de la halle',.168)
            for x in (c-.015,c+.015):
                panel(x-.005,x+.005,1.30,1.43,'Acier rouillé',.148)
        for y in (3.,9.26,15.52,eave0):
            F.P('Bordure granit',[P(0,y,-.02),P(1,y,-.02),P(1,y,-.23),P(0,y,-.23)])
            panel(0,1,y-.074,y+.080 if y<eave0 else y+.34,'Bordure granit',-.23)
        for a,b in ((0,.25),(.25,.50),(.50,.75),(.75,1)):
            F.P('Zinc de Vesper',[P(a,eave0+.31,-.23),P(b,eave0+.31,-.23),
                               P(b,eave0+3.65,1.70),P(a,eave0+3.65,1.70)])
            F.P('Zinc de Vesper',[P(a,eave0+3.65,1.70),P(b,eave0+3.65,1.70),
                               P(b,eave0+4.03,4.27),P(a,eave0+4.03,4.27)])
            for j in (.14,.48,.84):
                k=a+j*(b-a)
                F.cyl('Fonte de la halle',P(k,eave0+.38,-.24),P(k,eave0+3.64,1.678),.021,4,caps=False)
            k=(a+b)*.5;x,_,u=P(k,eave0+2.0,.73)
            F.box('Calcaire ombré ORDRE',x,eave0+1.91,u,.94,1.28,.82,skip=('bottom',))
            F.box('Vitre sombre',x,eave0+1.92,u-.434,.66,.82,.047,skip=('bottom',))
            F.box('Bordure granit',x,eave0+1.48,u-.39,.87,.104,.28,skip=('bottom',))
            F.P('Zinc de Vesper',[(x-.53,eave0+2.52,u-.48),(x,eave0+2.94,u-.48),
                                 (x+.53,eave0+2.52,u-.48),(x+.54,eave0+2.59,u+.41)])
            xc,_,uc=P(k-.044,eave0+4.25,2.7)
            F.box('Brique du relais',xc,eave0+4.49+(a%1)*.52,uc,.64,1.35,.67,skip=('bottom',))
            F.box('Bordure granit',xc,eave0+5.23+(a%1)*.52,uc,.77,.13,.78,skip=('bottom',))
        for a,b in ((0,.5),(.5,1.)):
            xa,_,ua=P(a,0);xb,_,ub=P(b,0)
            F.col('Aile de la préfecture',(xa+xb)/2,(ua+ub)/2+.85,abs(xb-xa)+.18,2.52,eave0)
        # Curtain on the wing, mounted from the eave rather than appearing out of a window.
        t=.49 if side<0 else .60;x,_,u=P(t,17.41,-.09)
        F.cyl('Fonte de la halle',(x-.93,17.41,u),(x+.93,17.41,u),.035,6,caps=False)
        _frayed_cloth(F,'banniere_pw',x,17.37,u-.135,1.62,5.63,phase=side,rot=.09*side,material='Enseignes')
        for q in (.05,.93):
            x,_,u=P(q,0,-.013)
            F.cyl('Acier rouillé',(x,.13,u),(x,eave0-.14,u),.042,5)
            for yy in (3.15,9.25,15.60):
                F.cyl('Fonte de la halle',(x,yy,u+.09),(x,yy,u-.04),.028,5)


def _ordre_gate(S):
    # Capital of the side street: jambs outside the 14 m gap and a readable header.
    u=20.25
    for x in (-7.68,7.68):
        S.box('Béton barrière',x,.42,u,1.08,.84,1.56,skip=('bottom',))
        S.box('Fonte de la halle',x,3.47,u,.47,6.16,.64,skip=('bottom',))
        for d in (-.25,.25):
            S.box('Acier rouillé',x+d,3.58,u,.079,6.33,.79,skip=('bottom',))
        S.col('Portique du Carrefour',x,u,1.08,1.56,6.65)
    S.box('Fonte de la halle',0,6.04,u,16.15,.84,.86)
    for y in (5.66,6.40):
        S.box('Rail acier',0,y,u-.49,16.02,.105,.14)
    for x in range(-7,8):
        S.cyl('Acier rouillé',(x-.45,5.73,u-.487),(x+.45,6.38,u-.487),.04,4,caps=False)
    # Deux panneaux boulonnés : emblème indépendant, texte sans coupe et liseré patiné.
    for x,w in ((-5.45,3.55),(1.72,10.48)):
        S.box('Fonte noire',x,6.34,u-.51,w,1.67,.17,skip=('back',))
        for y in (5.54,7.14):
            S.box('Acier rouillé',x,y,u-.612,w-.08,.065,.09,skip=('back',))
        for dx in (-w/2+.065,w/2-.065):
            S.box('Rail acier',x+dx,6.34,u-.618,.055,1.54,.085,skip=('back',))
    S.g.quad_uv('Pochoir contrôlé ORDRE',
        [S.W(-6.19,5.585,u-.603),S.W(-4.71,5.585,u-.603),
         S.W(-4.71,7.09,u-.603),S.W(-6.19,7.09,u-.603)],(0,0,1,1))
    S.sign('Enseignes','zone_controlee',1.72,6.34,u-.606,10.22,1.53,back=False)
    for x,k in ((-4.92,0xffb775),(4.92,0xffdcc6)):
        kit.floodlight(S,x,7.51,u-.48,n=2)
        S.box('Fonte de la halle',x,7.20,u-.41,.30,.15,.29,skip=('bottom',))
        S.light(x,7.46,u-.66,k,1.56,19)


def _ordre_link_depth(S):
    # A recessed utility bridge joins two buildings beyond the control gate.
    # No legs or collision under the street axis: clearance ~7.6 m.
    u=29.25;y=8.15
    for v in (u-.77,u+.77):
        S.box('Fonte de la halle',0,y,v,14.18,.44,.17,skip=('bottom',))
        S.box('Acier rouillé',0,y+1.33,v,14.16,.102,.10,skip=('top','bottom'))
        for i in range(10):
            x=-7.02+i*1.404
            S.cyl('Acier rouillé',(x,y+.19,v),(x,y+1.29,v),.036,5,caps=False)
            S.cyl('Fonte de la halle',(x,y+.21,v),(x+1.4,y+1.25,v),.034,5,caps=False)
    S.box('Zinc de Vesper',0,y+.04,u,14.11,.16,1.66,skip=('top',))
    for x in (-7.05,7.05):
        S.box('Calcaire ombré ORDRE',x,y-.22,u,.485,1.40,1.95,skip=('bottom',))
        F0=x- math.copysign(.34,x)
        S.cyl('Fonte de la halle',(x,y-.95,u),(F0,y-.20,u),.081,6)
    for x,u0,color in ((-6.57,27.50,0xffd0a6),(6.57,34.65,0xffb875)):
        side=-math.copysign(1,x)
        S.cyl('Fonte de la halle',(x-side*.47,5.08,u0),(x,4.76,u0),.04,5)
        _vieille_lanterne(S,x,4.58,u0,.72)
        S.light(x,4.54,u0,color,1.12,12.5)


def _ordre_ivy(F):
    # Cut-out texture saves leaf geometry; strips bend with their wall and are not collidable.
    for side,u,top,w,h in ((-1,-14.5,15.7,1.88,5.52),(-1,-10.48,12.1,.86,5.23),
                          (-1,4.10,13.8,1.25,4.46),(1,8.86,14.4,1.53,5.40),(1,-14.63,10.5,1.18,3.98)):
        x=side*21.83;inside=-side
        for j in range(3):
            y1=top-j*.39;v=u+(j-1)*w*.36;d=w*(.53+.12*j)
            y0=y1-h*(.79+.1*j)
            F.g.quad_uv('Lierre des ateliers',[F.W(x,y0,v-d*.53),F.W(x+inside*.085,y0+.18,v+d*.42),
                              F.W(x+inside*.06,y1,v+d*.50),F.W(x,y1-.31,v-d*.48)],(0,0,1,1))
    # Two hanging bunches on the stone corner, hugging the side of individual bays.
    for x,u,top in ((-6.82,17.90,15.2),(5.72,17.42,12.9)):
        for j in range(2):
            h=3.1+j*.72; v=u-j*.08; w=.78+j*.48
            F.g.quad_uv('Lierre des ateliers',[F.W(x-w*.45,top-h,v-.12),F.W(x+w*.5,top-h+.15,v-.26),
                          F.W(x+w*.46,top,v-.08),F.W(x-w*.46,top-.17,v+.08)],(0,0,1,1))


def _ordre_watch(F,x,u,i):
    # Mirador de préfabrication : quatre pieds ancrés, croisillons et cabine en débord.
    # Le mirador adjacent à la sortie domine son portique ; l'autre reste plus bas.
    h,hw=(7.85,1.15) if i==0 else (6.70,1.12)
    corners=((-hw,-hw),(hw,-hw),(hw,hw),(-hw,hw))
    for a,b in corners:
        F.box('Béton reprise Épars',x+a,.13,u+b,.36,.25,.36,skip=('bottom',))
        F.box('Fonte de la halle',x+a,h*.5+.14,u+b,.16,h-.21,.17,skip=('bottom','top'))
    for k in range(3):
        y=.32+k*(h-.32)/3
        top=.32+(k+1)*(h-.32)/3
        for j,(a,b) in enumerate(corners):
            c,d=corners[(j+1)%4]
            F.cyl('Fonte de la halle',(x+a,y,u+b),(x+c,y,u+d),.057,4,caps=False)
            F.cyl('Acier rouillé',(x+a,y+.13,u+b),(x+c,top-.12,u+d),.044,4,caps=False)
            if j in (0,1):
                F.cyl('Acier rouillé',(x+c,y+.13,u+d),(x+a,top-.12,u+b),.032,4,caps=False)
    for dx in (-.88,-.43):
        F.cyl('Rail acier',(x+dx,.15,u+hw+.07),(x+dx,h+.24,u+hw+.07),.026,5,caps=False)
    for k in range(int(h/.32)):
        y=.32+k*.32
        F.cyl('Rail acier',(x-.87,y,u+hw+.07),(x-.44,y,u+hw+.07),.018,4,caps=False)
    F.box('Fonte noire',x,h-.025,u,2.77,.24,2.77,skip=('top',))
    F.box('Zinc de Vesper',x,h+.24,u,2.59,.49,2.59,skip=('bottom','top'))
    for k in (-1,1):
        for dx in (-1,1):
            F.box('Fonte de la halle',x+dx*1.23,h+1.06,u+k*1.22,.11,1.64,.11,skip=('bottom','top'))
        F.box('Verre Épars froid' if k<0 else 'Vitre sombre',x,h+.97,u+k*1.215,2.39,.86,.06)
        F.box('Vitre sombre',x+k*1.215,h+.97,u,.06,.86,2.39)
        for q in (-.66,0,.66):
            F.box('Fonte de la halle',x+q,h+.97,u+k*1.261,.045,.93,.055,skip=('bottom','top'))
            F.box('Fonte de la halle',x+k*1.26,h+.97,u+q,.055,.93,.046,skip=('bottom','top'))
        F.box('Rail acier',x,h+.55,u+k*1.27,2.46,.07,.07,skip=('bottom',))
    # Toit plié, casquette et mâtereau distincts pour rompre le profil des deux cabines.
    yr=h+1.48
    for p0,p1 in ((-1.54,.18),(.18,1.53)):
        y0=yr+(.23 if p0==.18 else 0);y1=yr+(.23 if p1==.18 else 0)
        F.P('Zinc de Vesper',[(x-1.56,y0,u+p0),(x+1.56,y0,u+p0),
                             (x+1.56,y1,u+p1),(x-1.56,y1,u+p1)])
    F.box('Fonte noire',x,yr-.035,u-1.48,3.05,.14,.12,skip=('bottom',))
    # Platine et bras orientés vers le carrefour, câblage sous la casquette.
    ly=h+2.18
    _camera(F,x+1.10,yr,u-1.57)
    F.box('Acier rouillé',x,ly-.28,u-1.3,1.50,.095,.16,skip=('bottom',))
    for q in (-.50,.50):
        F.cyl('Rail acier',(x+q,yr,u-1.35),(x+q,ly-.24,u-1.37),.038,5,caps=False)
    kit.floodlight(F,x,ly-.05,u-1.34,n=3)
    F.light(x,ly,u-1.54,0xffcb96 if i else 0xffe1b5,2.10 if i else 2.37,25)
    kit.cable_run(F,[(x+.17,ly-.14,u-1.41),(x+.54,yr-.17,u-1.38),(x+1.18,h+.25,u-1.28)],r=.019)
    ax=x+(1.08 if i==0 else -.94);antenna=3.10 if i==0 else 1.65
    F.cyl('Rail acier',(ax,yr+.03,u+.84),(ax,yr+antenna,u+.84),.038,5,caps=False)
    for r in range(2 if i==0 else 1):
        ay=yr+antenna-.30-r*.77
        F.cyl('Fonte de la halle',(ax-.64,ay,u+.84),(ax+.64,ay,u+.84),.029,5,caps=False)
    F.col('Mirador du Carrefour',x,u,2.78,2.78,h+1.62)


def _ordre_streetpost(F,x,u):
    F.box('Bordure granit',x,.13,u,.72,.26,.72,skip=('bottom',))
    F.cyl('Fonte de la halle',(x,.21,u),(x,5.83,u),.12,8,r2=.073)
    F.cyl('Acier rouillé',(x,4.51,u),(x+.86,5.15,u),.073,6)
    F.cyl('Acier rouillé',(x,5.40,u),(x-.72,5.60,u+.21),.072,6)
    _camera(F,x+.86,5.11,u-.16);_camera(F,x-.73,5.54,u+.09,yaw=-.48)
    F.box('Fonte de la halle',x,.80,u+.03,.31,.73,.32,skip=('bottom',))
    F.box('Fonte de la halle',x,2.70,u+.03,1.69,2.50,.11)
    F.sign('Enseignes','banniere_ordre',x,2.70,u-.048,1.48,2.33,back=False)
    F.box('Fonte de la halle',x,1.30,u+.022,1.69,.64,.12)
    F.sign('Enseignes','affiche_ordre',x,1.30,u-.051,1.52,.524,back=False)
    F.col('Poteau de contrôle ORDRE',x,u,1.72,.47,5.85)
    _vieille_lanterne(F,x-.67,5.41,u+.18,.79)
    F.light(x-.67,5.41,u+.18,0xffbc73,1.3,15.0)


def _ordre_supplies(F):
    x,u=-4.95,-18.00
    F.cyl('Fonte de la halle',(x,.073,u),(x,.17,u),.365,12)
    F.cyl('Acier rouillé',(x,.13,u),(x,.75,u),.325,12,caps=False)
    F.cyl('Fonte de la halle',(x,.75,u),(x,.83,u),.353,12,caps=False)
    for k in range(11):
        t=k*math.tau/11;xx=x+.322*math.cos(t);v=u+.322*math.sin(t)
        F.cyl('Rail acier',(xx,.17,v),(xx,.77,v),.023,4,caps=False)
    for k in range(5):
        t=k*math.tau/5
        F.cyl('Bois caisse',(x,.68,u),(x+.27*math.cos(t),.80,u+.26*math.sin(t)),.073,5)
        # Une silhouette de flamme fine et ouverte, pas de boule blanche.
        xx=x+.115*math.cos(t);zz=u+.115*math.sin(t)
        for size,mat in ((1.,'Flamme du carrefour'),(.49,'Braise du carrefour')):
            ww=(.105+.018*(k%2))*size;hh=(.24+.055*k)*size
            for ang in (t,t+math.pi*.5):
                cs,sn=math.cos(ang),math.sin(ang)
                F.P(mat,[(xx-ww*cs,.75,zz-ww*sn),(xx+ww*cs,.75,zz+ww*sn),
                         (xx+ww*.47*cs,.75+hh*.6,zz+ww*.47*sn),
                         (xx+ww*.23,.75+hh,zz-ww*.23)])
    F.light(x,1.04,u,0xff883a,1.32,11)
    F.col('brasero',x,u,.75,.75,.89)
    _bench(F,-7.00,-17.65,.21)
    F.col('banc',-7.00,-17.65,1.89,1.00,.9)
    F.P('Toile rose',[(-7.12,.071,-18.77),(-6.19,.079,-18.94),(-5.79,.070,-18.54),(-6.70,.107,-18.20)])
    for x,u in ((-10.20,-16.55),(9.6,-13.7),(12.40,-16.16)):
        kit.jersey(F,x,u,rot=.14)
        F.col('Barrière latérale du Carrefour',x,u,2.18,.79,.80)
    for x,u in ((-12.8,-17.7),(10.7,-16.6)):
        _epars_crate(F,x,.061,u,.96,.85,.67,.09,wood=True)
        F.col('Caisse du Carrefour',x,u,1.09,.98,.72)
    kit.cable_run(F,[(10.82,.085,-16.35),(10.14,.085,-15.99),(9.01,.087,-16.65),
                      (8.57,.087,-17.47),(8.64,.087,-18.09)],r=.030)


def _ordre_abords(F):
    """Objets lourds en bord de chaussée ; marques d’usage légères dans l’espace libre."""
    for x,u,sig in ((-6.02,-13.21,1),(8.78,-15.31,-1),(-9.45,-11.33,1)):
        F.box('Béton reprise Épars',x,.105,u,1.22,.21,.56,skip=('bottom',))
        for d in (-.39,.39):
            F.cyl('Fonte de la halle',(x+d,.11,u),(x+d,.68,u),.062,6)
            F.box('Acier rouillé',x+d,.60,u,.19,.085,.23,skip=('bottom',))
        F.box('Contreventement naval',x,.47,u,1.15,.18,.115,rot=.09*sig,skip=('bottom',))
        F.box('Acier rouillé',x,.357,u,1.13,.078,.152,rot=.09*sig)
        F.col('Chicane latérale du Carrefour',x,u,1.24,.60,.69)
    # Joints et grilles au ras du sol ; pas de collision ajoutée.
    for x,u0,u1 in ((-4.25,-21.95,-15.02),(5.09,-21.95,-15.37),(-5.96,-11.5,-8.05),(8.19,-9.6,-7.3)):
        for y,material in ((.046,'Bordure granit'),(.066,'Fonte de la halle')):
            width=.20 if y<.05 else .135
            F.box(material,x,y,(u0+u1)/2,width,.020,u1-u0,skip=('bottom',))
        for i in range(math.floor((u1-u0)*4)):
            v=u0+.12+i*.25
            F.P('Rail acier',[(x-.065,.079,v),(x+.065,.079,v+.009),(x+.065,.079,v+.034),(x-.065,.079,v+.025)])
    # Caisses cerclées, toile froissée et miettes près du mur, distinguables depuis l'entrée.
    for i,(x,u) in enumerate(((-7.20,-15.25),(7.59,-15.32),(-11.0,-13.8))):
        _epars_crate(F,x,.059,u,.76,.83,.50,.1-.09*i,wood=i!=1)
        F.col('Caisse latérale du Carrefour',x,u,.89,.98,.54)
        if i==0:
            _epars_crate(F,x-.07,.559,u+.01,.60,.62,.34,-.14,wood=False)
        _ordre_debris(F,x+.48,u-.62,.71,719+i)
    rng=random.Random(741)
    for x,u in ((-6.4,-16.3),(-4.83,-20.4),(6.09,-18.48),(10.28,-13.3),(-9.24,-12.1)):
        for j in range(13):
            v=x+rng.uniform(-.88,.88);w=u+rng.uniform(-.85,.85)
            h=rng.uniform(.09,.17)
            F.P(('Gravats','Pierre Épars','Contreventement naval')[j%3],
                [(v,.063,w),(v+h,.071,w+.025),(v+h*.42,.071,w+h*.82)])
    # Store-front on the east edge, anchored to the historic facade and clear of the intersection.
    for x,u0,u1 in ((-21.92,-19.95,-9.0),(21.89,-21.18,-10.0)):
        side=1 if x<0 else -1
        for u in (u0+.25,(u0+u1)/2,u1-.25):
            F.cyl('Fonte de la halle',(x,3.54,u),(x+side*1.35,4.35,u),.054,5)
            F.cyl('Acier rouillé',(x,4.56,u),(x+side*1.35,4.35,u),.044,5)
        for k in range(5):
            a=u0+k*(u1-u0)/5;b=u0+(k+1)*(u1-u0)/5
            F.P('Zinc de Vesper',[(x,4.57,a),(x+side*1.35,4.34,a),(x+side*1.35,4.34,b),(x,4.57,b)])
        F.box('Fonte de la halle',x+side*1.36,4.33,(u0+u1)/2,.094,.105,u1-u0,skip=('bottom',))
        F.box('Acier rouillé',x,3.50,(u0+u1)/2,.133,.16,u1-u0,skip=('bottom',))


def _ordre_projecteurs_bas(F):
    # The smaller wall-wash stations are fixed onto the existing concrete walls.
    # Their position is also used to bake the bounced light on the wet road.
    for x,k,mat in ((-11.65,0xffa66b,'Fresnel ambre AEGIS'),(11.65,0xffdbb3,'Fresnel ivoire AEGIS')):
        u=8.67
        F.box('Fonte de la halle',x,3.04,u,.31,.16,.31)
        F.cyl('Acier rouillé',(x,3.04,u),(x,3.24,u-.36),.048,6)
        F.box('Fonte noire',x,3.26,u-.40,.66,.31,.33)
        F.box('Rail acier',x,3.38,u-.482,.68,.058,.27,skip=('bottom',))
        F.P(mat,[(x-.251,3.155,u-.573),(x+.251,3.155,u-.573),
                   (x+.257,3.37,u-.565),(x-.257,3.37,u-.565)])
        F.light(x,3.22,u-.589,k,1.78,15.2)
        kit.cable_run(F,[(x+.19,3.26,u-.39),(x+.34,3.16,u-.17),(x+.43,2.38,u-.04),
                        (x+.42,.29,u-.021),(x+.53,.12,u-.09)],r=.019)


def _ordre_chaussée(F):
    # Drained runoff across the central crossing leaves streaks and isolated cobbles.
    # This stays below the water silhouettes and doesn't move the authored crossing.
    rng=random.Random(74104)
    for k in range(13):
        x=-9.2+k*1.50;u=-11.80+rng.uniform(-1.70,1.30)
        body=rng.uniform(.49,.91);span=rng.uniform(1.0,2.1)
        F.P('Reprise sombre ORDRE',[(x-body*.45,.055,u-span*.46),
             (x+body*.54,.055,u-span*.42),(x+body*.38,.055,u+span*.49),
             (x-body*.55,.055,u+span*.36)])
    # Flush repair slabs and chips along each kerb. Buildings and combat navigation remain unchanged.
    for x,u,w,d,mat in ((-9.78,-15.0,1.53,4.52,'Reprise pierre ORDRE'),
                        (8.31,-13.02,1.32,3.75,'Reprise pierre ORDRE'),
                        (9.30,1.8,1.09,3.75,'Reprise pierre ORDRE'),
                        (-4.2,-3.3,1.48,2.27,'Reprise sombre ORDRE'),
                        (4.32,3.35,1.81,2.23,'Reprise sombre ORDRE')):
        F.P(mat,[(x-w*.5,.054,u-d*.46),(x+w*.49,.054,u-d*.5),
                 (x+w*.4,.054,u+d*.48),(x-w*.43,.054,u+d*.51)])
    for k in range(9):
        x=-6+k*1.4
        if k not in (2,7):
            F.P('Peinture calcaire ORDRE',[(x+.023,.064,-7.42),(x+.62,.064,-7.35),
                 (x+.485,.064,-6.75),(x+.082,.064,-6.67)])
        if k in (0,3,4,8):
            F.P('Peinture calcaire ORDRE',[(x+.064,.064,-9.41),(x+.652,.064,-9.37),
                 (x+.547,.064,-8.86),(x+.107,.064,-8.77)])


def _ordre_debris(F,s,u,r,seed,heavy=False):
    """Enrobé fracturé, granulat et pierre, avec chants cassés plutôt que blocs empilés."""
    rng=random.Random(seed)
    for i in range(14 if heavy else 8):
        t=rng.random()*math.tau
        dist=r*(.23+.72*rng.random())
        x,v=s+dist*math.cos(t),u+dist*math.sin(t)
        size=rng.uniform(.09,.34) if i>=4 else r*rng.uniform(.19,.34)
        n=5;h=size*rng.uniform(.17,.61)
        rim=[];base=[];cap=[]
        for j in range(n):
            angle=t+math.tau*j/n
            k=rng.uniform(.68,1.07)
            dx=size*k*math.cos(angle);dv=size*k*.61*math.sin(angle)
            base.append((x+dx*.84,.052,v+dv*.89))
            rim.append((x+dx,.065+h*rng.uniform(.44,.67),v+dv))
            cap.append((x+dx*.69,.075+h*rng.uniform(.72,1.17),v+dv*.77))
        mat=('Gravats','Reprise pierre ORDRE','Reprise sombre ORDRE')[i%3]
        for j in range(n):
            k=(j+1)%n
            F.P('Béton reprise Épars' if i%3!=2 else 'Reprise sombre ORDRE',[base[j],base[k],rim[k],rim[j]])
            F.P(mat,[rim[j],rim[k],cap[k],cap[j]])
            F.P(mat,[(x,.076+h*.95,v),cap[j],cap[k]])
    if heavy:
        # Même emprise physique que le tas d’origine.
        F.col('gravats',s,u,r*1.3,r*1.3,1.1)
        for j in range(3):
            off=(j-1)*r*.29
            kit.cable_run(F,[(s+off,.09,u+.05),(s+off+.25,.16,u-.32),(s+off+.19,.10,u-.56)],
                          r=.015,mat='Acier rouillé')


def _ordre_wet(F):
    # Une seule lame très peu épaisse, masquée : l’eau suit les pentes et
    # les caniveaux, et les pavés restent lisibles sous le ciel reflété.
    F.g.quad_uv('Filigrane de pluie',[F.W(-18.7,.072,-21.8),F.W(18.7,.072,-21.8),
                                      F.W(18.7,.072,21.7),F.W(-18.7,.072,21.7)],(0,0,1,1))


def _twall(F, s, u, ordre=False):
    F.box('Béton sombre ORDRE',s,1.96,u+.005,1.69,3.02,.31,skip=('bottom',))
    # Talon incliné monobloc : les panneaux s'appuient visuellement sur la chaussée.
    a,b=s-.845,s+.845
    F.P('Béton sombre ORDRE',[(a,.43,u-.55),(b,.43,u-.55),(b,1.08,u-.158),(a,1.08,u-.158)])
    for x in (a,b):
        F.P('Béton barrière',[(x,.43,u-.55),(x,1.08,u-.158),(x,.43,u-.158)])
    F.box('Béton barrière',s,.235,u+.025,1.69,.39,1.15,skip=('bottom',))
    F.box('Acier rouillé',s,3.473,u,1.62,.092,.47,skip=('bottom',))
    for d in (-.71,.71):
        F.box('Béton Épars',s+d,.42,u-.07,.13,.51,.51,skip=('bottom',))
        F.box('Fonte de la halle',s+d,1.71,u-.172,.042,2.93,.031,skip=('bottom',))
    if ordre:
        F.g.quad_uv('Pochoir contrôlé ORDRE',
            [F.W(s-.64,.74,u-.185),F.W(s+.64,.74,u-.185),
             F.W(s+.64,3.19,u-.185),F.W(s-.64,3.19,u-.185)],(0,0,1,1))


def _camera(F, s, y, u, yaw=0.0):
    F.box('Fonte noire', s, y, u, .18, .16, .42, rot=yaw)
    F.box('Vitre sombre', s, y, u - .22, .12, .1, .02, rot=yaw)
    F.cyl('Fonte noire', (s, y + .08, u + .1), (s, y + .3, u + .1), .025, 5)


def _bench(F, s, u, rot):
    F.box('Bois caisse', s, .46, u, 1.7, .06, .45, rot=rot)
    F.box('Bois caisse', s, .8, u + .2, 1.7, .32, .05, rot=rot)
    for d in (-.7, .7):
        F.box('Fonte noire', s + d * math.cos(rot), .23, u - d * math.sin(rot), .06, .46, .45, rot=rot)


def _hedgehog(F, s, u, rot):
    for i in range(3):
        a = rot + i * math.pi / 3
        F.box('Acier rouillé', s, .6, u, 1.8, .14, .14, rot=a)
    for i in range(3):
        a = rot + i * math.pi * 2 / 3
        F.cyl('Acier rouillé', (s, 0, u), (s + math.cos(a) * .8, 1.1, u + math.sin(a) * .8), .07, 4)


def _burnt_car(F, s, u, rot):
    """Berline calcinée : caisse, pavillon affaissé, vitres vides, jantes sans pneus."""
    F.box('Carrosserie brûlée', s, .62, u, 1.8, .6, 4.3, rot=rot)
    F.box('Carrosserie brûlée', s, 1.12, u + .2, 1.6, .5, 2.2, rot=rot)
    F.box('Rouille', s, .95, u - 1.5, 1.7, .08, 1.0, rot=rot)
    for a in (-.8, .8):
        for b in (-1.35, 1.35):
            x = s + a * math.cos(rot) + b * math.sin(rot)
            z = u - a * math.sin(rot) + b * math.cos(rot)
            F.cyl('Roues de secours Vesper', (x - .1, .32, z), (x + .1, .32, z), .3, 10)
    F.blob('Gravats', s + .9, .1, u + 1.6, .5, .12, .4, n=6)


# ── Zone 8 · Place de la résistance ───────────────────────────────────────────────────────────
def zone8(g):
    """Place plantée : entrée au fond, sortie devant vers HELIX, rue de ravitaillement à gauche.
    Statue de la résistance au drapeau PW sur socle « RÉSISTANCE », bougies et fleurs, arbres d'automne,
    tentes kaki de l'état-major, bannières PW. Axe s = 0 et abords des combats laissés libres."""
    F = frame(g, 8)
    rng = random.Random(81)
    shell(F, W=H, back=[(-LINK, LINK)], front=[(-LINK, LINK)], left=[(-EXPLO, EXPLO)], seed=81, ivy=(.3, .3))
    kit.street(F,-H,H,-H,H,sidewalk=SIDEWALK,puddles=0,surface='Pavés du carrefour')
    F.g.quad_uv('Filigrane de pluie',[F.W(-18.7,.073,-21.8),F.W(18.7,.073,-21.8),
                                      F.W(18.7,.073,21.7),F.W(-18.7,.073,21.7)],(0,0,1,1))
    for side in (-1,1):
        for u in (-15.0,-6.0,3.8):
            x=side*12.3
            F.box('Bordure granit',x,.067,u,.21,.03,3.5,skip=('bottom',))
    link_street(F, 'front', W=H, seed=83)
    side_street(F, 'left', W=H, seed=84)
    _statue(F, -7.0, 14.5, rng)
    # arbres d'automne en bordure
    for s_, u in ((-18.5, -16.0), (-18.0, -4.0), (-18.5, 15.0), (18.0, 15.5), (18.5, 4.5), (-6.0, 18.5), (8.0, 19.0), (18.6, -9.0)):
        _tree(F, s_, u, rng)
    # tentes kaki de l'état-major
    _staff_tent(F, 15.0, -3.0, rng, map_table=True)
    _staff_tent(F, 15.0, 8.5, rng)
    _staff_tent(F, -15.5, -12.0, rng, map_table=True, face=1)
    for s_,u,n in ((9.,-15.5,3),(-9.,-18.,2)):
        for j in range(n):
            x=s_+(j-(n-1)/2)*1.05
            _epars_crate(F,x,.052,u,.96,.78,.62,.09*j)
            if j==0:
                _epars_crate(F,x+.04,.672,u+.04,.81,.70,.51,-.08)
        F.col('Ravitaillement de la place',s_,u,n*1.05,1.06,1.23)
    for s_, u in ((-8.0, -15.0), (10.5, -12.0), (9.5, 12.0)):
        _epars_crate(F,s_,.053,u,1.0,.66,.60,.13)
        F.col('caisse', s_, u, 1.1, .8, .62)
    # Fronts de camp resserrés par des postes spécialisés, de part et d'autre du passage.
    _resistance_awning(F,-11.65,-9.6,4.1,7.9,1,radio=True)
    _resistance_awning(F,11.9,-12.1,4.6,8.0,-1,radio=False)
    _resistance_cache(F,-14.5,2.1,1)
    _resistance_cache(F,13.4,2.95,-1)
    # grandes bannières PW sur les façades
    for s_, u in ((-H + .3, -10.0), (-H + .3, 9.0), (H - .3, -12.0), (H - .3, 12.5)):
        rot=math.pi/2 if s_<0 else -math.pi/2
        k=1 if s_<0 else -1
        face=s_+k*.17
        F.cyl('Fonte de la halle',(face,11.52,u-1.72),(face,11.52,u+1.72),.043,5,caps=False)
        for q in (-1.48,1.48):
            F.cyl('Acier rouillé',(s_-k*.29,11.67,u+q),(face,11.52,u+q),.032,5,caps=False)
        _frayed_cloth(F,'banniere_pw',face,11.50,u,3.10,5.75,phase=u,rot=rot,material='Enseignes',steps=12,rows=2)
    for u in (-12.0, 0.0, 12.0):
        kit.string_lights(F, (-H + .3, 6.8, u), (H - .3, 7.2, u + 5), sag=1.3, n=22)
    for s_, u in ((-9.35, -8.7), (9.35, -8.7), (-12.35, 7.8), (9.35, 8.7)):
        _epars_lamppost_resistance(F,s_,u)
    _leaves(F, -H + 1, H - 1, -21, 21, 260, rng, mats=('Feuillage orange', 'Feuillage or', 'Feuillage automne'))


def _resistance_awning(F,s,u,w,d,side,radio=False):
    """Deux postes ouverts : liaison radio/carte devant le monument et distribution de vivres."""
    half=w*.5;l=d*.5
    inner=s+side*half;outer=s-side*half
    mat='Toile camp Résistance' if radio else 'Toile camp huilée'
    def p(i,v):
        x=outer+(inner-outer)*i
        yy=3.0-.52*i+.13*math.sin(math.pi*i)-.095*math.sin(math.pi*v)**2
        yy+=.055*math.sin(v*math.tau*5)*math.sin(math.pi*i)
        return (x,yy,u-l+2*l*v)
    # Continuous sewn panels drape across three rafters; front and corners are anchored.
    for j in range(12):
        v0,v1=j/12,(j+1)/12
        for k in range(4):
            i0,i1=k/4,(k+1)/4
            F.P(mat,[p(i0,v0),p(i0,v1),p(i1,v1),p(i1,v0)])
        q0,q1=p(1,v0),p(1,v1)
        if j not in (2,9):
            F.P(mat,[q0,q1,(q1[0],q1[1]-.15+(j%3)*.016,q1[2]),(q0[0],q0[1]-.18,q0[2])])
    for q in (-l+.18,0,l-.18):
        for x,h in ((outer,2.99),(inner,2.47)):
            F.box('Bordure granit',x,.067,u+q,.28,.13,.29,skip=('bottom',))
            F.cyl('Fonte de la halle',(x,.11,u+q),(x,h,u+q),.055,6,caps=False)
            F.col('Pied de marquise Résistance',x,u+q,.29,.29,h)
        F.cyl('Rail acier',(outer,2.98,u+q),(inner,2.46,u+q),.039,6,caps=False)
        F.cyl('Acier rouillé',(inner,1.91,u+q),(inner-side*.57,2.53,u+q),.028,5,caps=False)
    F.cyl('Fonte noire',(inner,2.45,u-l),(inner,2.45,u+l),.043,6,caps=False)
    F.cyl('Fonte noire',(outer,2.98,u-l),(outer,2.98,u+l),.049,6,caps=False)
    if radio:
        # Protected topographic board faces the player's approach, not the rear of the stand.
        bz=u+.85;bx=s-side*.49
        F.box('Bois caisse',bx,1.56,bz,2.66,1.55,.10,skip=('back',))
        F.sign('Enseignes','plan_paris',bx,1.57,bz-.057,2.51,1.36,back=False)
        for dx in (-1.21,1.21):
            F.cyl('Rail acier',(bx+dx,.076,bz),(bx+dx,2.59,bz),.040,5,caps=False)
        F.col('Panneau de liaison Résistance',bx,bz,2.70,.30,2.35)
        _resistance_desk(F,s-side*.35,u-1.22,True)
        kit.cable_run(F,[(s-.42,.84,u-1.12),(s-.91,.69,u-1.05),(s-.97,.20,u-.80),
                         (s-1.03,.095,u+.55),(s-1.65,.098,u+.90)],r=.019)
    else:
        _resistance_desk(F,s-side*.31,u-.67,False)
        for j in range(4):
            x=s+(j%2-.5)*.98;z=u+1.45+(j//2)*.84
            _epars_crate(F,x,.055,z,.86,.75,.56,.11-j*.07,compact=True)
        F.col('Réserve vivres Résistance',s,u+1.85,1.89,1.62,.65)
    # Tubular luminaire at the actual rafter, the only new dynamic source on each frontage.
    x=s+side*.63;z=u-.86;ly=2.41
    F.box('Fonte de la halle',x,ly+.045,z,.18,.11,1.20,skip=('bottom',))
    warm='Fresnel ambre AEGIS' if radio else 'Fresnel ivoire AEGIS'
    F.P(warm,[(x-.065,ly,z-.55),(x+.065,ly,z-.55),(x+.065,ly,z+.55),(x-.065,ly,z+.55)])
    kit.cable_run(F,[(x,ly+.06,z+.61),(x,2.64,z+.84),(inner,2.44,z+.87),(inner,2.40,u+l-.19)],r=.014)
    F.light(x,ly,z,0xffbd80 if radio else 0xffe6bc,1.34 if radio else 1.17,11.5)


def _resistance_desk(F,s,u,radio):
    F.box('Bois caisse',s,.824,u,2.62,.077,.83,skip=('bottom',))
    for x in (-1.13,1.13):
        for z in (-.31,.31):
            F.cyl('Fonte noire',(s+x,.064,u+z),(s+x,.81,u+z),.039,5,caps=False)
        F.cyl('Rail acier',(s+x,.24,u-.34),(s+x,.24,u+.34),.023,5,caps=False)
    F.col('Table de camp Résistance',s,u,2.65,.88,.87)
    if radio:
        for i in range(2):
            x=s-.78+i*.34
            F.box('Fonte de la halle',x,.924,u+.14,.29,.18,.34,skip=('bottom',))
            F.P('Fresnel ambre AEGIS',[(x-.116,.90,u-.035),(x+.114,.90,u-.035),(x+.114,.938,u-.035),(x-.116,.938,u-.035)])
            F.cyl('Rail acier',(x+.095,.98,u+.26),(x+.117,1.30+i*.16,u+.255),.014,5,caps=False)
        F.box('Fonte noire',s+.46,.884,u,.65,.043,.48,skip=('bottom',))
        F.box('Fonte de la halle',s+.46,1.091,u+.185,.65,.43,.048,skip=('bottom',))
        F.sign('Écran rose','plan_paris',s+.46,1.09,u+.155,.56,.36,back=False)
    else:
        for j in range(3):
            _epars_crate(F,s+.78-j*.76,.87,u,.56,.35,.30,.043*j,wood=True,compact=True)
        for j in range(4):
            x=s-.89+.14*j
            F.cyl('Rail acier',(x,.872,u-.27),(x,1.03,u-.27),.052,7)
    for dx in (-.67,.67):
        F.box('Bois caisse',s+dx,.442,u+.82,.52,.057,.43,skip=('bottom',))
        for x in (-.18,.18):
            for z in (-.16,.16):
                F.cyl('Fonte de la halle',(s+dx+x,.062,u+.82+z),(s+dx+x,.443,u+.82+z),.023,4,caps=False)
        F.col('Tabouret de camp Résistance',s+dx,u+.82,.54,.43,.47)


def _resistance_cache(F,s,u,side):
    F.box('Bois caisse',s,.20,u,2.34,.19,1.27,skip=('bottom',))
    for j in range(3):
        F.box('Fonte noire',s+(j-1)*.86,.078,u,.10,.155,1.27,skip=('bottom',))
    for j,dx in enumerate((-.66,.57)):
        _epars_crate(F,s+dx,.297,u,1.02,1.14,.65,.06-j*.11,compact=True)
    _epars_crate(F,s+.57,.947,u+.05,.80,.99,.43,-.14,wood=True,compact=True)
    F.col('Palette de réserve Résistance',s,u,2.41,1.32,1.43)
    f=s-side*1.36
    F.cyl('Acier rouillé',(f,.08,u+.29),(f,.41,u+.29),.23,11)
    F.cyl('Fonte noire',(f,.41,u+.29),(f,.47,u+.29),.245,11,caps=False)
    kit.cable_run(F,[(f,.095,u+.30),(f+side*.31,.094,u+.57),
                     (f+side*.57,.093,u+.12),(f+side*.71,.091,u-.23)],r=.025)


def _epars_lamppost_resistance(F,s,u):
    F.box('Bordure granit',s,.14,u,.48,.28,.48,skip=('bottom',))
    F.cyl('Fonte de la halle',(s,.22,u),(s,4.35,u),.085,7,r2=.043)
    F.cyl('Fonte noire',(s,.25,u),(s,.81,u),.143,8,r2=.085)
    for dx in (-.59,.59):
        F.cyl('Fonte noire',(s,3.96,u),(s+dx,4.25,u),.033,5)
        _vieille_lanterne(F,s+dx,4.41,u,.81)
    F.light(s-.59,4.39,u,0xffdbac if u<0 else 0xffb978,1.03,13)
    F.col('candélabre',s,u,.49,.49,4.8)


def _statue(F,s,u,rng,k=1.55):
    """Monument intact : robe plissée et lourde, étendard attaché à la hampe et socle gravé."""
    base=8*k*.82
    for j in range(4):
        w=base-j*.62;top=.17+j*.21
        F.box('Calcaire ombré ORDRE',s,top-.10,u,w,.21,w,skip=('bottom',))
        F.box('Bordure granit',s,top+.001,u,w+.10,.044,w+.10,skip=('bottom',))
    ent=.86; neck=6.38; front=u-2.78
    F.box('Calcaire du carrefour',s,1.12,u,5.78,.53,5.78,skip=('bottom',))
    # Quatre faces à chanfreins et rainures verticales.
    w=2.49;c=.38
    profile=[(-w+c,-w),(w-c,-w),(w,-w+c),(w,w-c),(w-c,w),(-w+c,w),(-w,w-c),(-w,-w+c)]
    for j,(x,z) in enumerate(profile):
        a,b=profile[(j+1)%len(profile)]
        F.P('Calcaire du carrefour' if j%2==0 else 'Calcaire ombré ORDRE',
             [(s+x,1.33,u+z),(s+a,1.33,u+b),(s+a,6.11,u+b),(s+x,6.11,u+z)])
    for y,w0,h,mat in ((1.39,5.30,.16,'Bordure granit'),(5.88,5.15,.12,'Calcaire ombré ORDRE'),
                       (6.12,5.70,.22,'Bordure granit'),(6.32,6.12,.21,'Calcaire du carrefour'),
                       (6.52,5.69,.13,'Calcaire ombré ORDRE'),(6.66,4.36,.18,'Bronze patiné Résistance')):
        F.box(mat,s,y,u,w0,h,w0,skip=('bottom',))
    F.box('Calcaire ombré ORDRE',s,4.56,u-2.517,4.56,1.14,.135,skip=('back',))
    F.sign('Enseignes','resistance',s,4.60,u-2.607,4.44,1.65,back=False)
    for side in (-1,1):
        for j in range(7):
            t=.23+j*.113
            x=s+side*math.sin(t*math.pi*.71)*1.04
            y=2.50+j*.174
            F.P('Bronze patiné Résistance',[(x-side*.19,y-.11,u-2.55),(x+side*.24,y+.19,u-2.55),
                        (x+side*.02,y+.27,u-2.585),(x-side*.11,y+.08,u-2.58)])
    F.col('socle',s,u,base,base,.9+4.3*k)
    # Inverse le geste dans ce repère : le drapeau file à droite depuis l’arrivée.
    structure=F
    F=Frame(F.g,F.cx,F.cz,F.fx,F.fz,F.y)
    F.W=lambda xx,yy,zz:structure.W(2*s-xx,yy,zz)
    y=6.78;mat='Bronze patiné Résistance'
    # Section variable du drapé, plis non symétriques et mouvement du bassin.
    rings=((0,.84,.59,-.31),(.28,.99,.67,-.23),(1.24,.75,.49,-.13),
           (2.12,.70,.42,.03),(2.70,.80,.42,.13),(3.38,.98,.44,.03),
           (3.77,.67,.40,-.07))
    def drape(row,i):
        yy,rx,rz,lean=rings[row];t=i*math.tau/24
        fold=1+.13*math.cos(t*7+row*.55)+.058*math.sin(t*11-row*.43)
        return (s+lean+rx*math.cos(t)*fold,y+yy+.04*math.sin(t*5+row*.87),u+rz*math.sin(t)*fold)
    for row in range(len(rings)-1):
        for i in range(24):
            F.P(mat if i%8 else 'Bronze',[drape(row,i),drape(row,i+1),drape(row+1,i+1),drape(row+1,i)])
    F.blob(mat,s-.08,y+3.89,u-.04,.32,.27,.25,n=12,jitter=.04)
    F.blob(mat,s-.09,y+4.22,u-.075,.32,.39,.30,n=14,jitter=.055)
    F.blob('Bronze',s-.08,y+4.36,u+.035,.344,.24,.31,n=11,jitter=.10)
    F.blob(mat,s-.114,y+4.21,u-.358,.083,.101,.078,n=7,jitter=.04)
    for side in (-1,1):
        F.blob(mat,s+side*.295-.09,y+4.2,u-.078,.062,.105,.065,n=6,jitter=.06)
    # Bras droit haut, bras gauche l'étendard ; les mains sont rattachées, pas de drapeau flottant.
    paths=(((s+.66,y+3.52,u),(s+.99,y+4.13,u-.13),(s+1.23,y+4.88,u-.13)),
           ((s-.65,y+3.50,u-.025),(s-.95,y+2.96,u-.33),(s-1.42,y+3.40,u-.46)))
    for row,(a,b,c0) in enumerate(paths):
        F.cyl(mat,a,b,.246,10,r2=.18)
        F.cyl(mat,b,c0,.178,10,r2=.102)
        F.blob(mat,*b,.19,.179,.17,n=9,jitter=.06)
        F.blob(mat,*c0,.145,.182,.122,n=10,jitter=.06)
        if row==0:
            for j in range(4):
                x=c0[0]+(j-1.5)*.069
                F.cyl(mat,(x,c0[1]+.045,c0[2]),(x+.035,c0[1]+.24-abs(j-1.5)*.055,c0[2]-.048),.038,6,r2=.023)
    # L'étoffe derrière les épaules suit le bronze, deux bords irréguliers figurent le vent.
    for j in range(12):
        def cape(a,b):
            return (s+(.96*a-0.24)*(1+b*.83)+b*.66,y+3.54-b*3.18,
                    u+.31+b*.35+.145*math.sin(a*7+b*4))
        a=j/12;b=(j+1)/12
        for t in (0.,.33,.66):
            F.P(mat,[cape(a,t),cape(b,t),cape(b,t+.33),cape(a,t+.33)])
    pole0=(s-.19,y+.05,u-.46);pole1=(s-2.64,y+8.20,u-.46)
    F.cyl('Fonte de la halle',pole0,pole1,.044,8,r2=.038)
    F.blob(mat,s-2.64,y+8.27,u-.46,.089,.126,.089,n=8,jitter=.02)
    au,av,bu,bv=kit.atlas_uv('banniere_pw')
    def flag(a,b):
        near=s-2.64+(1-b)*.97
        cut=(math.sin(a*31)*.105+math.sin(a*76)*.07)*(1-b)**3
        return F.W(near-4.58*a,y+8.20-(1-b)*2.84-.38*a-.13*math.sin(a*5)+cut,
                   u-.46+(.28*math.sin(a*11-b*3)+.20*math.sin(a*21+b*3))*a)
    for i in range(16):
        for j in range(4):
            q=((i/16,j/4),((i+1)/16,j/4),((i+1)/16,(j+1)/4),(i/16,(j+1)/4))
            F.g.poly('Enseignes',[flag(a,b) for a,b in q],[(au+(bu-au)*a,av+(bv-av)*b) for a,b in q])
    for v in (.04,.96):
        a,b,c=flag(0,v);dy=8.20-(1-v)*2.84
        tie=s-.19+(s-2.64-(s-.19))*((dy-.05)/8.15)
        F.g.cyl('Câble',(a,b,c),F.W(tie,y+dy,u-.46),.020,5,caps=False)
    F=structure
    # Offrandes ancrées au bord des marches face à l'entrée.
    for j in range(40):
        x=s+rng.uniform(-4.65,4.65);z=u-4.62+rng.uniform(-.35,.20)
        cy=.71+rng.uniform(.08,.24)
        F.cyl('Toile blanche',(x,.72,z),(x,cy,z),.045,5)
        for t in (0,math.pi/2):
            dx=.041*math.cos(t);dz=.041*math.sin(t)
            F.P('Bougie',[(x-dx,cy,z-dz),(x+dx,cy,z+dz),(x+.015,cy+.14,z)])
    for j in range(53):
        a=math.pi*(1.07+rng.random()*.86);d=rng.uniform(3.15,4.54)
        x=s+math.cos(a)*d;z=u+math.sin(a)*d
        F.blob(rng.choice(('Fleurs','Fleurs blanches','Lierre clair')),x,.88+rng.random()*.19,z,.13,.099,.14,n=5,jitter=.32)
    F.light(s,1.04,u-4.83,0xffaa64,1.67,9.0)


def _tree(F,s,u,rng):
    h=rng.uniform(6.5,8.5);drift=rng.uniform(-.33,.38)
    F.cyl('Écorce',(s,0,u),(s+drift,h*.60,u+.18),.27,8,r2=.15)
    F.box('Fonte noire',s,.04,u,1.34,.08,1.34,skip=('bottom',))
    for j in range(6):
        a=j*1.05+rng.uniform(-.3,.3); reach=rng.uniform(1.2,2.4)
        x=s+reach*math.cos(a);z=u+reach*math.sin(a);y=h*rng.uniform(.73,1.00)
        mid=(s+(x-s)*.57,h*.65,z*.57+u*.43)
        F.cyl('Écorce',(s+drift,h*(.42+.035*(j%3)),u+.14),mid,.113,6,r2=.065)
        F.cyl('Écorce',mid,(x,y,z),.060,6,r2=.018)
        for k in range(3):
            t=a+.9*k;dx=2.21*math.cos(t);dz=2.21*math.sin(t)
            F.g.quad_uv('Feuillage Résistance',
              [F.W(x-dx,y-1.33,z-dz),F.W(x+dx,y-1.07,z+dz),
               F.W(x+dx*.79,y+1.65,z+dz*.81),F.W(x-dx*.81,y+1.72,z-dz*.79)],(0,0,1,1))
    F.col('arbre',s,u,.6,.6,h)


def _staff_tent(F, s, u, rng, map_table=False, face=-1, w=5.0, d=4.0, h=2.4):
    """Tente kaki ouverte vers la place (face = -1 : ouverte vers -s), table à cartes, ordinateur, caisses."""
    hs, hu = d / 2, w / 2
    for a in (-hs, hs):
        for b in (-hu, hu):
            F.cyl('Acier échafaudage', (s + a, 0, u + b), (s + a, h, u + b), .04, 6)
    F.P('Toile camp Résistance' if map_table else 'Toile camp huilée', [(s - hs, h, u - hu), (s - hs, h, u + hu), (s, h + 1.0, u + hu), (s, h + 1.0, u - hu)])
    F.P('Toile camp Résistance' if map_table else 'Toile camp huilée', [(s, h + 1.0, u - hu), (s, h + 1.0, u + hu), (s + hs, h, u + hu), (s + hs, h, u - hu)])
    back = s - face * hs
    F.P('Toile camp Résistance' if map_table else 'Toile camp huilée', [(back, 0, u - hu), (back, 0, u + hu), (back, h, u + hu), (back, h, u - hu)])
    for b in (-hu, hu):
        F.g.poly('Toile camp Résistance' if map_table else 'Toile camp huilée', [F.W(s - hs, h, u + b), F.W(s + hs, h, u + b), F.W(s, h + 1.0, u + b)])
        F.P('Toile camp Résistance' if map_table else 'Toile camp huilée', [(s - hs, h, u + b), (s + hs, h, u + b), (s + hs, h - .5, u + b), (s - hs, h - .5, u + b)])
    for x in (-hs,hs):
        F.box('Rail acier',s+x,h-.09,u,.10,.10,w,skip=('bottom',))
        for b in (-hu,hu):
            F.box('Bordure granit',s+x,.08,u+b,.23,.15,.23,skip=('bottom',))
            F.cyl('Acier rouillé',(s+x,h-.14,u+b),(s+x*.63,h-.62,u+b),.024,5,caps=False)
    for j in range(7):
        a=-hu+j*w/7
        for i in (-1,1):
            F.P('Acier rouillé',[(s,h+1.025,u+a),(s,h+1.025,u+a+.024),
                                 (s+hs*i,h+.021,u+a+.024),(s+hs*i,h+.021,u+a)])
    F.box('Bois caisse',s,.78,u,1.2,.085,2.72,tile=1.2)
    F.box('Rail acier',s-face*.48,.744,u,.055,.12,2.71,skip=('bottom',))
    for b in (-.93,.93):
        F.box('Fonte noire',s+face*.74,.443,u+b,.47,.058,.42,skip=('bottom',))
        for q in (-.17,.17):
            F.cyl('Rail acier',(s+face*.72+q,.06,u+b-.15),(s+face*.72+q,.44,u+b-.15),.026,5,caps=False)
            F.cyl('Rail acier',(s+face*.72+q,.06,u+b+.15),(s+face*.72+q,.44,u+b+.15),.026,5,caps=False)
    for q in (-.52,.52):
        F.box('Bois caisse',back+face*.31,1.10+q*.5,u-.92,.51,.054,1.40,skip=('bottom',))
    for b in (-1.1, 1.1):
        F.box('Fonte noire', s, .39, u + b, 1.0, .78, .05)
    if map_table:
        pts = [F.W(s - .5, .815, u - 1.15), F.W(s + .5, .815, u - 1.15), F.W(s + .5, .815, u + 1.15), F.W(s - .5, .815, u + 1.15)]
        x0, y0, x1, y1 = kit.atlas_uv('plan_paris')
        F.g.quad_uv('Enseignes', pts, (x0, y0, x1, y1))
        F.box('Fonte noire', back + face * .05, 1.5, u, .05, 1.2, 1.8)
        F.sign('Enseignes', 'plan_paris', back + face * .09, 1.5, u, 1.7, 1.0, rot=face * math.pi / 2, back=False)
    F.box('Fonte noire', s + .1, .83, u + .6, .36, .02, .26)
    F.box('Écran rose', s + .26, .97, u + .6, .02, .22, .32)
    for k in range(3):
        _epars_crate(F,back+face*.55,.056,u-hu+.7+k*1.6,.89,.60,.55,.13*k)
    F.cyl('Câble', (s, h + .95, u), (s, 2.0, u), .01, 4, caps=False)
    F.blob('Ampoule chaude', s, 1.97, u, .07, .07, .07, n=6, jitter=0)
    F.light(s,1.9,u,0xffc686 if map_table else 0xffefbf,1.28 if map_table else .88,10)
    F.col('tente', s, u, d, w, h)


# ── Zone 9 · Sortie vers HELIX ────────────────────────────────────────────────────────────────
def zone9(g):
    """Fin du niveau : entrée au fond, la route file droit vers le complexe HELIX à l'horizon.
    Portique de sortie entre deux tours (bannière PW, panneau HELIX), chicane, sacs de sable, conteneurs,
    flèche peinte au sol. Point d'extraction (0, 7) dégagé."""
    F = frame(g, 9)
    W = 12.0
    rng = random.Random(91)
    kit.facade(F, -W, -H, H, -1, gaps=[(-EXPLO, EXPLO)], seed=91, lit=.25, ivy=.6)
    R = turned(F, 1)
    kit.facade(R, H, -W + .01, 7.0, 1, gaps=[(-LINK, LINK)], seed=93, lit=.25)
    side_street(F, 'left', W=W, seed=94)
    kit.street(F,-W,W,-H,26,sidewalk=2.8,curb=True,puddles=0,surface='Asphalte HELIX')
    F.g.quad_uv('Filigrane de pluie',[F.W(-9.18,.073,-21.8),F.W(9.18,.073,-21.8),
                                      F.W(9.18,.073,22.0),F.W(-9.18,.073,22.0)],(0,0,1,1))
    F.P('Béton sol',[(W,.03,-H),(H,.03,-H),(H,.03,H+20),(W,.03,H+20)])
    _helix_gate(F,10.5)
    # Bandes d'approche fractionnées au niveau des reprises de chaussée.
    rng2=random.Random(971)
    for k in range(10):
        u=-18.7+k*1.76
        w=.27+rng2.uniform(-.041,.051)
        mat='Peinture HELIX patinée'
        F.P(mat,[(-w,.066,u),(w,.066,u+.11),(w-.057,.066,u+1.33),(-w+.025,.066,u+1.29)])
    F.P('Peinture HELIX patinée',[(-.28,.065,-2.14),(.32,.065,-2.17),(.29,.065,1.9),(-.28,.065,1.88)])
    F.P('Peinture HELIX patinée',[(-1.06,.065,1.99),(1.04,.065,1.95),(.16,.065,3.88)])
    for u in (14.,20.2):
        F.P('Peinture HELIX patinée',[(-.11,.064,u),(.11,.064,u),(.12,.064,u+2.55),(-.12,.064,u+2.6)])
    for i in (-1,1):
        for u,w in ((-13.6,1.4),(-4.8,1.17),(5.9,1.33),(19.0,1.1)):
            x=i*(6.78+rng2.uniform(-.65,.48))
            F.box('Fonte de la halle',x,.067,u,.24,.029,w,skip=('bottom',))
            for j in range(7):
                z=u-w*.4+j*w*.122
                F.P('Rail acier',[(x-.105,.084,z),(x+.105,.084,z),(x+.105,.084,z+.022),(x-.105,.084,z+.022)])
    _helix_abords(F)
    # chicane : barrières rayées et hérissons de part et d'autre de la voie
    for s_ in (-6.4, -4.2, 4.2, 6.4):
        kit.jersey(F, s_, 13.5)
    F.col('barrière', -5.3, 13.5, 4.3, .7, .8)
    F.col('barrière', 5.3, 13.5, 4.3, .7, .8)
    for s_, u in ((-8.0, 17.0), (8.0, 17.5), (-5.5, 21.0), (5.0, 22.0)):
        _hedgehog(F, s_, u, rng.uniform(0, 1.5))
        F.col('hérisson', s_, u, 1.6, 1.6, 1.1)
    # premier plan : sacs de sable, barrière, gravats à gauche ; caisses et câbles à droite
    kit.sandbag_wall(F, -9.6, -9.0, 3.0, rows=3, rot=math.pi / 2)
    F.col('sacs de sable', -9.6, -9.0, .8, 3.1, .7)
    kit.jersey(F, -8.2, -4.6, rot=math.pi / 2 + .1)
    F.col('barrière', -8.2, -4.6, .7, 2.1, .8)
    _ordre_debris(F,-10.4,-16.0,1.44,95,heavy=True)
    for i,(x,u0) in enumerate(((9.50,-17.5),(9.63,4.0),(10.58,-6.0))):
        for j in range(3 if i<2 else 2):
            _epars_crate(F,x,.059,u0+(j-1)*.92,.81,.77,.56,.11-j*.05,wood=i==0,compact=j>0)
        _epars_crate(F,x-.03,.62,u0+.12,.70,.70,.45,.10,wood=i==0,compact=True)
        F.col('Ravitaillement HELIX',x,u0,1.01,2.52,1.12)
    # Boucle de câble fixée au coffret, avec dévidoir à l'écart de la route.
    for j in range(3):
        points=[]
        for k in range(12):
            t=k*math.tau/11
            points.append((8.58+(.54-j*.084)*math.cos(t),.082+j*.022,-12.1+(.43-j*.075)*math.sin(t)))
        kit.cable_run(F,points,r=.030,mat='Câble')
    kit.cable_run(F,[(8.58,.11,-12.09),(7.82,.11,-11.15),(7.72,.083,-6.0),
                     (8.02,.087,.0),(8.64,.089,5.0),(9.28,.22,9.34),(9.43,1.23,9.50)],r=.030)
    for u in (-14.0, 8.0):
        for k in range(2):
            _container(F, 17.5, k * 2.62, u, rng)
        F.col('conteneurs', 17.5, u, 2.6, 6.2, 5.3)
    _helix_service(F)
    for u in (-12.0,2.0):
        _epars_lamppost_resistance(F,W-2.4,u)
    _epars_lamppost_resistance(F,-W+2.4,-2.)
    _helix_perspective(F)
    _helix_complex(F,25.,103.0)


def _helix_service(F):
    # The road-facing workshops sit behind a low continuous depot rail. The
    # service aisle is opened at either end, not capped by an invisible box.
    x=13.92
    for a,b in ((-20.5,-8.7),(-3.65,7.6),(10.1,20.9)):
        F.box('Béton reprise Épars',x,.255,(a+b)*.5,.27,.46,b-a,skip=('bottom',))
        for yy in (.51,2.11):
            F.box('Fonte de la halle',x,yy,(a+b)*.5,.095,.089,b-a,skip=('bottom',))
        for j in range(1+math.floor((b-a)/2.3)):
            u=a+j*2.3
            F.box('Acier rouillé',x,1.30,u,.102,1.70,.117,skip=('bottom','top'))
        for j in range(math.floor((b-a)/.45)):
            u=a+.22+j*.45
            F.P('Fonte de la halle',[(x-.051,.48,u),(x+.035,.48,u+.045),
                                     (x+.035,2.12,u+.045),(x-.051,2.12,u)])
        F.col('Clôture du dépôt HELIX',x,(a+b)*.5,.32,b-a,2.18)
    # Inspection cabin behind the depot fence with visible frame, seal and roll door.
    x,u=17.35,-1.62;face=x-1.85
    F.box('Béton reprise Épars',x,.115,u,4.0,.22,6.0,skip=('bottom',))
    F.box('Zinc de Vesper',x,1.60,u,3.7,2.83,5.50,skip=('bottom',))
    F.box('Fonte noire',x,3.11,u,3.96,.28,5.78,skip=('bottom',))
    F.box('Zinc de Vesper',x,3.32,u,4.21,.17,5.92,skip=('bottom',))
    def pane(a,b,y0,y1,mat,dx=0):
        F.P(mat,[(face+dx,y0,u+a),(face+dx,y0,u+b),(face+dx,y1,u+b),(face+dx,y1,u+a)])
    pane(-2.51,.01,.23,2.8,'Fonte noire',-.031)
    for j in range(8):
        y=.43+j*.27
        pane(-2.37,-.15,y,y+.23,'Zinc de Vesper' if j%3 else 'Rail acier',-.043)
    pane(.52,2.42,.88,2.53,'Fonte noire',-.056)
    pane(.64,2.30,.98,2.41,'Verre Épars froid',-.074)
    pane(1.40,1.46,1.,2.41,'Fonte de la halle',-.108)
    pane(.63,2.31,1.64,1.70,'Fonte de la halle',-.108)
    F.box('Fonte noire',face-.23,2.71,u+.92,.30,.15,.61,skip=('top',))
    F.P('Fresnel ambre AEGIS',[(face-.36,2.62,u+.69),(face-.12,2.62,u+.69),
                              (face-.12,2.62,u+1.16),(face-.36,2.62,u+1.16)])
    F.light(face-.29,2.60,u+.93,0xffbc8b,1.17,11.0)
    F.col('Poste de service HELIX',x,u,3.77,5.58,3.38)
    # Timber shade and glazing at the old ground-floor workshop across the road.
    x=-11.80;u=-14.42
    for q in (-2.80,2.80):
        F.box('Bordure granit',x+2.20,.095,u+q,.31,.18,.31,skip=('bottom',))
        F.cyl('Fonte de la halle',(x+2.2,.15,u+q),(x+2.2,3.10,u+q),.051,6,caps=False)
        F.cyl('Acier rouillé',(x+.06,3.56,u+q),(x+2.22,3.12,u+q),.045,5,caps=False)
        F.col('Pied d’auvent HELIX',x+2.2,u+q,.32,.32,3.14)
    for j in range(9):
        a=u-2.92+j*.65;b=a+.65
        F.P('Toile camp Résistance',[(x+.021,3.56,a),(x+.021,3.56,b),
                 (x+2.30,3.11,b),(x+2.30,3.11,a)])
    F.box('Fonte de la halle',x+2.28,3.06,u,.095,.14,5.85,skip=('bottom',))
    F.box('Fonte noire',x+.79,2.87,u,.20,.14,.67,skip=('top',))
    F.P('Fresnel ivoire AEGIS',[(x+.70,2.79,u-.298),(x+.88,2.79,u-.298),(x+.88,2.79,u+.298),(x+.70,2.79,u+.298)])
    F.light(x+.79,2.78,u,0xffd5a1,1.34,12.5)
    for u0 in (u-1.75,u+1.72):
        F.P('Verre Épars froid',[(x+.038,.65,u0-.86),(x+.038,.65,u0+.86),
                                (x+.038,2.47,u0+.86),(x+.038,2.47,u0-.86)])
        F.box('Fonte de la halle',x+.061,1.56,u0,.041,1.82,.044,skip=('bottom','top'))
        F.box('Fonte de la halle',x+.061,1.69,u0,.041,.046,1.75,skip=('bottom',))


def _helix_abords(F):
    # Reprises plates dans la chaussée, à peine saillantes sous la lame d'eau.
    for i,(x,u,sw,du) in enumerate(((-4.4,-16.85,1.54,2.4),(4.2,-12.1,1.55,3.8),
                    (-2.4,-7.0,2.8,1.4),(5.1,-3.3,1.71,2.2),(-5.4,1.9,1.75,2.56),
                    (4.67,7.,1.62,2.6),(-3.9,12.7,1.65,2.31))):
        y=.053
        F.P('Reprises HELIX',[(x-sw*.48,y,u-du*.47),(x+sw*.46,y,u-du*.49),
                             (x+sw*.50,y,u+du*.37),(x+sw*.16,y,u+du*.49),(x-sw*.38,y,u+du*.40)])
        for k in range(3):
            z=u-du*.32+k*du*.28
            F.P('Fonte de la halle',[(x-sw*.42,.056,z),(x-sw*.19,.056,z+.073),
                                     (x-sw*.19,.056,z+.091),(x-sw*.40,.056,z+.018)])
    # Foreground covers frame the view yet leave the mission axis untouched.
    for i,(x,u,angle) in enumerate(((-7.74,-14.3,-1.27),(7.69,-13.1,1.27))):
        kit.jersey(F,x,u,rot=angle,length=2.63)
        F.col('Chicane de bord HELIX',x,u,1.29,2.75,.84)
        F.box('Béton reprise Épars',x,.067,u,.72,.125,2.64,rot=angle+math.pi/2,skip=('bottom',))
        for j in range(4):
            q=u-.82+j*.55
            side=1 if i else -1
            F.blob('Gravats',x+.70*side,.093,q,.27,.078,.22,n=5,jitter=.22)
    # Sac par sac : volumes décalés et couture sombre à la fermeture.
    for row in range(3):
        for k in range(3-row%2):
            x=-8.82-row*.043
            v=-15.43+(k+row%2*.5)*.54
            y=.163+row*.18
            F.blob('Sacs de sable',x,y,v,.226,.103,.293,n=7,jitter=.095,rot=.09*k)
            F.P('Bois caisse',[(x-.051,y+.052,v-.171),(x+.037,y+.057,v-.170),
                               (x+.034,y+.068,v-.151),(x-.050,y+.066,v-.156)])
    F.col('Sacs de bord HELIX',-8.82,-14.90,.48,1.76,.66)
    # Trois traces de peinture latérales, les éclats ne deviennent pas des obstacles.
    for sides in (-1,1):
        for q in range(5):
            u=-17.4+q*3.55;s=sides*(6.43+.23*math.sin(q))
            F.P('Peinture HELIX patinée',[(s-.073,.066,u),(s+.085,.066,u+.06),
                                         (s+.088,.066,u+1.56),(s-.091,.066,u+1.58)])


def _helix_perspective(F):
    # The playable deck is unchanged through z=91. Beyond it this authored road
    # follows the contour, then turns left around the enclosed HELIX service yard.
    nodes=((26,0,.046),(33,0,.039),(40,-.36,-.03),(48,-1.34,-.16),(56,-2.62,-.27),
           (64,-4.21,-.37),(72,-6.02,-.40),(82,-8.25,-.40),(92,-8.90,-.40),
           (102,-7.55,-.41),(113,-3.84,-.43))
    def path(u):
        for (u0,a,y0),(u1,b,y1) in zip(nodes,nodes[1:]):
            if u0<=u<=u1:
                t=(u-u0)/(u1-u0)
                return a+(b-a)*t,y0+(y1-y0)*t
        return nodes[-1][1:]
    for (a,x,ay),(b,z,by) in zip(nodes,nodes[1:]):
        F.P('Asphalte HELIX',[(x-9.2,ay,a),(x+9.2,ay,a),(z+9.2,by,b),(z-9.2,by,b)])
        for k in (-1,1):
            F.P('Trottoir',[(x+k*9.2,ay+.012,a),(x+k*12.,ay+.012,a),
                           (z+k*12.,by+.012,b),(z+k*9.2,by+.012,b)])
            F.P('Bordure granit',[(x+k*9.16,ay+.08,a),(x+k*9.36,ay+.08,a),
                                 (z+k*9.36,by+.08,b),(z+k*9.16,by+.08,b)])
    for u in range(28,110,5):
        x,a=path(u);xx,b=path(u+2.17)
        F.P('Peinture HELIX patinée',[(x-.13,a+.020,u),(x+.13,a+.020,u),
                                    (xx+.13,b+.020,u+2.17),(xx-.13,b+.020,u+2.17)])
    # Guardrails recede with the contour, staying on the shoulder.
    for a in range(29,91,5):
        b=a+5;x,y=path(a);xx,yy=path(b)
        for k in (-1,1):
            s=x+k*(10.35 if k<0 else 10.1)
            ss=xx+k*(10.35 if k<0 else 10.1)
            F.P('Rail acier',[(s-.031,y+.62,a),(ss-.031,yy+.62,b),(ss+.051,yy+.62,b),(s+.051,y+.62,a)])
            F.P('Fonte de la halle',[(s+.044,y+.52,a),(ss+.044,yy+.52,b),(ss+.044,yy+.62,b),(s+.044,y+.62,a)])
            F.cyl('Fonte de la halle',(s,y-.27,a),(s,y+.77,a),.052,4,caps=False)
    for j,u in enumerate((32.,51.,72.)):
        x,y=path(u)
        for k in (-1,1):
            s=x+k*11.54
            F.cyl('Fonte de la halle',(s,y-.27,u),(s,y+4.9,u),.058,6,r2=.033)
            F.cyl('Rail acier',(s,y+4.73,u),(s-k*.87,y+5.23,u+.045),.034,5,caps=False)
            F.box('Fonte noire',s-k*.90,y+5.19,u+.044,.41,.13,.20,skip=('bottom',))
            F.P('Fresnel ambre AEGIS' if (j+k)%3 else 'Fresnel ivoire AEGIS',
                [(s-k*.68,y+5.11,u-.055),(s-k*1.10,y+5.11,u-.055),
                 (s-k*1.10,y+5.11,u+.13),(s-k*.68,y+5.11,u+.13)])
            if k<0 and j in (0,2):
                _frayed_cloth(F,'banniere_pw',s+.11,y+4.19,u-.16,.86,1.67,phase=u,
                               material='Enseignes',steps=8,rows=1)
    # Fenestrated railway workshop on the left; conduit spine on the right, no transverse obstruction.
    for j,u in enumerate((56,74,93)):
        y=path(u)[1]
        x=-19.5-j*1.2
        w=8.1;d=10.4 if j%2==0 else 12.1;h=4.3+(j%3)*1.12
        F.box('Calcaire ombré ORDRE',x,y+h*.5,u,w,h,d,skip=('bottom',))
        F.P('Zinc de Vesper',[(x-w*.54,y+h,u-d*.52),(x+w*.54,y+h,u-d*.52),
                              (x+w*.54,y+h+1.02,u+d*.52),(x-w*.54,y+h+1.02,u+d*.52)])
        for q in (-.31,0.,.31):
            a=u+d*q
            F.P('Verre Épars froid',[(x+w*.5+.016,y+1.98,a-.98),(x+w*.5+.016,y+1.98,a+.98),
                                    (x+w*.5+.016,y+3.12,a+.98),(x+w*.5+.016,y+3.12,a-.98)])
    conduit=(33,46,61,79,95)
    for j,u in enumerate(conduit):
        x=15.6+(j%2)*.49
        F.box('Béton reprise Épars',x,.26,u,.84,.83,.88,skip=('bottom',))
        F.box('Fonte de la halle',x,2.38,u,.31,4.12,.32,skip=('bottom',))
        F.box('Fonte de la halle',x+.19,4.32,u,1.21,.22,.37,skip=('bottom',))
        if j<len(conduit)-1:
            n=conduit[j+1];xx=15.6+((j+1)%2)*.49
            for b,yy,m in ((-.17,4.50,'Acier rouillé'),(.46,4.83,'Fonte de la halle')):
                F.cyl(m,(x+b,yy,u),(xx+b,yy,n),.172,6,caps=False)


def _helix_gate(F,u):
    """Deux tours échafaudées portent un pont technique sans aucun appui dans le passage."""
    for side in (-1,1):
        x=side*9.0;h=7.32+(.53 if side<0 else 0);hw=1.30
        corners=((-hw,-hw),(hw,-hw),(hw,hw),(-hw,hw))
        for a,b in corners:
            F.box('Béton reprise Épars',x+a,.16,u+b,.47,.29,.45,skip=('bottom',))
            F.box('Fonte de la halle',x+a,h*.5+.14,u+b,.14,h-.18,.16,skip=('bottom','top'))
        for j in range(4):
            yl=.29+j*(h-.29)/4;yh=.29+(j+1)*(h-.29)/4
            for i,(a,b) in enumerate(corners):
                c,d=corners[(i+1)%4]
                F.cyl('Fonte de la halle',(x+a,yl,u+b),(x+c,yl,u+d),.053,5,caps=False)
                F.cyl('Acier rouillé',(x+a,yl+.10,u+b),(x+c,yh-.08,u+d),.04,5,caps=False)
                if i in (0,1):
                    F.cyl('Rail acier',(x+c,yl+.10,u+d),(x+a,yh-.08,u+b),.03,4,caps=False)
        F.box('Fonte noire',x,h-.08,u,2.97,.25,2.96,skip=('top',))
        F.box('Bois caisse',x,h+.29,u+1.09,2.69,.55,.18,skip=('bottom',))
        for q in (-.88,.0,.88):
            F.cyl('Acier rouillé',(x+q,h+.01,u-1.28),(x+q,h+.83,u-1.28),.027,5,caps=False)
        for q in (.27,.71):
            F.cyl('Fonte de la halle',(x-hw,h+q,u-1.28),(x+hw,h+q,u-1.28),.030,5,caps=False)
        for a,b in corners:
            F.cyl('Fonte de la halle',(x+a,h,u+b),(x+a,h+1.62,u+b),.047,6,caps=False)
        F.P('Toile camp huilée',[(x-1.53,h+1.64,u-1.56),(x+1.53,h+1.64,u-1.56),
                                 (x+1.53,h+1.96,u+1.51),(x-1.53,h+1.96,u+1.51)])
        for k in range(int(h/.32)):
            y=.34+k*.32
            F.cyl('Rail acier',(x-.67,y,u+1.38),(x-.20,y,u+1.38),.017,4,caps=False)
        for q in (-.68,-.19):
            F.cyl('Fonte de la halle',(x+q,.22,u+1.38),(x+q,h+.06,u+1.38),.022,5,caps=False)
        F.box('Fonte de la halle',x,1.23,u-1.14,.55,.74,.39,skip=('bottom',))
        F.box('Rail acier',x,1.27,u-1.36,.41,.42,.052,skip=('bottom',))
        kit.cable_run(F,[(x+.19,1.55,u-1.37),(x+.45,1.39,u-1.36),(x+.58,3.2,u-1.26),
                         (x+.70,h-1.08,u-1.23)],r=.026)
        ly=h+2.14
        F.box('Acier rouillé',x,ly-.25,u-1.28,1.82,.13,.22,skip=('bottom',))
        kit.floodlight(F,x,ly-.03,u-1.43,n=3)
        F.light(x,ly,u-1.58,0xffd3aa if side<0 else 0xffb875,2.19,25)
        F.col('Tour de sortie HELIX',x,u,2.98,2.98,h+1.84)
        if side>0:
            F.cyl('Fonte noire',(x+.66,h+1.9,u+.6),(x+.66,h+4.74,u+.6),.04,6,caps=False)
            F.cyl('Rail acier',(x+.18,h+4.24,u+.6),(x+1.21,h+4.24,u+.60),.023,5,caps=False)
        else:
            _frayed_cloth(F,'banniere_pw',x-.05,h+1.54,u-1.54,1.57,3.88,phase=2.3,material='Enseignes',steps=12,rows=2)
    for z in (u-.66,u+.66):
        for y in (6.28,7.88):
            F.box('Fonte de la halle',0,y,z,17.90,.15,.13,skip=('bottom',))
        for j in range(11):
            a=-8.55+j*1.55
            F.cyl('Acier rouillé',(a,6.36,z),(a+1.51,7.81,z),.040,5,caps=False)
            F.cyl('Rail acier',(a,6.38,z),(a,7.84,z),.036,5,caps=False)
    F.box('Fonte noire',0,6.26,u,17.93,.19,1.56,skip=('top',))
    F.box('Fonte de la halle',4.03,7.19,u-.728,7.76,1.91,.13,skip=('back',))
    F.g.quad_uv('Plaque portique HELIX',
       [F.W(.31,6.30,u-.806),F.W(7.75,6.30,u-.806),
        F.W(7.75,8.06,u-.806),F.W(.31,8.06,u-.806)],(0,0,1,1))
    F.cyl('Rail acier',(-7.77,7.86,u-.81),(-.26,7.86,u-.81),.036,6,caps=False)
    _frayed_cloth(F,'banderole_pw',-4.01,7.86,u-.816,7.42,1.51,phase=1.3,material='Enseignes',steps=16,rows=3)
    for x,k in ((-4.15,0xffdebc),(4.18,0xffae6d)):
        F.box('Fonte noire',x,6.086,u-.50,.48,.21,.23,skip=('top',))
        F.P('Fresnel ambre AEGIS' if x>0 else 'Fresnel ivoire AEGIS',
           [(x-.185,5.973,u-.58),(x+.185,5.973,u-.58),(x+.185,5.973,u-.41),(x-.185,5.973,u-.41)])
        F.light(x,5.97,u-.48,k,1.70,18)
    for j in range(3):
        kit.cable_run(F,[(-9.,9.67-j*.11,u+.19),(-6.,8.55-j*.18,u+.21),(-2.2,8.24-j*.19,u+.21),
                         (1.63,8.22-j*.19,u+.21),(5.70,8.65-j*.14,u+.21),(9.,9.26-j*.12,u+.25)],r=.027)
    F.col('Poutre haute HELIX',0,u,18.,1.62,1.75,y=6.16)


def _helix_complex(F,s,u):
    """Horizon industriel : ateliers en redents, cheminée annelée et coupole vitrée."""
    for x,v,w,d,h,mat in ((s+1,u+4,25,24,16,'Pierre sombre'),(s-1,u+24,29,25,21,'Pierre sombre'),
            (s-21,u+25,14,18,21,'Calcaire ombré ORDRE'),(s+22,u+10,25,26,21,'Pierre sombre'),
            (s-3,u-13,15,12,8,'Calcaire ombré ORDRE'),(s+18,u-19,19,10,9,'Fonte de la halle'),
            (s+42,u+3,17,26,13,'Pierre sombre')):
        F.box(mat,x,h*.5,v,w,h,d,skip=('bottom',))
        F.box('Zinc de Vesper',x,h+.45,v,w+.61,.36,d+.68,skip=('bottom',))
        face=v-d*.5-.041
        for j in range(round(w/4.7)):
            b=x-w*.46+j*4.68
            F.box('Fonte de la halle',b,h*.50,face,.29,h-.39,.12,skip=('bottom',))
            if h>=12:
                F.P('Fenêtre éclairée' if j%3 else 'Verre Épars froid',
                    [(b+.44,h*.61,face-.023),(b+3.45,h*.61,face-.023),
                     (b+3.45,h*.71,face-.023),(b+.44,h*.71,face-.023)])
    for k,x in enumerate((-8.,-2.,4.)):
        top=30+k*4.1;z=u+4+k*3.2
        F.cyl('Calcaire ombré ORDRE',(s+x,14,z),(s+x,top,z),1.25,12,r2=.91)
        for j in range(4):
            y=18+j*(top-20)/3
            F.cyl('Fonte de la halle',(s+x,y,z),(s+x,y+.39,z),1.37-j*.085,12,caps=False)
        F.cyl('Balise rouge',(s+x,top-.15,z),(s+x,top+.87,z),1.02,12)
    # At the pre-extraction sight line the illuminated dome is just below the bridge,
    # between the right tower and the centre sign rather than behind the canopy.
    cx=s-4.9;cz=u+12.6;radius=8.15
    drum=19.8
    F.cyl('Calcaire ombré ORDRE',(cx,15.2,cz),(cx,drum,cz),8.56,20)
    F.cyl('Zinc de Vesper',(cx,drum-.17,cz),(cx,drum+.13,cz),8.67,20,caps=False)
    def dome(i,j):
        a=i*math.tau/20;t=j*math.pi*.5/6
        return (cx+radius*math.cos(t)*math.cos(a),drum+.15+6.85*math.sin(t),cz+radius*math.cos(t)*math.sin(a))
    for i in range(20):
        for j in range(6):
            mat='Coupole HELIX' if j>3 or i%8 in (0,1,7) else 'Fenêtre éclairée'
            F.P(mat,[dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1)])
            if i%2==0:
                F.cyl('Fonte de la halle',dome(i,j),dome(i,j+1),.115,4,caps=False)
    for i in range(20):
        a=i*math.tau/20;x=cx+8.565*math.cos(a);v=cz+8.565*math.sin(a)
        if i%2==0:
            F.cyl('Zinc de Vesper',(x,15.3,v),(x,drum-.05,v),.066,5,caps=False)
    front=u-12.18
    base=s-11.60
    F.box('Fonte noire',base,16.62,front+.18,17.92,4.23,.51,skip=('bottom',))
    for k in (-1,1):
        F.box('Fonte de la halle',base+k*7.6,14.95,front+.59,.35,4.8,1.42,skip=('bottom',))
    F.g.quad_uv('Plaque horizon HELIX',[F.W(base-8.74,14.63,front-.10),F.W(base+8.74,14.63,front-.10),
                F.W(base+8.74,18.62,front-.10),F.W(base-8.74,18.62,front-.10)],(0,0,1,1))
    # Material haze in the inactive yard: its silhouette remains visible and the
    # foreground/deck, reflections and physics are untouched.
    F.g.quad_uv('Halo horizon HELIX',[F.W(-49,-.80,u-19.85),F.W(55,-.80,u-19.85),
                   F.W(55,23,u-19.85),F.W(-49,23,u-19.85)],(0,0,1,1))
    F.g.quad_uv('Halo horizon HELIX',[F.W(-62,7.,u+40),F.W(91,7.,u+40),
                   F.W(91,53.,u+40),F.W(-62,53.,u+40)],(0,0,1,1))
    for a,b,v,h in ((-43,-21,128.,9.2),(-18,-5,118.3,6.6),(47,59,132.,10.4)):
        F.box('Calcaire ombré ORDRE',(a+b)*.5,h*.5,v,b-a,h,7.6,skip=('bottom',))
        for q in range(4):
            x=a+(b-a)*(.14+.24*q)
            F.box('Fonte de la halle',x,h+.87,v-.93,.56,1.90,.57,skip=('bottom',))


BUILD = {1: zone1, 2: zone2, 3: zone3, 4: zone4, 5: zone5, 6: zone6, 7: zone7, 8: zone8, 9: zone9}
