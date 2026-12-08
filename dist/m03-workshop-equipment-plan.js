const fixture=(name,x,z,yaw,w,d,h)=>Object.freeze({name,x,z,yaw,w,d,h});
export const M03_WORKSHOP_FIXTURES=Object.freeze([
 fixture('Bench',28.0,16.897,0,2.77,.88,1.91),
 fixture('Rack',25.35,40.571,Math.PI,2.91,.854,2.13)
]);
export const M03_WORKSHOP_FIXTURE_SOLIDS=Object.freeze(M03_WORKSHOP_FIXTURES.map(p=>Object.freeze({
 kind:'atelier-'+p.name.toLowerCase(),x:p.x,z:p.z,y:.045,height:p.h,hx:p.w/2,hz:p.d/2,surface:'metal'
})));
