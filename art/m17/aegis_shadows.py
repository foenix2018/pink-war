"""Bake the real Place AEGIS geometry to an opacity mask. Run in Blender:
   blender -b -t 2 -P art/m17/aegis_shadows.py
"""
from pathlib import Path
import math
import struct
import sys
import zlib

from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from kit import Geo
from zones import zone3, zone4, zone5, zone6, zone7, zone8, zone9

RECT = (-94, 19, -46, 71)
SIZE = 384
FLOOR = .103
IGNORE = {'Pavés place AEGIS', 'Pavés du relais', 'Bordure granit', 'Trottoir', 'Filigrane de pluie', 'Flaque',
          'Pochoir pavé AEGIS', 'Lierre des ateliers', 'Feuillage automne', 'Feuillage brun',
          'Feuillage Résistance', 'Asphalte HELIX', 'Enseignes', 'Toile portée Épars', 'Marquage usé'}
DIRECTIONS = tuple(Vector((x, y, z)).normalized() for x, y, z in
                   ((-80,110,-75),(-105,110,-68),(-53,110,-87),(-72,110,-105),(-92,110,-49)))
AMBIENT = tuple(Vector((x,1,z)).normalized() for x,z in
                 ((-.21,.19),(.17,.22),(.26,-.12),(-.21,-.19)))
OCCLUSION_SAMPLES = tuple(Vector((x,.45,z)).normalized() for x,z in
                 ((.76,.46),(-.46,.76),(-.76,-.46),(.46,-.76)))


def smoothstep(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


def png_chunk(kind, data):
    return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data))


def bake(zone=3):
    room=zone in (4,5,6)
    geo = Geo(seed=170+zone)
    ({3:zone3,4:zone4,5:zone5,6:zone6,7:zone7,8:zone8,9:zone9}[zone])(geo)
    vertices, faces = [], []
    for name,(verts,polys,_) in geo.buckets.items():
        if name in IGNORE or room and name in {'Ardoise nef','Ardoise nef sombre','Marquage usé','Jour poussiéreux refuge','Beton du relais','Pavés du fret','Ballast'}:
            continue
        offset = len(vertices)
        vertices.extend(verts)
        faces.extend(tuple(offset+i for i in face) for face in polys)
    bvh = BVHTree.FromPolygons(vertices, faces)
    x0,z0,x1,z1 = {3:RECT,4:(-80,-57,-60,-13),5:(-12.5,-47.5,32.5,-13),6:(-12,-151,30,-93),7:(83,-137,127,-93),8:(83,-47,127,-3),9:(93,43,117,87)}[zone]
    bounce=[]
    if zone in (7,8,9):
        for l in geo.lights:
            if (zone==7 and l['y'] in (3.22,8.88,10.03) and l['power']>1.5) or (zone==8 and l['y'] in (1.04,1.9,2.41,4.39)) or (zone==9 and l['y'] in (2.60,2.78,5.97,9.46,9.99)):
                color=l['color']
                rgb=((color>>16)&255,(color>>8)&255,color&255)
                bounce.append((Vector((l['x'],l['y'],l['z'])),rgb,l['power']))
    scan = bytearray()
    for j in range(SIZE):
        z=z0+(j+.5)*(z1-z0)/SIZE
        scan.append(0)
        for i in range(SIZE):
            x=x0+(i+.5)*(x1-x0)/SIZE
            point=Vector((x,.084 if room else FLOOR,z))
            sun=0 if room else sum(bvh.ray_cast(point,ray,51)[3] is not None for ray in DIRECTIONS)/len(DIRECTIONS)
            cover=sum(bvh.ray_cast(point,ray,3.8 if room else 8)[3] is not None for ray in AMBIENT)/len(AMBIENT)
            near=sum(max(0.,1-(bvh.ray_cast(point,ray,1.30)[3] or 1.30)/1.30)**1.35
                     for ray in OCCLUSION_SAMPLES)/len(OCCLUSION_SAMPLES)
            fade=smoothstep(min(x-x0,x1-x,z-z0,z1-z)/.9)
            # Directional penumbra, canopy cover and short contact all use the same texture.
            value=fade*(.39*cover+.62*near if room else .37*sun+.29*cover+.34*near)
            # Source-tinted bounce reuses the same single floor plane as the shadows.
            # Occluders block it close to the curb; it fades continuously at the edge.
            shadow=min(.76,value)
            ambient=0.;tint=[0.,0.,0.]
            for source,rgb,power in bounce:
                ray=source-point;dist=ray.length
                outer=source.y+3.1 if source.y>7 else 8.2
                if dist>=outer:
                    continue
                q=(1.-dist/outer)
                w=(q*q)*fade*(1.0 if source.y>7 else 1.15)*power
                if w<.004 or bvh.ray_cast(point,ray.normalized(),max(.05,dist-.27))[3] is not None:
                    continue
                ambient+=w
                for c in range(3):tint[c]+=w*rgb[c]
            if ambient:
                lum=min(.245,ambient)
                alpha=shadow*(1-lum)+lum
                color=[round(((shadow*(1-lum)*c)+lum*tint[k]/ambient)/alpha) for k,c in enumerate((12,15,21))]
                scan.extend((*(min(255,round(c/10)*10) for c in color),round(248*alpha/4)*4))
            else:
                scan.extend((12,15,21,round(248*shadow)))
    header=struct.pack('!IIBBBBB',SIZE,SIZE,8,6,0,0,0)
    encoded=(b'\x89PNG\r\n\x1a\n'+png_chunk(b'IHDR',header)+
             png_chunk(b'IDAT',zlib.compress(bytes(scan),9))+png_chunk(b'IEND',b''))
    out=HERE.parents[1]/'dist/assets/m17'/({3:'aegis-shadows.png',4:'abri-shadows.png',5:'relais-shadows.png',6:'fret-shadows.png',7:'carrefour-shadows.png',8:'resistance-shadows.png',9:'helix-shadows.png'}[zone])
    out.write_bytes(encoded)
    print(f'{out.name} : {SIZE}², {len(encoded)} octets')
if __name__=='__main__':
    bake(int(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else 3)
