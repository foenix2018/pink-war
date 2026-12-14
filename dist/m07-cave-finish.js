// Local, deterministic cave dressing. The walkable height and wall layout stay
// authoritative in m07-layout.js. Shapes and fittings cannot lower the roof.
export function caveRockBand(x,y,z,grain){
 const noise=Math.max(0,Math.min(1,grain));
 // Interrupted beds, mixed fracture angles and damp shale at the foot of the wall.
 const seam=y+.16*Math.sin(z*.34)+.09*Math.sin(x*.52+z*.22)+.028*x+.14*(noise-.5);
 const bed=.5+.5*Math.sin(seam*8.6+.64*Math.sin(z*.61-y*.8));
 const stripe=Math.pow(bed,4)*(.53+.47*Math.sin(x*.6-z*.45)**2);
 const damp=Math.min(1,Math.max(0,1.22-y*.54));
 const base=.33+.24*noise+stripe*.103-damp*.145;
 return {r:base*.93+stripe*.047,g:base*.97+damp*.022,b:base*.98+damp*.051,roughness:.72+damp*.09};
}
export function caveRoofRelief(clearance,angle,x,z,grain){
 // Erode highs and make the section irregular only above head level.
 if(clearance<2.55)return 0;
 const mix=Math.min(1,(clearance-2.55)*1.9);
 const ridge=(.5+.5*Math.sin(z*.78+x*.32+angle*3))**2;
 return mix*(.08+ridge*.25+.16*Math.max(0,Math.min(1,grain)));
}
export function m07RelayCableSpans(chamber){
 const {x,z}=chamber;
 return [
  {from:[x+2.35,2.41,z-2.58],to:[x+2.35,3.10,z-2.58]},
  {from:[x+2.35,3.10,z-2.58],to:[x+4.18,3.10,z-2.58]},
  {from:[x+4.18,3.10,z-2.58],to:[x+4.82,2.94,z-2.74]},
  {from:[x+4.82,2.94,z-2.74],to:[x+5.25,2.58,z-2.94]},
 ];
}
