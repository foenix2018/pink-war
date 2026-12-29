# Lots par salle et par matériau. Triangulation de Blender, position au mm.

rooms.append(dict(id='pont',label='Pont roulant',x1=47,x2=96,z1=-20,z2=4))
R['pont']=rooms[-1]
payload={}
for (room,kind),(verts,faces,colors) in groups.items():
    name=room+' / '+kind
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    m.calc_loop_triangles()
    col=m.color_attributes.new(name='Enamel',type='BYTE_COLOR',domain='CORNER')
    rgba=np.array([list(bytes.fromhex(c)) for c in colors],np.float32)/255
    linear=np.power(rgba,2.2)
    for i,face in enumerate(m.polygons):
        for k in face.loop_indices:
            j=m.loops[k].vertex_index if kind=='halo' else i
            col.data[k].color=(*linear[j],1.)
    mat=bpy.data.materials.get(kind) or bpy.data.materials.new(kind)
    if not mat.use_nodes:
        mat.use_nodes=True;nt=mat.node_tree
        src=nt.nodes.new('ShaderNodeVertexColor');src.layer_name='Enamel'
        shader=nt.nodes.get('Principled BSDF')
        nt.links.new(src.outputs[0],shader.inputs['Base Color'])
        if kind=='feu':
            nt.links.new(src.outputs[0],shader.inputs['Emission Color'])
            shader.inputs['Emission Strength'].default_value=1
    m.materials.append(mat)
    packed=[];ix=[];seen={}
    for t in m.loop_triangles:
        for index in t.vertices:
            key=(index,colors[index if kind=="halo" else t.polygon_index])
            if key not in seen:
                seen[key]=len(seen)
                x,z,y=verts[index]
                packed.extend([round(x*1000),round(y*1000),-round(z*1000),int(key[1],16)])
            ix.append(seen[key])
    payload.setdefault(room,{})[kind]=[packed,ix]
with gzip.GzipFile(str(OUT/'travees.json.gz'),'wb',mtime=0) as f:
    f.write(json.dumps(payload,separators=(',',':')).encode())
print('Triangles',sum(len(q[1])//3 for entry in payload.values() for q in entry.values()))
if os.getenv('M06_BLEND'):
    run('atelier.py')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['M06_BLEND']),compress=True)

# Projection métrique pour les sols. Occlusion et pénombres calculées hors ligne
# depuis l'emprise du mobilier et des murs, diffusion colorée des rampes de secours.
def save(name,rgb):
    h,w,_=rgb.shape
    im=bpy.data.images.new(name,w,h,alpha=False)
    im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(np.dstack((np.clip(rgb,0,1),np.ones((h,w)))).astype('f').ravel())
    im.filepath_raw=str(OUT.absolute()/(name+'.png'));im.file_format='PNG';im.save()
    bpy.data.images.remove(im)
def noise(n,m,h,w):
    a=np.random.rand(n,m)
    x=np.arange(w)*m/w;y=np.arange(h)*n/h
    b=np.array([np.interp(x,np.arange(m),row,period=m)for row in a])
    return np.array([np.interp(y,np.arange(n),col,period=n)for col in b.T],dtype='f').T
np.random.seed(606)
N=1600
z,x=np.mgrid[:N,:N].astype('f')/8-100
ao=np.ones_like(x)
bounce=np.zeros((N,N,3),'f')
def region(cx,cz,dx,dz):
    return (slice(max(0,int((cz-dz+100)*8)),int((cz+dz+100)*8)+1),slice(max(0,int((cx-dx+100)*8)),int((cx+dx+100)*8)+1))
for b in colliders:
    if b['kind'] in ('door','ceiling','roof','slab','ramp') or b.get('y',0)>.25:continue
    a,c,w,d=b['x'],b['z'],b['hx'],b['hz']
    s=region(a,c,w+4,d+4)
    def distance(u,v):
        return np.hypot(np.maximum(abs(x[s]-a-u)-w,0),np.maximum(abs(z[s]-c-v)-d,0))
    dist=distance(0,0)
    ao[s]*=1-.69*np.exp(-dist*5.2)-.23*np.exp(-dist*1.1)
    if b['kind'] not in ['wall','chapter-partition']:
        h=min(3,b['height'])
        ao[s]*=1-.54*np.exp(-distance(-h*.28,h*.16)*3.3)
for zone,cx,cz,w,d,color,k in pools:
    s=region(cx,cz,2.2*w,2.2*d)
    r=R[zone]
    inside=(x[s]>=r['x1'])&(x[s]<=r['x2'])&(z[s]>=r['z1'])&(z[s]<=r['z2'])
    strength=inside*k*np.exp(-1.85*(((x[s]-cx)/w)**2+((z[s]-cz)/d)**2))
    bounce[s]+=strength[:,:,None]*(np.array(list(bytes.fromhex(color)))/255)**2.2
grain=noise(375,375,N,N)*.24+noise(117,117,N,N)*.33+noise(43,43,N,N)*.43
wet=np.clip((grain-.52)*13,0,1)
# Les lames du auvent et les rails dessinent les bandes de lumière rasante.
yard=(z>66)&(abs(x)<12)&(z<72)
shade=1-.59*np.exp(-(np.sin((z-66.5)*8.98)*2.2)**2)*yard
ao*=shade
bounce*=(shade*(.31+1.24*grain))[:,:,None]
a=np.clip(ao*(.64+.52*grain-.28*wet),0,1)
save('patine',np.round(np.stack((a,.94-.58*wet,0*x),axis=2)*31)/31)
save('diffusion',bounce*ao[:,:,None]*(.58+.34*grain[:,:,None]))
# Suie sur les joints et rouille des tôles sous les chéneaux.
v,u=np.mgrid[:512,:512]/512
stain=noise(8,159,512,512)*.46+noise(11,28,512,512)*.38+noise(180,180,512,512)*.16
base=np.clip(.28+.88*stain-.37*np.exp(-v*15)-.22*np.exp(-(1-v)*10),.07,1)
save('calamine',np.stack((base,.5+.4*base,u*0),axis=2))
