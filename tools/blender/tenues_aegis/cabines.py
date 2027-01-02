"""Cabines d'essayage du vestiaire : panneaux de noyer à chants arrondis, tube d'acier cintré, rideaux plissés sur anneaux.
Repère du jeu (x droite, y haut, z) ; origine au pied du mur, angle nord. Ombres d'occultation calculées par lancer de rayons."""
import bpy,bmesh,numpy as np,json,struct,sys
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
P,N,LARG,PROF,HT=[],3,1.05,1.02,2.02
def nouveau(nom,bm,mat,uv='boite',pas=1.,groupe='fixe'):
    me=bpy.data.meshes.new(nom);bmesh.ops.recalc_face_normals(bm,faces=bm.faces) if uv!='rideau' else None;bm.to_mesh(me);bm.free();P.append([groupe,mat,me,uv,pas])
def boite(mat,c,d,r=.006,rot=None,pas=1.4):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=d,verts=bm.verts)
    if r:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=2,profile=.5,affect='EDGES')
    if rot:bmesh.ops.rotate(bm,matrix=rot,verts=bm.verts)
    bmesh.ops.translate(bm,vec=c,verts=bm.verts);nouveau(mat,bm,mat,pas=pas)
def tube(mat,pts,r,n=10,arr=.07,seg=4,groupe='fixe'):
    pts=[Vector(p) for p in pts];Q=[pts[0]]
    for a,b,c in zip(pts,pts[1:],pts[2:]):
        u=(a-b).normalized();v=(c-b).normalized();A=b+u*arr;C=b+v*arr
        for i in range(seg+1):t=i/seg;Q.append((1-t)**2*A+2*t*(1-t)*b+t*t*C)
    Q.append(pts[-1]);bm=bmesh.new();R=[];ref=Vector((.3,.9,.2)).normalized()
    for i,q in enumerate(Q):
        t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized();x=t.cross(ref).normalized();y=t.cross(x);R.append([bm.verts.new(q+x*(r*float(np.cos(a)))+y*(r*float(np.sin(a)))) for a in np.linspace(0,2*np.pi,n,False)])
    for A,B in zip(R,R[1:]):
        for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    for A in(R[0],R[-1]):bm.faces.new(A)
    nouveau(mat,bm,mat,pas=1.,groupe=groupe)
def anneau(c,R,r,groupe):
    bm=bmesh.new();V=[[bm.verts.new((c[0]+(R+r*np.cos(b))*np.cos(a),c[1]+(R+r*np.cos(b))*np.sin(a),c[2]+r*np.sin(b))) for b in np.linspace(0,2*np.pi,6,False)] for a in np.linspace(0,2*np.pi,12,False)]
    for i in range(12):
        for j in range(6):bm.faces.new((V[i][j],V[(i+1)%12][j],V[(i+1)%12][(j+1)%6],V[i][(j+1)%6]))
    nouveau('anneau',bm,'acier',groupe=groupe)
def rideau(i):
    """tissu plissé : plis serrés sous les anneaux, plus amples vers l'ourlet"""
    g=f'rideau-{i+1}';rg=np.random.default_rng(i+4);L=LARG-.07;n,m=90,15;ph=rg.uniform(0,6);bm=bmesh.new();G=[]
    for j in range(m+1):
        v=j/m;y=HT-.035-v*(HT-.13);a=.020+.030*v**.7;Gj=[]
        for k in range(n+1):
            u=k/n;f=2*np.pi*(9*u+.25*np.sin(2*np.pi*u*1.3+ph)*v);x=a*np.sin(f)+a*.35*np.sin(2*f+ph)+.012*v*np.sin(5*u*np.pi+ph);z=u*L+.011*np.sin(2*f)*v
            Gj.append(bm.verts.new((x,y+.006*np.sin(f+1)*v-(.010*abs(np.sin(np.pi*9*u)) if j==0 else 0),z)))
        G.append(Gj)
    for a,b in zip(G,G[1:]):
        for k in range(n):bm.faces.new((a[k],a[k+1],b[k+1],b[k]))
    # ourlet doublé
    H=[[bm.verts.new(v.co+Vector((.004,d,0))) for v in G[-1]] for d in(.0,.055)]
    for k in range(n):bm.faces.new((H[0][k],H[0][k+1],H[1][k+1],H[1][k]));bm.faces.new((G[-1][k],G[-1][k+1],H[0][k+1],H[0][k]))
    nouveau(g,bm,'rideau',uv='rideau',groupe=g)
    for k in range(10):anneau((0,HT+.008,(k+.5)/10*L),.019,.0026,g)
for i in range(N+1):
    z=i*LARG;boite('bois',(PROF/2,1.06,z),(PROF-.04,1.80,.026),.009)
    for y in(.16,1.96):boite('acier',(PROF/2,y,z),(PROF-.02,.030,.036),.004)
    tube('acier',[(PROF,.012,z),(PROF,HT+.03,z)],.019);boite('acier',(PROF,.006,z),(.11,.012,.11),.004)
    for y in(.5,1.6):boite('acier',(PROF-.022,y,z),(.05,.05,.044),.005)
tube('acier',[(0,HT+.03,0),(PROF,HT+.03,0),(PROF,HT+.03,N*LARG),(0,HT+.03,N*LARG)],.0165,arr=.10)
for i in range(1,N):tube('acier',[(0,HT+.03,i*LARG),(PROF,HT+.03,i*LARG)],.0125)
for i in range(N+1):boite('acier',(.006,HT+.03,i*LARG),(.012,.085,.085),.004)
for i in range(N):
    z=(i+.5)*LARG;boite('bois',(.016,1.70,z),(.026,.10,.74),.008)
    for k in(-.24,0,.24):tube('acier',[(.030,1.72,z+k),(.085,1.72,z+k),(.100,1.775,z+k)],.0062,10,.022,4);tube('acier',[(.030,1.69,z+k),(.062,1.672,z+k),(.075,1.70,z+k)],.0055,10,.014,4)
    boite('bois',(.165,.452,z),(.33,.034,.86),.010);[tube('acier',[(.012,.43,z+e*.34),(.28,.43,z+e*.34),(.012,.16,z+e*.34)],.010,10,.035,5) for e in(-1,1)]
    boite('plaque',(PROF+.024,HT+.03,z),(.010,.105,.30),.003)
    cu=bpy.data.curves.new('t','FONT');cu.body=f'CABINE {i+1}';cu.size=.058;cu.extrude=.0012;cu.align_x='CENTER';cu.align_y='CENTER';cu.resolution_u=3;o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.transform(bm,matrix=Matrix(((0,0,1,PROF+.0295),(0,1,0,HT+.03),(-1,0,0,z),(0,0,0,1))),verts=bm.verts);nouveau('lettres',bm,'lettres');rideau(i)
# ---- occultation : sol, mur, panneaux ; rideaux ouverts (ils ne s'assombrissent pas eux-mêmes)
V=[];F=[]
for g,_,me,_,_ in P:
    if g!='fixe':continue
    b=len(V);V+=[v.co.copy() for v in me.vertices];F+=[[b+i for i in p.vertices] for p in me.polygons]
b=len(V);V+=[Vector(p) for p in((-.002,-.002,-3),(4,-.002,-3),(4,-.002,7),(-.002,-.002,7),(-.002,4,-3),(-.002,4,7))];F+=[[b,b+1,b+2,b+3],[b,b+3,b+5,b+4]];tree=BVHTree.FromPolygons(V,F)
rg=np.random.default_rng(1);S=rg.normal(size=(40,3));S/=np.linalg.norm(S,axis=1,keepdims=True)
def occ(p,n,dz):
    p=Vector(p)+Vector((0,0,dz))+n*.004;h=0;t=0
    for s in S:
        d=Vector(s.tolist())+n*1.02;d.normalize();q=tree.ray_cast(p,d,1.2);t+=1;h+=0 if q[0] is None else (1-q[3]/1.2)**.7
    return 1-h/t
NOM={};out={}
for g,mat,me,uv,pas in P:
    dz=0
    if g!='fixe':dz=(int(g[-1])-1)*LARG+.035
    dx=PROF if g!='fixe' else 0
    me.shade_smooth();me.set_sharp_from_angle(angle=.7);nl=[Vector(l.vector) for l in me.corner_normals] if hasattr(me,'corner_normals') else [Vector(l.normal) for l in me.loops]
    c={};key=(g,mat);X=out.setdefault(key,([],[]));oc={}
    for p in me.polygons:
        f=[]
        for li in p.loop_indices:
            vi=me.loops[li].vertex_index;q=me.vertices[vi].co;n=nl[li]
            if uv=='rideau':u_=(q.z*2.1,-q.y)
            else:
                a=max(range(3),key=lambda k:abs(p.normal[k]));u_=(q.z,-q.y) if a==0 else (q.x,q.z) if a==1 else (q.x,-q.y)
            k=(vi,tuple(round(x,2) for x in n),round(u_[0],4),round(u_[1],4))
            if k not in c:
                w=Vector((q.x+dx,q.y,q.z))
                if vi not in oc:oc[vi]=occ(w,n,dz)
                c[k]=len(X[0]);X[0].append([*q,*n,u_[0]/pas,u_[1]/pas,oc[vi]])
            f.append(c[k])
        X[1].extend([f[0],f[i],f[i+1]] for i in range(1,len(f)-1))
J=dict(asset=dict(version='2.0',generator='Pink Wars cabines'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[]);B=b''
def ac(a,t,ct,tg,mm=0,nz=0):
    global B
    while len(B)%4:B+=b'\0'
    J['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tg));B+=a.tobytes();d=dict(bufferView=len(J['bufferViews'])-1,componentType=ct,count=len(a),type=t)
    if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
    if nz:d['normalized']=True
    J['accessors'].append(d);return len(J['accessors'])-1
M=[];T=0
for g in dict.fromkeys(k[0] for k in out):
    pr=[]
    for (g2,mat),(v,f) in out.items():
        if g2!=g:continue
        if mat not in M:M.append(mat);J['materials'].append(dict(name=mat))
        A=np.array(v);T+=len(f);c=(np.c_[[A[:,8]]*3].T*255).round().clip(0,255).astype('u1');c=np.c_[c,np.full(len(c),255,'u1')]
        pr.append(dict(material=M.index(mat),indices=ac(np.array(f).ravel().astype('<u2').reshape(-1,1),'SCALAR',5123,34963),attributes=dict(POSITION=ac(A[:,:3].astype('<f4'),'VEC3',5126,34962,1),NORMAL=ac(A[:,3:6].astype('<f4'),'VEC3',5126,34962),TEXCOORD_0=ac(A[:,6:8].astype('<f4'),'VEC2',5126,34962),COLOR_0=ac(c,'VEC4',5121,34962,0,1))))
    nd=dict(name=g,mesh=len(J['meshes']));
    if g!='fixe':nd['translation']=[PROF,0,(int(g[-1])-1)*LARG+.035]
    J['meshes'].append(dict(name=g,primitives=pr));J['scenes'][0]['nodes'].append(len(J['nodes']));J['nodes'].append(nd)
J['buffers']=[dict(byteLength=len(B))];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*((-len(j))%4);B+=b'\0'*((-len(B))%4)
open(sys.argv[1],'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B);print('cabines',T,'triangles',len(B)//1024,'Ko',M)
