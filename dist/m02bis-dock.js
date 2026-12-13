import {M02_PURPOSE_LAYOUT} from './m02bis-purpose-layout.js?v=usages-1';
import {INTERACTIONS} from './m02-extension-layout.js';
export const DOCK_CONTROL=INTERACTIONS.find(i=>i.id==='commande-quai');
const box=(x,z,hx,hz,height,kind='wall')=>({x,z,hx,hz,height,kind});
export const DOCK_MEMBRANE=box(14,-88,.17,2.01,3.24,'door');
export const DOCK_PROPS=Object.freeze([
 ...M02_PURPOSE_LAYOUT.dock,
 box(25.15,-92.68,2.72,.88,1.46,'cover'),box(21.50,-84.43,1.08,.80,1.08,'cover'),
 box(33.16,-94.62,1.39,.90,1.61,'cover'),box(39.88,-83.65,.83,.92,1.10,'cover'),
 box(35,-85.35,1.41,2.36,2.63,'cover'),box(44.25,-84.60,.42,.52,1.45,'cover')
]);
export const dockBlocks=()=>[box(30,-96.1,16.16,.19,9.88),box(30,-82.04,16.16,.19,9.88),box(46.1,-89.1,.20,7.1,6.6),...DOCK_PROPS];
export const fallsInDock=(x,z,r=.27)=>x>13.49&&x<45.80-r&&z> -95.89+r&&z< -82.25-r;
