import {HEIGHTS,ROOMS,WATER,roomAt} from './ligne9-layout.js';

export const FLOOR_FOLEY=Object.freeze({
 rue:'tarmac',escalier:'concrete',hall:'concrete',local:'metal',couloir1:'concrete',secours:'concrete',
 couloir2:'concrete',halles:'concrete',couloirE:'concrete',abri:'wood',quai:'concrete',tunnel:'concrete',
 ventilation:'metal',pompes:'concrete',couloirEcluse:'concrete',sas:'metal','cerbere-corridor':'concrete','cerbere-arena':'concrete',voie:'gravel',chambre:'metal',orme:'concrete',cabine:'metal'
});
const R=(id,type,x1,x2,z1,z2,y=.012)=>Object.freeze({id,type,x1,x2,z1,z2,y});
export const M05_INLAYS=Object.freeze([
 R('rue','concrete',-6.58,-5.45,-96.8,-84.2,HEIGHTS.rue+.009),
 R('rue','concrete',5.45,6.58,-96.8,-84.2,HEIGHTS.rue+.009),
 R('rue','service',-3,3,-85.29,-84.86,HEIGHTS.rue+.009),
 R('escalier','safety',-3,3,-73.72,-73.11),
 R('hall','walk',-13.9,14,-70.95,-49.45,.006),
 R('hall','business',-6.1,6.1,-70.78,-57.2,.009),
 R('hall','service',-13.1,10.5,-57.61,-57.22,.014),
 R('local','service',17.2,24.2,-64.8,-57.2,.010),
 R('local','grate',17.24,17.74,-64.7,-57.35,.014),
 R('couloir1','business',-1.6,1.6,-47.7,-18.48,.008),
 R('couloir1','service',-1.59,-1.23,-47.5,-19.05,.014),
 R('secours','resin',2.52,13.49,-41.24,-30.75,.008),
 R('secours','business',4.37,11.35,-39.09,-32.1,.011),
 R('couloir2','business',2.5,39.64,-21.58,-18.49,.008),
 R('halles','walk',41.2,90.8,-44.5,.75,.007),
 R('halles','concrete',47.2,54.95,-38.5,-6.8,.010),
 R('halles','grate',53.38,53.87,-38.32,-8.4,.015),
 R('halles','grate',78.68,79.18,-39.3,-7.2,.014),
 R('couloirE','business',82.35,85.62,2.4,25.59,.008),
 R('couloirE','service',82.35,82.74,2.8,25.24,.014),
 R('abri','boards',86.37,95.7,10.38,19.65,.008),
 R('quai','platform',30.5,93.5,27.15,42.96,.008),
 R('quai','platform',30.5,93.5,53.12,63.4,.008),
 R('quai','service',33.1,91.66,35.42,35.83,.014),
 R('tunnel','concrete',-59.7,29.7,34.4,37.65,.008),
 R('tunnel','grate',-59.6,29.4,34.53,34.88,.014),
 R('ventilation','service',-23.35,-12.6,38.44,45.46,.008),
 R('ventilation','grate',-23.1,-12.81,39.19,39.63,.012),
 R('pompes','concrete',-93.48,-60.45,20.56,51.58,.008),
 R('pompes','service',-85.2,-65.6,34.75,35.4,.015),
 R('pompes','grate',-83.06,-82.56,21.63,50.2,.016),
 R('couloirEcluse','business',-77.62,-74.39,52.4,63.65,.008),
 R('couloirEcluse','service',-77.55,-77.18,52.6,63.5,.014),
 R('sas','service',-87.9,-63.55,66.1,76.68,.008),
 R('sas','grate',-85.45,-63.7,70.15,70.68,.016),
 R('voie','ballast',-61.81,-40.17,70.59,73.41,.006),
 R('chambre','service',-37.7,18.48,62.79,68.31,.008),
 R('chambre','grate',-35.96,17.57,66.8,67.26,.014),
 R('chambre','grate',-35.96,17.57,86.56,87.02,.014),
 R('orme','platform',20.69,43.53,76.41,95.45,.008),
 R('orme','service',21.04,43.24,82.12,82.54,.014),
 R('cabine','service',44.3,49.7,82.29,89.69,.007),
 R('cabine','grate',44.29,45.07,82.45,89.42,.014)
]);
const pits=WATER.filter(w=>!w.drainable);
const sound={service:'metal',grate:'metal',boards:'wood',ballast:'gravel'};
const contains=(f,x,z)=>x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2;
export function m05GroundSurface({x,z,elevation=0}){
 const id=roomAt(x,z);
 if(id==='cerbere-corridor'&&(x<44.4||x>50.56))return 'metal';
 if(id==='voie'&&z>=74.1&&z<=75.61)return 'concrete';
 if(elevation>.4&&id!=='rue'&&id!=='escalier')return null;
 for(let i=M05_INLAYS.length-1;i>=0;i--){
  const f=M05_INLAYS[i];
  if(f.id===id&&contains(f,x,z))return sound[f.type]||'concrete';
 }
 return FLOOR_FOLEY[id]||'concrete';
}

// Never add any floor skin across the permanent drop-offs. Drainable areas get
// thin surfaces on their existing foundation which only emerge after pumpdown.
export function subtractM05FloorRect(area, hole) {
    if (hole.x2 <= area.x1 || hole.x1 >= area.x2 || hole.z2 <= area.z1 || hole.z1 >= area.z2) return [area];
    const h = { x1: Math.max(area.x1, hole.x1), x2: Math.min(area.x2, hole.x2), z1: Math.max(area.z1, hole.z1), z2: Math.min(area.z2, hole.z2) }, out = [];
    if (h.z1 > area.z1) out.push({ ...area, z2: h.z1 });
    if (h.z2 < area.z2) out.push({ ...area, z1: h.z2 });
    if (h.x1 > area.x1) out.push({ x1: area.x1, x2: h.x1, z1: h.z1, z2: h.z2 });
    if (h.x2 < area.x2) out.push({ x1: h.x2, x2: area.x2, z1: h.z1, z2: h.z2 });
    return out;
  }
export function finishM05Floors({M,floorRect,low}){
 let panels=0,slots=0,clipped=0;
 const mat={concrete:M.floorConcrete,walk:M.marketFloor,business:M.walkTile,resin:M.aidFloor,service:M.plate,grate:M.grid,
  ballast:M.floorBallast,boards:M.shelterFloor,platform:M.quayFloor,safety:M.skid};
 for(const f of M05_INLAYS){
  if(f.id==='cabine')continue; // the new cabin deck owns the visual layer; foley remains authored
  const pieces=f.id==='rue'?[f]:pits.reduce((parts,p)=>parts.flatMap(x=>subtractM05FloorRect(x,p)),[f]);
  if(pieces.length!==1||pieces[0]!==f)clipped++;
  for(const p of pieces){
   floorRect(f.id==='voie'&&f.type==='ballast'?(M.lowTrackBallast||mat[f.type]):mat[f.type],p.x1,p.x2,p.z1,p.z2,f.y);panels++;
   if(f.type!=='grate'&&f.type!=='service')continue;
   const alongX=p.x2-p.x1>p.z2-p.z1,step=f.type==='service'?1.26:low?.65:.42,length=alongX?p.x2-p.x1:p.z2-p.z1;
   for(let t=step*.5;t<length-.055;t+=step){
    if(alongX&&p.z2-p.z1>.11)floorRect(M.floorJoint,p.x1+t,p.x1+t+.025,p.z1+.03,p.z2-.03,f.y+.002);
    else if(!alongX&&p.x2-p.x1>.11)floorRect(M.floorJoint,p.x1+.03,p.x2-.03,p.z1+t,p.z1+t+.025,f.y+.002);
    else continue;
    slots++;
   }
  }
 }
 return Object.freeze({areas:Object.keys(FLOOR_FOLEY).length,inlays:M05_INLAYS.length,panels,slots,clipped});
}
