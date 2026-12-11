// Fixed workstation against the north partition, clear of the west door and aisle.
export const PINK_SUPERVISION_DESK=Object.freeze({x:122.04,y:68,z:-122.90,face:0});
export function pinkSupervisionCollisions(){
 const p=PINK_SUPERVISION_DESK;
 return [
  {id:'m14-pink-work-surface',kind:'poste de supervision',x:p.x,z:p.z,y:p.y+.80,hx:2.5,hz:.455,height:.12,navPad:.08},
  ...[-1,1].map(q=>({id:'m14-pink-work-wing-'+q,kind:'retour du plateau',x:p.x+q*1.97,z:p.z+.519,y:p.y+.812,hx:.51,hz:.071,height:.104,navPad:.03})),
  ...[-1,0,1].map(q=>({id:'m14-pink-desk-pedestal-'+q,kind:'caisson',x:p.x+q*2.18,z:p.z-.02,y:p.y,hx:.184,hz:.405,height:.84,navPad:.06})),
  ...[-1,1].map(q=>({id:'m14-pink-operator-chair-'+q,kind:'siège opérateur',x:p.x+q*.98,z:p.z+1.18,y:p.y,hx:.34,hz:.34,height:1.12,navPad:.07}))
 ];
}
