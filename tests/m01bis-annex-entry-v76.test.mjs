import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {makeM01AnnexEntryV76,removeAnnexRadioV77,ENTRY76} from '../dist/m01bis-annex-entry-v76.js';
import {canOccupy,OPENING,stepStation} from '../dist/m01bis-world.js';

const inOriginalBox=p=>p.x>=27.18&&p.x<=28.12&&p.y>=.70&&p.y<=2.63&&p.z>=-48.81&&p.z<=-48.36;
test('Le poste original est supprimé des quatre maillages sans toucher aux vantaux',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/quartier-secours.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const leaves=()=>{const out=[];scene.traverse(o=>{if(/^Quartier04_Porte_[GD]/.test(o.name))out.push(o);});return out;};
 const metrics=()=>{let tris=0;scene.traverse(o=>{if(o.isMesh)tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return tris;};
 const oldLeaves=leaves(),original=metrics(),result=removeAnnexRadioV77(T,scene);
 assert.equal(result.removed,true);
 assert.equal(result.vertices,810);
 assert.equal(original-metrics(),result.triangles);
 assert.deepEqual(leaves(),oldLeaves);assert.equal(oldLeaves.length,4);
 const p=new T.Vector3(),names=['mesh_0','mesh_2','mesh_3','mesh_18'];
 scene.traverse(o=>{
  if(!o.isMesh||!names.includes(o.name))return;
  const g=o.geometry,a=g.attributes.position,I=g.index,limit=I?.count??a.count;
  for(let i=0;i<limit;i++)assert(!inOriginalBox(p.fromBufferAttribute(a,I?I.getX(i):i).applyMatrix4(o.matrixWorld)));
 });
 console.log('Triangles radio retirés :',result.triangles);
});
test('Ouverture directe à portée du sas, sans dialogue, sans changement de parcours',()=>{
 assert.equal(OPENING[8].id,'portes-annexe');assert.equal(OPENING[8].button,'Ouvrir les portes');assert.equal(OPENING[8].dialogue,undefined);
 assert.equal(stepStation(8,{x:27.93,z:-48.52},true),9);
 assert.equal(stepStation(8,{x:22,z:-45.5},true),8);
 assert.equal(stepStation(9,{x:27.93,z:-53.5}),10);
 assert(canOccupy(27.93,-48.55,.29,true,true,true));
 assert(!canOccupy(27.93,-49.8,.29,true,true,false));
});
test('Finitions affleurantes et tête dégagée dans le vestibule de l’annexe',()=>{
 const entry=makeM01AnnexEntryV76(T,{low:true});
 entry.root.updateMatrixWorld(true);
 for(const m of entry.root.children){
  const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i);
   if(x>ENTRY76.clearX[0]&&x<ENTRY76.clearX[1])assert(y<=.057||y>2.87);
  }
 }
 assert(entry.root.children.length>0);
});
