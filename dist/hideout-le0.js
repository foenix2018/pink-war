// LE-0 (Blender atlas V3) — autonomous domestic sphere, not a campaign companion.
// This module owns only its model, dock and local apartment flight simulation.
import {workshopBenchPoint} from './aegis-workshop-placement.js';
import {footprintContains,segmentBox} from './world-collision.js';
import {CLEARANCE} from './le0-clearance.js?v=blender-mesh-v1';
import {createLeoCommunication} from './companion-communication.js?v=atlas-v3-leo';
import {createLE0FlightVisuals} from './le0-flight-visuals.js?v=atlas-v3';
export const LE0_ASSET=new URL('./assets/hideout/le0-planque.glb.gz?v=atlas-v3-1',import.meta.url);
export const LE0_DOCK=Object.freeze(workshopBenchPoint({x:5.82,y:.95,z:-.68}));
// The replacement est.bin.gz tabletop is 0.89650 m, measured on its nine pad corners/edges/centre.
export const LE0_REBUILT_DOCK=Object.freeze({...LE0_DOCK,y:.8965});
export const le0DockForLayout=layout=>layout.colliders.some(c=>c.kind==='planque-objet'&&c.piece==='est')?LE0_REBUILT_DOCK:LE0_DOCK;
export const le0LandedHeight=dock=>dock.y+.079+.148*.95+.007;
export const LE0_FLIGHT=Object.freeze({height:1.62,radius:.22,below:.15,above:.32,step:.24,speed:1.05,landed:le0LandedHeight(LE0_DOCK)});
export const LE0_ROOMS=Object.freeze(['atelier','salon','archives','recharge','gym','armurerie','tenues']);
// Device-local wall clock, independent from elapsed animation / campaign completion.
// A minute of pre-roll lets the sphere return physically before either rest period.
export function le0RestWindow(date=new Date()){
 const seconds=date.getHours()*3600+date.getMinutes()*60+date.getSeconds();
 const sleep=seconds>=22*3600||seconds<7*3600,nap=seconds>=13*3600&&seconds<14*3600;
 const preNight=seconds>=22*3600-60&&seconds<22*3600,preNap=seconds>=13*3600-60&&seconds<13*3600;
 return sleep?'night':nap?'nap':preNight?'night-soon':preNap?'nap-soon':null;
}
// Occupancy computed from the actual three rendered Blender wings, not just player boxes.
// Each interval is [begin,end), produced by clipping every triangle to the full swept height.
// The .30m padded field includes all radar angles, material/glass surfaces, and grid error.
export function le0MeshFree(x,z,landing=false,legacy=false){
 const i=Math.floor((x-CLEARANCE.origin[0])/CLEARANCE.step),j=Math.floor((z-CLEARANCE.origin[1])/CLEARANCE.step);
 const row=(landing?CLEARANCE.landing:CLEARANCE.flight)[j];
 if(!row||i<0||i>=CLEARANCE.width)return false;
 for(let k=0;k<row.length;k+=2)if(i>=row[k]&&i<row[k+1])return false;
 if(legacy){const r=(landing?CLEARANCE.legacyLanding:CLEARANCE.legacyFlight)[j];for(let k=0;k<r.length;k+=2)if(i>=r[k]&&i<r[k+1])return false;}
 return true;
}
const PORTALS=new Set(['atelier','gym','armurerie','tenues']);
const BOUNDS=Object.freeze({x1:-10.49,x2:10.49,z1:-11.12,z2:11.10});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
const boxReach=b=>{const a=b.collisionYaw??b.surfaceYaw??0,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return [b.hx*c+b.hz*s,b.hx*s+b.hz*c];};
const intersects=(a,b)=>{const [x,z]=boxReach(a);return a.x+x>b.x1&&a.x-x<b.x2&&a.z+z>b.z1&&a.z-z<b.z2;};
// The live workbench items are not all part of the player's low floor collider set.
export const LE0_BENCH_CLEARANCE=Object.freeze([
 {x:5.36,z:-1.34,hx:.25,hz:.26,y:.95,height:.80},
 {x:6.06,z:-1.46,hx:.32,hz:.21,y:.95,height:.53},
 {x:7.17,z:-1.46,hx:.32,hz:.21,y:.95,height:.53},
 {x:7.99,z:-.63,hx:.33,hz:.20,y:.95,height:.04},
 {x:8.82,z:-.82,hx:.25,hz:.17,y:.95,height:.14},
 // The existing dispatch rail and its two actuated original companion spheres.
 {x:8.93,z:-1.17,hx:.94,hz:.81,y:.95,height:.94}
].map(c=>Object.freeze({...workshopBenchPoint(c),kind:'le0 / volume mobilier atelier'})));
const body=(b)=>!b.noCollision&&!b.trigger&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&b.hx>0&&b.hz>0&&b.height>0;
const vertical=(b,y)=>y+LE0_FLIGHT.above>(b.y??0)&&y-LE0_FLIGHT.below<(b.y??0)+b.height;
const expanded=b=>({...b,hx:b.hx+LE0_FLIGHT.radius,hz:b.hz+LE0_FLIGHT.radius,y:(b.y??0)-LE0_FLIGHT.above,height:b.height+LE0_FLIGHT.above+LE0_FLIGHT.below});
const inside=(x,z)=>x>=BOUNDS.x1&&x<=BOUNDS.x2&&z>=BOUNDS.z1&&z<=BOUNDS.z2;
// Suites retain their privacy. The exterior door and all public refuge floors are never planned.
const privateAt=(x,z)=>x< -4.55+LE0_FLIGHT.radius&&z<4.45-LE0_FLIGHT.radius;
export function createLE0FlightGrid(layout){
 const fallback=['est','centre','ouest'].some(piece=>!layout.colliders.some(c=>c.kind==='planque-objet'&&c.piece===piece));
 const f=LE0_FLIGHT,Y=f.height,step=f.step,W=Math.ceil((BOUNDS.x2-BOUNDS.x1)/step)+1,H=Math.ceil((BOUNDS.z2-BOUNDS.z1)/step)+1;
 const locked=layout.doors.filter(d=>!PORTALS.has(d.id)&&Math.abs(d.y??0)<.01).map(d=>({x:d.x,z:d.z,hx:d.axis==='x'?.10:d.width/2,hz:d.axis==='x'?d.width/2:.10,y:0,height:2.6}));
 const allBoxes=[...layout.colliders,...LE0_BENCH_CLEARANCE,...locked].filter(b=>body(b)&&intersects(b,BOUNDS)&&(b.y??0)<2.72&&(b.y??0)+b.height>.95);
 // Only nearby colliders are visited each frame. Build once (no triangle scans during gameplay).
 const bins=new Map(),key=(x,z)=>x+','+z;
 for(const c of allBoxes){const b=expanded(c),[hx,hz]=boxReach(b);for(let z=Math.floor(b.z-hz);z<=Math.floor(b.z+hz);z++)for(let x=Math.floor(b.x-hx);x<=Math.floor(b.x+hx);x++){const k=key(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(c);}}
 const nearby=(x,z)=>bins.get(key(Math.floor(x),Math.floor(z)))||[];
 function crossed(a,b){const out=new Set();for(let z=Math.floor(Math.min(a.z,b.z));z<=Math.floor(Math.max(a.z,b.z));z++)for(let x=Math.floor(Math.min(a.x,b.x));x<=Math.floor(Math.max(a.x,b.x));x++)for(const c of bins.get(key(x,z))||[])out.add(c);return out;}

 const portals=layout.doors.filter(d=>PORTALS.has(d.id));
 const jambClear=(x,z)=>portals.every(d=>{const across=d.axis==='x'?Math.abs(x-d.x):Math.abs(z-d.z),along=d.axis==='x'?Math.abs(z-d.z):Math.abs(x-d.x);return across>.78||along>d.width*.5+.52||along<d.width*.5-.42;});
 const edges=new Int8Array(W*H*2),solid=new Uint8Array(W*H),previous=new Int32Array(W*H),queue=new Int32Array(W*H);
 const cell=(x,z)=>clamp(Math.round((z-BOUNDS.z1)/step),0,H-1)*W+clamp(Math.round((x-BOUNDS.x1)/step),0,W-1);
 const pos=i=>point(BOUNDS.x1+i%W*step,BOUNDS.z1+Math.floor(i/W)*step);
 const free=(x,z,y=Y)=>inside(x,z)&&!privateAt(x,z)&&jambClear(x,z)&&le0MeshFree(x,z,y<Y-.001,fallback)&&y-f.below>.02&&y+f.above<2.66&&!nearby(x,z).some(b=>vertical(b,y)&&footprintContains(b,x,z,f.radius));
 for(let i=0;i<solid.length;i++){const p=pos(i);solid[i]=free(p.x,p.z)?0:1;}
 function clear(a,b,y=Y){
  // Both analytic box intersection and conservative sub-cell sweep are required.
  const p={...a,y},q={...b,y};
  for(const c of crossed(a,b))if(vertical(c,y)&&segmentBox(p,q,expanded(c))!==null)return false;
  const n=Math.max(1,Math.ceil(dist(a,b)/.019));for(let i=0;i<=n;i++){const u=i/n;if(!free(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,y))return false;}return true;
 }
 function edge(i,k){const j=Math.min(i,k)*2+(Math.abs(i-k)===W?1:0);if(!edges[j])edges[j]=clear(pos(i),pos(k))?1:-1;return edges[j]===1;}
 function nearest(p,max=.95,room=null){
  const i=cell(p.x,p.z),ix=i%W,iz=Math.floor(i/W),reach=Math.ceil(max/step);let best=-1,dd=Infinity;
  for(let dz=-reach;dz<=reach;dz++)for(let dx=-reach;dx<=reach;dx++){
   const x=ix+dx,z=iz+dz;if(x<0||x>=W||z<0||z>=H)continue;const n=z*W+x;if(solid[n])continue;
   const q=pos(n),d=dist(q,p);if(d>max||d>=dd)continue;
   if(room&&(q.x<room[0]+.2||q.x>room[2]-.2||q.z<room[1]+.2||q.z>room[3]-.2))continue;
   best=n;dd=d;
  }
  return best;
 }
 function path(from,to,avoid=[]){
  const occupied=(x,z)=>avoid.some(p=>Math.hypot(x-p.x,z-p.z)<.47);
  const clearPeople=(a,b)=>{if(!avoid.length)return true;const dx=b.x-a.x,dz=b.z-a.z;return avoid.every(p=>{const u=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(a.x+u*dx-p.x,a.z+u*dz-p.z)>=Math.min(.47,Math.hypot(a.x-p.x,a.z-p.z)-.001);});};
  const safe=(a,b)=>clear(a,b)&&clearPeople(a,b);
  if(!free(from.x,from.z))return null;
  if(free(to.x,to.z)&&safe(from,to))return [{...to}];
  const a=nearest(from,.9),goal=nearest(to,1.3);if(a<0||goal<0||!safe(from,pos(a)))return null;
  previous.fill(-1);previous[a]=a;let read=0,end=1;queue[0]=a;
  while(read<end&&previous[goal]===-1){
   const i=queue[read++],x=i%W,z=Math.floor(i/W);
   for(const k of [x?i-1:-1,x<W-1?i+1:-1,z?i-W:-1,z<H-1?i+W:-1]){
    if(k<0||solid[k]||previous[k]>=0)continue;
    if(!edge(i,k)||occupied(pos(k).x,pos(k).z)||!clearPeople(pos(i),pos(k)))continue;previous[k]=i;queue[end++]=k;
   }
  }
  if(previous[goal]===-1)return null;
  const raw=[];for(let i=goal;i!==a;i=previous[i])raw.push(pos(i));raw.push(pos(a));raw.reverse();
  const result=[];let at=from,j=0;
  while(j<raw.length){let k=j;while(k+1<raw.length&&safe(at,raw[k+1]))k++;result.push(raw[k]);at=raw[k];j=k+1;}
  if(free(to.x,to.z)&&safe(at,to)&&dist(at,to)>1e-8)result.push({...to});
  return result.filter((q,i)=>dist(q,i?result[i-1]:from)>1e-8);
 }
 const rooms=layout.rooms.filter(r=>LE0_ROOMS.includes(r.id)&&Math.abs(r.y??0)<.01).map(r=>{
  const [x,z,u,v]=r.bounds,choices=[];
  for(let i=0;i<solid.length;i++){if(solid[i])continue;const q=pos(i);if(q.x>=x+.6&&q.x<=u-.6&&q.z>=z+.6&&q.z<=v-.6)choices.push(q);}
  return {id:r.id,bounds:r.bounds,choices};
 }).filter(r=>r.choices.length);
 // Segment check at any altitude for dock approach/landing; expanded vertical envelope.
 function verticalSafe(x,z,a,b){
  const low=Math.min(a,b),high=Math.max(a,b);
  if(!inside(x,z)||privateAt(x,z)||!jambClear(x,z)||!le0MeshFree(x,z,true,fallback)||low-f.below<.02||high+f.above>=2.66)return false;
  return !nearby(x,z).some(c=>high+f.above>(c.y??0)&&low-f.below<(c.y??0)+c.height&&footprintContains(c,x,z,f.radius));
 }
 return {free,clear,path,rooms,verticalSafe,numCells:solid.length};
}
export function createLE0Flight(layout,{random=Math.random,doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},now=()=>new Date()}={}){
 const f=LE0_FLIGHT,dock=le0DockForLayout(layout),landed=le0LandedHeight(dock),grid=createLE0FlightGrid(layout),home=point(dock.x,dock.z),initialRest=le0RestWindow(now()),state={x:home.x,y:landed,z:home.z,yaw:0,phase:initialRest?'sleep':'charge',rest:initialRest,energy:1,room:'atelier',targetRoom:'atelier',visits:0,charges:0},doors=layout.doors.filter(d=>PORTALS.has(d.id)&&!d.manual);
 let delay=2.5,route=[],lastRoom='atelier',wait=0,doorWait=0,request=0,cycle=0,travel=0,returning=false;
 const pose=()=>({x:state.x,z:state.z});
 const rnd=()=>clamp(random(),0,.9999999);
 function chooseGoal(){
  const ordered=grid.rooms;
  for(let k=0;k<Math.min(ordered.length,10);k++){
   const r=ordered[(cycle+k)%ordered.length];
   if(!r.choices.length||r.id===lastRoom)continue;
   // Random goal within a real room; try several separated points.
   for(let j=0;j<5;j++){
    const q=r.choices[Math.floor(rnd()*r.choices.length)],p=grid.path(pose(),q);
    if(p?.length&&dist(pose(),p.at(-1))>.75){
     route=p;state.phase='patrol';state.targetRoom=r.id;lastRoom=r.id;cycle=(cycle+k+1)%Math.max(1,ordered.length);return true;
    }
   }
  }
  state.phase='wait';delay=2;return false;
 }
 function returnHome(){
  const p=grid.path(pose(),home);
  if(p&&((p.length&&dist(p.at(-1),home)<.001)||dist(pose(),home)<.001)){
   route=p.length?p:(dist(pose(),home)>1e-8?[home]:[]);state.phase='return';returning=true;state.targetRoom='atelier';return true;
  }
  state.phase='wait';returning=true;delay=1;return false;
 }
 function doorNear(a,b){
  for(const d of doors){
   const normal=d.axis==='z'?'z':'x',along=normal==='x'?'z':'x',t=(d[normal]-a[normal])/(b[normal]-a[normal]);
   const near=Math.abs(a[normal]-d[normal])<1.10&&Math.abs(a[along]-d[along])<d.width*.5+.12;
   if(near&&(Math.abs(b[normal]-d[normal])<Math.abs(a[normal]-d[normal])||Math.abs(a[normal]-d[normal])<.45))return d;
   if(!Number.isFinite(t)||t<-.05||t>1||Math.abs(a[normal]-d[normal])>1.10)continue;
   if(Math.abs(a[along]+(b[along]-a[along])*t-d[along])<d.width*.5)return d;
  }
  return null;
 }
 function move(dt,people){
  if(!route.length){
   if(returning){if(dist(pose(),home)<.001)state.phase='land';else returnHome();return;}
   state.visits++;state.phase='wait';delay=.8+rnd()*2.2;return;
  }
  const a=pose(),goal=route[0],distance=dist(a,goal);
  if(distance<1e-9){route.shift();return;}
  const door=doorNear(a,goal);request=Math.max(0,request-dt);
  if(door){
   const s=doorStates().find(d=>d.id===door.id);
   if(request<=0){openDoor(door.id);request=.36;}
   if(!s||s.open<.96){doorWait+=dt;return;}
  }
  const v=Math.min(distance,dt*f.speed),dx=(goal.x-a.x)/distance,dz=(goal.z-a.z)/distance;
  const next=point(a.x+v*dx,a.z+v*dz),p={x:a.x,y:state.y,z:a.z},q={...next,y:state.y};
  if(!grid.clear(a,next,state.y)||doorBodies().some(b=>body(b)&&vertical(b,state.y)&&segmentBox(p,q,expanded(b))!==null)){
   doorWait+=dt;
   if(doorWait>3.5){route=[];state.phase='wait';delay=.8;doorWait=0;}return;
  }
  // Existing player and assistants get priority; decoration never blocks the player.
  if(people.some(h=>Math.abs(h.elevation??0)<.45&&dist(next,h)<.48&&dist(next,h)<dist(a,h)-.001)){
   wait+=dt;
   if(wait>3){route=[];state.phase='wait';delay=1;wait=0;}return;
  }
  doorWait=0;wait=0;state.x=next.x;state.z=next.z;travel+=v;if(distance-v<1e-8)route.shift();
  state.room=grid.rooms.find(r=>next.x>=r.bounds[0]&&next.x<=r.bounds[2]&&next.z>=r.bounds[1]&&next.z<=r.bounds[3])?.id||'couloir';
  const want=Math.atan2(dx,dz),aYaw=Math.atan2(Math.sin(want-state.yaw),Math.cos(want-state.yaw));
  state.yaw+=clamp(aYaw,-3.2*dt,3.2*dt);
 }
 function update(dt,{active=true,people=[]}={}){
  if(!active||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.10,dt);
  state.rest=le0RestWindow(now());
  if(state.phase==='sleep'||state.phase==='charge'){
   if(state.rest){state.phase='sleep';state.energy=clamp(state.energy+dt/10,0,1);return;}
   if(state.phase==='sleep'){state.phase='charge';delay=2;return;}
   delay-=dt;state.energy=clamp(state.energy+dt/10,0,1);
   if(delay<=0&&state.energy>=.999){state.phase='takeoff';returning=false;}
   return;
  }
  if(state.phase==='takeoff'){
   if(state.rest){state.phase='land';returning=true;return;}
   const next=Math.min(f.height,state.y+dt*.54);
   if(grid.verticalSafe(home.x,home.z,state.y,next))state.y=next;
   if(state.y>=f.height-.0001){state.y=f.height;if(state.rest||returning)returnHome();else chooseGoal();}
   return;
  }
  if(state.phase==='land'){
   const next=Math.max(landed,state.y-dt*.42);
   if(grid.verticalSafe(home.x,home.z,state.y,next))state.y=next;
   if(state.y<=landed+.0001){state.y=landed;state.phase=state.rest?'sleep':'charge';state.charges++;delay=6;state.room='atelier';state.targetRoom='atelier';}
   return;
  }
  state.energy=Math.max(0,state.energy-dt/100);
  if(!returning&&(state.energy<.34||state.rest))returnHome();
  if(state.phase==='wait'){
   delay-=dt;if(delay<=0){if(returning)returnHome();else chooseGoal();}return;
  }
  move(dt,people);
 }
 function requestCharge(){if(['sleep','charge','land','return'].includes(state.phase))return true;if(state.phase==='takeoff'){returning=true;return true;}return returnHome();}
 return {update,requestCharge,snapshot:()=>({...state,route:route.length,travel,returning}),grid};
}
export function createHideoutLE0(T,{scene,layout,doors=()=>[],doorColliders=()=>[],openDoor=()=>{},fetchImpl=globalThis.fetch,loadModel=null,random=Math.random,now=()=>new Date()}){
 const root=new T.Group();root.name='LE-0 / compagnon libre de la planque';root.userData.toujoursVu=true;root.visible=false;scene.add(root);
 const flight=createLE0Flight(layout,{random,doorStates:doors,doorBodies:doorColliders,openDoor,now}),anchor=le0DockForLayout(layout);
 let disposed=false,model=null,dock=null,rotor=null,shutter=null,comms=null,smoke=null,pending=null,retries=0,failed=false,retryAfter=0,clock=0,visible=false,triangles=0,draws=0,shutterValue=0,leds=new Map();
 const release=o=>{const materials=new Set(),geometry=new Set();o.traverse(x=>{if(x.geometry)geometry.add(x.geometry);for(const m of Array.isArray(x.material)?x.material:x.material?[x.material]:[])materials.add(m);});geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());};
 async function asset(){
  if(loadModel)return loadModel();
  const r=await fetchImpl(LE0_ASSET);if(!r.ok)throw Error('LE-0 absent du refuge');
  const bytes=new Uint8Array(await r.arrayBuffer());let unpacked;
  if(typeof DecompressionStream!=='undefined')unpacked=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  else{const {gunzipSync}=await import('./vendor/fflate.module.js');const u=gunzipSync(bytes);unpacked=u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength);}
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  return (await new GLTFLoader().parseAsync(unpacked,'')).scene;
 }
 function ensure(){
  if(disposed||pending||model||retries>=2||clock<retryAfter)return pending;
  retries++;
  pending=asset().then(g=>{
   if(disposed){release(g);return;}model=g.getObjectByName('LE0_Body');dock=g.getObjectByName('LE0_Dock');rotor=g.getObjectByName('LE0_Turbine');
   if(!model||!dock||!rotor){release(g);model=dock=rotor=null;throw Error('LE-0 incomplet');}
   root.add(model,dock);dock.position.set(anchor.x,anchor.y,anchor.z);dock.name='LE-0 / socle de recharge sur établi';
   model.name='LE-0 / sphère V3';shutter=model.getObjectByName('LE0_Shutter');root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
   model.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){if(m.emissive&&m.emissiveIntensity>0&&m.emissive.getHex()!==0)leds.set(m,m.emissiveIntensity);}});
   comms=createLeoCommunication(T,model);smoke=createLE0FlightVisuals(T,model);
   const s=flight.snapshot();shutterValue=(s.phase==='sleep'||s.phase==='charge')?1:0;setShutter(shutterValue);for(const [m,intensity] of leds)m.emissiveIntensity=intensity*(s.phase==='sleep'?.06:1);model.position.set(s.x,s.y,s.z);model.rotation.y=s.yaw;root.visible=visible;failed=false;
  }).catch(()=>{failed=true;retryAfter=clock+15;}).finally(()=>pending=null);
  return pending;
 }
 function setShutter(v){if(shutter)shutter.traverse(x=>{const i=x.morphTargetDictionary?.Closed;if(Number.isInteger(i)&&x.morphTargetInfluences)x.morphTargetInfluences[i]=v;});}
 function update(dt,{player=null,wideView=false,active=true,people=[],camera=null,hold=false}={}){
  if(disposed)return;dt=Math.min(.10,Math.max(0,Number(dt)||0));clock+=dt;
  const inApartment=player&&Math.abs(player.elevation??0)<.9&&Math.abs(player.x)<11.2&&player.z>-11.9&&player.z<11.6;
  visible=wideView||!!inApartment;root.visible=visible&&!!model;
  if(!model){if(visible)void ensure();return;}
  flight.update(dt,{active:active&&!hold,people:[...(player&&inApartment?[player]:[]),...people]});
  const s=flight.snapshot(),resting=s.phase==='charge'||s.phase==='sleep',moving=!resting&&active;
  if(resting||!active||!visible)comms?.reset();
  if(active&&visible&&!resting)comms?.update(dt,{camera});
  if(active){const close=resting?1:0;shutterValue+=(close-shutterValue)*(1-Math.exp(-dt*12));if(Math.abs(close-shutterValue)<.005)shutterValue=close;setShutter(shutterValue);}
  smoke?.update(dt,{visible:moving&&visible,camera});
  for(const [m,intensity] of leds)m.emissiveIntensity=intensity*(s.phase==='sleep'?.06:1);
  model.position.set(s.x,s.y+(moving&&s.y>LE0_FLIGHT.height-.001?.005*Math.sin(clock*2):0),s.z);model.rotation.y=s.yaw;
  if(moving){rotor.rotation.y=(rotor.rotation.y+dt*(s.phase==='wait'?3.2:10.5))%(Math.PI*2);}
 }
 function say(mood,options){const s=flight.snapshot();return !!(comms&&root.visible&&s.phase!=='sleep'&&s.phase!=='charge'&&comms.say(mood,options));}
 function stopSpeaking(){comms?.stop();}
 function dispose(){if(disposed)return;disposed=true;comms?.dispose();smoke?.dispose();root.removeFromParent();release(root);root.clear();leds.clear();}
 return{root,update,dispose,ensure,say,stopSpeaking,requestCharge:flight.requestCharge,snapshot:()=>({...flight.snapshot(),loaded:!!model,visible:root.visible,failed,triangles,draws,shutter:shutterValue,speaking:comms?.snapshot().speaking||false,smoke:smoke?.snapshot().visible||false,locator:{...anchor}})};
}
