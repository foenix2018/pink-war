"""Static geometric import of the original fictional Goéland transport from N19.
The asset is Blender-authored PW18 already shipped in Pink Wars.
No animation, engine logic, targeting, physical simulation or procedural replacement.
Coordinates: game's x/right, y/up, z/forward map to Blender (x,-z,y).
Only original indexed geometry, normals, vertex colours and its material metadata.
"""
import bpy
import gzip
import json
import struct
from pathlib import Path
import numpy as np
from mathutils import Matrix

def import_goeland(collection, source=None, center=(-9.05,39.4), bottom=.35, scale=1., yaw=180.):
    """Import the existing geometry; rotate/translate a single static showroom pose.

    collection: bpy Collection
    source: shipped PW18 compressed model; defaults to the original repository asset.
    center: horizontal centre (game x,z in metres); bottom: bottom mesh elevation.
    yaw: static facing; 180 puts the original nose toward +Z (far portal).
    Returns a list of linked Blender objects. No runtime motion.
    """
    import math
    source=Path(source) if source else Path(__file__).resolve().parents[2]/'dist/assets/m19-ile/drone.bin.gz'
    data=gzip.decompress(source.read_bytes())
    if data[:4]!=b'PW18':raise ValueError('Goéland : format PW18 absent')
    size=struct.unpack_from('<I',data,4)[0]
    h=json.loads(data[8:8+size]);base=8+size
    lo=np.array(h['lo']);ext=np.array(h['ext']);mid=lo+ext*.5
    def arr(dtype,count,start):
        return np.frombuffer(data,dtype=dtype,count=count,offset=base+start)
    def rgb_lin(v):
        return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
    # The original has static colour groups already; merge only identical
    # roughness/metal/role for the mobile draw budget. Maintain face topology.
    buckets={}
    for g in h['groups']:
        n=g['nv']
        p=lo+arr('<u2',n*3,g['p']).reshape(n,3)*ext/65535.
        no=arr('i1',n*3,g['n']).reshape(n,3).astype(float)
        no/=np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-8)
        col=arr('u1',n*3,g['c']).reshape(n,3)/255.
        ids=arr('<u4',g['ni'],g['i']).reshape(-1,3)
        if g['t']=='lueur':
            # Keep the original coloured signal faces, with three discrete
            # matching emissive materials rather than a uniform white bloom.
            hue=np.argmax(col[ids].mean(axis=1),axis=1)
            for k in range(3):
                if np.any(hue==k):
                    buckets.setdefault(('signal',k,0.),[]).append((p,no,col,ids[hue==k]))
        else:
            buckets.setdefault((g.get('role','surface'),g.get('r',.5),g.get('m',0.)),[]).append((p,no,col,ids))
    a=math.radians(yaw);ca,sa=math.cos(a),math.sin(a);made=[]
    for k,(key,groups) in enumerate(buckets.items()):
        role,r,m=key;verts=[];norms=[];colors=[];faces=[]
        name='GOÉLAND | '+role+(' '+str(r)+' '+str(m) if role!='signal' else ' '+('rouge','vert','bleu')[int(r)])
        material=bpy.data.materials.new(name);material.use_nodes=True
        nodes=material.node_tree.nodes;links=material.node_tree.links
        pbr=nodes.get('Principled BSDF');vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Col'
        links.new(vc.outputs['Color'],pbr.inputs['Base Color'])
        material.diffuse_color=(.27,.29,.31,1)
        if role=='signal':
            c=[(.85,.024,.013,1),(.025,.75,.19,1),(.025,.22,.85,1)][int(r)]
            pbr.inputs['Emission Color'].default_value=c;pbr.inputs['Emission Strength'].default_value=.45
        else:
            pbr.inputs['Roughness'].default_value=r;pbr.inputs['Metallic'].default_value=m
        for p,no,col,ids in groups:
            n=len(verts);q=(p-mid)*scale
            # Geometry remains the native coordinates, identically indexed.
            x=ca*q[:,0]+sa*q[:,2]+center[0];z=-sa*q[:,0]+ca*q[:,2]+center[1];y=(p[:,1]-lo[1])*scale+bottom
            verts.extend(np.stack([x,-z,y],axis=1).tolist())
            nx=ca*no[:,0]+sa*no[:,2];nz=-sa*no[:,0]+ca*no[:,2]
            norms.extend(np.stack([nx,-nz,no[:,1]],axis=1).tolist())
            c=rgb_lin(col)
            # Tiny floor applied only to previously baked near-black detail
            # so the shapes remain legible under the indoor work lights.
            if role!='signal':c=.012+c*.988
            colors.extend(np.column_stack([c,np.ones(len(c))]).tolist())
            faces.extend((ids+n).tolist())
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
        for f in mesh.polygons:f.use_smooth=True
        mesh.normals_split_custom_set_from_vertices(norms)
        color=mesh.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='POINT');color.data.foreach_set('color',np.asarray(colors,dtype=np.float32).reshape(-1))
        mesh.color_attributes.active_color=color
        mesh.materials.append(material)
        obj=bpy.data.objects.new(name,mesh);collection.objects.link(obj);made.append(obj)
    print('GOELAND_STATIC_ORIGINAL',len(made),'material batches',sum(len(o.data.polygons) for o in made),'triangles',ext.tolist(),'extents; scale',scale,flush=True)
    return made
