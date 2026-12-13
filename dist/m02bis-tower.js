import {M02_PURPOSE_LAYOUT} from './m02bis-purpose-layout.js?v=usages-1';
import {DOCK_MEMBRANE,dockBlocks,fallsInDock} from './m02bis-dock.js?v=usages-1';
import {INTERACTIONS} from './m02-extension-layout.js';
export const TOWER_BADGE=INTERACTIONS.find(i=>i.id==='badge');
export const VAULT_READER=INTERACTIONS.find(i=>i.id==='lecteur');
export const VAULT_MODULE=INTERACTIONS.find(i=>i.id==='manifeste');
export const TOWER_TRIGGER=-75.3;
const part=(x,z,hx,hz,height,kind='wall')=>({x,z,hx,hz,height,kind});
const geometry=[
 part(-7.16,-69.3,.085,.825,4.04),part(-2.84,-69.3,.085,.825,4.04),
 part(-12.2,-75,.29,6.54,5.04),part(11.3,-75,.29,6.54,5.04),
 part(-8.52,-82.25,5.52,.56,10.8),part(8.52,-82.25,5.52,.56,10.8),
 part(-14,-91.81,.16,2.32,7.64),part(-14,-84.36,.16,2.15,7.64),part(14,-92.01,.16,2.15,7.64),part(14,-84.12,.16,1.90,7.64),part(0,-94.1,14,.19,7.6),
 ...[-8,8].map(x=>part(x,-86,.35,1.58,2.4,'cover')),
 ...[-4.8,4.8].map(x=>part(x,-86.9,.78,.47,1.02,'cover')),
 ...[-11,11].map(x=>part(x,-84.4,.86,.87,.9,'cover')),
 ...[-11.6,11.6].flatMap(x=>[-83.9,-87.45,-91.03].map(z=>part(x,z,.38,.325,7.42))),
 part(0,-90.96,2.96,.72,1.1,'cover'),
 ...[-6,-4.7,4.7,6].map(x=>part(x,-93.68,.60,.25,2.01,'cover'))
];
const door=part(0,-82.06,3.01,.26,4.13,'door');
const vaultDoor=part(-14,-88,.21,2.02,3.24,'door');
const vault=[
 ...M02_PURPOSE_LAYOUT.vault,
 part(-40.1,-89,.16,7.05,5.75),part(-27,-96.1,13.1,.14,5.75),
 part(-27,-81.97,13.1,.17,5.75),
 ...[-34,-30,-26].map(x=>part(x,-90.02,.50,3.88,2.83,'cover')),
 part(-18.6,-85.36,1.14,.42,1.03,'cover')
];
export function towerBlocks(open,vaultOpen=false,dockOpen=false){
 return [...geometry,...(open?[]:[door]),...(vaultOpen?vault:[vaultDoor]),...(dockOpen?dockBlocks():[DOCK_MEMBRANE])];
}
export function towerGround(x,z,r=.27,doorOpen=false,vaultOpen=false,dockOpen=false){
 if(z>=-69.83){if(Math.abs(x+5)>=2.12-r)return false;}
 else if(z>-81.62){if(x<=-11.91+r||x>=11.01-r)return false;}
 else if(x< -13.49&&vaultOpen){
  if(x<=-39.94+r||z<=-95.96+r||z>=-82.14-r)return false;
 }else if(x>13.49&&dockOpen){if(!fallsInDock(x,z,r))return false;}else if(z<=-93.91+r||x>=13.84-r||x<=-13.84+r)return false;
 return !towerBlocks(doorOpen,vaultOpen,dockOpen).some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<r);
}
