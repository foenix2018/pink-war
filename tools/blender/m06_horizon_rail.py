"""Static scenery for the decorative Vesper-Nord freight line. Metres, x along train."""
import bpy,sys,math,json,random
from pathlib import Path
from collections import defaultdict
dest=Path(sys.argv[sys.argv.index('--')+1])
layout=json.loads(Path(__file__).with_name('m06_horizon_rail.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
parts=defaultdict(list)
matcols={'scrapBallast':(.28,.29,.29),'scrapLane':(.28,.30,.31),'oxidised':(.27,.20,.17),'concrete':(.35,.38,.38),'dark':(.062,.065,.067),'steel':(.53,.56,.58),'railGravel':(.32,.33,.32),'railShoulder':(.25,.26,.23),'railSoil':(.28,.26,.23),'railStone':(.44,.44,.40),'railGrass':(.25,.32,.14)}
def geo(tag,mat,verts,faces,col=None):
    parts[(tag,mat)].append((verts,faces,col))
def box(tag,mat,x,z,y,w,d,h):
    pts=[(x+u*w*.5,y+k*h,z+v*d*.5) for k in (0,1) for u,v in ((-1,-1),(-1,1),(1,1),(1,-1))]
    geo(tag,mat,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def relief(x,j):
    # Deterministic at chunk boundaries; the toes stay buried, the running surface stays flush.
    amp=[0,.16,.09,.024,.024,.09,.16,0][j]
    return (math.sin(x*.91+j*.74)*.42+math.sin(x*.23+j)*.58)*amp
def fract(x,z,rows):
    idx=max(0,min(len(rows)-2,int((x-rows[0][0])/3)))
    a0,a1=rows[idx:idx+2];t=min(1,max(0,(x-a0[0])/(a1[0]-a0[0])))
    cross=[((1-t)*aa[0]+t*bb[0],(1-t)*aa[1]+t*bb[1]) for aa,bb in zip(a0[1:],a1[1:])]
    for (low,yl),(high,yh) in zip(cross,cross[1:]):
        if low<=z<=high:
            return yl+(yh-yl)*(z-low)/(high-low)
    return cross[-1][1] if z>150 else cross[0][1]
def stone(tag, x,z,y,sz,r):
    n=r.choice([4,5,6]);theta=r.uniform(-math.pi,math.pi)
    pts=[];iron=[]
    for i in range(n):
        a=theta+i*2*math.pi/n;rad=sz*r.uniform(.69,1.08)
        iron.append((math.cos(a)*rad,math.sin(a)*rad*r.uniform(.65,1.21)))
    pts.extend((x+u,y-sz*.19,z+v) for (u,v) in iron)
    pts.extend((x+u*.68,y+sz*r.uniform(.39,.76),z+v*.78) for (u,v) in iron)
    faces=[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    faces.append(tuple(range(n*2-1,n-1,-1)))
    value=r.uniform(.18,.36)
    tone=(value*.96,value*.94,value*.88) if r.random()<.30 else (value*.93,value*.98,value)
    geo(tag,'railStone',pts,faces,tone)
def grass(tag,x,z,y,h,t,r):
    a0=r.uniform(0,2*math.pi)
    tone=t*(.87+r.random()*.23)
    shades=[(.66*tone,.88*tone,.37*tone),(.94*tone,tone,.46*tone),(1.05*tone,.94*tone,.49*tone)]
    for i in range(r.randint(4,6)):
        a=a0+2.39*i;u,v=math.cos(a),math.sin(a)
        w=r.uniform(.022,.058);k=h*r.uniform(.55,1.16);b=r.uniform(.20,.65)*k
        dx=r.uniform(-.085,.085);dz=r.uniform(-.085,.085)
        pts=[(x+dx-v*w,y-.068,z+dz+u*w),(x+dx+v*w,y-.068,z+dz-u*w),
             (x+dx+u*b*.52+v*w*.49,y+k*.58,z+dz+v*b*.52-u*w*.49),
             (x+dx+u*b,y+k,z+dz+v*b),
             (x+dx+u*b*.52-v*w*.49,y+k*.58,z+dz+v*b*.52+u*w*.49)]
        geo(tag,'railGrass',pts,[(0,1,2),(0,2,4),(4,2,3)],shades[i%3])
for bidx,(name,original) in enumerate(layout['blocks'].items()):
    rng=random.Random(63103+bidx)
    # A packed crown under the sleepers, then irregular shoulders and an eroded foot.
    rows=[]
    for base in original:
        x=base[0];a,b,c,d,e,f=base[1:]
        b=(b[0]+.39*math.sin(x*.48)+.17*math.sin(x*.20+.75),b[1])
        e=(e[0]+.38*math.sin(x*.49+1.1)+.14*math.sin(x*.18),e[1])
        cross=[a,((a[0]+b[0])*.5,(a[1]+b[1])*.5-.13),b,c,d,e,((e[0]+f[0])*.5,(e[1]+f[1])*.5-.13),f]
        rows.append([x]+[(z,y+relief(x,j)) for j,(z,y) in enumerate(cross)])
    n=8
    for i in range(len(rows)-1):
        for j in range(n-1):
            x0,x1=rows[i][0],rows[i+1][0]
            z0,y0=rows[i][j+1];z1,y1=rows[i][j+2];z2,y2=rows[i+1][j+2];z3,y3=rows[i+1][j+1]
            # The crown is textured aggregate; the last two bands blend into dark earth.
            mat='railGravel' if 1<j<5 else 'railShoulder' if j in (1,5) else 'railSoil'
            geo(name,mat,[(x0,y0,z0),(x0,y1,z1),(x1,y2,z2),(x1,y3,z3)],[(0,1,2),(0,2,3)])
    # Real chips close to the visible stretch, smaller stones packed between sleepers.
    a,b=rows[0][0],rows[-1][0]
    for i in range(int((b-a)*1.70)):
        x=rng.uniform(a,b);z=150+rng.choice([-1,1])*rng.uniform(1.48,5.9)
        rough=rng.uniform(.047,.14) if abs(z-150)<3.05 else rng.uniform(.069,.18)
        stone(name,x,z,fract(x,z,rows),rough,rng)
    for i in range(int((b-a)*1.07)):
        sx=rng.uniform(a,b)
        envelope=.57+.43*math.sin(sx*.14+bidx)
        if rng.random()>.43+envelope*.44:continue
        side=rng.choice([-1,1]);z=150+side*(4.22+rng.random()*4.23)
        for k in range(rng.choice([2,2,3])):
            x=max(a,min(b,sx+rng.uniform(-.74,.81)));zz=z+rng.uniform(-.24,.32)
            y=fract(x,zz,rows)
            grass(name,x,zz,y,rng.uniform(.19,.62),rng.uniform(.22,.41),rng)
    # Rails have separate head and web profiles and maintain a level running surface.
    a,b=rows[0][0],rows[-1][0]
    for z in [149.22,150.78]:
        box(name,'oxidised',(a+b)/2,z,7.37,b-a,.16,.15)
        box(name,'steel',(a+b)/2,z,7.515,b-a,.11,.047)
    # Distant sleepers consolidated into one mesh; variable indentation and weathering.
    for ix in range(math.ceil(a/1.10),math.ceil(b/1.10)):
        x=ix*1.10
        box(name,'dark' if ix%5==1 else 'oxidised',x,150,7.28,.238,2.52,.092)
        if ix%4==0:
            for z in [149.22,150.78]:box(name,'steel',x,z,7.374,.11,.217,.022)
# Bored portals outside the walkable map. The opening is a true void.
for i,(x,sgn) in enumerate([(-193,1),(187,-1)]):
    name='Portal '+str(i);Z=150;Y=7.21
    outer=4.2;inner=3.0
    for j in range(12):
        a,b=j*math.pi/12,(j+1)*math.pi/12
        def p(xx,r,t):return (xx,Y+4.0+math.sin(t)*r,Z+math.cos(t)*r)
        vf=[p(x+sgn*.45,inner,a),p(x+sgn*.45,inner,b),p(x+sgn*.45,outer,b),p(x+sgn*.45,outer,a)]
        vb=[(v[0]-sgn*1.19,v[1],v[2]) for v in vf]
        f=[(0,1,2,3),(7,6,5,4),(1,0,4,5),(2,1,5,6),(3,2,6,7),(0,3,7,4)]
        geo(name,'concrete' if j%4 else 'scrapLane',vf+vb,[ii if sgn>0 else ii[::-1] for ii in f])
    for s in [-1,1]:
        box(name,'concrete',x,Z+s*3.59,2.45,3.8,1.18,8.75)
        box(name,'steel',x+sgn*1.52,Z+s*3.61,8.88,.18,1.23,.14)
        # Angled buttress ties the retaining face into the hill, without closing the bore.
        vs=[(x+sgn*u,Y+y,Z+s*z) for u,z,y in [(1.1,4.14,-4.7),(1.1,6.65,-4.7),(-1.3,6.65,-4.7),(-1.3,4.14,-4.7),
         (1.1,4.14,3.85),(1.1,6.65,.55),(-1.3,6.65,2.2),(-1.3,4.14,4.2)]]
        geo(name,'scrapLane',vs,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)])
mats={}
for k,c in matcols.items():
    m=bpy.data.materials.new(k);m.diffuse_color=(*c,1);mats[k]=m
for tag in dict.fromkeys(t for t,m in parts):
    verts=[];faces=[];slots=[];tones=[]
    for (t,mat),chunks in parts.items():
        if t!=tag:continue
        for vv,ff,col in chunks:
            base=len(verts);verts.extend((x,-z,y) for x,y,z in vv)
            tones.extend([(*col,1) if col else (1,1,1,1)]*len(vv))
            faces.extend(tuple(base+v for v in f) for f in ff);slots.extend([mat]*len(ff))
    m=bpy.data.meshes.new(tag);m.from_pydata(verts,[],faces);m.update()
    mo=bpy.data.objects.new(tag,m);bpy.context.collection.objects.link(mo)
    roles=list(dict.fromkeys(slots))
    for k in roles:m.materials.append(mats[k])
    for poly,k in zip(m.polygons,slots):poly.material_index=roles.index(k)
    if 'railGrass' in roles or 'railStone' in roles:
        attr=m.color_attributes.new(name='Teintes',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',[c for v in tones for c in v])
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False)
