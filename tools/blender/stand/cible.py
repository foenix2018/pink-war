# Cible escamotable en acier : plaque biseautée, charnière à ressort, mât, socle motorisé → dist/assets/stand/cible.glb
# La silhouette est celle du jeu (TARGET_OUTLINE) : les tirs sont jugés sur ce contour.
import bpy,bmesh,math,json,sys,numpy as np
from mathutils import Matrix,Vector
from PIL import Image,ImageDraw,ImageFilter,ImageFont
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/';SORTIE=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../dist/assets/stand/cible.glb'
O=json.load(open(D+'contour.json'));bpy.ops.wm.read_factory_settings(use_empty=True)
# --- peinture : 1024 x 1024 couvre x −1…1, y 0…2
N=1024;ec=2.12;r=np.random.default_rng(41)
def bruit(c,s,g):
    q=np.random.default_rng(g).normal(0,1,(N//c+3,N//c+3)).astype('f4');q=np.asarray(Image.fromarray(q).resize((N+c,N+c),Image.BICUBIC))[:N,:N];return q*s
P=lambda x,y:((x/ec+.5)*N,N-(y/ec+.02)*N)
fond=np.ones((N,N,3),'f4')*np.array([206,199,184]);fond+=(bruit(120,7,1)+bruit(24,4,2)+bruit(3,3,3))[...,None]
im=Image.fromarray(fond.clip(0,255).astype('u1'));d=ImageDraw.Draw(im)
def rond(cx,cy,a,b,c): x0,y0=P(cx-b,cy+b);x1,y1=P(cx+b,cy-b);d.ellipse([x0,y0,x1,y1],outline=c,width=max(2,int((b-a)*N/ec)))
rose=(196,58,112);noir=(44,42,42)
rond(0,.94,.225,.262,rose);rond(0,.94,.395,.415,noir);x0,y0=P(-.07,1.01);x1,y1=P(.07,.87);d.ellipse([x0,y0,x1,y1],fill=rose);rond(0,1.80,.104,.126,rose)
for a in(-1,1): d.rectangle([*P(a*.36-.012,.30),*P(a*.36+.012,.10)],fill=noir)
f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',34);d.text(P(0,.20),'AR 500',fill=noir,font=f,anchor='mm')
bord=[P(x,y+.94) for x,y in O];d.line(bord+[bord[0]],fill=rose,width=30)
a=np.asarray(im).astype('f4');acier=np.array([112,110,108],'f4')+bruit(5,9,7)[...,None]+bruit(60,8,8)[...,None];rouil=np.array([104,66,44],'f4')+bruit(9,10,9)[...,None]
yy,xx=np.mgrid[0:N,0:N].astype('f4');mas=np.zeros((N,N),'f4');halo=np.zeros((N,N),'f4');dep=np.zeros((N,N),'f4')
for i in range(74):
    z=r.random();cx,cy=(r.normal(0,.20),.94+r.normal(0,.24)) if z<.72 else (r.normal(0,.10),1.78+r.normal(0,.09)) if z<.88 else (r.uniform(-.5,.5),r.uniform(.2,1.5))
    X,Y=P(cx,cy);R=r.uniform(6,12);dx,dy=xx-X,yy-Y;q=np.hypot(dx,dy);t=np.arctan2(dy,dx);k=1+.35*np.sin(t*7+i)+.25*np.sin(t*13+2*i)
    mas=np.maximum(mas,np.clip((R*1.5*k-q)/3,0,1));halo=np.maximum(halo,.75*np.clip(1-q/(R*4.2*k),0,1)**1.3);dep=np.maximum(dep,np.clip((R*.55-q)/2,0,1))
use=np.clip((bruit(30,1,21)+bruit(7,.6,22)-1.55)*2.2,0,1);s=Image.new('L',(N,N),0);ImageDraw.Draw(s).polygon(bord,fill=255);dist=np.asarray(s.filter(ImageFilter.GaussianBlur(16))).astype('f4')/255
arete=np.clip((.80-dist)*4+bruit(8,.35,23),0,1)*(np.asarray(s)>0);use=np.maximum(use,arete*.9)
coul=np.clip(1-np.abs(xx-N/2)/(N*.35),0,1)*np.clip(bruit(14,1,31).mean(0,keepdims=True)*4,0,1)*.25
a=a*(1-halo[...,None]*.62)+np.array([58,57,58])*halo[...,None]*.62;a=a*(1-use[...,None])+(acier*.6+rouil*.4)*use[...,None];a=a*(1-mas[...,None])+(acier*1.18)*mas[...,None];a=a*(1-dep[...,None]*.8)+30*dep[...,None]*.8;a*=(1-coul[...,None]*.5)
a[yy>N*.86]*=.80
alb=Image.fromarray(a.clip(0,255).astype('u1'));rug=np.clip(.74-.34*mas-.18*use+.10*halo+bruit(6,.03,33),.22,1);met=np.clip(np.maximum(mas,use*.85),0,1);rm=np.stack([np.ones_like(rug),rug,met],2)
alb.save(D+'cible-a.png');Image.fromarray((rm*255).astype('u1')).save(D+'cible-rm.png')
def mat(n,c=(1,1,1),m=0,ru=.6,tex=False):
    M=bpy.data.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=m;b.inputs['Roughness'].default_value=ru
    if tex:
        L=M.node_tree.links;A=M.node_tree.nodes.new('ShaderNodeTexImage');A.image=bpy.data.images.load(D+'cible-a.png');B=M.node_tree.nodes.new('ShaderNodeTexImage');B.image=bpy.data.images.load(D+'cible-rm.png');B.image.colorspace_settings.name='Non-Color';S=M.node_tree.nodes.new('ShaderNodeSeparateColor');L.new(A.outputs[0],b.inputs['Base Color']);L.new(B.outputs[0],S.inputs[0]);L.new(S.outputs[1],b.inputs['Roughness']);L.new(S.outputs[2],b.inputs['Metallic'])
    return M
MP=mat('cible peinte',tex=True);MA=mat('cible acier',(.17,.17,.175),.75,.46);MN=mat('cible noir',(.018,.018,.020),.2,.62);MJ=mat('cible jaune',(.52,.30,.035),.0,.6);MZ=mat('cible ressort',(.34,.33,.31),.9,.34)
# repère du jeu (y vers le haut) → Blender (z vers le haut)
V=lambda x,y,z:Vector((x,-z,y))
def objet(nom,pieces):
    """pieces : (bmesh en repère Blender, matière)"""
    me=bpy.data.meshes.new(nom);T=bmesh.new();mats=[]
    for b,m in pieces:
        if m not in mats: mats.append(m)
        i=mats.index(m);[setattr(f,'material_index',i) for f in b.faces];t=bpy.data.meshes.new('t');b.to_mesh(t);T.from_mesh(t);b.free();bpy.data.meshes.remove(t)
    T.to_mesh(me);T.free();[me.materials.append(m) for m in mats];o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o)
    uv=me.uv_layers.new(name='UVMap');co=np.array([v.co for v in me.vertices])
    for l in me.loops: v=co[l.vertex_index];uv.data[l.index].uv=(v[0]/ec+.5,v[2]/ec+.02)
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(34));return o
def bloc(x,y,z,w,h,p,ch=.004,rot=None):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.transform(b,matrix=Matrix.Diagonal((w,p,h,1)),verts=b.verts)
    if ch: bmesh.ops.bevel(b,geom=b.edges[:],offset=ch,segments=2,affect='EDGES',profile=.6)
    bmesh.ops.transform(b,matrix=Matrix.Translation(V(x,y,z))@(rot or Matrix()),verts=b.verts);return b
def cyl(a,c,r0,n=20,ch=.003,r1=None):
    a,c=V(*a),V(*c);L=(c-a).length;b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=r0,radius2=r0 if r1 is None else r1,depth=L)
    if ch: bmesh.ops.bevel(b,geom=[e for e in b.edges if any(len(f.verts)>4 for f in e.link_faces)],offset=ch,segments=2,affect='EDGES')
    bmesh.ops.transform(b,matrix=Matrix.Translation((a+c)/2)@(c-a).to_track_quat('Z','Y').to_matrix().to_4x4(),verts=b.verts);return b
def spire(x0,x1,R,e,t,n=12):
    """ressort d'axe x : fil d'acier enroulé"""
    b=bmesh.new();m=t*14;C=[Vector((x0+(x1-x0)*i/m,math.cos(2*math.pi*i*t/m)*R,math.sin(2*math.pi*i*t/m)*R)) for i in range(m+1)];A=[]
    for i,c in enumerate(C):
        d=(C[min(m,i+1)]-C[max(0,i-1)]).normalized();u=Vector((1,0,0)).cross(d).normalized();w=d.cross(u);A.append([b.verts.new(c+(u*math.cos(q*2*math.pi/6)+w*math.sin(q*2*math.pi/6))*e) for q in range(6)])
    for p,q in zip(A,A[1:]): [b.faces.new((p[i],p[(i+1)%6],q[(i+1)%6],q[i])) for i in range(6)]
    bmesh.ops.recalc_face_normals(b,faces=b.faces);return b
# plaque de 32 mm (à l'échelle de la cible), face avant en z=+0.012
b=bmesh.new();vs=[b.verts.new(V(x,y+.94,.012)) for x,y in O];f=b.faces.new(vs);f.normal_update()
if f.normal.y>0: f.normal_flip()
e=bmesh.ops.extrude_face_region(b,geom=[f]);bmesh.ops.translate(b,verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,.036,0));bmesh.ops.recalc_face_normals(b,faces=b.faces)
bmesh.ops.bevel(b,geom=[q for q in b.edges if abs(q.verts[0].co.y-q.verts[1].co.y)<1e-6],offset=.009,segments=2,affect='EDGES',profile=.5)
pl=[(b,MP)]
for x in(-.20,.20):
    pl+=[(bloc(x,.17,-.045,.10,.46,.030,.006),MA)]+[(cyl((x,y,.008),(x,y,.026),.026,6,.003),MZ) for y in(.07,.27)]+[(cyl((x,y,.006),(x,y,.013),.036,20,.002),MA) for y in(.07,.27)]
pl+=[(bloc(0,.98,-.052,.09,1.30,.040,.006),MA),(bloc(0,1.10,-.050,.72,.07,.032,.006),MA)]
objet('plaque',pl)
ch=[(cyl((-.40,0,-.03),(.40,0,-.03),.030,22),MZ)]+[(cyl((x-.035,0,-.03),(x+.035,0,-.03),.058,24,.005),MA) for x in(-.33,-.20,.20,.33)]
for s in(-1,1): q=spire(s*.045,s*.155,.047,.0085,7);bmesh.ops.translate(q,verts=q.verts,vec=(0,.03,0));ch.append((q,MZ))
ch+=[(bloc(0,-.05,-.03,.30,.05,.12,.006),MA),(cyl((0,-.02,-.10),(0,.16,-.12),.016,12),MN)]
objet('charniere',ch)
# mât : hauteur −1…1, étirée par le jeu ; tube carré
objet('mat',[(bloc(0,0,0,.070,2,.070,0),MA)])
pi=[(bloc(0,-.022,0,.62,.018,.46,.004),MA),(bloc(0,.075,-.11,.34,.17,.20,.014),MJ),(bloc(0,.166,-.11,.30,.014,.17,.004),MN),(bloc(0,.03,.03,.13,.11,.13,.006),MA)]
pi+=[(cyl((sx*.27,-.014,sz*.19),(sx*.27,.006,sz*.19),.018,6,.002),MZ) for sx in(-1,1) for sz in(-1,1)]+[(cyl((-.16,.09,-.205),(-.16,.09,-.235),.030,18),MN),(bloc(.09,.10,-.007,.07,.035,.006,.002),MN)]
pi+=[(bloc(s*.16,-.004,.10,.035,.055,.24,.006),MA) for s in(-1,1)]
objet('pied',pi)
bpy.ops.export_scene.gltf(filepath=SORTIE,export_format='GLB',export_yup=True,export_apply=True,export_image_format='WEBP',export_image_quality=84)
import os;print('cible',os.path.getsize(SORTIE)//1024,'Ko',[ (o.name,len(o.data.loop_triangles) or len(o.data.polygons)) for o in bpy.data.objects])
