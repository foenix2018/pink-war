// Floor finish plan for the authored M02 rooms. Draws on the same datum as the
// existing floor; none of these cuts or covers change the player's collision.
import {roomAt} from './m02-extension-layout.js';

export const FLOOR_FOLEY=Object.freeze({
 seuil:'tarmac',marche:'concrete',dispensaire:'concrete',couloir:'concrete',
 radio:'concrete','monte-charge':'metal',parvis:'concrete',tour:'concrete',
 coffre:'concrete',quai:'concrete'
});
const bed=(area,finish,x1,x2,z1,z2)=>Object.freeze({area,finish,x1,x2,z1,z2});
export const M02_FLOOR_INLAYS=Object.freeze([
 bed('seuil','frame',-8,8,79.18,79.65),bed('seuil','grate',-7.94,7.94,79.23,79.60),
 bed('marche','frame',-23,9,87.79,88.18),bed('marche','grate',-22.96,8.96,87.84,88.13),
 bed('marche','aggregate',-4.1,3.8,80.18,83.24),
 bed('marche','aggregate',4.4,11.76,82,86.75),
 bed('dispensaire','clinic',13.5,26.8,83.12,87.93),
 bed('dispensaire','clinicInset',13.545,26.755,83.165,87.885),
 bed('couloir','frame',12.23,39.77,90.23,90.47),
 bed('couloir','brushed',12.27,39.73,90.265,90.435),
 bed('couloir','frame',39.18,39.9,90.55,93.45),
 bed('couloir','grate',39.25,39.83,90.6,93.4),
 bed('radio','frame',30.35,36,81.1,81.77),bed('radio','brushed',30.39,35.96,81.15,81.72),
 bed('radio','frame',29.5,39.63,85.83,86.38),bed('radio','brushed',29.55,39.58,85.88,86.33),
 bed('monte-charge','frame',40.16,40.86,90.51,93.49),
 bed('monte-charge','brushed',40.20,40.82,90.55,93.45),
 bed('parvis','frame',-8,8,-76.29,-75.87),bed('parvis','grate',-7.94,7.94,-76.24,-75.92),
 bed('tour','helixTile',-3.38,3.38,-92.63,-82.09),
 bed('tour','jamb',-3.75,-3.38,-92.63,-82.09),
 bed('tour','jamb',3.38,3.75,-92.63,-82.09),
 bed('coffre','frame',-39.82,-15.5,-93.39,-92.71),
 bed('coffre','brushed',-39.76,-15.55,-93.32,-92.78),
 bed('coffre','frame',-33,-25,-86.91,-86.35),bed('coffre','brushed',-32.94,-25.06,-86.86,-86.4),
 bed('quai','tireLane',15.3,45.76,-92.65,-89.04),
 bed('quai','tireLane',15.3,45.76,-89.00,-87.65),
 bed('quai','frame',44.65,45.49,-94.5,-85.35),bed('quai','grate',44.71,45.43,-94.44,-85.41)
]);

const metal=new Set(['brushed','grate','frame','jamb']);
export function m02GroundSurface({x,z}) {
 const room=roomAt(x,z);
 for(let i=M02_FLOOR_INLAYS.length-1;i>=0;i--){
  const p=M02_FLOOR_INLAYS[i];
  if(p.area===room&&x>p.x1&&x<p.x2&&z>p.z1&&z<p.z2)return metal.has(p.finish)?'metal':FLOOR_FOLEY[room];
 }
 return FLOOR_FOLEY[room]||((Math.abs(x)<8.6&&z>=-79&&z<=79)?'tarmac':'concrete');
}

// Draw the geometry through the existing material buckets / instancing path.
export function finishM02Floors({M,floorRect,piece,low}){
 const materials={frame:M.trenchFrame,grate:M.grid,brushed:M.servicePlate,aggregate:M.aggregate,
  clinic:M.clinicEdge,clinicInset:M.clinicVinyl,helixTile:M.helixFloor,jamb:M.servicePlate,tireLane:M.trackConcrete};
 // The corner/interior seams are sub-centimetre layers, not a second collision floor.
 const layers={frame:.027,grate:.029,brushed:.029,aggregate:.024,clinic:.024,
  clinicInset:.026,helixTile:.025,jamb:.025,tireLane:.023};
 for(const p of M02_FLOOR_INLAYS)floorRect(materials[p.finish],p.x1,p.x2,p.z1,p.z2,layers[p.finish]);
 // Thin cast slots run across, not along, the runoff direction. Built as geometry,
 // readable at foot level without adding an individual draw call per slot.
 let slots=0,seams=0;
 for(const p of M02_FLOOR_INLAYS.filter(p=>p.finish==='grate')){
  const horizontal=p.x2-p.x1>p.z2-p.z1;
  const length=horizontal?p.x2-p.x1:p.z2-p.z1,step=low?.36:.24;
  for(let t=step*.5;t<length-.07;t+=step){
   if(horizontal)piece(M.trenchFrame,p.x1+t,.031,(p.z1+p.z2)/2,.038,.002,p.z2-p.z1-.055);
   else piece(M.trenchFrame,(p.x1+p.x2)/2,.031,p.z1+t,p.x2-p.x1-.055,.002,.038);
   slots++;
  }
 }
 for(const p of M02_FLOOR_INLAYS.filter(p=>p.finish==='brushed')){
  const horizontal=p.x2-p.x1>p.z2-p.z1,length=horizontal?p.x2-p.x1:p.z2-p.z1;
  for(let t=.6;t<length-.15;t+=.88){
   if(horizontal)piece(M.trenchFrame,p.x1+t,.031,(p.z1+p.z2)/2,.016,.002,p.z2-p.z1);
   else piece(M.trenchFrame,(p.x1+p.x2)/2,.031,p.z1+t,p.x2-p.x1,.002,.016);
   seams++;
  }
 }
 // Expansion joints in the concrete alongside the loading traffic. Paint is
 // integrated into the slab, not luminous and never used as a trigger.
 for(let x=18;x<44;x+=4.5){
  piece(M.trenchFrame,x,.027,-90,.022,.002,10.6);
  piece(M.dockSafety,x,.031,-93.5,2.1,.002,.085);
  seams++;
 }
 return Object.freeze({areas:Object.keys(FLOOR_FOLEY).length,inlays:M02_FLOOR_INLAYS.length,slots,seams});
}
