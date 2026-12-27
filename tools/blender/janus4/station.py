"""Blender 4.3 • architectural shell, fixture bounce and foot contact bake.
blender -b -t 2 -P station.py -- /tmp/janus-hd /tmp/station-hd.glb [--blend]
The plan is supplied by extract.mjs. Coordinates and UVs are in Three space.
"""
import bpy
import json
import sys
import numpy as np
from pathlib import Path

src, dest, *opts = sys.argv[sys.argv.index('--') + 1:]
src = Path(src)
plan = json.loads((src/'plan.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
step = 4.4 if plan['compact'] else 2.9
sectors = {}
# Limit contact to solid objects resting on the relevant surface, not roofs,
# invisible boundaries, active leaves, ramps or walkable floor slabs.
obstacles = [a for a in plan['obstacles'] if a.get('hx') and a.get('hz')
             and a['kind'] not in ['dalle','rampe solide','door','versant JANUS','verrière JANUS']
             and a['height']>.32 and a.get('y',0)<7]

def partition(data):
    # Tessellate only broad architectural faces for spatially varying bounce.
    saved=[]
    t=data.reshape((-1,3,8))
    for _ in range(15):
        p=t[:,:,:3]
        a=p[:,1]-p[:,0]
        b=p[:,2]-p[:,0]
        area=np.linalg.norm(np.cross(a,b),axis=1)
        longest=np.sum((np.roll(p,-1,axis=1)-p)**2,axis=2)
        mask=(area>step**2) | ((area>3.0)&(longest.max(axis=1)>(4*step)**2))
        if not mask.any():break
        saved.append(t[~mask])
        t=t[mask]
        i=longest[mask].argmax(axis=1)
        idx=np.arange(len(i))
        a,b,c=(t[idx,(i+n)%3] for n in range(3))
        middle=(a+b)*.5
        t=np.concatenate((np.stack((a,middle,c),axis=1),np.stack((middle,b,c),axis=1)))
    saved.append(t)
    return np.concatenate(saved).reshape((-1,8))

def bake(xyz,norm):
    x,y,z=xyz.T
    lo,hi=np.min(xyz,axis=0),np.max(xyz,axis=0)
    # cool diffuse sky at the top, grease and accumulated grime around sills
    base=.79+.145*np.clip(y*.32,0,1)+.04*np.sin(x*.65+z*.27+y*1.2)
    occlusion=np.zeros(len(y),'f')
    for o in obstacles:
        X,Y,Z=o['x'],o.get('y',0),o['z']
        w,d=o['hx'],o['hz']
        if X+w+2<lo[0] or X-w-2>hi[0] or Z+d+2<lo[2] or Z-d-2>hi[2] or Y+1.5<lo[1]:continue
        r=np.maximum(np.abs(x-X)-w,0)**2+np.maximum(np.abs(z-Z)-d,0)**2
        # Narrow penumbra on pedestals, wider around transformers and train
        s=min(1.6,.24+.26*min(w,d)+.083*o['height'])
        np.maximum(occlusion,np.maximum(0,1-r/(s*s)-((y-Y)/.9)**2),out=occlusion)
    base*=1-.49*occlusion
    values=np.tile(base[:,None],(1,3))
    for f in plan['fixtures']:
        pos=np.array([f['x'],f['y'],f['z']],'f')
        if np.any(pos+8<lo) or np.any(pos-8>hi):continue
        delta=pos-xyz
        d2=(delta**2).sum(axis=1)
        ids=np.flatnonzero(d2<64)
        if not len(ids):continue
        dot=(norm[ids]*delta[ids]).sum(axis=1)/np.sqrt(.1+d2[ids])
        energy=np.clip(f['intensity']/70,.2,1.4)*.68*(.27+.73*np.clip(dot,0,1))*np.maximum(0,1-np.sqrt(d2[ids])/8)**2
        color=f['color']
        rgb=np.array([(color>>shift&255)/255 for shift in (16,8,0)],'f')**2
        values[ids]+=energy[:,None]*rgb
    return np.column_stack((np.clip(values,0,1),np.ones(len(y),'f'))).astype('f')

for i,g in enumerate(plan['groups']):
    name='J'+str(i)
    count=g['count']
    data=np.fromfile(src/(str(i)+'.bin'),dtype='<f4')
    assert len(data)==count*8
    raw=np.column_stack([data[:3*count].reshape(-1,3),data[3*count:6*count].reshape(-1,3),data[6*count:].reshape(-1,2)])
    if g['lit'] and np.ptp(raw[:, :3], axis=0).max()>step:raw=partition(raw)
    xyz=raw[:,:3]
    normal=raw[:,3:6]
    color=bake(xyz,normal) if g['lit'] else np.ones((len(xyz),4),'f')
    mesh=bpy.data.meshes.new(name)
    n=len(xyz)
    mesh.vertices.add(n)
    mesh.vertices.foreach_set('co',(xyz[:,[0,2,1]]*np.array([1,-1,1],'f')).ravel())
    mesh.loops.add(n)
    mesh.loops.foreach_set('vertex_index',np.arange(n,dtype='i'))
    mesh.polygons.add(n//3)
    mesh.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype='i'))
    mesh.update()
    mesh.uv_layers.new().data.foreach_set('uv',np.column_stack((raw[:,6],1-raw[:,7])).ravel())
    col=mesh.color_attributes.new(name='AO',type='FLOAT_COLOR',domain='POINT')
    col.data.foreach_set('color',color.ravel())
    mesh.color_attributes.active_color=col
    mesh.normals_split_custom_set_from_vertices((normal[:,[0,2,1]]*np.array([1,-1,1],'f')).tolist())
    obj=bpy.data.objects.new(name,mesh)
    label=g['name']
    if label not in sectors:
        sectors[label]=bpy.data.collections.new(label)
        bpy.context.scene.collection.children.link(sectors[label])
    sectors[label].objects.link(obj)
    mat=bpy.data.materials.new(name)
    c=g.get('base',0)
    mat.diffuse_color=[((c>>s&255)/255)**2.2 for s in (16,8,0)]+[1.]
    mesh.materials.append(mat)

if '--blend' in opts:bpy.ops.wm.save_as_mainfile(filepath=str(Path(dest).with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=dest,export_format='GLB',export_animations=False,export_vertex_color='ACTIVE',export_yup=True,export_normals=True)
