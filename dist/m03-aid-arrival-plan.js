const site=(name,x,z,yaw)=>Object.freeze({name,x,z,yaw});
export const M03_AID_ARRIVAL=Object.freeze([
 site('Shelter',-9.46,53.72,-Math.PI/2),
 site('Trolley',-8.83,50.15,-Math.PI/2),
 site('Supplies',-9.67,41.55,-Math.PI/2),
]);
const [s,t,b]=M03_AID_ARRIVAL;
const solid=(x,z,hx,hz,height,kind,y=0)=>Object.freeze({x,z,hx,hz,y,height,kind,extra:true,surface:'metal'});
export const M03_AID_ARRIVAL_SOLIDS=Object.freeze([
 // Open front and open sides. The cap projects only above head height.
 solid(s.x-.63,s.z-1.54,.09,.11,2.69,'aid-shelter-post'),
 solid(s.x-.63,s.z+1.54,.09,.11,2.69,'aid-shelter-post'),
 solid(s.x-.43,s.z,.29,1.36,.96,'aid-shelter-bench'),
 solid(s.x+.02,s.z,.80,1.83,.21,'aid-shelter-roof',2.62),
 solid(t.x,t.z,.48,.75,.98,'aid-trolley'),
 solid(b.x,b.z,.61,.92,1.21,'aid-supplies'),
]);
