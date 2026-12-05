import {limb,matrix} from './geo.js';
import {basinPlane,profileStrips} from './m01-greenhouse-basin.js';

// Mixed logistics loads: different use, silhouettes and closures, with one
// assembly per rack rather than a new set of mesh batches for every carton.
export function addDepotLoad(T,a,M,{x,y,z,w,d,h,variant,low=false}){
 const at=matrix([x,y,z]);
 const put=(g,m,p=null)=>{const a0=at.clone();if(p)a0.multiply(matrix(p));a.add(g,m,a0,!low);g.dispose();};
 const box=(m,p,w0,h0,d0)=>put(new T.BoxGeometry(w0,h0,d0),m,p);
 const rod=(m,s,e,r)=>put(limb(s,e,r,r,6),m);
 const outline=(w0,d0,c,dx=0,dz=0)=>[[-w0/2+c,-d0/2],[w0/2-c,-d0/2],[w0/2,-d0/2+c],
  [w0/2,d0/2-c],[w0/2-c,d0/2],[-w0/2+c,d0/2],[-w0/2,d0/2-c],[-w0/2,-d0/2+c]].map(([u,v])=>[u+dx,v+dz]);
 function shell(m,rs,dx=0,dz=0){
  const rr=rs.map(([y0,w0,d0,c])=>[y0,outline(w0,d0,c,dx,dz)]);
  put(profileStrips(T,rr,.54),m);
  put(basinPlane(T,rr.at(-1)[1],rr.at(-1)[0]),m);
 }
 const w0=w-.044,d0=d-.042;
 if(variant%3===0){
  // Two independently loaded cartons with seam tape and side handholds.
  const partW=w0*.485;
  for(const s of [-1,1]){
   const X=s*w0*.252,h0=h*(s===1?.83:1);
   shell(M.cardboard,[[0,partW-.025,d0-.041,.049],[.027,partW,d0,.052],
    [h0-.031,partW,d0,.052],[h0-.006,partW-.019,d0-.024,.042]],X);
   box(M.wood,[X,h0-.003,0],.059,.004,d0-.04);
   box(M.dark,[X,h0*.62,d0/2+.001],Math.min(.23,partW*.65),.027,.007);
   box(M.white,[X,h0*.34,d0/2+.002],Math.min(.104,partW*.4),.065,.005);
  }
 }else if(variant%3===1){
  // Two stacked transit cases, metal kick rails, a lid seam and catches.
  for(const [b,t,W,D] of [[0,h*.53,w0,d0],[h*.53,h,w0*.87,d0*.86]]){
   shell(M.wood,[[b,W-.068,D-.057,.072],[b+.038,W,D,.074],
    [t-.049,W,D,.074],[t-.026,W-.018,D-.018,.064]]);
   shell(M.steel,[[t-.035,W-.018,D-.018,.064],[t-.020,W,D,.074],
    [t-.005,W,D,.074],[t,W-.024,D-.024,.061]]);
   for(const s of [-1,1]){
    const x1=s*W*.27;
    box(M.dark,[x1,t-.084,D/2+.005],.065,.058,.013);
    box(M.steel,[x1,t-.085,D/2+.015],.036,.029,.010);
   }
   rod(M.dark,[-Math.min(.136,W*.23),b+(t-b)*.47,D/2+.008],
     [Math.min(.136,W*.23),b+(t-b)*.47,D/2+.008],.014);
  }
 }else{
  // Strapped cartons on a backing board. Reinforcement straps follow corners.
  shell(M.cardboard,[[0,w0-.12,d0-.12,.10],[h*.10,w0,d0,.098],
   [h*.52,w0,d0,.098],[h*.90,w0*.86,d0*.91,.091],[h-.005,w0*.80,d0*.86,.081]]);
  for(const xLocal of [-w0*.24,w0*.24]){
   const edge=d0*.502;
   rod(M.dark,[xLocal,.05,edge],[xLocal,h*.52,edge],.011);
   rod(M.dark,[xLocal,h*.52,edge],[xLocal,h*.905,d0*.457],.011);
   rod(M.dark,[xLocal,h*.905,d0*.457],[xLocal,h-.012,d0*.421],.011);
   box(M.dark,[xLocal,h-.002,0],.041,.004,d0*.84);
  }
  box(M.white,[0,h*.63,d0*.49],.116,.076,.009);
 }
}
