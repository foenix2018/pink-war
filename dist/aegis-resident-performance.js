// Refuge-exclusive presentation cues, deterministic by resident and clock.
// They do not alter destinations, collisions, dialogue scripts or time-of-day.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const damp=(a,b,k,dt)=>a+(b-a)*(-Math.expm1(-k*Math.max(0,dt)));
export function residentIdleOffset(index,duration){return ((index+1)*.61803398875%1)*Math.max(0,duration||0);}
export function residentBodyActivity(role,index,t,reduced=false){
 const idle={torso:0,upperL:0,foreL:0,upperR:0,foreR:0,headRoll:0};
 if(reduced||['sleep','walk','rise','arrive'].includes(role))return idle;
 const phase=(index+1)*2.39996323,one=Math.max(0,Math.sin(t*.61+phase))**4,two=Math.max(0,Math.sin(t*.44+phase*1.73+.8))**5;
 const seated=['meal','bar','lounge'].includes(role)||role.startsWith('staff-radio-duty'),social=['chat','brief','staff-forum-intake','staff-briefing-officer'].includes(role),meal=role==='meal'||role==='bar',working=role==='repair'||role.startsWith('staff-canteen')||role==='staff-logistics-operator'||role.startsWith('staff-rd-research')||role.startsWith('staff-radio-duty');
 return {torso:(seated?.03:.008)*Math.sin(t*.72+phase)+(working?.052*one:0),
  upperL:working?.17*two:social?.15*two:.027*two,foreL:working?.30*two:social?.31*two:.033*two,
  upperR:meal?.38*one:working?.26*one:social?.22*one:.035*one,foreR:meal?.78*one:working?.48*one:social?.37*one:.045*one,
  headRoll:(social?.024:.012)*Math.sin(t*.53+phase)};
}
export function residentLook(p,player,{reduced=false}={}){
 if(reduced||!player||['sleep','walk','rise','arrive'].includes(p.role)||Math.abs((player.elevation??0)-p.y)>1.1)return null;
 const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz);if(d<.32||d>2.65)return null;
 const yaw=p.yaw||0,a=Math.atan2(dx,dz),relative=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
 if(Math.abs(relative)>1.23)return null;
 return {x:player.x,y:(player.elevation??0)+1.55,z:player.z,yaw:clamp(relative,-.65,.65)};
}
export function residentSeatBlend(current,seated,dt,initial=false){return initial?Number(seated):damp(current,Number(seated),6,dt);}
export function residentVisualYaw(current,target,dt,{snap=false,reduced=false}={}){
 if(snap||!Number.isFinite(current))return target;
 const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));return current+delta*(-Math.expm1(-(reduced?14:9)*Math.max(0,dt)));
}

// Furniture surface and social cues are sourced from the same layout as the
// rendered furniture and seats. No extra actors, collision proxies or assets.
import {REFUGE_STRUCTURE,REFUGE_DINING_CHAIRS} from './aegis-refuge-layout.js?v=forum-v1';
import {UPPER_BAR,BAR_OFFSET} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';
const diningTables=new Map(REFUGE_STRUCTURE.filter(p=>p.kind==='dining').map(p=>[p.id,p]));
const diningSeats=new Map(REFUGE_DINING_CHAIRS.map(p=>[p.id,p]));
const barTables=['long','long','long','long','round','round','counter','counter','counter'].map(k=>({...UPPER_BAR[k],id:'bar-'+k,x:UPPER_BAR[k].x+BAR_OFFSET.x,z:UPPER_BAR[k].z+BAR_OFFSET.z,y:UPPER_BAR.y,round:k==='round'}));
const tv={x:-22.85,z:28.81,y:-4.6+1.50};
const seatedRole=r=>['meal','bar','lounge'].includes(r)||r.startsWith('staff-radio-duty');
const stationary=p=>p&&!['sleep','walk','rise','arrive'].includes(p.role);
const smoothstep=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
export function residentSurface(p){
 if(p.role.startsWith('staff-radio-duty'))return {id:'radio-console',x:-8.98,z:48.45,y:-4.6,w:3.8,d:1.04,h:1.08};
 if(p.role==='meal')return diningTables.get(diningSeats.get(p.slot??p.chair)?.table)??diningTables.get(diningSeats.get(p.chair)?.table)??null;
 if(p.role==='bar')return barTables[Number(p.slot?.split('-').at(-1))]??null;
 return null;
}
function socialGroup(p){
 const table=residentSurface(p);if(table)return table.id;
 if(p.role==='lounge')return 'sofa-'+(p.x<-19?0:1);
 if(p.role==='chat')return 'cour';
 if(p.role.startsWith('staff-radio-duty'))return 'radio-operations';
 return null;
}
export function residentConversationPairs(people){
 const groups=new Map(),out=new Map();
 for(const p of people){if(!stationary(p))continue;const key=socialGroup(p);if(!key)continue;
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 for(const list of groups.values()){
  list.sort((a,b)=>a.id.localeCompare(b.id));
  const options=[];
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j],d=Math.hypot(a.x-b.x,a.z-b.z);
    if(Math.abs(a.y-b.y)<.25&&d>=.40&&d<=2.8)options.push({a,b,d});
  }
  options.sort((a,b)=>a.d-b.d||a.a.id.localeCompare(b.a.id)||a.b.id.localeCompare(b.b.id));
  for(const {a,b} of options){if(out.has(a.id)||out.has(b.id))continue;const pair=[a.id,b.id].sort(),key=pair.join('|');
   out.set(a.id,{partner:b,turn:pair[0]===a.id?0:1,key});
   out.set(b.id,{partner:a,turn:pair[0]===b.id?0:1,key});
  }
 }
 return out;
}
function hash(id){let n=2166136261;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
export function residentSocialCue(p,pair,t,reduced=false){
 if(!stationary(p)||reduced)return {speaking:0,listening:0,look:null};
 if(pair&&!stationary(pair.partner))pair=null;
 const phase=(hash(pair?.key??p.id??'resident')%101)*.137;
 const time=((t+phase)%12+12)%12,turn=pair?.turn??0;
 // An exchange has a speaker, attentive listener and a shared silence.
 const talk=phase=>smoothstep(.15,.80,phase)*(1-smoothstep(3.35,4.15,phase));
 const a=talk(time),b=talk(time-5.7),speaking=pair?(turn===0?a:b):0,listening=pair?(turn===0?b:a):0;
 let look=null;
 if(pair&&(p.role!=='lounge'||speaking+listening>.07)){
  const q=pair.partner;
  look={x:q.x,y:q.y+(seatedRole(q.role)?1.20:1.55),z:q.z};
 }else if(p.role==='lounge')look=tv;
 return {speaking,listening,look};
}
// Find the near edge of the actual table, offset a few cm onto the surface.
// Left/right correspond to the actor's anatomy (local -Z forward).
export function residentTableContact(p,side){
 const surface=residentSurface(p);if(!surface)return null;
 const dx=surface.x-p.x,dz=surface.z-p.z,len=Math.hypot(dx,dz);if(len<.08)return null;
 const yaw=p.yaw??0,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=-fz,rz=fx;
 const x=p.x+side*.21*rx,z=p.z+side*.21*rz;
 let depth=0;
 // Stay away from the tableware in the centre and intersect the actual top,
 // rather than using a generic arm rotation.
 for(let d=.28;d<=(p.role.startsWith('staff-radio-duty')?.76:.64);d+=.015){
  const px=x+d*fx,pz=z+d*fz,ox=px-surface.x,oz=pz-surface.z;
  const inside=surface.round?Math.hypot(ox,oz)<surface.w*.5-.045:
   Math.abs(ox)<=surface.w*.5-.045&&Math.abs(oz)<=surface.d*.5-.045;
  if(inside){depth=d;break;}
 }
 if(!depth)return null;
 return {x:x+depth*fx,y:surface.y+surface.h+.035,z:z+depth*fz};
}
export function residentNaturalActivity(p,index,t,social,reduced=false){
 const base=residentBodyActivity(p.role,index,t,reduced);
 if(!stationary(p)||reduced)return base;
 const id=hash(p.id??String(index)),side=id%2?1:-1,phase=(id%89)*.13;
 const lounge=p.role==='lounge',table=!!residentSurface(p),talk=social?.speaking??0,listen=social?.listening??0;
 const sway=Math.sin(t*.38+phase),nod=Math.max(0,Math.sin(t*1.72+phase))**6*listen;
 if(lounge){
  // Different relaxed profiles: back on the cushion, or slightly forward.
  base.torso=(id%3===0?-.16:.25)+.026*sway; // positive means leaning back in native rig
  base.torsoRoll=side*(.053+.022*sway);
  base.headPitch=-base.torso*.40-.065*nod;
  base.thighL=id%3===0?-.13:.035;base.thighR=id%3===1?-.13:.035;
  base.calfL=id%3===0?.12:0;base.calfR=id%3===1?.12:0;
  base.lapL=side===1?1:1-.85*talk;base.lapR=side===-1?1:1-.85*talk;
 }else if(table){
  base.torso=-.15-.035*listen+.024*sway;
  base.torsoRoll=side*.035;
  base.headPitch=-.055*nod;
  base.tableL=residentTableContact(p,-1);base.tableR=residentTableContact(p,1);
  // One arm stays in contact while the other can gesture; a silent listener
  // rests both hands. Never synchronize gestures across conversation mates.
  base.contactL=side===1?1:1-.86*talk;base.contactR=side===-1?1:1-.86*talk;
 }
 if(talk>0){
  const beats=.5+.5*Math.sin(t*3.1+phase);
  if(side===1){base.upperR=.16+.18*talk*beats;base.foreR=.30+.27*talk*beats;}
  else{base.upperL=.16+.18*talk*beats;base.foreL=.30+.27*talk*beats;}
 }
 base.headPitch=(base.headPitch??0)-.055*nod;
 base.headRoll+=side*.028*listen;
 // A small articulation of the real Rocketbox jaw, only during the speaking turn.
 base.jaw=talk>0?-talk*(.018+.095*Math.max(0,Math.sin(t*10.6+phase))+.038*Math.max(0,Math.sin(t*5.7+phase))):0;
 return base;
}

// The lower artisanal sofa in the baked Blender room and the taller fallback
// sofa have different cushion heights. The game reports which one loaded.
const loungeFits=Object.freeze({
 baked:Object.freeze({drop:.39,depth:.11}),
 fallback:Object.freeze({drop:.30,depth:-.025})
});
export function residentLoungeFit(baked=false){return baked?loungeFits.baked:loungeFits.fallback;}
