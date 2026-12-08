// The visitor bake's solid slab covers the last 2.8 m of the A3 stairs.
// Keep the original three surrounding arms of the landing, cut its middle.
export const A3_OPENING=Object.freeze({x1:-10.55,x2:-7.45,z1:-19.80,z2:-17});
export const A3_DECK=Object.freeze({x1:-15,x2:-6,y1:4.86,y2:5.16,z1:-25,z2:-17});
export const A3_PAD_Y=5.17;
const Q=A3_OPENING,D=A3_DECK;
export const A3_LANDING_SLABS=Object.freeze([
 {...D,z2:Q.z1},
 {...D,x2:Q.x1,z1:Q.z1},
 {...D,x1:Q.x2,z1:Q.z1},
].map(Object.freeze));
export const A3_GUARD_X=Object.freeze([Q.x1-.075,Q.x2+.075]);
export const A3_GUARD_POSTS=Object.freeze([Q.z1+.09,(Q.z1+Q.z2)/2,Q.z2-.09]);
export const A3_GUARD_RAILS=Object.freeze([.48,1.04]);
export const withinA3Opening=(x,z)=>x>Q.x1&&x<Q.x2&&z>=Q.z1&&z<=Q.z2;
export const a3Walkable=(f,x,z)=>!withinA3Opening(x,z)||f.height<4.9||f.height>5.3;
const near=(a,b)=>Math.abs(a-b)<.016;
export const formerA3Slab=c=>Object.keys(D).every(k=>near(c[k],D[k]));
export function a3SlabFace(b){
 const axes=['x','y','z'];
 if(!axes.every(k=>b[k+'1']>=D[k+'1']-.015&&b[k+'2']<=D[k+'2']+.015))return false;
 return axes.some(k=>near(b[k+'1'],b[k+'2'])&&(near(b[k+'1'],D[k+'1'])||near(b[k+'1'],D[k+'2']))&&
  axes.filter(a=>a!==k).every(a=>near(b[a+'1'],D[a+'1'])&&near(b[a+'2'],D[a+'2'])));
}
export function a3Colliders(){
 const slab=A3_LANDING_SLABS.map(p=>({x:(p.x1+p.x2)/2,z:(p.z1+p.z2)/2,hx:(p.x2-p.x1)/2,hz:(p.z2-p.z1)/2,y:p.y1,height:p.y2-p.y1,walkableSurface:true,kind:'dalle',sector:true,surface:'metal',navPad:.5}));
 const z=(Q.z1+Q.z2)/2,hz=(Q.z2-Q.z1)/2;
 const guards=A3_GUARD_X.map(x=>{
  const shotParts=[
   ...A3_GUARD_POSTS.map(p=>({x,z:p,y:A3_PAD_Y,hx:.0335,hz:.0335,height:1.04,surface:'metal'})),
   ...A3_GUARD_RAILS.map(h=>({x,z,y:A3_PAD_Y+h,hx:.0365,hz,height:.06,surface:'metal'}))
  ];
  const shotBounds={x,z,hx:.049,hz,y:A3_PAD_Y,height:1.10};
  return {...shotBounds,kind:'garde-corps A3',surface:'metal',navPad:.3,shotParts,shotBounds};
 });
 return [...slab,...guards];
}
