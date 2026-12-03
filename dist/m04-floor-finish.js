import {AREAS,areaAt} from './m04-layout.js';

export const FLOOR_FOLEY=Object.freeze({
 quai:'concrete',sas:'concrete',cour:'concrete',hangar:'concrete',atelier:'concrete',
 'relais-est':'metal',maintenance:'metal',anneau:'metal',portique:'concrete'
});
const R=(id,x1,x2,z1,z2)=>Object.freeze({id,x1,x2,z1,z2});
const sub=(outer,inner)=>[
 R(outer.id,outer.x1,inner.x1,outer.z1,outer.z2),R(outer.id,inner.x2,outer.x2,outer.z1,outer.z2),
 R(outer.id,inner.x1,inner.x2,outer.z1,inner.z1),R(outer.id,inner.x1,inner.x2,inner.z2,outer.z2)
].filter(r=>r.x2>r.x1&&r.z2>r.z1);
// The original render put two floor meshes at precisely the same height in
// the east relay. Every base panel has exactly one owner now.
export const M04_BASE_PANELS=Object.freeze(AREAS.flatMap(area=>{
 const child=area.id==='atelier'?'relais-est':area.id==='anneau'?'portique':null;
 return child?sub(area,AREAS.find(a=>a.id===child)):[R(area.id,area.x1,area.x2,area.z1,area.z2)];
}));
const P=(id,type,x1,x2,z1,z2,y=.018)=>Object.freeze({...R(id,x1,x2,z1,z2),type,y});
export const M04_FLOOR_INLAYS=Object.freeze([
 P('quai','platform',-22,22,82.6,94.88,.011),P('quai','tactile',-21,21,94.3,94.85,.017),
 P('quai','seam',-18,18,81.97,82.26,.014),P('quai','service',-17.94,17.94,82.02,82.21,.020),
 P('sas','seal',-7.5,7.5,63.15,72.9,.012),P('sas','resin',-6.65,6.65,63.7,72.58,.017),
 P('sas','service',-3,3,72.62,73.07),
 P('cour','platform',-5.8,5.8,-28,59.7,.010),P('cour','asphalt',-37.25,-8.6,3,53,.011),
 P('cour','asphalt',10.6,37.25,4,53,.011),P('cour','seam',-8.28,-7.76,-26,56,.015),
 P('cour','grate',-8.22,-7.82,-25.94,55.94,.020),P('cour','seam',7.77,8.29,-26,56,.015),
 P('cour','grate',7.83,8.23,-25.94,55.94,.020),
 P('hangar','platform',-88.5,-43,9.1,46.6,.010),P('hangar','heavy',-84,-46,24.3,32.2,.015),
 P('hangar','seam',-88,-43.1,32.75,33.29,.016),P('hangar','grate',-87.94,-43.16,32.81,33.23,.022),
 P('hangar','service',-59.8,-55.65,10,10.48,.018),
 P('atelier','heavy',44,78.6,20,37.88,.013),P('atelier','seal',49.1,75.61,38.32,38.94,.014),
 P('atelier','service',49.15,75.56,38.37,38.89,.020),
 P('atelier','platform',44,78.6,3,11.8,.013),
 P('relais-est','resin',81,91.46,18,38.76,.011),P('relais-est','service',82,91,23.98,24.51,.018),
 P('relais-est','service',82,91,30.86,31.39,.018),
 P('maintenance','seal',-1.6,1.6,-41.65,-30.33,.012),
 P('maintenance','service',-1.27,1.27,-41.6,-30.39,.015),P('maintenance','grate',-1.28,-.85,-41.56,-30.42,.022),
 P('anneau','heavy',-24,24,-79.75,-47.5,.011),
 P('anneau','seam',-16.05,-15.47,-75.5,-52.25,.018),P('anneau','grate',-15.99,-15.53,-75.44,-52.31,.024),
 P('anneau','seam',15.47,16.05,-75.5,-52.25,.018),P('anneau','grate',15.53,15.99,-75.44,-52.31,.024),
 P('anneau','service',-7.4,7.4,-77.05,-76.25,.020),
 P('portique','heavy',-22.8,22.8,-94.5,-83.9,.012),
 P('portique','service',-18.5,18.5,-84.4,-83.92,.021)
]);

const asSound={platform:'concrete',resin:'concrete',tactile:'concrete',heavy:'concrete',asphalt:'tarmac',seal:'metal',grate:'metal',service:'metal',seam:'metal'};
export function m04GroundSurface({x,z}) {
 const id=areaAt(x,z);
 for(let i=M04_FLOOR_INLAYS.length-1;i>=0;i--){
  const f=M04_FLOOR_INLAYS[i];
  if(f.id===id&&x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2)return asSound[f.type];
 }
 return FLOOR_FOLEY[id]||'tarmac';
}

export function finishM04Floors({M,floorRect,piece,low}){
 let slots=0,joints=0;
 const mat={platform:M.platform,seal:M.trench,resin:M.resin,tactile:M.safetyGrip,asphalt:M.asphalt,heavy:M.heavy,seam:M.trench,service:M.plate,grate:M.grid};
 for(const f of M04_FLOOR_INLAYS){
  floorRect(mat[f.type],f.x1,f.x2,f.z1,f.z2,f.y);
  if(!['grate','service'].includes(f.type))continue;
  const alongX=f.x2-f.x1>f.z2-f.z1,limit=alongX?f.x2-f.x1:f.z2-f.z1;
  const stride=f.type==='service'?1.13:low?.61:.36,y=f.y+.002,w=f.type==='grate'?.034:.015;
  for(let t=stride*.5;t<limit-.055;t+=stride){
   if(alongX)floorRect(M.trench,f.x1+t,f.x1+t+w,f.z1+.032,f.z2-.032,y);
   else floorRect(M.trench,f.x1+.032,f.x2-.032,f.z1+t,f.z1+t+w,y);
   slots++;
  }
 }
 for(const x of [-16,-8,0,8,16]){
  floorRect(M.trench,x,x+.024,83,94.78,.023);
  joints++;
 }
 for(const z of [-19,-8,3,14,25,36,47,58]){
  floorRect(M.trench,-5.7,5.7,z,z+.025,.020);
  joints++;
 }
 // Short warning tongues are bolted to the edges of actual service channels.
 // No freestanding or powered ring surrounds the objective.
 for(const x of [-16.30,16.30])for(const z of [-73,-58]){
  for(let i=-1;i<=1;i++)piece(M.safetyGrip,x,.024,z+i*.17,.46,.003,.075,i*.12);
 }
 return Object.freeze({areas:Object.keys(FLOOR_FOLEY).length,basePanels:M04_BASE_PANELS.length,inlays:M04_FLOOR_INLAYS.length,slots,joints});
}
