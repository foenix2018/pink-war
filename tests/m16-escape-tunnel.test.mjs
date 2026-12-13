import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {ESCAPE_LIMITS,ESCAPE_VIEWS,escapeTunnelColliders,roofY} from '../dist/m16-escape-tunnel-plan.js';
const cols=L.buildCollisions({gateOpen:true}),traversal=L.createTraversal();
function start(x,z){
 const g=new ArenaGame(cols,()=>.4,traversal);
 g.nextWave=-1;g.mode='campaign';
 Object.assign(g.player,{x,z,elevation:traversal.height(x,z,0,12.25),grounded:true,verticalSpeed:0});
 return g;
}
function stepTo(g,x,z,limit=1150){
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-12)<.19)return;
  const yaw=Math.atan2(-dx,-dz);
  g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 assert.fail(JSON.stringify({wanted:[x,z,12],actual:[g.player.x,g.player.z,g.player.elevation]}));
}
test('jonction couverte, hauteur réelle et sol sans marche à chaque transition',()=>{
 assert.equal(ESCAPE_VIEWS.length,4);
 assert.ok(roofY(105)>17.7);
 for(const p of escapeTunnelColliders())assert.deepEqual(cols.find(q=>q.id===p.id),p);
 assert.equal(ESCAPE_LIMITS.branchEnd-ESCAPE_LIMITS.branchStart>7,true);
 assert.equal(L.HOLDS.relay,25);
 const g=start(105,-47);
 for(const z of [-38.4,-30,-24,-9,.5,20,30,42,49])stepTo(g,105,z);
 for(const z of [42,30,20,.5,-9,-24,-30,-38.4,-45])stepTo(g,105,z);
});
test('la dérivation extérieure vers la crête reste franchissable dans les deux sens',()=>{
 const g=start(105,-30);
 for(const [x,z] of [[112.15,-27.91],[123,-24.7317],[133,-21.8049],[143,-18.878]])stepTo(g,x,z);
 for(const [x,z] of [[133,-21.8049],[123,-24.7317],[112.15,-27.91],[105,-30]])stepTo(g,x,z);
});
test('grilles métalliques uniquement sur la rigole et commande AEGIS réelle inchangée',()=>{
 assert.equal(L.walkSurfaces(105,-38.8)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(105,-27.25)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(105,27.5)[0].surface,'concrete');
 assert.equal(L.walkSurfaces(108.70,27.5)[0].surface,'metal');
 assert.equal(L.walkSurfaces(105,40.5)[0].surface,'concrete');
 const relay=L.INTERACTIONS.find(s=>s.id==='relay');
 assert.deepEqual([relay.x,relay.z,relay.y],[105,30,12]);
 const spot=L.objectiveStations().find(s=>s.id==='relay');
 if(!spot.automatic){
  const g=start(105,29.3);stepTo(g,spot.face.x,spot.face.z,330);
 }
});
