// Fixed fictional actors around the existing ORDRE terminal, not on the
// walkable route and not additional objectives.
export const M11_ORDRE_DEFENSES=Object.freeze([
 {id:'turret',name:'BASTION-04',x:-54.8,y:12,z:-14.8,yaw:.55,halfX:.73,halfZ:.61,height:1.26,hp:3},
 {id:'camera',name:'VIGIE-12',x:-57.0,y:12,z:-7.2,yaw:1.04,halfX:.45,halfZ:.44,height:1.46,hp:2},
 {id:'dome',name:'VIGIE-21',x:-44.9,y:12,z:-9.0,yaw:-1.60,halfX:.45,halfZ:.44,height:1.47,hp:2}
].map(Object.freeze));

export function m11OrdreDefenseBases(){
 return M11_ORDRE_DEFENSES.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.22,navPad:.08,ballistic:false,surface:'metal'}));
}
