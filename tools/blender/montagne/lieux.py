"""Rochers, bois mort, sous-bois et lieux du massif, modélisés dans Blender ; lumière du soir cuite par sommet dans Cycles.
    python lieux.py <travail> [rochers|herbes|lieux]        Repère du jeu : x est, y haut, z sud."""
import bpy,bmesh,sys,numpy as np,math,cv2
from pathlib import Path
from mathutils import Vector,Matrix,noise
sys.path.insert(0,str(Path(__file__).resolve().parent));ARG=sys.argv[2:] or ['rochers','herbes','lieux'];W=Path(sys.argv[1]);sys.argv=['x',str(W),'rien']
SOL=np.array([-.43,.26,.88]);SOL/=np.linalg.norm(SOL);rg=np.random.default_rng(8)
B=lambda p:Vector((p[0],-p[2],p[1]))
def scene(spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.max_bounces=3
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.40,.37,.56,1);b.inputs[1].default_value=.86
    l=bpy.data.lights.new('s','SUN');l.energy=2.55*math.pi;l.color=(1.,.56,.38);l.angle=.03;o=bpy.data.objects.new('s',l);s.collection.objects.link(o);o.rotation_euler=B(SOL).to_track_quat('Z','Y').to_euler();return s
class Kit:
    """assemble des pièces par matière ; les coordonnées sont celles du lieu (y = 0 au sol)"""
    def __init__(k):k.G={}
    def met(k,role,bm,c,var=.10):
        bm.normal_update();bmesh.ops.triangulate(bm,faces=bm.faces);g=k.G.setdefault(role,[[],[]]);c=np.array(c)*(1+rg.uniform(-var,var))
        for f in bm.faces:
            for l in f.loops:p=l.vert.co;n=(l.vert.normal if f.smooth else f.normal);g[0].append((p.x,p.z,-p.y,n.x,n.z,-n.y));g[1].append(c)
        bm.free()
    def boite(k,role,c,p,t,yaw=0,rx=0,rz=0,b=.012,var=.10):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(t[0],t[2],t[1]),verts=bm.verts)
        if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(t)*.3),segments=1,affect='EDGES')
        M=Matrix.Translation(B(p))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Y');bmesh.ops.transform(bm,matrix=M,verts=bm.verts);k.met(role,bm,c,var)
    def tube(k,role,c,a,b,r,r2=None,n=8,var=.10,irr=0):
        a,b=B(a),B(b);d=b-a;bm=bmesh.new();m=3 if irr else 1;L=[]
        for i in range(m+1):
            t=i/m;q=[]
            for j in range(n):an=2*math.pi*j/n;rr=(r+(( r if r2 is None else r2)-r)*t)*(1+irr*rg.normal());q.append(bm.verts.new((math.cos(an)*rr,math.sin(an)*rr,d.length*t)))
            L.append(q)
        for i in range(m):
            for j in range(n):f=bm.faces.new((L[i][j],L[i][(j+1)%n],L[i+1][(j+1)%n],L[i+1][j]));f.smooth=True
        bm.faces.new(L[0][::-1]);bm.faces.new(L[-1]);bmesh.ops.transform(bm,matrix=Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4(),verts=bm.verts);k.met(role,bm,c,var)
    def nappe(k,role,c,Q,ep=.03,var=.1):
        """quadrilatères (4 points) épaissis vers le bas"""
        for q in Q:
            bm=bmesh.new();a=[B(p) for p in q];n=(a[1]-a[0]).cross(a[2]-a[0]).normalized();h=[bm.verts.new(p) for p in a];b=[bm.verts.new(p-n*ep) for p in a];bm.faces.new(h);bm.faces.new(b[::-1]);m=len(a);[bm.faces.new((h[i],b[i],b[(i+1)%m],h[(i+1)%m])) for i in range(m)];k.met(role,bm,c,var)
    def texte(k,role,c,t,p,h,yaw=0,ep=.012):
        cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.size=h;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=ep;cu.resolution_u=2;o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);d=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(d));bm=bmesh.new();bm.from_mesh(me);bpy.data.objects.remove(o)
        bmesh.ops.transform(bm,matrix=Matrix.Translation(B(p))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(math.pi/2,4,'X'),verts=bm.verts);k.met(role,bm,c,0)
    def rocher(k,c,p,t,sd=0,sub=2):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);forme(bm,sd);bmesh.ops.transform(bm,matrix=Matrix.Translation(B(p))@Matrix.Rotation(sd*1.7,4,'Z')@Matrix.Diagonal((t[0],t[2],t[1],1)),verts=bm.verts)
        k.met('roche',bm,c)
def forme(bm,sd,plat=.25):
    """bloc : sphère entamée par des plans de cassure, puis écaillée"""
    r=np.random.default_rng(100+sd);P=[(Vector(d/np.linalg.norm(d)),r.uniform(.52,.86)) for d in r.normal(size=(9,3))]
    for v in bm.verts:
        for n,h in P:
            e=v.co.dot(n)-h
            if e>0:v.co-=n*e*.93
        v.co*=1+.10*noise.noise(v.co*2.1+Vector((sd*3.1,0,0)))+.05*noise.noise(v.co*5.3+Vector((sd,7,0)))
        if v.co.z<-plat:v.co.z=-plat+(v.co.z+plat)*.3
def cuire(k,sol=True,spp=28,albsol=(.10,.085,.045)):
    """lumière par sommet : soleil, ciel et rebonds, avec le sol du lieu"""
    s=scene(spp);O=[]
    for role,(P,Cc) in k.G.items():
        a=np.array(P,'f4');n=len(a)//3;me=bpy.data.meshes.new(role);me.from_pydata([B(p) for p in a[:,:3]],[],[(i*3,i*3+1,i*3+2) for i in range(n)]);me.polygons.foreach_set('use_smooth',[True]*n);me.normals_split_custom_set([B(v) for v in a[:,3:]])
        q=me.color_attributes.new('alb','FLOAT_COLOR','CORNER');q.data.foreach_set('color',np.c_[np.array(Cc),np.ones(n*3)].astype('f4').reshape(-1));q=me.color_attributes.new('cuit','FLOAT_COLOR','CORNER');me.color_attributes.active_color=q
        m=bpy.data.materials.new(role);m.use_nodes=True;N,L=m.node_tree.nodes,m.node_tree.links;v=N.new('ShaderNodeVertexColor');v.layer_name='alb';b=N['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;L.new(v.outputs[0],b.inputs[0])
        if role.startswith('lueur'):L.new(v.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.
        me.materials.append(m);o=bpy.data.objects.new(role,me);s.collection.objects.link(o);O.append(o)
    if sol:
        bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.02));g=bpy.context.object;m=bpy.data.materials.new('sol');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=(*albsol,1);b.inputs['Specular IOR Level'].default_value=0;g.data.materials.append(m)
    R={}
    for o in O:
        a=np.array(k.G[o.name][0],'f4')
        if o.name.startswith('lueur'):c=np.array(k.G[o.name][1])
        else:
            bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='COMBINED',pass_filter={'DIFFUSE','DIRECT','INDIRECT','COLOR'},target='VERTEX_COLORS');c=np.empty(len(a)*4,'f4');o.data.color_attributes['cuit'].data.foreach_get('color',c);c=c.reshape(-1,4)[:,:3]
        # sommets soudés
        ky=np.c_[np.round(a[:,:3],3),np.round(a[:,3:],1)];_,i,j=np.unique(ky,axis=0,return_index=True,return_inverse=True);j=j.reshape(-1);cc=np.zeros((len(i),3));w=np.zeros(len(i));np.add.at(cc,j,c);np.add.at(w,j,1);R[o.name]=(a[i,:3],a[i,3:],cc/w[:,None],j.reshape(-1,3))
    return R
BOIS=(.115,.082,.056);VIEUX=(.150,.135,.118);SOMBRE=(.050,.040,.034);TOLE=(.095,.10,.105);ORANGE=(.62,.16,.03);BLANC=(.55,.54,.52);ROUGE=(.42,.035,.03);BETON=(.24,.23,.22)
def planches(k,p0,larg,haut,yaw,c,pas=.17,ep=.035,vert=True,trous=()):
    """bardage : planches jointives, chacune sa teinte ; trous = (x0,x1,y0,y1)"""
    n=int(larg/pas);cx,cy,cz=p0;dx,dz=math.cos(yaw),-math.sin(yaw)
    for i in range(n):
        x=-larg/2+(i+.5)*larg/n;seg=[(0,haut)]
        for a,b,y0,y1 in trous:
            if a<x<b:seg=[(0,y0),(y1,haut)]
        for y0,y1 in seg:
            if y1-y0>.05:k.boite('planche',c,(cx+dx*x,cy+(y0+y1)/2,cz+dz*x),(larg/n-.012,y1-y0+rg.uniform(-.02,.02),ep),yaw,b=.006,var=.22)
def tour():
    k=Kit();H=8.4;e=2.35;h=1.62
    P=lambda sx,sz,t:(sx*(e+(h-e)*t),H*t,sz*(e+(h-e)*t))
    for sx in(-1,1):
        for sz in(-1,1):k.tube('planche',BOIS,P(sx,sz,-.04),P(sx,sz,1.0),.15,.12,10,irr=.02);k.boite('roche',BETON,(sx*e,.05,sz*e),(.62,.5,.62),b=.04)
    for i,t in enumerate((.03,.36,.68,.97)):
        for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):
            k.tube('planche',BOIS,P(*a,t),P(*b,t),.075,n=7)
            if i<3:t2=(.36,.68,.97)[i];k.tube('planche',VIEUX,P(*a,t),P(*b,t2),.055,n=6);k.tube('planche',VIEUX,P(*b,t),P(*a,t2),.055,n=6)
    for i in range(24):k.boite('planche',VIEUX,(-2.65+i*.23,H+.05,0),(.21,.06,5.4),b=.008,var=.2)
    for z in(-1.5,0,1.5):k.boite('planche',BOIS,(0,H-.08,z),(5.3,.18,.14))
    y=H+.08
    for a in range(4):
        yaw=a*math.pi/2;q=lambda x,z:(x*math.cos(yaw)+z*math.sin(yaw),-x*math.sin(yaw)+z*math.cos(yaw))
        for x in(-2.6,-1.3,0,1.3):p=q(x,2.6);k.boite('planche',BOIS,(p[0],y+.52,p[1]),(.09,1.04,.09),yaw)
        for hh in(.55,1.02):p=q(0,2.6);k.boite('planche',VIEUX,(p[0],y+hh,p[1]),(5.3,.09,.05),yaw)
        p=q(0,1.62);planches(k,(p[0],y,p[1]),3.24,2.35,yaw,BOIS,trous=((-1.3,1.3,.98,1.95),) if a!=0 else ((-1.35,-.5,0,2.0),(-.2,1.3,.98,1.95)))
        for x in(-1.3,-.43,.43,1.3) if a else(-.2,.55,1.3):p=q(x,1.64);k.boite('planche',SOMBRE,(p[0],y+1.46,p[1]),(.06,1.0,.07),yaw,b=.005)
        p=q(0,1.58);k.boite('verre',(.05,.06,.08),(p[0],y+1.46,p[1]),(2.6,.97,.01),yaw,b=0) if a else None
        N=7
        for i in range(N):                                             # toit en croupe, bacs d'acier à joints debout
            u0,u1=-1+2*i/N,-1+2*(i+1)/N;f=lambda u,t:(lambda v:(v[0],y+2.33+1.15*t,v[1]))(q(2.35*u*(1-t),2.35*(1-t)));tm=lambda u:1.;k.nappe('metal',TOLE,[(f(u0,0),f(u1,0),f(u1,.985),f(u0,.985))],.025,.16)
            if i:v0,v1=f(u0,0),f(u0,.98);k.tube('metal',TOLE,(v0[0],v0[1]+.02,v0[2]),(v1[0],v1[1]+.02,v1[2]),.022,n=5)
        v0,v1=(lambda v:(v[0],y+2.35,v[1]))(q(2.35,2.35)),(0,y+3.5,0);k.tube('metal',TOLE,v0,v1,.05,n=6)
        for x in(-1.7,-.6,.6,1.7):p0,p1=q(x,2.2),q(x*.75,1.62);k.tube('planche',BOIS,(p0[0],y+2.27,p0[1]),(p1[0],y+2.36,p1[1]),.045,n=6)
    k.tube('metal',TOLE,(0,y+3.4,0),(0,y+5.6,0),.03,.012,6);k.boite('lueur',(3.4,.10,.06),(0,y+5.65,0),(.10,.12,.10),b=.02)
    k.boite('planche',VIEUX,(0,y+.45,0),(1.0,.9,1.0));k.tube('metal',(.16,.12,.05),(0,y+.9,0),(0,y+1.02,0),.34,.34,18);k.boite('lueur',(1.9,1.0,.42),(0,y+2.2,0),(.16,.10,.16),b=.03)
    for s in(-.24,.24):k.tube('planche',VIEUX,(-.95+s,0,3.9),(-.95+s,H+1.0,2.62),.045,n=7)
    for i in range(27):t=i/27;k.tube('planche',BOIS,(-1.19,H*t+.2,3.9-1.18*t),(-.71,H*t+.2,3.9-1.18*t),.022,n=6)
    k.texte('metal',ROUGE,'GUET 7',(0,y+.33,1.665),.34);return k
def cabane():
    k=Kit();L,P_,h=6.4,4.6,2.45
    for a in range(-1,2):k.boite('roche',BETON,(a*2.8,.08,2.2),(.6,.5,.5),b=.05);k.boite('roche',BETON,(a*2.8,.08,-2.2),(.6,.5,.5),b=.05)
    k.boite('planche',VIEUX,(0,.36,0),(L,.12,P_))
    n=11
    for i in range(n):
        y=.52+i*.215
        for z in(-P_/2,P_/2):
            for x0,x1 in((-L/2-.25,L/2+.25),) if z<0 or not(.42<y<2.5) else ((-L/2-.25,-.55),(.45,1.15),(2.35,L/2+.25)) if .95<y<1.95 else ((-L/2-.25,-.55),(.45,L/2+.25)):k.tube('planche',BOIS,(x0,y,z),(x1,y,z),.115,n=9,var=.2,irr=.03)
        for x in(-L/2,L/2):
            for z0,z1 in((-P_/2-.25,P_/2+.25),) if not .95<y<1.95 else ((-P_/2-.25,-.6),(.6,P_/2+.25)):k.tube('planche',BOIS,(x,y+.1,z0),(x,y+.1,z1),.115,n=9,var=.2,irr=.03)
    yt=.52+n*.215
    for x in(-L/2,L/2):
        for i in range(8):t=i/8;k.tube('planche',BOIS,(x,yt+.1+i*.2,-P_/2*(1-t)),(x,yt+.1+i*.2,P_/2*(1-t)),.11,n=8,var=.2)
    for s in(-1,1):
        for i in range(13):
            x=-L/2-.7+(i+.5)*(L+1.4)/13;k.boite('planche',VIEUX if (i+s)%5 else SOMBRE,(x,yt+.98,s*1.42),((L+1.4)/13-.015,.05,3.55),0,rx=s*.60,b=.008,var=.25)
        k.boite('planche',BOIS,(0,yt+.02,s*2.82),(L+1.4,.14,.10))
    k.tube('planche',BOIS,(-L/2-.7,yt+2.0,0),(L/2+.7,yt+2.0,0),.10,n=8)
    for i in range(9):k.rocher(BETON,(1.9+rg.uniform(-.12,.12),yt+.8+i*.2,-1.1+rg.uniform(-.1,.1)),(.42,.17,.38),i,1)
    k.boite('planche',SOMBRE,(-.05,1.5,P_/2-.02),(1.0,2.0,.07),yaw=0);k.boite('lueur',(1.5,.72,.26),(1.75,1.46,P_/2-.10),(1.15,.86,.02),b=0)
    for x in(1.15,1.75,2.35):k.boite('planche',BOIS,(x,1.46,P_/2+.02),(.07,1.05,.09))
    for yy in(.95,1.46,1.98):k.boite('planche',BOIS,(1.75,yy,P_/2+.02),(1.3,.07,.09))
    for i in range(11):k.boite('planche',VIEUX,(0,.36,P_/2+.18+i*.15),(L*.74,.06,.135),b=.006,var=.25)
    for x in(-2.2,2.2):k.tube('planche',BOIS,(x,0,P_/2+1.7),(x,yt-.35,P_/2+1.7),.09,n=8)
    k.boite('planche',VIEUX,(0,yt-.12,P_/2+1.0),(5.2,.06,2.1),rx=.22);k.boite('planche',BOIS,(0,.18,P_/2+2.05),(1.5,.1,.34))
    for i in range(9):
        for j in range(5-(i%2)):k.tube('planche',(.20,.145,.09),(-L/2-.95,.14+j*.2,-1.7+i*.2),(-L/2-.38,.14+j*.2,-1.7+i*.2),.095,n=7,var=.25)
    k.tube('planche',BOIS,(3.2,.0,4.2),(3.2,.55,4.2),.3,.28,10);k.boite('metal',TOLE,(3.2,.66,4.2),(.05,.24,.2),rz=.5);k.tube('planche',VIEUX,(3.15,.7,4.2),(2.75,1.15,4.2),.02,n=6);return k
def ponton():
    k=Kit()
    for i in range(30):k.boite('planche',VIEUX,(rg.uniform(-.03,.03),.62,i*.3),(1.9,.05,.27),yaw=rg.normal(0,.01),b=.008,var=.25)
    for z in range(0,10,3):
        for s in(-1,1):k.tube('planche',BOIS,(s*.92,-4,z),(s*.92,1.25 if z%2 else .9,z),.10,.09,9)
    for s in(-1,1):k.boite('planche',BOIS,(s*.7,.53,4.4),(.12,.16,8.8))
    # barque
    X=lambda u:math.sin(min(1,max(0,u)*.93+.07)*math.pi)**.6;n=14;f=lambda u,q,s:(2.35+s*.60*X(u)*math.sin(min(1.,q*1.25)*math.pi/2)**.8*(1 if u>.001 else .0),.02+.58*q**1.5+.20*abs(u*2-1)**2.6*(.4+.6*q),3.0+u*3.6)
    for s in(-1,1):
        for i in range(n):
            for q in range(5):
                p=[f(i/n,q/5,s),f((i+1)/n,q/5,s),f((i+1)/n,(q+1)/5,s),f(i/n,(q+1)/5,s)];k.nappe('planche',(.10,.12,.10) if q==4 else BOIS,[p if s>0 else p[::-1]],.022,.12)
            k.tube('planche',VIEUX,f(i/n,1.,s),f((i+1)/n,1.,s),.022,n=6)
    k.nappe('planche',BOIS,[[f(1.,q/5,-1),f(1.,(q+1)/5,-1),f(1.,(q+1)/5,1),f(1.,q/5,1)] for q in range(5)],.03)
    for u in(.3,.55,.78):k.boite('planche',VIEUX,(2.35,.38,3+u*3.5),(1.15*X(u),.04,.24))
    k.boite('planche',SOMBRE,(2.35,.06,4.7),(.5,.03,2.9));k.tube('planche',VIEUX,(2.1,.46,3.6),(2.75,.5,5.9),.022,n=6);return k
def relais():
    k=Kit();H=11.
    P=lambda i,t:(.62*(1-t*.72)*math.cos(i*2.0944),H*t,.62*(1-t*.72)*math.sin(i*2.0944));k.boite('roche',BETON,(0,.0,0),(2.2,.5,2.2),b=.05)
    for i in range(3):
        k.tube('metal',TOLE,P(i,0),P(i,1),.045,.03,7)
        for j in range(11):k.tube('metal',TOLE,P(i,j/11),P(i+1,(j+1)/11),.016,n=5);k.tube('metal',TOLE,P(i,j/11),P(i+1,j/11),.016,n=5)
    for y,a in((8.2,.6),(9.3,2.6),(7.1,4.3)):
        for r in range(4):k.tube('metal',BLANC,(math.cos(a)*(.42+r*.05),y,math.sin(a)*(.42+r*.05)),(math.cos(a)*(.47+r*.05),y,math.sin(a)*(.47+r*.05)),.16+r*.11,.16+(r+1)*.11,16)
    k.tube('metal',TOLE,(0,H,0),(0,H+2.2,0),.03,.01,6);k.boite('lueur',(3.6,.10,.06),(0,H+2.25,0),(.14,.16,.14),b=.03);k.boite('metal',(.11,.12,.10),(1.6,.95,.4),(1.0,1.4,.6),b=.03);k.boite('lueur',(.3,1.6,.5),(1.6,1.3,.71),(.06,.03,.01),b=0)
    for a in(0,2.1,4.2):k.tube('metal',TOLE,(.2*math.cos(a),H*.8,.2*math.sin(a)),(5.2*math.cos(a),0,5.2*math.sin(a)),.012,n=4);k.boite('roche',BETON,(5.2*math.cos(a),.05,5.2*math.sin(a)),(.5,.35,.5),b=.04)
    return k
def balises(r=9.5):
    k=Kit()
    for i in range(8):a=i*math.pi/4+.39;x,z=math.cos(a)*r,math.sin(a)*r;k.tube('metal',(.12,.12,.12),(x,-.1,z),(x,.10,z),.16,.12,10);k.tube('lueur',(.22,1.5,2.3),(x,.10,z),(x,.16,z),.075,.05,10)
    for i in range(4):
        a=i*math.pi/2
        for t in(-.5,0,.5):b=a+t*.30;k.boite('metal',BLANC,(math.cos(b)*(r-2.2),.012,math.sin(b)*(r-2.2)),(.24,.02,1.05),yaw=-b,b=0)
    x=r+2.6;k.tube('metal',BLANC,(x,-.2,0),(x,4.6,0),.05,.035,8)
    for i in range(5):k.tube('metal',ORANGE if i%2==0 else BLANC,(x+.1+i*.36,4.45-i*i*.035,i*.10),(x+.1+(i+1)*.36,4.45-(i+1)**2*.035,(i+1)*.10),.21-i*.026,.21-(i+1)*.026,12)
    return k
def panneau(L):
    """poteau à flèches : (texte, yaw)"""
    k=Kit();k.tube('planche',BOIS,(0,-.4,0),(0,2.35+.36*len(L),0),.075,.065,9,irr=.02)
    for i,(t,yaw) in enumerate(L):
        y=2.2+.36*(len(L)-1-i);l=.42+.135*len(t);c,s=math.cos(yaw),-math.sin(yaw);q=lambda x,o:(x*c-o*math.sin(yaw)*-1*0+o*math.sin(yaw),y,x*s+o*math.cos(yaw))
        k.boite('planche',VIEUX,q(l/2-.12,.09),(l,.28,.045),yaw,b=.012);k.boite('planche',VIEUX,q(l-.12,.09),(.2,.2,.044),yaw,rz=math.pi/4,b=.01)
        k.texte('metal',(.78,.76,.70),t,q(l/2-.12,.122),.19,yaw,.006);k.texte('metal',(.78,.76,.70),t,q(l/2-.12,.058),.19,yaw+math.pi,.006)
    return k
def barrage():
    k=Kit()
    for i in range(9):
        x=-9.6+i*2.4;y=rg.normal(0,.03);k.boite('roche',BETON,(x,.12+y,0),(2.3,.24,1.1),yaw=rg.normal(0,.03),b=.03);k.boite('roche',BETON,(x,1.0+y,0),(2.3,1.7,.42),yaw=rg.normal(0,.03),b=.05);k.boite('metal',(.40,.33,.05) if i%2 else (.04,.04,.04),(x,1.62+y,.23),(2.2,.2,.02),b=0)
    for i in range(3):
        a=.6+i*2;p=(-5+i*5.,.0,2.6)
        for q in(0,1,2):e=np.array([math.cos(a+q*2.1),.9,math.sin(a+q*2.1)]);e/=np.linalg.norm(e);k.tube('metal',(.13,.075,.045),tuple(np.array(p)+[0,.55,0]-e*.95),tuple(np.array(p)+[0,.55,0]+e*.95),.07,n=4)
    k.boite('metal',ORANGE,(0,2.45,.05),(3.4,.9,.06),b=.02);[k.tube('metal',TOLE,(x,1.6,.0),(x,2.9,.0),.035,n=6) for x in(-1.4,1.4)];k.texte('metal',(.02,.02,.02),'ZONE ORDRE',(0,2.58,.088),.34,0,.006);k.texte('metal',(.02,.02,.02),'DEMI-TOUR',(0,2.24,.088),.26,0,.006)
    for x in(-9,0,9):k.boite('lueur',(3.2,.10,.05),(x,1.95 if x else 3.0,0),(.14,.14,.14),b=.03)
    return k
def pont():
    """pont routier de Vesper : trois travées, poutres en treillis rivetées, piles de béton ; le tablier est à y = 0"""
    from riviere import PONT,niveau
    k=Kit();l=PONT['z1']-PONT['z0'];d=PONT['demi'];z0=-l/2;eau=float(niveau(PONT['x']))-PONT['y'];ACIER=(.105,.075,.060);ROUILLE=(.17,.075,.035);BIT=(.062,.058,.058);n=2*round(l/4);p=l/n
    # chaussée en dalles courtes, joints, trottoirs de service et marquage usé
    for i in range(n):
        for j in range(4):x=(j-1.5)*d/2;k.boite('roche',BIT,(x,-.11+rg.uniform(-.006,0),z0+(i+.5)*p),(d/2-.004,.22,p-.012),b=.006,var=.16)
        if i%3 and rg.random()<.8:k.boite('metal',(.30,.29,.26),(0,.004,z0+(i+.5)*p),(.13,.008,1.25),b=0,var=.3)
        for s in(-1,1):k.boite('roche',BETON,(s*(d-.22),.07,z0+(i+.5)*p),(.40,.16,p-.03),b=.02)
    t3=l/6
    for z in(z0+.05,-t3,t3,-z0-.05):k.boite('metal',ACIER,(0,.004,z),(2*d-.9,.02,.22),b=0)
    # poutres sous tablier et entretoises
    for x in(-3.5,0,3.5):
        k.boite('metal',ACIER,(x,-.72,0),(.05,1.0,l),b=0);[k.boite('metal',ACIER,(x,y,0),(.42,.05,l),b=0) for y in(-.25,-1.22)]
    for i in range(0,n+1,2):k.boite('metal',ACIER,(0,-.62,z0+i*p),(2*d+.8,.62,.10),b=0)
    # treillis latéraux : membrures, montants, diagonales, goussets rivetés
    m=2*round(l/9)+1;q=l/m;H=3.5
    for s in(-1,1):
        x=s*(d+.28)
        for y in(.10,H):
            for i in range(m):k.boite('metal',ACIER,(x,y,z0+(i+.5)*q),(.34,.09,q),b=.01);k.boite('metal',ACIER,(x+.13*s,y-.13 if y>1 else y+.13,z0+(i+.5)*q),(.05,.24,q),b=0)
        for i in range(m+1):
            z=z0+i*q;k.boite('metal',ACIER,(x,H/2,z),(.20,H,.12),b=.01)
            for y in(.30,H-.24):
                k.boite('metal',ROUILLE,(x-.11*s,y,z),(.025,.46,.62),b=0,var=.25)
                for a in(-.2,.2):
                    for b_ in(-.13,.13):k.boite('metal',ACIER,(x-.13*s,y+b_,z+a),(.03,.04,.04),b=0)
            if i<m:a,b=((.2,H-.15) if i%2 else (H-.15,.2));k.tube('metal',ACIER if rg.random()<.8 else ROUILLE,(x,a,z),(x,b,z+q),.062,n=6)
        k.boite('metal',(.40,.33,.05),(x-.19*s,.78,0),(.05,.26,l),b=0,var=.05);k.tube('metal',ACIER,(x-.2*s,1.15,z0),(x-.2*s,1.15,-z0),.03,n=6)
        for i in range(1,m,4):                                                 # lampadaires ; un sur deux est mort
            z=z0+i*q;k.tube('metal',ACIER,(x,H,z),(x,H+2.6,z),.07,.05,8);k.tube('metal',ACIER,(x,H+2.6,z),(x-1.2*s,H+2.85,z),.045,.035,7);k.boite('metal',TOLE,(x-1.35*s,H+2.83,z),(.62,.10,.26),b=.02)
            if (i//4+(s>0))%2:k.boite('lueur',(3.2,1.7,.75),(x-1.35*s,H+2.77,z),(.5,.03,.18),b=0)
    # deux piles dans le lit et deux culées
    for z in(-t3,t3):
        k.boite('roche',BETON,(0,-1.62,z),(2*d+1.4,.75,2.1),b=.08)
        for s in(-1,1):k.tube('roche',BETON,(s*3.1,eau-6.2,z),(s*3.1,-1.9,z),.98,.86,18)
        k.boite('roche',BETON,(0,(eau-6.2-3.4)/2,z),(5.6,eau*-1+6.2-3.4,.9),b=.05);k.boite('roche',(.12,.12,.11),(0,eau+.10,z),(8.9,1.5,2.7),b=.25)
        for s in(-1,1):k.boite('roche',(.12,.12,.11),(s*4.5,eau+.10,z),(1.9,1.5,1.9),yaw=math.pi/4,b=.2)
    for s in(-1,1):
        z=s*(l/2+.7);k.boite('roche',BETON,(0,-3.3,z),(2*d+2.4,6.1,1.4),b=.05)
        for x in(-1,1):
            k.boite('roche',BETON,(x*(d+1.0),-2.4,z+s*3.0),(.55,5.6,6.2),yaw=x*s*-.10,b=.05);k.boite('roche',BETON,(x*(d+.62),.72,z+s*.1),(.95,1.75,1.5),b=.06);k.boite('roche',BETON,(x*(d+.62),1.66,z+s*.1),(1.15,.16,1.7),b=.04)
    k.boite('metal',TOLE,(d+.62,1.05,z0-1.40),(.8,.44,.04),b=.01);k.texte('metal',(.62,.60,.55),'VESPER',(d+.62,1.05,z0-1.44),.16,math.pi,.006);return k
def bois_mort():
    k=Kit();k.tube('planche',(.105,.08,.06),(-2.6,.24,0),(2.4,.20,.3),.25,.17,11,irr=.05)
    for i in range(7):x=-1.8+i*.62;a=rg.uniform(.4,2.6);k.tube('planche',(.12,.10,.08),(x,.3,.1),(x+.15,.3+math.sin(a)*.6,.1+math.cos(a)*.6),.035,.012,5)
    s=Kit();s.tube('planche',(.115,.085,.06),(0,-.2,0),(0,.42,0),.34,.27,12,irr=.05);s.tube('planche',(.26,.19,.12),(0,.42,0),(0,.44,0),.262,.25,12)
    for i in range(6):a=i*1.05;s.tube('planche',(.10,.075,.055),(math.cos(a)*.2,.12,math.sin(a)*.2),(math.cos(a)*.75,-.12,math.sin(a)*.75),.11,.04,6)
    return k,s
if 'rochers' in ARG:
    R={}
    for i in range(4):
        for niv,sub in((0,3),(1,2)):
            bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);forme(bm,i*5+1);bm.normal_update();v=np.array([(p.co.x,p.co.z,-p.co.y) for p in bm.verts]);n=np.array([(p.normal.x,p.normal.z,-p.normal.y) for p in bm.verts]);f=np.array([[l.index for l in q.verts] for q in bm.faces]);R[f'v{i}{niv}'],R[f'n{i}{niv}'],R[f'f{i}{niv}']=v,n,f
    np.savez(W/'rochers.npz',**R);print('rochers',{k:len(v) for k,v in R.items() if k[0]=='f'})
if 'lieux' in ARG:
    np.random.seed(1);pi=math.pi;L=dict(tour=tour(),cabane=cabane(),ponton=ponton(),relais=relais(),balises=balises(),barrage=barrage(),
     pan_fourche=panneau((('REFUGE',pi/2),('COL OUEST',pi),('TOUR DE GUET',0.),('VESPER',-pi/2))),pan_ouest=panneau((('LAC',pi/2+.3),('BELVÉDÈRE',-.3),('REFUGE',-pi/2))),pan_est=panneau((('LAC',pi/2+.4),('TOUR DE GUET',pi+.5),('REFUGE',-pi/2))),pan_lac=panneau((('COL OUEST',pi-.2),('COL EST',.2),('PONTON',pi/2))))
    L['tronc'],L['souche']=bois_mort();out={}
    for n,k in L.items():
        r=cuire(k,albsol=(.015,.025,.035) if n=='ponton' else (.10,.085,.045));print(n,{a:len(b[3]) for a,b in r.items()},flush=True)
        for a,b in r.items():
            for q,v in zip('pnci',b):out[f'{n}|{a}|{q}']=v
    np.savez(W/'lieux.npz',**out)

if 'pont' in ARG:
    out=dict(np.load(W/'lieux.npz'));r=cuire(pont(),sol=False);print('pont',{a:len(b[3]) for a,b in r.items()});out={k:v for k,v in out.items() if not k.startswith('pont|')}
    for a,b in r.items():
        for q,v in zip('pnci',b):out[f'pont|{a}|{q}']=v
    np.savez(W/'lieux.npz',**out)
