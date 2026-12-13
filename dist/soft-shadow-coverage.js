import {setShadowFocus,SHADOW_REACH} from './shadow-reach-policy.js';
import {createContactShadows} from './contact-shadows.js';
import {shadowsEnabled,watchShadowMode,getShadowMode} from './shadow-options.js';
import {targetPosition} from './shooting-range.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const transparentKinds=/floor|plancher|dalle|slab|road|route|ramp|lift|elevator|sol |terrain|water|eau|glass|verre|fence|grille|portal|trigger|passage|walkway|toit|roof|ceiling|plafond|sign|panneau|linteau|stair|escalier/i;
const tableSupports=/table|bureau|établi|plan de travail|worktop|desk|bench|comptoir|étagère/i;
const occluders=/^(?:wall|mur|paroi|building|bâtiment|facade|façade|tower|fortress|block|cloison|cabinet|cover|poteau|pilier|colonne|roche|rock|column|crate|bench|table|rack|caisse|bureau|lampe|lampadaire|canapé|vase|socle|vehicle|wreck|wagon|vitrine|armoire|pupitre|console|tente|citerne|cuve|conteneur|container)/i;
export function isGroundShadowCaster(b){
 return !b.walkableSurface&&!b.ramp&&!b.door&&!b.fence&&b.ballistic!==false&&b.shadow!==false&&
  !transparentKinds.test(b.kind||'')&&[b.x,b.z,b.hx,b.hz,b.height].every(Number.isFinite)&&
  b.hx>=.045&&b.hz>=.045&&b.height>=.13&&b.hx<=38&&b.hz<=38;
}

function sourceFor(lights,x,z,y){
 let chosen=null,best=Infinity;
 for(const l of lights){
  if(l.directional)continue;
  const dy=l.y-y,dist=Math.hypot(x-l.x,z-l.z);
  if(dy<1.6||dy>18||dist>Math.min(l.range,11))continue;
  const score=(dist*dist+dy*dy)/Math.max(.7,Math.min(l.power,10));
  if(score<best){best=score;chosen=l;}
 }
 return chosen||lights.find(l=>l.directional&&l.y>1.2)||null;
}

export function softShadowPose(box,floor,lights=[],{actor=false}={}){
 const base=box.y??0,support=floor(box.x,box.z,box.shadowTerrain?Infinity:base+.23);
 const by=box.shadowTerrain?support:base;
 if(!Number.isFinite(support)||support<by-(actor?4.8:.35)||support>by+.19)return null;
 const emitter=sourceFor(lights,box.x,box.z,(actor?support:by));
 const height=actor?clamp(.65+(by-support)*.54,.6,2.4):Math.min(11,box.height);
 let dx=0,dz=0;
 if(emitter){
  const y=emitter.directional?emitter.y:Math.max(1.6,emitter.y-by-height*.35);
  dx=(emitter.directional?-emitter.x:box.x-emitter.x)*height/y;
  dz=(emitter.directional?-emitter.z:box.z-emitter.z)*height/y;
  const max=actor?1.06:Math.min(6.6,1+height*.56),length=Math.hypot(dx,dz);
  if(length>max){dx*=max/length;dz*=max/length;}
 }
 // In realistic mode the visible penumbra hugs the caster and stretches away from the actual light.
 const realistic=getShadowMode()==='realistic';
 if(realistic){dx*=1.18;dz*=1.18;}
 const pad=actor?.36+Math.max(0,by-support)*.12:.45+Math.min(height,5)*.11;
 const offset=realistic?.49:.42;
 const x=box.x+dx*offset,z=box.z+dz*offset,y=floor(x,z,support+.32);
 if(!Number.isFinite(y)||Math.abs(y-support)>.31)return null;
 let w=2*box.hx+pad*2+Math.abs(dx),d=2*box.hz+pad*2+Math.abs(dz);
 // On ledges, stairs and bridges keep the penumbra on its receiving deck.
 for(let i=0;i<4;i++){
  const samples=[[x-w*.44,z-d*.44],[x+w*.44,z-d*.44],[x-w*.44,z+d*.44],[x+w*.44,z+d*.44]];
  const edges=samples.map(([a,b])=>floor(a,b,y+.36));
  if(edges.every(v=>Number.isFinite(v)&&Math.abs(v-y)<.34)){
   const tiltX=((edges[1]+edges[3])-(edges[0]+edges[2]))*.5/(w*.88);
   const tiltZ=((edges[2]+edges[3])-(edges[0]+edges[1]))*.5/(d*.88);
   return {x,y:y+(actor?.042:.032),z,w,d,tiltX,tiltZ,yaw:0};
  }
  w*=.70;d*=.70;
 }
 return null;
}

function solidMesh(o){
 if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||transparentKinds.test(o.name||''))return false;
 if(Array.isArray(o.material)||!o.material?.isMeshStandardMaterial||o.material.transparent||o.material.emissiveIntensity>1.1)return false;
 return true;
}
function noShadowParent(node){
 for(let p=node;p;p=p.parent)if(!p.visible||p.isCamera||p.userData?.noWorldShadow||p.userData?.viewModel||p.userData?.companionLight)return true;
 return false;
}

export function createSoftShadowCoverage(T,scene,{compact=false}={}){
 const limit=compact?62:118,actorLimit=compact?32:48;
 let decor=null,actors=null,lastBoxes=null,lastStat=-Infinity,lastScan=-Infinity,lastAct=-Infinity,revision=0,marked=[],lights=[],art=[],seen={x:Infinity,z:Infinity,y:Infinity},alive=true;
 const debug=Boolean(globalThis.location&&new URLSearchParams(location.search).has('debug'));
 if(debug)globalThis.__PINK_SOFT_SHADOWS=()=>stats();
 const unwatch=watchShadowMode(()=>{lastBoxes=null;lastScan=lastStat=lastAct=-Infinity;});
 const position=new T.Vector3(),target=new T.Vector3(),worldBox=new T.Box3();
 let staticCount=0,actorCount=0,totalEligible=0;
 function refreshScene(focus){
  lights=[];marked=[];art=[];
  scene.traverse(o=>{
   if(o.userData?.shadowActor){marked.push(o);return;}
   if(o.isLight&&!o.isHemisphereLight&&!o.isAmbientLight&&o.intensity>.10&&!noShadowParent(o)){
    position.setFromMatrixPosition(o.matrixWorld);
    if(o.isDirectionalLight){
     target.setFromMatrixPosition(o.target?.matrixWorld||scene.matrixWorld);position.sub(target);
     if(lights.filter(l=>l.directional).length<5)lights.push({x:position.x,y:position.y,z:position.z,directional:true,power:o.intensity});
    }else if((o.isSpotLight||o.isPointLight)&&lights.length<48&&Math.hypot(position.x-focus.x,position.z-focus.z)<42){
     lights.push({x:position.x,y:position.y,z:position.z,range:o.distance||12,power:o.intensity});
    }
   }
   if(art.length>=144||!solidMesh(o)||noShadowParent(o))return;
   position.setFromMatrixPosition(o.matrixWorld);
   if(Math.hypot(position.x-focus.x,position.z-focus.z)>42)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   if(!o.geometry.boundingBox)return;
   worldBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
   const {min,max}=worldBox,b={x:(min.x+max.x)/2,z:(min.z+max.z)/2,y:min.y,hx:(max.x-min.x)/2,hz:(max.z-min.z)/2,height:max.y-min.y,kind:o.name};
   if((occluders.test(b.kind)||b.height>=.20&&b.hx>=.09&&b.hz>=.09)&&b.hx<8&&b.hz<8&&isGroundShadowCaster(b))art.push(b);
  });
  const primary=lights.filter(l=>l.directional).sort((a,b)=>b.power-a.power);
  lights=primary.concat(lights.filter(l=>!l.directional));
 }
 function floorFor(game){return (x,z,max)=>game.surfaceHeight?.(x,z,game.time,max);}
 function update(game,focus=game?.player){
  if(!alive||!game||!focus)return;
  setShadowFocus(scene,focus);
  if(!shadowsEnabled())return;
  if(!Number.isFinite(focus.x)||!Number.isFinite(focus.z))return;
  if(!decor){
   decor=createContactShadows(T,scene,limit,{rectangular:true,opacity:.30,name:'Ombres de contact / décor unifié'});
   actors=createContactShadows(T,scene,actorLimit,{opacity:.47,name:'Ombres de contact / acteurs unifiés'});
   scene.userData.softCoverageActive=(scene.userData.softCoverageActive||0)+1;
  }
  const time=game.time??0,y=focus.elevation??focus.y??0;
  const staticDirty=game.obstacles!==lastBoxes||Math.hypot(focus.x-seen.x,focus.z-seen.z)>5||Math.abs(y-seen.y)>1.2||time<lastStat;
  if(time<lastScan||staticDirty||time-lastScan>=1.8){refreshScene(focus);lastScan=time;}
  const floor=floorFor(game);
  if(staticDirty||revision===1&&time-lastStat>=1.4){
   lastBoxes=game.obstacles;seen={x:focus.x,z:focus.z,y};lastStat=time;revision++;
   const near=b=>(b.shadowTerrain||Math.abs((b.y??0)-y)<8)&&Math.hypot(Math.max(0,Math.abs(b.x-focus.x)-b.hx),Math.max(0,Math.abs(b.z-focus.z)-b.hz))<SHADOW_REACH+1;
   const boxes=(game.obstacles||[]).filter(b=>isGroundShadowCaster(b)&&near(b));
   for(const b of art)if(near(b)&&!boxes.some(a=>Math.abs((a.y??0)-b.y)<.45&&Math.abs(a.x-b.x)<=a.hx+.1&&Math.abs(a.z-b.z)<=a.hz+.1))boxes.push(b);
   totalEligible=boxes.length;
   const supports=boxes.filter(b=>tableSupports.test(b.kind||b.label||'')&&b.height>=.24&&b.height<=1.65);
   const groundOrFurniture=(x,z,max)=>supports.reduce((height,b)=>{
    const top=(b.y||0)+b.height;
    return top<=max&&Math.abs(x-b.x)<b.hx-.025&&Math.abs(z-b.z)<b.hz-.025?Math.max(height,top):height;
   },floor(x,z,max));
   boxes.sort((a,b)=>Math.hypot(a.x-focus.x,a.z-focus.z)-Math.hypot(b.x-focus.x,b.z-focus.z));
   const items=[];
   for(const b of boxes){
    const pose=softShadowPose(b,groundOrFurniture,lights);
    if(pose)items.push(pose);
    if(items.length>=limit)break;
   }
   staticCount=items.length;decor.update(items);
  }
  if(time>=lastAct&&time-lastAct<(compact?.061:.043))return;
  lastAct=time;
  const bodies=[];
  function actor(x,z,y,scale=1){
   if(bodies.length>=actorLimit||![x,z,y].every(Number.isFinite)||Math.hypot(x-focus.x,z-focus.z)>SHADOW_REACH+2)return;
   const pose=softShadowPose({x,z,y,hx:.26*scale,hz:.20*scale,height:1.55},floor,lights,{actor:true});
   if(pose)bodies.push(pose);
  }
  if(game.player)actor(game.player.x,game.player.z,game.player.elevation??0,game.player.crouched?.9:1);
  for(const body of game.enemies||[]){
   if(body.hp<=0||body.pendingArrival||body.arrival?.active)continue;
   const scale=(body.elite?1.2:1)*(['brute','bulwark'].includes(body.form)?1.45:1);
   actor(body.x,body.z,body.elevation??0,scale);
  }
  for(const turret of game.turrets||[])if(turret.hp>0)actor(turret.x,turret.z,turret.elevation??0,1.25);
  for(const t of game.targets||[]){
   const p=targetPosition(t,time);
   actor(p.x,p.z,0,1);
  }
  for(const o of marked)if(o.parent&&o.visible&&!noShadowParent(o.parent)){
   position.setFromMatrixPosition(o.matrixWorld);
   actor(position.x,position.z,position.y-(o.userData.shadowActor.offset||0),o.userData.shadowActor.scale||1);
  }
  actorCount=bodies.length;actors.update(bodies);
 }
 function stats(){return {enabled:shadowsEnabled(),nearbyCasters:totalEligible,staticCasters:shadowsEnabled()?staticCount:0,actors:shadowsEnabled()?actorCount:0,pools:(decor?2:0),staticBuilds:revision,shadowPasses:0};}
 return{update,stats,dispose(){
  alive=false;unwatch();if(decor){decor.dispose();actors.dispose();scene.userData.softCoverageActive=Math.max(0,scene.userData.softCoverageActive-1);}
 }};
}
