"""Accessoires fixes du hangar 02. Générés après l’export autonome de l’aéronef."""
# Conversion du repère de la baie Blender (x, -z, y). Fronton à z 54,52.
bpy.ops.object.select_all(action='DESELECT')
sign=finish('Fronton • encre opaline','d4def0',.16,.5,.5)
trim=finish('Fronton • titane','525663',.47,.38)
def inscription(txt,size,at,mat):
    cr=bpy.data.curves.new('Plaque','FONT')
    cr.body=txt;cr.size=size;cr.align_x='CENTER';cr.align_y='CENTER';cr.extrude=.002
    o=bpy.data.objects.new('Lettrage',cr);sc.collection.objects.link(o);o.data.materials.append(mat)
    o.location=at;o.rotation_euler=(pi/2,0,pi)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH')
    return o
def plaque(mat,p,d,thickness):
    data=bpy.data.meshes.new('Plaque')
    n=len(p);faces=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
    data.from_pydata([(x,-z,y) for z in [d,d+thickness] for x,y in p],[],faces+[tuple(range(n)),tuple(reversed(range(n,n*2)))])
    bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    o=bpy.data.objects.new('Cartouche',data);sc.collection.objects.link(o);data.materials.append(mat)
    return o
items=[inscription('A E G I S    /    S H A H E E N    •    H A N G A R    0 2',.27,(-5.4,-54.343,4.86),sign),
       plaque(trim,cut(-5.4,4.86,8.16,.54,.11),54.38,.085),
       plaque(G,cut(-5.4,4.86,8.08,.49,.09),54.35,.04)]
for dx in [-3.88,3.88]:items.append(plaque(P,cut(-5.4+dx,4.86,.13,.035,.01),54.342,.015))
bpy.ops.object.select_all(action='DESELECT')
for o in items:o.select_set(True)
bpy.context.view_layer.objects.active=items[1]
bpy.ops.object.join()
front=items[1];front.name='Hangar_02'
# Estompe des zones de contact sur la plaque d'inspection, sans carte d'ombre en temps réel.
ground=finish('Occlusion du pont','090912',0,1,0,.92)
verts=[];faces=[];values=[]
for cx,cz,rx,rz,a in [(-9.05,48.4,3.35,4.55,.93)]+[(-9.05+s*107*.01312,47.83+(x-635)*.01312,.53,.49,.95) for s in [-1,1]for x in [357,853]]:
    n=24;idx=len(verts)
    for k,(ratio,intensity) in enumerate([(0.01,1),(.48,.91),(.76,.38),(1,0)]):
        for j in range(n):
            angle=tau*j/n
            verts.append((cx+rx*cos(angle)*ratio,-max(43.795,cz+rz*sin(angle)*ratio),.055))
            values.append(a*intensity)
            if k:
                q=idx+(k-1)*n
                faces.append((q+j,q+n+j,q+n+(j+1)%n,q+(j+1)%n))
    faces.append(tuple(range(idx,idx+n)))
data=bpy.data.meshes.new('Contacts')
data.from_pydata(verts,[],faces);data.materials.append(ground)
bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
for p in data.polygons:
    if p.normal.z<0:p.flip()
attr=data.color_attributes.new(name='Contact',type='BYTE_COLOR',domain='POINT');data.color_attributes.active_color=attr
for i,value in enumerate(values):attr.data[i].color=(1,1,1,value)
shadow=bpy.data.objects.new('Ombre_pont',data);sc.collection.objects.link(shadow)
export('hangar-02',[front,shadow])
