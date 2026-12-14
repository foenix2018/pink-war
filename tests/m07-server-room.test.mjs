import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CENTRE} from '../dist/foret.js';
import {SERVER_BAY,serverRoomColliders,isServerApron,serverRoomShade} from '../dist/m07-server-room.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {segmentBox} from '../dist/world-collision.js';

test('the existing server wing can be entered and left through the original 2.85m bay',()=>{
 const obs=buildCollisions(),walk=createTraversal(),Y=CENTRE.y;
 const way=[[67.4,-22.56],[SERVER_BAY.entry,-22.56],[75,-31.85],[74.93,-36.40]];
 for(const points of [way,[...way].reverse()]){
  const p={x:points[0][0],z:points[0][1],elevation:Y,grounded:true};
  for(let i=1;i<points.length;i++){
   const [ax,az]=points[i-1],[bx,bz]=points[i];
   for(let j=1;j<=48;j++){
    const x=ax+(bx-ax)*j/48,z=az+(bz-az)*j/48;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.06,`blocked at ${x},${z}`);
    assert.ok(Math.abs(walk.height(x,z)-Y)<.04);
   }
  }
 }
 assert.equal(INTERACTIONS.filter(d=>d.id==='doc-journal').length,1);
 assert.equal(INTERACTIONS.filter(d=>d.id==='doc-dossier').length,1);
});
test('wall, open leaves, equipment and overhead lintel align with the physical room',()=>{
 const Y=CENTRE.y,co=serverRoomColliders(Y);
 const ray=(ax,az,bx,bz,h)=>co.filter(b=>segmentBox({x:ax,z:az,y:Y+h},{x:bx,z:bz,y:Y+h},b)!==null).map(b=>b.id);
 assert.deepEqual(ray(75,-22,75,-27,1.58),[]);
 assert.deepEqual(ray(72,-22,72,-27,1.58),['m07-serveurs-jambage-g']);
 assert.deepEqual(ray(75,-22,75,-25.1,3.54),['m07-serveurs-linteau']);
 assert.deepEqual(ray(74,-31.05,71,-31.05,1.6),['m07-baie-1']);
 assert.deepEqual(ray(83,-29,81.1,-29,1.6),['m07-serveurs-est']);
 assert.ok(!ray(75,-22,75,-37,1.2).length);
});
test('one metre-scale Blender model supplies all six bays without duplicated geometry',()=>{
 const b=readFileSync(new URL('../dist/assets/m07-serveurs/baie-veille.glb',import.meta.url));
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.match(j.asset.generator,/Blender/);
 assert.equal(j.materials.length,6);assert.ok(b.length<280000);
 assert.ok(j.materials.some(m=>m.name.includes('aluminium brossé')));
});
test('the recess has a gradual indoor light transition and only the paved apron loses grass',()=>{
 assert.equal(serverRoomShade(75,-24),0);
 assert.ok(serverRoomShade(75,-25.5)>0&&serverRoomShade(75,-25.5)<.5);
 assert.equal(serverRoomShade(75,-32),1);
 assert.equal(serverRoomShade(67,-32),0);
 assert.equal(isServerApron(75,-23.28),true);
 assert.equal(isServerApron(75,-20.3),false);
});
