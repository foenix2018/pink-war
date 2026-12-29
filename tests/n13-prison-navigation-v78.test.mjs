import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createM13DoorController} from '../dist/m13-motor-doors.js';
import {createPrisonTraversal,prisonColliders,GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,CAPTIVE,ISOLATION,EXIT} from '../dist/prison-state.js?v=v73-nav-v78';
const measure=(name,old,fast,cols)=>{
 let a=performance.now();old.replaceObstacles(cols);const before=performance.now()-a;
 a=performance.now();fast.replaceObstacles(cols);const after=performance.now()-a;
 assert.deepEqual(fast.navigation.solid,old.navigation.solid,name);
 console.log(name,JSON.stringify({before,after,cells:fast.navigation.solid.length,colliders:cols.length}));
};
test('real N13 navigation keeps every cell identical with motor doors moving and open',()=>{
 const t=L.createTraversal(),legacy={...t.navigation},doors=createM13DoorController(L.ROOMS,L.Y),base=L.buildCollisions();
 t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const slow=new ArenaGame([],()=>.5,{...t,navigation:legacy}),fast=new ArenaGame([],()=>.5,t);
 assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
 measure('N13 doors closed',slow,fast,[...base,...doors.colliders]);
 const site=doors.sites[0],player={x:site.x,z:site.z,elevation:site.y,hp:100};
 for(let i=0;i<5;i++)doors.update(.1,[player]);
 assert.ok(site.open>.99);
 measure('N13 doors open',slow,fast,[...base,...doors.colliders]);
 // Physical moving leaf positions are preserved, not hidden or replaced.
 assert.deepEqual(fast.obstacles.filter(c=>c.passageDoor),slow.obstacles.filter(c=>c.passageDoor));
 assert.match(readFileSync(new URL('../dist/niveau13.js',import.meta.url),'utf8'),/traversal\.navigation\.rasterizeSolid=makeHeightfieldNavigationRaster/);
});
test('V73 actual prison navigation stays exact through hatch, cell rescue, isolation and exit door states',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../dist/assets/prison/prison-collisions.json',import.meta.url),'utf8'));
 const t=createPrisonTraversal(manifest),legacy={...t.navigation};delete legacy.rasterizeSolid;
 const slow=new ArenaGame([],()=>.5,{...t,navigation:legacy},'lylu'),fast=new ArenaGame([],()=>.5,t,'lylu');
 const ids=[GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,CAPTIVE,...ISOLATION];
 for(const [name,opened] of [['Prison hatch closed',[]],['Prison rescue',ids],['Prison isolation closed',[GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,CAPTIVE,...EXIT]]]){
  measure(name,slow,fast,prisonColliders(manifest,opened));
  assert.equal(fast.navigation.solid.length,121*121);
 }
 const entry=readFileSync(new URL('../dist/interlude-prix-du-choix.html',import.meta.url),'utf8');
 assert.match(entry,/prison-play\.js\?v=1-nav-v78/);
});
