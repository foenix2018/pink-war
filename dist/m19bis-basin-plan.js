import {basinLandingCollision} from './m19bis-basin-landing.js';
export const WATER_Y=-7.65;
export const BASIN_FLOOR=-14.60;
export const BASIN_DECK_Y=-3.07;
export const BASIN_IN=Object.freeze([12.5,-242.1]);
export const BASIN_VALVE=Object.freeze({x:14.5,z:-258.8,radius:1.75});
export const BASIN_OUT=Object.freeze({x:27.5,z:-301.2,radius:2.2});
export const BASIN_GATE=Object.freeze({x:27.6,z:-289.25,y:BASIN_DECK_Y,width:7.45,height:3.60});
export const BASIN_DECKS=Object.freeze([
 {id:'entrée du bassin',x:12.5,z:-256.9,hx:3.9,hz:12.1},
 {id:'jonction passerelle',x:20.55,z:-265.1,hx:8.30,hz:3.15},
 {id:'voie turbine',x:27.6,z:-284.95,hx:3.92,hz:21.42},
 {id:'balcon déversoir',x:3.75,z:-254.15,hx:5.0,hz:2.38}
]);
export const BASIN_RAILS=Object.freeze([
 {a:[8.65,-245.1],b:[8.65,-251.9]},{a:[8.65,-256.45],b:[8.65,-268.72]},
 {a:[16.34,-245.1],b:[16.34,-261.95]},{a:[16.34,-268.27],b:[16.34,-268.9]},
 {a:[8.65,-268.94],b:[23.70,-268.94]},
 {a:[16.34,-262.0],b:[31.48,-262.0]},
 {a:[-1.18,-251.79],b:[8.64,-251.79]},{a:[-1.18,-256.50],b:[8.64,-256.50]},
 {a:[-1.18,-251.79],b:[-1.18,-256.50]},
 {a:[31.45,-262.0],b:[31.45,-305.91]},
 {a:[23.72,-268.65],b:[23.72,-305.91]},
]);
export const BASIN_ROUTE=Object.freeze([BASIN_IN,[12.5,-249],[12.5,-256.7],[14.5,-258.7],[13.2,-264.9],[21.0,-265.1],[27.5,-265.1],[27.5,-278],[27.5,-285],[27.5,-295],[27.5,-301.2]]);
export const TURBINES=Object.freeze([
 {x:35.8,y:-6.45,z:-279.5,r:4.7},
 {x:8.25,y:-6.93,z:-294.1,r:3.2}
]);
export const SPILLS=Object.freeze([
 {x:-13.5,z:-259.6,w:5.2,top:2.70,tx:-9.75,tz:-256.9},
 {x:-15.25,z:-274.3,w:6.25,top:3.20,tx:-11.10,tz:-271.0},
 {x:-14.75,z:-288.9,w:6.75,top:4.28,tx:-9.93,tz:-285.7},
 {x:-3.9,z:-303.6,w:8.55,top:6.22,tx:-3.5,tz:-300.35}
]);
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>{const t=clamp(n);return t*t*(3-2*t);};
export function basinGrade(x,z,base){
 const w=ease((-z-244.75)/6)*(1-ease((-z-311)/9))*ease((x+28)/8)*(1-ease((x-39)/8));
 if(w===0)return base;
 return base+(BASIN_FLOOR+.40*Math.sin(x*.31)*Math.cos(z*.18)-base)*w;
}
export function basinWalkSurface(x,z){
 for(const p of BASIN_DECKS)if(Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz)return {id:'refroidissement-passerelle',height:BASIN_DECK_Y,surface:'metal'};
 return null;
}
export function basinNear(p,site){
 return Math.hypot(p.x-site.x,p.z-site.z)<site.radius&&Math.abs(p.elevation-BASIN_DECK_Y)<.88;
}
const solid=(id,x,z,hx,hz,y,height)=>({id,x,z,hx,hz,y,height,kind:'basin',surface:'metal'});
export function basinCollisionParts(){
 return [
  ...BASIN_DECKS.map(p=>({...solid(p.id,p.x,p.z,p.hx,p.hz,BASIN_DECK_Y-.32,.32),groundSurface:true,walkableSurface:true})),
  ...basinLandingCollision(),
  ...BASIN_RAILS.map(({a,b},i)=>solid('garde-corps-bassin-'+i,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(.115,Math.abs(a[0]-b[0])/2),Math.max(.115,Math.abs(a[1]-b[1])/2),BASIN_DECK_Y,1.26)),
  solid('vanne-refroidissement',15.8,BASIN_VALVE.z,.55,.47,BASIN_DECK_Y,1.75),
  solid('poste-bassin',29.6,BASIN_OUT.z,.41,.38,BASIN_DECK_Y,1.32),
  solid('sas-vanne-ouest',BASIN_GATE.x-BASIN_GATE.width*.5-.13,BASIN_GATE.z,.30,.39,BASIN_DECK_Y,5.25),
  solid('sas-vanne-est',BASIN_GATE.x+BASIN_GATE.width*.5+.13,BASIN_GATE.z,.30,.39,BASIN_DECK_Y,5.25),
 ];
}
export function makeBasinHydraulics(){
 const barrier=solid('herse-refroidissement',BASIN_GATE.x,BASIN_GATE.z,BASIN_GATE.width*.5,.34,BASIN_GATE.y,BASIN_GATE.height);
 let started=false,elapsed=0;
 function snapshot(){return {started,position:ease(elapsed/4.2),open:elapsed>=4.2};}
 function sync(){barrier.y=BASIN_GATE.y+snapshot().position*4.32;}
 function reset(done=false){started=done;elapsed=done?4.2:0;sync();}
 function start(){if(started)return false;started=true;return true;}
 function step(dt){if(started){elapsed=Math.min(4.2,elapsed+dt);sync();}}
 return {barrier,reset,start,step,snapshot};
}
