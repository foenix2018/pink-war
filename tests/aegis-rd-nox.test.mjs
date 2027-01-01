import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {createRDNox,createRDResidentState,stepRDResident,RD_NOX_STATION,RD_NOX_WAYPOINTS,RD_NOX_ASSET,installRDNoxStation} from '../dist/aegis-rd-nox.js';
import {rdPoint,rdLocal} from '../dist/aegis-rd-layout.js';
import {noxStatus,NOX_TABLE} from '../dist/nox-repair.js';
import {extendRefugeLayout,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const p=(completed=[],reserve=0,planAcquired=false)=>({nox:{reserve,planAcquired,shown:0},completed});
const layout=()=>extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]});
test('existing campaign condition: no NOX before N6, head only while incomplete, both plan and reserve required',()=>{
 assert.equal(noxStatus(p([],5000,true)).found,false);
 assert.equal(noxStatus(p([6],4999,true)).repaired,false);
 assert.equal(noxStatus(p([6],5000,false)).repaired,false);
 assert.equal(noxStatus(p([6],5000,true)).repaired,true);
 assert.equal(noxStatus(p(Array.from({length:13},(_,i)=>6+i),5000,false)).repaired,true);
});
test('one diagnostic station, no legacy table colliders; route from courtyard reaches new diagnostic terminal and every civilian waypoint is free',()=>{
 const l=layout();installRDNoxStation(l,false);assert.equal(l.stations.some(s=>s.id===NOX_TABLE.station.id),false);
 installRDNoxStation(l,true);installRDNoxStation(l,true);
 assert.equal(l.stations.filter(s=>s.id===NOX_TABLE.station.id).length,1);
 assert.ok(!l.colliders.some(c=>/^AEGIS \/ (table de NOX|réserve nano de NOX)$/.test(c.kind)));
 const n=createHideoutNavigation(l),from=REFUGE_STATIONS.find(s=>s.id==='cour');
 assert.ok(n.inRoom(RD_NOX_STATION,'rd-labo'));assert.ok(n.free(RD_NOX_STATION.x,RD_NOX_STATION.z,RD_NOX_STATION.y));
 assert.ok(n.path(from,RD_NOX_STATION)?.length);
 for(let i=0;i<RD_NOX_WAYPOINTS.length;i++){
  const a=RD_NOX_WAYPOINTS[i],b=RD_NOX_WAYPOINTS[(i+1)%RD_NOX_WAYPOINTS.length];
  assert.ok(n.free(a.x,a.z,a.y));assert.ok(n.clear(a,b),JSON.stringify({a,b}));
 }
});
test('resident waits, turns, uses only bounded civilian corridor, never intersects player or moves through denied navigation',()=>{
 const n=createHideoutNavigation(layout()),state=createRDResidentState(),visited=new Set();
 const player={...state};
 for(let i=0;i<60;i++)stepRDResident(state,.07,{player,clear:()=>false});
 assert.deepEqual([state.x,state.z],[RD_NOX_WAYPOINTS[0].x,RD_NOX_WAYPOINTS[0].z]);
 const blocker=rdPoint(-2.2,25.9);
 for(let i=0;i<300;i++)stepRDResident(state,.07,{player:blocker,clear:(a,b)=>n.clear(a,b)});
 assert.ok(!state.moving);assert.ok(Math.hypot(state.x-blocker.x,state.z-blocker.z)>.85);
 for(let i=0;i<1600;i++){
  stepRDResident(state,.07,{clear:(a,b)=>n.free(b.x,b.z,b.elevation)&&n.clear(a,b)});
  const q=rdLocal(state.x,state.z);assert.ok(q.x>=-2.21&&q.x<=-.94&&q.z>=24.99&&q.z<=40.51,JSON.stringify(q));visited.add(state.index);
 }
 assert.equal(visited.size,RD_NOX_WAYPOINTS.length);
});
test('diagnostic vs resident are mutually exclusive, canonical loading near Z2 only, exactly one animated model',async()=>{
 const scene=new T.Scene(),diag=new T.Group();scene.add(diag);const n=createHideoutNavigation(layout());
 let loads=0,observed=[];
 const load=async()=>{
  loads++;const model=new T.Group();const mesh=new T.Mesh(new T.BoxGeometry(.4,1.05,.4),new T.MeshStandardMaterial());mesh.position.y=.525;model.add(mesh);
  const a=new T.AnimationClip('nox_idle',1,[]),b=new T.AnimationClip('nox_walk',1,[]);
  return{scene:model,animations:[a,b]};
 };
 const r=createRDNox(T,{scene,diagnostic:diag,navigation:n,onAssembled:v=>observed.push(v),loadAsset:load,onVariant:()=>{}});
 r.setStatus(noxStatus(p()));r.update(.05,1,RD_NOX_STATION);assert.equal(diag.visible,false);assert.equal(loads,0);
 r.setStatus(noxStatus(p([6],2000,true)));r.update(.05,2,RD_NOX_STATION);
 assert.equal(diag.visible,true);assert.equal(loads,0);assert.equal(r.root.visible,false);assert.deepEqual(observed,[4]);
 const repaired=noxStatus(p([6],5000,true));r.setStatus(repaired);
 r.update(.05,3,rdPoint(0,0));assert.equal(diag.visible,false);assert.equal(loads,0);
 r.update(.05,4,RD_NOX_STATION);await r.load();r.update(.05,5,RD_NOX_STATION);
 assert.equal(loads,1);assert.equal(diag.visible,false);assert.equal(r.root.visible,true);assert.equal(r.collider.noCollision,false);
 r.update(.05,6,rdPoint(0,0));assert.equal(r.collider.noCollision,true);assert.equal(r.root.visible,false);
 r.update(.05,7,RD_NOX_STATION);assert.equal(loads,1);assert.equal(scene.children.filter(o=>o.name==='AEGIS ZONE B / NOX-1').length,1);
 r.dispose();assert.equal(diag.visible,false);assert.equal(scene.children.some(o=>o.name==='AEGIS ZONE B / NOX-1'),false);
});
test('resident uses genuine campaign model and both native unarmed clip names with no combat or weapon mounting',()=>{
 const b=readFileSync(new URL('../dist/'+RD_NOX_ASSET,import.meta.url));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),clips=j.animations.map(a=>a.name);
 assert.ok(clips.includes('nox_idle'));assert.ok(clips.includes('nox_walk'));
 const s=readFileSync(new URL('../dist/aegis-rd-nox.js',import.meta.url),'utf8');
 assert.doesNotMatch(s,/createNoxSoldier|createGun|setWeapon|fire\(/);
});
test('final Blender wing exports one independently hideable real diagnostic head',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url)));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),nodes=j.nodes.filter(n=>n.name==='RD_NOX_DIAGNOSTIC');
 assert.equal(nodes.length,1);assert.ok(nodes[0].mesh!==undefined);assert.ok(j.meshes[nodes[0].mesh].primitives.length>0);
});
