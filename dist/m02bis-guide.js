import {arrowGuidance} from './objective-arrow.js';
import {BATTERY,RADIO,CRANK,STREET_CLINIC,STREET_TERMINAL,canOccupy} from './m02bis-world.js?v=usages-1-sas-lateral-1';
import {TRANSIT_CONSOLE,transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
import {TOWER_BADGE,VAULT_READER,VAULT_MODULE} from './m02bis-tower.js?v=usages-1';
import {DOCK_CONTROL} from './m02bis-dock.js?v=usages-1';

const target=(label,x,z,r,{mode='ground',action=false}={})=>({label,x,z,r,mode,action});
const action=(label,d,r,x=d.x,z=d.z)=>target(label,x,z,r,{action:true});
const endpoints={
 lift:target('Sortie du monte-charge',38.36,92,.53),
 clinic:target('Porte du dispensaire',20,88.72,.47),
 register:action('Registre du dispensaire',{x:22,z:84.06},.46,22,84.59),
 radioWait:target('Sas du poste radio',34,91.46,.60),
 radioEntry:target('Entrée du poste radio',34,88.69,.47),
 battery:action('Banc de batteries',BATTERY,.38,31.51,87.39),
 radio:action('Radio des Épars',RADIO,.36,32,82.88),
 marketWait:target('Rideau du marché couvert',14.15,92,.63),
 marketEntry:target('Entrée du marché couvert',10.91,92,.35),
 crank:action('Manivelle de la grille',CRANK,.46,4.62,82.31),
 street:target('Sortie vers la rue',0,77.86,.43),
 aid:action('Poste de soins d’Inès',STREET_CLINIC,.83),
 helix:action('Terminal HELIX',STREET_TERMINAL,.40,-7.42,14.20),
 right:target('Pied de l’escalier droit',7.45,9.12,.31),
 bridge:target('Terminal de la passerelle',0,-17.98,.65,{mode:'upper',action:true}),
 left:target('Descente par l’escalier gauche',-7.45,-46.71,.26,{mode:'upper'}),
 transitConsole:action('Pupitre à gauche du sas',TRANSIT_CONSOLE,.70,TRANSIT_CONSOLE.x,TRANSIT_CONSOLE.z),
 transitGate:target('Entrée du sas du Transit',-5,-60.28,.35),
 parvis:target('Parvis, au-delà du sas',-5,-76.02,.52),
 badge:action('Badge du poste de contrôle',TOWER_BADGE,.65),
 reader:action('Lecteur du coffre',VAULT_READER,.70),
 vaultEntry:target('Entrée du coffre de données',-15.49,-87.99,.53),
 module:action('Module de décryptage',VAULT_MODULE,.77),
 dockWait:target('Passage vers le quai',12.15,-88.00,.64),
 dockEntry:target('Entrée du quai',15.18,-88.00,.62),
 dockControl:action('Pupitre de verrouillage du convoi',DOCK_CONTROL,.69)
};
export function m02GuideGoal(n,p,state){
 const {flags:g=[],patrolCleared=false,hold='',enemies=0,foe=null}=state;
 switch(n){
  case 0:return g[0]?endpoints.lift:null;
  case 1:return endpoints.clinic;
  case 2:return endpoints.register;
  case 3:return g[1]?endpoints.radioEntry:endpoints.radioWait;
  case 4:return endpoints.battery;
  case 5:return endpoints.radio;
  case 6:return g[2]?endpoints.marketEntry:endpoints.marketWait;
  case 7:return p.x>=11.5?endpoints.marketEntry:null;
  case 8:return hold==='grille'?null:endpoints.crank;
  case 9:return g[3]&&g[4]?endpoints.street:null;
  case 10:return endpoints.aid;
  case 11:return patrolCleared?endpoints.helix:foe?target('Patrouille du Directoire',foe.x,foe.z,2.4):null;
  case 12:return g[5]?p.y>.085||Math.abs(p.x-7.45)<.69&&p.z>=8.19&&p.z<9.36?endpoints.bridge:endpoints.right:null;
  case 13:return g[5]?p.y>.085?endpoints.left:endpoints.transitConsole:null;
  case 14:return g[6]&&g[7]?endpoints.parvis:endpoints.transitGate;
  case 16:return endpoints.badge;
  case 17:return endpoints.reader;
  case 18:return !g[9]?null:p.x>-14.7?endpoints.vaultEntry:enemies?null:endpoints.module;
  case 19:return !g[10]?endpoints.dockWait:p.x<14.54?endpoints.dockEntry:enemies||hold==='quai'?null:endpoints.dockControl;
  default:return null;
 }
}
const upperFoot=(x,z)=>Math.abs(x-7.45)<=.89&&z>=9&&z<=9.58||Math.abs(x+7.45)<=.89&&z>=-47.19&&z<=-46.55;
const highSurface=(x,z)=>transitSurface(x,z,.32);
const planar=(x,z,g,r=.30)=>canOccupy(x,z,g[0],r,...g.slice(1));
function access(goal,g,p){
 if(goal.mode==='upper')return (x,z)=>highSurface(x,z)!==null||upperFoot(x,z)&&planar(x,z,g);
 const r=p&&!planar(p.x,p.z,g)? .27:.30;
 return (x,z)=>planar(x,z,g,r);
}
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const neighbors=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function queue(){
 const a=[];
 return {size:()=>a.length,add(v){
  let i=a.length; a.push(v);
  while(i>0){const j=(i-1)>>1;if(a[j].f<=v.f)break;a[i]=a[j];i=j;}
  a[i]=v;
 },take(){
  const v=a[0],tail=a.pop();if(!a.length)return v;
  let i=0;
  while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(tail.f<=a[j].f)break;a[i]=a[j];i=j;}
  a[i]=tail;return v;
 }};
}
function line(a,b,can,mode='ground'){
 const steps=Math.max(1,Math.ceil(length(a,b)/.135));
 let h=highSurface(a.x,a.z)??0;
 for(let i=1;i<=steps;i++){
  const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  if(!can(x,z))return false;
  if(mode==='upper'){
   const next=highSurface(x,z)??0;
   if(Math.abs(h-next)>.23)return false;
   h=next;
  }
 }
 return true;
}
export function findM02GuidePath(p,goal,g,{step=.39,limit=9000}={}){
 if(!goal)return null;
 if(length(p,goal)<goal.r)return [];
 const can=access(goal,g,p),mode=goal.mode;
 if(line(p,goal,can,mode))return [{x:goal.x,z:goal.z}];
 const point=(i,j)=>({x:p.x+i*step,z:p.z+j*step});
 const key=(i,j)=>i+':'+j,q=queue(),seen=new Set(),memo=new Map(),best=new Map();
 function open(i,j){
  const k=key(i,j);if(memo.has(k))return memo.get(k);
  const a=point(i,j),v=a.x>-41&&a.x<46&&a.z>-96.1&&a.z<98.2&&can(a.x,a.z);memo.set(k,v);
  return v;
 }
 const start={i:0,j:0,c:0,f:length(p,goal),parent:null};
 best.set('0:0',start);q.add(start);let end=null;
 while(q.size()&&seen.size<limit){
  const at=q.take(),k=key(at.i,at.j),a=point(at.i,at.j);
  if(seen.has(k)||best.get(k)!==at)continue;
  seen.add(k);
  if(length(a,goal)<goal.r){end=at;break;}
  if(length(a,goal)<step*1.8&&line(a,goal,can,mode)){
   end={point:goal,parent:at};break;
  }
  for(const [di,dj] of neighbors){
   const i=at.i+di,j=at.j+dj,l=key(i,j);
   if(seen.has(l)||!open(i,j)||di&&dj&&(!open(i,at.j)||!open(at.i,j)))continue;
   const b=point(i,j),c=at.c+step*(di&&dj?Math.SQRT2:1);
   if((best.get(l)?.c??Infinity)<=c||!line(a,b,can,mode))continue;
   const n={i,j,c,f:c+length(b,goal)*1.24,parent:at};
   best.set(l,n);q.add(n);
  }
 }
 if(!end)return null;
 const raw=[];while(end){raw.push(end.point||point(end.i,end.j));end=end.parent;}raw.reverse();
 const route=[];
 for(let i=0;i<raw.length-1;){
  let j=i+1;
  for(let k=i+2;k<raw.length;k++){if(!line(raw[i],raw[k],can,mode))break;j=k;}
  route.push(raw[j]);i=j;
 }
 return route;
}
const height=(p,mode)=>mode==='upper'?highSurface(p.x,p.z)??0:0;
const metres=(p,route,mode)=>Math.ceil(route.reduce((a,b)=>({x:b.x,z:b.z,d:a.d+Math.hypot(a.x-b.x,a.z-b.z,height(a,mode)-height(b,mode))}),{...p,d:0}).d);
export function createM02RouteGuide(){
 let path=null,key='',origin=null,last=-Infinity,checked=null,checkedAt=-Infinity,blocked=false;
 const clear=()=>{path=null;key='';origin=null;checked=null;blocked=false;};
 return {
  update(now,p,goal,flags){
   if(!goal){if(key||origin)clear();return null;}
   const next=goal.label+':'+flags.map(Number).join('');
   if(length(p,goal)<goal.r){
    if(key||origin)clear();
    return goal.action?{title:goal.label,bearing:0,route:'0 m',at:{x:goal.x,z:goal.z,y:height(goal,goal.mode)}}:null;
   }
   const changed=key!==next;
   if(!changed&&path?.length&&(!checked||length(checked,p)>.20||now-checkedAt>=450)){
    const can=access(goal,flags,p),visible=(q)=>line(p,q,can,goal.mode);
    while(path.length>1&&length(p,path[0])<.56&&visible(path[1]))path.shift();
    blocked=!visible(path[0]);checked={x:p.x,z:p.z};checkedAt=now;
   }
   const moved=origin&&length(origin,p)>1.85;
   if(changed||!origin||now-last>=390&&(blocked||moved)){
    path=findM02GuidePath(p,goal,flags);key=next;origin={x:p.x,z:p.z};
    last=checkedAt=now;checked=origin;blocked=false;
   }else if(blocked)return null;
   if(!path?.length)return null;
    const q=path[0],d=length(p,q);
   // Even the last short step at a corner keeps its bearing, not a forward arrow.
   const ahead=d>1e-4&&d<.35?{x:p.x+(q.x-p.x)*.36/d,z:p.z+(q.z-p.z)*.36/d}:q;
   return {title:goal.label,bearing:arrowGuidance(p,ahead,p.yaw)?.bearing??0,route:Math.max(1,metres(p,path,goal.mode))+' m',at:{x:q.x,z:q.z,y:height(q,goal.mode)},chemin:path.map(a=>({x:a.x,z:a.z,y:height(a,goal.mode)}))};
  }
 };
}
