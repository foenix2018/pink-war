const PIVOT=[4.60,1.18,81.544];
// The exported meshes describe the neutral pose in world coordinates.
// Only the wheel is parented to the actual spindle; the casing stays fixed.
export function mountMarketWheel(T,room){
 const pieces=[];
 room.traverse(node=>{if(node.name.startsWith('MarketWheel_'))pieces.push(node);});
 if(!pieces.length)return null;
 const spindle=new T.Group();spindle.name='Axe de manivelle 02';
 spindle.position.set(...PIVOT);room.add(spindle);
 for(const part of pieces)spindle.attach(part);
 return spindle;
}
export function marketWheelAngle(hold,stage){
 if(stage>=9)return -3*Math.PI*2;
 if(stage!==8||hold?.name!=='grille'||!Number.isFinite(hold.remaining)||!(hold.total>0))return 0;
 const t=Math.max(0,Math.min(1,1-hold.remaining/hold.total));
 return -3*Math.PI*2*t;
}
