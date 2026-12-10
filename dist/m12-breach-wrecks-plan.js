// Three supported, off-route heaps. Coordinates in the same frame as the deck plan.
export const M12_WRECKS=Object.freeze([
 {id:'breche-caisson',x:-84.5,z:-33,y:10,yaw:.26,span:.97,depth:.52},
 {id:'breche-palette',x:-110,z:-20,y:10,yaw:-.59,span:.90,depth:.52},
 {id:'assaut-ferraille',x:55,z:-45,y:16,yaw:.80,span:.94,depth:.55}
].map(Object.freeze));
export function m12WreckColliders(){
 return M12_WRECKS.map(w=>({kind:'débris au sol',x:w.x,y:w.y,z:w.z,hx:w.span,hz:w.depth,height:.45,collisionYaw:w.yaw,navPad:.08}));
}
