import test from 'node:test';import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createZozPatrol,selectCourtEncounter,FLOOR} from '../dist/zoz-cour.js';
import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {planqueSolides} from '../dist/planque-solides.js';import {footprintContains} from '../dist/world-collision.js';
const l=extendRefugeLayout({stations:[],rooms:[],colliders:[],doors:[],floor:[]});l.colliders.push(...planqueSolides(['cour','terrasse','coursives','services']));
const residents=[{x:-6.55,z:25.89},{x:-4.90,z:27.07},{x:-9.33,z:35}],near={x:3.65,z:33,elevation:FLOOR},t=createRefugeTraversal();
for(const hero of ['ghju','lylu']){
test(hero+': ten minutes of courtyard flight: never leaves court, collides, intersects player or loses floor',()=>{
const r=createZozPatrol(l,residents);for(let n=0;n<12000;n++){r.update(.05,near);const p=r.state;assert.ok(r.fixedFree(p.x,p.z));assert.ok(Math.hypot(p.x-near.x,p.z-near.z)>.86);assert.equal(t.height(p.x,p.z,0,-4),FLOOR);}assert.ok(r.state.rounds>=6);assert.ok(r.state.walked>325);
const home=r.anchors[0];assert.equal(t.height(home.x,home.z,0,-4),FLOOR);assert.equal(l.colliders.filter(b=>!b.noCollision&&!b.trigger&&b.y+b.height>FLOOR+.015&&b.y<FLOOR+2.3&&footprintContains(b,home.x,home.z,.51)).length,0);
});
test(hero+': native hostile receives native companion damage, not player, props, civilians or old/other-floor actors',()=>{
 const g=new ArenaGame(l.colliders,()=>.5,t,hero);Object.assign(g.player,{x:3.65,z:33,elevation:FLOOR});const start={x:6.5,z:35,y:FLOOR+1.65};let victim={id:12345,form:'trooper',hp:50,maxHp:50,tier:1,elevation:FLOOR,aimHeight:1.32,x:5,z:34};
 for(const attr of [{hp:0},{friendly:true},{hostile:false},{team:'neutral'},{dummy:true},{arrivalPending:true},{dead:true},{civilian:true},{elevation:0},{z:14}]){g.enemies=[{...victim,...attr}];assert.equal(selectCourtEncounter(g,start,residents),null);}
 g.enemies=[victim];assert.equal(selectCourtEncounter(g,start,residents).entity,victim);g.damageEnemy(victim,12,{x:5,z:34,y:FLOOR+1.32},'torso',1,{companion:true,x:start.x,z:start.z,elevation:FLOOR,weapon:'zoz-pulse'});assert.equal(victim.hp,38);
 g.player.x=5.75;g.player.z=34.5;assert.equal(selectCourtEncounter(g,start,residents),null);g.player.x=2;assert.equal(selectCourtEncounter(g,start,[{x:5.75,z:34.5}]),null);g.blockedByShot=()=>true;assert.equal(selectCourtEncounter(g,start,residents),null);});
}
