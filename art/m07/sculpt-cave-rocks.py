"""Blender 4.3: generate three stratified cave rock sections for deformed placement."""
import bpy, json, math, random
from pathlib import Path

def formation(seed, count):
    rng = random.Random(seed)
    vertices, faces = [], []
    angles = [(i + rng.uniform(-.24,.24))*math.tau/count for i in range(count)]
    rim = [rng.uniform(.83,1.14) for _ in angles]
    # The first ring embeds in the substrate. Skewed strata form shoulders, then
    # a chipped low dome. Axis +Z points into the open space of the cave.
    for j,(radius,height) in enumerate([(1,-.38),(.91,.18),(.77,.43),(.63,.59),(.46,.79),(.28,.99)]):
        for i,a in enumerate(angles):
            x = math.copysign(abs(math.cos(a))**.81, math.cos(a))
            y = math.copysign(abs(math.sin(a))**.88, math.sin(a))
            r = radius*rim[i]*rng.uniform(.90,1.09)
            vertices.append((x*r+j*.029*math.sin(seed), y*r-j*.034,
                             height+(x*.10-y*.14)*(j/5)+rng.uniform(-.052,.052)))
            if j:
                k=j*count+i
                l=j*count+(i+1)%count
                faces.append((k-count,l-count,l,k))
    tip=len(vertices)
    vertices.append((.19*math.sin(seed),-.18,1.05))
    faces.extend((5*count+i,5*count+(i+1)%count,tip) for i in range(count))
    mesh=bpy.data.meshes.new(f'Roche feuilletée {seed}')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    mesh.calc_loop_triangles()
    return [list(round(c,5) for c in v.co) for v in mesh.vertices], [list(tri.vertices) for tri in mesh.loop_triangles]

out=Path(__file__).resolve().parents[2]/'dist'/'m07-cave-rock-data.js'
out.write_text('// Meshes exported from Blender by art/m07/sculpt-cave-rocks.py.\nexport const CAVE_ROCK_DATA='+json.dumps([formation(17,9),formation(31,11),formation(83,8)],separators=(',',':'))+';\n')
