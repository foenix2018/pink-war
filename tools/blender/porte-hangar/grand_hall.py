"""Grand hall du hangar B : une seule salle entre la grotte R&D et la porte extérieure, assez large pour faire demi-tour.
python grand_hall.py  ->  dist/assets/aegis-rd/grand-hall.glb.gz   (repère : le hangar ; x vers l'atelier, z vers la vallée)"""
import bpy,bmesh,math,gzip,tempfile,numpy as np
from pathlib import Path
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
D=Path(__file__).resolve().parents[3]/'dist/assets';OUT=D/'aegis-rd/grand-hall.glb.gz'
bpy.ops.wm.read_factory_settings(use_empty=True);rg=np.random.default_rng(55)
with tempfile.TemporaryDirectory() as t:                                # la porte et son cadre, déjà modélisés
    f=Path(t)/'p.glb';f.write_bytes(gzip.decompress((D/'aegis-rd/hangar-exterior.glb.gz').read_bytes()));bpy.ops.import_scene.gltf(filepath=str(f))
PORTE=[o for o in bpy.data.objects]
for o in PORTE:
    if o.name.startswith('Sas / identification'):bpy.data.objects.remove(o)
B=lambda x,y,z:Vector((x,-z,y))
def image(p,t=512):
    i=bpy.data.images.load(str(D/p));i.scale(t,t);i.pack();return i
def matiere(n,c=(1,1,1),r=.8,m=0,tex=None,nor=None,em=None,force=1.5):
    a=bpy.data.materials.new(n);a.use_nodes=True;N=a.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Base Color'].default_value=(*c,1)
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=force;return a
    if tex:
        t=N.nodes.new('ShaderNodeTexImage');t.image=image(tex);x=N.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*c,1);N.links.new(t.outputs[0],x.inputs[6]);N.links.new(x.outputs[2],b.inputs['Base Color'])
    if nor:
        t=N.nodes.new('ShaderNodeTexImage');t.image=image(nor);t.image.colorspace_settings.name='Non-Color';q=N.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=.8;N.links.new(t.outputs[0],q.inputs[1]);N.links.new(q.outputs[0],b.inputs['Normal'])
    return a
M=dict(beton=matiere('Béton banché du hall',(.50,.49,.49),.86,0,'m18/mat-coffrage-c.webp','m18/mat-coffrage-n.webp'),
 dalle=matiere('Dalle du hall',(.34,.34,.355),.78,0,'m18/mat-beton-c.webp'),
 roche=matiere('Roche clouée',(.50,.45,.43),.95,0,'creuset/mat-roche-c-m.webp'),
 acier=matiere('Acier graphite',(.055,.062,.075),.58,.35),clair=matiere('Acier galvanisé',(.30,.31,.33),.55,.3),
 jaune=matiere('Peinture de sécurité',(.62,.35,.03),.6),noir=matiere('Peinture noire',(.018,.018,.02),.75),blanc=matiere('Marquage blanc',(.70,.69,.66),.8),
 rouge=matiere('Matériel incendie',(.42,.025,.03),.45),caoutchouc=matiere('Caoutchouc',(.022,.022,.024),.92),toile=matiere('Bâche olive',(.13,.14,.10),.95),bois=matiere('Bois de caisse',(.30,.21,.13),.85),
 lampe=matiere('Luminaires du hall',em=(1,.91,.79),force=3.2),guide=matiere('Guidage rose',em=(1,.05,.28),force=.75),ecran=matiere('Écran de charge',em=(.25,.95,.75),force=1.2))
E={'beton':3.8,'dalle':3.6,'roche':3.4,'toile':1.2,'bois':1.1};O=[]
def poser(bm,mat,lisse=False):
    me=bpy.data.meshes.new(mat);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(M[mat])
    for p in me.polygons:p.use_smooth=lisse
    o=bpy.data.objects.new(mat,me);bpy.context.collection.objects.link(o);O.append((mat,o));return o
def prisme(mat,profil,axe,a,b,ch=.02,seg=1,lisse=False):
    f={'x':lambda p,t:B(t,p[1],p[0]),'y':lambda p,t:B(p[0],t,p[1]),'z':lambda p,t:B(p[0],p[1],t)}[axe];bm=bmesh.new();A=[bm.verts.new(f(p,a)) for p in profil];C=[bm.verts.new(f(p,b)) for p in profil];n=len(profil)
    bm.faces.new(A);bm.faces.new(C[::-1])
    for i in range(n):bm.faces.new((A[i],A[(i+1)%n],C[(i+1)%n],C[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if ch:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=ch,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    return poser(bm,mat,lisse)
def bloc(mat,x0,x1,y0,y1,z0,z1,ch=.02,seg=1):return prisme(mat,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],'z',z0,z1,ch,seg)
def rond(mat,a,b,c,r,axe,L,n=18,ch=.01):                                 # a,b : centre dans le plan du profil ; c : départ sur l'axe
    return prisme(mat,[(a+r*math.cos(i/n*math.tau),b+r*math.sin(i/n*math.tau)) for i in range(n)],axe,c,c+L,ch)
def tube(mat,P,r,n=8):                                                  # tuyau souple passant par des points (x,y,z)
    P=[Vector(B(*p)) for p in P];Q=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(5):t=k/5;Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q.append(P[-1]);bm=bmesh.new();R=[];u=Vector((0,0,1))
    for i,q in enumerate(Q):
        t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized();s=t.cross(u) if abs(t.dot(u))<.95 else t.cross(Vector((1,0,0)));s.normalize();w=s.cross(t);R.append([bm.verts.new(q+(s*math.cos(k/n*math.tau)+w*math.sin(k/n*math.tau))*r) for k in range(n)])
    for a,b in zip(R,R[1:]):
        for k in range(n):bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
    bm.faces.new(R[0][::-1]);bm.faces.new(R[-1]);poser(bm,mat,True)
def tore(mat,x,y,z,R,r,axe,n=26,m=9,larg=1):
    bm=bmesh.new();V=[]
    for i in range(n):
        a=i/n*math.tau;L=[]
        for k in range(m):
            f=k/m*math.tau;d=R+r*math.cos(f);h=r*larg*math.sin(f);p={'x':(h,d*math.sin(a),d*math.cos(a)),'y':(d*math.cos(a),h,d*math.sin(a)),'z':(d*math.cos(a),d*math.sin(a),h)}[axe];L.append(bm.verts.new(B(x+p[0],y+p[1],z+p[2])))
        V.append(L)
    for i in range(n):
        for k in range(m):bm.faces.new((V[i][k],V[(i+1)%n][k],V[(i+1)%n][(k+1)%m],V[i][(k+1)%m]))
    return poser(bm,mat,True)
def texte(t,x,y,z,h,sol=False,rot=0,mat='blanc'):
    c=bpy.data.curves.new(t,'FONT');c.body=t;c.size=h;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.003;c.resolution_u=2;o=bpy.data.objects.new(t,c);bpy.context.collection.objects.link(o);o.rotation_euler=(0,0,rot) if sol else (math.pi/2,0,rot);o.location=B(x,y,z);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.transform(o.matrix_world);bpy.data.objects.remove(o);me.materials.clear();me.materials.append(M[mat]);q=bpy.data.objects.new(mat,me);bpy.context.collection.objects.link(q);O.append((mat,q))
def peinture(P,y=.008,mat='blanc'):prisme(mat,P,'y',.002,y,0)
XA,XB,ZA,ZF,H=-14.05,24.0,60.4,73.35,7.0;DG,DD=-13.8,3.0                 # murs, portique, mur de façade, plafond ; baie de la porte
XS=[-13.75,-9.45,-5.2,-.95,3.95,8.1,12.25,16.35,20.35,23.7]
# --- dalle coulée en panneaux
for i in range(8):
    for k in range(3):
        a,b=XA-.2+i*(XB-XA+.4)/8,XA-.2+(i+1)*(XB-XA+.4)/8;c,d=[59.95,64.45,69.0,73.72][k:k+2];bloc('dalle',a+.012,b-.012,-.25,rg.uniform(-.004,.0),c+.012,d-.012,.012)
bloc('noir',XA-.2,XB+.2,-.3,-.018,59.95,73.7,0);bloc('acier',DG,DD,-.02,.006,72.55,72.85,0)
for x in np.arange(DG+.12,DD-.08,.118):bloc('noir',x,x+.05,.004,.010,72.58,72.82,0)
# --- façade intérieure : panneaux de béton de part et d'autre de la porte et au-dessus
def pan(x0,x1,y0,y1,z0,z1,creux):                                       # panneau encadré, champ en retrait
    bloc('beton',x0,x1,y0,y1,z0+.09*(creux>0),z1-.09*(creux<0),.015);e=.17
    for q in((x0,x1,y0,y0+e),(x0,x1,y1-e,y1),(x0,x0+e,y0+e,y1-e),(x1-e,x1,y0+e,y1-e)):bloc('beton',*q,z0,z1,.012)
    for x in(x0+.5,x1-.5):
        for y in(y0+.6,y1-.6):rond('noir',x,y,(z0+.085 if creux>0 else z1-.095),.03,'z',.01,8,0)
X=[3.55]+[x for x in XS if x>3.9][1:]+[XB]
for a,b in zip(X,X[1:]):
    if b-a>1:pan(a,b,.0,3.45,ZF,ZF+.5,1);pan(a,b,3.45,H,ZF,ZF+.5,1)
bloc('beton',XA-.3,3.55,5.72,H+.2,ZF-.05,ZF+.55,.04,2);bloc('beton',XA-.3,DG-.42,0,5.8,ZF,ZF+.55,.02)
# À droite en venant du sas, le hall communique avec l'alvéole B03.
# Portée libre de 9,60 m, linteau à 5,10 m. Le sol de B03 rejoint la dalle à x=-14,25.
bloc('beton',XA-.45,XA,0,H,60.4,62.1,.03)
bloc('beton',XA-.45,XA,0,H,71.7,73.4,.03)
bloc('beton',XA-.45,XA,5.1,H,62.1,71.7,.03)
# --- portique de la grotte : la salle s'ouvre sur toute sa largeur
for s in(-1,1):
    x=s*15.05;prisme('beton',[(x-.95,59.35),(x+.95,59.35),(x+.95,60.75),(x-.95,60.75)],'y',-.1,7.3,.12,3);bloc('acier',x-1.02,x+1.02,0,.42,59.28,60.82,.03)
    for i in range(9):y=.46+i*.17;bloc('jaune' if i%2 else 'noir',x-.965,x+.965,y,y+.17,59.33,60.77,.0)
    for y in(2.6,4.2,5.8):bloc('noir',x-.96,x+.96,y-.012,y+.012,59.34,60.76,0)
prisme('beton',[(59.2,6.75),(60.2,6.42),(60.9,6.75),(60.9,9.0),(59.55,9.3),(59.2,8.9)],'x',-16.4,16.4,.08,2)
for x in np.linspace(-13.5,13.5,10):prisme('beton',[(58.95,6.95),(59.25,6.75),(59.25,8.95),(58.95,8.7)],'x',x-.2,x+.2,.04)
for y in(7.45,8.2):bloc('noir',-16.3,16.3,y-.012,y+.012,59.185,59.3,0)
bloc('acier',-5.1,5.1,7.05,7.95,58.78,58.98,.05,2);texte('HANGAR B   ·   SORTIE VALLÉE',0,7.5,58.765,.44,rot=math.pi)
for x in(-4.75,4.75):bloc('guide',x-.05,x+.05,7.2,7.8,58.755,58.79,0)
# --- fond est : roche mise à nu, boulonnée, treillis
def paroi(f,U,W,nu,nw,am=.55):
    bm=bmesh.new();V=[]
    for i in range(nu+1):
        L=[]
        for k in range(nw+1):
            u,w=U[0]+(U[1]-U[0])*i/nu,W[0]+(W[1]-W[0])*k/nw;q=Vector((u*.33,w*.33,7.7));d=am*(noise.noise(q)*.9+.55*abs(noise.noise(q*2.3))+.28*noise.noise(q*5.1));L.append(bm.verts.new(f(u,w,d)))
        V.append(L)
    for i in range(nu):
        for k in range(nw):bm.faces.new((V[i][k],V[i+1][k],V[i+1][k+1],V[i][k+1]))
    return poser(bm,'roche',False)
paroi(lambda u,w,d:B(XB+.25-max(d,-.5),w,u),(60.2,73.8),(-.2,H+.3),34,20);paroi(lambda u,w,d:B(u,w,ZA+.1+max(d,-.5)),(15.4,24.6),(-.2,H+.3),24,20)
for i in range(4):
    for k in range(3):
        z,y=62+i*3.4+rg.uniform(-.3,.3),1.6+k*1.9+rg.uniform(-.2,.2);bloc('clair',XB-.62,XB-.58,y-.13,y+.13,z-.13,z+.13,.01);rond('acier',z,y,XB-.72,.03,'x',.7,8,.004)
for i in range(3):
    for k in range(3):x,y=17+i*2.7+rg.uniform(-.3,.3),1.6+k*1.9+rg.uniform(-.2,.2);bloc('clair',x-.13,x+.13,y-.13,y+.13,ZA+.86,ZA+.9,.01);rond('acier',x,y,ZA+.2,.03,'z',.78,8,.004)
bloc('beton',15.9,XB+.2,-.05,.5,ZA,ZA+1.0,.05,2);bloc('beton',XB-.75,XB+.2,-.05,.5,ZA+.9,ZF,.05,2)
# --- ossature : fermes en I avec goussets, poteaux, pannes
def I_z(x,y0,y1,z0,z1,w=.16,e=.035):
    bloc('acier',x-w,x+w,y0,y0+e,z0,z1,.006);bloc('acier',x-w,x+w,y1-e,y1,z0,z1,.006);bloc('acier',x-.016,x+.016,y0+e,y1-e,z0,z1,0)
    for z in np.arange(z0+1.1,z1-.3,2.1):bloc('acier',x-w+.02,x+w-.02,y0+e,y1-e,z-.012,z+.012,0)
for x in XS:
    I_z(x,H-.62,H-.02,60.7,ZF+.02)
    fonds=[(ZF-.02,-1)] if x>3.5 else [];fonds+=[(ZA+.62,1)] if x>16 else []
    for z,s in fonds:
        z0,z1=sorted((z,z+s*.34));bloc('acier',x-.17,x+.17,0,H-.6,z0,z0+.03,.005);bloc('acier',x-.17,x+.17,0,H-.6,z1-.03,z1,.005);bloc('acier',x-.016,x+.016,0,H-.6,z0,z1,0);bloc('acier',x-.26,x+.26,0,.035,z0-.08,z1+.08,.008);bloc('jaune',x-.18,x+.18,.05,1.15,(z1-.004 if s>0 else z0-.008),(z1+.008 if s>0 else z0+.004),0)
        prisme('acier',[(z+s*.34,H-.62),(z+s*1.25,H-.62),(z+s*.34,H-1.5)],'x',x-.02,x+.02,0)
        for dx in(-.2,.2):
            for zz in(z0-.03,z1+.03):rond('clair',x+dx,zz,.035,.022,'y',.035,6,0)
for z in(62.3,65.3,68.3,71.3):
    bloc('acier',XA,XB,H-.16,H-.02,z-.05,z+.05,.006)
bloc('beton',XA-.4,XB+.4,H,H+.28,60.3,ZF+.5,.02)
for z in np.arange(60.9,73.3,.31):bloc('clair',XA,XB,H-.035,H+.01,z-.07,z+.07,0)  # bac acier du plafond
# --- gaine d'air, chemins de câbles, luminaires
rond('clair',62.05,H-1.06,XA+.3,.36,'x',XB-XA-1.4,24,0)
for x in np.arange(XA+.9,XB-1.2,2.13):rond('acier',62.05,H-1.06,x,.385,'x',.05,24,0)
for x in np.arange(XA+2.2,XB-2,4.26):
    prisme('clair',[(x-.32,61.85),(x+.32,61.85),(x+.24,62.25),(x-.24,62.25)],'y',H-1.62,H-1.36,.02);[bloc('noir',x-.27+k*.09,x-.235+k*.09,H-1.632,H-1.6,61.9,62.2,0) for k in range(7)]
for x in XS[1:-1]:bloc('acier',x-.02,x+.02,H-.72,H-.6,61.65,62.45,0)
for z in(66.6,66.95):bloc('clair',XA+.2,XB-.9,H-.95,H-.83,z-.012,z+.012,0)
for x in np.arange(XA+.5,XB-1,.42):bloc('clair',x-.015,x+.015,H-.95,H-.93,66.6,66.95,0)
for k,(z,r,m) in enumerate(((66.68,.028,'caoutchouc'),(66.76,.036,'caoutchouc'),(66.86,.022,'rouge'))):rond(m,z,H-.90,XA+.3,r,'x',XB-XA-1.4,8,0)
bloc('guide',XA+.3,XB-1,H-.915,H-.895,66.915,66.935,0)
for x in XS[1:-1]:bloc('acier',x-.012,x+.012,H-.96,H-.6,66.76,66.79,0)
LX=[(a+b)/2 for a,b in zip(XS,XS[1:])][:-1]
for x in LX:
    for z in(64.3,70.4):
        prisme('acier',[(x-.62,z-.24),(x+.62,z-.24),(x+.72,z-.14),(x+.72,z+.14),(x+.62,z+.24),(x-.62,z+.24),(x-.72,z+.14),(x-.72,z-.14)],'y',H-1.12,H-.96,.02);bloc('lampe',x-.58,x+.58,H-1.135,H-1.115,z-.17,z+.17,0)
        for dx in(-.5,.5):bloc('acier',x+dx-.01,x+dx+.01,H-.97,H-.1,z-.01,z+.01,0)
# --- marquages : couloir rose, baies, aire de demi-tour
for s in(-1,1):
    for z in np.arange(60.1,72.3,2.05):bloc('guide',s*2.45-.04,s*2.45+.04,.0,.012,z,z+1.9,0);bloc('noir',s*2.7-.10,s*2.7+.10,.0,.014,z,z+1.9,.004)
cx,cz,Rr=14.6,66.9,5.6
for i in range(24):
    a,b=(i+.12)/24*math.tau,(i+.72)/24*math.tau;P=[(cx+Rr*math.cos(t),cz+Rr*math.sin(t)) for t in np.linspace(a,b,4)]+[(cx+(Rr-.13)*math.cos(t),cz+(Rr-.13)*math.sin(t)) for t in np.linspace(b,a,4)];peinture(P)
for g in(0,math.pi):
    P=[(cx+q*math.cos(t+g),cz+q*math.sin(t+g)) for q,ts in((3.3,np.linspace(.5,2.35,9)),(3.0,np.linspace(2.35,.5,9))) for t in ts];peinture(P)
    f=lambda q,t:(cx+q*math.cos(t+g),cz+q*math.sin(t+g));peinture([f(3.62,2.35),f(2.68,2.35),f(3.15,2.72)])
texte('DEMI-TOUR',cx,.006,cz,.62,True)
for i in range(30):
    x=DG+.25+i*.56
    if x<DD-.55:peinture([(x,71.75),(x+.27,71.75),(x+.52,72.1),(x+.25,72.1)],.009,'jaune')
for i in range(11):peinture([(3.7+i*.4,72.3),(3.9+i*.4,72.3),(4.35+i*.4,73.2),(4.15+i*.4,73.2)],.007,'jaune')
# --- matériel : tout ce qui suit a son volume de collision dans aegis-rd-layout.js (HALL_MATERIEL)
# dévidoir, extincteurs, armoire incendie, contre la façade
x=5.6;bloc('rouge',x-.62,x+.62,.62,1.86,ZF-.36,ZF-.02,.03,2);tore('caoutchouc',x,1.24,ZF-.42,.36,.075,'z',28,8);tore('caoutchouc',x,1.24,ZF-.42,.22,.07,'z',24,8);rond('clair',x,1.24,ZF-.55,.13,'z',.2,18);tube('caoutchouc',[(x+.36,1.2,ZF-.42),(x+.5,.9,ZF-.46),(x+.52,.55,ZF-.46),(x+.4,.35,ZF-.44)],.03);bloc('clair',x+.33,x+.47,.2,.38,ZF-.5,ZF-.38,.02)
for x in(6.65,7.05):
    rond('rouge',x,ZF-.24,.12,.095,'y',.52,18,.03);rond('acier',x,ZF-.24,.64,.03,'y',.12,10,.004);bloc('acier',x-.09,x+.05,.74,.78,ZF-.27,ZF-.21,.008);tube('caoutchouc',[(x+.03,.70,ZF-.27),(x+.13,.6,ZF-.33),(x+.13,.4,ZF-.34)],.014,6);bloc('acier',x-.12,x+.12,.06,.12,ZF-.36,ZF-.1,.01)
# armoires d'outillage
for i,x in enumerate((9.0,10.05,11.1)):
    bloc('acier',x,x+1.0,.08,2.05,ZF-.66,ZF-.06,.02,2);bloc('noir',x+.03,x+.97,0,.09,ZF-.6,ZF-.1,0)
    for k in(0,1):bloc('clair' if i==1 else 'acier',x+.03+k*.475,x+.495+k*.475,.13,2.0,ZF-.685,ZF-.655,.01);[bloc('noir',x+.13+k*.475,x+.38+k*.475,1.62+j*.06,1.645+j*.06,ZF-.69,ZF-.683,0) for j in range(4)]
    bloc('clair',x+.45,x+.475,.95,1.15,ZF-.72,ZF-.68,.005);bloc('clair',x+.53,x+.555,.95,1.15,ZF-.72,ZF-.68,.005)
bloc('toile',9.1,10.2,2.05,2.35,ZF-.62,ZF-.12,.07,3);bloc('bois',10.7,11.8,2.05,2.42,ZF-.6,ZF-.12,.015)
# établi avec étau et lampe
x0,x1,z0,z1=17.0,20.2,ZF-.92,ZF-.08;bloc('bois',x0,x1,.88,.95,z0,z1,.012)
for x in(x0+.08,(x0+x1)/2,x1-.08):
    for z in(z0+.08,z1-.08):bloc('acier',x-.04,x+.04,0,.88,z-.04,z+.04,.006)
bloc('acier',x0+.05,x1-.05,.24,.28,z0+.06,z1-.04,.006);bloc('acier',x0+1.7,x1-.15,.5,.87,z0+.03,z1-.1,.012);[bloc('clair',x0+1.75+k*.47,x0+2.15+k*.47,.54,.84,z0+.005,z0+.035,.008) for k in range(3)]
bloc('acier',x0+.35,x0+.62,.95,1.05,z0+.02,z0+.42,.02);bloc('clair',x0+.33,x0+.64,1.05,1.2,z0+.2,z0+.28,.012);bloc('clair',x0+.33,x0+.64,1.05,1.2,z0+.02,z0+.1,.012);rond('clair',x0+.485,1.1,z0-.16,.02,'z',.3,10,.003)
bloc('acier',x0,x1,1.35,2.35,z1-.02,z1+.02,.008)
for i in range(9):bloc('clair',x0+.3+i*.31,x0+.35+i*.31,1.5+.1*(i%3),2.1-.07*(i%2),z1-.05,z1-.02,.008);bloc('clair',x0+.27+i*.31,x0+.38+i*.31,2.06-.07*(i%2),2.18-.07*(i%2),z1-.055,z1-.02,.012)
bloc('rouge',x0+1.0,x0+1.5,.95,1.17,z0+.3,z0+.55,.02,2);tube('acier',[(x0+1.08,1.17,z0+.42),(x0+1.12,1.25,z0+.42),(x0+1.38,1.25,z0+.42),(x0+1.42,1.17,z0+.42)],.012,6)
# râtelier de roues du T-01
for k,y in enumerate((.12,1.18)):
    for z in(64.05,65.2,66.35):tore('caoutchouc',XB-1.15,y+.47,z,.335,.15,'x',30,10,1.25);rond('acier',z,y+.47,XB-1.28,.21,'x',.26,16,.02);[rond('clair',z+.12*math.cos(j*1.2566),y+.47+.12*math.sin(j*1.2566),XB-1.31,.018,'x',.04,6,0) for j in range(5)]
    for x in(XB-1.42,XB-.9):bloc('acier',x-.025,x+.025,y-.04,y+.02,63.4,67.0,.005)
for z in(63.4,67.0):
    for x in(XB-1.42,XB-.9):bloc('acier',x-.03,x+.03,0,2.35,z-.03,z+.03,.006)
    bloc('acier',XB-1.42,XB-.9,2.29,2.35,z-.03,z+.03,.005);prisme('acier',[(XB-1.42,.2),(XB-1.38,.2),(XB-.9,2.2),(XB-.94,2.2)],'z',z-.012,z+.012,0)
# caisses sanglées sur palettes
for x,z,h,m in((21.1,71.4,2,'bois'),(22.3,69.4,1,'toile')):
    for k in(-.45,0,.45):bloc('bois',x-.55,x+.55,0,.09,z+k-.05,z+k+.05,.006)
    for k in range(6):bloc('bois',x-.6+k*.21,x-.44+k*.21,.09,.12,z-.5,z+.5,.004)
    for j in range(h):
        y=.12+j*.62;bloc(m,x-.52,x+.52,y,y+.6,z-.46,z+.46,.02 if m=='bois' else .06,2)
        if m=='bois':
            for a in(-.5,.42):
                for s in(-1,1):bloc('bois',x+a,x+a+.08,y,y+.6,z+s*.47-.012,z+s*.47+.012,.004)
            for yy in(y+.02,y+.5):
                for s in(-1,1):bloc('bois',x-.5,x+.5,yy,yy+.08,z+s*.475-.012,z+s*.475+.012,.004)
    for a in(-.25,.25):bloc('noir',x+a-.02,x+a+.02,.1,.125+h*.62,z-.49,z+.49,.004)
# bidons et groupe d'air
for i,(x,z) in enumerate(((17.0,62.35),(17.65,62.15),(17.35,62.95))):
    rond(('acier','rouge','acier')[i],x,z,0,.29,'y',.88,26,.02);[tore(('acier','rouge','acier')[i],x,y,z,.292,.014,'y',26,6) for y in(.3,.6)];rond('noir',x+.14,z,.875,.035,'y',.02,10,0)
bloc('acier',20.2,22.4,.12,1.5,61.6,62.7,.05,2);[bloc('noir',20.35+k*.13,20.42+k*.13,.4,1.25,62.69,62.715,0) for k in range(8)];bloc('noir',20.25,22.35,0,.13,61.65,62.65,0);rond('clair',21.9,1.0,62.6,.2,'z',.13,20,.02);prisme('clair',[(20.9,61.75),(21.6,61.75),(21.6,62.35),(20.9,62.35)],'y',1.45,H-1.3,.03)
# borne de recharge du T-01 : dans la grotte, à côté de sa baie
x,z=13.35,52.0;bloc('beton',x-.45,x+.45,0,.1,z-.45,z+.45,.02);prisme('acier',[(x-.3,z-.32),(x+.3,z-.32),(x+.3,z+.32),(x-.3,z+.32)],'y',.1,1.75,.05,3);bloc('ecran',x-.312,x-.298,1.25,1.5,z-.2,z+.2,0);bloc('guide',x-.31,x-.299,.3,1.1,z-.29,z-.27,0);bloc('noir',x-.36,x-.29,.85,1.1,z+.02,z+.2,.02)
tube('caoutchouc',[(x-.34,.95,z+.11),(x-.62,.55,z+.12),(x-.7,.12,z+.05),(x-.95,.045,z-.3),(x-.75,.045,z-.75),(x-.4,.045,z-.6),(x-.45,.05,z-.4)],.028)
# Pour le second export, conserver le même atelier de matériaux, le repère et la cuisson.
import sys,runpy
if '--chasse' in sys.argv:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    O.clear()
    OUT=D/'aegis-rd/aile-chasse.glb.gz'
    runpy.run_path(str(Path(__file__).with_name('aile_chasse.py')),init_globals=globals())
elif '--drone' in sys.argv or '--tourelle' in sys.argv:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    O.clear()
    OUT=D/('aegis-rd/cible-'+('air' if '--drone' in sys.argv else 'sol')+'.glb.gz')
    runpy.run_path(str(Path(__file__).with_name('cibles_chasse.py')),init_globals=globals())
# --- UV métriques, normales, occlusion cuite
P=[];F=[]
for m,o in O:
    b=len(P);P+=[v.co.copy() for v in o.data.vertices];F+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
bvh=BVHTree.FromPolygons(P,F);R=[]
for i in range(26):
    a=math.acos(math.sqrt(1-(i+.5)/26));f=i*2.39996;R.append(Vector((math.sin(a)*math.cos(f),math.sin(a)*math.sin(f),math.cos(a))))
groupe={}
for m,o in O:groupe.setdefault(m,[]).append(o)
EM=('lampe','guide','ecran');tri=0
for m,L in groupe.items():
    if m in('beton','dalle'):
        for o in L:
            bm=bmesh.new();bm.from_mesh(o.data)
            for _ in range(5):
                e=[q for q in bm.edges if q.calc_length()>(1.7 if m=='beton' else 1.25)]
                if not e:break
                bmesh.ops.subdivide_edges(bm,edges=e,cuts=1,use_grid_fill=True)
            bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;me=o.data;o.name=me.name=('B03 / ' if '--chasse' in sys.argv else 'Grand hall / ')+M[m].name;uv=me.uv_layers.new(name='UV') if not me.uv_layers else me.uv_layers[0];e=E.get(m,2);cuit=m not in EM;col=me.color_attributes.new('Col','BYTE_COLOR','CORNER') if cuit else None;uv=me.uv_layers[0];cache={};tri+=sum(len(p.vertices)-2 for p in me.polygons);print(m,sum(len(p.vertices)-2 for p in me.polygons))
    for p in me.polygons:
        n=p.normal.copy();k=max(range(3),key=lambda i:abs(n[i]))
        for l in p.loop_indices:
            v=me.vertices[me.loops[l].vertex_index].co;uv.data[l].uv=[q/e for q in ((v.y,v.z),(v.x,v.z),(v.x,v.y))[k]]
            if not cuit:continue
            q=(me.loops[l].vertex_index,tuple(round(c,1) for c in n))
            if q not in cache:
                w=Vector((0,0,1)).rotation_difference(n);s=v+n*.03+(p.center-v)*.02;t=0
                for r in R:
                    h=bvh.ray_cast(s,w@r,2.6);t+=1 if h[0] is None else min(1,h[3]/2.6)**.7
                a=.22+.78*t/len(R);j=.92+.11*noise.noise(v*.9)+.06*noise.noise(v*3.1);cache[q]=min(1,a*j)
            a=cache[q];col.data[l].color=(a,a*.985,a*.97,1)
bpy.ops.object.select_all(action='SELECT')
if '--chasse' in sys.argv:
    # Contact au sol détachable, axes locaux du chasseur (nez vers -X).
    vertices=[];faces=[];alpha=[]
    def penombre(x,z,u,v,a):
        n=24;base=len(vertices);vertices.append(B(x,0,z));alpha.append(a)
        for k,r in enumerate([.36,.63,.82,1]):
            for i in range(n):
                t=i*math.tau/n;j=base+1+k*n+i;l=base+1+k*n+(i+1)%n
                vertices.append(B(x+r*u*math.cos(t),0,z+r*v*math.sin(t)))
                alpha.append(a*[.9,.55,.18,0][k])
                faces.append((base,l,j) if k==0 else (j-n,l-n,l,j))
    penombre(0,0,4.78,2.4,.74)
    for x in [-2.16,2.29]:
        for s in [-1,1]:
            penombre(x,1.04*s,.65,.36,.91)
            penombre(x,1.55*s,1.48,1.26,.36)
    me=bpy.data.meshes.new('B03_Ombre');me.from_pydata(vertices,[],faces);me.update()
    col=me.color_attributes.new('Col','BYTE_COLOR','POINT')
    for i,a in enumerate(alpha):col.data[i].color=(0,0,0,a)
    me.materials.append(matiere('Pénombre'))
    ob=bpy.data.objects.new('B03_Ombre',me);bpy.context.collection.objects.link(ob)
with tempfile.TemporaryDirectory() as t:
    f=Path(t)/'h.glb';bpy.ops.export_scene.gltf(filepath=str(f),export_format='GLB',export_yup=True,export_animations=False,export_image_format='WEBP',export_image_quality=82,export_vertex_color='ACTIVE',export_all_vertex_colors=False);OUT.write_bytes(gzip.compress(f.read_bytes(),9,mtime=0))
print('triangles',tri,'octets',OUT.stat().st_size,[o.name for o in bpy.data.objects if o.type!='MESH' or 'Hangar' in o.name])
