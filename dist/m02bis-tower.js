import {INTERACTIONS} from './m02-extension-layout.js';
export const TOWER_BADGE=INTERACTIONS.find(i=>i.id==='badge');
export const TOWER_TRIGGER=-75.3;
const part=(x,z,hx,hz,height,kind='wall')=>({x,z,hx,hz,height,kind});
const geometry=[
 part(-7.16,-69.3,.085,.825,4.04),part(-2.84,-69.3,.085,.825,4.04),
 part(-12.2,-75,.29,6.54,5.04),part(11.3,-75,.29,6.54,5.04),
 part(-8.52,-82.25,5.52,.56,10.8),part(8.52,-82.25,5.52,.56,10.8),
 part(-14,-88,.16,6.14,7.64),part(14,-88,.16,6.14,7.64),part(0,-94.1,14,.19,7.6),
 ...[-8,8].map(x=>part(x,-86,.35,1.58,2.4,'cover')),
 ...[-4.8,4.8].map(x=>part(x,-86.9,.78,.47,1.02,'cover')),
 ...[-11,11].map(x=>part(x,-84.4,.86,.87,.9,'cover')),
 ...[-11.6,11.6].flatMap(x=>[-83.9,-87.45,-91.03].map(z=>part(x,z,.38,.325,7.42))),
 part(0,-90.96,2.96,.72,1.1,'cover'),
 ...[-6,-4.7,4.7,6].map(x=>part(x,-93.68,.60,.25,2.01,'cover'))
];
const door=part(0,-82.06,3.01,.26,4.13,'door');
export function towerBlocks(open){return open?geometry:[...geometry,door];}
export function towerGround(x,z,r=.27,doorOpen=false){
 if(z>=-69.83){if(Math.abs(x+5)>=2.12-r)return false;}
 else if(z>-81.62){if(x<=-11.91+r||x>=11.01-r)return false;}
 else if(z<=-93.91+r||Math.abs(x)>=13.84-r)return false;
 return !towerBlocks(doorOpen).some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
}
