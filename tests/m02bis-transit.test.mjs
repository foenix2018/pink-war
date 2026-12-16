import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {move} from '../dist/m02bis-world.js';
import {createM02Street,M02_STREET_OBJECTIVES} from '../dist/m02-street.js';
import {TRANSIT_CONSOLE,transitSurface,transitRestore} from '../dist/m02bis-transit.js';
const go=(p,x,z,door=false)=>{move(p,x-p.x,z-p.z,true,true,true,true,true,true,door);return p;};
const close=(p,x,z)=>assert.ok(Math.hypot(p.x-x,p.z-z)<.03,JSON.stringify(p));
test('the street remains walkable below the bridge, with two distinct floors',()=>{
 const p={x:0,z:-10,y:0};
 close(go(p,0,-18),0,-18);assert.equal(p.y,0);
 assert.equal(transitRestore(0,-18,0),0);
 assert.equal(transitRestore(0,-18,12),12);
 assert.equal(transitRestore(0,-18,99),0);
});
test('both stairs meet the playable deck without side entry, drop or lift',()=>{
 const p={x:7.45,z:9.55,y:0};
 close(go(p,7.45,3),7.45,3);assert.ok(p.y>2);
 go(p,11,3);assert.ok(p.x<8.50&&p.y>2,'right railing');
 close(go(p,7.45,3),7.45,3);
 close(go(p,7.45,-18),7.45,-18);assert.equal(p.y,12);
 close(go(p,0,-18),0,-18);assert.equal(p.y,12);
 go(p,0,-24);assert.ok(p.z>-20.0&&p.y===12,'bridge railing');
 close(go(p,0,-18),0,-18);
 close(go(p,-7.45,-18),-7.45,-18);
 close(go(p,-7.45,-46.8),-7.45,-46.8);assert.equal(p.y,0);
 close(go(p,-6.12,-57),-6.12,-57);
 go(p,-6.12,-64);assert.ok(p.z>-61,'shut gate');
 close(go(p,-6.12,-65.4,true),-6.12,-65.4);
 go(p,-6.12,-70,true);assert.ok(p.z>-68.5,'closed vestibule');
});
test('canonical access checks use player elevation, before authorizing the tower',()=>{
 const game={state:'playing',player:{x:0,z:-18,elevation:0},enemies:[],grantCharges(){}};
 let arrived=0;const street=createM02Street(game,{transitConsole:TRANSIT_CONSOLE,onEpilogue:()=>arrived++});
 street.start({stage:2,patrolCleared:true});
 assert.ok(!street.interact());game.player.elevation=12;
 assert.ok(street.interact());assert.equal(street.stage,3);
 Object.assign(game.player,M02_STREET_OBJECTIVES[3],{elevation:0});assert.ok(!street.interact(),'ancien axe inactif');
 Object.assign(game.player,TRANSIT_CONSOLE,{elevation:12});assert.ok(!street.interact());game.player.elevation=0;
 assert.ok(street.interact());assert.equal(arrived,1);
});
test('meshopt Blender asset has walkable treads, a structural bridge and independent door meshes',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/passerelles-et-transit.glb',import.meta.url));
 assert.ok(b.length<700000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[7.45,8.48],[7.45,2.0],[7.45,-3.0],[7.45,-11.9],[0,-18],[-7.45,-23.8],[-7.45,-34.2],[-7.45,-45.1]]){
  const y=transitSurface(x,z);assert.ok(y>0);
  assert.ok(ray([x,y+.42,z],[0,-1,0],.72).some(i=>Math.abs(i.point.y-y)<.216),JSON.stringify({x,z,y}));
 }
 assert.ok(ray([-5,1.10,-60],[0,0,-1],1.3).some(i=>i.object.parent.name.startsWith('TransitVantail02')));
 for(const z of [-42.8,-52.7,-57,-65])assert.ok(ray([-.0+(z===-65?-5:0),.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.06));
});

test('les ancrages d’entrée sont latéraux, et le centre des premières marches reste libre',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/passerelles-et-transit.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const x of [6.16,8.74]){
   assert.ok(ray([x+.10,.12,9.006],[0,-1,0],.10).some(i=>i.object.material.name.includes('acier galvanisé des semelles')));
 }
 for(const x of [6.67,7.45,8.22])
   assert.equal(ray([x,1.28,9.25],[0,0,-1],1.46).length,0);
});

test('les pupitres ont un vitrage distinct et le tablier comme le sas gardent leur passage libre',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/passerelles-et-transit.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const p of [[0,12.84,-18.96],[-7.90,1.29,-60.26]]){
  const hits=ray(p,[0,0,-1],.78);
  const lens=hits.find(x=>x.object.material.name.includes('verre optique'));
  assert.ok(lens?.object.material.transparent&&lens.object.material.opacity<.32,p);
 }
 const deck=ray([1.98,12.38,-17.85],[0,-1,0],.49)[0];
 assert.ok(deck.object.material.name.includes('tôle galvanisée grenaillée'));
 assert.ok(Math.abs(deck.point.y-12)<.003);
 const gate=scene.children.filter(n=>n.name.startsWith('TransitVantail02'));
 assert.ok(gate.length);
 for(const node of gate)node.position.y+=4;
 scene.updateMatrixWorld(true);
 for(const y of [.12,.8,1.62,2.4])
  assert.equal(ray([-6.08,y,-59.24],[0,0,-1],7.28).length,0);
});

test('le grain du tablier partage deux cartes et reste isolé des autres métaux',async()=>{
 const {finishTransitDeck,TRANSIT_DECK_MATERIAL}=await import('../dist/m02bis-deck-finish.js');
 const root=new T.Group();
 const a=new T.MeshStandardMaterial({name:TRANSIT_DECK_MATERIAL});
 const b=a.clone(),other=new T.MeshStandardMaterial({name:'Acier des escaliers'});
 for(const m of [a,b,other])root.add(new T.Mesh(new T.BoxGeometry(1,1,1),m));
 assert.equal(finishTransitDeck(T,root,{low:true}),2);
 assert.equal(a.map,b.map);assert.equal(a.normalMap,b.normalMap);assert.equal(a.map.image.width,96);
 assert.equal(a.roughness,.83);assert.ok(a.metalness>.5);assert.equal(other.map,null);
 assert.notEqual(a.map.image.data[0],a.map.image.data[700]);
});

test('le pupitre mural libère l’axe central et se commande à gauche avant la porte',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/passerelles-et-transit.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const x of [-6.25,-5,-3.75])for(const y of [.08,.32,1.25,1.75,2.4])
  assert.equal(ray([x,y,-55.15],[0,0,-1],5.17).length,0,[x,y]);
 const player={x:TRANSIT_CONSOLE.x,z:TRANSIT_CONSOLE.z,y:0};
 close(go(player,-5,-59.51),-5,-59.51);close(go(player,-5,-58.72),-5,-58.72);
 close(go(player,TRANSIT_CONSOLE.x,TRANSIT_CONSOLE.z),TRANSIT_CONSOLE.x,TRANSIT_CONSOLE.z);
 assert.ok(ray([-7.9,1.3,-60.2],[0,0,-1],.42).some(hit=>hit.object.material.name.includes('verre optique')));
 const shutter=scene.children.filter(n=>n.name.startsWith('TransitVantail02'));
 for(const node of shutter)node.position.y+=4;
 scene.updateMatrixWorld(true);
 for(const y of [.26,1.6])assert.equal(ray([-5,y,-56.7],[0,0,-1],10.3).length,0);
});
