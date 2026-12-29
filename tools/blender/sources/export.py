# Lots par salle et par matériau. Triangulation de Blender, position au mm.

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
    packed=[];ix=[];seen={};uv=[]
    if kind=='feuille':
        attr=m.uv_layers.new(name='Limbe')
        for face in m.polygons:
            for li,t in zip(face.loop_indices,[(0,1),(1,1),(1,0),(0,0)]):
                attr.data[li].uv=t
    for t in m.loop_triangles:
        for index in t.vertices:
            key=(index if kind=="feuille" else verts[index],colors[index if kind=="halo" else t.polygon_index])
            if key not in seen:
                seen[key]=len(seen)
                if kind=='feuille':
                    uv.extend([(0,3),(3,3),(3,0),(0,0)][index-m.polygons[t.polygon_index].vertices[0]])
                x,z,y=verts[index]
                packed.extend([round(x*1000),round(y*1000),-round(z*1000),int(key[1],16)])
            ix.append(seen[key])
    payload.setdefault(room,{})[kind]=[packed,ix,uv] if uv else [packed,ix]
with gzip.GzipFile(str(OUT/'sources.json.gz'),'wb',mtime=0) as f:
    f.write(json.dumps(payload,separators=(',',':')).encode())
print('Triangles',sum(len(q[1])//3 for entry in payload.values() for q in entry.values()))
if os.getenv('M07_BLEND'):
    run('atelier.py')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['M07_BLEND']),compress=True)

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
np.random.seed(707)
N=1600
z,x=np.mgrid[:N,:N].astype('f')/8-100
ao=np.ones_like(x)
bounce=np.zeros((N,N,3),'f')
def region(cx,cz,dx,dz):
    return (slice(max(0,int((cz-dz+100)*8)),int((cz+dz+100)*8)+1),slice(max(0,int((cx-dx+100)*8)),int((cx+dx+100)*8)+1))
for b in colliders:
    if b['kind'] in ('door','ceiling','roof','slab','ramp') or b.get('y',0)>5 or b['z']<-70:continue
    a,c,w,d=b['x'],b['z'],b['hx'],b['hz']
    s=region(a,c,w+9,d+9)
    def distance(u,v):
        return np.hypot(np.maximum(abs(x[s]-a-u)-w,0),np.maximum(abs(z[s]-c-v)-d,0))
    dist=distance(0,0)
    ao[s]*=1-.69*np.exp(-dist*5.2)-.23*np.exp(-dist*1.1)
    if b['kind'] not in ['wall','chapter-partition']:
        h=min(5,b['height'])
        ao[s]*=1-.54*np.exp(-distance(h*.41,h*.32)*1.6)
for zone,cx,cz,w,d,color,k in pools:
    s=region(cx,cz,2.2*w,2.2*d)
    strength=k*np.exp(-1.85*(((x[s]-cx)/w)**2+((z[s]-cz)/d)**2))
    bounce[s]+=strength[:,:,None]*(np.array(list(bytes.fromhex(color)))/255)**2.2
grain=noise(375,375,N,N)*.24+noise(117,117,N,N)*.33+noise(43,43,N,N)*.43
wet=np.clip((grain-.52)*13,0,1)

# Sous les branches, les trouées s'élargissent près de la rivière.
canopy=np.clip((-x-32)/24,0,1)*np.clip((z+10)/12,0,1)
dapple=noise(80,113,N,N)*.49+noise(341,447,N,N)*.3+noise(774,680,N,N)*.21
ao*=1-.62*canopy*np.clip((.65-dapple)*6,0,1)
bounce+=(np.clip((dapple-.61)*5,0,1)*canopy)[:,:,None]*[.28,.182,.056]
a=np.clip(ao*(.8+.41*grain-.22*wet),0,1)
save('patine',np.round(np.stack((a,.92-.64*wet,0*x),axis=2)*31)/31)
save('diffusion',bounce*ao[:,:,None]*(.62+.54*grain[:,:,None]))
# Ciel de dernière heure. Nuages plus serrés à l’horizon, lueur au couchant.
h,w=512,1024
v,u=np.mgrid[:h,:w]
e=(v/h-.5)*pi
a=(u/w-.5)*tau
az=np.maximum(0,-.78*np.cos(a)-.6*np.sin(a))**6
sky=np.zeros((h,w,3))
for i,vals in enumerate([[.015,.071,.036,.009,.003],[.034,.112,.076,.02,.004],[.052,.137,.116,.044,.014]]):
    sky[:,:,i]=np.interp(e,[-1.2,0,.24,.71,1.57],vals)
cloud=noise(48,12,h,w)*.56+noise(103,46,h,w)*.26+noise(191,152,h,w)*.18
sky+=(np.exp(-abs(e-.105)*5)*az)[:,:,None]*[.88,.275,.11]
sky*=1-np.clip((cloud-.38)*2,0,.64)[:,:,None]*np.exp(-np.abs(e[:,:,None]-.32)*1.8)
save('crepuscule',sky)
