"""Optimise the actual embedded GAB-1 character from Antony's validated HTML.
Usage: blender -b --python tools/blender/aegis_gab_assistant.py -- /path/to/source.html
Extracts a literal data URI; does not execute the attached page.
"""
import base64,bpy,gzip,json,pathlib,re,struct,sys,tempfile
repo=pathlib.Path(__file__).resolve().parents[2]
src=pathlib.Path(sys.argv[sys.argv.index('--')+1])
encoded=re.search(r'window\.CARG1_MODELE\s*=\s*"data:model/gltf-binary;base64,([A-Za-z0-9+/=]+)"',src.read_text()).group(1)
b=base64.b64decode(encoded,validate=True)
assert len(b)<4000000 and b[:4]==b'glTF'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
with tempfile.TemporaryDirectory() as w:
 w=pathlib.Path(w);(w/'source.glb').write_bytes(b)
 bpy.ops.import_scene.gltf(filepath=str(w/'source.glb'))
 for o in bpy.context.scene.objects:
    if o.type!='MESH':continue
    mod=o.modifiers.new('Planque : surfaces mécaniques','DECIMATE');mod.ratio=.52
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
 keep={'Idle','Walk','Pickup','Crouch_Idle'}
 for o in bpy.context.scene.objects:
    if o.animation_data:
       for t in list(o.animation_data.nla_tracks):
          if t.name not in keep:o.animation_data.nla_tracks.remove(t)
 for a in list(bpy.data.actions):
    if a.name.removesuffix('_CAR-G1') not in keep:bpy.data.actions.remove(a,do_unlink=True)
 bpy.ops.export_scene.gltf(filepath=str(w/'gab.glb'),export_format='GLB',export_animations=True,
    export_animation_mode='NLA_TRACKS',export_force_sampling=False,export_all_influences=False,export_image_format='AUTO')
 raw=(w/'gab.glb').read_bytes()
 j=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
 assert len(j.get('skins',[]))==1, 'Expected one humanoid rig'
 assert keep=={a.get('name','').split('.')[0] for a in j.get('animations',[])}, [a.get('name')for a in j.get('animations',[])]
 assert len(j.get('images',[]))==1
 print('Triangles:',sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes']for p in m['primitives']))
 out=repo/'dist/assets/aegis-assistant/gab-1.glb.gz';out.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
 print('Packed bytes:',out.stat().st_size)
