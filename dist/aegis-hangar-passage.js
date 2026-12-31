// AEGIS: a physical hangar threshold with a single local outing. Gameplay scenes
// are separate; the brief transition transfers the selected character and vehicle.
// This module never changes campaign progression, weapons, or the flight controller.
import {RD_HANGAR,RD_HANGAR_OUTER,RD_ORIGIN,rdLocal,rdPoint} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
const KEY='pink-wars-hangar-outing-v1',KINDS=['foot','t01','shaheen'];
const heroOf=x=>x==='lylu'?'lylu':'ghju',suitOf=x=>/^[1-7]$/.test(String(x??''))?String(x):'civil';
const station=(kind,x,z,name,action)=>Object.freeze({id:'rd-hangar-'+kind,kind:'access',hangarVehicle:kind,name,action,...rdPoint(x,z),room:'rd-grotte',radius:1.15});
// Accessible outside the static models: front cab's side and rear ramp's foot.
export const HANGAR_ACCESS=Object.freeze([station('t01',8.15,52.65,'AEGIS T-01 · accès conducteur','Monter dans le 4×4'),station('shaheen',-9.05,54.37,'Shaheen · pied de rampe','Monter dans le Shaheen')]);
export const HANGAR_FOOT=Object.freeze({...rdPoint(-.35,70.8),yaw:Math.PI/2});
export const HANGAR_OUTER_ACCESS=Object.freeze({id:'rd-hangar-exit',kind:'access',hangarVehicle:'foot',name:'Sas extérieur du hangar',action:'Ouvrir sortie · vallée',...rdPoint(1.72,72.42),room:'rd-sas-hangar',radius:1.55});
export const hangarSealed=s=>s?.sas===true&&s.open<=.001&&s.requested===0&&s.outerOpen===0;
export function hangarArrival(trip){if(trip?.returned&&trip.player&&trip.kind!=='foot'){const p=rdPoint(trip.player.x,trip.player.z,trip.player.y||0);return {...p,yaw:(trip.player.yaw||0)+RD_ORIGIN.yaw};}const s=HANGAR_ACCESS.find(s=>s.hangarVehicle===trip?.kind);return s?{x:s.x,z:s.z,elevation:s.elevation,yaw:Math.PI/2}:HANGAR_FOOT;}
export const hangarClear=s=>s?.sas===true&&s.open>=.999&&s.requested===1&&s.outerOpen===0;
export const nearHangarAccess=(player,s)=>!!player&&!!s&&Math.abs((player.elevation??player.y??0)-s.elevation)<.55&&Math.hypot(player.x-s.x,player.z-s.z)<s.radius;
export function crossedHangar(before,after,gate){
 if(!before||!after||!hangarClear(gate)||Math.abs((after.elevation??after.y??0)-RD_ORIGIN.y)>.75)return false;
 const a=rdLocal(before.x,before.z),b=rdLocal(after.x,after.z),threshold=RD_HANGAR.z+.43;
 if(a.z>threshold||b.z<threshold||b.z<=a.z)return false;
 const k=(threshold-a.z)/(b.z-a.z),x=a.x+k*(b.x-a.x);
 return Math.abs(x-RD_HANGAR.x)<RD_HANGAR.width/2-.44;
}
function read(storage){try{return JSON.parse(storage.getItem(KEY)||'null');}catch{return null;}}
const flags=(a={})=>({gaby:a.gaby!==false&&a.gaby!==0,cara:a.cara!==false&&a.cara!==0});
const makeToken=()=>globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
function makeURL(trip,returning=false){
 const q=new URLSearchParams({character:trip.hero,suit:trip.suit,source:'refuge-hangar',hangarTrip:trip.id});
 if(trip.quality)q.set('quality',trip.quality);if(trip.renderer)q.set('renderer',trip.renderer);if(trip.debug)q.set('debug','1');
 if(returning){q.set('entrance','rd');if(trip.safeRefuge)q.set('safe','1');return './planque.html?'+q;}
 if(trip.kind==='foot'){q.set('depuis','planque');return './vallee.html?'+q;}
 q.set('gaby',trip.gaby?'1':'0');q.set('cara',trip.cara?'1':'0');if(trip.segment==='hangar')q.set('terrain','hangar');if(trip.kind==='t01'&&trip.segment!=='hangar')q.set('poste','pilote');
 return './'+(trip.kind==='t01'?'t01-essai':'shaheen-essai')+'.html?'+q;
}
export function createHangarTrip(storage,{kind,hero,suit,quality,renderer,gate,player,before,spheres,debug=false,safeRefuge=false,token=makeToken()}={}){
 if(!KINDS.includes(kind))return null;
 if(kind==='foot'){if(!hangarSealed(gate)||!nearHangarAccess(player,HANGAR_OUTER_ACCESS))return null;}else if(!gate?.sas||!nearHangarAccess(player,HANGAR_ACCESS.find(s=>s.hangarVehicle===kind)))return null;
 const trip={id:token,kind,hero:heroOf(hero),suit:suitOf(suit),quality:typeof quality==='string'?quality:'auto',renderer:['webgl','webgpu'].includes(renderer)?renderer:null,...flags(spheres),debug:!!debug,safeRefuge:!!safeRefuge,returned:false,segment:kind==='foot'?'vallee':'hangar',direction:'out',innerOpen:hangarClear(gate),player:kind==='foot'?null:{...rdLocal(player.x,player.z),y:(player.elevation??player.y??RD_ORIGIN.y)-RD_ORIGIN.y,yaw:(player.yaw??0)-RD_ORIGIN.yaw}};
 try{storage.setItem(KEY,JSON.stringify(trip));if(read(storage)?.id!==trip.id)return null;return {...trip,url:makeURL(trip)};}catch{return null;}
}
export function readHangarTrip(storage,p,hero,kind){
 if(p.get('source')!=='refuge-hangar'||!p.get('hangarTrip'))return null;
 const t=read(storage);if(!t||t.id!==p.get('hangarTrip')||t.hero!==heroOf(hero)||t.suit!==suitOf(p.get('suit'))||!KINDS.includes(t.kind)||kind&&t.kind!==kind)return null;
 return t;
}
export const readHangarReturn=(storage,p,hero)=>p.get('entrance')==='rd'?readHangarTrip(storage,p,hero):null;
export function hangarReturnURL(trip){return makeURL(trip,true);}
export function finishHangarTrip(storage,trip,spheres,person){let actual=read(storage);if(actual?.id!==trip?.id)return false;try{storage.setItem(KEY,JSON.stringify({...actual,...(spheres?flags(spheres):{}),...(person?{player:person}:{}),returned:true}));return true;}catch{return false;}}
export function hangarSpheres(storage,hero,kind){try{return flags(JSON.parse(storage.getItem(KEY+'-'+heroOf(hero)+'-'+kind)||'{}'));}catch{return flags();}}
/** Sphères laissées à bord : retrouvées à la prochaine sortie, sans passer par une autre page. */
export function saveHangarSpheres(storage,hero,kind,a){try{storage.setItem(KEY+'-'+heroOf(hero)+'-'+kind,JSON.stringify(flags(a)));}catch{}}
export function consumeHangarTrip(storage,t){if(read(storage)?.id!==t?.id)return;try{if(t.returned&&t.kind!=='foot')storage.setItem(KEY+'-'+t.hero+'-'+t.kind,JSON.stringify(flags(t)));storage.removeItem(KEY);}catch{}}
export function hangarWorn(t,armor,cycleOn,cycle){return !!t&&t.suit!=='civil'&&Number(t.suit)===Number(armor)&&(!cycleOn||Number(cycle?.suit)===Number(armor));}
export const RETURN_RADIUS=3.0;
export function nearHangarPad(kind,state,origin){
 if(!state||!origin||Math.hypot(state.x-origin.x,state.z-origin.z)>RETURN_RADIUS)return false;
 if(kind==='t01')return state.poste==='pilote'&&Math.abs(state.speed||0)<.35;
 if(kind==='shaheen')return state.mode==='pilote'&&state.phase==='sol'&&Math.abs(state.speed||0)<.35&&Math.max(0,state.altitude||0)<.12;
 return false;
}
// Small contextual button in the real vehicle HUD; original access and movement controls remain.
export function mountHangarReturnButton(container,action){
 const b=document.createElement('button');b.type='button';b.className='t01-verre';b.id='hangar-retour';b.textContent='RENTRER AU HANGAR';b.setAttribute('aria-label','Porte ou accès du hangar AEGIS');b.hidden=true;
 b.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 60px);left:50%;transform:translateX(-50%);pointer-events:auto;z-index:18;padding:8px 13px;font-size:12px;font-weight:700;color:white;border:1px solid #ffffff55;white-space:nowrap;touch-action:manipulation';
 // A tactile press fires once, with keyboard/assistive click fallback. Do not overlap the portrait boarding buttons.
 const layout=()=>{b.style.top=innerHeight>innerWidth?'calc(env(safe-area-inset-top,0px) + 268px)':'calc(env(safe-area-inset-top,0px) + 118px)';};layout();addEventListener('resize',layout);let began=false,lastPress=-Infinity;
 b.addEventListener('pointerdown',e=>{if(b.hidden||e.button!==0)return;e.stopPropagation();began=true;try{b.setPointerCapture(e.pointerId);}catch{}});
 b.addEventListener('pointerup',e=>{if(!began||b.hidden)return;began=false;e.stopPropagation();e.preventDefault();lastPress=performance.now();action();});
 b.addEventListener('pointercancel',()=>{began=false;});b.addEventListener('click',e=>{if(performance.now()-lastPress>600)action();});container.append(b);return b;
}

// An authored Blender room covers the real loading stage. It never simulates
// progress; the image remains closed until the destination rendered its first frame.
export function hangarLoading(trip,element){if(!trip||!element)return null;const image=new URL('./assets/aegis-rd/sas-loading.webp?v=1',import.meta.url).href;
 element.style.backgroundImage=`linear-gradient(transparent 25%,#090a0ed9),url("${image}")`;element.style.backgroundSize='cover';element.style.backgroundPosition='center';
 return ()=>{const shutter=document.createElement('div');shutter.setAttribute('aria-hidden','true');shutter.style.cssText=`position:fixed;inset:0;z-index:90;pointer-events:none;background:#101217 url("${image}") center/cover;clip-path:inset(0 0 0 0);transition:clip-path .85s cubic-bezier(.36,.03,.20,1)`;document.body.append(shutter);requestAnimationFrame(()=>requestAnimationFrame(()=>{shutter.style.clipPath='inset(0 0 100% 0)';setTimeout(()=>shutter.remove(),1000);}));};}

// Route changes only from a geometric crossing of a real portal; a button alone cannot call this.
export function crossVehicleScene(storage,trip,target,motion,spheres){const old=read(storage);if(!old||old.id!==trip?.id||old.kind==='foot'||!['hangar','vallee'].includes(target)||old.segment===target||!motion)return null;const t={...old,...flags(spheres||old),segment:target,direction:target==='hangar'?'in':'out',motion};try{storage.setItem(KEY,JSON.stringify(t));return {...t,url:makeURL(t)};}catch{return null;}}
