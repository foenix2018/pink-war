import {limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Give the triage/laboratory crossing a legible edge without hiding its
// two existing floor materials or introducing a step in the passage.
export function buildServiceJunction(T,a,M,replaced){
 const add=(g,m,at=null)=>{a.add(g,m,at);g.dispose();};
 const box=(m,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),m,matrix([x,y,z]));
 const rod=(m,a,b,r)=>add(limb(a,b,r,r,8),m);
 function octagonal(rings,m,x,z){
  const ring=(w,d,c)=>[[-w/2+c,-d/2],[w/2-c,-d/2],[w/2,-d/2+c],[w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]];
  const rows=rings.map(([y,w,d,c])=>[y,ring(w,d,c)]),at=matrix([x,0,z]);
  add(profileStrips(T,rows,1),m,at);
  add(basinPlane(T,rows.at(-1)[1],rows.at(-1)[0]),m,at);
 }
 if(replaced.has('service-lintel')){
  // The concrete bearing stays inside the same opening, including its throat.
  octagonal([[2.9,.55,6.30,.095],[3.025,.55,6.30,.095],[3.19,.55,6.30,.035],[5.40,.55,6.30,.035]],M.concrete,-10,59);
  // Keep the new fins within the concrete face and above the 2.9 m clearance.
  for(const x of [-10.247,-9.753])box(M.steel,x,2.958,59,.054,.107,6.105);
 }
 for(const [id,z] of [['service-wall-a',55.5],['service-wall-b',62.5]]){
  if(!replaced.has(id))continue;
  const dir=z<59?1:-1;
  octagonal([[0,5,.32,.073],[.094,5,.32,.073],[.14,5,.32,.045],[3.065,5,.32,.044],[3.1,4.96,.29,.049]],M.brick,-12.5,z);
  for(const x of [-14.75,-10.26]){
   // Pressed jambs with service covers seated into the brick, outside foot traffic.
   octagonal([[.013,.278,.31,.043],[.115,.278,.31,.043],[.19,.215,.30,.037],[2.805,.215,.30,.037],[2.98,.275,.31,.042],[3.09,.275,.31,.042]],M.steel,x,z);
   box(M.dark,x,1.005,z+dir*.151,.105,.167,.019);
  }
  for(const x of [-13.48,-12.5,-11.52]){
   octagonal([[.045,.92,.035,.012],[.074,.96,.036,.012],[.86,.96,.036,.012],[.911,.92,.035,.012]],M.steel,x,z+dir*.149);
   box(M.dark,x,.140,z+dir*.157,.89,.053,.025);
  }
  box(M.steel,-12.5,.917,z+dir*.155,4.48,.057,.032);
  // Capped low-energy conduits run high along each wall and terminate in jambs.
  rod(M.dark,[-14.64,2.35,z+dir*.165],[-10.38,2.35,z+dir*.165],.022);
  for(const x of [-14.13,-13.02,-11.92,-10.88])box(M.steel,x,2.35,z+dir*.157,.096,.073,.038);
  box(M.dark,-14.53,2.35,z+dir*.155,.186,.121,.046);
  box(M.dark,-10.46,2.35,z+dir*.155,.162,.121,.042);
 }
 // Flush threshold cover and two small drains sit inside the corridor edges.
 // Below 2 cm, with rounded ends; no object or activation prompt in the lane.
 if(replaced.has('service-wall-a')&&replaced.has('service-wall-b')){
  for(const x of [-14.98,-10.08]){
   octagonal([[.006,.49,6.46,.079],[.018,.43,6.39,.075]],M.steel,x,59);
   for(const offset of [-.128,0,.128])box(M.dark,x+offset,.0185,59,.023,.005,6.28);
  }
  for(const z of [55.93,62.07]){
   octagonal([[.008,1.65,.29,.065],[.02,1.62,.26,.061]],M.dark,-12.5,z);
   for(let i=0;i<11;i++)box(M.steel,-13.21+i*.142,.021,z,.031,.011,.217);
  }
 }
}
