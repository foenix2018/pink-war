// Fixed per-rack stock keeps visuals and cover synchronized on each reload.
export function m03FactoryRackParts(o){
 const out=[],B=(role,x1,x2,y1,y2,z1,z2)=>out.push({role,x1,x2,y1,y2,z1,z2});
 const x1=o.x-o.hx,x2=o.x+o.hx,z1=o.z-o.hz,z2=o.z+o.hz;
 let seed=(Math.round(o.x*307)^Math.round(o.z*1273))>>>0;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const x of [x1,o.x,x2])for(const z of [z1,z2])B('rackOrange',x-.04,x+.04,0,o.height,z-.04,z+.04);
 for(const y of [.1,1.3,2.5]){
  B('steel',x1,x2,y,y+.05,z1,z2);
  for(let x=x1+.2;x<x2-.5;x+=.8)if(r()<.8)B(r()<.5?'trafo':'dark',x,x+.5+r()*.2,y+.05,y+.35+r()*.4,z1+.1,z2-.1);
 }
 return out;
}
export function attachM03FactoryRackShots(o){
 if(o.look!=='factory-rack')return o;
 const shotParts=m03FactoryRackParts(o).map(p=>({x:(p.x1+p.x2)/2,z:(p.z1+p.z2)/2,y:p.y1,hx:(p.x2-p.x1)/2,hz:(p.z2-p.z1)/2,height:p.y2-p.y1,surface:'metal'}));
 return {...o,shotParts,shotBounds:{x:o.x,z:o.z,y:0,hx:o.hx+.05,hz:o.hz+.05,height:o.height}};
}
