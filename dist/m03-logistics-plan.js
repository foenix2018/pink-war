export const PACKING_TABLE=Object.freeze({name:'Packing',x:27,y:.016,z:-22,yaw:0});
export const M03_YARD_LIGHT_HEIGHT=2.43;

// Preserve the old crate's walking envelope, but separate the empty space
// beneath the table from the small solid pieces that stop projectiles.
export function attachPackingTableShots(o){
 if(o.x!==PACKING_TABLE.x||o.z!==PACKING_TABLE.z)return o;
 const parts=[],base=PACKING_TABLE.y;
 const add=(x,y,z,w,h,d)=>parts.push({x:o.x+x,y:base+y-h/2,z:o.z+z,hx:w/2,height:h,hz:d/2,surface:'metal'});
 for(const x of [-.67,.67])for(const z of [-.48,.48])add(x,.43,z,.08,.86,.08);
 add(0,.837,0,1.51,.075,1.135);
 add(0,.288,-.14,1.22,.058,.69);
 add(-.374,.97,-.128,.577,.18,.414);
 return {...o,look:'depot-packing',shotParts:parts,shotBounds:{x:o.x,z:o.z,y:0,hx:o.hx,hz:o.hz,height:o.height}};
}

export const yardLuminaires=modules=>modules.map(m=>({
 name:'YardLight',x:(m.x1+m.x2)*.5,y:M03_YARD_LIGHT_HEIGHT,z:m.z2-.025,yaw:0
}));
