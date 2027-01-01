// Manual sphere command in four authored, fictional compartment routes.
// Only an explicit action at a terminal arms success; the player fields and
// checkpoint are never advanced by distance or time alone.
import {COAST_DONE} from './prison-state.js?v=coups-1';
const RULES=Object.freeze({
 'vent-hatch':{stage:0,next:1,door:'Door_Vent',authorize:'roof',label:'Déverrouiller la trappe',hint:'Approche-toi de la trappe de maintenance.',action:'Impulsion PINK · ouvrir la trappe'},
 surveillance:{stage:2,next:3,door:'Door_Surveillance',authorize:'surveillance-console',label:'Isoler la surveillance',hint:'Rejoins le poste de surveillance. Confie le passage à CAR-14.',action:'Brouillage PINK · isoler la surveillance'},
 'sewer-in':{stage:3,key:'sewerIn',next:4,door:'Door_Sewer_In',authorize:'surveillance',label:'Déverrouiller le premier sas',hint:'À droite du couloir, envoie CAR-14 dans la petite gaine.',action:'Couper le verrou PINK du sas'},
 'sewer-out':{stage:4,key:'sewerOut',next:5,door:'Door_Sewer_Out',authorize:'sewer-in',label:'Déverrouiller le deuxième sas',hint:'À gauche, confie le second sas à CAR-14.',action:'Couper le verrou PINK du sas'}
});
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const xyz=p=>[p.x,p.elevation??p.y,p.z];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function normalizeSpherePuzzleProgress(state){
 return {...state,spherePuzzleSolved:{
  sewerIn:state.stage>=4||state.stage>=3&&state.spherePuzzleSolved?.sewerIn===true,
  sewerOut:state.stage>=5||state.stage>=4&&state.spherePuzzleSolved?.sewerOut===true
 }};
}
export function spherePuzzleSolved(state,id){
 const r=RULES[id];return !!r&&(state.stage>=r.next||!!r.key&&state.stage>=r.stage&&state.spherePuzzleSolved?.[r.key]===true);
}
// Coffret PINK de chaque énigme (fenêtre lumineuse modélisée dans Blender, tournée vers +z) : la sphère se place devant et le regarde.
export const COFFRETS=Object.freeze({'vent-hatch':[1.44,9.1,112.34],surveillance:[5.06,11.62,94.86],'sewer-in':[2.62,.98,68.34],'sewer-out':[-2.62,3.54,29.34]});
const doux=(r,l)=>{const t=Math.max(0,Math.min(1,1-r/l));return t*t*(3-2*t);};
export function poseDevantCoffret(id,pose,restant){
 const c=COFFRETS[id];if(!c)return pose;const k=doux(restant,.34),g=doux(restant,.6),face=[c[0],c[1],c[2]+.56],position=pose.position.map((v,i)=>v+(face[i]-v)*k);
 const vers=c.map((v,i)=>v-position[i]),l=Math.hypot(...vers)||1,d=pose.direction.map((v,i)=>v*(1-g)+vers[i]/l*g),n=Math.hypot(...d);return {position,direction:n>.05?d.map(v=>v/n):vers.map(v=>v/l)};
}
export function requiredSpherePuzzle(state){
 if(state.completed||state.approach<2||state.coast<COAST_DONE)return null;
 return Object.keys(RULES).find(id=>RULES[id].stage===state.stage&&!spherePuzzleSolved(state,id))||null;
}
export function markSpherePuzzleSolved(state,id){
 const rule=RULES[id];
 if(!rule?.key||requiredSpherePuzzle(state)!==id)return state;
 const normalized=normalizeSpherePuzzleProgress(state);
 return {...normalized,spherePuzzleSolved:{...normalized.spherePuzzleSolved,[rule.key]:true}};
}
export function spherePuzzleRule(id){return RULES[id]||null;}
export function createPrisonSpherePuzzles(manifest){
 const specs=manifest.spherePuzzles||[];
 if(specs.length!==4||new Set(specs.map(s=>s.id)).size!==4)throw Error('Parcours des sphères Blender incomplets');
 const routes=new Map();
 for(const s of specs){
  const rule=RULES[s.id];
  if(!rule||s.mode!=='manual-sphere'||s.fictionalInterface!==true||s.door!==rule.door||s.authorize!==rule.authorize||!point(s.player)||!Array.isArray(s.path)||!s.path.length||!s.path.every(point)||!Number.isFinite(s.interactionRadius)||s.interactionRadius<=0||s.interactionRadius>2||
     !Number.isFinite(s.radius)||s.radius<.20||typeof s.indicator!=='string'||typeof s.core!=='string')throw Error('Parcours de sphère Blender incohérent : '+s.id);
  routes.set(s.id,s);
 }
 let run=null;
 function near(state,p){
  const id=requiredSpherePuzzle(state),spec=routes.get(id);if(!spec||!p||!p.grounded)return null;
  const [x,y,z]=spec.player;if(Math.abs((p.elevation??p.y)-y)>.95||Math.hypot(p.x-x,p.z-z)>spec.interactionRadius)return null;
  return spec;
 }
 function start(state,p,origin,approach=[]){
  const spec=near(state,p);if(run||!spec||!point(origin)||!Array.isArray(approach)||!approach.every(point))return false;
  const route=[origin,...approach,...spec.path].filter((v,i,a)=>i===0||distance(v,a[i-1])>.001).map(v=>[...v]);
  const lengths=[0];for(let i=1;i<route.length;i++)lengths.push(lengths[i-1]+distance(route[i-1],route[i]));
  const total=lengths.at(-1);if(total<.1)return false;
  run={id:spec.id,route,lengths,total,distance:0,phase:'manual',activated:false};
  return true;
 }
 function pose(){
  if(!run)return null;
  const d=run.distance,l=run.lengths,p=run.route;let i=1;while(i<l.length-1&&d>l[i])i++;
  const length=l[i]-l[i-1],u=clamp((d-l[i-1])/length,0,1),a=p[i-1],b=p[i];
  const direction=b.map((x,j)=>(x-a[j])/length*(run.phase==='return'||run.phase==='cancel'?-1:1));
  return {position:a.map((x,j)=>x+(b[j]-x)*u),direction};
 }
 function interact(){
  if(!run)return null;
  if(run.phase==='manual'){
   if(run.distance>=run.total-.055){run.distance=run.total;run.phase='armed';run.activated=true;return 'activated';}
   run.phase='cancel';return 'cancel';
  }
  if(run.phase==='armed'){run.phase='return';return 'return';}
  return null;
 }
 function step(dt,move=0){
  if(!run)return null;
  dt=clamp(Number(dt)||0,0,.1);
  if(run.phase==='manual')run.distance=clamp(run.distance+clamp(Number(move)||0,-1,1)*1.20*dt,0,run.total);
  else if(run.phase==='return'||run.phase==='cancel')run.distance=Math.max(0,run.distance-1.55*dt);
  if((run.phase==='return'||run.phase==='cancel')&&run.distance===0){
   const event={id:run.id,success:run.phase==='return'&&run.activated===true,pose:pose()};
   run=null;return event;
  }
  return null;
 }
 return {
  get active(){return !!run;},get id(){return run?.id||null;},get phase(){return run?.phase||'idle';},get activated(){return !!run?.activated;},
  get progress(){return run?run.distance/run.total:0;},get atTerminal(){return !!run&&run.distance>=run.total-.055;},
  near,start,pose,interact,step,reset(){run=null;},
  spec:id=>routes.get(id)||null,
  action(){if(!run)return null;if(run.phase==='manual')return run.distance>=run.total-.055?RULES[run.id].action:'Annuler · retour joueur';if(run.phase==='armed')return 'Revenir au joueur';return null;},
  snapshot:()=>run?{id:run.id,phase:run.phase,distance:run.distance,total:run.total,activated:run.activated,pose:pose()}:null
 };
}
