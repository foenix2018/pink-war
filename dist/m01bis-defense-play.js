import {CampaignLevel1} from './campaign-level1.js';
import {ArenaGame} from './game-logic.js';
import {createEnemyFactory} from './enemies.js';
import {ENCOUNTERS,HOLDS,HOLD_WAVES} from './m01-extension-layout.js';
import {COLLIDERS,canOccupy} from './m01bis-world.js?v=serre-1';
// Use the canonical rosters and enemy construction. Only sites change to fit
// the reconstructed Caserne rather than the legacy floor plan.
const locations=Object.freeze({
 nid:[[0,-7.2],[-4.0,-14.45],[2.65,-14.13]],
 nid2:[[-4.55,-30.6],[2.8,-30.3],[7.0,-29.3]]
});
const mappedSites=new Map();
for(const [id,spots] of Object.entries(locations)){
 const roster=ENCOUNTERS[id].units;
 if(roster.length!==spots.length||spots.some(([x,z])=>!canOccupy(x,z,.85)))throw Error('Renfort incompatible avec le plan : '+id);
 mappedSites.set(id,spots.map(([x,z],i)=>({...roster[i],x,z})));
}
export const generatorSites=id=>mappedSites.get(id)??[];
const doorway={x:2.15,z:-37.15,hx:2.86,hz:.23,y:0,height:5.48,kind:'door'};
const bounds={minX:-17.9,maxX:17.9,minZ:-45.1,maxZ:25.65};
const cover=COLLIDERS.map(([x,z,hx,hz],i)=>({x,z,hx,hz,y:0,height:i<17||hz>3.9?3.5:Math.min(1.7,.77+Math.max(hx,hz)*.12),kind:i<17?'wall':'cover'}));
export function createGeneratorDefense({T,hero,scene,done=()=>{},failed=()=>{}}){
 const game=new CampaignLevel1([...cover,doorway],Math.random,hero);
 // Keep the legacy chapter's mission state machine out of this alternate route.
 game.traversal={height:()=>0,surfaces:()=>[],routeForSurface:()=>null,bounds,routes:[],lifts:[]};
 game.player.worldBounds=bounds;game.stage='x-groupe';game.hideoutPreparationChecked=true;
 game.enableArmorShield();game.enableProjectedShields();
 let running=false,resolved=false,planned=[],end=0,over=false;
 const flare=(c)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.55,roughness:.65});
 const shared=new T.MeshStandardMaterial({color:0x374150,metalness:.45,roughness:.63});
 const enemies=createEnemyFactory({monster:shared,monsterFace:new T.MeshStandardMaterial({color:0x161b23}),cyan:flare(0x82eaf6),rose:flare(0xeb416f),violet:flare(0x905ae1),pale:flare(0xe3e9ee)},{detail:'low'});
 const marks=new Map(), bolts=[];const bead=new T.SphereGeometry(.055,6,5),friend=flare(0x92e4ff),foe=flare(0xff4a74);
 function render(){
  const ids=new Set();
  for(const e of game.enemies){
   ids.add(e.id);let mesh=marks.get(e.id);
   if(!mesh){mesh=enemies.create(e.elite,e.ranged,e.form);marks.set(e.id,mesh);scene.add(mesh);}
   mesh.position.set(e.x,e.elevation||0,e.z);mesh.rotation.y=e.yaw||0;mesh.userData.animate?.(game.time,e.phase,true,e,game.time);
  }
  for(const [id,m] of marks)if(!ids.has(id)){scene.remove(m);marks.delete(id);}
  for(let i=0;i<Math.max(bolts.length,Math.min(game.bullets.length,56));i++){
   const b=game.bullets[i];let m=bolts[i];
   if(!m){m=new T.Mesh(bead,friend);bolts.push(m);scene.add(m);}
   m.visible=!!b;if(b){m.material=b.team==='enemy'||b.hostile?foe:friend;m.position.set(b.x,b.y,b.z);}
  }
 }
 function start(){
  if(running||resolved)return false;
  running=true;over=false;planned=HOLD_WAVES.groupe.map(([t,key])=>({at:game.time+t,key}));end=game.time+HOLDS.groupe;
  game.player.hp=100;game.invulnerable=0;game.state='playing';game.toSpawn=0;game.nextWave=Infinity;game.spawnTimer=Infinity;
  return true;
 }
 function reset(){running=resolved=over=false;planned=[];game.enemies=[];game.bullets=[];game.player.hp=100;game.triggerHeld=false;game.state='playing';render();}
 function deploy(id){
  const before=game.encounter;game.encounter=(ENCOUNTERS[id].tier||1)-1;
  for(const site of generatorSites(id)){
   const e=game.makeEnemy(site.form,{...site,id:0,yaw:0});
   e.extension=id;e.worldBounds=bounds;game.enemies.push(e);
  }
  game.encounter=before;
 }
 function update(p,dt,pressed,aim,clockDt=dt){
  if(over||!running&&!game.enemies.length)return;
  Object.assign(game.player,{x:p.x,z:p.z,yaw:p.yaw,elevation:0,verticalSpeed:0,grounded:true});
  if(clockDt>dt)game.time+=clockDt-dt;
  const facing=aim();game.trigger(pressed,dt,facing.origin,facing.direction);
  ArenaGame.prototype.step.call(game,dt,{yaw:p.yaw});
  while(planned[0]?.at<=game.time)deploy(planned.shift().key);
  if(game.state==='over'){over=true;failed();}
  else if(running&&game.time>=end){running=false;resolved=true;done();}
  render();
 }
 return {game,start,reset,update,get running(){return running;},get resolved(){return resolved;},get hold(){return running?{remaining:Math.max(0,end-game.time),total:HOLDS.groupe}:null;}};
}
