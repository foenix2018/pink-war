import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {RECEPTION78,makeM01AnnexReceptionV78,seesReception78} from '../dist/m01bis-annex-reception-v78.js';
import {attachAnnexCare} from '../dist/m01bis-annex-care.js';
import {OPENING,canOccupy,stepStation} from '../dist/m01bis-world.js';

test('Dix retouches sur les meubles, sans débord dans l’axe d’accueil ni changement du registre',()=>{
 const detail=makeM01AnnexReceptionV78(T);
 assert.equal(RECEPTION78.features.length,10);
 assert.equal(detail.root.children.length,3);
 for(const m of detail.root.children){
  const pos=m.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i);
   if(x>RECEPTION78.clearX)assert(y<.038);
  }
 }
 assert.deepEqual(OPENING[10].at,[24.85,-54.60]);assert.equal(OPENING[10].button,'Lire le registre de garde');
 assert.equal(stepStation(10,{x:24.85,z:-54.6},true),11);
 for(let z=-54;z>-59;z-=.15)assert(canOccupy(27.5,z,.29,true,true,true));
});
test('Les écrans ne sont mis à jour que quand l’alimentation change',()=>{
 const a=attachAnnexCare(T,new T.Group());
 const n=a.stats().displays;
 assert.equal(n,4);
 for(let i=0;i<600;i++)a.update(false);
 assert.deepEqual(a.stats(),{displayWrites:4,displays:4,powered:false});
 for(let i=0;i<600;i++)a.update(true);
 assert.deepEqual(a.stats(),{displayWrites:8,displays:4,powered:true});
 for(let i=0;i<600;i++)a.update(true);
 assert.deepEqual(a.stats(),{displayWrites:8,displays:4,powered:true});
});
test('Mobilier et décor distant ne demandent ni texture supplémentaire ni lumière',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const detail=makeM01AnnexReceptionV78(T,{source});assert(await detail.ready);
 for(let i=0;i<3;i++)assert.equal(detail.root.children[i].material.map,source.materials[i].map);
 assert(detail.root.children.every(m=>m.isMesh&&m.geometry.index));
 assert(!seesReception78(20,-39)&&seesReception78(26,-54.6)&&!seesReception78(26,-66));
});
