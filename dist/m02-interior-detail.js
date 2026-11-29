// M02 interior art pass — existing room/door layout remains authoritative.
import {installM02Assets} from './m02-cc0-assets.js';
export const INTERIOR_CATALOG=Object.freeze({
 medkit:{id:37830,triangles:640,fit:[.43,.338,.313],source:'https://3dassets.dev/assets/cyberpunk-apartment-and-neon-block-medical-kit-box-75d03d97'},
 intercom:{id:37797,triangles:1640,source:'https://3dassets.dev/assets/cyberpunk-apartment-and-neon-block-landlord-intercom-p-77fe0f0e'},
 camera:{id:37835,triangles:780,source:'https://3dassets.dev/assets/cyberpunk-apartment-and-neon-block-camera-on-mount-df549d71'},
 parts:{id:37827,triangles:3304,fit:[.66,.44,.248],source:'https://3dassets.dev/assets/cyberpunk-apartment-and-neon-block-parts-tray-stack-7e38adf8'}
});
export function interiorPlacements(low=false){
 const p=(x,y,z,yaw=0)=>({x,y,z,yaw});
 return {
  // on existing clinic desk; not on the register or monitor
  medkit:[p(22.86,.94,82.34,Math.PI)],
  // Wall origin: back at z=0, +Z points into the room.
  intercom:[p(36,1.25,90.16,0),p(12.16,1.25,84,Math.PI/2)],
  camera:[p(8,3.4,-93.84,0),p(-38,3.35,-95.84,0),...(!low?[p(43,4,-95.84,0),p(-20,5.2,97.84,Math.PI)]:[])],
  // On the existing radio console and kitchen workbench, clear of interaction positions.
  parts:[p(30.75,.98,80.6,0),...(!low?[p(7.85,1.04,95.6,Math.PI)]:[])]
 };
}
export function installInteriorAssets(T,root,{low=false}={}){
 return installM02Assets(T,root,{low,catalog:INTERIOR_CATALOG,placements:interiorPlacements(low)});
}
// Shared instancing through the existing art builder. No new standing obstacles.
// Ceiling trays sit >2.5m high; all floor markings are only 2 mm thick.
export function detailInterior({M,piece,low=false}){
 let count=0;
 const put=(...a)=>{piece(...a);count++;};
 // Cable trays along the inner sides of the market (not across the skylight).
 for(const x of [-27,9]){
  put(M.dark,x,8.28,89,.36,.09,16);
  for(const dx of [-.17,.17])put(M.steel,x+dx,8.37,89,.035,.12,16);
  for(let z=81;z<=97;z+=low?2:1){
   put(M.steel,x,8.27,z,.42,.045,.05);
   if(z%4===1)put(M.steel,x,8.38,z,.08,.58,.08);
  }
  for(const dx of [-.09,0,.09])put(M.black,x+dx,8.38,89,.042,.04,15.8);
 }
 // Raised acoustic ceiling grid and recessed access panels in service annex.
 for(const [x1,x2,z1,z2,h] of [[12.5,27.5,80.5,89.5,3.4],[28.5,39.5,80.5,89.5,3.2],[12.5,39.5,90.3,93.7,3]]){
  const step=low?3:1.5;
  for(let x=x1;x<=x2;x+=step)put(M.steel,x,h-.09,(z1+z2)/2,.032,.055,z2-z1);
  for(let z=z1;z<=z2;z+=step)put(M.steel,(x1+x2)/2,h-.09,z,x2-x1,.055,.032);
 }
 // The vault and loading dock have distinct maintenance rails and removable raised access plates.
 for(const [x,z,span,h] of [[-38,-89,11,5],[-24,-89,11,5],[16,-89,11,10],[44,-89,11,10]]){
  put(M.dark,x,h-.37,z,.45,.10,span);
  for(const dx of [-.21,.21])put(M.steel,x+dx,h-.27,z,.035,.18,span);
  for(let zz=z-span/2;zz<z+span/2;zz+=low?2:1)put(M.steel,x,h-.39,zz,.5,.04,.055);
 }
 // Worn yellow/grey route markings on the dock, red/white safety palette at the checkpoint.
 // Use non-emissive material so markings receive lighting and are not mistaken for objectives.
 for(const x of [17,43])for(let z=-93;z<=-84;z+=1.5)put(M.tarpAmber,x,.008,z,.10,.002,.9);
 for(const x of [-11,11])for(let z=-92;z<=-84;z+=2)put(M.helixWhite,x,.008,z,.075,.002,1.2);
 // Mechanical vent surrounds on high wall sections in the radio room and vault.
 for(const [x,y,z,yaw] of [[36,2.35,80.17,0],[-34,3.1,-95.83,0],[-20,3.1,-95.83,0]]){
  put(M.dark,x,y,z,1.12,.46,.065,yaw);
  for(let i=0;i<6;i++)put(M.steel,x-.43+i*.172,y+.04,z+.048,.085,.36,.045,yaw);
 }
 return count;
}
