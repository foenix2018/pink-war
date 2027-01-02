/** AEGIS / N-07: atomic Blender room installation, timed security access. */
import {rdPoint,rdLocal,RD_ORIGIN} from './aegis-rd-layout.js';
import {runAssetTasks} from './aegis-load-budget.js';
import {installNanoDoorSeals} from './aegis-native-door-seals.js?v=1';
import {createNanoGpuLoading} from './aegis-nano-gpu-loading.js?v=1';
import {nanoStaffWorking} from './nano-techniciens.js';
import {attachTreatment} from './aegis-rd-nano-treatment.js?v=zoneb-1-n07-life1';

export const NANO_ROOM_ASSET=new URL('./assets/aegis-rd/nano-treatment-room.glb.gz?v=n07-room1',import.meta.url);
export const NANO_PORTAL_ASSET=new URL('./assets/aegis-rd/nano-treatment-portal.glb.gz?v=n07-cut1',import.meta.url);
export const NANO_DOOR=Object.freeze({x:18.15,z:47,width:3.44,halfWidth:.86,halfDepth:.13,height:4.12,slide:1.85,duration:1.15});
const REPLACEMENTS=Object.freeze(['01 | Titane | bord machiné','02 | Schiste / 02','10 | Graphite | acier thermolaqué']);
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const finite=v=>Number.isFinite(v)?v:0;
const normalized=p=>{
 if(!p)return null;
 const x=p.x??p.position?.x,z=p.z??p.position?.z,y=p.elevation??p.y??p.position?.y;
 if(!Number.isFinite(x)||!Number.isFinite(z))return null;
 return {x,z,y:Number.isFinite(y)?y:RD_ORIGIN.y};
};
export function nanoLocalOccupant(p){
 const point=normalized(p);if(!point)return null;
 const h=point.y-RD_ORIGIN.y;
 if(h<-.35||h>4.25)return null;
 return {...rdLocal(point.x,point.z),h};
}
export function nanoInside(p){
 const q=nanoLocalOccupant(p);return !!q&&q.x>=18.15&&q.x<=31.4&&q.z>=34.9&&q.z<=58.1;
}
// The authored sliding door stays in the corridor. Only a genuine approach
// requests entry; walkers elsewhere in the refuge never open it.
export function nanoApproach(p){const q=nanoLocalOccupant(p);return !!q&&q.x>=12.5&&q.x<18.15&&Math.abs(q.z-47)<2.05;}
export function nanoDoorApproach(p){const q=nanoLocalOccupant(p);return !!q&&q.x>=15.65&&q.x<18.15&&Math.abs(q.z-47)<1.86;}
export function nanoEgress(p){
 const q=nanoLocalOccupant(p);return !!q&&q.x>=18.15-.04&&q.x<=20.45&&Math.abs(q.z-47)<2.06;
}
export function nanoDoorObstructed(p){
 const q=nanoLocalOccupant(p);
 // Cover the complete sweep and a body-radius buffer; nobody can be crushed.
 return !!q&&Math.abs(q.x-18.15)<.84&&Math.abs(q.z-47)<3.90;
}

/** Pure timed access state. Access policy follows the very same local-clock
 * technician shift; when closed, a person inside can always approach to leave.
 * Calls from route guidance outside the room cannot unlock after hours.
 */
export function createNanoDoorState({clock=()=>new Date()}={}){
 let open=0,requestHold=0,prepared=true,loading=false;
 function working(){return nanoStaffWorking(clock());}
 return {
  tick(dt,player,occupants=[],{entryReady=true,isLoading=false}={}){
   prepared=!!entryReady;loading=!!isLoading;
   const near=[player,...occupants];
   // Never trap or crush an exiting occupant, including NOX. During
   // preparation, entry stays physically sealed until real resources are ready.
   const wanted=(near.some(nanoEgress)||(working()&&prepared&&(near.some(nanoDoorApproach)||requestHold>0)))?1:0;
   requestHold=Math.max(0,requestHold-clamp(finite(dt),0,.20));
   if(wanted<open&&[player,...occupants].some(nanoDoorObstructed))return open;
   const step=clamp(finite(dt),0,.20)/NANO_DOOR.duration;
   open=clamp(open+Math.sign(wanted-open)*Math.min(step,Math.abs(wanted-open)));
   return open;
  },
  request({exit=false}={}){if(!working()&&!exit)return false;requestHold=3;return true;},
  snapshot(){return {open,working:working(),prepared,loading};}
 };
}
function exact(root,name){
 // Original GLTF named nodes are direct children; prefer them over any
 // material/group name reused by another later-loaded hangar asset.
 const direct=root.children?.find(n=>n.name===name||n.userData?.name===name);if(direct)return direct;
 let found=null;
 root.traverse(n=>{if(n.name===name||n.userData?.name===name){if(!found)found=n;}});
 return found;
}
function disposeAsset(root){
 if(!root?.traverse)return;
 const geos=new Set(),mats=new Set(),textures=new Set();
 root.traverse(o=>{
  if(o.geometry)geos.add(o.geometry);
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;mats.add(m);
   for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  }
 });
 root.removeFromParent();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();
}
function renderFlags(root,low){
 let meshes=0,triangles=0;
 root.traverse(o=>{
  if(typeof o.userData?.name==='string')o.name=o.userData.name;
  if(!o.isMesh)return;
  meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;
 });
 return{meshes,triangles};
}
const rootOf=loaded=>loaded?.root??loaded;
function restoreOriginals(originals){
 for(const {node,parent,index}of originals){if(!parent||node.parent===parent)continue;parent.add(node);const i=parent.children.indexOf(node);if(i!==index&&index<parent.children.length)parent.children.splice(index,0,parent.children.splice(i,1)[0]);}
}

/** Loads all three assets into a detached staging group and validates the
 * author-named aperture replacements. Only then edits the actual refuge.
 * Failure leaves the existing rock and collisions untouched.
 */
export async function loadNanoRoom(T,rdRoot,{loadAsset,low=false,renderer=null,clock=()=>new Date(),onProgress=null}={}){
 if(typeof loadAsset!=='function')throw new Error('N-07 : chargeur Blender obligatoire');
 const staging=new T.Group();
 const outputs=await runAssetTasks([
  ()=>loadAsset(NANO_ROOM_ASSET),()=>loadAsset(NANO_PORTAL_ASSET),
  ()=>attachTreatment(T,staging,{loadAsset,low})
 ],{limit:low?2:3,settled:true,onProgress});
 const room=outputs[0].status==='fulfilled'?rootOf(outputs[0].value):null;
 const portal=outputs[1].status==='fulfilled'?rootOf(outputs[1].value):null;
 const machine=outputs[2].status==='fulfilled'?outputs[2].value:null;
 let originalNodes=[],committed=false,lights=null;
 const clones=new Set();
 function abandon(){
  if(committed){restoreOriginals(originalNodes);committed=false;}
  machine?.dispose();disposeAsset(room);disposeAsset(portal);lights?.removeFromParent();
  for(const m of clones)m.dispose();
 }
 try{
  const failed=outputs.find(o=>o.status==='rejected');if(failed)throw failed.reason;
  if(!room?.traverse||!portal?.traverse||!machine?.root)throw new Error('N-07 : un asset est vide');
  const required=['NANO_Floor','NANO_Walls','NANO_Ceiling','NANO_EntranceTunnel','NANO_PortalFrame','NANO_DOOR_L','NANO_DOOR_R','NANO_STATUS'];
  for(const name of required)if(!exact(room,name))throw new Error('N-07 : objet Blender absent '+name);
  const targetNames=new Set();
  portal.traverse(o=>{
   const name=o.userData?.pwNanoReplaces;if(typeof name!=='string')return;
   if(!REPLACEMENTS.includes(name)||targetNames.has(name))throw new Error('N-07 : remplacement inattendu '+name);
   targetNames.add(name);
  });
  if(targetNames.size!==REPLACEMENTS.length)throw new Error('N-07 : ouverture Blender incomplète');
  for(const name of targetNames){
   const node=exact(rdRoot,name);if(!node||!node.parent)throw new Error('N-07 : rocher d’origine introuvable '+name);
   originalNodes.push({node,parent:node.parent,index:node.parent.children.indexOf(node)});
  }
  if(new Set(originalNodes.map(q=>q.node)).size!==REPLACEMENTS.length)throw new Error('N-07 : remplacements ambigus');
  installNanoDoorSeals(T,room,exact(room,'NANO_DOOR_R'));
  const roomStats=renderFlags(room,low),portalStats=renderFlags(portal,low);
  room.name='AEGIS / N-07 · salle de traitement Blender';
  room.userData.toujoursVu=true;room.userData.planqueVivant=true;
  portal.name='AEGIS / N-07 · ouverture roche et titane Blender';portal.userData.toujoursVu=true;
  const door=createNanoDoorState({clock});
  const leaves=[-1,1].map(side=>{
   const node=exact(room,'NANO_DOOR_'+(side<0?'L':'R')),center=rdPoint(NANO_DOOR.x,NANO_DOOR.z+side*NANO_DOOR.halfWidth);
   return {side,node,z:node.position.z,body:{id:'nano-door-'+(side<0?'l':'r'),kind:'rd-sas-leaf',...center,hx:NANO_DOOR.halfWidth,hz:NANO_DOOR.halfDepth,height:NANO_DOOR.height,mantle:false,traversalFloor:true,passageDoor:true}};
  });
  const statusMaterials=[];
  exact(room,'NANO_STATUS').traverse(o=>{
   if(!o.isMesh)return;
   const copy=m=>{const c=m.clone();clones.add(c);if(c.emissive)statusMaterials.push(c);return c;};
   o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material);
  });
  // Two shadowless interior pools on the native scene, not an extra viewport.
  lights=new T.Group();lights.name='AEGIS / N-07 · éclairage local';lights.userData.toujoursVu=true;lights.visible=false;
  for(const [x,z,c,intensity,radius] of [[23.4,41.0,0xeaf0ff,low?48:78,13],[25.0,52.3,0xffe6cc,low?44:72,13]]){
   const l=new T.PointLight(c,intensity,radius,2);l.position.set(x,5.1,z);l.castShadow=false;lights.add(l);
  }
  // Atomic commit. Original mesh CPU data is retained for a safe restore;
  // dispose its GPU buffers while detached so no inactive duplicate stays in VRAM.
  rdRoot.add(room,portal,machine.root,lights);
  committed=true;
  for(const {node}of originalNodes){node.removeFromParent();node.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  let disposed=false,near=false,lastWork=null,lastActive=null,lastColor='',lastLight=null;
  let gpu=null,logistics=null,staffReady=()=>true,unseen=0,used=false,warmWanted=false,visualsReady=true;
  const configureLoading=({logisticsRoot=null,residentsReady=()=>true}={})=>{
   logistics=logisticsRoot;staffReady=residentsReady;
   // These are private Blender models. Do not evict the door/frame, room
   // walls, native rigs, or the portal that hides the loading work.
   gpu=createNanoGpuLoading(T,renderer,()=>[machine.root,logistics],{low});
  };
  function request(player){if(nanoEgress(player))return door.request({exit:true});if(!nanoApproach(player)||!door.snapshot().working)return false;warmWanted=true;gpu?.start();return door.request();}
  function prepareFrame(){if(warmWanted&&gpu&&!gpu.ready)gpu.step();}
  function releaseVisuals(){gpu?.evict();used=false;unseen=0;}
  function loadingStats(){return {...(gpu?.snapshot()??{phase:'ready',ready:true}),actorsReady:visualsReady,requested:warmWanted};}
  function hint(exit=false){const d=door.snapshot(),g=loadingStats();if(exit)return 'Ouvrir la sortie N-07';if(!d.working)return 'N-07 fermé · hors service';if(g.requested&&(!g.ready||!g.actorsReady))return 'Chargement N-07 · '+Math.floor(100*(g.progress??0))+' %'+(!g.actorsReady&&g.ready?' · personnel':'');return d.open>.96?'Entrer dans N-07':'Ouvrir le sas N-07';}
  function applyLeaves(open){
   for(const leaf of leaves){
    const offset=leaf.side*NANO_DOOR.slide*open;
    leaf.node.position.z=leaf.z+offset;
    leaf.body.x=rdPoint(NANO_DOOR.x,NANO_DOOR.z+leaf.side*NANO_DOOR.halfWidth+offset).x;
   }
  }
  function updateStatus(work,active,open,loading=false){
   const color=loading?'#ffc070':active&&open>.02?'#55e9c2':work?'#63a8e8':open>.02?'#ffc070':'#ed375c';
   // An after-hours security strip remains dim; the machine itself is off.
   const intensity=loading?.75:active&&open>.02?.85:work?.52:open>.02?.42:.12;
   if(color!==lastColor||intensity!==lastLight){
    for(const m of statusMaterials){m.color?.set(color);m.emissive?.set(color);m.emissiveIntensity=intensity;}
    lastColor=color;lastLight=intensity;
   }
  }
  function update(dt,player,occupants=[],active=false,visible=false,{observer=player,wide=false,vr=false}={}){
   if(disposed)return false;
   const playerInside=nanoInside(player),eyeInside=nanoInside(observer),approach=nanoApproach(player),working=door.snapshot().working;
   // Start genuine GPU preparation before the player reaches the leaves.
   // A distant worker / NOX moves and produces without loading its visuals.
   // Overview/drone and a restored save inside the room always keep their
   // real native view; never strand occupants behind a loading gate.
   warmWanted=!!(visible&&approach&&working&&!wide&&!vr);
   if(warmWanted)gpu?.start();
   visualsReady=!!staffReady();
   const entryReady=!warmWanted||((gpu?.ready??true)&&visualsReady);
   const loading=warmWanted&&!entryReady;
   const open=door.tick(dt,player,occupants,{entryReady,isLoading:loading});
   applyLeaves(open);
   near=!!(visible&&(wide||playerInside||eyeInside||open>.025));
   if(near||warmWanted){used=true;unseen=0;}
   else if(used&&open<.01){unseen+=Math.min(.2,Math.max(0,finite(dt)));if(unseen>=6){gpu?.evict();used=false;}}

   // The line is strictly subordinate to shift authorization AND the two
   // physically present technicians supplied by the existing resident system.
   const workingLine=!!(working&&active);
   machine.update(dt,workingLine,{visible:near});
   const occupied=[player,...occupants].some(nanoInside);
   lights.visible=near&&(working||occupied);
   if(lastWork!==working||lastActive!==workingLine||lastLight===null||open>.02&&open<.98||open===0||open===1||loading)updateStatus(working,workingLine,open,loading);
   lastWork=working;lastActive=workingLine;
   return workingLine;
  }
  function doorDescriptor(){
   const p=rdPoint(NANO_DOOR.x,NANO_DOOR.z),{open}=door.snapshot();
   return{id:'nano-door',...p,axis:'z',width:NANO_DOOR.width,open,request:()=>door.request()};
  }
  function stats(){return{loaded:!disposed,door:door.snapshot(),loading:loadingStats(),near,lights:lights.visible,room:roomStats,portal:portalStats,machine:machine.snapshot(),removed:originalNodes.map(q=>q.node.name),bytes:{room:outputs[0].value?.byteLength??null,portal:outputs[1].value?.byteLength??null}};}
  applyLeaves(0);updateStatus(door.snapshot().working,false,0);
  return{root:room,portal,machine,lights,get near(){return near;},colliders:leaves.map(l=>l.body),doorDescriptor,update,stats,configureLoading,prepareFrame,releaseVisuals,request,hint,dispose(){
   if(disposed)return;disposed=true;gpu?.dispose();abandon();
  }};
 }catch(error){abandon();throw error;}
}
