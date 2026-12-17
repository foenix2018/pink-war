import {HEIGHTS,areaAt} from './m06-layout.js?v=foundry-sols-v5-veille-1';

export const FLOOR_FOLEY=Object.freeze({
 voie:'tarmac',ferraille:'gravel',coulee:'concrete',cabine:'metal',chaine:'concrete',coeur:'metal',quai:'concrete'
});
const R=(id,type,x1,x2,z1,z2,y=.018)=>Object.freeze({id,type,x1,x2,z1,z2,y});
export const M06_INLAYS=Object.freeze([
 R('voie','dalle',-24.9,37.9,69.2,91.35,.011),
 R('voie','ballast',-29.7,39.6,92.86,95.87,.012),
 R('voie','service',-19.85,34.8,91.22,91.64,.018),
 R('voie','safety',-24.2,37.4,92.06,92.48,.018),
 R('ferraille','ballast',-93.1,-31.2,35.42,94.2,.011),
 R('ferraille','worn',-82,-37.4,81.72,87.36,.017),
 R('ferraille','dalle',-63.7,-45.3,53.42,69.25,.017),
 R('ferraille','service',-53.6,-53.13,54.1,68.72,.023),
 R('coulee','dalle',-9.4,21.2,31.28,41.28,.010),
 R('coulee','worn',-4.1,4.1,-17.55,41.24,.014),
 R('coulee','worn',-4.1,4.1,53.2,65.72,.014),
 R('coulee','refractory',-24.2,-4.95,-3.8,27.7,.015),
 R('coulee','service',-25.75,-25.15,-12.4,41.25,.022),
 R('coulee','service',15.11,15.7,54.21,64.7,.021),
 R('coulee','dalle',-14.8,33.8,43.2,51.25,.012),
 R('cabine','worn',-29.58,-16.37,42.33,53.62,.015),
 R('cabine','service',-27.87,-18.14,44.38,51.65,HEIGHTS.cabine+.008),
 R('cabine','safety',-19.18,-18.3,44.45,51.51,HEIGHTS.cabine+.013),
 R('chaine','worn',43.8,58.8,-18.6,64.35,.012),
 R('chaine','dalle',60.6,75.4,-18.2,64.25,.014),
 R('chaine','seam',76.43,77.08,-17.45,64.2,.018),
 R('chaine','grille',76.49,77.02,-17.39,64.14,.022),
 R('chaine','service',49.2,86.5,26.24,26.78,.021),
 R('coeur','dalle',-55.4,56.7,-94.5,-25.11,.011),
 R('coeur','worn',-8.8,8.8,-61.1,-24.28,.016),
 R('coeur','service',-13.4,-12.74,-92.1,-54.4,.018),
 R('coeur','service',12.74,13.4,-92.1,-54.4,.018),
 R('coeur','seam',-10.12,-9.54,-89.1,-62.2,.020),
 R('coeur','grille',-10.06,-9.60,-89.04,-62.26,.025),
 R('coeur','seam',9.54,10.12,-89.1,-62.2,.020),
 R('coeur','grille',9.60,10.06,-89.04,-62.26,.025),
 R('coeur','refractory',-20.2,-14.5,-80.2,-64.7,.017),
 R('coeur','refractory',14.5,20.2,-80.2,-64.7,.017),
 R('quai','dalle',-94.48,-61.07,-94.3,-41.66,.011),
 R('quai','worn',-92.5,-63.7,-72.8,-63,.017),
 R('quai','seam',-87.2,-63.6,-74.18,-73.55,.019),
 R('quai','grille',-87.14,-63.66,-74.12,-73.61,.024),
 R('chaine','service',52,86.8,-17.78,-12.2,HEIGHTS.pont+.008)
]);
export const SCRAP_ACCESS_SECTIONS=[
      [[-30.01,82.04],[-46.7,82.04],[-46.7,85.94],[-30.01,85.94]],
      [[-46.7,85.94],[-50.0,85.94],[-50.9,77.2],[-48.4,76.15],[-46.7,82.04]],
      [[-48.4,76.15],[-50.9,77.2],[-52.6,68.6],[-50.0,68.0]]
    ];

export function scrapAccessContains(x,z){
 for(const path of SCRAP_ACCESS_SECTIONS){
  let inside=false;
  for(let i=0,j=path.length-1;i<path.length;j=i++){
   const [ax,az]=path[i],[bx,bz]=path[j];
   if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  if(inside)return true;
 }
 return false;
}
const metal=new Set(['service','grille','seam']);
export function m06GroundSurface({x,z,elevation=0}){
 const id=areaAt(x,z),y=elevation||0;
 if(id==='ferraille'&&Math.abs(y)<.09&&scrapAccessContains(x,z))return 'concrete';
 for(let i=M06_INLAYS.length-1;i>=0;i--){
  const f=M06_INLAYS[i];
  if(f.id===id&&Math.abs(f.y-y)<.09&&x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2)
   return metal.has(f.type)?'metal':f.type==='ballast'?'gravel':'concrete';
 }
 return FLOOR_FOLEY[id]||'concrete';
}
export function finishM06Floors({M,floorRect,piece,low,skipScrap=false,heartLane=false,heartCore=false}){
 let slots=0,joints=0;
 const mat={dalle:M.walkSlab,ballast:M.ballast,worn:M.wornFloor,safety:M.servicePaint,service:M.plate,seam:M.seal,
  grille:M.grid,refractory:M.refractoryFloor};
 for(const f of M06_INLAYS){
  if(skipScrap&&f.id==='ferraille')continue;
  const gravel=f.id==='ferraille'&&f.type==='ballast';
  const worn=f.id==='ferraille'&&f.type==='worn';
  if(f.id==='coeur'&&f.type==='worn'){
   // The two Blender stretches load independently, so either can fall back alone.
   const lo=heartCore?-42.60:f.z1,hi=heartLane?-42.60:f.z2;
   if(hi>lo)floorRect(mat[f.type],f.x1,f.x2,lo,hi,f.y);
  }else floorRect((gravel?M.scrapBallast:worn?M.scrapLane:null)||mat[f.type],f.x1,f.x2,f.z1,f.z2,f.y);
  if(!['grille','service'].includes(f.type))continue;
  const alongX=f.x2-f.x1>f.z2-f.z1,step=f.type==='service'?1.31:low?.67:.43;
  const limit=alongX?f.x2-f.x1:f.z2-f.z1;
  for(let t=step*.5;t<limit-.055;t+=step){
   if(alongX)floorRect(M.seal,f.x1+t,f.x1+t+.027,f.z1+.032,f.z2-.032,f.y+.002);
   else floorRect(M.seal,f.x1+.032,f.x2-.032,f.z1+t,f.z1+t+.027,f.y+.002);
   slots++;
  }
 }
 for(const z of [-16,-6,6,16,30,40,58]){floorRect(M.seal,-4.02,4.02,z,z+.025,.020);joints++;}
 for(const x of [-88,-81,-74,-67]){floorRect(M.seal,x,x+.025,-92,-42.25,.019);joints++;}
 // Warning tabs follow both channel ends. No objective ring around N-08.
 for(const x of [-10.03,10.03])for(const z of [-87,-63])
  for(let i=-1;i<=1;i++)piece(M.servicePaint,x,.027,z+i*.17,.49,.003,.075,i*.12);
 return Object.freeze({areas:Object.keys(FLOOR_FOLEY).length,inlays:M06_INLAYS.length,slots,joints});
}
