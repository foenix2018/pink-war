import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {ASSAUT_LEVEL,ASSAUT_STAIRS,ASSAUT_DECK,ASSAUT_VIEWS,assautColliders} from '../dist/m16-assaut-plan.js';
const native=L.buildCollisions({gateOpen:true});
const traversal=L.createTraversal();
function move(g,x,z,y,limit=900){
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-y)<.15)return;
  const yaw=Math.atan2(-dx,-dz);
  g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 assert.fail(JSON.stringify({wanted:[x,y,z],real:[g.player.x,g.player.elevation,g.player.z]}));
}
const make=()=>{const g=new ArenaGame(native,()=>.4,traversal);g.nextWave=-1;g.mode='campaign';return g;};
const place=(g,x,z,y=12)=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
test('les solides de la cour laissent libres les départs des deux séquences',()=>{
 assert.equal(ASSAUT_VIEWS.length,3); assert.equal(ASSAUT_STAIRS.length,18);
 for(const c of assautColliders())assert.deepEqual(native.find(v=>v.id===c.id),c);
 for(const id of ['arena','wave-b']){
  assert.equal(L.HOLDS[id],55);
  const target=L.INTERACTIONS.find(v=>v.id===id);
  for(const c of assautColliders())assert.ok(Math.abs(target.x-c.x)>c.hx+3.1||Math.abs(target.z-c.z)>c.hz+3.1,c.id);
  for(const u of L.ENCOUNTERS[id]??[])for(const c of assautColliders()){
   if(c.y<=u.y+.30)assert.ok(Math.abs(u.x-c.x)>c.hx+.56||Math.abs(u.z-c.z)>c.hz+.56,c.id);
  }
 }
 for(const v of ASSAUT_STAIRS)assert.equal(L.groundSample(v.x,v.z),12);
 assert.ok(!native.some(o=>o.id?.startsWith('m16-portal-arena-solid-')));
});
test('la passerelle et les dix-huit marches se parcourent à pied dans les deux sens',()=>{
 const A=ASSAUT_LEVEL,g=make();
 place(g,A.x,A.foot+.58);
 move(g,A.x,ASSAUT_DECK.z,A.y);
 move(g,ASSAUT_DECK.x+2.6,ASSAUT_DECK.z,A.y,360);
 move(g,A.x,ASSAUT_DECK.z,A.y,360);
 move(g,A.x,A.foot+.60,12);
});
test('le trajet du sas à la sortie de la cour reste au sol',()=>{
 const g=make();place(g,83,-64.7);
 for(const [x,z] of [[105,-65],[105,-55],[105,-44],[105,-33]])move(g,x,z,12,1200);
});

test('la masse du bâtiment et le quai en retrait ne sont pas un panneau posé dans la cour',async()=>{
 const {ASSAUT_FACADE,ASSAUT_GATE,ASSAUT_SHELTER,ASSAUT_PORTAL}=await import('../dist/m16-assaut-plan.js');
 assert.ok(ASSAUT_FACADE.some(v=>v.d>=6.8&&v.h>=12));
 assert.ok(ASSAUT_GATE.z-ASSAUT_GATE.backZ>4.9);
 const shelter=L.chapterSpaces().shelters.find(p=>p.id===ASSAUT_SHELTER.id);
 assert.deepEqual([shelter?.x,shelter?.z],[ASSAUT_SHELTER.x,ASSAUT_SHELTER.z]);
 assert.ok(ASSAUT_PORTAL.find(p=>p.id==='porte-toit').y>17);
 const g=make();
 place(g,ASSAUT_GATE.x,ASSAUT_GATE.z+1.6);
 move(g,ASSAUT_GATE.x,-82.60,12,460);
 move(g,ASSAUT_GATE.x,ASSAUT_GATE.z+1.6,12,460);
});

test('les caisses, les barrières et le pied des projecteurs restent en bordure des parcours',async()=>{
 const {ASSAUT_LAMPS,ASSAUT_PROPS}=await import('../dist/m16-assaut-plan.js');
 assert.equal(ASSAUT_LAMPS.length,2);
 for(const a of [...ASSAUT_LAMPS,...ASSAUT_PROPS]){
  assert.ok(native.some(v=>v.id==='m16-assaut-'+a.id&&v.x===a.x&&v.z===a.z),a.id);
  if(a.x-a.w/2<104&&a.x+a.w/2>85)assert.ok(Math.abs(a.z+65)-a.d/2>.77,a.id);
 }
 assert.equal(ASSAUT_PROPS.filter(v=>v.kind==='case').length,4);
 assert.ok(!L.densityPlan().islands.some(v=>v.sector==='arena'&&v.kind==='cover'&&v.x>97.6&&v.x<103.4&&v.z>-59.15&&v.z<-55.7));
 assert.ok(!L.densityPlan().islands.some(v=>v.sector==='arena'&&v.kind==='control'&&v.x>99&&v.x<108&&v.z>-72.1&&v.z<-66.0));
});
