export const OBSERVATION_WALL='lab-suite-3-cross';
// Model from the actual partition; the collision stays intact for reinforced glazing.
export function observationWindow(wall){
 if(wall.id!==OBSERVATION_WALL)return null;
 const w=5.32,h=1.69,base=1.17,x=wall.x+2.86,end=wall.x+wall.w/2,min=wall.x-wall.w/2;
 const left=x-w/2,right=x+w/2;
 const bands=[
  {x:min+(left-min)/2,y:wall.y+wall.h/2,w:left-min,h:wall.h},
  {x:right+(end-right)/2,y:wall.y+wall.h/2,w:end-right,h:wall.h},
  {x,y:wall.y+base/2,w,h:base},
  {x,y:wall.y+(base+h+wall.h)/2,w,h:wall.h-base-h},
 ];
 const paneWidths=[-1,0,1].map(q=>({x:x+q*w/3,w:w/3-.09}));
 return {x,z:wall.z,y:wall.y+base+h/2,w,h,bands,paneWidths,
  frameX:[left,left+w/3,right-w/3,right],top:wall.y+base+h,bottom:wall.y+base};
}
