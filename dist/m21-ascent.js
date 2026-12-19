/** Local defence of the fictional Sector Zero atrium. Does not use ORDRE's relay. */
import {SPIRAL,nearSpiralDeck} from './m21-spiral.js?v=platelage-1';

export function sablesAscentBand(p){
 const y=p?.elevation??0;
 if(y<SPIRAL.base-.28||!nearSpiralDeck(p.x,p.z,y,.52))return 0;
 return Math.min(4,Math.floor((y+.29)/SPIRAL.step));
}

// On each additional landing reserve a short series of launches. The same
// drone may follow up the atrium; don't spawn repeatedly when the player drops.
export function createSablesAscent(low=false){
 const cap=low?2:3,stock=low?3:4,retry=.48;
 let highest=0,remaining=0,due=0,launched=0,checks=0;
 const perBand=[0,0,0,0,0];
 return {
  tick({band,time,active,total,limit,spawn}){
   if(band<1)return false;
   if(band>highest){highest=band;remaining=stock;due=time+.36;}
   if(band<highest||remaining<1||active>=cap||total>=limit||time<due)return false;
   checks++;due=time+retry;
   if(!spawn(highest,launched))return false;
   remaining--;launched++;perBand[highest]++;
   // Two overlapping active threats at most on phones; keep gaps to move.
   due=time+(active?(low?5.8:4.7):(low?2.45:1.75));
   return true;
  },
  stats:()=>({highest,remaining,launched,checks,cap,perBand:perBand.slice()}),
 };
}

const lanes=[[-8.3,40.5],[8.3,40.5],[-8.5,46],[8.5,46.6],[-8.5,52.4],[8.5,53.35],[-7.35,55.25],[7.35,55.25],[-3.4,39.9],[3.4,39.9],[-3.9,55.4],[3.9,55.4]];
const offsets=[1.65,2.52,.88];

// Real occupancy and line of sight; never materialize inside the rail, in a
// wall, or point-blank. A blocked landing will recheck from the next steps.
export function chooseSablesAscentSite({p,serial,canOccupy,isClear}){
 const eye={x:p.x,y:p.elevation+1.25,z:p.z};
 const candidates=[];
 for(let i=0;i<lanes.length;i++){
  const [x,z]=lanes[(serial*5+i)%lanes.length],distance=Math.hypot(p.x-x,p.z-z);
  if(distance<4.9||distance>21)continue;
  for(const delta of offsets){
   const y=Math.min(17.25,p.elevation+delta);
   const score=-Math.abs(distance-11.0)-Math.abs(delta-1.65)*1.5-i*.045;
   candidates.push({x,y,z,score});
  }
 }
 // Rank once per launch attempt. Only run collider and ray tests on the
 // candidates needed to find the best valid one.
 candidates.sort((a,b)=>b.score-a.score);
 for(const {x,y,z} of candidates)
  if(canOccupy(x,y,z)&&isClear(eye,{x,y:y+.55,z}))return {x,y,z};
 return null;
}
