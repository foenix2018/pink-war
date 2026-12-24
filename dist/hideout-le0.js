// LE-0 (Blender V3) — autonomous domestic sphere, not a campaign companion.
// This module owns only its model, dock and local apartment flight simulation.
import {workshopBenchPoint} from './aegis-workshop-placement.js';
import {footprintContains,segmentBox} from './world-collision.js';
export const LE0_ASSET=new URL('./assets/hideout/le0-planque.glb.gz?v=le0-v3-1',import.meta.url);
export const LE0_DOCK=Object.freeze(workshopBenchPoint({x:5.82,y:.95,z:-.68}));
// The replacement est.bin.gz tabletop is 0.89650 m, measured on its nine pad corners/edges/centre.
export const LE0_REBUILT_DOCK=Object.freeze({...LE0_DOCK,y:.8965});
export const le0DockForLayout=layout=>layout.colliders.some(c=>c.kind==='planque-objet'&&c.piece==='est')?LE0_REBUILT_DOCK:LE0_DOCK;
export const le0LandedHeight=dock=>dock.y+.079+.148*.88+.007;
export const LE0_FLIGHT=Object.freeze({height:1.62,radius:.20,below:.14,above:.31,step:.28,speed:1.05,landed:le0LandedHeight(LE0_DOCK)});
export const LE0_ROOMS=Object.freeze(['atelier','salon','archives','recharge','gym','armurerie','tenues']);
const PORTALS=new Set(['atelier','gym','armurerie','tenues']);
const BOUNDS=Object.freeze({x1:-10.49,x2:10.49,z1:-11.12,z2:11.10});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z)=>({x,z});
const intersects=(a,b)=>a.x+a.hx>b.x1&&a.x-a.hx<b.x2&&a.z+a.hz>b.z1&&a.z-a.hz<b.z2;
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
 const f=LE0_FLIGHT,Y=f.height,step=f.step,W=Math.ceil((BOUNDS.x2-BOUNDS.x1)/step)+1,H=Math.ceil((BOUNDS.z2-BOUNDS.z1)/step)+1;
 const allBoxes=[...layout.colliders,...LE0_BENCH_CLEARANCE].filter(b=>body(b)&&intersects(b,BOUNDS)&&(b.y??0)<2.72&&(b.y??0)+b.height>.95);
 const blocks=allBoxes.filter(b=>vertical(b,Y));
 const portals=layout.doors.filter(d=>PORTALS.has(d.id));
 const jambClear=(x,z)=>portals.every(d=>{const across=d.axis==='x'?Math.abs(x-d.x):Math.abs(z-d.z),along=d.axis==='x'?Math.abs(z-d.z):Math.abs(x-d.x);return across>.78||along>d.width*.5+.52||along<d.width*.5-.42;});
 const solid=new Uint8Array(W*H),previous=new Int32Array(W*H),queue=new Int32Array(W*H);
 const cell=(x,z)=>clamp(Math.round((z-BOUNDS.z1)/step),0,H-1)*W+clamp(Math.round((x-BOUNDS.x1)/step),0,W-1);
 const pos=i=>point(BOUNDS.x1+i%W*step,BOUNDS.z1+Math.floor(i/W)*step);
 const free=(x,z,y=Y)=>inside(x,z)&&!privateAt(x,z)&&jambClear(x,z)&&y-f.below>.02&&y+f.above<2.66&&!(y===Y?blocks:allBoxes).some(b=>vertical(b,y)&&footprintContains(b,x,z,f.radius));
 for(let i=0;i<solid.length;i++){const p=pos(i);solid[i]=free(p.x,p.z)?0:1;}
 function clear(a,b,y=Y){
  const n=Math.max(1,Math.ceil(dist(a,b)/.085));for(let i=0;i<=n;i++){const u=i/n;if(!free(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,y))return false;}return true;
 }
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
 function path(from,to){
  if(!free(from.x,from.z))return null;
  if(free(to.x,to.z)&&clear(from,to))return [{...to}];
  const a=nearest(from,.9),goal=nearest(to,1.3);if(a<0||goal<0||!clear(from,pos(a)))return null;
  previous.fill(-1);previous[a]=a;let read=0,end=1;queue[0]=a;
  while(read<end&&previous[goal]===-1){
   const i=queue[read++],x=i%W,z=Math.floor(i/W);
   for(const k of [x?i-1:-1,x<W-1?i+1:-1,z?i-W:-1,z<H-1?i+W:-1]){
    if(k<0||solid[k]||previous[k]>=0)continue;
    if(!clear(pos(i),pos(k)))continue;previous[k]=i;queue[end++]=k;
   }
  }
  if(previous[goal]===-1)return null;
  const raw=[];for(let i=goal;i!==a;i=previous[i])raw.push(pos(i));raw.push(pos(a));raw.reverse();
  const result=[];let at=from,j=0;
  while(j<raw.length){let k=j;while(k+1<raw.length&&clear(at,raw[k+1]))k++;result.push(raw[k]);at=raw[k];j=k+1;}
  if(free(to.x,to.z)&&clear(at,to)&&dist(at,to)>.01)result.push({...to});
  return result.filter((q,i)=>dist(q,i?result[i-1]:from)>.005);
 }
 const rooms=layout.rooms.filter(r=>LE0_ROOMS.includes(r.id)&&Math.abs(r.y??0)<.01).map(r=>{
  const [x,z,u,v]=r.bounds,choices=[];
  for(let i=0;i<solid.length;i++){if(solid[i])continue;const q=pos(i);if(q.x>=x+.6&&q.x<=u-.6&&q.z>=z+.6&&q.z<=v-.6)choices.push(q);}
  return {id:r.id,bounds:r.bounds,choices};
 }).filter(r=>r.choices.length);
 // Segment check at any altitude for dock approach/landing; expanded vertical envelope.
 function verticalSafe(x,z,a,b){
  const low=Math.min(a,b),high=Math.max(a,b);
  if(!inside(x,z)||privateAt(x,z)||low-f.below<.02||high+f.above>=2.66)return false;
  return !allBoxes.some(c=>high+f.above>(c.y??0)&&low-f.below<(c.y??0)+c.height&&footprintContains(c,x,z,f.radius));
 }
 return {free,clear,path,rooms,verticalSafe,numCells:solid.length};
}
export function createLE0Flight(layout,{random=Math.random,doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{}}={}){
 const f=LE0_FLIGHT,dock=le0DockForLayout(layout),landed=le0LandedHeight(dock),grid=createLE0FlightGrid(layout),home=point(dock.x,dock.z),state={x:home.x,y:landed,z:home.z,yaw:0,phase:'charge',energy:1,room:'atelier',targetRoom:'atelier',visits:0,charges:0},doors=layout.doors.filter(d=>PORTALS.has(d.id)&&!d.manual);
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
  if(p&&((p.length&&dist(p.at(-1),home)<.05)||dist(pose(),home)<.05)){
   route=p;state.phase='return';returning=true;return true;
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
   if(returning){state.phase='land';return;}
   state.visits++;state.phase='wait';delay=.8+rnd()*2.2;return;
  }
  const a=pose(),goal=route[0],distance=dist(a,goal);
  if(distance<.025){state.x=goal.x;state.z=goal.z;route.shift();return;}
  const door=doorNear(a,goal);request=Math.max(0,request-dt);
  if(door){
   const s=doorStates().find(d=>d.id===door.id);
   if(request<=0){openDoor(door.id);request=.36;}
   if(s&&s.open<.88){doorWait+=dt;return;}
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
  doorWait=0;wait=0;state.x=next.x;state.z=next.z;travel+=v;
  state.room=grid.rooms.find(r=>next.x>=r.bounds[0]&&next.x<=r.bounds[2]&&next.z>=r.bounds[1]&&next.z<=r.bounds[3])?.id||'couloir';
  const want=Math.atan2(dx,dz),aYaw=Math.atan2(Math.sin(want-state.yaw),Math.cos(want-state.yaw));
  state.yaw+=clamp(aYaw,-3.2*dt,3.2*dt);
 }
 function update(dt,{active=true,people=[]}={}){
  if(!active||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.10,dt);
  if(state.phase==='charge'){
   delay-=dt;state.energy=clamp(state.energy+dt/10,0,1);
   if(delay<=0&&state.energy>=.999){state.phase='takeoff';returning=false;}
   return;
  }
  if(state.phase==='takeoff'){
   const next=Math.min(f.height,state.y+dt*.54);
   if(grid.verticalSafe(home.x,home.z,state.y,next))state.y=next;
   if(state.y>=f.height-.0001){state.y=f.height;chooseGoal();}
   return;
  }
  if(state.phase==='land'){
   const next=Math.max(landed,state.y-dt*.42);
   if(grid.verticalSafe(home.x,home.z,state.y,next))state.y=next;
   if(state.y<=landed+.0001){state.y=landed;state.phase='charge';state.charges++;delay=6;state.room='atelier';state.targetRoom='atelier';}
   return;
  }
  state.energy=Math.max(0,state.energy-dt/100);
  if(!returning&&state.energy<.34)returnHome();
  if(state.phase==='wait'){
   delay-=dt;if(delay<=0){if(returning)returnHome();else chooseGoal();}return;
  }
  move(dt,people);
 }
 return {update,snapshot:()=>({...state,route:route.length,travel,returning}),grid};
}
export function createHideoutLE0(T,{scene,layout,doors=()=>[],doorColliders=()=>[],openDoor=()=>{},fetchImpl=globalThis.fetch,loadModel=null,random=Math.random}){
 const root=new T.Group();root.name='LE-0 / compagnon libre de la planque';root.userData.toujoursVu=true;root.visible=false;scene.add(root);
 const flight=createLE0Flight(layout,{random,doorStates:doors,doorBodies:doorColliders,openDoor}),anchor=le0DockForLayout(layout);
 let disposed=false,model=null,dock=null,rotor=null,pending=null,retries=0,failed=false,retryAfter=0,clock=0,visible=false,triangles=0,draws=0;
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
   model.name='LE-0 / sphère V3';root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
   const s=flight.snapshot();model.position.set(s.x,s.y,s.z);model.rotation.y=s.yaw;root.visible=visible;failed=false;
  }).catch(()=>{failed=true;retryAfter=clock+15;}).finally(()=>pending=null);
  return pending;
 }
 function update(dt,{player=null,wideView=false,active=true,people=[]}={}){
  if(disposed)return;dt=Math.min(.10,Math.max(0,Number(dt)||0));clock+=dt;
  const inApartment=player&&Math.abs(player.elevation??0)<.9&&Math.abs(player.x)<11.2&&player.z>-11.9&&player.z<11.6;
  visible=wideView||!!inApartment;root.visible=visible&&!!model;
  if(!visible){return;}
  if(!model){void ensure();return;}
  flight.update(dt,{active,people:[...(player&&inApartment?[player]:[]),...people]});
  const s=flight.snapshot(),moving=s.phase!=='charge'&&active;
  model.position.set(s.x,s.y+(moving&&s.y>LE0_FLIGHT.height-.001?.005*Math.sin(clock*2):0),s.z);model.rotation.y=s.yaw;
  if(moving){rotor.rotation.y=(rotor.rotation.y+dt*(s.phase==='wait'?3.2:10.5))%(Math.PI*2);}
 }
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();release(root);root.clear();}
 return{root,update,dispose,ensure,snapshot:()=>({...flight.snapshot(),loaded:!!model,visible:root.visible,failed,triangles,draws,locator:{...anchor}})};
}
