export const M02_QUAI_FRET=Object.freeze([
 Object.freeze({name:'Cage',kind:'crates',x:20,z:-84.4,hx:1,hz:.8,height:1.6}),
 Object.freeze({name:'Cases',kind:'crates',x:32,z:-94.6,hx:1.2,hz:.7,height:1.4}),
 Object.freeze({name:'Jack',kind:'dock-jack',x:18.4,z:-90.5,hx:1.04,hz:.43,height:1.24}),
]);
export function m02JackShotParts({x,z}){
 const metal='metal';
 return [
  ...[-.25,.25].map(d=>({x:x+.27,z:z+d,y:.058,hx:.74,hz:.083,height:.083,surface:metal})),
  {x:x-.53,z,y:.006,hx:.25,hz:.35,height:.51,surface:metal},
  {a:[x-.56,.36,z],b:[x-.861,1.028,z],r:.033,surface:metal},
  {a:[x-.925,1.139,z-.14],b:[x-.925,1.139,z+.14],r:.029,surface:metal},
 ];
}
