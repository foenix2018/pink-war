import {DORM_ANNEX_BUNKS} from './aegis-resident-annex-layout.js?v=1';
// Local wall clock, with no server time, no new geometry, and no extra actors.
import {RESIDENT_BUNKS,RESIDENT_DECK} from './aegis-lylu-dorm-layout.js?v=3';
import {REFUGE_DINING_CHAIRS} from './aegis-refuge-layout.js?v=forum-v1';
import {UPPER_BAR,BAR_OFFSET} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';
export function refugeDayPeriod(date=new Date()){
 const minute=date.getHours()*60+date.getMinutes();
 return minute<390||minute>=1350?'nuit':minute<540?'petit-dejeuner':minute<705?'matin':minute<810?'dejeuner':minute<930?'sieste':minute<1110?'apres-midi':minute<1230?'diner':'soiree';
}
// Correspond to the actual Blender dormitory (tools/blender/planque/zones/dortoir.py):
// four 2.22 m bunk beds, lower frames .34 m and upper frames 1.38 m,
// blanket top +.235 m and pillow centered at z-.84 m. Lower beds are filled first.
const ORIGINAL_SLEEP_SLOTS=Object.freeze([0,1].flatMap(tier=>RESIDENT_BUNKS.map(b=>Object.freeze({
 slot:'lit-'+b.n+'-'+(tier?'haut':'bas'),role:'sleep',bed:b.n,tier,x:b.x,z:b.z,
 y:RESIDENT_DECK.y+(tier?1.38:.34)+.235,headZ:b.z-.84,yaw:0,depth:2.12,width:.94
}))));
const annexSleep=Object.freeze([0,1].flatMap(tier=>DORM_ANNEX_BUNKS.map(b=>Object.freeze({
 slot:'annexe-lit-'+b.n+'-'+(tier?'haut':'bas'),role:'sleep',bed:b.n,tier,x:b.x,z:b.z,y:b.y+(tier?b.upper:b.lower),headZ:b.headZ,yaw:0,depth:2.12,width:.94,stand:b.stand
}))));
export const REFUGE_SLEEP_SLOTS=Object.freeze([
 ...ORIGINAL_SLEEP_SLOTS.slice(0,4).flatMap((slot,i)=>[slot,annexSleep[i]]),
 ...annexSleep.slice(4,DORM_ANNEX_BUNKS.length),...ORIGINAL_SLEEP_SLOTS.slice(4),...annexSleep.slice(DORM_ANNEX_BUNKS.length)
]);
const mealChairs=REFUGE_DINING_CHAIRS.filter(c=>c.table?.startsWith('repas-'));
// Spread the room across actual tables instead of stacking everyone at the first one.
const MEALS=Object.freeze(Array.from(new Set(mealChairs.map(c=>c.table))).sort((a,b)=>[0,2,3,1,4].indexOf(Number(a.at(-1)))-[0,2,3,1,4].indexOf(Number(b.at(-1)))).flatMap((t,i)=>{const c=mealChairs.filter(c=>c.table===t),j=(i%2)*2;return [c[j],c[j+1]];}).concat(mealChairs).filter((c,i,a)=>a.indexOf(c)===i).map(c=>Object.freeze({
 slot:c.id,role:'meal',x:c.x,y:c.y,z:c.z,yaw:c.side>0?Math.PI:0
})));
export const REFUGE_MEAL_SLOTS=MEALS;
// Existing Le Ralliement bar chairs and stools; face table or counter.
export const REFUGE_BAR_SLOTS=Object.freeze(UPPER_BAR.seats.map(([x,z,stool],i)=>{
 const table=stool?(i<6?UPPER_BAR.round:UPPER_BAR.counter):UPPER_BAR.long;
 const yaw=Math.atan2(table.x-x,table.z-z);
 return Object.freeze({slot:'bar-'+i,role:'bar',x:x+BAR_OFFSET.x,z:z+BAR_OFFSET.z,y:UPPER_BAR.y,yaw,sitDrop:stool?.34:.40});
}));
const LOUNGE=Object.freeze([-23,-15].flatMap((x,i)=>[-.78,.78].map((d,j)=>Object.freeze({
 slot:'salon-'+i+'-'+j,role:'lounge',x:x+d,y:RESIDENT_DECK.y,z:34.60,yaw:Math.PI
}))));
export const REFUGE_LOUNGE_SLOTS=LOUNGE;
const COURT=Object.freeze([{slot:'cour-1',role:'chat',x:-6.55,y:RESIDENT_DECK.y,z:25.89,yaw:1.04},
 {slot:'cour-2',role:'chat',x:-4.90,y:RESIDENT_DECK.y,z:27.07,yaw:-2.06}].map(Object.freeze));
export const REFUGE_COURT_SLOTS=COURT;
// Only the ordinary residents move between leisure positions. Story-reserved
// guest/repair slots still obey phase availability; duty staff stay at their posts.
export function planRefugeResidents(people,phase,period){
 const available=people.filter(p=>!p.phases||p.phases.includes(phase));
 const map=new Map();
 if(['matin','apres-midi'].includes(period)){
  for(const p of available)map.set(p.id,{...p,slot:p.id});return map;
 }
 const n=available.length,night=period==='nuit',nap=period==='sieste';
 const sleep=night?Math.min(REFUGE_SLEEP_SLOTS.length,Math.max(0,n-1)):nap?Math.min(4,Math.max(0,Math.floor(n*.6))):0;
 let i=0;
 const choose=(slots,count)=>{for(const pos of slots.slice(0,count)){if(i>=n)break;const p=available[i++];map.set(p.id,{...p,...pos,id:p.id,variant:p.variant});}};
 choose(REFUGE_SLEEP_SLOTS,sleep);
 if(['petit-dejeuner','dejeuner','diner'].includes(period)){
  // Breakfast and lunch favor the canteen; the bar gets a larger dinner group.
  const atBar=n>1?Math.max(1,Math.round(n*(period==='diner'?.4:.27))):0;
  choose(MEALS,n-atBar);
  choose(REFUGE_BAR_SLOTS,atBar);
 }else if(period==='soiree'){
  choose(REFUGE_BAR_SLOTS,Math.ceil(n*.4));
  choose(LOUNGE,n-i);
  choose(MEALS,n-i);
 }else{
  choose(LOUNGE,n-i);
  choose(MEALS,Math.min(3,n-i));
 }
 choose(COURT,n-i);
 // Phase populations can never exceed the available physical slots.
 return map;
}
// Bone-based calibration is one-time when a resident enters a bed. No vertex
// scans, skin duplication, or procedural geometry. The face is upward, head
// on the pillow (negative z), feet toward the foot of the bunk.
export function placeSleepingResident(T,root,bones,slot,{legacy=false}={}){
 const axis=slot.sleepAxis==='x'?'x':'z';
 root.rotation.set(legacy?-Math.PI/2:Math.PI/2,(legacy?0:Math.PI)+(axis==='x'?Math.PI/2:0),0,'YXZ');
 root.position.set(slot.x+(axis==='x'?.90:0),slot.y+.14,slot.z+(axis==='z'?.90:0));root.updateWorldMatrix(true,true);
 const v=new T.Vector3(),head=bones.head??bones.Head;
 if(head){head.getWorldPosition(v);root.position[axis]+=Math.max(-.22,Math.min(.22,(axis==='x'?slot.headX:slot.headZ)-v[axis]));}
 root.updateWorldMatrix(true,true);
 const contacts=legacy?[[bones.Pelvis,.11],[bones.Chest,.11],[bones.Head,.09],[bones.ThighL,.08],[bones.ThighR,.08],[bones.KneeL,.06],[bones.KneeR,.06]]:
 [[bones.pelvis,.11],[bones.spine2,.11],[bones.head,.09],[bones.thighL,.08],[bones.thighR,.08],[bones.calfL,.06],[bones.calfR,.06],[bones.foreL,.04],[bones.foreR,.04]];
 let bottom=Infinity;for(const [bone,thickness] of contacts)if(bone){bone.getWorldPosition(v);bottom=Math.min(bottom,v.y-thickness);}
 if(Number.isFinite(bottom))root.position.y+=Math.max(-.2,Math.min(.2,slot.y+.009-bottom));
 root.updateWorldMatrix(true,true);
 return root.position.y;
}
