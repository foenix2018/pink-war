import {LIFT_HIGH,LIFT_DECKS} from './m19bis-lift-plan.js';

export const DATA_Y=LIFT_HIGH;
export const DATA_Z=-344.70;
export const DATA_IN=Object.freeze([62.4,-344.7]);
export const DATA_CONTROL=Object.freeze({x:91.9,z:-344.7,radius:2.1});
export const DATA_GAB=Object.freeze({x:90.85,z:DATA_Z+2.2,radius:1.35});
export const DATA_CAR=Object.freeze({x:90.85,z:DATA_Z-1.6,radius:1.35});
export const DATA_END=Object.freeze({x:131.30,z:-344.7,radius:2.25});
export const DATA_CORE=Object.freeze({x:107.7,z:DATA_Z,r:4.15});
export const DATA_BRIDGE=Object.freeze({id:'seuil de la cathédrale',x:70.25,z:DATA_Z,hx:5.07,hz:2.72});
export const DATA_FLOOR=Object.freeze({id:'cathédrale numérique',x:105.24,z:DATA_Z,hx:30.27,hz:19.60});
export const DATA_CONNECTOR=Object.freeze({
 start:LIFT_DECKS[2].x+LIFT_DECKS[2].hx,
 end:DATA_FLOOR.x-DATA_FLOOR.hx,
 westPortal:66.24,wallPortal:74.47,railHalf:2.67,
});
export const DATA_OUT=Object.freeze({
 naveEdge:DATA_FLOOR.x+DATA_FLOOR.hx,factoryFace:139.31,
 railStart:135.63,railEnd:139.15,railHalf:2.63,
});
export const DATA_ROUTE=Object.freeze([DATA_IN,[71.3,-344.7],[78.9,-344.7],[87.0,-344.7],[91.9,-344.7],[97.55,-351.8],[111.4,-352.2],[121,-350.4],[126.2,-344.7],[131.3,-344.7]]);
export const DATA_RACKS=Object.freeze(Array.from({length:2},(_,s)=>Array.from({length:7},(_,i)=>({
 id:'baie-'+(s?'sud-':'nord-')+(i+1),x:83.7+i*6.9,z:DATA_Z+(s?1:-1)*15.9,w:3.85,d:3.0,h:8.7+(i%3)*1.48,side:s?1:-1
}))).flat());
export const DATA_WALLS=Object.freeze([
 {x:DATA_FLOOR.x,z:DATA_Z-19.58,w:60.5,d:.93,h:23.1},
 {x:DATA_FLOOR.x,z:DATA_Z+19.58,w:60.5,d:.93,h:23.1},
 {x:75.0,z:DATA_Z-11.40,w:.91,d:16.48,h:23.1},
 {x:75.0,z:DATA_Z+11.40,w:.91,d:16.48,h:23.1},
 {x:135.56,z:DATA_Z-11.19,w:1.04,d:16.80,h:23.1},
 {x:135.56,z:DATA_Z+11.19,w:1.04,d:16.80,h:23.1},
]);
const point=(p,site)=>Math.hypot(p.x-site.x,p.z-site.z);
const solid=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'cathédrale',surface:'metal'});
export function dataNear(p,site){
 return point(p,site)<site.radius&&Math.abs(p.elevation-DATA_Y)<.88;
}
export function dataWalkSurface(x,z,max=Infinity){
 if(DATA_Y>max)return null;
 for(const p of [DATA_BRIDGE,DATA_FLOOR])if(Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz)return {id:p.id,height:DATA_Y,surface:'metal'};
 return null;
}
export function dataCollisionParts(){
 const y=DATA_Y;
 return [
  ...[DATA_BRIDGE,DATA_FLOOR].map(p=>({...solid(p.id,p.x,p.z,p.hx,p.hz,y-.40,.40),groundSurface:true,walkableSurface:true})),
  ...DATA_WALLS.map((p,i)=>solid('paroi cathédrale '+i,p.x,p.z,p.w*.5,p.d*.5,y,p.h)),
  ...DATA_RACKS.map(r=>solid(r.id,r.x,r.z,r.w*.51,r.d*.51,y,r.h)),
  {...solid('socle-données-bas',DATA_CORE.x,DATA_Z,5.25,5.25,y,.88),shape:'disc'},
  {...solid('socle-données-haut',DATA_CORE.x,DATA_Z,4.52,4.52,y+.88,3.1),shape:'disc'},
  solid('garde-nord',DATA_BRIDGE.x,DATA_Z-2.67,DATA_BRIDGE.hx,.11,y,1.31),
  solid('garde-sud',DATA_BRIDGE.x,DATA_Z+2.67,DATA_BRIDGE.hx,.11,y,1.31),
  ...[-1,1].map(side=>solid('garde-corps-atelier-'+side,(DATA_OUT.railStart+DATA_OUT.railEnd)/2,
    DATA_Z+side*DATA_OUT.railHalf,(DATA_OUT.railEnd-DATA_OUT.railStart)/2,.095,y,1.22)),
  solid('commande-archives',DATA_CONTROL.x,DATA_Z+1.66,.47,.45,y,1.42),
  solid('poste-cathédrale',DATA_END.x,DATA_Z+1.54,.48,.41,y,1.34)
 ];
}
export function createDataArchive({pweis=false}={}){
 let active=false,elapsed=0,phase='gab',working=false,paused=false;
 function reset(done=false){active=done;elapsed=done?2.45:0;phase=done?'done':'gab';working=false;paused=false;}
 const goal=()=>phase==='gab'?DATA_GAB:DATA_CAR;
 function canStart(p){return pweis?phase!=='done'&&!working&&dataNear(p,goal()):!active&&dataNear(p,DATA_CONTROL);}
 function start(p){if(!pweis){if(active)return false;active=true;return true;}if(!p||!canStart(p))return false;active=true;working=true;paused=false;return true;}
 function step(dt,p){if(!pweis){if(active)elapsed=Math.min(2.45,elapsed+dt);return;}if(!working)return;paused=!p||!dataNear(p,goal());if(paused)return;elapsed=Math.min(phase==='gab'?1.2:2.45,elapsed+Math.max(0,dt));if(phase==='gab'&&elapsed>=1.2){phase='car';working=false;}else if(phase==='car'&&elapsed>=2.45){phase='done';working=false;}}
 function snapshot(){return {active,position:elapsed/2.45,readable:elapsed>=2.45,...(pweis?{pweis,phase,working,paused,gab:phase!=='gab',car:phase==='done',goal:phase==='done'?null:goal()}: {})};}
 return {reset,start,step,snapshot,canStart};
}
