import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {applyM03AuditSurfaces,auditSurfaceFiles,finishM03AuditWorkshopDeck} from '../dist/m03-audit-surfaces.js';

test('ten named near-field surfaces get textures; the large depot slab alone gets unique UVs',()=>{
 const roots={avenue:new T.Group(),annexe:new T.Group(),atelier:new T.Group(),depot:new T.Group()};
 const names={
  avenue:['Plaque béton fumé','Façade pierre sombre','Enduit minéral froid','Trottoir béton gris'],
  annexe:['Annexe / plâtre minéral blanc','Annexe / plinthe protections murales'],
  atelier:['Atelier / béton mural hydrofugé','Atelier / tôle galvanisée sombre'],
  depot:['Dépôt / voile béton strié','Dépôt / béton taloché gris']
 };
 const make=(name,w=1,h=1,d=1)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({name}));
 for(const [key,ns] of Object.entries(names))for(const name of ns){
  const o=name==='Dépôt / béton taloché gris'?make(name,28.96,.14,12):make(name);
  roots[key].add(o);
 }
 const protectiveGlazing=new T.Mesh(new T.PlaneGeometry(),new T.MeshPhysicalMaterial({name:'Annexe / verre feuilleté'}));
 roots.annexe.add(protectiveGlazing);
 const small=make('Dépôt / béton taloché gris',.55,.14,1);
 roots.depot.add(small);
 const textures=Object.fromEntries(Object.keys(auditSurfaceFiles).map(k=>[k,new T.Texture()]));
 const r=applyM03AuditSurfaces(roots,textures);
 assert.equal(r.families.length,10);
 assert.equal(r.floorMeshes,1);
 assert.equal(roots.depot.children[1].geometry.hasAttribute('uv1'),true);
 assert.equal(roots.depot.children[1].material.map,textures['audit-depot-dalle']);
 assert.equal(small.material.map,null);
 assert.equal(protectiveGlazing.material.map,null);
 const texturesBytes=Object.values(auditSurfaceFiles).reduce((n,f)=>n+readFileSync(new URL('../dist/assets/m03-reconstruction/'+f,import.meta.url)).length,0);
 assert.ok(texturesBytes<330_000,texturesBytes);
});
test('anti-glare treatment only affects the already-jointed workshop metal plates',()=>{
 const root=new T.Group();
 const a=new T.MeshStandardMaterial({name:'JANUS / inox gris microbrossé',envMapIntensity:.85,roughness:.65});
 const b=new T.MeshStandardMaterial({name:'custom drain'});
 root.add(new T.Mesh(new T.PlaneGeometry(),a),new T.Mesh(new T.PlaneGeometry(),b));
 const m=new T.Texture();
 finishM03AuditWorkshopDeck(root,m);
 assert.equal(a.map,m);assert.equal(a.roughness,.85);assert.ok(a.envMapIntensity<.6);
 assert.equal(b.map,null);
});
