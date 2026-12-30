// PINK clinical spaces: real geometry authoring contract. New furniture lives
// in the unused side strips of the four original B2 rooms, not mission guide.
// Coordinates are actual L.spacePlan() room positions. Existing 1431 objects
// are retained; all eight additions are real solid visible installations.
const Z=[-34.145,-9.855,-34.145,-9.855],X=[-125.845,-125.845,-94.155,-94.155];
export const N15_CLINICAL_LAB=Object.freeze(Z.map((z,i)=>{
 const side=i<2?1:-1,wx=i<2?-133.7:-86.3,sz=z+(i%2===0?-2.7:2.7);
 return Object.freeze({id:i,wall:Object.freeze({x:wx,y:14,z,yaw:side*Math.PI/2,depth:.319,width:6.64,height:3.24}),
 station:Object.freeze({x:X[i],y:14,z:sz,yaw:i%2===0?0:Math.PI,width:2.622,depth:1.043,height:2.56,centerZ:.0105})});
}));
export const n15ClinicalLabCollisions=()=>N15_CLINICAL_LAB.flatMap(({id,wall:w,station:s})=>[
 {id:'m15-clinical-wall-'+id,kind:'clinical-wall-bank',x:w.x+Math.sin(w.yaw)*w.depth/2,z:w.z,y:w.y,hx:w.depth/2,hz:w.width/2,height:w.height,navPad:.08,surface:'metal'},
 {id:'m15-clinical-station-'+id,kind:'clinical-process-station',x:s.x,z:s.z+Math.cos(s.yaw)*s.centerZ,y:s.y,hx:s.width/2,hz:s.depth/2,height:s.height,navPad:.08,surface:'metal'}
]);
// Only the two visibly new BLUE station canopies extend above original
// pod AABBs. Ground-level supports remain entirely inside original footprints.
export const n15CompartmentCollisions=()=>[-15.32,-10.68].map((x,i)=>({id:'m15-clinical-canopy-'+i,kind:'clinical-canopy-overhead',x,z:-114+.819,y:26+3.0915,hx:1.21,hz:.299,height:.539,navPad:.02,surface:'metal'}));
export const n15ClinicalCollisions=()=>[...n15ClinicalLabCollisions(),...n15CompartmentCollisions()];
let enabled=true,bays=true;
export const setN15ClinicalLayoutEnabled=on=>{enabled=!!on;};
export const setN15CompartmentEnabled=on=>{bays=!!on;};
export const n15ClinicalEnabledCollisions=()=>[...(enabled?n15ClinicalLabCollisions():[]),...(bays?n15CompartmentCollisions():[])];

