const TAU=Math.PI*2;
export const CORE_CROWN_BANDS=Object.freeze([
 {rx:6.9,rz:5.75,lift:0},
 {rx:9.6,rz:8.08,lift:.88},
 {rx:13.9,rz:11.81,lift:3.26},
 {rx:17.2,rz:14.81,lift:1.75},
 {rx:20.2,rz:17.32,lift:0}
].map(Object.freeze));
export function m14CrownSection(a,b){
 // Six structural lobes; two alternating diagonals appear in silhouette.
 // Opening and perimeter bearing always stay at exactly the old height.
 const crest=1+.205*Math.cos(6*(a+.24))+.105*Math.cos(3*a-.16);
 return [a,17.6+b.lift*crest,b.rx,b.rz];
}
export function renderM14CoreCrown({point,quad,segments}){
 for(let i=0;i<segments;i++){
  const a=i/segments*TAU,b=(i+1)/segments*TAU;
  for(let j=1;j<CORE_CROWN_BANDS.length;j++){
   const L=CORE_CROWN_BANDS[j-1],R=CORE_CROWN_BANDS[j],
    p=point(...m14CrownSection(a,L)),q=point(...m14CrownSection(b,L)),
    r=point(...m14CrownSection(a,R)),s=point(...m14CrownSection(b,R));
   // Positive y winding for the steel standing seam.
   quad(j===1||j===3?'bronze':'shell',p,q,s,r);
  }
  const r=CORE_CROWN_BANDS[0],R=CORE_CROWN_BANDS.at(-1),p=(f,d,y)=>point(f,y,d.rx,d.rz);
  quad('bronze',p(b,r,17.6),p(b,r,17.41),p(a,r,17.41),p(a,r,17.6));
  quad('shell',p(a,R,17.6),p(a,R,17.41),p(b,R,17.41),p(b,R,17.6));
  quad('shell',p(a,r,17.41),p(a,R,17.41),p(b,R,17.41),p(b,r,17.41)); // interior soffit
 }
 return {lobes:6,bands:CORE_CROWN_BANDS.length-1,faces:segments*7};
}
