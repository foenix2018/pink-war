import {createRefugeLensFlares,isLitRGB,isRefugeLightColor,elevatedLightKind,collectCampaignLamps} from './planque-lens.js?v=4-campaign-occlusion-v51';
import {segmentBox} from './world-collision.js';
// Only physical scenery fixtures. Never turn guns, indicators, characters,
// lasers, UI, active projectiles or dynamic light-budget proxies into emitters.
const FIXTURE=/ampoul|lampadaire|lamp(?:e|s|_)?\b|luminaire|plafonn|suspension|projecteur|floodlight|ceiling.?light|street.?light|bulb|lantern|reglette|réglette|spotlight|light.?fixture|light.?strip|tube.?light|diffuseur|applique|beacon.?white|néon|neon|ampoule|light.?bar/i;
const STRONG=/projecteur|floodlight|spotlight|searchlight/i;
const EXCLUDE=/\b(?:hud|ui|weapon|gun|rifle|bullet|laser|muzzle|enemy|ennemi|player|hero|héros|ghju|lylu|cara|carla|gaby|companion|sphère|shutter|shield|bouclier|particule|impact|smoke|fumée|lava|lave|braise|explosion|flare|halo|torch|flashlight|lampe.?torche|viewmodel|reticle|scope|hologramme|cursor|sky|ciel|soleil|sun|radar|ecran|écran|screen|voyant|diode|nox|prime)\b/i;
const instances=new WeakMap();
const finite=x=>Number.isFinite(x);
const sRGB=v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)));
export function fixtureColor(mat,named=false){
 if(!mat||mat.visible===false||mat.transparent&&mat.opacity<.65||mat.vertexColors||Array.isArray(mat))return null;
 const color=mat.emissive&&mat.emissiveIntensity>.10&&Math.max(mat.emissive.r,mat.emissive.g,mat.emissive.b)>.06?mat.emissive:
   !mat.map&&mat.isMeshBasicMaterial&&(named||mat.toneMapped===false)?mat.color:null;
 if(!color)return null;
 const rgb=[sRGB(color.r),sRGB(color.g),sRGB(color.b)];
 return (named?isLitRGB(rgb):isRefugeLightColor(...rgb))?rgb:null;
}
export function identifyFixture(T,o,names=''){
 if(!o?.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.geometry?.userData?.pw||o.geometry?.attributes?.teinte)return null;
 if(EXCLUDE.test(names))return null;
 const named=FIXTURE.test(names),rgb=fixtureColor(o.material,named);if(!rgb)return null;
 const g=o.geometry;if(!g?.attributes?.position)return null;
 if(!g.boundingBox)g.computeBoundingBox?.();const b=g.boundingBox;if(!b)return null;
 const center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());
 const ws=o.getWorldScale(new T.Vector3()),span=[size.x*Math.abs(ws.x),size.y*Math.abs(ws.y),size.z*Math.abs(ws.z)],dims=[...span].sort((a,b)=>a-b);
 if(!dims.every(finite)||dims[2]<.065||dims[2]>3.2||dims[1]<.025)return null;
 const worldPos=o.localToWorld(center.clone());
 const kind=elevatedLightKind({x:worldPos.x,y:worldPos.y,z:worldPos.z,dims,span},'campaign');
 if(!kind)return null;
 if(!named&&kind==='bulb'&&(dims[2]>.42||dims[0]<.025))return null;
 // Only a named physical projector or strong neutral compact optic gets a flare.
 const proj=STRONG.test(names)&&kind==='bulb';
 const lamp={x:worldPos.x,y:worldPos.y,z:worldPos.z,rgb,dims,span,radius:dims[2]/2,kind:proj?'projector':kind,power:proj?.94:kind==='ceiling'?.42:dims[2]>=.19?.76:.59,meshes:[o],authored:named};
 if(proj)lamp.id='projector';
 const wp=center.clone();lamp.updatePosition=()=>{wp.copy(center);o.localToWorld(wp);lamp.x=wp.x;lamp.y=wp.y;lamp.z=wp.z;};
 lamp.active=()=>!!fixtureColor(o.material,named);
 return lamp;
}
// These sources are registered directly by physical fixture constructors, so
// a warm or cool tinted diffuser is permitted, without treating indicators as lights.
export function registerCampaignFixture(root,{position,color,size=[.25,.25,.25],kind='bulb',active,aim,power,local=false}={}){
 if(!root?.userData||!Array.isArray(position)||position.length!==3||!position.every(finite)||!Array.isArray(size)||size.length!==3||!size.every(finite))return null;
 const n=typeof color==='number'?color:null,rgb=n!==null?[(n>>16)&255,(n>>8)&255,n&255]:color&&finite(color.r)?[sRGB(color.r),sRGB(color.g),sRGB(color.b)]:Array.isArray(color)?color:null;
 if(!isLitRGB(rgb))return null;
 const [x,y,z]=position,span=size.map(Math.abs),radius=Math.min(.35,Math.max(.055,Math.max(...span)*.46));
 const L={x,y,z,span,radius,rgb,kind,power:power??(kind==='projector'?.94:kind==='ceiling'?.62:.76),authored:true,active,aim};
 if(kind==='projector')L.id='projector';
 if(local){const localPosition=root.position.clone().set(x,y,z),world=localPosition.clone(),localAim=aim?world.clone().set(...aim):null;L.updatePosition=()=>{world.copy(localPosition);root.localToWorld(world);L.x=world.x;L.y=world.y;L.z=world.z;if(localAim){world.copy(localAim);root.localToWorld(world);L.aim=[world.x,world.y,world.z];}};L.updatePosition();}
 const list=root.campaignAuthoredLamps??=[];
 if(list.some(l=>Math.hypot(l.x-L.x,l.y-L.y,l.z-L.z)<.11))return null;
 list.push(L);return L;
}
export function collectUniformMeshLamps(T,mesh){
 if(!mesh?.isMesh||mesh.isInstancedMesh||!/(?:Blender\s*\/\s*)(?:warm|white|ivory|light)$/i.test(mesh.name||''))return [];
 const material=mesh.material;
 const c=material?.emissiveIntensity>.10?material.emissive:material?.isMeshBasicMaterial?material.color:null;
 if(!c)return [];
 const rgb=[sRGB(c.r),sRGB(c.g),sRGB(c.b)];if(!isRefugeLightColor(...rgb))return [];
 const p=mesh.geometry?.attributes?.position,idx=mesh.geometry?.index;
 if(!p?.array||!idx?.array||p.count>45000)return [];
 const color=new Uint8Array(p.count*3);for(let i=0;i<color.length;i+=3){color[i]=rgb[0];color[i+1]=rgb[1];color[i+2]=rgb[2];}
 const g={attributes:{position:p,teinte:{array:color,itemSize:3}},index:idx};
 const zone={group:{traverse(fn){fn({isMesh:true,name:'source / lueur / ',geometry:g});}}};
 const lamps=collectCampaignLamps(zone,()=> (i,v)=>v.set(p.getX(i),p.getY(i),p.getZ(i)));
 for(const l of lamps){l.meshes=[mesh];const local=new T.Vector3(l.x,l.y,l.z),w=local.clone();l.updatePosition=()=>{w.copy(local);mesh.localToWorld(w);l.x=w.x;l.y=w.y;l.z=w.z;};l.updatePosition();}
 return lamps;
}
export const validOpticalCollider=b=>b&&finite(b.x)&&finite(b.z)&&finite(b.hx)&&finite(b.hz)&&finite(b.height);
export function createCampaignOptics(T,renderer,{mobile=false,document=globalThis.document}={}){
 const canvas=renderer.domElement,fx=createRefugeLensFlares(T,{mobile,document,world:canvas,campaign:true,trace:(a,b,c)=>validOpticalCollider(c)?segmentBox(a,b,c):null});
 let scene=null,queue=[],head=0,scanAt=-Infinity,seen=new WeakSet(),groups=new Map(),last=-Infinity,timer=null,failed=false,stats={sources:0,updates:0,scanned:0,wallRays:0,wallLinear:0,wallCandidates:0};
 function startScan(root,now){queue=[{o:root,names:''}];head=0;scanAt=now;seen=new WeakSet();}
 function scan(root,now){
  if(scene!==root){scene=root;groups.clear();startScan(root,now);}
  if(head>=queue.length&&now-scanAt>1800){for(const [o] of groups){let a=o;while(a&&a!==root)a=a.parent;if(!a)groups.delete(o);}startScan(root,now);}
  // Scan incrementally; never walk a large scene all at once.
  const budget=mobile?100:180;
  for(let n=0;n<budget&&head<queue.length;n++){
   const {o,names}=queue[head++];if(!o||seen.has(o))continue;seen.add(o);stats.scanned++;
   const path=(names+' '+(o.name||'')+' '+(o.material?.name||'')).slice(-450);
   if(o.campaignOpticalLamps){groups.set(o,{group:o,refugeLamps:o.campaignOpticalLamps});continue;}
   if(o.campaignAuthoredLamps){for(const l of o.campaignAuthoredLamps)l.updatePosition?.();groups.set(o,{group:o,refugeLamps:o.campaignAuthoredLamps});}
   const lamp=identifyFixture(T,o,path);
   if(lamp&&!groups.has(o))groups.set(o,{group:o,refugeLamps:[lamp]});
   if(!EXCLUDE.test(path))for(const child of o.children||[])queue.push({o:child,names:path});
  }
  if(head>=queue.length){queue=[];head=0;}
 }
 function tick(root,camera,{enabled=true,walls=[],wallCandidates=null,floor=null,authored=[],occluded=null,now=performance.now()}={}){
  last=now;
  if(failed)return;if(!enabled||document.hidden||renderer.xr?.isPresenting||!root||!camera){fx.hide();return;}
  scan(root,now);
  const views=new Map(),explicit=[],ancestorsVisible=o=>{for(let p=o;p;p=p.parent)if(p.visible===false)return false;return true};
  let count=0;
  for(const [o,g] of groups)if(o.campaignAuthoredLamps&&ancestorsVisible(o))for(const l of g.refugeLamps)if(Math.abs(camera.position.x-l.x)<31&&Math.abs(camera.position.z-l.z)<31)explicit.push(l);
  const duplicates=authored.concat(explicit);
  for(const [o,g] of groups){
   if(!ancestorsVisible(o))continue;for(const lamp of g.refugeLamps){if(lamp.updatePosition&&Math.abs(camera.position.x-lamp.x)<35&&Math.abs(camera.position.z-lamp.z)<35)lamp.updatePosition();}
   const dedup=o.campaignAuthoredLamps?authored:duplicates;
   const eligible=dedup.length?g.refugeLamps.filter(l=>Math.abs(camera.position.x-l.x)<31&&Math.abs(camera.position.z-l.z)<31&&!dedup.some(a=>Math.abs(a.x-l.x)<.42&&Math.abs(a.y-l.y)<.42&&Math.abs(a.z-l.z)<.42)):g.refugeLamps;
   if(eligible.length){views.set(o,eligible===g.refugeLamps?g:{group:g.group,refugeLamps:eligible});count+=eligible.length;}
  }
  if(authored.length){views.set('authored',{group:{visible:true},refugeLamps:authored});count+=authored.length;}
  stats.sources=count;stats.updates++;
  // Reuse a reviewed level's live collision broad phase, not another scene
  // index. Preserve original ordering, moving leaves and all narrow tests.
  // A missing/failing provider falls back to the full wall list, never a
  // disabled emitter. No change to scan cadence, occlusion budget or paint.
  const selectWalls=wallCandidates?((a,b)=>{
   let selected=walls;
   try{const subset=wallCandidates(a,b,0);if(Array.isArray(subset))selected=subset;}catch{}
   stats.wallRays++;stats.wallLinear+=walls.length;stats.wallCandidates+=selected.length;
   return selected;
  }):null;
  fx.update({camera,zones:views,walls,wallCandidates:selectWalls,floor,enabled,occluded,now});
  if(timer===null)timer=setInterval(()=>{if(!canvas.isConnected||document.hidden||renderer.xr?.isPresenting)fx.hide();},200);
 }
 function dispose(){fx.dispose();if(timer!==null)clearInterval(timer);timer=null;groups.clear();queue=[];}
 return {tick,dispose,hide:fx.hide,stats:()=>({...stats})};
}
export function campaignOpticsStats(renderer){const state=instances.get(renderer);return state&&state!==false?state.stats():null;}
export function disposeCampaignOptics(renderer){
 const state=instances.get(renderer);if(state&&state!==false)state.dispose();instances.delete(renderer);
}
export function updateCampaignOptics(T,renderer,scene,camera,opts={}){
 if(!renderer?.domElement?.isConnected)return;
 let state=instances.get(renderer);
 if(state===false)return;
 try{
  if(!state){if(!opts.enabled)return;state=createCampaignOptics(T,renderer,{mobile:opts.mobile??globalThis.matchMedia?.('(pointer:coarse)').matches});instances.set(renderer,state);
    globalThis.addEventListener?.('pagehide',()=>{state.dispose();instances.delete(renderer);},{once:true});
    renderer.domElement.addEventListener?.('webglcontextlost',()=>state.hide());
  }
  state.tick(scene,camera,opts);
 }catch(e){try{state?.dispose();}catch{}instances.set(renderer,false);console.warn('Pink Wars / optique désactivée sans interrompre le jeu',e);}
}
