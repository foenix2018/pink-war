"""Export the authored Avenue and Clinic as the first two runtime scene bundles.
blender -b vesper-avenue.blend -P export_opening.py -- OUTPUT_DIRECTORY
The input is built by build_avenue.py --validate-only (not --rail).
"""
import collections, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

out = Path(sys.argv[sys.argv.index('--') + 1])
out.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
clinic = bpy.data.collections['03.02 Annexe médicale']
clinic_nodes = set(clinic.objects)
factory_only='--factory-only' in sys.argv
root = bpy.data.objects.get('Ambulance d’Inès · Tevy CC0 LOD1')
court_only='--court-only' in sys.argv
a3_only='--a3-only' in sys.argv
power_only='--power-only' in sys.argv
inter_only='--inter-only' in sys.argv
freight_only='--freight-only' in sys.argv
assert freight_only or inter_only or power_only or a3_only or court_only or factory_only or '--logistics-only' in sys.argv or (root and root.parent is None), 'Generate the opening blend without --rail'
car_nodes = {root, *root.children_recursive} if root else set()
lights = []
logistics_only='--logistics-only' in sys.argv
relay_only='--relay-only' in sys.argv
terminal_only='--terminal-only' in sys.argv
manifest = {'basis': 'glTF Y-up, metres; Blender (x,y,z) → game (x,z,-y)', 'bundles': {}}
def game_co(v):
    return [round(v[0], 4), round(v[2], 4), round(-v[1], 4)]

def avenue(o):
    x, y = o.matrix_world.translation[:2]
    return (any(c == scene.collection for c in o.users_collection) and
            o not in clinic_nodes and o not in car_nodes and abs(x) <= 31 and -23 <= y <= 123)

def export(name, nodes):
    buckets = collections.defaultdict(list)
    evaluated = bpy.context.evaluated_depsgraph_get()
    colliders = []
    collision_prefixes = (
        'Enveloppe porteuse', 'Mur de part et d’autre', 'Châssis de baie latérale',
        'Mur porteur latéral', 'Mur arrière du dispensaire', 'Montant du sas d’entrée',
        'Vantail vitré coulissant ouvert', 'Allège de cloison médicale', 'Vantail ouvert sur soins',
        'Cloison archives · soubassement', 'Archives · porte coulissante ouverte',
        'Admission · meuble bas', 'Admission · retour latéral', 'Réserve · caisson bas',
        'Archives · tablette', 'Attente · assise rembourrée', 'Pile du viaduc',
        'Brancard · plateau support', 'Bureau de consultation des dossiers',
        'Coffret de réarmement · enveloppe',
        'Atelier · mur de refend', 'Atelier · mur de fond', 'Atelier · montant de sas arrière',
        'Atelier · jambage sur avenue', 'Atelier · montant de porte sectionnelle',
        'Pupitre du manifeste · châssis', 'Banc de levage · longeron jaune',
        'Banc de levage · pied mécanosoudé', 'Groupe hydraulique · bâti',
        'Dépôt · voile latéral', 'Dépôt · jambage sur avenue','Dépôt · rail de porte',
        'Dépôt · mur arrière du quai', 'Poteau de dépôt · patin', 'Rack · poteau',
        'Rack · traverse de charge', 'Caisse · panneau assemblé',
        'Transpalette · bloc de pompe', 'Cellules · chariot de transfert',
        'Poste expéditions · bureau abrité',
        'Module · tôle latérale','Module · cloison arrière','Module · joue de façade','Cour · soubassement','Clôture soudée','Guérite · paroi latérale','Guérite · fond','Guérite · soubassement',
        'Relais · poteau','Relais · pilier','Barrage · butée','Barrage · socle',
        'Poste · mur','Transformateur · cuve','Usine · mur','Usine · poteau','Usine · voile extérieur','Usine · façade basse',
        'Halle · allège béton','Cabine · paroi latérale','Cabine · mur arrière',
        'Cabine · soubassement','Portique · socle','Treuil · massif','Treuil · bâti','Abords · cabinet sur socle','Abords · chariot sur cadre','Abords · casier de stockage','Abords · borne de protection')
    dynamic_prefixes = ('Coffret de réarmement · levier','Kit médical · valise rose',
                         'Kit médical · poignée','Kit médical · loquet','Vérin ·','Cellule ·')
    triangles = 0
    for o in sorted(nodes, key=lambda a:a.name):
        if o.type == 'LIGHT':
            target = o.matrix_world.translation + o.matrix_world.to_quaternion() @ Vector((0,0,-1))
            lights.append({'id':o.name, 'position':game_co(o.matrix_world.translation),
                           'aim':game_co(target), 'color':list(o.data.color), 'watts':o.data.energy,
                           'circuit':'annexe' if 'luminaire circuit' in o.name else None})
            continue
        if o.type not in ('MESH', 'FONT', 'CURVE'):
            continue
        eo = o.evaluated_get(evaluated)
        matrix = eo.matrix_world.copy()
        mesh = bpy.data.meshes.new_from_object(eo, preserve_all_data_layers=True, depsgraph=evaluated)
        mesh.transform(matrix)
        mesh.calc_loop_triangles()
        if not mesh.polygons:
            bpy.data.meshes.remove(mesh)
            continue
        triangles += len(mesh.loop_triangles)
        xyz = [matrix @ Vector(v) for v in eo.bound_box]
        lo = [min(v[i] for v in xyz) for i in range(3)]
        hi = [max(v[i] for v in xyz) for i in range(3)]
        if o.name.startswith(collision_prefixes):
            colliders.append({'kind':o.name,'x':(lo[0]+hi[0])/2,'z':-(lo[1]+hi[1])/2,
                              'hx':(hi[0]-lo[0])/2,'hz':(hi[1]-lo[1])/2,
                              'y':max(0,lo[2]),'height':hi[2]-max(0,lo[2]),'blocksInteraction':True})
        # World-space UVs carry the game’s tiling maps without adding per-instance texture payload.
        if not mesh.uv_layers:
            uv = mesh.uv_layers.new(name='SurfaceUV')
            for p in mesh.polygons:
                axis=max(range(3),key=lambda j: abs(p.normal[j]))
                a,b=[j for j in range(3) if j!=axis]
                for i in p.loop_indices:
                    co=mesh.vertices[mesh.loops[i].vertex_index].co
                    uv.data[i].uv=(co[a]/2.8,co[b]/2.8)
        group=o.parent.name if o.parent else ''
        node_id=('PW_Door_'+group[:4]+'_'+o.name) if 'Porte coulissante' in group else (
            'PW_Bras_'+group.split()[-1]+'_'+o.name if group.startswith('Barrage · pivot') else None)
        if o.name.startswith(('PW_CellStatus_','PW_BoothGlass','PW_RelayGlass')):
            node_id=o.name
        if not node_id and o.parent:
            for prefix,kind in [('Train sanitaire 7','Train'),('Arrimage · rampe sur','Rampe'),
                ('Remorque du barrage','Remorque'),('Bretelle nord · tronçon basculant','Bretelle')]:
                if group.startswith(prefix):
                    node_id='PW_'+kind+'_'+'_'.join(m.name if m else 'none' for m in mesh.materials)
                    break
        if name == 'gare':
            if o.name=='Gare · dalle de fret au niveau de la voie basse':node_id='PW_GareDalleFret'
            if o.name=='Gare · voie routière de raccordement':node_id='PW_GareVoieAcces'
            if o.name.startswith('PW_RailCabGlass'):node_id=o.name
        if name == 'echangeur':
            if o.name=='Horizon · sol continu sous les volumes':node_id='PW_InterTerrainHorizon'
            if o.name=='PW_WinchCable':node_id=o.name
            if o.name=='Échangeur · sol porteur du vallon':node_id='PW_InterTerrainVallon'
        if name == 'usine':
            if o.name.startswith('PW_FactoryArm_'):
                node_id = o.name
            elif group.startswith('Convoyeur · navette animée'):
                node_id = 'PW_FactoryShuttle_'+'_'.join(m.name for m in mesh.materials)
            elif o.name.startswith('Soudure · étincelle visible'):
                node_id = 'PW_FactorySpark_'+'_'.join(m.name for m in mesh.materials)
            elif o.name.startswith('Pupitre arrêt chaîne · témoin'):
                node_id = 'PW_FactoryStopLens'
        key = node_id or (o.name if o.name.startswith(dynamic_prefixes) else (
            math.floor(matrix.translation.x/18), math.floor(matrix.translation.y/18),
            *(m.name if m else '' for m in mesh.materials)))
        buckets[key].append((o.name,mesh))
    print(f'{name}: {sum(map(len,buckets.values()))} sources, {len(buckets)} batches, {triangles} triangles',flush=True)
    batched=[]
    for key, group in buckets.items():
        name0, first=group[0]
        if len(group)==1:
            result=first
        else:
            verts=[];faces=[];uvs=[];styles=[]
            for _,m in group:
                offset=len(verts)
                verts.extend(v.co[:] for v in m.vertices)
                faces.extend(tuple(offset+i for i in p.vertices) for p in m.polygons)
                styles.extend((p.use_smooth,p.material_index) for p in m.polygons)
                if m.uv_layers:uvs.extend(loop.uv[:] for loop in m.uv_layers.active.data)
                else:uvs.extend([(0,0)]*len(m.loops))
            result=bpy.data.meshes.new('Tuilage '+name)
            result.from_pydata(verts,[],faces)
            for m in first.materials:
                if m is not None:result.materials.append(m)
            uv=result.uv_layers.new(name='SurfaceUV')
            flat=[v for coords in uvs for v in coords]
            uv.data.foreach_set('uv',flat)
            for p,(smooth,material) in zip(result.polygons,styles):
                p.use_smooth=smooth
                p.material_index=material
            for _,m in group:bpy.data.meshes.remove(m)
        obj=bpy.data.objects.new(key if isinstance(key,str) else 'Tuilage '+name,result)
        scene.collection.objects.link(obj)
        batched.append(obj)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    for o in batched:o.select_set(True)
    path=out/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path), use_selection=True, export_animations=False,
                             export_cameras=False, export_lights=False)
    assert path.is_file() and triangles>0 and (colliders or relay_only or terminal_only or inter_only or freight_only)
    manifest['bundles'][name]={'meshes':len(batched),'triangles':triangles,'bytes':path.stat().st_size,
                               'colliders':colliders}

# Freeze original selection before creating any runtime meshes.
street = [o for o in scene.objects if avenue(o)]
if inter_only:
    export('echangeur',set(bpy.data.collections['03.09 Échangeur effondré'].objects))
    manifest['lights']=lights
    (out/'echangeur.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    sys.exit(0)

if terminal_only or freight_only:
    gare=bpy.data.collections['03.10 Gare de fret et train sanitaire']
    # Le quai longitudinal est haut de 96 cm : liaison douce pour parvenir au registre à pied.
    points=[(x,y,z+d) for d in (-.11,0) for x,y,z in
        [(-1.32,165.40,.016),(2.18,165.40,.016),(2.18,169.55,.962),(-1.32,169.55,.962)]]
    rampmesh=bpy.data.meshes.new('Accès de quai central chanfreiné')
    rampmesh.from_pydata(points,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    slab=next(o for o in gare.objects if o.name.startswith('Quai · dalle sur soutènement'))
    rampmesh.materials.append(slab.data.materials[0])
    access=bpy.data.objects.new('Accès voyageurs · plan incliné du quai central',rampmesh);gare.objects.link(access)
    bpy.context.view_layer.update()
    if not freight_only:export('echangeur',set(bpy.data.collections['03.09 Échangeur effondré'].objects))
    export('gare',set(gare.objects))
    manifest['lights']=lights
    manifest['landmarks']={key:game_co(scene[anchor]) for key,anchor in {
        'treuil':'echangeur_treuil_ancre','regulation':'gare_registre_ancre','shadow':'echangeur_shadow_repere'}.items()}
    (out/'terminus.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print({name:{k:v for k,v in item.items() if k!='colliders'} for name,item in manifest['bundles'].items()})
    sys.exit(0)

if factory_only:
    export('usine',set(bpy.data.collections['03.08 Usine de reconditionnement'].objects))
    (out/'usine.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    sys.exit(0)

if court_only:
    export('cour',set(bpy.data.collections['03.05 Cour de rétention'].objects))
    manifest['lights']=lights
    (out/'cour.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    sys.exit(0)

if power_only:
    export('poste',set(bpy.data.collections['03.07 Poste électrique'].objects))
    manifest['lights']=lights
    (out/'poste.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    sys.exit(0)

if a3_only:
    export('relais',set(bpy.data.collections['03.06 Relais A3 et barrage'].objects))
    manifest['lights']=lights
    (out/'a3.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    sys.exit(0)

if relay_only:
    for name,collection in [('cour','03.05 Cour de rétention'),('relais','03.06 Relais A3 et barrage'),
                            ('poste','03.07 Poste électrique'),('usine','03.08 Usine de reconditionnement')]:
        export(name,set(bpy.data.collections[collection].objects))
    manifest['lights']=lights
    manifest['landmarks']={key:game_co(scene[anchor]) for key,anchor in {
        'relais':'A3_manifeste_ancre','balise':'A3_brouillage_ancre','barriere':'barrage_verin_ancre',
        'transfo':'poste_ressource_ancre','chaine':'usine_arret_ancre'}.items()}
    (out/'relais.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print({name:{k:v for k,v in item.items() if k!='colliders'} for name,item in manifest['bundles'].items()})
    sys.exit(0)

if logistics_only:
    export('atelier',set(bpy.data.collections['03.03 Atelier technique'].objects))
    export('depot',set(bpy.data.collections['03.04 Dépôt logistique'].objects))
    manifest['lights']=lights
    manifest['landmarks']={key:game_co(scene[anchor]) for key,anchor in {
        'manifeste':'atelier_manifest_anchor','verin':'atelier_verin_anchor',
        'cellules':'depot_cellules_anchor'}.items()}
    (out/'logistique.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print({name:{k:v for k,v in item.items() if k!='colliders'} for name,item in manifest['bundles'].items()})
    sys.exit(0)

export('avenue',street)
export('annexe',clinic_nodes)
# Preserve the separate doors/rig. Export at the model origin; the mission owns the game-world pose.
original_location=root.location.copy()
root.location=(0,0,0)
# The procedural paint blend cannot be represented directly in glTF.
# Keep the authored CAM tint as a metallic base until the atlas pass is baked.
paint=bpy.data.materials['Carrosserie CAM délavée · atlas Tevy']
p=next(n for n in paint.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
for i in ('Base Color','Normal','Roughness'):
    socket=p.inputs[i]
    for link in list(socket.links):
        paint.node_tree.links.remove(link)
p.inputs['Base Color'].default_value=(.17,.205,.087,1)
p.inputs['Roughness'].default_value=.57
p.inputs['Metallic'].default_value=.48
bpy.ops.object.select_all(action='DESELECT')
for ob in car_nodes:ob.select_set(True)
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(out/'ambulance.glb'), use_selection=True,
                         export_animations=False, export_lights=False)
root.location=original_location
bpy.context.view_layer.update()
manifest['lights']=lights
manifest['landmarks']={
    'start':[-4.3,0,-1.2], 'ambulance':game_co(root.matrix_world.translation),
    'ines':[-4,0,-19.4], 'clinicDoor':[-11.01,.13,-19.4],
    'power':[-11.76,1.45,-15.67], 'dossier':[-15.19,.91,-15.03], 'kit':[-18.54,1.18,-14.01]}
(out/'ouverture.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print({name:{k:v for k,v in item.items() if k!='colliders'} for name,item in manifest['bundles'].items()})
