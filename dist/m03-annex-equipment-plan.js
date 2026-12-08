const fixture=(name,x,z,yaw,w,d,h)=>Object.freeze({name,x,z,yaw,w,d,h});
// Centers against the original concrete, well away from doors and treatment aisles.
export const M03_ANNEX_FIXTURES=Object.freeze([
 fixture('Records',-43.98,17.90,Math.PI/2,2.68,.80,1.64),
 fixture('Oxygen',-30.30,51.477,Math.PI,2.16,.80,1.60),
 fixture('Wash',-39.30,51.495,Math.PI,2.22,.76,1.67)
]);
export const M03_ANNEX_FIXTURE_SOLIDS=Object.freeze(M03_ANNEX_FIXTURES.map(p=>Object.freeze({
 kind:'annex-'+p.name.toLowerCase(),x:p.x+(p.name==='Records'?.025:0),z:p.z-(p.name==='Wash'?.018:0),y:.045,height:p.h,
 hx:(p.name==='Records'?p.d:p.w)/2,hz:(p.name==='Records'?p.w:p.d)/2,surface:'metal'
})));
