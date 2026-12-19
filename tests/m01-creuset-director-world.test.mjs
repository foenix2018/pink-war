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
 assert.equal(screen.geometry.index.count,78);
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
 assert.ok(trim.count>90);
 const mtx=new T.Matrix4(),sc=new T.Vector3(),p=new T.Vector3(),q=new T.Quaternion();
 let rails=0;
 for(let i=0;i<trim.count;i++){
  trim.getMatrixAt(i,mtx);mtx.decompose(p,q,sc);
  if(Math.abs(sc.x-.057)<.00001)rails++;
  assert.ok(Math.abs(sc.x-.095)>.00001);
 }
 assert.equal(rails,88);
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
 assert.ok(c.geometry.index.count/3<2500);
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
 assert.ok(booths.geometry.index.count/3<1460);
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
 assert.ok(pipes.geometry.index.count<8400);
 const p=pipes.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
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
 assert.equal(rack.geometry.boundingSphere.center.y<2.8,true);
 const info=status.material.map.image;
 assert.equal(info.width,256);assert.equal(info.height,64);
 const uv=status.geometry.attributes.uv;
 assert.ok(uv.getX(0)<.5&&uv.getX(36)>.5);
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
 const deck=w.rooms[5].children.find(o=>o.isMesh&&o.material?.name.endsWith(' / walk'));
 assert.ok(deck);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 const seamCenters=[
  [835,[254.5,422,507]],[1021,[296,422,507]]
 ];
 for(const [seam,tracks] of seamCenters)for(const track of tracks)
  for(const du of [-2.2,-1.3,-.74,.64,1.3,2.2])for(const dv of [-3.1,-.28,3.8]){
   const u=seam+du,v=track+dv,{x,z}=fromImage(u,v);
   assert.ok(w.canWalk(x,z,.1),[u,v]);
   ray.set(new T.Vector3(x,10,z),down);
   const hits=ray.intersectObject(deck);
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
 assert.ok(ix.count/3<=560);
 const verts=[],meshEdges=new Map();
 for(let j=0;j<p.count;j++){
  verts.push([p.getX(j),p.getY(j),p.getZ(j)].join(':'));
  assert.ok(Math.abs(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))-1)<.012);
 }
 for(let j=0;j<ix.count;j+=3){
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
