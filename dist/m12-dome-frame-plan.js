import {RESONANCE_DOME as D,resonanceDomeNode} from './m12-refuge-dome.js';

export const FRAME_GRID=Object.freeze({segments:24,rings:8});
const {segments,rings}=FRAME_GRID;
export const frameNode=(i,j)=>resonanceDomeNode(i,j,segments,rings);
export const domeFrameSupports=nearRoute=>Object.freeze(Array.from({length:segments},(_,i)=>i).filter(i=>{
 const [x,,z]=frameNode(i,rings);
 return i%2===0&&!nearRoute(x,z,D.y,5.2);
}));

// The foundations below the new elevated lattice are solid, not decorative.
export function domeFrameColliders(nearRoute){
 return domeFrameSupports(nearRoute).map(i=>{
  const [x,y,z]=frameNode(i,rings);
  return {kind:'pilier du dôme de Résonance',x,z,y:D.y,hx:.23,hz:.23,height:y-D.y+.12,navPad:.35};
 });
}
