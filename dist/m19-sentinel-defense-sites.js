// Named equipment for the fictional sentinels' room. The centre aisle and
// the three existing terminals stay free, including the holds and shortcuts.
export const M19_SENTINEL_DEFENSES=Object.freeze([
 {id:'turret',name:'BASTION-04',x:109.8,y:12,z:102.3,yaw:-.89,halfX:.73,halfZ:.68,height:1.26,hp:3},
 {id:'camera',name:'VIGIE-12',x:109.6,y:12,z:106.4,yaw:-1.83,halfX:.43,halfZ:.51,height:1.46,hp:2},
].map(Object.freeze));
export const M19_SENTINEL_REC04=Object.freeze({x:101.4,y:12,z:102.3,scale:.72,rx:.66,rz:.58,flightHeight:3.26});
const live=['s5-0','s5-1'];
const checked=new Set(['s5-2','arena','wave-b','s6-2','s7-0','truth','s7-2','s8-0','extract','fin']);
export function m19DefensePhase(stage){
 return{active:live.includes(stage),neutralized:checked.has(stage)};
}
export function m19DefenseBases(){
 return M19_SENTINEL_DEFENSES.map(p=>({kind:'socle de défense ORDRE',x:p.x,y:p.y,z:p.z,hx:p.halfX*.75,hz:p.halfZ*.74,height:.22,navPad:.08,ballistic:false,surface:'metal'}));
}
