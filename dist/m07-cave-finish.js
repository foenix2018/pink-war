// Local, deterministic cave dressing. The walkable height and wall layout stay
// authoritative in m07-layout.js. Shapes and fittings cannot lower the roof.
export function caveRockBand(x,y,z,grain){
 const seam=y+.22*Math.sin(z*.29)+.046*x;
 const fold=.5+.5*Math.sin(seam*10+.23*Math.sin(x*.48));
 const stripe=Math.pow(fold,4);
 const damp=Math.min(1,Math.max(0,1.22-y*.54));
 const noise=Math.max(0,Math.min(1,grain));
 const base=.27+.22*noise+stripe*.18-damp*.11;
 return {r:base+stripe*.065,g:base*.94+damp*.026,b:base*.83+damp*.060,roughness:.72+damp*.09};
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
