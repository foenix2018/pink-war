"""Export immuable des maillages Blender: matrices originales en mètres, occlusion BVH par sommet, géométries packées 16 octets/sommet."""
aoDirs=[Vector((cos(i*2.39996323)*math.sqrt(1-z*z),sin(i*2.39996323)*math.sqrt(1-z*z),z)) for i in range(10) for z in [(i+.52)/10]]
def clamp(s):return min(1,max(0,s))
stats={};font=None
for zid,(_,objs) in groups.items():
 pts=[];faces=[]
 for ob in objs:
  me=ob.data;start=len(pts);pts.extend(v.co.copy() for v in me.vertices);faces.extend([tuple(start+i for i in f.vertices) for f in me.polygons])
 tree=BVHTree.FromPolygons(pts,faces);cache={};records=[];idx=[];book={};amin=[min(a) for a in zip(*[(v.x,v.z,-v.y) for v in pts])];amax=[max(a) for a in zip(*[(v.x,v.z,-v.y) for v in pts])];length=[max(.00001,b-a) for a,b in zip(amin,amax)];amin=tuple(amin)
 def shade(p,n):
  key=tuple(round(x*26) for x in p)+tuple(round(x*5) for x in n)
  if key in cache:return cache[key]
  rot=Vector((0,0,1)).rotation_difference(n.normalized());occ=0
  for u in aoDirs:
   _,_,i,d=tree.ray_cast(p+n*.0055,rot@u,1.05)
   if i is not None:occ+=max(0,1-d/1.05)
  # Photometric occlusion, no fake spots or additional realtime lights.
  sh=round(255*(.985-.42*occ/len(aoDirs)));cache[key]=sh;return sh
 for ob in objs:
  me=ob.data;me.calc_loop_triangles();uv=me.uv_layers.active.data
  for tri in me.loop_triangles:
   normal=me.polygons[tri.polygon_index].normal
   if normal.length_squared<.5:continue
   for li in tri.loops:
    p=me.vertices[me.loops[li].vertex_index].co;gp=(p.x,p.z,-p.y);gn=(normal.x,normal.z,-normal.y);P=[round(clamp((gp[k]-amin[k])/length[k])*65535) for k in range(3)];N=[round(max(-1,min(1,a))*127) for a in gn];sh=shade(p,normal);UV=[round(clamp(a)*65535) for a in uv[li].uv];
    if zid.startswith('roc-'):
     ruv=uv[li].uv;UV=[round(clamp((ruv[0]*8-7)*396/384-6/384)*65535),round(clamp((ruv[1]*4-2)*396/384-6/384)*65535)]
    rec=struct.pack('<3H3b3B2H',*P,*N,sh,sh,sh,*UV)
    if rec not in book:book[rec]=len(records);records.append(rec)
    idx.append(book[rec])
 fmt='H' if len(records)<65536 else 'I';buf=struct.pack('<4sIII6f',b'P15M',len(records),len(idx),struct.calcsize(fmt),*amin,*length)+b''.join(records)+struct.pack('<'+str(len(idx))+fmt,*idx)
 file=out/(zid+'.m15.gz');file.write_bytes(gzip.compress(buf,8,mtime=0));stats[zid]=dict(triangles=len(idx)//3,vertices=len(records),octets=file.stat().st_size,components=len(objs),lo=list(amin),hi=amax)
# Master keeps true ground, source solids and doors on their documented elevations; no fake re-creation of gameplay actors.
grey=bpy.data.materials.new('Gabarit original / structure non exportée');grey.diffuse_color=(.21,.26,.29,1)
def refmesh(n,verts,faces):
 m=bpy.data.meshes.new(n);m.from_pydata(verts,[],faces);m.update();m.materials.append(grey);o=bpy.data.objects.new(n,m);ref.objects.link(o);return o
def refbox(n,x,y,z,w,h,d):
 pts=[(x+a*w/2,-z+b*d/2,y+c*h/2) for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]];return refmesh(n,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
for w in D['shell']:
 refbox(w['id'],w['x'],w['y']+w['h']/2,w['z'],w['w'],w['h'],w['d'])
for w in D['nyx']:
 x,z,W,H=w;refbox('NYX / gabarit',x,14+2.6,z,W,5.2,H)
g=D['terrain']['grid'];h=D['terrain']['data'];n=g['n'];v=[(g['min']+i*g['step'],-(g['min']+j*g['step']),h[j*n+i]) for j in range(n) for i in range(n)];f=[]
for j in range(n-1):
 for i in range(n-1):
  a=j*n+i;f.append((a,a+n,a+1));f.append((a+1,a+n,a+n+1))
refmesh('Relief de jeu / 191 x 191, pas 2 m',v,f)
for zid,view in cams.items():
 co=lambda p:Vector((p[0],-p[2],p[1]));c=bpy.data.cameras.new(zid);o=bpy.data.objects.new(zid,c);camcol.objects.link(o);o.location=co(view['eye']);o.rotation_euler=(co(view['target'])-o.location).to_track_quat('-Z','Y').to_euler();c.lens=25
sc.camera=camcol.objects.get('lab-suite-0');sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100
s=bpy.data.lights.new('Lumière extérieure / nord-ouest','SUN');s.energy=2.0;s.angle=.18;o=bpy.data.objects.new('Soleil du contrôle',s);camcol.objects.link(o);o.rotation_euler=(.57,-.41,-.29);wo=bpy.data.worlds.new('Massif / lumière du jour');sc.world=wo;wo.color=(.30,.34,.41)
sc['notice']='Maître de la passe uniquement. Terrain/murs de référence, 18 salles et équipements fixes éditables. La campagne conserve ses 40 paquets de mobilier, neige, vitrages, caissons, hélicoptère, PNJ, HUD et scripts.'
for k in groups:
 if k.startswith('roc-'):groups[k][0].hide_render=True;groups[k][0].hide_viewport=True
bpy.context.preferences.filepaths.save_version=0
(src/'cameras.json').write_text(json.dumps(cams,indent=1,ensure_ascii=False));(src/'stats.json').write_text(json.dumps(stats,indent=1));bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True)
print('N15 EXPORT',len(stats),'zones / prototypes',sum(i['triangles'] for i in stats.values()),'tri',sum(i['octets'] for i in stats.values()),'octets')

