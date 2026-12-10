"""Refuge triage cots; use the two existing civil shelter placements.
blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_triage.py
"""
import bpy,bmesh,json,math,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from m04_assets import Asset,G
from pwm_export import export_pwm
root=pathlib.Path(__file__).resolve().parents[2]
sites=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 '''import {REFUGE_CAMP} from './dist/m12-refuge-shell-plan.js';
 import {civilBuildingParts,civilLocalToWorld} from './dist/rigid-civil-buildings.js';
 const s=REFUGE_CAMP.find(x=>x.id==='m12-triage');
 console.log(JSON.stringify(civilBuildingParts(s).parts.filter(p=>p.id.startsWith('cot-base-')).map(f=>({at:civilLocalToWorld(s,f.u,0,f.v),d:f.d}))))'''],cwd=root,text=True))
assert len(sites)==2
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={'steel':(.22,.32,.38,.54,.67),'rubber':(.025,.027,.037,.89,.02),
 'olive':(.18,.27,.23,.90,.01),'linen':(.55,.53,.42,.90,0),'seam':(.105,.156,.132,.96,0)}
materials={};meta={}
for typ,(*rgb,rough,metal) in palette.items():
 m=bpy.data.materials.new(typ);m.diffuse_color=(*rgb,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 materials[typ]=m;meta[typ]={'alpha':1}
objects=[]
for i,site in enumerate(sites):
 x,y,z=site['at'];d=site['d']
 def at(a,b,c):return (x+a,y+b,z+c)
 A=Asset('Infirmerie / brancard '+str(i+1));A.bevel=False
 def cush(mat,c,w,d,h):
  bm=A.bm(mat);rx=w/2;rz=d/2;rounding=.073
  border=[(-rx+rounding,-rz),(rx-rounding,-rz),(rx,-rz+rounding),(rx,rz-rounding),
   (rx-rounding,rz),(-rx+rounding,rz),(-rx,rz-rounding),(-rx,-rz+rounding)]
  rows=[[bm.verts.new(G(c[0]+x*r,c[1]+h*v,c[2]+z*r)) for x,z in border]
        for r,v in [(.85,-.50),(1,-.28),(1,.19),(.87,.48)]]
  for a,b in zip(rows,rows[1:]):
   for j in range(len(border)):
    k=(j+1)%len(border);bm.faces.new([a[j],a[k],b[k],b[j]])
  bm.faces.new(rows[0]);bm.faces.new(rows[-1][::-1])
 for a in [-1,1]:
  for b in [-1,1]:
   u=a*.271;v=b*d*.36
   A.box('rubber',at(u,.056,v),(.115,.108,.122))
   A.bar('steel',at(u,.10,v),at(u,.507,v),.036,seg=6,square=True)
   A.bar('steel',at(u-.044,.435,v),at(u+.045,.435,v),.019,seg=6)
  A.bar('steel',at(a*.283,.509,-d*.467),at(a*.283,.509,d*.467),.032,seg=8,square=True)
  A.pipe('steel',[at(a*.329,.603,-d*.38),at(a*.329,.704,-d*.36),at(a*.329,.704,d*.32),at(a*.329,.607,d*.358)],.014,bend=.018,seg=6)
 for v in [-d*.399,0,d*.399]:
  A.bar('steel',at(-.285,.491,v),at(.285,.491,v),.024,seg=6,square=True)
 for s in [-1,1]:
  A.bar('steel',at(-.25,.134,s*d*.33),at(.257,.44,s*d*.34),.018,seg=6)
 cush('olive',at(0,.622,-d*.022),.648,d*.895,.139)
 cush('linen',at(0,.741,-d*.266),.55,d*.243,.093)
 cush('olive',at(0,.729,d*.211),.642,d*.41,.080)
 for p in [-.121,.122,.36]:
  A.bar('seam',at(-.264,.759,d*p),at(.26,.759,d*p),.004,seg=5)
 for (typ,bevel),bm in A.parts.items():
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
  me=bpy.data.meshes.new(A.name+' / '+typ);bm.to_mesh(me);bm.free()
  ob=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(ob)
  me.materials.append(materials[typ]);uv=me.uv_layers.new();me.update()
  for p in me.polygons:
   axis=max(range(3),key=lambda j:abs(p.normal[j]))
   for j in p.loop_indices:
    px,py,pz=me.vertices[me.loops[j].vertex_index].co
    uv.data[j].uv=((py if axis==0 else px)*2.8,(py if axis==2 else pz)*2.8)
  objects.append(ob)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene['sites']=json.dumps(sites)
output=root/'dist/assets/m12/triage-cots.pwm.gz';output.parent.mkdir(parents=True,exist_ok=True)
source=root/'assets/m12/Refuge_Triage.blend';source.parent.mkdir(parents=True,exist_ok=True)
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
print(json.dumps(export_pwm(objects,output,meta,'Refuge_Triage.blend')))
