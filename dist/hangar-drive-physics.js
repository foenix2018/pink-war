// Pink Wars local vehicle scene: only existing video-game map collision/coordinates.
import {RD_COLLIDERS,RD_HANGAR,RD_HANGAR_OUTER,RD_ORIGIN,rdLocal} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
import {installT01} from './aegis-t01.js?v=3-tenues';
import {hangarColliders} from './goeland-hangar.js?v=drive-park-2';
export const PARK=Object.freeze({t01:{x:9,z:50.4,yaw:Math.PI/2},shaheen:{x:-9.05,z:45.8,yaw:0}});
export const VALLEY_GATE=Object.freeze({x:17.2,z:-1.0,width:16.8,height:4.5,depth:.38,travel:4.65});
const dims=Object.freeze({t01:{halfLong:2.65,halfWidth:1.13,height:2.25},shaheen:{halfLong:6.72,halfWidth:4.55,height:2.984}});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const measureAt=(kind,s)=>{const d=dims[kind],a=Math.abs(Math.cos(s.yaw||0)),b=Math.abs(Math.sin(s.yaw||0));return {z:d.halfLong*a+d.halfWidth*b,x:d.halfWidth*a+d.halfLong*b,height:d.height};};
const atGate=(s,m,g,extra=.35)=>Math.abs(s.z-g.z)<m.z+extra&&Math.abs(s.x-g.x)<g.width/2+m.x+.15;
const door=()=>({open:0,requested:0});
export function createHangarInterlock(kind,{entry='park',initialInner=false,interior=true}={}){
 const inner=door(),outer=door(),outerDef=interior?RD_HANGAR_OUTER:VALLEY_GATE;
 if(interior&&entry==='return'){outer.open=outer.requested=1;}
 else if(interior&&initialInner){inner.open=inner.requested=1;}
 else if(!interior&&entry==='outbound'){outer.open=outer.requested=1;}
 const state={inner,outer,interior};let nodes={},direction=entry==='return'?'in':'out',seenOutside=false;
 function seal(){inner.requested=0;outer.requested=0;}
 function snapshot(){return {inner:{...inner},outer:{...outer},direction,scene:interior?'hangar':'vallee'};}
 function activate(s){const m=measureAt(kind,s);
  if(!interior){if(Math.abs(s.z-outerDef.z)>m.z+8||Math.abs(s.x-outerDef.x)>outerDef.width/2+2)return 'Approche de la porte du hangar.';outer.requested=outer.requested?0:1;return outer.requested?'Ouverture du sas extérieur.':'Fermeture de la porte extérieure.';}
  const nearInner=Math.abs(s.z-RD_HANGAR.z)<=m.z+5,nearOuter=Math.abs(s.z-outerDef.z)<=m.z+5;
  if(nearOuter&&(!nearInner||s.z>(RD_HANGAR.z+outerDef.z)/2||direction==='out'&&s.z-m.z>RD_HANGAR.z+.38)){
   if(inner.open>.001||inner.requested){inner.requested=0;return 'Fermeture intérieure requise avant ouverture extérieure.';}
   outer.requested=outer.requested?0:1;return outer.requested?'Ouverture extérieure du sas.':'Fermeture extérieure du sas.';
  }
  if(nearInner){if(outer.open>.001||outer.requested){outer.requested=0;return 'Fermeture extérieure requise avant ouverture intérieure.';}inner.requested=inner.requested?0:1;return inner.requested?'Ouverture de la porte intérieure.':'Fermeture de la porte intérieure.';}
  return 'Approche de la porte du hangar.';
 }
 function context(s){const m=measureAt(kind,s);if(!interior)return Math.abs(s.z-outerDef.z)<=m.z+8&&Math.abs(s.x-outerDef.x)<=outerDef.width/2+2?'PORTE HANGAR · '+(outer.requested?'FERMER':'OUVRIR'):'';
  const ni=Math.abs(s.z-RD_HANGAR.z)<=m.z+5,no=Math.abs(s.z-outerDef.z)<=m.z+5;
  if(no&&(!ni||s.z>(RD_HANGAR.z+outerDef.z)/2||direction==='out'&&s.z-m.z>RD_HANGAR.z+.38))return inner.open>.001||inner.requested?'FERMER PORTE INTÉRIEURE':'PORTE EXTÉRIEURE · '+(outer.requested?'FERMER':'OUVRIR');
  if(ni)return outer.open>.001||outer.requested?'FERMER PORTE EXTÉRIEURE':'PORTE INTÉRIEURE · '+(inner.requested?'FERMER':'OUVRIR');return '';
 }
 function step(dt,s,person){dt=clamp(dt||0,0,.2);const m=measureAt(kind,s);
  if(interior){
   // Close behind the entire game vehicle, never through an occupant.
   if(direction==='out'&&s.z-m.z>RD_HANGAR.z+.38&&s.z<outerDef.z)inner.requested=0;
   if(direction==='in'&&s.z+m.z<outerDef.z-.38)outer.requested=0;
   if(direction==='in'&&s.z+m.z<RD_HANGAR.z-.45)direction='out';
   if(inner.requested&&outer.open>.001)inner.requested=0;if(outer.requested&&inner.open>.001)outer.requested=0;
  }else if(entry==='outbound'&&!seenOutside&&s.z-m.z>outerDef.z+.4){seenOutside=true;outer.requested=0;}
  for(const [k,g,d]of [['inner',inner,RD_HANGAR],['outer',outer,outerDef]]){
   if(k==='inner'&&!interior)continue;const occupied=atGate(s,m,d)||person&&atGate(person,{x:.26,z:.26},d,.25);
   if(!(g.requested<g.open&&occupied))g.open=clamp(g.open+Math.sign(g.requested-g.open)*Math.min(Math.abs(g.requested-g.open),dt/1.8),0,1);
   if(nodes[k])nodes[k].node.position.y=nodes[k].origin+d.travel*g.open;
  }
 }
 function crossing(before,s){const m=measureAt(kind,s),d=outerDef;if(outer.open<.999||!outer.requested||Math.abs(s.x-d.x)+m.x>d.width/2-.16||s.y+m.height>d.height-.04)return false;
  if(interior){if(inner.open>.001||inner.requested)return false;return before.z<=d.z&&s.z>d.z&&s.z>before.z;}
  return before.z>=d.z&&s.z<d.z&&s.z<before.z;
 }
 function blocked(x,z,y=0){if(!interior&&Math.abs(z-outerDef.z)<outerDef.depth/2+.06&&Math.abs(x-outerDef.x)>=outerDef.width/2-.02&&Math.abs(x-outerDef.x)<outerDef.width/2+.55)return true;for(const [g,d]of [[inner,RD_HANGAR],[outer,outerDef]]){if(d===RD_HANGAR&&!interior)continue;if(Math.abs(z-d.z)<d.depth/2+.06&&Math.abs(x-d.x)<d.width/2+.02&&(g.open<.999||y>g.open*d.travel-.03))return true;}return false;}
 function attach(k,node){if(node)nodes[k]={node,origin:node.position.y};}
 return {state,snapshot,activate,context,step,crossing,blocked,attach,seal};
}
function localBox(b){const q=rdLocal(b.x,b.z);return {...b,x:q.x,z:q.z,y:b.y-RD_ORIGIN.y,hx:b.hz,hz:b.hx};}
const inBox=(o,x,z,pad=0)=>o.shape==='disc'?Math.hypot(x-o.x,z-o.z)<o.radius+pad:Math.abs(x-o.x)<o.hx+pad&&Math.abs(z-o.z)<o.hz+pad;
export function createHangarTerrain(kind,interlock){const l={stations:[],colliders:[]};installT01(l);
 const dynamicT01=/^rd-t01-(avant|treuil|plancher|arceau|plateau|tourelle|roue|borne)/;
 const base=RD_COLLIDERS.filter(o=>o.id!=='rd-hangar-cradle').concat(kind==='shaheen'?l.colliders:l.colliders.filter(o=>!dynamicT01.test(o.id)),kind==='t01'?hangarColliders():[]).map(localBox);
 const platform=base.find(o=>o.id==='rd-t01-pont');const solids=base.filter(o=>o!==platform);
 const area=(x,z)=>z>=37.8&&z<=81.0&&(z<55.25?x>-14.74&&x<14.74:Math.abs(x-RD_HANGAR.x)<RD_HANGAR.width/2-.03);
 const support=(x,z)=>platform&&inBox(platform,x,z)?Math.max(0,platform.y+platform.height):0;
 // A hard collision for the actual walls, jambs, stationary equipment and gates.
 // The small bench platform is an authored walkable surface.
 const bloque=(x,z)=>!area(x,z)||interlock.blocked(x,z)||solids.some(o=>o.y<1.65&&o.y+o.height>.26&&inBox(o,x,z));
 const surface=(x,z)=>{if(!area(x,z)||interlock.blocked(x,z))return Infinity;let h=support(x,z);for(const o of solids)if(o.y<3.15&&o.y+o.height>.25&&inBox(o,x,z)){if(o.kind==='rd-wall'||o.kind==='rd-sas-frame'||o.kind==='rd-hangar-leaf')return Infinity;h=Math.max(h,o.y+o.height);}return h;};
 // Le Shaheen garé arrête aussi la caméra du 4×4 (coque et ailes, au-dessus de ses patins).
 const coque=q=>kind==='t01'&&q.y>.9&&q.y<3.1&&((q.x-PARK.shaheen.x)/4.75)**2+((q.z-PARK.shaheen.z)/6.95)**2<1;
 function segment(a,b,mode){const dessous=coque(a);const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),N=Math.max(2,Math.ceil(L/.12));for(let i=1;i<=N;i++){const t=i/N,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(mode==='floor'?y<support(x,z)+.1:!area(x,z)||y>5.65||interlock.blocked(x,z,y)||!dessous&&coque({x,y,z})||solids.some(o=>y>o.y-.03&&y<o.y+o.height+.05&&inBox(o,x,z,/crane-support/.test(o.id)?.5:0)))return t;}return null;}
 return {DEPART:PARK[kind],solTerrain:()=>0,solRoulant:support,adherence:()=>.78,matiere:()=> 'concrete',bloque,surface,impactSol:(a,b)=>segment(a,b,'floor'),impactVolume:(a,b)=>segment(a,b,'volume'),bounds:area};
}
export function limitHangarShaheen(before,e,terrain){if(e.mode!=='pilote')return;const m=measureAt('shaheen',e),overGate=[RD_HANGAR,RD_HANGAR_OUTER].some(g=>atGate(e,m,g,.0)),maxY=(overGate?4.5:5.8)-dims.shaheen.height-.20;
 if(e.y>maxY){e.y=maxY;e.vy=Math.min(0,e.vy);}
 // Reject a move into a closed narrow gate or a wall rather than letting an
 // invalid support surface raise the game vehicle through the ceiling.
 const pts=[[0,0],[-4.45,-3.66],[4.45,-3.66],[-4.45,4.59],[4.45,4.59],[0,-6.65],[0,6.52],[-2,-5],[2,-5],[-2,5],[2,5]];const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 if(pts.some(([x,z])=>!Number.isFinite(terrain.surface(e.x+c*x+s*z,e.z-s*x+c*z)))){Object.assign(e,{x:before.x,z:before.z,yaw:before.yaw,vx:0,vz:0});e.y=Math.min(e.y,maxY);}
}
export function mapTransfer(kind,s,to){const offset=s.x-(to==='vallee'?RD_HANGAR.x:VALLEY_GATE.x);return {x:(to==='vallee'?VALLEY_GATE.x:RD_HANGAR.x)+offset,z:(to==='vallee'?VALLEY_GATE.z:RD_HANGAR_OUTER.z)+(s.z-(to==='vallee'?RD_HANGAR_OUTER.z:VALLEY_GATE.z)),yaw:s.yaw,y:s.y??0,altitude:Math.max(0,s.y-(s.sol??0)),phase:s.phase??'sol',u:s.u??0,w:s.w??0,r:s.r??0,vx:s.vx??0,vz:s.vz??0,vy:s.vy??0,charge:s.charge??.86,antipatinage:s.antipatinage!==false};}
export function parked(kind,s){const p=PARK[kind];return Math.hypot(s.x-p.x,s.z-p.z)<1.25&&Math.abs(Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw)))<.42&&Math.hypot(s.u??s.vx??0,s.w??s.vz??0)<.35&&(kind!=='shaheen'||s.phase==='sol');}
/** Page de secours (une scène à la fois) : la vallée, plus le couloir du sas creusé dans la falaise derrière la porte `VALLEY_GATE`. */
export function valleeAvecSas(brut,lock,surface=null,hauteur=()=>0){
 const dans=(x,z)=>z<VALLEY_GATE.z+.6&&z>VALLEY_GATE.z-18&&Math.abs(x-VALLEY_GATE.x)<VALLEY_GATE.width/2-.02;
 return {...brut,solTerrain:(x,z)=>dans(x,z)?0:brut.solTerrain(x,z),solRoulant:(x,z)=>dans(x,z)?0:brut.solRoulant(x,z),bloque:(x,z)=>lock.blocked(x,z)||!dans(x,z)&&brut.bloque(x,z),
  ...(surface?{surface:(x,z)=>dans(x,z)?hauteur()>1.45?8:lock.blocked(x,z)?Infinity:0:surface(x,z)}:{})};
}
