import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
import {CREUSET_CERBERE_SCALE_FACTOR,creusetCerbereArena,spawnCreusetCerbere} from '../dist/m01-creuset-cerbere.js';

const world=buildCreusetWorld(T,new T.Scene(),{low:true});
const h=(x,z)=>world.height(x,z);
function free(x,z,r=.32,y=h(x,z)){
 return world.canWalk(x,z)&&!world.solids.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&y<(o.y??0)+o.height-.03&&y+1.6>(o.y??0));
}
function visit(from,goals){
 const key=(x,z)=>x+','+z,step=.75;
 const start=from.map(x=>Math.round(x/step));
 assert.ok(free(...start.map(v=>v*step)),JSON.stringify({start}));
 const queue=[start],seen=new Set([key(...start)]);
 for(let head=0;head<queue.length;head++){
  const [x,z]=queue[head],y=h(x*step,z*step);
  for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
   const code=key(a,b);
   if(seen.has(code)||Math.abs(h(a*step,b*step)-y)>1.05||!free(a*step,b*step))continue;
   seen.add(code);queue.push([a,b]);
  }
 }
 for(const goal of goals)assert.ok(queue.some(([x,z])=>Math.hypot(goal.x-x*step,goal.z-z*step)<1.9),JSON.stringify({goal,queue:queue.length}));
}
const scale=350/1505, fromImage=(u,v)=>({x:(420-v)*scale,z:(u-15)*scale});
test('350m campaign retains eight sectors and the seven door centers registered from the single plan view',()=>{
 assert.equal(world.bounds.maxZ-world.bounds.minZ,350);
 assert.equal(world.rooms.length,8);
 const doors=[[112,310],[242,433],[517,397],[708,229],[813,422],[1040,422],[1444,402]].map(p=>fromImage(...p));
 world.gateBoxes.forEach((g,i)=>assert.ok(Math.hypot(g.x-doors[i].x,g.z-doors[i].z)<2.9,JSON.stringify({i,g,ref:doors[i]})));
 assert.ok(world.checkpoint.z<28);
 const goals=world.stations.flatMap(s=>s.nodes);
 for(const p of [world.start,world.checkpoint,world.exit,...goals,...world.stations.flatMap(s=>s.spawns)])
  assert.ok(free(p.x,p.z,.32,p.y),JSON.stringify(p));
 visit([world.start.x,world.start.z],[...goals,world.exit]);
});
test('three usable crossings lie on the photographed span rows',()=>{
 const tracks=world.bridgeTracks??[[935,285],[935,421],[935,528]].map(p=>fromImage(...p));
 const levels=tracks.map(p=>h(p.x,p.z));
 assert.ok(Math.max(...levels)-Math.min(...levels)>=10,JSON.stringify({tracks,levels}));
 for(const p of tracks)assert.ok(free(p.x,p.z),JSON.stringify(p));
 visit([world.start.x,world.start.z],tracks);
});
test('the official Cerbère still has optical hits and cannot leave his circular arena',()=>{
 const arena=creusetCerbereArena(world);
 const game=new ArenaGame([],()=>.4,{bounds:world.bounds,routes:[],lifts:[],height:world.height,canWalk:world.canWalk});
 const b=spawnCreusetCerbere(game,world);assert.ok(arena.inside(b.x,b.z,b.yaw));assert.equal(b.hp,2000);
 assert.equal(b.bossRewardId,'cerbere-creuset');
 assert.equal(b.cerbereScale,CREUSET_CERBERE_SCALE_FACTOR);assert.equal(CREUSET_CERBERE_SCALE_FACTOR,7.2);
 const scale=b.cerbereScale,fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);
 const hit=traceEnemyHit({x:b.x+fx*7*scale,y:b.elevation+1.31*scale,z:b.z+fz*7*scale},{x:b.x,y:b.elevation+1.31*scale,z:b.z},b);
 assert.equal(hit?.zone,'optique');
 game.replaceObstacles(world.solids);
 const reach=scale>1?16:9;
 const steps=[[0,-reach],[-reach,-reach*.55],[-reach,0],[reach*.44,-reach],[0,reach]];
 const pos=steps.map(([x,z])=>[b.x+x,b.z+z]).find(p=>arena.contains({x:p[0],z:p[1]})&&free(...p)&&!game.blocked({x:b.x,y:b.elevation+1,z:b.z},{x:p[0],y:h(...p)+1,z:p[1]}));
 assert.ok(pos,JSON.stringify({boss:[b.x,b.z]}));
 Object.assign(game.player,{x:pos[0],z:pos[1],elevation:h(...pos)});
 let attacked=false;
 for(let f=0;f<450;f++){game.time+=1/60;b.stepCustom(game,1/60);assert.ok(arena.inside(b.x,b.z,b.yaw));attacked ||= b.bossMotion==='rush'||b.bossMotion==='leap';}
 assert.ok(attacked);
});
test('the Contrôle signal extinguishes and disarms the casting zone',()=>{
 const spot=world.hazardSample??fromImage(591,341);
 world.update(0,4,{foundryActive:true});
 assert.ok(world.hazardAt(spot.x,spot.z),JSON.stringify(spot));
 for(let i=1;i<=200;i++)world.update(i*.05,4,{foundryActive:false});
 assert.ok(!world.hazardAt(spot.x,spot.z));
});
test('the visible two sideways gate leaves use their traced rotation',()=>{
 const sideways=world.gateBoxes.filter(g=>g.hx<g.hz);
 assert.equal(sideways.length,2);
 for(const g of world.gateBoxes){
  const left=g.hx>=g.hz;
  const extent=left?g.hx:g.hz;
  for(let offset=-extent+.35;offset<=extent-.35;offset+=.45){
   const x=g.x+(left?offset:0),z=g.z+(left?0:offset);
   const one=left?world.canWalk(x,z-.07):world.canWalk(x-.07,z);
   const two=left?world.canWalk(x,z+.07):world.canWalk(x+.07,z);
   assert.ok(one&&two,JSON.stringify({g,x,z}));
  }
 }
});
test('the traced cabin doorway admits a full-radius player along its short throat',()=>{
 for(let u=1445;u<1497;u+=.05)for(const v of [400,401,402,403,404]){
  const p=fromImage(u,v);
  assert.ok(world.canWalk(p.x,p.z,.62),String([u,v]));
 }
});
test('the eight visible-backed completion bays contain finite fixed meshes and no extra real lights',()=>{
 const names=['Descente · ancrages','Sécurité · contrôle','Assemblage · bâti et charge','Fonderie · alimentation','Contrôle · consoles','Passerelles / appuis','Arène / couronne','Sortie / limons'];
 assert.equal(world.stats.pointLights,8);
 names.forEach((name,index)=>{
  const o=world.rooms[index].children.find(node=>node.name?.startsWith(name));
  assert.ok(o?.isMesh,name);
  assert.ok(o.geometry.index.count>0,name);
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),name);
  assert.ok(o.geometry.attributes.normal.array.every(Number.isFinite),name);
 });
});
test('the mission keeps its overhead shells in normal play but hides them in the plan cutaway',()=>{
 const roofs=world.rooms.map(r=>r.children.filter(o=>o.userData.creusetRoof===true||o.name.startsWith('Fermeture de la coupe technique / ')));
 assert.ok(roofs.every(list=>list.length>0),JSON.stringify(roofs.map(list=>list.length)));
 world.setGates(8);
 world.setOverview(false);
 assert.ok(roofs.flat().every(o=>o.visible));
 world.setOverview(true);
 assert.ok(roofs.flat().every(o=>!o.visible));
 world.setOverview(false);
});
test('immutable decor batches do not rebuild their local matrices each frame',()=>{
 const batches=world.rooms.flatMap(r=>r.children.filter(o=>o.isInstancedMesh&&(o.name.startsWith('Creuset / ')||o.name==='Fonderie · cuves tampons à chemises')));
 assert.ok(world.rooms.every(r=>r.children.some(o=>batches.includes(o))));
 assert.ok(batches.every(o=>!o.matrixAutoUpdate));
 const example=batches[0],local=example.matrix.clone();
 world.setGates(8);
 world.update(12,7,{foundryActive:false});
 world.root.updateMatrixWorld(true);
 assert.ok(local.equals(example.matrix));
 assert.ok(world.gatePassable(0),'the animated gate must still move');
});
test('the eight room asset batches are textured, finite, and present in the low profile',()=>{
 const labels=['Descente · treuils','Sécurité · guichets','Assemblage · rouleaux','Fonderie · cuirasse','Pupitres • caissons','Passerelles • appuis','Arène • caisses','Cabine encastrée'];
 labels.forEach((label,i)=>{
  const mesh=i===7?world.rooms[i].getObjectByName(label):world.rooms[i].children.find(o=>o.name.startsWith(label));
  assert.ok(mesh?.isMesh && mesh.geometry.index?.count>0,label);
  assert.equal(mesh.matrixAutoUpdate,false,label);
  assert.ok(mesh.material.vertexColors && mesh.material.map,label);
  for(const key of ['position','normal','color','uv'])assert.ok(mesh.geometry.attributes[key].array.every(Number.isFinite),label+': '+key);
 });
});
test('settled gates stop updating and the collision mask still follows visible clearance',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.update(1,0);assert.equal(w.motion.gates,0);
 assert.equal(w.gateOpenMask(),0);
 w.setGates(2);
 let t=1,openAt=-1;
 for(let f=1;f<=120;f++){
  w.update(t+=1/60,1);
  if(openAt===-1&&w.gatePassable(0))openAt=f;
 }
 assert.equal(openAt,5);assert.equal(w.gateOpenMask(),3);
 assert.equal(w.motion.gates,0);
 w.setGates(2,0);
 for(let f=1;f<=48;f++)w.update(t+=1/60,1);
 assert.equal(w.gateOpenMask(),2);
 w.setGates(2,-1);
 for(let f=1;f<=96;f++)w.update(t+=1/60,1);
 assert.equal(w.gateOpenMask(),3);
});
test('hidden decoration is skipped without changing hazard logic or overview',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.update(1,0);
 assert.deepEqual(w.motion,{gates:0,arms:0,melt:0});
 w.setGates(1);w.update(2,1);
 assert.equal(w.motion.arms,3);assert.equal(w.motion.melt,0);
 w.setOverview(true);w.update(3,1);
 assert.equal(w.motion.melt,1);
 w.setOverview(false);w.update(4,4,{foundryActive:false});
 assert.ok(!w.hazardAt(w.hazardSample.x,w.hazardSample.z));
 assert.equal(w.motion.melt,0);
});
test('the control displays follow shutdown exactly once and use a shared texture',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const screen=w.rooms[4].children.find(o=>o.name==='Contrôle · consoles / affichage');
 const tex=screen.material.map,expectActive=tex.image.data.slice(),n=tex.version;
 assert.equal(screen.geometry.index.count,84); // thirteen wall displays and one shutdown desk
 w.update(1,4,{foundryActive:true});assert.equal(tex.version,n);
 w.update(2,4,{foundryActive:false});assert.equal(tex.version,n+1);
 assert.notDeepEqual(tex.image.data,expectActive);
 assert.ok(!w.hazardAt(w.hazardSample.x,w.hazardSample.z));
 for(let i=3;i<15;i++)w.update(i/8,5,{foundryActive:false});
 assert.equal(tex.version,n+1);
 w.update(15,0,{foundryActive:true});assert.equal(tex.version,n+2);
 assert.deepEqual(tex.image.data,expectActive);
});
test('the meandering flow is entirely below the player and only scrolls when the bridge hall is rendered',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const flow=w.rooms[5].children.find(o=>o.name==='Passerelles · coulée active');
 assert.ok(flow?.geometry.index.count>0);
 const b=new T.Box3().setFromBufferAttribute(flow.geometry.attributes.position);
 assert.ok(b.max.y< -19);
 assert.ok(b.max.x-b.min.x>90);
 assert.ok(b.max.z-b.min.z>8 && b.max.z-b.min.z<23);
 assert.equal(w.stats.pointLights,8);
 w.update(1,0);assert.equal(flow.material.map.offset.y,0);
 w.setGates(4);w.update(2,5);assert.ok(flow.material.map.offset.y<0);
 const ys=Array.from(flow.geometry.attributes.position.array).filter((v,i)=>i%3===1);
 assert.ok(ys.every(y=>y< -19));
});
test('the falling sheet disappears on thermal shutdown while the cooled gutters remain',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const mesh=w.rooms[3].children.find(o=>o.name==='Fonderie · rideau de coulée, impact et chenaux');
 const geom=mesh.geometry,uv=mesh.material.map.offset;
 w.setGates(2);
 w.update(1,3,{foundryActive:true});
 const live=geom.drawRange.start,whole=Math.min(geom.drawRange.count,geom.index.count),old=uv.y;assert.equal(live,0);assert.ok(old<0);
 w.update(2,4,{foundryActive:false});
 assert.ok(geom.drawRange.start>0);assert.equal(geom.drawRange.start+geom.drawRange.count,geom.index.count);
 assert.ok(geom.drawRange.count<whole);assert.equal(uv.y,old);
 const range=geom.drawRange,ids=geom.index.array,xyz=geom.attributes.position.array;
 for(let j=range.start;j<range.start+range.count;j++)assert.ok(xyz[ids[j]*3+1]<.3);
 w.update(3,0,{foundryActive:true});assert.equal(geom.drawRange.start,0);assert.equal(geom.drawRange.count,whole);
});
test('the six baked landing joints stay below the deck and share the bearing draw batch',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[5].children;
 const mesh=group.find(o=>o.name==='Passerelles • appuis à axes');
 const joint=mesh.userData.bridgeJoints;
 assert.ok(joint.count>0);
 assert.equal(joint.start+joint.count,mesh.geometry.index.count);
 const p=mesh.geometry.attributes.position,ix=mesh.geometry.index.array;
 for(let i=joint.start;i<ix.length;i++){
  const n=ix[i],x=p.getX(n),z=p.getZ(n);
  assert.ok(p.getY(n)<w.height(x,z)-.01);
 }
 assert.equal(group.filter(o=>o.name==='Passerelles · six jonctions de rive').length,0);
 assert.equal(mesh.matrixAutoUpdate,false);
});
test('the six station screens keep the existing meshes and upload only on a status change',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const get=stage=>w.rooms[stage].children.find(o=>o.name==='Creuset · afficheurs de poste '+stage);
 const assembly=get(2),bridge=get(5);
 assert.equal(assembly.material,bridge.material);
 assert.equal(assembly.geometry.index.count,18);
 assert.ok(assembly.matrixAutoUpdate===false&&bridge.matrixAutoUpdate===false);
 const a=assembly.geometry.attributes.color,b=bridge.geometry.attributes.color;
 w.setStationState({stage:2,commands:0,readyCommand:true});
 assert.ok(a.getX(0)>a.getZ(0));assert.ok(a.getZ(4)>a.getX(4));
 const first=a.version;
 for(let f=0;f<120;f++)assert.equal(w.setStationState({stage:2,commands:0,readyCommand:true}),false);
 assert.equal(a.version,first);
 w.setStationState({stage:2,commands:1,readyCommand:false});
 assert.ok(a.getY(0)>a.getX(0));assert.ok(a.getZ(4)>a.getX(4));
 w.setStationState({stage:5,commands:0,readyCommand:true});
 assert.ok(b.getX(4)>b.getZ(4));assert.ok(b.getZ(0)>b.getX(0));
 w.setStationState({stage:5,commands:1,readyCommand:true});
 assert.ok(b.getX(0)>b.getZ(0));assert.ok(b.getY(4)>b.getX(4));
 w.setStationState({stage:5,commands:2,readyCommand:true});
 assert.ok(b.getX(8)>b.getZ(8));
});
test('the safety room shows both choices, then confirms only the selected branch',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const ge=w.rooms[1].children.find(o=>o.name==='Creuset · afficheurs de poste 1').geometry;
 const c=ge.attributes.color;
 w.setStationState({stage:1,commands:0,readyCommand:true});
 assert.ok(c.getX(0)>c.getZ(0)&&c.getX(8)>c.getZ(8));
 assert.ok(c.getZ(4)>c.getX(4));
 w.setStationState({stage:1,commands:1,route:'stealth',readyCommand:false});
 assert.ok(c.getY(8)>c.getX(8)&&c.getZ(0)>c.getX(0));
 w.setStationState({stage:1,commands:1,route:'bridge',readyCommand:false});
 assert.ok(c.getY(0)>c.getX(0)&&c.getZ(8)>c.getX(8));
 w.setStationState({stage:1,commands:1,route:'stealth',readyCommand:true});
 assert.ok(c.getX(4)>c.getZ(4));
});
test('sculpted console housings retain a visible aperture and separate collider footprint',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(8);w.root.updateMatrixWorld(true);
 for(const i of [1,2,5,7]){
  const room=w.rooms[i],names={1:'Sécurité · consoles blindées',2:'Assemblage · pupitres de servocommande',5:'Passerelles · trois bâtis de contrôle indépendants',7:'Archives · pupitres de commande du monte-charge'};
  const fixture=room.children.find(o=>o.isMesh&&o.name===names[i]);assert.ok(fixture,names[i]);
  const all=room.children.filter(o=>o.isMesh);
  const screens=room.children.find(o=>o.name==='Creuset · afficheurs de poste '+i);
  assert.ok(screens&&screens.geometry.index.count===(i===7?6:18),i);
  for(const p of w.stations[i].nodes.slice(0,i===7?1:3)){
   const x=p.x+(p.x>0?.30:p.x<0?-.30:0),z=p.z+.78,y=w.height(x,z);
   assert.ok(w.solids.some(o=>o.x===x&&o.z===z&&o.hx===.36&&o.hz===.29&&o.height===1.02),i);
   const v=new T.Vector3(x,y+1.43,z-1);
   const ray=new T.Raycaster(v,new T.Vector3(0,0,1),0,1.076);
   assert.ok(ray.intersectObject(screens).length>0,'screen '+i);
   assert.equal(ray.intersectObject(fixture).length,0,'occluded screen '+i);
  }
  assert.ok(all.some(o=>o.userData.consoleVertices?.[1]<o.userData.consoleVertices?.[0])||i===5||i===7);
 }
});
test('the portique screen is visible from its normal diagonal path at player height',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(2);w.root.updateMatrixWorld(true);
 const p=w.stations[2].nodes[1],x=p.x+Math.sign(p.x)*.30,z=p.z+.78,y=w.height(x,z);
 const screen=w.rooms[2].children.find(o=>o.name==='Creuset · afficheurs de poste 2');
 const target=new T.Vector3(x,y+1.43,z+.073);
 for(const [a,b] of [[.83,-2.42],[1.35,-2.6],[-1.35,-2.6],[0,-1.1]]){
  const origin=new T.Vector3(x+a,y+1.62,z+b);
  assert.ok(w.canWalk(origin.x,origin.z,.55));
  const ray=new T.Raycaster(origin,target.clone().sub(origin).normalize(),0,origin.distanceTo(target)+.005);
  assert.equal(ray.intersectObject(w.rooms[2],true)[0]?.object,screen,`approach ${a}, ${b}`);
 }
});
test('the three portique service machines stay low and leave the operator bay open',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const ob=w.rooms[2].children.find(o=>o.name==='Assemblage · coffre, compresseur et armoire du portique');
 assert.ok(ob?.isMesh&&ob.geometry.index.count>0);
 const a=ob.geometry.attributes.position,S=350/1505,centres=[309,317.7,335.1],seen=new Set();
 for(let i=0;i<a.count;i++){
  const u=a.getZ(i)/S+15,v=420-a.getX(i)/S;
  assert.ok(a.getY(i)>=0 && a.getY(i)<1.101);
  assert.ok(Math.abs(v-390.5)<5.5);
  const c=centres.find(x=>Math.abs(u-x)<3.8);assert.ok(c);
  assert.ok(Math.abs(u-326.4)>4.6);seen.add(c);
 }
 assert.equal(seen.size,3);
 assert.ok(ob.userData.consoleVertices[1]<ob.userData.consoleVertices[0]);
});
test('only required, optional route, and supply-serving consoles have physical housings',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const counts=[1,3,3,2,1,3,1,1];
 assert.equal(w.stations.reduce((a,s)=>a+s.nodes.length,0),24,'retains authored stage routing');
 for(let i=0;i<w.stations.length;i++)for(const [n,p] of w.stations[i].nodes.entries()){
  const x=p.x+(p.x>0?.30:p.x<0?-.30:0),z=p.z+.78;
  assert.equal(w.solids.some(o=>o.x===x&&o.z===z&&o.hx===.36&&o.hz===.29&&o.height===1.02),n<counts[i],`sector ${i} console ${n}`);
 }
 assert.equal(counts.reduce((a,n)=>a+n,0),15);
});
test('the only Archives call reveals the cabin behind independently sliding leaves',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(7);w.root.updateMatrixWorld(true);
 const lift=w.rooms[7].children.find(o=>o.name==='Archives · Monte-charge');
 const L=lift.children.find(o=>o.name==='Vantail gauche'),R=lift.children.find(o=>o.name==='Vantail droit');
 assert.ok(L&&R&&lift.children.some(o=>o.name==='Cabine encastrée'));
 const cast=()=>{
  w.root.updateMatrixWorld(true);
  const a=new T.Vector3(lift.position.x,lift.position.y+1.55,lift.position.z-1.6);
  return new T.Raycaster(a,new T.Vector3(0,0,1),0,3.8).intersectObject(lift,true)[0];
 };
 const shut=cast();assert.ok([L,R].includes(shut.object));assert.equal(w.archiveLiftOpenness(),0);
 let t=0;w.setArchiveLiftOpen(true);
 for(let i=0;i<38;i++)w.update(t+=1/60,7);
 assert.ok(w.archiveLiftOpenness()>0&&w.archiveLiftOpenness()<.82);
 assert.notEqual(Math.abs(L.position.x),Math.abs(R.position.x));
 for(let i=0;i<55;i++)w.update(t+=1/60,8);
 assert.equal(w.archiveLiftOpenness(),1);
 const inner=cast();assert.equal(inner.object.name,'Cabine encastrée');assert.ok(inner.distance>shut.distance+1);
 w.setArchiveLiftOpen(false);
 for(let i=0;i<84;i++)w.update(t+=1/60,7);
 assert.equal(w.archiveLiftOpenness(),0);assert.ok([L,R].includes(cast().object));
});
test('the open lift approach has no rail crossing above the ramp threshold',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(8);w.setArchiveLiftOpen(true);
 for(let i=1;i<=86;i++)w.update(i/60,8);
 w.root.updateMatrixWorld(true);
 const S=350/1505,x=(420-402)*S,z=(1502-15)*S;
 for(const elevation of [.52,.66,1.08,1.62]){
  const y=w.height(x,z)+elevation,ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,0,1),0,1.48);
  assert.equal(ray.intersectObject(w.rooms[7],true).length,0,`rail at ${elevation}`);
 }
 assert.ok(w.canWalk(x,z,.55));
});
test('the only Descente post follows the slope without increasing collision or concealing its screen',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[0],p=w.stations[0].nodes[0],x=p.x+Math.sign(p.x)*.30,z=p.z+.78,y=w.height(x,z);
 const screen=room.getObjectByName('Creuset · afficheurs de poste 0');
 assert.equal(screen.geometry.index.count,6);
 const decorative=room.children.find(o=>o.userData.consoleVertices?.[1]<o.userData.consoleVertices?.[0]);
 assert.ok(decorative?.isMesh);
 const a=decorative.geometry.attributes.position;
 let foot=0;
 for(let i=0;i<a.count;i++){const above=a.getY(i)-w.height(a.getX(i),a.getZ(i));if(Math.abs(above)<.009)foot++;}
 assert.ok(foot>=6);
 const ray=new T.Raycaster(new T.Vector3(x,y+1.43,z-1),new T.Vector3(0,0,1),0,1.076);
 assert.equal(ray.intersectObject(screen).length>0,true);
 assert.equal(ray.intersectObject(decorative).length,0);
 assert.equal(w.stats.pointLights,8);
});
test('the portique brakes continuously and settled manipulators stop updating',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);
 const base=w.rooms[2].children.find(o=>o.name==='Creuset / Blender assembly manipulator');
 const swivel=base.children.find(o=>o.isGroup);
 const a=()=>swivel.rotation.y;
 w.update(1.0,2,{assemblyEnabled:true});const active=a();
 w.update(1.0,2,{assemblyEnabled:false});assert.equal(a(),active);
 w.update(1.2,2,{assemblyEnabled:false});assert.notEqual(a(),active);assert.equal(w.motion.arms,3);
 w.update(2.0,2,{assemblyEnabled:false});const locked=a();
 for(let n=0;n<83;n++){w.update(2.01+n/60,3,{assemblyEnabled:false});assert.equal(a(),locked);assert.equal(w.motion.arms,0);}
 w.update(4,2,{assemblyEnabled:true});assert.notEqual(a(),locked);assert.equal(w.motion.arms,3);
});
test('the first conveyor spins until isolated, then sends no more instance matrices',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);
 const rollers=w.rooms[2].getObjectByName('Assemblage · rouleaux de ligne entraînés');
 assert.ok(rollers.isInstancedMesh);assert.equal(rollers.count,24);
 w.update(1,2,{conveyorEnabled:true});const orig=w.conveyorAngle();
 w.update(1.05,2,{conveyorEnabled:true});assert.notEqual(w.conveyorAngle(),orig);
 const a=w.conveyorAngle(),n=w.conveyorUploadVersion();
 for(let i=0;i<120;i++)w.update(1.06+i/60,2,{conveyorEnabled:false});
 assert.equal(w.conveyorAngle(),a);assert.equal(w.conveyorUploadVersion(),n);
 w.update(4,2,{conveyorEnabled:true});w.update(4.05,2,{conveyorEnabled:true});
 assert.ok(w.conveyorUploadVersion()>n);
});

test('foundry shutter opens independently of heat and stops updating at rest',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(3);
 const vent=w.rooms[3].children.find(o=>o.name==='Fonderie · plénum et volets thermiques');
 const blades=vent.children.find(o=>o.isInstancedMesh);
 const spot=w.hazardSample;
 let t=0;
 w.update(t,3,{thermalVentOpen:false,foundryActive:true});
 const closed=blades.instanceMatrix.version;
 for(let f=0;f<120;f++)w.update(t+=1/60,3,{thermalVentOpen:false,foundryActive:true});
 assert.equal(blades.instanceMatrix.version,closed);
 assert.equal(w.thermalVentOpenness(),0);
 for(let f=0;f<120;f++)w.update(t+=1/60,3,{thermalVentOpen:true,foundryActive:true});
 assert.equal(w.thermalVentOpenness(),1);
 assert.ok(w.hazardAt(spot.x,spot.z));
 const opened=blades.instanceMatrix.version;
 assert.ok(opened>closed);
 for(let f=0;f<120;f++)w.update(t+=1/60,3,{thermalVentOpen:true,foundryActive:true});
 assert.equal(blades.instanceMatrix.version,opened);
 w.setGates(0);w.update(t+=1/60,0,{thermalVentOpen:false,foundryActive:true});
 assert.equal(w.thermalVentOpenness(),0);
});

test('bridge rail fixtures restore each height in order with no idle color uploads',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(5);
 assert.equal(w.bridgePowerMask(),0);
 assert.equal(w.bridgePowerLamps,12);
 const base=w.bridgePowerUploads();
 for(let stage=1;stage<=3;stage++){
  w.update(stage*10,5,{bridgePowerSteps:stage});
  assert.equal(w.bridgePowerMask(),(1<<stage)-1);
  assert.equal(w.bridgePowerUploads(),base+stage);
  for(let f=1;f<=120;f++)w.update(stage*10+f/60,5,{bridgePowerSteps:stage});
  assert.equal(w.bridgePowerUploads(),base+stage);
 }
 w.setGates(0);w.update(32,0);
 assert.equal(w.bridgePowerMask(),0);
});

test('bridge rail lamps are attached to the elevations of their corresponding deck',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const mesh=w.rooms[5].children.find(o=>o.name==='Passerelles · protections des balises');
 const matrix=new T.Matrix4(),p=new T.Vector3(),y=[];
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix);y.push(+p.y.toFixed(2));
 }
 assert.deepEqual(y.sort((a,b)=>a-b),[-5.41,-5.41,-5.41,-5.41,.59,.59,.59,.59,6.59,6.59,6.59,6.59]);
});

test('landing bearings cannot stick up through the descending lower bridge',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(5);w.root.updateMatrixWorld(true);
 const group=w.rooms[5].children;
 const bearing=group.find(o=>o.name==='Passerelles • appuis à axes');
 const mark=bearing.userData.bridgeJoints;
 const p=bearing.geometry.attributes.position,ix=bearing.geometry.index;
 for(let i=mark.start;i<mark.start+mark.count;i++){
  const n=ix.getX(i),u=p.getZ(n)/scale+15;
  const v=420-p.getX(n)/scale;
  if(v<490||v>522)continue;
  const lowDeck=-6*Math.max(0,Math.min(1,(u-813)/38,(1041-u)/38));
  assert.ok(p.getY(n)<lowDeck-.04,JSON.stringify({u,v,meshHeight:p.getY(n),lowDeck}));
 }
 const lens=(u,v,y)=>new T.Vector3((420-v)*scale,y,(u-15)*scale);
 const a=lens(818,512,.1),b=lens(861,511,-3.15);
 const line=new T.Raycaster(a,b.sub(a).normalize(),0,8);
 assert.deepEqual(line.intersectObject(bearing),[]);
 assert.ok(w.stats.landingVertices>900&&w.stats.landingVertices<1400);
});

test('bridge elbows retain a single handrail profile and real structural trusses',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[5].children;
 const trim=group.find(o=>o.isInstancedMesh&&o.name==='Creuset / trim'&&o.geometry.type==='CylinderGeometry');
 assert.ok(trim.count>w.bridgeGrate.guardSegments);
 const mtx=new T.Matrix4(),sc=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion();
 let rails=0;
 for(let i=0;i<trim.count;i++){
  trim.getMatrixAt(i,mtx);mtx.decompose(p,q,sc);
  if(Math.abs(sc.x-.057)<.00001)rails++;
  assert.ok(Math.abs(sc.x-.095)>.00001);
 }
 assert.equal(rails,w.bridgeGrate.guardSegments);
 assert.equal(w.bridgeGrate.oldGuardSegments,88);
 assert.ok(rails<=50);
 assert.ok(w.bridgeGrate.guardShoes>=24);
 assert.ok(group.find(o=>o.name==='Passerelles / appuis, pavois et puits').geometry.index.count>8000);
});

test('assembly line has a clear roller bed and joined cassettes on mobile',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(2);w.root.updateMatrixWorld(true);
 const room=w.rooms[2],roller=room.children.find(o=>o.name==='Assemblage · rouleaux de ligne entraînés');
 assert.equal(roller.count,24);
 assert.equal(roller.geometry.index.count,480);
 assert.ok(roller.geometry.attributes.position.count<480);
 for(const v of [301,321.5,342]){
  const p=fromImage(350.8,v),ray=new T.Raycaster(new T.Vector3(p.x,2,p.z),new T.Vector3(0,-1,0));
  const [first]=ray.intersectObjects(room.children,true);
  assert.equal(first?.object.name,'Assemblage · rouleaux de transfert');
  assert.ok(first.point.y<.81&&first.point.y>.74);
 }
 const p=fromImage(350.8,317),ray=new T.Raycaster(new T.Vector3(p.x,2,p.z),new T.Vector3(0,-1,0));
 assert.equal(ray.intersectObjects(room.children,true)[0]?.object,roller);
});

test('the inert assembly cell is a single static fixture clear of the active rollers',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[2].children,c=group.find(o=>o.name==='Assemblage · châssis inerte et berceau');
 assert.ok(c?.isMesh&&!c.matrixAutoUpdate);
 c.geometry.computeBoundingBox();
 const {min,max}=c.geometry.boundingBox;
 const z=fromImage(350.8,319).z;
 assert.ok(c.position.z+min.z>z+2);
 assert.ok(max.y<6.0&&min.y>.12);
 assert.ok((c.userData.originalIndexCount??c.geometry.index.count)/3<2500);
 assert.equal(group.filter(o=>o.name==='Creuset / Blender assembly manipulator').length,3);
 const rolls=group.find(o=>o.name==='Assemblage · rouleaux de ligne entraînés');
 assert.equal(rolls.count,24);
});

test('all six armored booths share a static instance and keep the security routes separate',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[1].children;
 const booths=group.find(o=>o.name==='Sécurité · guichets blindés');
 assert.ok(booths.isInstancedMesh);
 assert.equal(booths.count,6);
 assert.ok((booths.userData.originalIndexCount??booths.geometry.index.count)/3<1460);
 assert.equal(group.filter(o=>o.name==='Sécurité · guichets blindés').length,1);
 assert.ok(w.stations[1].alternate);
 for(const p of [w.stations[1].nodes[0],w.stations[1].alternate])assert.ok(w.canWalk(p.x,p.z,.32));
});

test('the descent black iron has open cells without changing the walking floor or checkpoint',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const grate=w.rooms[0].children.find(o=>o.name==='Descente · caillebotis de fer noir');
 assert.ok(grate?.isMesh&&!grate.matrixAutoUpdate);
 assert.ok(grate.material.alphaTest>.4&&grate.material.map.image.data.some((a,i)=>i%4===3&&a===0));
 assert.ok(grate.material.map.image.data.some((a,i)=>i%4===3&&a===255));
 assert.ok(w.canWalk(w.checkpoint.x,w.checkpoint.z,.32));
 const p=grate.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const h=w.height(p.getX(i),p.getZ(i)),diff=p.getY(i)-h;
  assert.ok(Math.abs(diff-.055)<.00001||Math.abs(diff-.008)<.00001);
 }
});

test('black structural metal extends beyond Descente and all five winches share the original mesh',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true}),first=w.rooms[0],later=w.rooms[1];
 const trim=first.children.find(o=>o.name==='Creuset / trim');
 assert.ok(trim.material.color.r<.042&&trim.material.color.g<.046&&trim.material.color.b<.060);
 assert.ok(trim.material.metalness>.25);
 const ironFloor=first.children.find(o=>o.material?.name==='Descente · fer noir / floor');
 assert.ok(ironFloor?.material.map);
 assert.ok(first.children.some(o=>o.name==='Descente · caillebotis de fer noir'));
 assert.ok(first.children.some(o=>o.name==='Descente · diffuseurs bas'&&o.material.isMeshBasicMaterial));
 assert.ok(later.children.some(o=>o.material?.name?.includes('fer noir')));
 const wins=first.children.find(o=>o.name==='Descente · treuils de guidage');
 assert.ok(wins.isInstancedMesh);
 assert.equal(wins.count,5);
 assert.equal(wins.geometry.index.count/3*wins.count,5280);
 assert.ok(wins.geometry.attributes.position.count<3000);
});

test('all eight sectors share the black iron rule without coloring signal, water, or hot meshes',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 for(const room of w.rooms){
  const metals=[];room.traverse(o=>{if(o.isMesh&&/fer noir|tôle noire/.test(o.material?.name??''))metals.push(o);});
  assert.ok(metals.length>=3,room.name);
 }
 const ash=w.rooms[5].children.find(o=>o.name==='Passerelles · berges de basalte');
 const lava=w.rooms[3].children.find(o=>o.name==='Fonderie · rideau de coulée, impact et chenaux');
 const pillar=w.rooms[6].getObjectByName('Cendres | coeur rose');
 assert.equal(ash.material.metalness,.01);
 assert.ok(lava.material.isMeshBasicMaterial);
 assert.ok(pillar.material.emissive.getHex()>0);
 assert.ok(w.stats.metalKits>20);
 assert.ok(w.stats.metalKitBytesSaved>0);
});
test('all five Descente winches meet an iron support while remaining outside the grating',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true}),room=w.rooms[0];
 w.root.updateMatrixWorld(true);
 const winches=room.children.find(o=>o.name==='Descente · treuils de guidage'),steel=room.children.find(o=>o.name==='Creuset / steel'&&o.geometry.type==='BoxGeometry');
 const M=new T.Matrix4(),p=new T.Vector3(),ray=new T.Raycaster();
 for(let i=0;i<winches.count;i++){
  winches.getMatrixAt(i,M);p.setFromMatrixPosition(M);
  ray.set(p.clone().add(new T.Vector3(0,.01,0)),new T.Vector3(0,-1,0));ray.far=.05;
  assert.ok(ray.intersectObject(steel).length,i);
  assert.deepEqual(ray.intersectObject(room.children.find(o=>o.name==='Descente · caillebotis de fer noir')),[]);
 }
});

test('foundry has a continuous molten core and a cheaper static crust after cutoff',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 w.setGates(3);
 const pour=w.rooms[3].children.find(o=>o.name==='Fonderie · rideau de coulée, impact et chenaux');
 const hot=pour.material.map,im=hot.image;
 assert.equal(im.width,64);
 const core=[],rim=[];
 for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
  const g=im.data[(y*im.width+x)*4+1];
  if(x>im.width*.22&&x<im.width*.78)core.push(g);
  else if(x===0||x===im.width-1)rim.push(g);
 }
 assert.ok(core.every(g=>g>75));
 assert.ok(Math.max(...rim)<Math.min(...core));
 const p=w.hazardSample;
 w.update(1,3,{foundryActive:true});const activeOffset=hot.offset.y;
 w.update(3,3,{foundryActive:true});
 assert.notEqual(hot.offset.y,activeOffset);
 assert.ok(w.hazardAt(p.x,p.z));
 assert.equal(pour.geometry.drawRange.start,0);
 w.update(4,4,{foundryActive:false});
 const crust=pour.material.map,coldOffset=crust.offset.y;
 assert.notEqual(crust,hot);
 assert.ok(im.data.length+crust.image.data.length<96*128*4);
 assert.ok(!w.hazardAt(p.x,p.z));
 assert.equal(pour.geometry.drawRange.start,660);
 w.update(7,4,{foundryActive:false});
 assert.equal(crust.offset.y,coldOffset);
 w.update(8,3,{foundryActive:true});
 assert.equal(pour.material.map,hot);
 assert.equal(pour.geometry.drawRange.start,0);
});

test('foundry strips have welded elbows but retain three separate thermal routes',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const g=w.rooms[3].children.find(o=>o.name==='Fonderie · rideau de coulée, impact et chenaux').geometry;
 const owner=Array.from({length:g.attributes.position.count},(_,i)=>i);
 const root=n=>owner[n]===n?n:owner[n]=root(owner[n]);
 const ix=g.index;for(let i=0;i<ix.count;i+=3){
  const a=root(ix.getX(i)),b=root(ix.getX(i+1)),c=root(ix.getX(i+2));owner[b]=a;owner[c]=a;
 }
 const components=new Set(owner.map((_,n)=>root(n)));
 assert.equal(components.size,5);
 assert.ok(g.attributes.position.count<359);
 const source=fromImage(631,390),gap=fromImage(631,432);
 assert.ok(w.hazardAt(source.x,source.z));
 assert.ok(!w.hazardAt(gap.x,gap.z));
});

test('foundry impact sparks are compact, anchored and stop when the control cuts the flow',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const mesh=w.rooms[3].getObjectByName('Fonderie · étincelles à l’impact');
 const flow=w.rooms[3].getObjectByName('Fonderie · rideau de coulée, impact et chenaux');
 const p=mesh.geometry.attributes.position,colors=mesh.geometry.attributes.color;
 const center=mesh.geometry.boundingSphere.center;
 const base=new T.Vector3().fromBufferAttribute(flow.geometry.attributes.position,23*6);
 assert.ok(center.distanceTo(base)<.7);
 assert.equal(p.count,96);assert.equal(colors.count,p.count);
 assert.equal(mesh.material.depthTest,true);assert.equal(mesh.material.depthWrite,false);
 const initial=p.version;
 w.update(1,0,{foundryActive:true});
 assert.equal(p.version,initial);
 w.setGates(3);w.update(2,3,{foundryActive:true});
 assert.ok(p.version>initial);assert.equal(mesh.visible,true);
 assert.ok(p.array.every(Number.isFinite));
 assert.ok(p.array.some((value,j)=>j%3===1&&value>base.y+.35));
 const active=p.version;
 w.update(3,3,{foundryActive:false});
 assert.equal(mesh.visible,false);assert.equal(p.version,active);
 w.update(4,3,{foundryActive:true});
 assert.equal(mesh.visible,true);assert.ok(p.version>active);
});

test('foundry service lines are one textured static batch beyond the doors and at least above head height',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const pipes=w.rooms[3].getObjectByName('Fonderie · conduites, brides et ancrages');
 assert.ok(pipes?.isMesh&&pipes.material.map&&pipes.material.vertexColors);
 assert.equal(pipes.matrixAutoUpdate,false);
 const perimeterEnd=pipes.userData.machineLinks?.[0]?.start??pipes.geometry.index.count;
 assert.ok(perimeterEnd<8400);
 const p=pipes.geometry.attributes.position;
 for(let j=0;j<perimeterEnd;j++){
  const i=pipes.geometry.index.getX(j);
  const u=p.getZ(i)/scale+15,v=420-p.getX(i)/scale,y=p.getY(i);
  assert.ok(Number.isFinite(u+v+y)&&y>=2.08&&y<4.2);
  assert.ok(!(u>803&&Math.abs(v-422)<16),'far door stays clear');
  assert.ok(!(Math.abs(u-708)<17.5&&Math.abs(v-229)<14),'control entry stays clear');
 }
});

test('control racks are static and anchored, with distinct status and flow views in one texture',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const rack=w.rooms[4].getObjectByName('Contrôle · armoires et grilles');
 const status=w.rooms[4].getObjectByName('Contrôle · consoles / affichage');
 assert.ok(rack?.isMesh&&rack.material.map&&rack.material.vertexColors);
 assert.equal(rack.matrixAutoUpdate,false);
 // The overhead reinforcement raises the full bounding sphere. Measure
 // just the original cabinet shell when checking its contact with the floor.
 const g=rack.geometry, lower=new T.Box3(),sample=new T.Vector3();
 for(let j=0;j<rack.userData.machineLinks[0].start;j++){
  sample.fromBufferAttribute(g.attributes.position,g.index.getX(j));lower.expandByPoint(sample);
 }
 assert.ok(lower.min.y<.03&&lower.getCenter(sample).y<2.8);
 assert.ok(g.boundingSphere.center.y>lower.getCenter(sample).y);
 const info=status.material.map.image;
 assert.equal(info.width,256);assert.equal(info.height,64);
 const uv=status.geometry.attributes.uv;
 assert.ok(uv.getX(0)<.5&&uv.getX(36)>.5&&uv.getX(52)<.5);
 const i=128*4,j=i*2*34;
 assert.notDeepEqual(info.data.slice(j,j+i),info.data.slice(j+i,j+2*i));
 assert.equal(w.stations[4].nodes.length,3);
});

test('the casting deck has three real cutouts and the cold trench agrees with player footing',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[3],cut=room.getObjectByName('Fonderie · rigoles creusées');
 const floors=room.children.filter(o=>o.isMesh&&o.material?.name.endsWith(' / floor'));
 assert.ok(cut?.isMesh&&floors.length);
 const direction=new T.Vector3(0,-1,0),ray=new T.Raycaster();
 for(const [u,v] of [[589,324],[631,393],[630,467],[628,556]]){
  const spot=fromImage(u,v);
  ray.set(new T.Vector3(spot.x,2,spot.z),direction);
  assert.equal(ray.intersectObjects(floors).length,0,[u,v]);
  const hit=ray.intersectObject(cut)[0];
  assert.ok(hit&&hit.point.y<-.50,[u,v]);
  assert.ok(Math.abs(w.height(spot.x,spot.z)-hit.point.y)<1e-5,[u,v]);
  assert.ok(w.canWalk(spot.x,spot.z));
 }
 const gap=fromImage(631,431);
 ray.set(new T.Vector3(gap.x,2,gap.z),direction);
 assert.ok(ray.intersectObjects(floors).length);
 assert.equal(w.height(gap.x,gap.z),0);
});

test('all six ramp seams have a single supporting surface at the actual walking height',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const deck=w.rooms[5].children.filter(o=>o.isMesh&&(/ \/ walk$|^Passerelles · caillebotis$/.test(o.material?.name??'')));
 assert.equal(deck.length,2);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 const seamCenters=[
  [835,[254.5,422,507]],[1021,[296,422,507]]
 ];
 for(const [seam,tracks] of seamCenters)for(const track of tracks)
  for(const du of [-2.2,-1.3,-.74,.64,1.3,2.2])for(const dv of [-3.1,-.28,3.8]){
   const u=seam+du,v=track+dv,{x,z}=fromImage(u,v);
   assert.ok(w.canWalk(x,z,.1),[u,v]);
   ray.set(new T.Vector3(x,10,z),down);
   const hits=ray.intersectObjects(deck);
   assert.equal(hits.length,1,JSON.stringify({u,v,heights:hits.map(p=>p.point.y)}));
   assert.ok(Math.abs(hits[0].point.y-w.height(x,z))<.035,[u,v]);
  }
});

test('the arena vestibule has seated feet and leaves the original moving doorway and floor clear',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(6);
 for(let i=0;i<60;i++)w.update(i/60,6);
 assert.ok(w.gatePassable(5));
 w.root.updateMatrixWorld(true);
 const arch=w.rooms[6].getObjectByName('Arène · sas A07 et caniveaux');
 assert.ok(arch?.isMesh&&arch.material.map&&arch.material.vertexColors);
 assert.equal(arch.matrixAutoUpdate,false);
 assert.equal(w.stats.pointLights,8);
 const gate=w.gateBoxes[5],r=new T.Raycaster(),V=(x,y,z)=>new T.Vector3(x,y,z);
 for(const x of [-2.56,-1.7,0,1.7,2.56])for(const y of [.23,1.1,2.2,3.2,4.55]){
  r.set(V(gate.x+x,y,gate.z-1),V(0,0,1));r.far=9;
  assert.equal(r.intersectObject(arch).length,0,[x,y]);
 }
 r.set(V(gate.x+3.46,6,gate.z+2.7),V(0,-1,0));r.far=9;
 const contacts=r.intersectObject(arch);
 assert.ok(contacts.length&&contacts.some(p=>Math.abs(p.point.y)<.01));
});

test('black metal has shared satin wear channels while floors stay dim and signals stay untouched',()=>{
 const scene=new T.Scene(),w=buildCreusetWorld(T,scene,{low:true});
 const sas=w.rooms[6].getObjectByName('Arène · sas A07 et caniveaux');
 const bench=w.rooms[4].getObjectByName('Contrôle · armoires et grilles');
 const floor=w.rooms[6].children.find(o=>o.isMesh&&o.material?.name.endsWith(' / floor'));
 const liquid=w.rooms[3].getObjectByName('Fonderie · rideau de coulée, impact et chenaux');
 const screen=w.rooms[4].getObjectByName('Contrôle · consoles / affichage');
 const m=sas.material,p=m.roughnessMap.image.data;
 const rough=Array.from(p).filter((_,n)=>n%4===1),metal=Array.from(p).filter((_,n)=>n%4===2);
 assert.equal(m.roughnessMap,m.metalnessMap);
 assert.equal(m.roughnessMap,bench.material.roughnessMap);
 assert.equal(m.normalMap,bench.material.normalMap);
 assert.ok(Math.max(...rough)-Math.min(...rough)>65&&Math.max(...metal)-Math.min(...metal)>30);
 assert.ok(m.envMap===floor.material.envMap&&m.envMapIntensity>floor.material.envMapIntensity*4);
 assert.ok(floor.material.roughness>=.9&&floor.material.roughnessMap!==m.roughnessMap);
 assert.equal(screen.material.isMeshBasicMaterial,true);assert.equal(liquid.material.isMeshBasicMaterial,true);
 assert.equal(scene.environment,null);
 assert.equal(w.stats.pointLights,8);assert.ok(w.stats.satinMaterials>=16);assert.ok(w.stats.satinBytes<=40960);
});

test('the remaining black metal assemblies use the same satin and the arena cases stand on real skids',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const ref=w.rooms[6].getObjectByName('Arène · sas A07 et caniveaux').material.roughnessMap;
 for(const [i,n] of [[0,'Descente · ancrages'],[0,'Descente · treuils de guidage'],[0,'Descente · poste de secours'],[5,'Passerelles / appuis, pavois et puits']]){
  assert.equal(w.rooms[i].getObjectByName(n)?.material.roughnessMap,ref,n);
 }
 const furnace=w.rooms[3].getObjectByName('Fonderie · bascule et creuset');
 assert.equal(furnace.children[0].material.roughnessMap,ref);
 const stone=w.rooms[5].getObjectByName('Passerelles · berges de basalte');
 assert.notEqual(stone.material.roughnessMap,ref);
 const cargo=w.rooms[6].getObjectByName('Arène • caisses et stator');
 assert.equal(cargo.material.roughnessMap,ref);
 const {x,z}=fromImage(1192,403),r=new T.Raycaster(),up=new T.Vector3(0,1,0);r.far=.069;
 r.set(new T.Vector3(x,-.025,z),up);assert.equal(r.intersectObject(cargo).length,0);
 r.set(new T.Vector3(x-.94,-.025,z),up);assert.ok(r.intersectObject(cargo).length);
});

test('the exit cab statically seats its fittings and its indicator follows the real motor',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(7);w.root.updateMatrixWorld(true);
 const cabin=w.rooms[7].getObjectByName('Cabine encastrée');
 const lamp=w.rooms[7].getObjectByName('Sortie · diffuseurs et témoin d’ouverture');
 assert.ok(cabin?.isMesh&&cabin.matrixAutoUpdate===false);
 assert.equal(cabin.geometry.index.count/3,1036);
 assert.ok(lamp?.isMesh&&lamp.material.isMeshBasicMaterial);
 assert.equal(lamp.matrixAutoUpdate,false);
 assert.equal(w.stats.pointLights,8);
 const color=lamp.geometry.attributes.color,v=color.version,closed=color.array.slice();
 w.setArchiveLiftOpen(true);
 for(let i=1;i<=27;i++)w.update(i/60,7);
 assert.equal(color.version,v);
 for(let i=28;i<=105;i++)w.update(i/60,7);
 assert.equal(w.archiveLiftOpenness(),1);assert.equal(color.version,v+1);
 assert.notDeepEqual(color.array,closed);
 w.setArchiveLiftOpen(false);
 for(let i=106;i<=210;i++)w.update(i/60,7);
 assert.equal(w.archiveLiftOpenness(),0);assert.equal(color.version,v+2);
 assert.deepEqual(color.array,closed);
});

test('the backing shell is behind the finished lift interior and does not hide the indicator',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);w.setArchiveLiftOpen(true);
 for(let i=0;i<115;i++)w.update(i/50,8);
 w.root.updateMatrixWorld(true);
 const room=w.rooms[7],shaft=room.getObjectByName('Archives · Monte-charge'),p=shaft.position;
 const ray=new T.Raycaster(new T.Vector3(p.x,p.y+3.35,p.z-.25),new T.Vector3(0,0,1),0,3);
 const hits=ray.intersectObjects(room.children,true);
 assert.equal(hits[0]?.object.name,'Sortie · diffuseurs et témoin d’ouverture');
 assert.ok(hits.some(h=>h.object.name==='Cabine encastrée'));
});

test('the descent lamps fit the railing and their bake lights grating, not air below',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const room=w.rooms[0],grate=room.getObjectByName('Descente · caillebotis de fer noir');
 const housings=room.getObjectByName('Descente · veilleuses sur poteaux');
 const lenses=room.getObjectByName('Descente · diffuseurs bas');
 assert.ok(housings?.isMesh&&lenses?.isMesh&&housings.material.roughnessMap);
 assert.equal(lenses.geometry.index.count,36);
 assert.equal(grate.material.lightMap.image.data.byteLength,4096);
 assert.equal(grate.material.lightMap.channel,1);
 assert.equal(grate.geometry.attributes.uv1.count,grate.geometry.attributes.position.count);
 const yieldMap=grate.material.lightMap.image.data;
 assert.ok(yieldMap.some(v=>v>100));
 assert.ok(yieldMap.slice(0,64).every(x=>x===0));
 const p=lenses.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)-w.height(p.getX(i),p.getZ(i));
  assert.ok(y>.19&&y<.39,JSON.stringify({i,y}));
 }
 assert.equal(w.stats.pointLights,8);
});

test('the first sas surround leaves the moving gate and clearance across the ramp intact',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(1);
 for(let i=0;i<60;i++)w.update(i/60,1);
 assert.ok(w.gatePassable(0));w.root.updateMatrixWorld(true);
 const g=w.gateBoxes[0],shell=w.rooms[1].getObjectByName('Sécurité · linteau, coffrets et gaines');
 assert.ok(shell?.isMesh&&shell.material.roughnessMap);assert.equal(shell.matrixAutoUpdate,false);
 assert.equal(w.stats.pointLights,8);
 const r=new T.Raycaster(),into=new T.Vector3(-1,0,0);
 for(const side of [-4.02,-2,0,2,4.02])for(const h of [.26,.88,2.3,4.46]){
  r.set(new T.Vector3(g.x+1.4,g.y+h,g.z+side),into);r.far=4;
  assert.equal(r.intersectObject(shell).length,0,[side,h]);
 }
 r.set(new T.Vector3(g.x-.64,g.y+.40,g.z),new T.Vector3(0,-1,0));r.far=.8;
 const threshold=r.intersectObject(shell);
 assert.ok(threshold.length&&threshold[0].point.y-w.height(threshold[0].point.x,threshold[0].point.z)<.065);
});

test('both auxiliary security bays rest on the deck and share one reflective glazing batch',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(1);w.root.updateMatrixWorld(true);
 const room=w.rooms[1],bays=room.getObjectByName('Sécurité · guichets auxiliaires fixes');
 assert.equal(bays?.count,2);assert.equal(bays.matrixAutoUpdate,false);
 assert.ok(bays.material.map&&bays.material.roughnessMap);
 const glass=room.getObjectByName('Creuset / glass');
 assert.ok(glass?.isInstancedMesh&&glass.count>=8&&glass.material.transparent&&glass.material.envMap);
 assert.ok(glass.material.opacity<.25);
 const matrix=new T.Matrix4(),p=new T.Vector3(),ray=new T.Raycaster();
 for(let j=0;j<2;j++){
  bays.getMatrixAt(j,matrix);p.setFromMatrixPosition(matrix);
  assert.equal(p.y,0);
  // Detect both an anchored foot shell and the roof from the same vertical line.
  ray.set(new T.Vector3(p.x,4,p.z+1.25),new T.Vector3(0,-1,0));ray.far=4.02;
  const heights=ray.intersectObject(bays).map(h=>h.point.y);
  assert.ok(heights.some(y=>y<.015)&&heights.some(y=>y>2.65),[j,heights]);
 }
 assert.ok([w.stations[1].nodes[0],w.stations[1].alternate].every(p=>w.canWalk(p.x,p.z,.32)));
 assert.equal(w.stats.pointLights,8);
});

test('black brushed, turned and cast textures share a packed map without increasing the mobile budget',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const bay=w.rooms[1].getObjectByName('Sécurité · guichets auxiliaires fixes');
 const m=bay.material;
 const pipe=w.rooms[2].children.find(o=>o.material?.name.endsWith(' / tube'));
 const cast=w.rooms[1].children.find(o=>o.material?.name.endsWith(' / coal'));
 assert.equal(m.map.name,'Creuset · acier noir brossé');
 assert.match(pipe.material.map.name,/tourné$/);
 assert.match(cast.material.map.name,/moulé$/);
 assert.equal(m.normalMap,null);
 assert.equal(pipe.material.normalMap,null);
 assert.notEqual(pipe.material.map,m.map);
 assert.equal(pipe.material.roughnessMap,m.roughnessMap);
 assert.equal(cast.material.metalnessMap,m.metalnessMap);
 assert.ok(pipe.material.roughness<m.roughness&&m.roughness<cast.material.roughness);
 assert.ok(w.stats.turnedMaterials>1&&w.stats.castMaterials>1);
 assert.equal(w.stats.satinBytes,40960);
 for(const {map} of [m,pipe.material,cast.material]){
  const red=Array.from(map.image.data).filter((_,j)=>j%4===0);
  assert.ok(Math.max(...red)-Math.min(...red)>25);
  assert.ok(red.reduce((a,b)=>a+b)/red.length<160);
 }
});

test('the workshop jamb and its fittings stay outside the original gate throat',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);
 for(let i=0;i<60;i++)w.update(i/60,2);
 w.root.updateMatrixWorld(true);
 assert.ok(w.gatePassable(1));
 const q=w.gateBoxes[1],frame=w.rooms[2].getObjectByName('Assemblage · sas et coffrets latéraux');
 assert.ok(frame?.isMesh&&frame.material.roughnessMap);
 const r=new T.Raycaster(),into=new T.Vector3(0,0,1);r.far=4;
 for(const x of [-2.67,-1.7,0,1.7,2.67])for(const y of [.2,1.4,2.2,3.8,4.63]){
  r.set(new T.Vector3(q.x+x,q.y+y,q.z-1),into);
  assert.equal(r.intersectObject(frame).length,0,[x,y]);
 }
 assert.equal(w.stats.pointLights,8);
});

test('the original entry feed rises above the gate and the upper catwalk',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);w.root.updateMatrixWorld(true);
 const pipe=w.rooms[2].getObjectByName('Assemblage · conduite continue à quatre coudes');
 assert.ok(pipe);
 const {x,z}=fromImage(253,433),ray=new T.Raycaster(new T.Vector3(x,9,z),new T.Vector3(0,-1,0),0,8);
 const hits=ray.intersectObject(pipe);
 assert.ok(hits.length&&hits.every(p=>p.point.y>6.04),hits.map(p=>p.point.y));
 for(const y of [1.32,1.9,2.25,4.76,5.8]){
  ray.set(new T.Vector3(x,y,z-4),new T.Vector3(0,0,1));ray.far=8;
  assert.equal(ray.intersectObject(pipe).length,0,y);
 }
});

test('the workshop pipe rack seats its posts, meets the overhead feed, and leaves the original gate throat clear',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);
 for(let i=0;i<60;i++)w.update(i/60,2);
 w.root.updateMatrixWorld(true);
 const o=w.rooms[2].getObjectByName('Assemblage · portique de reprise et colliers');
 assert.ok(o?.isMesh&&o.matrixAutoUpdate===false&&o.material.roughnessMap);
 assert.ok(o.geometry.index.count/3<=1300);
 const b=o.position,ray=new T.Raycaster(),into=new T.Vector3(0,0,1),down=new T.Vector3(0,-1,0);
 for(const side of [-1,1]){
  const X=b.x+side*24*350/1505,Z=b.z+2.16;
  const foot=w.solids.find(s=>Math.abs(X-s.x)<.001&&Math.abs(Z-s.z)<.001);
  assert.ok(foot&&foot.hx<=.2&&foot.hz<=.2&&foot.y===0);
  ray.set(new T.Vector3(X,.36,Z),down);ray.far=.37;
  assert.ok(ray.intersectObject(o).some(t=>Math.abs(t.point.y)<.002));
  ray.set(new T.Vector3(b.x+side*2.58,8,b.z),down);ray.far=2;
  const ring=ray.intersectObject(o).map(t=>t.point.y);
  assert.ok(ring.some(y=>y>7.16&&y<7.28),ring);
 }
 assert.equal(w.stats.pointLights,8);assert.ok(w.gatePassable(1));
 const q=w.gateBoxes[1];
 for(const x of [-2.67,-1.7,0,1.7,2.67])for(const y of [.2,1.4,2.2,3.8,4.63]){
  ray.set(new T.Vector3(q.x+x,q.y+y,q.z-1),into);ray.far=8;
  assert.equal(ray.intersectObject(o).length,0,[x,y]);
 }
});

test('four continuous workshop elbows use a shared material and open only at the two original ends',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const o=w.rooms[2].getObjectByName('Assemblage · conduite continue à quatre coudes');
 const rack=w.rooms[2].getObjectByName('Assemblage · portique de reprise et colliers');
 assert.ok(o?.isMesh&&o.matrixAutoUpdate===false&&rack?.isMesh);
 const {position:p,normal:n}=o.geometry.attributes,ix=o.geometry.index;
 assert.equal(o.material.map.name,'Creuset · acier noir tourné');
 const bare=o.userData.originalIndexCount??ix.count;
 assert.ok(bare/3<=560);
 const verts=[],meshEdges=new Map();
 for(let j=0;j<p.count;j++){
  verts.push([p.getX(j),p.getY(j),p.getZ(j)].join(':'));
  assert.ok(Math.abs(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))-1)<.012);
 }
 for(let j=0;j<bare;j+=3){
  const tri=[ix.getX(j),ix.getX(j+1),ix.getX(j+2)];
  for(let k=0;k<3;k++){
   const key=[verts[tri[k]],verts[tri[(k+1)%3]]].sort().join('/');
   meshEdges.set(key,(meshEdges.get(key)||0)+1);
  }
 }
 const opened=[...meshEdges].filter(([,n])=>n===1);
 assert.equal(opened.length,20,'Only ten circumference edges on each of the two ends');
 assert.ok(![...meshEdges.values()].some(n=>n>2));
 const left=(433-570)*350/1505,right=(433-197)*350/1505;
 for(const [a] of opened)for(const v of a.split('/')){
  const x=Number(v.split(':')[0]);assert.ok(Math.min(Math.abs(x-left),Math.abs(x-right))<.002);
 }
 const ray=new T.Raycaster(),into=new T.Vector3(0,0,1);
 for(const sid of [-1,1]){
  ray.set(new T.Vector3(o.position.x+sid*2.58,6.64,o.position.z-1),into);ray.far=3;
  const h=ray.intersectObject(o);assert.ok(h.length&&Math.abs(h[0].point.z-o.position.z+.54)<.01);
 }
});

test('foundry buffer vessels use one mesh instance pair and keep the aisle clear',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[3],o=room.getObjectByName('Fonderie · cuves tampons à chemises');
 const link=room.getObjectByName('Fonderie · conduite d’équilibrage supérieure');
 assert.ok(o?.isInstancedMesh&&o.count===2&&o.matrixAutoUpdate===false&&link?.isMesh);
 assert.equal(o.material,link.material);assert.ok(o.material.roughnessMap);
 const p=link.geometry.attributes.position,y=Array.from({length:p.count},(_,i)=>p.getY(i));
 assert.ok(Math.min(...y)>5.7&&Math.max(...y)<6.65);
 const pts=[[745,539],[780,537]].map(([u,v])=>fromImage(u,v));
 for(const {x,z} of pts){
  const boxes=w.solids.filter(v=>Math.abs(v.x-x)<.001&&Math.abs(v.z-z)<2.6);
  assert.equal(boxes.length,5);assert.ok(boxes.some(s=>s.z===z&&s.hx===2.8));
  assert.ok(w.canWalk(x-3.85,z,.32));
 }
 const m={x:(pts[0].x+pts[1].x)/2,z:(pts[0].z+pts[1].z)/2};
 assert.ok(w.canWalk(m.x,m.z,.32));
 assert.ok(!w.solids.some(o=>Math.abs(m.x-o.x)<o.hx+.32&&Math.abs(m.z-o.z)<o.hz+.32));
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('both foundry trunnions seat on the deck and reach the original tilted vessel axis',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[3],o=room.getObjectByName('Fonderie · châssis et paliers du basculeur');
 const pot=room.getObjectByName('Fonderie · bascule et creuset');
 assert.ok(o?.isMesh&&o.matrixAutoUpdate===false&&o.material.roughnessMap);
 assert.ok(o.geometry.index.count/3<1500);
 assert.equal(pot.rotation.z,.51);
 assert.equal(o.position.x,pot.position.x);assert.equal(o.position.z,pot.position.z);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const side of [-1,1]){
  const z=o.position.z+side*4.68;
  ray.set(new T.Vector3(o.position.x+4.31,.45,z),down);ray.far=.46;
  assert.ok(ray.intersectObject(o).some(t=>Math.abs(t.point.y)<.002));
  ray.set(new T.Vector3(o.position.x,pot.position.y,pot.position.z+side*6.1),new T.Vector3(0,0,-side));ray.far=3;
  const steel=ray.intersectObject(o).map(t=>Math.abs(t.point.z-pot.position.z));
  const vessel=ray.intersectObject(pot.children[0]).map(t=>Math.abs(t.point.z-pot.position.z));
  assert.ok(Math.max(...steel)>5.39&&Math.min(...steel)<3.68);
  assert.ok(vessel.some(v=>v>Math.min(...steel)&&v<Math.max(...steel)),{steel,vessel});
 }
 assert.equal(w.stats.pointLights,8);assert.ok(w.hazardAt(w.hazardSample.x,w.hazardSample.z));
});

test('foundry edging stays at the floor line, does not bridge a hot channel, and shares its fixed mesh',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const o=w.rooms[3].getObjectByName('Fonderie · rigoles creusées');
 const {start,plates,fasteners}=o.userData.edging,p=o.geometry.attributes.position,ix=o.geometry.index;
 assert.ok(o.isMesh&&o.matrixAutoUpdate===false&&o.material.vertexColors);
 assert.ok(plates>16&&fasteners>5&&ix.count-start<=1700);
 const ys=Array.from({length:ix.count-start},(_,i)=>p.getY(ix.getX(start+i)));
 assert.ok(Math.max(...ys)<.023&&Math.min(...ys)>-.14);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const [u,v] of [[631,389],[630,466],[628,553]]){
  const q=fromImage(u,v);ray.set(new T.Vector3(q.x,2,q.z),down);ray.far=3;
  const h=ray.intersectObject(o);assert.ok(h.length&&Math.abs(h[0].point.y+.66)<.02,h.map(p=>p.point.y));
  assert.ok(Math.abs(w.height(q.x,q.z)+.66)<1e-8);
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('all eight sectors have paired wall services, aligned outside the player route',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 let mat=null,count=0;
 for(const [i,room] of w.rooms.entries()){
  const m=room.children.find(o=>o.name.startsWith('Parois ·'));
  assert.ok(m?.isMesh&&m.matrixAutoUpdate===false&&m.material.roughnessMap,room.name);
  if(mat)assert.equal(m.material,mat);else mat=m.material;
  const {wallAnchors:anchors,cableRuns}=m.userData,p=m.geometry.attributes.position,ix=m.geometry.index;
  const wallVertices=new Set();
  // The fixed foundry guides are a welded part of this batch but are not wall services.
  const builtIn=m.userData.descentSeatIndex??m.userData.auxiliaryBaseIndex??m.userData.ravineRetainers?.start??m.userData.foundryFrame?.start??ix.count;
  for(let k=0;k<builtIn;k++)if(!cableRuns.some(r=>k>=r.start&&k<r.end))wallVertices.add(ix.getX(k));
  assert.equal(anchors.length,2);
  for(const a of anchors){
   for(const gate of w.gateBoxes)assert.ok(Math.hypot((420-a.v)*350/1505-gate.x,(a.u-15)*350/1505-gate.z)>2.62,[i,a,gate]);
  }
  for(const j of wallVertices){
   const u=p.getZ(j)/(350/1505)+15,v=420-p.getX(j)/(350/1505);
   const fit=anchors.some(a=>{
    const z=((u-a.u)*a.nx+(v-a.v)*a.ny)*350/1505;
    const x=((u-a.u)*a.tx+(v-a.v)*a.ty)*350/1505;
    return z>.590&&z<.749&&Math.abs(x)<1.36;
   });
   assert.ok(fit,[i,u,v]);
  }
  count+=builtIn/3-cableRuns.reduce((s,r)=>s+(r.end-r.start)/3,0);
 }
 assert.ok(count<6200,count);assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('all seven canopies stay above the crossing and clear the whole sliding leaf sweep',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);w.root.updateMatrixWorld(true);
 let n=0;
 for(const [i,door] of w.gateBoxes.entries()){
  const m=w.rooms[i].children.find(o=>o.userData.canopy);
  assert.ok(m?.isMesh&&m.matrixAutoUpdate===false,i);
  const {start,near,reach,half}=m.userData.canopy,ix=m.geometry.index,p=m.geometry.attributes.position;
  assert.ok(near>=.55&&reach>1.5&&half>2.65);
  n+=(ix.count-start)/3;
  for(let j=start;j<ix.count;j++){
   const k=ix.getX(j),X=p.getX(k)-door.x,Z=p.getZ(k)-door.z,Y=p.getY(k);
   const length=door.hx>door.hz?Z:X;
   assert.ok(Math.abs(length)>=.54&&Math.abs(length)<=reach+.012,[i,length]);
   assert.ok(Y>door.y+4.78,Y);
  }
  w.setOverview(true);assert.equal(m.visible,false);
  w.setOverview(false);assert.equal(m.visible,true);
 }
 assert.ok(n>1200&&n<3200,n);
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('all eight large ceilings share the compact assembled sheet, with relief and no new lights',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);w.root.updateMatrixWorld(true);
 let map=null;
 for(let i=0;i<8;i++){
  const m=w.rooms[i].children.find(o=>o.userData.roofFinish);
  assert.ok(m?.isMesh&&m.matrixAutoUpdate===false,i);
  if(map)assert.equal(m.material.map,map);else map=m.material.map;
  assert.ok(!m.material.roughnessMap&&!m.material.metalnessMap&&m.material.envMap&&m.material.roughness>.70);
  assert.equal(m.userData.roofFinish.texels,4096);
  w.setOverview(true);assert.equal(m.visible,false);
  w.setOverview(false);assert.equal(m.visible,true);
 }
 assert.equal(map.name,'Creuset · cassettes noires à plis et joints');
 const red=Array.from(map.image.data).filter((_,j)=>j%4===0);
 assert.equal(map.image.data.byteLength,16384);
 assert.ok(Math.max(...red)-Math.min(...red)>70);
 assert.ok(red.filter(v=>v<85).length>20&&red.filter(v=>v>155).length>20);
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('four inner arena feeds are distinct, fixed to the rim and stay above the regular route',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);w.root.updateMatrixWorld(true);
 const room=w.rooms[6],pipes=room.getObjectByName('Arène · quatre conduites de ceinture');
 assert.ok(pipes?.isMesh&&pipes.matrixAutoUpdate===false&&pipes.material.roughnessMap);
 assert.match(pipes.material.map.name,/tourné$/);
 assert.equal(pipes.userData.arenaConduits.length,4);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),P=pipes.geometry.attributes.position;
 const IX=pipes.geometry.index;assert.ok(IX.count/3<3000,IX.count/3);
 for(const a of pipes.userData.arenaConduits){
  const q=fromImage(a.u,a.v);
  assert.ok(w.stageContains(6,q.x,q.z));
  assert.ok(Math.hypot((a.u-1236),(a.v-378)/1.08)>130);
  assert.ok(a.y>4.8);
  ray.set(new T.Vector3(q.x-a.direction.x*.20,7,q.z-a.direction.z*.20),down);ray.far=3;
  const hits=ray.intersectObject(pipes);assert.ok(hits.length&&hits.every(v=>v.point.y>4.14),hits.map(v=>v.point.y));
 }
 for(let i=0;i<P.count;i++)assert.ok(Number.isFinite(P.getX(i)+P.getY(i)+P.getZ(i)));
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('all sixteen service runs join their housing, stay on the wall and stop short of gates',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});let cables=0,runs=0,total=0;
 for(const [i,room] of w.rooms.entries()){
  const m=room.children.find(o=>o.userData.cableRuns);
  const a=m?.userData.wallAnchors||[],r=m?.userData.cableRuns||[],p=m.geometry.attributes.position,ix=m.geometry.index;
  assert.equal(r.length,2,i);
  for(const [j,l] of r.entries()){
   assert.ok(l.cables>=2&&l.rails>=1&&l.length>=1.35&&l.length<=a[j].runLength,i);
   for(let k=l.start;k<l.originalEnd;k++){
    const id=ix.getX(k),X=p.getX(id),Z=p.getZ(id),u=Z/(350/1505)+15,v=420-X/(350/1505);
    const depth=((u-a[j].u)*a[j].nx+(v-a[j].v)*a[j].ny)*350/1505;
    assert.ok(depth>.59&&depth<.822,[i,depth]);
    assert.ok(w.gateBoxes.every(g=>Math.hypot(X-g.x,Z-g.z)>Math.max(g.hx,g.hz)+.71),[i,u,v]);
   }
   cables+=l.cables;runs++;total+=(l.originalEnd-l.start)/3;
  }
 }
 assert.equal(runs,16);assert.equal(cables,32);assert.ok(total<4100,total);
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('secondary wall ducts stay clear of gates and utility pipes follow all three bridge undersides',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});let branches=0,tris=0;
 for(const [i,room] of w.rooms.entries()){
  const m=room.children.find(o=>o.userData.cableRuns),{cableRuns,wallAnchors}=m.userData;
  const {geometry:g}=m,p=g.attributes.position,ix=g.index;
  for(const [j,l] of cableRuns.entries()){
   assert.deepEqual(l.branches.map(b=>b.kind),['goulotte','tuyau','gaine souple'],[i,j,l]);
   const a=wallAnchors[j];
   assert.equal(l.branches[0].start,l.originalEnd);
   assert.equal(l.branches.at(-1).end,l.end);
   for(const b of l.branches){
    branches++;tris+=(b.end-b.start)/3;
    for(let k=b.start;k<b.end;k++){
     const id=ix.getX(k),x=p.getX(id),z=p.getZ(id),u=z/(350/1505)+15,v=420-x/(350/1505);
     const depth=((u-a.u)*a.nx+(v-a.v)*a.ny)*350/1505;
     assert.ok(depth>.58&&depth<1.035,[i,depth]);
     assert.ok(p.getY(id)>=w.height(x,z)+1.55,[i,p.getY(id),w.height(x,z)]);
     assert.ok(w.gateBoxes.every(g=>Math.hypot(x-g.x,z-g.z)>Math.max(g.hx,g.hz)+.71),[i,u,v]);
    }
   }
  }
 }
 assert.equal(branches,48);assert.ok(tris<5500,tris);
 const utility=w.rooms[5].userData.bridgeUtility,level=(i,u)=>[6,0,-6][i]*Math.max(0,Math.min(1,(u-813)/38,(1041-u)/38));
 for(let i=0;i<3;i++)for(const offset of [-2.55,2.65]){
  const segments=utility.filter(s=>s.lane===i&&s.offset===offset);
  assert.equal(segments[0].u[0],835);assert.equal(segments.at(-1).u[1],1021);
  for(const [j,s] of segments.entries()){
   if(j)assert.equal(segments[j-1].u[1],s.u[0]);
   for(const t of [0,.5,1]){
    const u=s.u[0]+(s.u[1]-s.u[0])*t,h=s.bottom[0]+(s.bottom[1]-s.bottom[0])*t+s.r;
    assert.ok(h<level(i,u)-.26,[i,u,h]);
   }
  }
 }
});

test('machine feeds connect to the existing tank/header and five cabinet tops, without new light or collision',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const tank=w.rooms[3].getObjectByName('Fonderie · cuves tampons à chemises');
 const header=w.rooms[3].getObjectByName('Fonderie · conduite d’équilibrage supérieure');
 const fittings=w.rooms[3].getObjectByName('Fonderie · conduites, brides et ancrages');
 const cabinets=w.rooms[4].getObjectByName('Contrôle · armoires et grilles');
 const tri=new T.Triangle(),p=new T.Vector3(),v=new T.Vector3(),mx=new T.Matrix4(),mm=new T.Matrix4();
 function distPoint(q,o,indexLimit=o.geometry.index.count){
  const g=o.geometry,where=g.attributes.position,limit=Math.min(indexLimit,g.index.count);let best=Infinity;
  for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
   if(o.isInstancedMesh){o.getMatrixAt(n,mx);mm.multiplyMatrices(o.matrixWorld,mx);}
   else mm.copy(o.matrixWorld);
   for(let j=0;j<limit;j+=3){
    for(const [t,a] of [tri.a,tri.b,tri.c].entries())a.fromBufferAttribute(where,g.index.getX(j+t)).applyMatrix4(mm);
    tri.closestPointToPoint(q,v);best=Math.min(best,v.distanceTo(q));
   }
  }
  return best;
 }
 const [departure,back]=fittings.userData.machineLinks;
 assert.ok(distPoint(p.fromArray(departure.from),header)<.255,'collecteur existant');
 assert.ok(distPoint(p.fromArray(back.from),tank)<.15,'tubulure de la seconde cuve');
 for(const a of [departure,back]){
  const d=distPoint(p.fromArray(a.to),fittings,departure.start);
  assert.ok(d<.12,['réseau acier de la fonderie',a.name,d]);
 }
 const risers=cabinets.userData.machineLinks.filter(a=>a.name.startsWith('alimentation'));
 assert.equal(risers.length,5);
 for(const a of risers){
  const d=distPoint(p.fromArray(a.to),cabinets,cabinets.userData.machineLinks[0].start);
  assert.ok(d<.11,[a.name,d]);
 }
 for(const o of [fittings,cabinets]){
  const g=o.geometry;
  for(const a of o.userData.machineLinks)for(let k=a.start;k<a.end;k++){
   p.fromBufferAttribute(g.attributes.position,g.index.getX(k));
   assert.ok(p.y>2.42&&w.gateBoxes.every(g=>Math.hypot(p.x-g.x,p.z-g.z)>Math.max(g.hx,g.hz)+.71),a.name);
   assert.ok(Number.isFinite(p.x+p.y+p.z));
   const id=g.index.getX(k),uv=g.attributes.uv,tint=g.attributes.color;
   assert.ok(Number.isFinite(uv.getX(id)+uv.getY(id))&&tint.getX(id)>.5,a.name);
  }
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('the two raised workshop feedthroughs meet their old ends and mount to the authored walls',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[2],o=room.getObjectByName('Assemblage · conduite continue à quatre coudes');
 const G=o.geometry,{position:p,normal:n,uv}=G.attributes,I=G.index;
 const {originalIndexCount:base,terminations:parts}=o.userData;
 assert.equal(parts.length,2);assert.equal(base,parts[0][0]);
 assert.ok((I.count-base)/3<1600);
 const at=i=>new T.Vector3().fromBufferAttribute(p,i);
 const core=new Set();
 for(let j=0;j<base;j++){const v=at(I.getX(j));core.add(v.toArray().join(':'));}
 const ray=new T.Raycaster();ray.far=5;
 for(const [k,[start,side,origin,throat,top,mount,slope,wallV]] of parts.entries()){
  let seam=new Set();
  for(let j=start;j<(parts[k+1]?.[0]??I.count);j++){
   const h=I.getX(j),v=at(h);
   assert.ok(Number.isFinite(uv.getX(h)+uv.getY(h)));
   assert.ok(Math.abs(Math.hypot(n.getX(h),n.getY(h),n.getZ(h))-1)<.021);
   if(Math.abs(v.x-origin)<.002&&v.y<2.46)seam.add(v.toArray().join(':'));
   const v1=v.clone().add(o.position);
   assert.ok(w.gateBoxes.every(g=>Math.hypot(v1.x-g.x,v1.z-g.z)>Math.max(g.hx,g.hz)+.71));
  }
  assert.equal(seam.size,10,[side,'bague du tuyau d’origine']);
  assert.ok([...seam].every(v=>core.has(v)),[side,'joint sans jour']);
  const run=o.position.x+origin+side*3.48;
  ray.set(new T.Vector3(run,6,o.position.z),new T.Vector3(0,-1,0));
  const clearance=ray.intersectObject(o).map(h=>h.point.y);
  assert.ok(clearance.length&&clearance.every(y=>y>3.21),[side,clearance]);
  const boundary=fromImage(253,wallV);
  assert.ok(!w.canWalk(boundary.x,boundary.z,.32));
  const insideX=o.position.x+mount-side*1.52;
  ray.set(new T.Vector3(insideX,top+.61,o.position.z),new T.Vector3(side,0,0));
  const h=ray.intersectObject(o)[0];assert.ok(h&&Math.abs(h.point.x-(o.position.x+mount))<1.10,[side,insideX,h?.point.x]);
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('maintenance hardware is textured, seated in the inert cell and clear of rollers',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[2],o=room.getObjectByName('Assemblage · châssis inerte et berceau');
 const {geometry:g,position:origin}=o,{maintenanceKit:parts,originalIndexCount:bare}=o.userData;
 const {position:p,normal:n,uv,color}=g.attributes,ix=g.index;
 assert.equal(parts.length,4);assert.equal(parts[0].start,bare);assert.equal(parts.at(-1).end,ix.count);
 assert.ok((ix.count-bare)/3<=1200);
 const old=new T.Box3(),item=new T.Box3(),V=new T.Vector3(),Q=new T.Vector3();
 for(let j=0;j<bare;j++)old.expandByPoint(V.fromBufferAttribute(p,ix.getX(j)));
 for(const {start,end,name} of parts){
  item.makeEmpty();
  for(let j=start;j<end;j++){
   const h=ix.getX(j);V.fromBufferAttribute(p,h);item.expandByPoint(V);
   assert.ok(Number.isFinite(uv.getX(h)+uv.getY(h)+color.getX(h)));
   assert.ok(Math.abs(Math.hypot(n.getX(h),n.getY(h),n.getZ(h))-1)<.01);
   assert.ok(V.z+origin.z>fromImage(350.8,319).z+2,name);
  }
  assert.ok(old.containsBox(item),name);
 }
 assert.equal(o.matrixAutoUpdate,false);
 assert.ok(o.material.map&&o.material.roughnessMap);
 // Both lower brackets wrap the existing crossmember, not a second floating base.
 function near(P,lo,hi){
  let d=Infinity;const t=new T.Triangle();
  for(let k=lo;k<hi;k+=3){
   [t.a,t.b,t.c].forEach((a,i)=>a.fromBufferAttribute(p,ix.getX(k+i)));
   t.closestPointToPoint(P,Q);d=Math.min(d,Q.distanceTo(P));
  }
  return d;
 }
 for(const x of [-3.23,3.18]){
  assert.ok(near(new T.Vector3(x,.655,-1.43),0,bare)<.01);
  assert.ok(near(new T.Vector3(x,.620,-1.44),parts[0].start,parts[0].end)<.015);
 }
 assert.ok(near(new T.Vector3(-3.20,1.76,-1.98),0,bare)<.016);
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('all six Security booth facades share fixed trim and retain clear glazing and side lanes',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[1],o=room.getObjectByName('Sécurité · guichets blindés'),g=o.geometry;
 const {facadeKit:parts,originalIndexCount:bare}=o.userData,{position:p,normal,uv,color}=g.attributes,ix=g.index;
 assert.equal(parts.length,5);assert.equal(parts[0].start,bare);assert.equal(parts.at(-1).end,ix.count);
 assert.ok((ix.count-bare)/3<240);
 const old=new T.Box3(),item=new T.Box3(),v=new T.Vector3();
 for(let j=0;j<bare;j++)old.expandByPoint(v.fromBufferAttribute(p,ix.getX(j)));
 for(const {start,end,name} of parts){
  item.makeEmpty();
  for(let j=start;j<end;j++){
   const k=ix.getX(j);v.fromBufferAttribute(p,k);item.expandByPoint(v);
   assert.ok(Number.isFinite(uv.getX(k)+uv.getY(k)+color.getX(k)));
   assert.ok(Math.abs(Math.hypot(normal.getX(k),normal.getY(k),normal.getZ(k))-1)<.01);
   assert.ok(v.y<1.63||v.y>2.508,[name,'glazing clear',v.y]);
  }
  assert.ok(old.containsBox(item),name);
 }
 assert.equal(o.count,6);assert.ok(o.material.map&&o.material.roughnessMap);
 const origin=new T.Vector3(),matrix=new T.Matrix4(),ray=new T.Raycaster();
 for(let n=0;n<o.count;n++){
  o.getMatrixAt(n,matrix);origin.setFromMatrixPosition(matrix);
  for(const z of [-1.52,1.52]){
   ray.set(new T.Vector3(origin.x-1.6,origin.y+1.27,origin.z+z),new T.Vector3(1,0,0));ray.far=2.95;
   assert.ok(!ray.intersectObject(o).some(t=>t.instanceId===n),[n,z]);
  }
  for(const [y,z] of [[2.66,.35],[1.45,-.14],[1.28,.815],[.93,-.7]]){
   ray.set(new T.Vector3(origin.x-1.6,origin.y+y,origin.z+z),new T.Vector3(1,0,0));ray.far=1.6;
   const hit=ray.intersectObject(o).find(t=>t.instanceId===n);
   assert.ok(hit&&hit.faceIndex*3>=bare,[n,y,z,hit?.faceIndex]);
  }
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('auxiliary bays serve distinct roles without changing the existing glass or passage footprint',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.root.updateMatrixWorld(true);
 const room=w.rooms[1],bays=room.getObjectByName('Sécurité · guichets auxiliaires fixes'),m=room.children.find(o=>o.userData.auxiliaryRoles);
 assert.equal(bays.count,2);assert.ok(m.material.roughnessMap&&!m.matrixAutoUpdate);
 const roles=m.userData.auxiliaryRoles,{position:p,uv,normal}=m.geometry.attributes,ix=m.geometry.index;
 assert.deepEqual(roles.map(v=>v.name),['Distribution de pièces','Diagnostic']);
 const a=new T.Matrix4(),v=new T.Vector3(),ray=new T.Raycaster();
 for(const [j,r] of roles.entries()){
  const [X,Y,Z]=r.origin;bays.getMatrixAt(j,a);
  assert.ok(new T.Vector3().setFromMatrixPosition(a).distanceTo(new T.Vector3(...r.origin))<.000003);
  assert.equal(r.parts.length,4);assert.ok((r.end-r.start)/3<=450);
  for(let i=r.start;i<r.end;i++){
   const k=ix.getX(i);v.fromBufferAttribute(p,k);
   const y=v.y-Y,z=v.z-Z,x=v.x-X;
   assert.ok(Math.abs(z)<1.50&&x>-.076&&x<1.005,[r.name,z,x]);
   assert.ok(y<1.53||y>2.508,[r.name,y]);
   assert.ok(Number.isFinite(uv.getX(k)+uv.getY(k)+normal.getZ(k)));
   assert.ok(w.gateBoxes.every(g=>Math.hypot(v.x-g.x,v.z-g.z)>Math.max(g.hx,g.hz)+.71));
  }
  const front=new T.Vector3(X+1.6,Y+1.096,Z+(j?-.34:.0));
  ray.set(front,new T.Vector3(-1,0,0));ray.far=1.6;
  const h=ray.intersectObject(m).find(t=>t.faceIndex*3>=r.start&&t.faceIndex*3<r.end);
  assert.ok(h&&h.point.x>X+.34,r.name);
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('the Security to Workshop transition names both destinations without narrowing the gate',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(2);
 for(let i=0;i<60;i++)w.update(i/60,2);
 w.root.updateMatrixWorld(true);
 const o=w.rooms[2].getObjectByName('Assemblage · sas et coffrets latéraux'),g=o.geometry;
 assert.equal(o.matrixAutoUpdate,false);assert.ok(w.gatePassable(1));
 const {originalIndexCount:bare,transitionStyles:style}=o.userData,{position:p,uv,normal}=g.attributes,ix=g.index;
 assert.equal(style.length,4);assert.equal(style[0].start,bare);assert.equal(style.at(-1).end,ix.count);
 assert.ok(style[0].name.endsWith('ASSEMBLAGE')&&style[2].name.endsWith('SECURITE'));
 assert.ok((ix.count-bare)/3<=940);
 const ray=new T.Raycaster(),origin=o.position;
 for(const d of [-1,1]){
  const dir=new T.Vector3(0,0,-d);
  for(const x of [-2.7,-.5,0,.5,2.7])for(const y of [.23,1.8,4.62]){
   ray.set(new T.Vector3(origin.x+x,origin.y+y,origin.z+d*2.7),dir);ray.far=5.4;
   assert.equal(ray.intersectObject(o).length,0,[d,x,y]);
  }
  ray.set(new T.Vector3(origin.x+.17,origin.y+5.25,origin.z+d*2.7),dir);ray.far=3.0;
  const hit=ray.intersectObject(o)[0];assert.ok(hit&&hit.faceIndex*3>=bare,[d,hit?.faceIndex]);
 }
 for(let j=bare;j<ix.count;j++){
  const n=ix.getX(j),x=p.getX(n),y=p.getY(n);
  assert.ok(y>4.92||Math.abs(x)>2.98,[x,y]);
  assert.ok(Number.isFinite(uv.getY(n)+normal.getZ(n)));
 }
 const box=w.gateBoxes[1];
 for(const x of [-2,0,2])for(const y of [.65,1.35,2.4,3.24,4.52]){
  ray.set(new T.Vector3(box.x+x,y,box.z-2.2),new T.Vector3(0,0,1));ray.far=5.1;
  const visible=ray.intersectObjects([w.rooms[1],w.rooms[2]],true).filter(hit=>hit.object.visible);
  assert.equal(visible.length,0,[x,y,visible.map(h=>h.object.name)]);
 }
 assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,40960);
});

test('the three Foundry passages have clear sight lines and keep their original collision widths',()=>{
 for(const low of [true,false]){
  const w=buildCreusetWorld(T,new T.Scene(),{low});w.setGates(8);
  for(let i=1;i<=180;i++)w.update(i/60,3);
  w.root.updateMatrixWorld(true);
  assert.deepEqual(w.thresholdInspection,{foundryServicePiecesRemoved:5,bridgeWallFaces:2,raisedBanks:3,approachCabinetsRemoved:2});
  const ray=new T.Raycaster(),p=new T.Vector3(),axis=new T.Vector3();
  const neighbours=w.rooms.slice(2,6);
  for(const [i,laterals,heights] of [
   [2,[-1.2,-.6,0,.6,1.2],[.35,1.35,2.4,3.55]],
   [3,[-2.4,-1.2,0,1.2,2.4],[.35,1.35,2.4,3.55,4.52]],
   [4,[-2.4,-1.8,-1.2,-.6,0,.6,1.2,1.8,2.4],[.35,1.35,2.4,3.55,4.52]]
  ]){
   assert.ok(w.gatePassable(i));
   const g=w.gateBoxes[i],side=i===3;
   assert.ok(Math.abs((side?g.hz:g.hx)-(350/1505)*(side?17.5:12))<.001);
   for(const a of laterals)for(const y of heights){
    p.set(g.x+(side?-3:a),g.y+y,g.z+(side?a:-8));axis.set(side?1:0,0,side?0:1);
    ray.set(p,axis);ray.far=side?6:14;
    const hits=ray.intersectObjects(neighbours,true).filter(h=>h.object.visible);
    assert.deepEqual(hits.map(h=>h.object.name),[],{low,i,a,y});
   }
  }
  assert.equal(w.stats.pointLights,8);assert.equal(w.solids.length,68);
 }
});

test('the last two gate approaches remain open while the plan keeps three crossings, the arena ring, and the lift',()=>{
 for(const low of [true,false]){
  const w=buildCreusetWorld(T,new T.Scene(),{low});w.setGates(8);
  for(let i=1;i<=180;i++)w.update(i/60,6);
  w.root.updateMatrixWorld(true);
  const a=w.finishInspection;assert.ok(a.arenaWallFaces>=2&&a.arenaRingSectionsCut>=4);
  assert.equal(a.exitWallFaces,1);assert.equal(a.crownLights,9);
  assert.equal(a.bridgeEdgeHardware,6);assert.equal(a.exitEdgeHardware,2);
  assert.equal(w.bridgeTracks.length,3);assert.equal(w.solids.length,68);
  assert.equal(w.stats.pointLights,8);assert.equal(w.stats.satinBytes,low?40960:229376);
  const ray=new T.Raycaster(),p=new T.Vector3(),axis=new T.Vector3(0,0,1),rooms=w.rooms.slice(5,8);
  for(const i of [5,6]){
   assert.ok(w.gatePassable(i));
   const g=w.gateBoxes[i];
   for(const side of [-2.4,-1.7,-.85,0,.85,1.7,2.4])for(const h of [.35,1.35,2.4,3.55,4.52]){
    p.set(g.x+side,g.y+h,g.z-8);ray.set(p,axis);ray.far=14;
    const blocking=ray.intersectObjects(rooms,true).filter(hit=>hit.object.visible&&
     // A horizontal ray through a grade change is expected to touch the
     // walking surface. Only the exact registered skin (within 21 mm)
     // and the base terrain may be exempted, never stanchions or hardware.
     !(i===6&&hit.object.parent===w.rooms[7]&&(
       hit.object.material?.name.endsWith(' / floor')&&
       Math.abs(hit.point.y-w.height(hit.point.x,hit.point.z))<.09||
       hit.object.name==='Remontée · cassettes antidérapantes affleurantes'&&
       Math.abs(hit.point.y-w.height(hit.point.x,hit.point.z))<.021)));
    assert.deepEqual(blocking.map(hit=>hit.object.name),[],{low,i,side,h});
   }
  }
 }
});

test('bridge mist is a single static pass beneath the crossing, without lights or cover',()=>{
 const scene=new T.Scene(),w=buildCreusetWorld(T,scene,{low:true});
 const fog=w.rooms[5].getObjectByName('Passerelles · chaleur et brume sous les trois travées');
 assert.ok(fog&&fog.material.transparent&&!fog.material.depthWrite);
 assert.equal(w.bridgeAtmosphere.draw,1);
 assert.equal(w.bridgeAtmosphere.wisps,9);
 assert.equal(w.bridgeAtmosphere.textureBytes,4096);
 assert.equal(fog.geometry.index.count,108);
 assert.equal(w.stats.pointLights,8);
 const p=fog.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),x=p.getX(i);
  if(w.canWalk(x,z,.55))assert.ok(p.getY(i)<w.height(x,z)-.35);
 }
});

test('all three spans show one cutout black-steel grating while both landings remain solid',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const grids=w.rooms.flatMap(r=>r.children.filter(o=>o.material?.name==='Passerelles · caillebotis'));
 assert.equal(grids.length,1);assert.ok(w.rooms[5].children.includes(grids[0]));
 const {material:m,geometry:g}=grids[0];
 const alpha=m.map.image.data.filter((_,i)=>i%4===3);
 assert.ok(alpha.includes(0)&&alpha.includes(255)&&m.alphaTest>0&&!m.transparent);
 assert.ok(g.attributes.position.array.every(Number.isFinite));
 assert.equal(w.bridgeGrate.spans,3);
 assert.equal(w.bridgeGrate.bolts,12);
 assert.ok(w.bridgeGrate.railSections<w.bridgeGrate.oldRailSections);
 for(const p of w.bridgeTracks)assert.ok(w.canWalk(p.x,p.z,.55));
 assert.ok(w.rooms[5].children.some(o=>o.material?.name.endsWith('/ walk')&&o.material.alphaTest===0));
});

test('Descent rock is an indexed dressing outside the gate throat and leaves the checkpoint intact',()=>{
 for(const low of [true,false]){
  const w=buildCreusetWorld(T,new T.Scene(),{low});w.root.updateMatrixWorld(true);
  const o=w.rooms[0].getObjectByName('Descente · coupe de roche stratifiée');
  assert.ok(o?.geometry.index&&o.material.map&&o.material.vertexColors);
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(w.descentRock.panels>200);
  assert.equal(w.descentRock.draw,1);
  assert.ok(w.canWalk(w.checkpoint.x,w.checkpoint.z,.55));
  assert.equal(w.height(w.checkpoint.x,w.checkpoint.z),w.checkpoint.y);
  const g=w.gateBoxes[0],r=new T.Raycaster(new T.Vector3(g.x+2,g.y+1.4,g.z),new T.Vector3(-1,0,0),0,4);
  assert.equal(r.intersectObject(o).length,0);
 }
});

test('the first sas uses one rigid leaf, opens to the original height and clears both approaches',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const {mesh,draw}=w.descentGate,box=w.gateBoxes[0],r=new T.Raycaster();
 assert.equal(draw,1);assert.equal(mesh.parent.children.length,1);
 function intersects(side,offset){
  w.root.updateMatrixWorld(true);
  r.set(new T.Vector3(box.x+side*2,box.y+1.35,box.z+offset),new T.Vector3(-side,0,0));
  r.far=4;return r.intersectObject(mesh).length;
 }
 for(const s of [-1,1])for(const z of [-3,0,3])assert.ok(intersects(s,z)>0);
 w.setGates(1);for(let n=1;n<=120;n++)w.update(n/60,0);
 assert.ok(w.gatePassable(0));assert.ok(Math.abs(mesh.parent.position.y-box.y-5)<.00025);
 for(const s of [-1,1])for(const z of [-3,0,3])assert.equal(intersects(s,z),0);
});

test('the vented workshop door and the foundry shield lift without reducing either throat',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 assert.equal(w.transferGates[1].ducts,4);
 assert.equal(w.transferGates[2].shieldPlates,18);
 const r=new T.Raycaster();
 for(const i of [1,2]){
  const {mesh,draw}=w.transferGates[i],b=w.gateBoxes[i];
  assert.equal(draw,1);assert.equal(mesh.parent.children.length,1);
  const hit=()=>{w.root.updateMatrixWorld(true);r.set(new T.Vector3(b.x,b.y+1.35,b.z-3),new T.Vector3(0,0,1));r.far=6;return r.intersectObject(mesh).length;};
  assert.ok(hit()>0);
  w.setGates(i+1);for(let n=1;n<=100;n++)w.update(i*5+n/60,i);
  assert.ok(w.gatePassable(i));assert.equal(hit(),0);
 }
});

test('the maintenance door and bridge heat screen travel through their original perpendicular guides',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 assert.equal(w.transferGates[3].gearRows,6);
 assert.equal(w.transferGates[4].coldSeams,10);
 for(const i of [3,4]){
  const {mesh,draw}=w.transferGates[i],b=w.gateBoxes[i];
  assert.equal(draw,1);assert.equal(mesh.parent.children.length,1);
  const r=new T.Raycaster(i===3?new T.Vector3(b.x+3,b.y+1.35,b.z):new T.Vector3(b.x,b.y+1.35,b.z-3),i===3?new T.Vector3(-1,0,0):new T.Vector3(0,0,1),0,6);
  w.root.updateMatrixWorld(true);assert.ok(r.intersectObject(mesh).length);
  w.setGates(i+1);for(let n=1;n<=120;n++)w.update(i*5+n/60,i);
  w.root.updateMatrixWorld(true);
  assert.ok(w.gatePassable(i));assert.equal(r.intersectObject(mesh).length,0);
 }
});

test('the arena leaf preserves the boss seal and the exit leaf does not control the archive cabin',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 assert.equal(w.transferGates[5].arenaCassettes,6);
 assert.equal(w.transferGates[6].exitPanels,4);
 const animate=(n)=>{for(let j=1;j<=120;j++)w.update(n+j/60,6);};
 w.setGates(8,5);animate(0);
 assert.equal(w.gatePassable(5),false);assert.equal(w.gatePassable(6),true);
 assert.equal(w.archiveLiftOpenness(),0);
 w.setGates(8);animate(2);assert.equal(w.gatePassable(5),true);
 w.setArchiveLiftOpen(true);animate(4);assert.ok(w.archiveLiftOpenness()>.95);
 w.setGates(8,5);animate(6);assert.equal(w.gatePassable(5),false);
 assert.equal(w.gatePassable(6),true);
 assert.ok(w.archiveLiftOpenness()>.95);
});

test('the six basalt ribs keep the three bridges, lava and mist independently intact',()=>{
 for(const low of [true,false]){
  const w=buildCreusetWorld(T,new T.Scene(),{low});
  const o=w.rooms[5].getObjectByName('Passerelles · six contreforts de basalte');
  assert.equal(w.ravineRock.ribs,6);
  assert.equal(w.ravineRock.strata,5);
  assert.equal(w.ravineRock.draw,1);
  assert.ok(o?.geometry?.index&&o.material.map);
  assert.ok(o.geometry.boundingBox.min.y<-20.4&&o.geometry.boundingBox.max.y<.10);
  assert.ok(w.rooms[5].getObjectByName('Passerelles · coulée active'));
  assert.ok(w.rooms[5].getObjectByName('Passerelles · chaleur et brume sous les trois travées'));
  for(const p of w.bridgeTracks)assert.ok(w.canWalk(p.x,p.z,.55));
 }
});

test('the four new retaining lines stay below the traversable bridge deck in the existing anchor batch',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[5].children.find(o=>o.userData.ravineRetainers),a=group.userData.ravineRetainers;
 assert.equal(a.lines.length,4);
 assert.ok(a.lines.every(w=>w.panels>24&&w.stays>10));
 assert.equal(a.lines[1].pedestals+a.lines[2].pedestals,0);
 assert.equal(a.end,group.geometry.index.count);
 for(let j=a.vertexStart;j<a.vertexEnd;j++)assert.ok(group.geometry.attributes.position.getY(j)<=-12);
 for(const p of w.bridgeTracks)assert.ok(w.canWalk(p.x,p.z,.55));
});

test('all three spans end in pairs of planted foundations outside the active river',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true}),room=w.rooms[5];
 const a=room.userData.bridgeFoundations,lava=room.getObjectByName('Passerelles · coulée active');
 assert.equal(a.length,6);lava.geometry.computeBoundingBox();
 for(const [j,g] of a.entries()){
  assert.equal(g.lane,Math.floor(j/2));assert.equal(g.seats.length,2);
  for(const s of g.seats){
   const z=(s.footU-15)*350/1505;
   assert.equal(s.base,-20.4);assert.ok(s.neck>s.base);
   const p=lava.geometry.boundingBox;assert.ok(z<p.min.z-1||z>p.max.z+1);
  }
 }
});

test('les trois consoles ont chacune deux prises raccordées, sans tuyau en travers du sol',()=>{
 const {bridgeServiceLinks:links,bridgeUtility:trunks}=world.rooms[5].userData;
 assert.equal(links.length,6);
 for(let lane=0;lane<3;lane++){
  const pair=links.filter(link=>link.lane===lane);
  assert.deepEqual(pair.map(link=>link.offset),[-2.55,2.65]);
  for(const link of pair){
   const trunk=trunks.find(t=>t.lane===lane&&t.offset===link.offset&&link.u>=t.u[0]&&link.u<=t.u[1]);
   assert.ok(trunk);
   const t=(link.u-trunk.u[0])/(trunk.u[1]-trunk.u[0]);
   assert.ok(Math.abs((1-t)*trunk.bottom[0]+t*trunk.bottom[1]-link.depth)<1e-8);
   assert.ok(link.depth<link.deck-.4&&link.top-link.deck<.05);
   const port=fromImage(link.u,link.port);
   assert.ok(world.solids.some(o=>Math.abs(o.x-port.x)<o.hx&&Math.abs(o.z-port.z)<o.hz&&Math.abs(o.y-link.deck)<1e-8));
  }
 }
});

test('les plaques RETOUR et PASSERELLES suivent le dégagement réel des deux sas',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const names=['RETOUR','PASSERELLES'],rooms=[4,3];
 const p=names.map((name,i)=>w.rooms[rooms[i]].getObjectByName('Creuset · '+name));
 for(const [i,m] of p.entries()){
  assert.ok(m&&!m.matrixAutoUpdate);
  assert.equal(m.material,w.rooms[5].getObjectByName('Creuset · afficheurs de poste 5').material);
  const gate=w.gateBoxes[3+i],o=m.position,normal=new T.Vector3(0,0,1).applyQuaternion(m.quaternion);
  assert.ok(Math.abs(o.y-gate.y-2.86)<1e-8);
  assert.ok(i===0?normal.x>.999:normal.z<-.999);
 }
 const state={stage:4,commands:0,readyCommand:true},tints=p.map(o=>o.geometry.attributes.color);
 w.setStationState(state);
 assert.ok(tints.every(t=>t.getX(0)>t.getZ(0)));
 for(let i=3;i<5;i++){
  w.setGates(i+1);
  const start=(i-3)*2.02+.016;
  w.update(start,4);w.setStationState(state);
  assert.equal(w.gatePassable(i),false);
  assert.ok(tints[i-3].getX(0)>tints[i-3].getZ(0));
  for(let j=1;j<=120;j++)w.update(start+j/60,4);
  assert.equal(w.gatePassable(i),true);assert.ok(w.setStationState(state));
  assert.ok(tints[i-3].getY(0)>tints[i-3].getX(0));
  assert.equal(w.setStationState(state),false);
 }
});

test('les passerelles conservent plusieurs points d’arrivée par hauteur, hors des pupitres',()=>{
 const stage=world.stations[5],order=[1,0,2];
 for(const [tier,target] of [-6,0,5.2].entries()){
  const p=stage.nodes[order[tier]],pads=stage.spawns.filter(s=>Math.abs(s.y-target)<1.5);
  assert.equal(pads.length,3,JSON.stringify({tier,pads}));
  for(const s of pads){
   assert.ok(free(s.x,s.z,.48,s.y),JSON.stringify({tier,s}));
   assert.ok(world.stageContains(5,s.x,s.z));
   assert.ok(Math.hypot(s.x-p.x,s.z-p.z)>3.4,JSON.stringify({tier,s,p}));
  }
 }
});

test('bridge ramp no longer exposes the straight top flange of an under-deck joist',()=>{
 const group=world.rooms[5], frame=group.children.find(o=>o.isInstancedMesh&&o.name==='Creuset / frame'&&o.geometry.type==='BoxGeometry');
 assert.ok(frame);
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),local=new T.Vector3();
 let checked=0;
 for(let k=0;k<frame.count;k++){
  frame.getMatrixAt(k,m);m.decompose(p,q,sc);
  if(Math.abs(sc.x-.42)>.001||Math.abs(sc.y-.49)>.001||sc.z<3.8)continue;
  const u=p.z/scale+15;
  if(u<835||u>1021)continue;
  const lane=p.x>15?0:p.x<-14?2:1,level=U=>[6,0,-6][lane]*Math.max(0,Math.min(1,(U-813)/38,(1041-U)/38));
  for(const a of [-.5,.5])for(const b of [-.5,.5]){
   local.set(a,.5,b).applyMatrix4(m);
   assert.ok(local.y<=level(local.z/scale+15)-.035);
  }
  checked++;
 }
 assert.equal(checked,world.bridgeGrate.seatedJoists);
 assert.equal(world.bridgeGrate.hiddenJoists,13);
 assert.equal(world.bridgeGrate.joints,6);
 assert.equal(world.solids.length,68);
 world.root.updateMatrixWorld(true);
 const fittings=group.getObjectByName('Passerelles / appuis, pavois et puits');
 for(const u of [820.55,825.95,831.35,836.47]){
  const {x,z}=fromImage(u,507),y=world.height(x,z);
  const ray=new T.Raycaster(new T.Vector3(x,y+.12,z),new T.Vector3(0,-1,0),0,.10);
  assert.equal(ray.intersectObject(fittings).length,0,`free ramp at ${u}`);
 }
});

test('both landing shoulders track the physical y envelope without surplus mesh',()=>{
 const deck=world.rooms[5].children.find(o=>o.isMesh&&!o.isInstancedMesh&&o.material.name?.endsWith('/ walk')&&
  o.geometry.attributes.position.count===world.stats.landingVertices+24);
 assert.ok(deck,'the shared walk batch includes both banks and the six covers');
 world.root.updateMatrixWorld(true);
 const ray=new T.Raycaster(),from=new T.Vector3(),down=new T.Vector3(0,-1,0);
 let count=0,max=0;
 for(const [a,b] of [[814,834.95],[1021.07,1039]]){
  for(let u=a;u<b;u+=.81)for(let v=235;v<560;v+=2.16){
   const {x,z}=fromImage(u,v);
   if(!world.canWalk(x,z,.24))continue;
   const h=world.height(x,z);
   ray.set(from.set(x,h+1,z),down);
   const hit=ray.intersectObject(deck)[0];
   assert.ok(hit,JSON.stringify({u,v}));
   max=Math.max(max,Math.abs(h-hit.point.y));count++;
  }
 }
 assert.ok(count>5500);
 assert.ok(max<.11,String(max));
 assert.ok(world.bridgeGrate.bankTriangles<1750);
 assert.ok(world.stats.landingVertices<1000);
 assert.equal(world.bridgeGrate.joints,6);
 assert.equal(world.solids.length,68);
});

test('les six traversées terminent leurs gaines sur chaque rive sans percer le sol',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});
 const group=w.rooms[5],mesh=group.getObjectByName('Passerelles · deux conduites par travée');
 assert.ok(mesh?.isMesh&&!mesh.isInstancedMesh);
 const {bridgeUtilityEnds:ends,bridgeUtility:trunks,bridgeServiceLinks:links}=group.userData;
 assert.equal(ends.length,12);assert.equal(links.length,6);
 for(const t of ends){
  const seg=trunks.find(s=>s.lane===t.lane&&s.offset===t.offset&&s.u.includes(t.seam));
  assert.ok(seg);
  assert.ok(t.side*(t.u-t.seam)>=10&&t.side*(t.u-t.mouth)>0);
  const x=(420-t.v)*350/1505,z=(t.u-15)*350/1505,y=w.height(x,z);
  assert.ok(w.canWalk(x,z,.58));
  assert.ok(y-(t.y+t.r)>.25,[t,y]);
 }
 const p=mesh.geometry.attributes.position,S=350/1505;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),u=z/S+15;
  if(u>=835&&u<=1021)continue;
  assert.ok(p.getY(i)<w.height(x,z)-.225,[i,u,p.getY(i),w.height(x,z)]);
 }
 assert.ok(mesh.geometry.index.count/3<1400);
});

test('les coffrets de la couronne reposent sur le sol et les deux passages de l’Arène restent dégagés',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);
 for(let i=0;i<165;i++)w.update(i/60,8);
 w.root.updateMatrixWorld(true);
 const room=w.rooms[6],sites=room.userData.arenaServiceSites;
 assert.ok(sites.length>=16&&sites.length<=18);
 const mesh=room.getObjectByName('Arène / couronne à cassettes et embase du pilier');
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const {u,v,y} of sites){
  const p=fromImage(u,v);
  assert.equal(w.height(p.x,p.z),y);
  const hits=ray.set(new T.Vector3(p.x,2.4,p.z),down),hit=ray.intersectObject(mesh)[0];
  assert.ok(hit&&hit.point.y-y>1.3&&hit.point.y-y<1.46,[u,v,hit?.point.y]);
  assert.ok(w.solids.every(o=>Math.abs(p.x-o.x)>o.hx||Math.abs(p.z-o.z)>o.hz));
 }
 for(const [a,b,v] of [[1040,1115,422],[1370,1450,402]])for(let u=a;u<=b;u+=2.2){
  for(const d of [0,-5,5,-11,11]){
   const p=fromImage(u,v+d),y=w.height(p.x,p.z);assert.ok(w.canWalk(p.x,p.z,.58));
   ray.set(new T.Vector3(p.x,5.6,p.z),down);
   const hit=ray.intersectObjects([room,w.rooms[7]],true).find(h=>h.point.y<y+.7);
   assert.ok(hit&&Math.abs(hit.point.y-y)<.18,[u,v+d,hit?.point.y,y]);
  }
 }
});

test('la Remontée suit sa pente de quatre mètres avec des cassettes sans ressaut',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true});w.setGates(8);w.setArchiveLiftOpen(true);
 for(let i=0;i<165;i++)w.update(i/60,8);
 w.root.updateMatrixWorld(true);
 const room=w.rooms[7],mesh=room.getObjectByName('Remontée · cassettes antidérapantes affleurantes');
 assert.equal(mesh.userData.sections.length,8);
 assert.equal(mesh.userData.atlasBytes,32768);
 assert.ok(mesh.material.normalMap?.isDataTexture);
 const p=mesh.geometry.attributes.position,S=350/1505;
 for(let i=0;i<p.count;i++){
  const d=p.getY(i)-w.height(p.getX(i),p.getZ(i));
  assert.ok(d>=0&&d<=.019,[i,d]);
 }
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(let u=1463.75;u<=1506.55;u+=.26)for(const v of [393,396,402,408,411]){
  const x=(420-v)*S,z=(u-15)*S,y=w.height(x,z);
  assert.ok(w.canWalk(x,z,.58));
  ray.set(new T.Vector3(x,9.5,z),down);
  // The Archives console remains at its existing v396 position. Check
  // the tread at this cross-section, not the top of the control itself.
  const surfaces=room.children.filter(o=>o===mesh||o.material?.name.endsWith(' / floor'));
  const hits=ray.intersectObjects(surfaces,false);
  const nearest=hits.find(h=>h.point.y<y+.7);
  assert.ok(nearest&&Math.abs(nearest.point.y-y)<.023,[u,v,nearest?.point.y,y]);
 }
});

test('les ancrages de Descente portent sur les vraies faces et les mains courantes suivent la pente',()=>{
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.root.updateMatrixWorld(true);
  const room=world.rooms[0],mesh=room.getObjectByName('Parois · fixations de descente'),
   rock=room.getObjectByName('Descente · coupe de roche stratifiée'),r=new T.Raycaster(),S=350/1505;
  assert.equal(mesh.userData.descentSeats.length,2);
  assert.ok(mesh.userData.descentSeatIndex>0&&mesh.userData.descentSeatIndex<mesh.geometry.index.count);
  for(const [j,group] of mesh.userData.descentSeats.entries()){
   assert.ok(group.length>=5);
   const a=mesh.userData.wallAnchors[j],y0=world.height((420-a.v)*S,(a.u-15)*S),d=new T.Vector3(a.ny,0,-a.nx);
   for(const f of group){
    assert.equal(f.depths.length,4);assert.ok(f.back>0&&f.back<Math.min(...f.depths));
    for(const [k,[horizontal,vertical]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries()){
     const x=f.x+horizontal*f.w*.49,depth=1.04, u=a.u+(x*a.tx+depth*a.nx)/S,v=a.v+(x*a.ty+depth*a.ny)/S;
     const Y=y0+f.h+vertical*f.H*.46;
     r.set(new T.Vector3((420-v)*S,Y,(u-15)*S),d);r.far=1.35;
     const h=r.intersectObject(rock,false)[0];
     assert.ok(h&&Math.abs(f.depths[k]-1.04+h.distance)<1e-6);
    }
   }
  }
  const guard=room.userData.descentGuard;assert.ok(guard.before>guard.after&&guard.feet>=guard.before);
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('les cassettes du mur est de Sécurité laissent libre le sas de l’Assemblage',()=>{
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.setGates(2);
  for(let i=0;i<165;i++)world.update(i/60,2);
  world.root.updateMatrixWorld(true);
  const a=world.rooms[1],kit=a.getObjectByName('Parois · goulottes du sas'),{eastWall}=kit.userData;
  assert.equal(eastWall.sections.length,2);
  const {start,end}=eastWall,p=kit.geometry.attributes.position,index=kit.geometry.index,S=350/1505;
  assert.ok(end-start<800);
  for(let k=start;k<end;k++){
   const j=index.getX(k),u=p.getZ(j)/S+15,v=420-p.getX(j)/S;
   assert.ok(u>237.30&&u<239.7&&Math.abs(v-433)>12.12,[u,v]);
  }
  const gate=world.gateBoxes[1],rc=new T.Raycaster(),forward=new T.Vector3(0,0,1);rc.far=10;
  assert.ok(world.gatePassable(1));
  for(const x of [-2.15,0,2.15])for(const y of [.24,1.64,3.8]){
   rc.set(new T.Vector3(gate.x+x,gate.y+y,gate.z-5),forward);
   assert.ok(rc.intersectObjects(world.rooms.slice(1,3),true).every(hit=>!hit.object.visible||hit.distance>5.85),[x,y]);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('onze caisses d’Assemblage gardent leur volume de couvert, sans doublon décoratif',()=>{
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low}),S=350/1505;
  world.root.updateMatrixWorld(true);
  const a=world.rooms[2].getObjectByName('Assemblage · caisses de transfert embouties');
  assert.equal(a.count,11);assert.equal(a.geometry.index.count/3,54);
  assert.ok(a.material.metalness>.5);assert.ok(a.material.envMap);
  const rc=new T.Raycaster(),down=new T.Vector3(0,-1,0),m=new T.Matrix4(),v=new T.Vector3();
  for(let i=0;i<a.count;i++){
   a.getMatrixAt(i,m);v.setFromMatrixPosition(m);
   const {x,y,z}=v;
   const box=world.solids.find(s=>Math.abs(s.x-x)<.00001&&Math.abs(s.z-z)<.00001);
   assert.ok(box);assert.ok(Math.abs(box.y-y)<.00001);
   assert.equal(box.hx,1.25*1.98/2);assert.equal(box.hz,1.25*1.23/2);assert.equal(box.height,.94*1.25);
   rc.set(new T.Vector3(x,y+3,z),down);
   assert.ok(Math.abs(rc.intersectObject(a,false)[0]?.point.y-y-1.0125*1.25)<.00001);
   rc.set(new T.Vector3(x,y+.58,z-3),new T.Vector3(0,0,1));
   assert.ok(Math.abs(rc.intersectObject(a,false)[0]?.point.z-z+.638*1.25)<.00001);
  }
  assert.equal(world.solids.length,68);
  assert.equal(world.stats.pointLights,8);
  assert.ok(Math.abs(v.z/S+15-430)<.00001);
 }
});

test('les trois socles de l’Assemblage joignent les paliers réels sans déplacer les pieds de couvert',()=>{
 const S=350/1505;
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.root.updateMatrixWorld(true);
  const a=world.rooms[2].getObjectByName('Assemblage · socles boulonnés et stries');
  const arms=world.rooms[2].children.filter(x=>x.name==='Creuset / Blender assembly manipulator');
  assert.equal(arms.length,3);assert.equal(a.userData.ribs,38);
  assert.equal(a.material.vertexColors,true);assert.equal(a.material.map.name,'Creuset · acier noir brossé');
  assert.ok(a.material.roughnessMap);
  const p=a.geometry.attributes.position;
  for(const [j,[u,v]] of [[270,341],[463,277],[465,528]].entries()){
   const x=(420-v)*S,z=(u-15)*S,arm=arms[j];
   assert.equal(arm.position.x,x);assert.equal(arm.position.z,z);
   const target=arm.position.y+.93*arm.scale.y;
   let high=-Infinity,low=Infinity;
   for(let k=0;k<p.count;k++)if(Math.abs(p.getX(k)-x)<1.56&&Math.abs(p.getZ(k)-z)<1.56){
    high=Math.max(high,p.getY(k));low=Math.min(low,p.getY(k));
   }
   assert.ok(Math.abs(high-target-.01)<.00001);
   assert.ok(low<0);
   const h=world.solids.find(s=>s.x===x&&s.z===z&&s.height===.8);
   assert.equal(h.y,0);assert.equal(h.hx,13*S*.5);assert.equal(h.hz,h.hx);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('le sas de Fonderie a quatre coffrets raccordés sans changer le poste ni les obstacles',()=>{
 const S=350/1505;
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.root.updateMatrixWorld(true);
  const a=world.rooms[2].getObjectByName('Assemblage · bus de commande du sas');
  const {cabinets,raceway}=a.userData.junction,target=world.stations[2].controls[2];
  assert.equal(cabinets.length,4);assert.equal(raceway.length,6);
  assert.deepEqual(cabinets.map(c=>c[0]),[409,417.15,425.3,433.45]);
  assert.ok(cabinets.every(c=>c[1]===561));
  assert.ok(a.geometry.index.count/3<4*6*12);
  for(let i=1;i<raceway.length;i++)assert.deepEqual(raceway[i-1][1],raceway[i][0]);
  assert.ok(Math.abs(raceway[0][0][0]-target.x+.3)<1e-8);
  assert.ok(Math.abs(raceway[0][0][1]-target.z-.78)<1e-8);
  assert.ok(Math.abs(raceway.at(-1)[1][1]-(425.3-15)*S)<1e-8);
  const rc=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  for(const [u,v,,,h] of cabinets){
   rc.ray.origin.set((420-v)*S,2,(u-15)*S);
   assert.ok(Math.abs(rc.intersectObject(a,false)[0]?.point.y-h)<1e-5);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('le cadre fixe du sas de Fonderie ne mord ni sur le passage ni sur le vantail relevé',()=>{
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.setGates(3);for(let t=0;t<150;t++)world.update(t/60,3);
  world.root.updateMatrixWorld(true);
  const a=world.rooms[2].getObjectByName('Parois · coffres de dérivation');
  const g=world.gateBoxes[2],f=a.userData.foundryFrame;
  assert.ok(f.end-f.start>200);assert.ok(Math.abs(f.half-g.hx)<1e-8);
  const p=a.geometry.attributes.position,index=a.geometry.index;
  for(let i=f.start;i<f.end;i++){
   const j=index.getX(i),x=Math.abs(p.getX(j)-g.x),y=p.getY(j)-g.y,z=Math.abs(p.getZ(j)-g.z);
   assert.ok(x>=g.hx-.151||y>4.99||y<.021,[x,y,z]);
   if(x<g.hx&&y>.021)assert.ok(z>.29,[x,y,z]);
  }
  assert.ok(world.gatePassable(2));
  const rc=new T.Raycaster();rc.far=3.0;
  for(const s of [-1,1])for(const x of [-2.46,0,2.46])for(const y of [.23,1.04,2.45,3.8]){
   rc.set(new T.Vector3(g.x+x,g.y+y,g.z-1.5*s),new T.Vector3(0,0,s));
   assert.ok(rc.intersectObjects(world.rooms.slice(2,4),true).every(hit=>!hit.object.visible),[s,x,y]);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('les six écrans thermiques restent en deux bancs sans reprendre le passage du sas',()=>{
 const S=350/1505;
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.root.updateMatrixWorld(true);
  const a=world.rooms[3].getObjectByName('Fonderie · écrans ventilés de l’entrée');
  const {units,feeds}=a.userData.heatShields;
  assert.deepEqual(units.map(u=>u[0]),[15,16,17,20,21,22]);
  assert.equal(feeds.length,2);
  assert.ok(a.geometry.index.count/3<6*8*12);
  for(let i=0;i<a.geometry.attributes.position.count;i++){
   const p=a.geometry.attributes.position,u=p.getZ(i)/S+15,v=420-p.getX(i)/S;
   assert.ok(u>534.5&&u<541.2&&Math.abs(v-397)>10.4,[u,v]);
  }
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  for(const [,u,v,h] of units){
   ray.ray.origin.set((420-v)*S,4,(u-15)*S);
   assert.ok(Math.abs(ray.intersectObject(a,false)[0]?.point.y-h)<.00001);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('les quinze caissons thermiques respectent les emprises de couvert d’origine',()=>{
 const S=350/1505;
 for(const low of [true,false]){
  const world=buildCreusetWorld(T,new T.Scene(),{low});
  world.root.updateMatrixWorld(true);
  const a=world.rooms[3].getObjectByName('Fonderie · caissons thermorésistants');
  assert.equal(a.count,15);assert.equal(a.geometry.index.count/3,46);
  const sites=a.userData.sites;assert.ok(!sites.some(([u,v])=>u===679&&v===327));
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  for(const [u,v,s] of sites){
   const x=(420-v)*S,z=(u-15)*S,y=world.height(x,z);
   const b=world.solids.find(b=>Math.abs(b.x-x)<1e-8&&Math.abs(b.z-z)<1e-8);
   assert.ok(b);assert.ok(Math.abs(b.y-y)<1e-8);
   assert.ok(Math.abs(b.hx-s*.99)<1e-8&&Math.abs(b.hz-s*.615)<1e-8);
   assert.equal(b.height,s*.94);
   ray.ray.origin.set(x,y+3,z);
   assert.ok(Math.abs(ray.intersectObject(a,false)[0]?.point.y-y-1.0035*s)<1e-5);
  }
  assert.equal(world.solids.length,68);assert.equal(world.stats.pointLights,8);
 }
});

test('les exports des caissons et des guides gardent la patine neutre en coin de maillage',async()=>{
 const raw=await Promise.all([
  import('../dist/m01-creuset-foundry-covers-data.js').then(x=>[x.coverData]),
  import('../dist/m01-creuset-assembly-cases-data.js').then(x=>[x.crateMesh]),
  import('../dist/m01-creuset-assembly-plinths-data.js').then(x=>x.plinthData),
  import('../dist/m01-creuset-foundry-junction-data.js').then(x=>[x.junctionData]),
  import('../dist/m01-creuset-foundry-frame-data.js').then(x=>[x.frameData]),
  import('../dist/m01-creuset-foundry-shields-data.js').then(x=>[x.shieldData]),
 ]);
 for(const [j,g] of raw.flat().entries()){
  const [p,,uv,colors]=g;
  assert.equal(uv.length/2,p.length/3);assert.equal(colors.length,p.length);
  for(let i=0;i<colors.length;i+=3){
   const c=colors.slice(i,i+3);
   assert.ok(c.every(n=>n>=.3&&n<1.17)&&Math.max(...c)-Math.min(...c)<.05,[j,i,c]);
  }
 }
});

test('all nine high control displays clear their rack, and the atlas reuses each power-state buffer',()=>{
 for(const low of [true,false]){
  const w=buildCreusetWorld(T,new T.Scene(),{low});w.setGates(4);w.root.updateMatrixWorld(true);
  const room=w.rooms[4],mesh=room.getObjectByName('Contrôle · consoles / affichage');
  const g=mesh.geometry,positions=g.attributes.position;
  assert.equal(g.hasAttribute('color'),false);assert.equal(mesh.material.vertexColors,false);
  const point=i=>new T.Vector3().fromBufferAttribute(positions,i),ray=new T.Raycaster();
  for(let i=0;i<9;i++){
   const [a,b,c,d]=[0,1,2,3].map(j=>point(i*4+j));
   const eye=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
   eye.x-=20*scale;eye.y=1.8;
   for(let j=1;j<10;j++)for(let k=1;k<6;k++){
    const t=j/10,target=a.clone().lerp(b,t).lerp(d.clone().lerp(c,t),k/6);
    ray.set(eye,target.clone().sub(eye).normalize());ray.far=target.distanceTo(eye)-.025;
    const hit=ray.intersectObjects(room.children,true).find(h=>h.object!==mesh);
    assert.equal(hit?.object.name,undefined,`display ${i} / ${j} / ${k}`);
   }
  }
  const tex=mesh.material.map,on=tex.image.data;
  w.update(1,4,{foundryActive:false});const off=tex.image.data;
  assert.notEqual(on,off);assert.equal(on.byteLength,65536);
  w.update(2,4,{foundryActive:true});assert.equal(tex.image.data,on);
  w.update(3,4,{foundryActive:false});assert.equal(tex.image.data,off);
  assert.equal(mesh.material.map,tex);
 }
});
