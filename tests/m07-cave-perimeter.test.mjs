import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {CHAMBER,groundHeight} from '../dist/foret.js';
import {m07CavePerimeter,makeM07CavePropsPassive} from '../dist/m07-cave-perimeter.js';
import {INTERACTIONS,OBJECTIVE_STATIONS,buildCollisions} from '../dist/m07-layout.js';

test('equipment faces the centre from separate perimeter positions',()=>{
 const room=Object.values(m07CavePerimeter(CHAMBER));
 for(const a of room){
  assert.ok(Math.hypot(a.dx,a.dz)>4.55);
  assert.ok(a.fx*a.dx+a.fz*a.dz < -4);
  assert.equal(groundHeight(a.x,a.z),groundHeight(CHAMBER.x,CHAMBER.z));
  assert.ok(Math.hypot(a.approachX-CHAMBER.x,a.approachZ-CHAMBER.z)<4.4);
 }
 for(let a=0;a<3;a++)for(let b=a+1;b<3;b++)
  assert.ok(Math.hypot(room[a].x-room[b].x,room[a].z-room[b].z)>4.5);
});
test('turbine, reader and rack are co-located with the proper collision bodies',()=>{
 const room=m07CavePerimeter(CHAMBER),{turbine,journal}=room;
 const trigger=INTERACTIONS.find(i=>i.id==='turbine'), doc=INTERACTIONS.find(i=>i.id==='doc-relais');
 assert.deepEqual([trigger.x,trigger.z],[turbine.approachX,turbine.approachZ]);
 assert.deepEqual([doc.x,doc.z,doc.yaw],[journal.x,journal.z,journal.yaw]);
 const switchMount=OBJECTIVE_STATIONS.find(i=>i.id==='turbine');
 assert.ok(Math.abs(switchMount.x-(turbine.x-.28))<1e-8);
 for(const a of Object.values(room))
  assert.ok(buildCollisions().some(q=>q.kind==='carter technique'&&q.x===a.x&&q.z===a.z&&q.yaw===a.yaw));
});
test('screens and lamps can reflect a torch but cannot emit in the dark',()=>{
 const base=new T.MeshBasicMaterial({color:0xffddaa,map:new T.Texture()});
 const emitting=new T.MeshStandardMaterial({emissive:0x99ffcc,emissiveIntensity:2});
 const o=new T.Group();
 o.add(new T.Mesh(new T.BoxGeometry(),base),new T.Mesh(new T.BoxGeometry(),emitting));
 makeM07CavePropsPassive(T,o);
 assert.ok(o.children.every(m=>m.material.isMeshStandardMaterial&&m.material.emissiveIntensity===0||m.material.isMeshStandardMaterial&&m.material.emissive.getHex()===0));
 assert.equal(o.children[0].material.map,base.map);
 assert.equal(emitting.emissiveIntensity,2);
});

test('the blackout is confined to the cave with the manual lamp off',async()=>{
 const {readFile}=await import('node:fs/promises');
 const code=await readFile(new URL('../dist/niveau7.js',import.meta.url),'utf8');
 const gate=code.match(/function sceneForPlayer\(\)\{([^}]+)\}/)[1];
 const outside={},black={};
 const render=Function('game','lampMode','L','caveBlackout','scene','veilleDock',gate);
 for(const room of ['lisiere','grotte','centre']){
  const L={areaAt:()=>room};
  for(const mode of ['off','on'])
   assert.equal(render({player:{x:1,z:2}},mode,L,black,outside,()=>null),room==='grotte'&&mode==='off'?black:outside);
 }
 const L={areaAt:()=> 'grotte'},game={player:{x:1,z:2}};
 assert.equal(render(game,'off',L,black,outside,()=>({inside:()=>true,snapshot:()=>({power:1})})),outside);
 assert.equal(render(game,'off',L,black,outside,()=>({inside:()=>true,snapshot:()=>({power:0})})),black);
});
