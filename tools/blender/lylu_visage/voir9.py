import bpy,sys,math;sys.path.insert(0,'.');import essai
bpy.ops.wm.open_mainfile(filepath='parts9.blend')
for l in [o for o in bpy.data.objects if o.type in('LIGHT','CAMERA')]:bpy.data.objects.remove(l)
obs=[o for o in bpy.data.objects if o.type=='MESH']
for o in obs:
    if o.data.shape_keys:o.shape_key_clear()
    for m in list(o.modifiers):o.modifiers.remove(m)
    o.parent=None;o.hide_render=False;o.rotation_mode='XYZ'
essai.rendu(''+sys.argv[1],obs,z=float(sys.argv[2]),h=float(sys.argv[3]))
