// Pink Wars local vehicle scene: only existing video-game map collision/coordinates.
import {CHASSE_COLLIDERS,RD_COLLIDERS,RD_HALL,RD_HANGAR,RD_HANGAR_OUTER,RD_PARK,RD_ORIGIN,rdLocal} from './aegis-rd-layout.js?v=rd7-b03';
import {installT01} from './aegis-t01.js?v=grand-hall-1';
import {hangarColliders} from './goeland-hangar.js?v=grand-hall-1';
// Le bout de chaque canon, les épaules, les bords de nacelle et la poupe.
export const CHASSE_POINTS=[[0,0],[0,-3.85],[0,3.84],...[-1,1].flatMap(s=>[[s*.6,-4.26],[s*2.23,-1.86],[s*2.14,2.17],[s*1.35,0],[s*.86,3.15]])];
export const PARK=RD_PARK;
export const VALLEY_GATE=Object.freeze({x:17.2,z:-1.0,width:16.8,height:4.5,depth:.38,travel:4.65});
const dims=Object.freeze({chasse:{halfLong:4.26,halfWidth:2.24,height:2.10},t01:{halfLong:2.65,halfWidth:1.13,height:2.25},shaheen:{halfLong:6.72,halfWidth:4.55,height:2.984}});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const measureAt=(kind,s)=>{const d=dims[kind],a=Math.abs(Math.cos(s.yaw||0)),b=Math.abs(Math.sin(s.yaw||0));return {z:d.halfLong*a+d.halfWidth*b,x:d.halfWidth*a+d.halfLong*b,height:d.height};};
const atGate=(s,m,g,extra=.35)=>Math.abs(s.z-g.z)<m.z+extra&&Math.abs(s.x-g.x)<g.width/2+m.x+.15;
/**
 * Porte unique, automatique, pour la page de secours (une scène à la fois). Dans le hangar elle attend que l'aperçu de la
 * vallée soit prêt (`autoriser`). Dans le monde commun, c'est creerPorte (sortie-terrain.js).
 */
export function createHangarInterlock(kind,{entry='park',interior=true}={}){
 const d=interior?RD_HANGAR_OUTER:VALLEY_GATE,ouverte=interior?entry==='return':entry==='outbound',outer={open:ouverte?1:0,requested:ouverte?1:0};
 let node=null,pret=!interior||ouverte;
 function step(dt,s,person){
  dt=clamp(dt||0,0,.2);const m=person?{x:.26,z:.26}:measureAt(kind,s),q=person||s,ecart=Math.abs(q.z-d.z)-m.z;
  outer.requested=pret&&Math.abs(q.x-d.x)<d.width/2+1.5&&ecart<(person?3.2:8)+(outer.requested?1.5:0)?1:0;
  if(!(outer.requested<outer.open&&(atGate(s,measureAt(kind,s),d)||person&&atGate(person,m,d,.25))))outer.open=clamp(outer.open+Math.sign(outer.requested-outer.open)*Math.min(Math.abs(outer.requested-outer.open),dt/1.2),0,1);
  if(node)node.node.position.y=node.origin+d.travel*outer.open;
 }
 function crossing(before,s){const m=measureAt(kind,s);if(outer.open<.999||Math.abs(s.x-d.x)+m.x>d.width/2-.16||s.y+m.height>d.height-.04)return false;return interior?before.z<=d.z&&s.z>d.z:before.z>=d.z&&s.z<d.z;}
 function blocked(x,z,y=0){if(Math.abs(z-d.z)>=d.depth/2+.06)return false;const e=Math.abs(x-d.x);return !interior&&e>=d.width/2-.02&&e<d.width/2+.55||e<d.width/2+.02&&(outer.open<.999||y>outer.open*d.travel-.03);}
 return {state:{outer,interior},snapshot:()=>({outer:{...outer},scene:interior?'hangar':'vallee'}),autoriser(){pret=true;},step,crossing,blocked,attach(k,n){if(n&&k==='outer')node={node:n,origin:n.position.y};}};
}
function localBox(b){const q=rdLocal(b.x,b.z);return {...b,x:q.x,z:q.z,y:b.y-RD_ORIGIN.y,hx:b.hz,hz:b.hx};}
const inBox=(o,x,z,pad=0)=>o.shape==='disc'?Math.hypot(x-o.x,z-o.z)<o.radius+pad:Math.abs(x-o.x)<o.hx+pad&&Math.abs(z-o.z)<o.hz+pad;
export function createHangarTerrain(kind,interlock){const l={stations:[],colliders:[]};installT01(l);
 const dynamicT01=/^rd-t01-(avant|treuil|plancher|arceau|plateau|tourelle|roue|borne)/;
 const base=RD_COLLIDERS.filter(o=>o.id!=='rd-hangar-cradle').concat(kind!=='t01'?l.colliders:l.colliders.filter(o=>!dynamicT01.test(o.id)),kind!=='shaheen'?hangarColliders():[],kind==='chasse'?[]:CHASSE_COLLIDERS).map(localBox);
 const platform=base.find(o=>o.id==='rd-t01-pont');const solids=base.filter(o=>o!==platform);
 // Grotte, grand hall, puis la baie de la porte.
 const area=(x,z)=>z>=37.8&&(z<60.5?x>-14.74&&x<14.74:z<73.3?(x>RD_HALL.x0+.02||x> -31.5&&z>60.9&&z<72.9)&&x<RD_HALL.x1-.7:z<=81&&Math.abs(x-RD_HANGAR.x)<RD_HANGAR.width/2-.03);
 const support=(x,z)=>platform&&inBox(platform,x,z)?Math.max(0,platform.y+platform.height):0;
 // A hard collision for the actual walls, jambs, stationary equipment and gates.
 // The small bench platform is an authored walkable surface.
 const bloque=(x,z)=>!area(x,z)||interlock.blocked(x,z)||solids.some(o=>o.y<2.2&&o.y+o.height>.26&&inBox(o,x,z)); // 2,2 m : le 4×4 ne passe pas sous les rotors du Shaheen garé
 const surface=(x,z)=>{if(!area(x,z)||interlock.blocked(x,z))return Infinity;let h=support(x,z);for(const o of solids)if(o.y<3.15&&o.y+o.height>.25&&inBox(o,x,z)){if(o.kind==='rd-wall'||o.kind==='rd-sas-frame'||o.kind==='rd-hangar-leaf')return Infinity;h=Math.max(h,o.y+o.height);}return h;};
 // Le Shaheen garé arrête aussi la caméra du 4×4 (coque et ailes, au-dessus de ses patins).
 const coque=q=>kind!=='shaheen'&&q.y>.9&&q.y<3.1&&((q.x-PARK.shaheen.x)/4.75)**2+((q.z-PARK.shaheen.z)/6.95)**2<1;
 function segment(a,b,mode){const dessous=coque(a);const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),N=Math.max(2,Math.ceil(L/.12));for(let i=1;i<=N;i++){const t=i/N,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(mode==='floor'?y<support(x,z)+.1:!area(x,z)||y>(z>60.5?6.25:5.65)||interlock.blocked(x,z,y)||!dessous&&coque({x,y,z})||solids.some(o=>y>o.y-.03&&y<o.y+o.height+.05&&inBox(o,x,z,/crane-support/.test(o.id)?.5:0)))return t;}return null;}
 return {DEPART:PARK[kind],solTerrain:()=>0,solRoulant:support,adherence:()=>.78,matiere:()=> 'concrete',bloque,surface,impactSol:(a,b)=>segment(a,b,'floor'),impactVolume:(a,b)=>segment(a,b,'volume'),bounds:area};
}
export function limitHangarShaheen(before,e,terrain){if(e.mode!=='pilote')return;const m=measureAt(e.chasse?'chasse':'shaheen',e),overGate=atGate(e,m,RD_HANGAR_OUTER,.0),maxY=(overGate||e.chasse?4.5:5.8)-m.height-.20;
 if(e.y>maxY){e.y=maxY;e.vy=Math.min(0,e.vy);}
 // Reject a move into a closed narrow gate or a wall rather than letting an
 // invalid support surface raise the game vehicle through the ceiling.
 const pts=e.chasse?CHASSE_POINTS:[[0,0],[-4.45,-3.66],[4.45,-3.66],[-4.45,4.59],[4.45,4.59],[0,-6.65],[0,6.52],[-2,-5],[2,-5],[-2,5],[2,5]];const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 if(pts.some(([x,z])=>!Number.isFinite(terrain.surface(e.x+c*x+s*z,e.z-s*x+c*z)))){Object.assign(e,{x:before.x,z:before.z,yaw:before.yaw,vx:0,vz:0});e.y=Math.min(e.y,maxY);}
}
export function mapTransfer(kind,s,to){const offset=s.x-(to==='vallee'?RD_HANGAR.x:VALLEY_GATE.x);return {x:(to==='vallee'?VALLEY_GATE.x:RD_HANGAR.x)+offset,z:(to==='vallee'?VALLEY_GATE.z:RD_HANGAR_OUTER.z)+(s.z-(to==='vallee'?RD_HANGAR_OUTER.z:VALLEY_GATE.z)),yaw:s.yaw,y:s.y??0,altitude:Math.max(0,s.y-(s.sol??0)),phase:s.phase??'sol',u:s.u??0,w:s.w??0,r:s.r??0,vx:s.vx??0,vz:s.vz??0,vy:s.vy??0,charge:s.charge??.86,antipatinage:s.antipatinage!==false};}
export function parked(kind,s){const p=PARK[kind];return Math.hypot(s.x-p.x,s.z-p.z)<1.25&&Math.abs(Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw)))<.42&&Math.hypot(s.u??s.vx??0,s.w??s.vz??0)<.35&&(kind==='t01'||s.phase==='sol');}
/** Page de secours (une scène à la fois) : la vallée, plus le couloir du sas creusé dans la falaise derrière la porte `VALLEY_GATE`. */
export function valleeAvecSas(brut,lock,surface=null,hauteur=()=>0){
 const dans=(x,z)=>z<VALLEY_GATE.z+.6&&z>VALLEY_GATE.z-18&&Math.abs(x-VALLEY_GATE.x)<VALLEY_GATE.width/2-.02;
 return {...brut,solTerrain:(x,z)=>dans(x,z)?0:brut.solTerrain(x,z),solRoulant:(x,z)=>dans(x,z)?0:brut.solRoulant(x,z),bloque:(x,z)=>lock.blocked(x,z)||!dans(x,z)&&brut.bloque(x,z),
  ...(surface?{surface:(x,z)=>dans(x,z)?hauteur()>1.45?8:lock.blocked(x,z)?Infinity:0:surface(x,z)}:{})};
}
