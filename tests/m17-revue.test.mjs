import {footprintContains} from '../dist/world-collision.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m17-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {installN17GroundIndex} from '../dist/n17-performance-budget.js';
import {usesStation} from '../dist/m16-objectives.js';
import {INTERIOR,PROFILE,trailSamples} from '../dist/m17-floor-spec.js';

const cols=L.buildCollisions(),traversal=L.createTraversal();
const game=()=>{const g=new ArenaGame(cols,()=>.5,traversal);g.nextWave=-1;g.mode='campaign';installN17GroundIndex(g);return g;};
const at=(g,x,z)=>Object.assign(g.player,{x,z,elevation:L.groundSample(x,z),grounded:true,verticalSpeed:0});
function walk(g,x,z,limit=4500){
 const y=L.groundSample(x,z);
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-y)<.27)return true;
  const yaw=Math.atan2(-dx,-dz);g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 return false;
}
test('M17 both main and auxiliary routes pass actual controller physics',()=>{
 const g=game();at(g,L.START.x,L.START.z);
 let n=0;
 for(const [i,p] of L.GUIDES.entries())for(const {x,z} of p.slice(1)){assert.ok(walk(g,x,z),L.INTERACTIONS[i].id+' @ '+x+' '+z);n++;}
 assert.equal(n,29);
 for(const r of L.EXPLORATION){at(g,...r.points[0]);for(const [x,z] of r.points.slice(1))assert.ok(walk(g,x,z),r.id+' @ '+x+' '+z);}
});
test('M17 all 21 stations have physical colliders and stand reachable from their fronts',()=>{
 const g=game(),stations=L.objectiveStations();
 assert.equal(stations.length,21);
 for(const [i,s] of stations.entries()){
  const it=L.INTERACTIONS[i];assert.equal(it.id,s.id);
  if(s.automatic){assert.ok(!cols.some(c=>c.id==='m17-console-'+s.id));continue;}
  assert.ok(cols.some(c=>c.id==='m17-console-'+s.id));
  at(g,it.x,it.z);assert.ok(walk(g,s.face.x,s.face.z,100+Math.ceil(Math.hypot(it.x-s.face.x,it.z-s.face.z)*18)),s.id);
  assert.equal(usesStation(g.player,s),true,s.id);
  assert.equal(usesStation({x:s.x-Math.sin(s.yaw),z:s.z-Math.cos(s.yaw),elevation:s.y},s),false);
 }
});
test('M17 material classification and trail mesh follow actual surface',()=>{
 for(const r of L.ROOMS){assert.ok(INTERIOR[r.id]);assert.equal(L.walkSurfaces(r.x,r.z)[0].surface,INTERIOR[r.id].sound);}
 for(const r of L.FLOORS){assert.ok(PROFILE[r.id]);assert.equal(L.walkSurfaces(r.x+20,r.z)[0].surface,PROFILE[r.id].sound);}
 assert.equal(L.walkSurfaces(-145,85)[0].surface,'tarmac');
 assert.equal(L.walkSurfaces(-180,5)[0].surface,'gravel');
 assert.equal(PROFILE['sector-7'].tile,3.4);
 for(const r of L.EXPLORATION){
  const n=trailSamples(r.points,L.groundSample);
  assert.ok(n.every((s,i)=>s.y===L.groundSample(s.x,s.z)&&(!i||s.along>n[i-1].along)));
 }
});

test('the wagon body is solid and runs alongside, rather than across, the ravine route',async()=>{
 const {FREIGHT_CAR}=await import('../dist/m17-freight-yard.js');
 const {BUILT_SECTORS}=await import('../dist/m17-zones.js');
 // Quand la gare de fret (secteur 5) est reconstruite d'après la planche, ses wagons remplacent l'ancien.
 const wagons=BUILT_SECTORS.includes('sector-5')?cols.filter(o=>o.kind==='wagon'):[cols.find(o=>o.kind==='wagon de fret')];
 assert.ok(wagons.length>0&&wagons.every(o=>o&&o.height>4));
 if(!BUILT_SECTORS.includes('sector-5'))assert.ok(wagons[0].x===FREIGHT_CAR.x&&wagons[0].z===FREIGHT_CAR.z);
 for(const o of wagons){
  assert.equal(footprintContains(o,o.x,o.z),true);
  for(let z=-134;z<=-113;z+=.2)assert.equal(footprintContains(o,10,z,.39),false);
  assert.equal(footprintContains(o,10,-115,.39),false);
 }
});

test('M17 la commande du barrage est fixée au montant et garde sa fonction sur les deux parcours',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const s=L.objectiveStations().find(p=>p.id==='s0-1');
 assert.equal(s.mount,'wall');
 assert.ok(s.x>-141&&s.z===118.5&&s.dx===-1);
 assert.equal(cols.find(c=>c.id==='m17-console-s0-1').kind,'commande murale');
 assert.equal(L.HOLDS[s.id],22);
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
    JSON.stringify({version:1,stage:1,done:['s0-0'],reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  assert.equal(mission.stageId,'s0-1');
  at(g,-145.33,132);assert.equal(mission.nearInteraction(),null);
  at(g,-145,125);assert.ok(walk(g,-145,118.5));
  assert.ok(walk(g,s.face.x,s.face.z,160));
  assert.equal(mission.interact()?.id,'s0-1');
  assert.equal(mission.hold?.total,22);
  // Le joueur reprend sa route : le délai continue sans le clouer au poste.
  at(g,-145,114);g.time+=22.1;mission.update();
  assert.equal(mission.stageId,'s1-0');assert.equal(mission.hold,null);
 }
});

test('M17 les ressources des ateliers se récupèrent au comptoir, jamais au milieu de la rue',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const s=L.objectiveStations().find(p=>p.id==='s1-1');
 assert.equal(s.mount,'wall');
 assert.ok(s.x>-139&&s.z===54);
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
    JSON.stringify({version:1,stage:3,done:L.INTERACTIONS.slice(0,3).map(it=>it.id),reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  assert.equal(mission.stageId,'s1-1');
  at(g,-145.33,52);assert.equal(mission.nearInteraction(),null);
  assert.ok(walk(g,s.face.x,s.face.z,235));
  assert.equal(mission.interact()?.id,'s1-1');
  assert.equal(mission.hold?.total,22);
  at(g,-145,49);g.time+=22.1;mission.update();
  assert.equal(mission.stageId,'s2-0');
 }
});

test('M17 Place AEGIS : les deux commandes latérales font avancer la campagne sans retenir le joueur',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const relay=L.objectiveStations().find(p=>p.id==='s2-1');
 const proof=L.objectiveStations().find(p=>p.id==='s2-2');
 assert.equal(relay.mount,'wall');assert.equal(proof.mount,'wall');
 const sequence=[[relay,22,'s2-2'],[proof,34,'s3-0']];
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
    JSON.stringify({version:1,stage:5,done:L.INTERACTIONS.slice(0,5).map(it=>it.id),reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  for(const [s,total,next] of sequence){
   assert.equal(mission.stageId,s.id);
   const p=L.INTERACTIONS[mission.stage];
   at(g,p.x,p.z);assert.equal(mission.nearInteraction(),null);
   assert.ok(walk(g,s.face.x,s.face.z,260));
   assert.equal(mission.interact()?.id,s.id);assert.equal(mission.hold?.total,total);
   at(g,-70,45);g.time+=total+.1;mission.update();
   assert.equal(mission.stageId,next);
  }
 }
});

test('M17 les deux escaliers de l’estrade se montent et se descendent à pied',()=>{
 for(const z of [41.76,51.24]){
  const g=game();at(g,-67.4,z);
  for(let i=0;i<177&&g.player.x<-64.13;i++)g.step(1/60,{x:0,z:-.55,yaw:-Math.PI/2,moveYaw:-Math.PI/2});
  assert.ok(g.player.x>-64.15);
  assert.ok(Math.abs(g.player.elevation-13.5)<.013);
  for(let i=0;i<180&&g.player.x>-67.45;i++)g.step(1/60,{x:0,z:-.55,yaw:Math.PI/2,moveYaw:Math.PI/2});
  assert.ok(g.player.x<-67.4);
  assert.ok(Math.abs(g.player.elevation-12)<.013);
 }
});

test('M17 l’abri des civils relie la place et le relais, et sa séquence garde son délai et sa reprise',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const readCheckpoint=hero=>['pink-wars-preview-m17-checkpoint-v1-'+hero,
  JSON.stringify({version:1,stage:7,done:L.INTERACTIONS.slice(0,7).map(it=>it.id),reads:[]})];
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([readCheckpoint(hero)]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  assert.equal(mission.stageId,'s3-0');
  at(g,-70,0);
  assert.ok(walk(g,-70,-35));
  mission.update();
  assert.ok(mission.groups()['s3-0'].deployed>0);
  g.enemies.filter(e=>e.m17Group==='s3-0').forEach(e=>{e.hp=0;});
  mission.update();
  assert.equal(mission.stageId,'s3-1');
  mission.restoreCheckpoint();
  assert.equal(mission.stageId,'s3-1');
  const s=L.objectiveStations().find(p=>p.id==='s3-1');
  assert.ok(walk(g,s.face.x,s.face.z,400));
  assert.equal(s.automatic,true);mission.update();
  assert.equal(mission.hold.total,22);
  g.time+=22.1;mission.update();
  assert.equal(mission.stageId,'s4-0');
  assert.ok(walk(g,-70,-35));
  assert.ok(walk(g,-56,-35));
  assert.ok(walk(g,10,-35));
 }
});

test('M17 les deux commandes du Relais sont latérales et gardent les reprises et la temporisation',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const inputs=L.objectiveStations().filter(p=>p.id==='s4-0'||p.id==='s4-1');
 assert.equal(inputs.length,2);
 assert.ok(inputs.every(s=>s.mount==='wall'&&Math.abs(s.z+35)>3.2));
 assert.ok(!cols.some(c=>c.kind==='commande murale'&&c.x>=8&&c.x<=13&&Math.abs(c.z+35)<2.1));
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
   JSON.stringify({version:1,stage:9,done:L.INTERACTIONS.slice(0,9).map(it=>it.id),reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  for(const s of inputs){
   assert.equal(mission.stageId,s.id);
   at(g,10,-35);
   mission.update();
   if(s.id==='s4-0'){
    assert.ok(mission.groups()[s.id].deployed>0);
    assert.equal(mission.available(s.id),false);
    g.enemies.filter(e=>e.m17Group===s.id).forEach(e=>{e.hp=0;});
   }
   assert.ok(walk(g,s.face.x,s.face.z,360),s.id);
   assert.equal(mission.interact()?.id,s.id);
  }
  assert.equal(mission.hold?.total,22);
  at(g,10,-35);g.time+=22.1;mission.update();
  assert.equal(mission.stageId,'s5-0');
  // Validate the portal and traversal independently from the existing armed patrols.
  g.enemies.length=0;
  assert.ok(walk(g,10,-115));
 }
});

test('Gare : reprise, déverrouillage de 22 secondes et traversée réelle vers le Carrefour',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const gate=L.objectiveStations().find(p=>p.id==='s5-1');
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
   JSON.stringify({version:1,stage:12,done:L.INTERACTIONS.slice(0,12).map(it=>it.id),reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  assert.equal(mission.stageId,'s5-1');
  at(g,10,-109);
  mission.update();
  assert.ok(walk(g,gate.face.x,gate.face.z,260));
  assert.equal(mission.interact()?.id,'s5-1');
  assert.equal(mission.hold?.total,22);
  at(g,10,-115);g.time+=21.85;mission.update();
  assert.equal(mission.stageId,'s5-1');
  g.time+=.25;mission.update();assert.equal(mission.stageId,'arena');
  g.enemies.length=0;
  assert.ok(walk(g,32.2,-115));
  assert.ok(walk(g,105,-115));
 }
});

test('Carrefour : reprise, renforts et passage sous le vrai portique vers la Place',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const stage=L.INTERACTIONS.findIndex(s=>s.id==='arena');
 const portal=cols.filter(c=>c.kind==='Portique du Carrefour');
 assert.equal(portal.length,2);
 for(const c of portal)assert.equal(footprintContains(c,105,-94.75,.39),false);
 for(const hero of ['ghju','lylu']){
  const g=game(),data=new Map([['pink-wars-preview-m17-checkpoint-v1-'+hero,
   JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(s=>s.id),reads:[]})]]);
  const mission=createM17Mission({game:g,characterId:hero,storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  mission.start({resume:true});
  assert.equal(mission.stageId,'arena');
  at(g,84,-115);
  assert.ok(walk(g,105,-115));
  mission.update();
  assert.ok(mission.groups().arena?.alive>0);
  g.enemies.length=0;mission.update();
  assert.equal(mission.hold,null,'les combats purs ne déclenchent pas de chrono');
  mission.update();
  assert.equal(mission.stageId,'wave-b');
  at(g,105,-108);
  mission.update();mission.update();
  assert.equal(mission.alive('wave-b'),L.REINFORCEMENTS['wave-b'].length);
  assert.ok(mission.alive('wave-b')>0,'la vague de renforts reste active');
  assert.equal(mission.stageId,'wave-b');
  g.enemies.length=0;mission.update();
  assert.equal(mission.stageId,'s6-2');
  at(g,105,-122);
  mission.update();
  assert.ok(mission.alive('s6-2')>0);
  g.enemies.length=0;mission.update();mission.update();
  assert.equal(mission.stageId,'s7-0');
  at(g,105,-115);
  assert.ok(walk(g,105,-93.8),'le portique sur la liaison n’est pas décoratif');
  assert.ok(walk(g,105,-58));
  assert.ok(walk(g,105,-25));
 }
});

test('Place de la résistance : le parcours Carrefour–HELIX reste ouvert autour du monument',()=>{
 const g=game();
 at(g,105,-58);
 for(const z of [-43,-25,-17,-10.5,0,20,43]) assert.ok(walk(g,105,z),'axe autour du socle : '+z);
 const statue=cols.find(c=>c.kind==='socle');
 assert.ok(statue&&footprintContains(statue,112,-10.5,.4));
 assert.ok(!footprintContains(statue,105,-10.5,.4));
});

test('HELIX : la commande de sortie et les 22 secondes d’extraction survivent à la reprise',async()=>{
 const {createM17Mission}=await import('../dist/m17-mission.js');
 const stage=L.INTERACTIONS.findIndex(s=>s.id==='s8-0'),terminal=L.objectiveStations().find(s=>s.id==='s8-0');
 for(const hero of ['ghju','lylu']){
  const g=game(),key='pink-wars-m17-checkpoint-v1-'+hero;
  const data=new Map([[key,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(s=>s.id),reads:[]})]]);
  let finished=0;
  let m=createM17Mission({game:g,characterId:hero,campaign:true,hooks:{finish:()=>finished++},
    storage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}});
  m.start({resume:true});
  assert.equal(m.stageId,'s8-0');
  at(g,105,43);
  assert.ok(walk(g,terminal.face.x,terminal.face.z));
  assert.equal(m.interact()?.id,'s8-0');
  assert.equal(m.stageId,'extract');
  m.start({resume:true});
  assert.equal(m.stageId,'extract');
  assert.ok(walk(g,105,72));
  m.update();assert.equal(m.hold?.total,22);
  g.enemies.length=0;g.time+=22.01;m.update();
  assert.ok(m.completed);
  assert.equal(finished,1);
  assert.ok(!data.has(key));
  assert.ok(walk(g,105,80),'la poutre du portique laisse réellement passer au sol');
 }
});
