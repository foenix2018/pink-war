// Réseau du terminal ORDRE : tourelle et caméra adossées au grand bâtiment, dôme derrière le couvert ; hors du trajet.
// Ce ne sont pas des objectifs supplémentaires.
export const M11_ORDRE_DEFENSES=Object.freeze([
 {id:'turret',name:'BASTION-04',x:-57.1,y:12,z:-11.5,yaw:1.0,halfX:.73,halfZ:.61,height:1.26,hp:3},
 {id:'camera',name:'VIGIE-12',x:-58.6,y:12,z:-6.9,yaw:.35,halfX:.45,halfZ:.44,height:1.46,hp:2},
 {id:'dome',name:'VIGIE-21',x:-46.6,y:12,z:-8.1,yaw:-1.86,halfX:.45,halfZ:.44,height:1.47,hp:2}
].map(Object.freeze));

export function m11OrdreDefenseBases(){
 return M11_ORDRE_DEFENSES.map(p=>({kind:'ordre-defense-base',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.22,navPad:.08,ballistic:false,surface:'metal'}));
}
