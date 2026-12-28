# Reuse the shipped low LOD of the fictional S-19 as STATIC visual geometry.
# Evaluate at rest, remove animation, and keep source external and unchanged.
C=s19=col('12 · S-19 | modèle du jeu sur berceau')
input_glb=root/'dist/assets/enemies/sonde-s19-i2-lite.glb'
old_objs=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(input_glb))
bpy.context.view_layer.update();oo=list(set(bpy.data.objects)-old_objs);dg=bpy.context.evaluated_depsgraph_get();baked=[]
for src in oo:
 if src.type=='MESH' and (not src.data.materials or len(src.data.polygons)==0):continue
 if src.type!='MESH':continue
 ev=src.evaluated_get(dg);mesh=bpy.data.meshes.new_from_object(ev,depsgraph=dg);mesh.transform(ev.matrix_world)
 o=bpy.data.objects.new('S19 | statique '+src.name,mesh);C.objects.link(o);baked.append(o)
for o in oo:bpy.data.objects.remove(o,do_unlink=True)
vs=[v.co.copy() for o in baked for v in o.data.vertices];low=Vector([min(v[k] for v in vs) for k in range(3)]);high=Vector([max(v[k] for v in vs) for k in range(3)])
sc=min(4.5/max(.01,high.x-low.x),2.95/max(.01,high.y-low.y),2.25/max(.01,high.z-low.z));center=(high+low)*.5
M=Matrix.Translation(Vector((-7.5,-41,.98)))@Matrix.Scale(sc,4)@Matrix.Translation(Vector((-center.x,-center.y,-low.z)))
for item in baked:
 item.data.transform(M)
 tris=sum(len(poly.vertices)-2 for poly in item.data.polygons)
 if tris>340:
  bpy.context.view_layer.objects.active=item;m=item.modifiers.new('LOD fixe / exposition','DECIMATE');m.ratio=.26;bpy.ops.object.modifier_apply(modifier=m.name)
print('S19_STATIC_BOUNDS',low[:],high[:],'scale',sc,flush=True)
