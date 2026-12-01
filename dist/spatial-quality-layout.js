// Small physical additions off primary routes. A candidate is admitted only if its
// clearance fits the authored geometry, doors, objectives, checkpoints and spawns.
// The same returned objects are used for collisions and visible functional models.
export const QUALITY_FURNISHINGS=Object.freeze({
 m01:[
  ['archives-hall','cabinet',-.9,-72,.42,.55,1.9],
  ['archives-hall-bench','bench',10.7,-79,.85,.35,.55],
  ['cour-station','cabinet',-95.6,42,.48,.48,1.65],
  ['bureau-recherche','rack',-17.5,-69.4,.42,.55,1.9],
  ['registres-consultation','desk',-16,-95,.7,.42,.95]
 ],
 m02:[
  ['marche-ravitaillement','rack',-4,96.4,.7,.43,1.65],
  ['tour-controle','cabinet',-12,-92,.55,.42,1.85],
  ['coffre-maintenance','cabinet',-38.4,-89,.43,.65,1.9],
  ['quai-entretien','workbench',16,-94.5,.75,.45,1.05]
 ],
 m03:[
  ['retention-controle','cabinet',74.8,46,.55,.45,1.8],
  ['retention-ravitaillement','rack',46,67,.7,.48,1.7],
  ['gare-maintenance','workbench',94,-90,.8,.55,1.05],
  ['gare-consultation','cabinet',64.6,-92,.45,.6,1.7]
 ]
});
export function qualityFurnishings(chapter,obstacles,protectedPoints){
 const result=[];
 for(const [id,prop,x,z,hx,hz,height] of QUALITY_FURNISHINGS[chapter]||[]){
  const p={id:'quality-'+id,kind:'quality-furnishing',prop,x,z,hx,hz,y:0,height,surface:'metal',extension:chapter!=='m03',extra:chapter==='m03',navPad:.35};
  if([...obstacles,...result].some(o=>!o.walkableSurface&&(o.y||0)<height&&Math.abs(o.x-x)<o.hx+hx+.35&&Math.abs(o.z-z)<o.hz+hz+.35))continue;
  if(protectedPoints.some(o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.abs(o.x-x)<hx+(o.radius||1.7)+.4&&Math.abs(o.z-z)<hz+(o.radius||1.7)+.4))continue;
  result.push(p);
 }
 return result;
}
