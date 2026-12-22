# matières et reprises communes aux zones du chapitre 1
import re,json,numpy as np
from prep import *
from kit import Kit
HDR='hdr/ciel1.hdr';ROT=0.;SOL=(.72,.50,.48);SOLC=(1,.77,.56);CIEL=1.15;FSOL=15.;DEHORS=.33
META=json.load(open('src/meta.json'));CARTES=json.load(open('map/maps.json'))
PALETTE='''
asph 47484a asphalte .34;asphs 5b5a58 asphalte .75;asphr 3c3d3f asphalte .4;eau 16181b eau .035;trott 8a867e gravier .7;dalle 8c8a84 sol .55;solh 6e6c67 sol .38;solp 77736b sol .3;beton 948f85 beton .8;betons 7b7872 beton .85;betonf 5f5d59 beton .85;coff a39c8f coffrage .8;platre a8a194 platre .9;platrev 8e9a90 platre .9;blancm cfcac0 platre .85
brique 94523f brique .85;briques 6a4238 brique .85;briquea 55494a brique .85;briquev 9a5f45 brique2 .88;parp 86837d parpaing .85;pierre 9a927f pierre .85;pave 8a867b pave .7
charp 47535a metal .5 .25;sombre 23282b metal .55 .25;soub 3b4644 metal .55;gris 4b5157 metal .5 .35;grisc 6d757a metal .5 .3;acier 8f979a metal .32 .75;galva 9aa2a3 metal .4 .75;tole 6a7075 tole .5 .5;toler 7a4a3a tole .75 .2;rouille 6f3d24 rouille .85 .1;laiton 8f7440 metal .42 .7;alu a6acae metal .34 .8
rouge 97262a metal .42;rouges 6e2226 metal .5;bord 5a2836 metal .45;framb 8a2f4c metal .45;jaune c08a1c metal .42;vert 3f5a4e metal .5 .2;vertc 6f8a7c metal .5;blanc cfccc2 metal .45;ivoire d2ccba metal .5;bleu 2f4456 metal .5
noir 1b1c1d peint .7;caout 232425 peint .85;plast 3a3f42 peint .55;cable 26282b peint .6;papier d6c8a4 peint .9;carton 9c7a50 peint .88;cartonf 7d5f3e peint .9;joint 1d1d1c peint .85;dalleplafond c9c5ba platre .95;mur b9b2a0 platre .8;murb 5d6b66 peint .45;mursec c4bba8 platre .85;faience d2d3cc peint .22;porcel c9cac4 peint .3;peau 4a3a30 tissu .7
bois 7d5a3a bois .55;boisf 543a27 bois .5;planche a98a5c planche .8;planches 6f5a42 planche .85;parquet 7a5a3c parquet .5
ivoireu a7a294 peint .8;toitg 4a4844 gravier .95;ombre 121314 peint .95;jauneu a8842c peint .8;verreb a9bfc0 peint .2;huile 1a1815 peint .3;briqp c9c3b4 brique .8;briqpr 5e2c2a brique .55;briqpv 56645e brique .55;petale d86a94 peint .7;petaleb efd9de peint .7;kraft a07d52 peint .9;liege 9c7448 peint .95;opale b9bcb8 peint .3;miroir 8b979c vitre .05 1.;marine 26303c tissu .95;fane 7a5a34 peint .9;toile 9a9080 tissu .95;toilef 55504c tissu .95;drap b9b7b0 tissu .95;couv 4a5f68 tissu .95;rose 9a4468 tissu .95
terre 4a3a2a herbe .97;herbe 4c5638 herbe .95;mousse 4d5a2c mousse .97;ecorce 6e5f4c ecorce .9;tige 5a6a34 peint .8;feuille 8f9a68 feuille .8;lierre 9cad68 lierre .75;brin 6d7a44 peint .9;brin2 8a8250 peint .9
carreau 8d8a82 carreau .32;carreaub b9b8b0 carreau .28;pvc 6f7b7c sol .4;granit 77756f terrazzo .35;vitre 39464f vitre .06 1.;vitrec 5b6a72 vitre .08 1.'''
LUEUR='''chaud ffd2a0 26;froid dcecff 24;neutre fff0dc 24;ambre ffae52 9;rosel ff3f8f 9;rosev ff6fae 4;ecran 7fc6d6 1.1;ecranb 9adfe6 2.2;vVert 5dff9a 3;vRouge ff5a4a 3;fenc ffcf96 1.5;fenf a9c4dc .55'''
def palette(k):
    M=k.mat
    for a in PALETTE.replace('\n',';').split(';'):
        if a.strip(): n,c,r,*v=a.split();M(n,c,r,float(v[0]),float(v[1]) if len(v)>1 else 0.)
    M('verre','cfe0e6','verre',.1,verre=1,o=.16);M('verref','9fb4ba','verre',.1,verre=1,o=.34);M('verres','c3ccc0','verre',.25,verre=1,o=.30)
    for a in LUEUR.split(';'): n,c,e=a.split();M(n,c,'lueur',em=float(e))
# nom de matière du jeu → matière du kit (None : pièce non reprise) ; premier motif trouvé
REGLES=[(re.compile(a,re.I),b) for a,b in (l.rsplit('=',1) for l in '''tôle charbon=gris
Couronnes_|Faubourgs_|Baies_|Bordures_|Voirie_|Fondations_|Toits_|Equipements_|ilhouette=-
Feuill|Lierre|Vigne|Corolle|Floraison|Mousse|Nappes urb=-
Diffuseur ambre|Verre de lanterne|Cristal ambre=chaud
Diffuseur atelier|blanc méd|opale|opalin|Verre de poste|Projecteur|réglette|Réglette=froid
veille médicale|Lueur sign|magenta sous|Tube de|Luminaire rose=rosel
Liseré|Balise de porte|Balise=rosev
Cabochon|Cellules|luminescence|électrolum|affichage=ecranb
voyant|Lentille=vRouge
veille résiduelle|jauge=ecran
Verre ambré|JANUS=bois
fracturé|Verrière · vitrage=verref
Verrière ancienne|translucide=verres
transparent réfl=verre
Vitrine · reflet=fenc
Fenêtre|Vitrage|verre fumé|écran|fond optique|plombé=vitre
messagerie=briquev
anthracite|atelier sombre|charbon du hangar$=briquea
Brique=brique
bitume mouillé|Asphalte=asph
Joints bit=joint
atelier poli=solp
Béton humide|béton humide|sol sous|Béton lissé|taloché|lavé des dalles=solh
dalles humides=dalle
balayé|trottoir|Béton de reprise|Reprises béton|granuleux|Béton méca|Gris mat=dalle
quartier érodé|ciment|fracassé [0-5]|poutre grise|éclat=betons
calcaire|maçonnerie|parapet=pierre
ancien enduit=platre
alliage de capotage=alu
Béton gris|Béton=beton
Enduit=platre
Carrelage=carreau
PVC=pvc
laiton=laiton
rouille=rouille
noyer=boisf
contreplaqué=planche
Bois=bois
Papier=papier
Reliure 1|registre 1=vertc
registre [03]=rouges
registre=carton
prune|fuchsia|rapiéçage|bande magenta=rose
charbon=toilef
Tissu|Toile|Similicuir=toile
AEGIS=rouge
bordeaux=bord
framboise=framb
Jaune=jaune
Marquage|marquage=ivoire
vert de serre|vert graphite=vert
vert bouteille|vert grisé=vert
tôle charbon|graphite|bakélite=gris
galvanis=galva
Inox|inox|aluminium|acier usé|brossé|satiné|patiné=acier
thermolaq|écaillée boîte · rouge=gris
rouge=rouges
ivoire=ivoire
Peinture|Tôle|peinte|Émail|Cadre=grisc
Caoutchouc|Joints|Isolant=caout
Polymère|Composite|composite=plast
Céramique=porcel
Habitat|Terre=terre
Métal=acier
Rive|Lignes=ivoire'''.split('\n'))]
AEGIS_CHARBON=re.compile('charbon')
def regle(nom):
    n=nom.split(' / métal ext')[0]
    for a,b in REGLES:
        if a.search(n): return None if b=='-' else b
    return '?'
def hexa(l): return ''.join('%02x'%int(round(v*255)) for v in srgb(l))
DECOR=re.compile('AEGIS 07 /|Quartier des|Annexe méd|Boutique et|Carrefour|Terrasse|Archives|Grande serre')
def ouvertes(P):
    """triangles d'une feuille ouverte (toile, tôle) : l'original les montrait des deux côtés"""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    _,v=np.unique(np.round(P.reshape(-1,3)/2e-4).astype(np.int64),axis=0,return_inverse=True);v=v.reshape(-1,3);n=len(P)
    e=np.sort(np.concatenate([v[:,[0,1]],v[:,[1,2]],v[:,[2,0]]]),1);t=np.tile(np.arange(n),3);ok=e[:,0]!=e[:,1];e,t=e[ok],t[ok]
    if not len(e): return np.ones(n,bool)
    _,ie,ce=np.unique(e,axis=0,return_inverse=True,return_counts=True);ie=ie.reshape(-1);o=np.argsort(ie,kind='stable');a=np.r_[0,np.cumsum(ce)][ie[o]];g=coo_matrix((np.ones(len(o)),(t[o],t[o[a]])),(n,n));_,c=connected_components(g,directed=False)
    return np.isin(c,np.unique(c[t[ce[ie]%2==1]]))
class Reprise:
    """triangles du niveau d'origine rangés par matière ; volumes et passages inchangés"""
    def __init__(s,k): s.k=k;s.img={}
    def image(s,uuid,alpha=False,eclat=1.):
        n=CARTES[uuid]['n'];c=(n,alpha)
        if c not in s.img: s.img[c]='img%d'%n;s.k.T['img%d'%n]=len(s.k.mt);s.k.mt.append(dict(n='img%d'%n,c=[1,1,1],role='image',r=1,m=0,img=n,alpha=alpha,eclat=eclat))
        return s.img[c]
    def couleur(s,x,base,role,r,m,part=''):
        """teinte propre à la pièce (couleurs par sommet) : une matière par nuance"""
        n=f'{role}-{hexa(base)}-{r}-{m}'+(('@'+part) if part else '')
        if n not in s.k.T: s.k.mat(n,hexa(base),role,r,m,**({'part':part} if part else {}))
        return n
    def __call__(s,test,sauf=(),force={},part=None):
        """test(c, objet) → masque ; force : {indice d'objet : matière ou None} ; part(objet) → nom de pièce mobile ou None"""
        k=s.k;inconnus={}
        for q in META:
            i=q['i']
            if i in sauf or not DECOR.search(q['top']) or not q['box']: continue
            if any('horizon uniquement' in a or 'ilhouette' in a or 'Faubourgs' in a for a in q['anc']): continue   # anciens lointains : la ville est refaite dans ville.py
            b=np.array(q['box']);
            z=np.load(f'src/{i}.npz');t=z['i'];P=z['p'][t];c=P.mean(1);ok=test(c,q)
            if ok is False or not np.any(ok): continue
            pt=(part(q) if part else None) or '';N=z['n'][t];U=z['u'][t] if 'u' in z else np.zeros((len(P),3,2),'f4');C=z['c'][t] if 'c' in z else None
            mi=np.zeros(len(P),int)
            for a,n,w in z['g']: mi[a//3:(a+n)//3]=w
            dos=np.array([x['s']==2 and not x['tr'] for x in q['ms']])[mi]&ok&(np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>1e-7)
            if dos.any():
                dos[dos]=ouvertes(P[dos])
                if dos.any():
                    n_=np.cross(P[dos,1]-P[dos,0],P[dos,2]-P[dos,0]);n_/=np.linalg.norm(n_,axis=1,keepdims=True);inv=[0,2,1]
                    P=np.concatenate([P,(P[dos]-n_[:,None]*.0015)[:,inv]]);N=np.concatenate([N,-N[dos][:,inv]]);U=np.concatenate([U,U[dos][:,inv]]);mi=np.r_[mi,mi[dos]];ok=np.r_[ok,ok[dos]] if np.ndim(ok) else ok
                    if C is not None: C=np.concatenate([C,C[dos][:,inv]])
            for w,x in enumerate(q['ms']):
                j=ok&(mi==w)
                if not j.any(): continue
                nom=force.get(i,force.get((i,w),0))
                if nom is None: continue
                if nom==0:
                    if x['tr'] and x['t']=='MeshBasicMaterial' or x['t']=='ShaderMaterial': continue
                    if not x['n'].startswith('Mesh'): nom=regle(x['n'])
                    elif x['t']=='MeshBasicMaterial': nom=s.image(x['map']) if x.get('map') else 'ecran'
                    else: nom=''
                    if nom=='?': inconnus[x['n']]=i;nom=''
                    if nom is None: continue
                if nom=='':
                    v=np.array(x['c'],'f8');v=v*np.array(CARTES[x['map']]['avg'][:3])/np.mean(CARTES[x['map']]['avg'][:3])*.8 if x.get('map') else v
                    if x['tr'] and x['o']<.8: nom='verref'
                    elif x.get('e') and max(x['e'])>0 and (x.get('ei') or 0)>.1: nom='froid' if min(x['e'])>.5 else 'chaud' if x['e'][0]>.8 else 'ecranb'
                    else:
                        met=x['m']>.4;ro=('metal' if met else 'beton' if x.get('map') and x['r']>.85 else 'peint');rr=round(min(.85,max(.3,x['r']*(.75 if met else .9)))*8)/8;mm=.75 if met else 0.
                        if x.get('vc') and C is not None:
                            T=np.clip(C[j].mean(1)*v,.004,.9);qn=np.round(srgb(T)*16)/16;u,iv=np.unique(np.round(qn*16).astype(int),axis=0,return_inverse=True);iv=iv.reshape(-1);jj=np.where(j)[0]
                            for e in range(len(u)):
                                g=jj[iv==e];l=T[iv==e].mean(0);nn=s.couleur(x,np.where((qe:=u[e]/16)<=.04045,qe/12.92,((qe+.055)/1.055)**2.4),ro,rr,mm,pt);k.tri(nn,P[g],N[g],U[g])
                            continue
                        nom=s.couleur(x,np.clip(v,.004,.9),ro,rr,mm,pt)
                elif pt:
                    a=k.mt[k.T[nom]];nn=nom+'@'+pt
                    if nn not in k.T: k.T[nn]=len(k.mt);k.mt.append(dict(a,n=nn,part=pt))
                    nom=nn
                k.tri(nom,P[j],N[j],U[j])
        if inconnus: print('sans règle',inconnus)
        return s
def boite(x0,x1,z0,z1,y0=-9,y1=99): return lambda c,q:(c[:,0]>x0)&(c[:,0]<x1)&(c[:,2]>z0)&(c[:,2]<z1)&(c[:,1]>y0)&(c[:,1]<y1)
def flaque(k,x,z,rx,rz,rg,y=.006,a=0):
    """flaque : contour irrégulier, eau plane"""
    n=36;t=np.arange(n)*2*np.pi/n;r=1+sum(rg.uniform(.05,.16)*np.sin(t*w+rg.uniform(0,6.3)) for w in(2,3,5,7));X=r*np.cos(t)*rx;Z=r*np.sin(t)*rz;c,s=np.cos(a),np.sin(a);X,Z=X*c-Z*s+x,X*s+Z*c+z
    k.tri('eau',[[(x,y,z),(X[(i+1)%n],y,Z[(i+1)%n]),(X[i],y,Z[i])] for i in range(n)])

def jour(g): g['monde'](HDR,CIEL,ROT,SOL,FSOL,SOLC,.05)
def lampes(g,f):
    """luminaires d'une salle : assez forts pour l'éclairer vraiment, sinon la pièce ne vit que de la lueur des fenêtres"""
    for x in g['M']:
        n=x.node_tree.nodes.get('Emission')
        if n: n.inputs[1].default_value*=f
def vehicules(k,test):
    """véhicules du jeu : ils portent ombre dans la cuisson, sans être cuits"""
    if 'veh' not in k.T: k.mat('veh','6a5a55','peint',.6)
    for q in META:
        if DECOR.search(q['top']) and not q['top'].startswith('FPTL') or not q['box'] or not q['top'].startswith(('FPTL','Véhicule')): continue
        z=np.load(f"src/{q['i']}.npz");P=z['p'][z['i']];ok=test(P.mean(1),q)
        if np.any(ok): k.tri('veh',P[ok])
def touffes(k,X,Z,y,rg,h=(.05,.2),sec=.35):
    """brins d'herbe : triangles fins, courbés"""
    n=len(X);H=rg.uniform(*h,n);a=rg.uniform(0,6.283,n);w=rg.uniform(.006,.013,n);L=H*rg.uniform(.15,.7,n);b=a+1.57;y=np.broadcast_to(y,n);dx,dz=w*np.cos(a),w*np.sin(a);lx,lz=L*np.cos(b),L*np.sin(b)
    A=np.stack([X-dx,y,Z-dz],1);B=np.stack([X+dx,y,Z+dz],1);C=np.stack([X+dx*.7+lx*.4,y+H*.62,Z+dz*.7+lz*.4],1);D=np.stack([X-dx*.7+lx*.4,y+H*.62,Z-dz*.7+lz*.4],1);E=np.stack([X+lx,y+H,Z+lz],1)
    T=np.concatenate([np.stack([A,B,C],1),np.stack([A,C,D],1),np.stack([D,C,E],1)]);q=np.tile(rg.random(n)<sec,3);up=np.tile(np.array([0,1,.05],'f4'),(len(T),3,1))
    for t,m in((~q,'brin'),(q,'brin2')):
        if t.any(): k.tri(m,np.concatenate([T[t],T[t][:,[0,2,1]]]),np.concatenate([up[t]]*2))
def lierre(k,p,u,v,n,L,H,rg,dens=9,s=(.35,.62),matiere='lierre'):
    """lierre accroché : p coin bas, u le long du mur, v vers le haut, n sortie ; densité qui s'éclaircit vers le bord"""
    p,u,v,n=[np.array(a,float) for a in(p,u,v,n)];T,N,U=[],[],[];m=int(L*H*dens);ph=rg.uniform(0,6.3,4)
    for i in range(m):
        a,b=rg.random(),rg.random();bord=.55+.3*np.sin(a*7+ph[0])+.2*np.sin(a*17+ph[1])
        if b>bord+rg.normal(0,.08): continue
        q=p+u*a*L+v*b*H+n*rg.uniform(.03,.16);w=rg.uniform(-.9,.9);S=rg.uniform(*s);h=v*np.cos(w)+u*np.sin(w)+n*rg.uniform(0,.45);h/=np.linalg.norm(h);g=np.cross(h,n);g/=np.linalg.norm(g);nn=n+rg.normal(0,.35,3);nn/=np.linalg.norm(nn)
        A,B=q-g*S/2-h*S*.5,q+g*S/2-h*S*.5;C,D=B+h*S,A+h*S;T+=[[A,B,C],[A,C,D]];N+=[[nn]*3]*2;U+=[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]]
    if T: k.tri(matiere,T,N,U)
def buisson(k,x,y,z,r,h,rg,n=26):
    """arbrisseau : rameaux photographiés autour d'un pied"""
    T,N,U=[],[],[]
    for i in range(n):
        a=i*2.4+rg.uniform(-.3,.3);e=rg.uniform(.15,1.25);d=np.array([np.cos(a)*np.cos(e),np.sin(e),np.sin(a)*np.cos(e)]);q=np.array([x,y,z])+d*np.array([r,h,r])*rg.uniform(.05,.55);S=rg.uniform(.5,.85)*max(r,h);g=np.cross(d,[0,1,.01]);g/=np.linalg.norm(g);n_=d*.6+np.array([0,.6,0]);n_/=np.linalg.norm(n_)
        A,B=q-g*S/2,q+g*S/2;C,D=B+d*S,A+d*S;T+=[[A,B,C],[A,C,D]];N+=[[n_]*3]*2;U+=[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]]
    k.tri('feuille',T,N,U)
def eclats(k,mat,x,z,rx,rz,n,rg,y=0.,t=(.03,.22)):
    """gravats : blocs irréguliers posés au sol"""
    import bmesh;from mathutils import Matrix
    for i in range(n):
        a=rg.uniform(0,6.283);d=abs(rg.normal(0,.45));s=float(rg.uniform(*t)*(1.1-.6*min(1,d)));m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=1,radius=1)
        for v in m.verts: v.co*=rg.uniform(.62,1.05)
        m.transform(Matrix.Diagonal((s,s*rg.uniform(.45,.8),s*rg.uniform(.7,1.1),1)));k.bm(mat,m,Matrix.Translation((x+np.cos(a)*d*rx,y+s*.28,z+np.sin(a)*d*rz))@Matrix.Rotation(rg.uniform(0,6.28),4,'Y')@Matrix.Rotation(rg.uniform(-.4,.4),4,'X'),18)
def palette_bois(k,x,y,z,ry=0,mat='planches'):
    c,s=np.cos(ry),np.sin(ry);M=lambda u,h,v:(x+u*c+v*s,y+h,z-u*s+v*c)
    for v in(-.36,0,.36):
        k.boite(mat,*M(0,.011,v),1.2,.022,.1,.003,ry=ry)
        for u in(-.55,0,.55): k.boite(mat,*M(u,.061,v),.1,.078,.1,.003,ry=ry)
        k.boite(mat,*M(0,.111,v),1.2,.022,.1,.003,ry=ry)
    for u in np.linspace(-.55,.55,7): k.boite(mat,*M(u,.133,0),.1,.022,.8,.003,ry=ry)
def caisse(k,x,y,z,w,h,d,ry=0,mat='carton',adh='papier'):
    k.boite(mat,x,y+h/2,z,w,h,d,.006,ry=ry);k.boite(adh,x,y+h+.001,z,w*.98,.003,.05,0,ry=ry)
def bidon(k,x,y,z,mat,h=.88,r=.29):
    for a,b,e in((0,.02,1),(.02,.29,.985),(.29,.31,1.02),(.31,.57,.985),(.57,.59,1.02),(.59,.86,.985),(.86,.88,1)): k.cyl(mat,(x,y+a*h/.88,z),(x,y+b*h/.88,z),r*e,n=24)
    k.cyl('sombre',(x+r*.55,y+h,z),(x+r*.55,y+h+.02,z),.035,n=12)
def sacs(k,x,z,ry,n,rangs,rg,y=0.,mat='toile'):
    """mur de sacs de sable, en quinconce"""
    import bmesh;from mathutils import Matrix
    c,s=np.cos(ry),np.sin(ry)
    for r in range(rangs):
        for i in range(n-(r%2)):
            u=(i-(n-1)/2+(r%2)*.5)*.46+rg.normal(0,.015);m=bmesh.new();bmesh.ops.create_cube(m,size=1);bmesh.ops.subdivide_edges(m,edges=m.edges[:],cuts=2,use_grid_fill=True)
            for v in m.verts:
                p=np.array(v.co)*2;q=p/np.maximum(np.linalg.norm(p),1e-6)*np.abs(p).max();v.co=((p*.45+q*.55)*.5).tolist()
            m.transform(Matrix.Diagonal((.54,.19,.34,1)));k.bm(mat,m,Matrix.Translation((x+u*c,y+.085+r*.145,z-u*s))@Matrix.Rotation(ry+rg.normal(0,.05),4,'Y')@Matrix.Rotation(rg.normal(0,.04),4,'Z'),60)
def fin(k): return k.fin()
def composantes(P):
    """pièces séparées d'un maillage"""
    V=soude(P,1e-3);e=np.concatenate([V[:,[0,1]],V[:,[1,2]]]);n=V.max()+1;_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False);return l[V[:,0]]
def fend(P,N,U,m,sel,ax,v):
    """recoupe les triangles choisis par le plan ax=v (cloison entre deux pièces)"""
    d=P[:,:,ax]-v;c=sel&(d.min(1)<-1e-3)&(d.max(1)>1e-3);A=[P[~c],N[~c],U[~c]];mm=[m[~c]];o=[[],[],[]];om=[]
    for t in np.where(c)[0]:
        for s in(1,-1):
            q=[]
            for i in range(3):
                a,b=i,(i+1)%3;da,db=d[t,a]*s,d[t,b]*s
                if da>=0: q.append([X[t,a] for X in(P,N,U)])
                if da*db<0: f=da/(da-db);q.append([X[t,a]+(X[t,b]-X[t,a])*f for X in(P,N,U)])
            for i in range(1,len(q)-1):
                for e in range(3): o[e].append([q[0][e],q[i][e],q[i+1][e]])
                om.append(m[t])
    if om: A=[np.concatenate([x,np.array(y,x.dtype)]) for x,y in zip(A,o)];mm.append(np.array(om,m.dtype))
    return (*A,np.concatenate(mm))
def plafonnier(k,x,y,z,L=1.5,axe='z',lum='neutre',susp=None):
    """réglette : carter embouti, ailettes, tube, embouts"""
    w,d=(.17,L) if axe=='z' else (L,.17);k.boite('blanc',x,y,z,w,.07,d,.012);w2,d2=(.11,L-.08) if axe=='z' else (L-.08,.11);k.boite(lum,x,y-.04,z,w2,.02,d2,.008)
    if susp: [k.cyl('acier',(x+(0 if axe=='z' else q),y,z+(q if axe=='z' else 0)),(x+(0 if axe=='z' else q),susp,z+(q if axe=='z' else 0)),.004,n=5,bouts=False) for q in(-L*.38,L*.38)]
def prises(k,x,y,z,n):
    s=n[0];k.boite('blanc',x+s*.03,y,z,.06,.14,.24,.008)
    for q in(-.06,.06): k.cyl('ivoire',(x+s*.058,y,z+q),(x+s*.064,y,z+q),.036,n=18);k.cyl('noir',(x+s*.064,y,z+q),(x+s*.0645,y,z+q),.026,n=18)
def livres(k,x,y,z0,z1,p,s,rg,h=.3,axe='z'):
    """rangée de livres et classeurs, dos vers s"""
    z=z0
    while z<z1-.02:
        w=rg.uniform(.018,.055);hh=h*rg.uniform(.68,.98);c=str(rg.choice(['bleu','rouge','vert','kraft','papier','noir','cartonf','soub','bleu','gris','carton']))
        if z+w>z1 or rg.random()<.06: z+=rg.uniform(.03,.12);continue
        t=rg.choice([0,0,0,0,.09]);d=p*rg.uniform(.78,.96)
        if axe=='z': k.boite(c,x+s*d/2,y+hh/2,z+w/2,d,hh,w-.002,.003,rx=t)
        else: k.boite(c,z+w/2,y+hh/2,x+s*d/2,w-.002,hh,d,.003,rz=t)
        z+=w

def bandeau(k,mur,bas,y,ax=1):
    """soubassement peint : recoupe la matière `mur` à la hauteur y et peint le bas"""
    for i in range(len(k.P)):
        q=k.m[i]==k.T[mur]
        if not q.any(): continue
        P,N,U,m=fend(k.P[i],k.N[i],k.U[i],k.m[i],q,ax,y);b=(m==k.T[mur])&(P[:,:,ax].mean(1)<y);m=m.copy();m[b]=k.T[bas];k.P[i],k.N[i],k.U[i],k.m[i]=P,N,U,m
def dalles(k,x0,x1,z0,z1,y,pas=1.2,manque=.0,rg=None,mat='dalleplafond',rail='blanc'):
    """faux plafond : dalles posées sur une ossature, quelques-unes tombées"""
    for x in np.arange(x0,x1+.01,pas): k.boite(rail,min(x,x1),y,(z0+z1)/2,.024,.03,z1-z0,0)
    for z in np.arange(z0,z1+.01,pas/2): k.boite(rail,(x0+x1)/2,y,min(z,z1),x1-x0,.03,.024,0)
    for x in np.arange(x0,x1-.05,pas):
        for z in np.arange(z0,z1-.05,pas/2):
            if rg is not None and rg.random()<manque: continue
            a,b=min(x+pas,x1)-.012,min(z+pas/2,z1)-.012;k.quad(mat,(x+.012,y+.004,z+.012),(a,y+.004,z+.012),(a,y+.004,b),(x+.012,y+.004,b))
def veste(k,x,y,z,n,m='toilef',bande='jaune',casque=None):
    """tenue d'intervention pendue à sa patère, casque sur la tablette"""
    import bmesh;from mathutils import Matrix
    a=float(np.arctan2(n[0],n[2]));c,s=np.cos(a),np.sin(a);M=lambda u,h,p:(x+u*c+p*s,y+h,z-u*s+p*c)
    def bloc(mat,u,h,p,w,H,d,ry=0,rz=0,arr=.05): k.boite(mat,*M(u,h,p),w,H,d,arr,seg=2,ry=a+ry,rz=rz)
    bloc(m,0,-.40,.13,.46,.74,.19);bloc(m,-.27,-.36,.13,.13,.66,.14,0,-.10);bloc(m,.27,-.36,.13,.13,.66,.14,0,.10);bloc(m,0,-.02,.12,.24,.12,.15,0,0,.04)
    for h in(-.46,-.70): bloc(bande,0,h,.13,.475,.05,.205,arr=.004)
    for u in(-.292,.292): bloc(bande,u,-.60,.13,.145,.045,.155,arr=.004)
    k.cyl('acier',M(0,.03,0),M(0,.05,.13),.008,n=8)
    if casque: k.cyl(casque,M(0,.27,.16),M(0,.36,.16),.155,.12,n=24);k.cyl(casque,M(0,.36,.16),M(0,.42,.16),.12,.04,n=24);k.cyl('noir',M(0,.255,.16),M(0,.275,.16),.175,n=24);k.boite('laiton',*M(0,.35,.30),.07,.09,.02,.01,ry=a)
def bottes(k,x,z,ry,m='caout'):
    c,s=np.cos(ry),np.sin(ry)
    for u in(-.09,.09):
        X,Z=x+u*c,z-u*s;k.boite(m,X+.045*s,.045,Z+.045*c,.1,.09,.28,.03,seg=2,ry=ry);k.cyl(m,(X-.03*s,.08,Z-.03*c),(X-.03*s,.36,Z-.03*c),.055,.065,n=14);k.cyl('jaune',(X-.03*s,.335,Z-.03*c),(X-.03*s,.365,Z-.03*c),.067,n=14)
def liane(k,x,y,z,L,rg,s=(.30,.5),matiere='lierre',tige='ecorce'):
    """liane qui pend : tige souple et feuilles des deux côtés"""
    n=max(3,int(L/.16));P=np.array([[x+.10*np.sin(i*.35+x*3)*min(1,i/4),y-L*i/n,z+.10*np.cos(i*.31+z*3)*min(1,i/4)] for i in range(n+1)]);k.tuyau(tige,[tuple(map(float,p)) for p in P[::3]] if n>5 else [tuple(map(float,P[0])),tuple(map(float,P[-1]))],.008,4,.05,1);T,N,U=[],[],[]
    for i in range(1,n+1):
        for _ in range(1+(i%2)):
            a=rg.uniform(0,6.283);S=rg.uniform(*s)*(1.05-.45*i/n);g=np.array([np.cos(a),0,np.sin(a)]);h=np.array([-np.sin(a)*.25,-1.,np.cos(a)*.25]);h/=np.linalg.norm(h);q=P[i];A,B=q-g*S/2,q+g*S/2;C,D=B+h*S,A+h*S;nn=np.cross(g,h);nn=nn*(1 if rg.random()<.5 else -1)+np.array([0,.5,0]);nn/=np.linalg.norm(nn);T+=[[A,B,C],[A,C,D]];N+=[[nn]*3]*2;U+=[[(0,1),(1,1),(1,0)],[(0,1),(1,0),(0,0)]]
    k.tri(matiere,T,N,U)
def bacs(i):
    """emprises (x0,x1,y,z0,z1) des pièces d'un maillage d'origine (terre des bacs)"""
    z=np.load(f'src/{i}.npz');P=z['p'][z['i']];c=composantes(P);o=[]
    for a in np.unique(c): q=P[c==a].reshape(-1,3);o.append((q[:,0].min(),q[:,0].max(),q[:,1].max(),q[:,2].min(),q[:,2].max()))
    return o
