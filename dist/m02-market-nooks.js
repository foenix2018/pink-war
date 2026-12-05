import {Assembly,bevelBox,limb,matrix} from './geo.js';

export const MARKET_NOOKS=Object.freeze({
 ecole:{x:-27.4,y:.8,z:82.6},etal:{x:-14,y:.69,z:84},citerne:{x:8.6,y:0,z:84},
});
export function createM02MarketNooks(T,parent,M,{low=false}={}){
 function workshop(id,fn){
  const grp=new T.Group();grp.name='N02 / alcôve du marché / '+id;parent.add(grp);
  const a=new Assembly(),host=MARKET_NOOKS[id],p=([x,y,z])=>[x+host.x,y+host.y,z+host.z];
  const put=(g,m,pos=[0,0,0],rot=[0,0,0])=>{a.add(g,m,matrix(p(pos),rot),false);g.dispose();};
  const b=(m,pos,w,h,d,r=.015,rot=[0,0,0])=>put(bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,pos,rot);
  const rod=(m,s,e,r,r2=r,n=8)=>{const j=limb(p(s),p(e),r,r2,n);a.add(j,m,null,false);j.dispose();};
  const hose=(m,points,r,n=5)=>{
   const curve=new T.CatmullRomCurve3(points.map(pos=>new T.Vector3(...p(pos))));
   const g=new T.TubeGeometry(curve,low?23:34,r,n,false);a.add(g,m,null,false);g.dispose();
  };
  fn({b,rod,put,hose});
  return a.build(grp).length;
 }
 return {
 ecole:workshop('ecole',({b,rod,put})=>{
  // A salvaged wooden counter with wires held by the two actual uprights.
  const x=-.27,z=.97;
  b(M.woodDark,[x,.025,z],.41,.05,.36,.013);
  for(const s of [-1,1])rod(M.wood,[x+s*.161,.052,z-.05],[x+s*.161,.285,z-.11],.018,.015,8);
  rod(M.wood,[x-.16,.278,z-.113],[x+.16,.278,z-.113],.016,.016,8);
  for(let i=0;i<5;i++){
   const y=.094+i*.036,Z=z-.068-i*.008;
   rod(M.steel,[x-.16,y,Z],[x+.16,y,Z],.004,.004,5);
   for(const [k,t] of [[-.093,-1],[-.045,1],[.069,-1],[.115,1]]){
    const g=new T.SphereGeometry(.020,8,6);g.scale(.67,1,1);
    put(g,(i+t)%2===0?M.filterPaint:M.rust,[x+k,y,Z]);
   }
  }
 }),
 etal:workshop('etal',({b,rod,hose})=>{
  // Stalls are now refuge cots, not active shops. The salvaged parcel box
  // is tucked at the foot so there is space left to lie down.
  const X=1.02,Z=.14;
  b(M.tarpAmber,[X,.063,Z],.59,.126,.42,.015,[0,.09,0]);
  b(M.woodDark,[X,.126,Z],.575,.042,.394,.012,[0,.09,0]);
  for(const x of [X-.19,X+.19]){
   hose(M.dark,[[x,.019,Z-.18],[x,.13,Z-.195],[x,.153,Z],[x,.13,Z+.193],[x,.017,Z+.18]],.019);
   b(M.plate,[x,.161,Z+.022],.055,.019,.082,.005);
  }
  b(M.paper,[X-.028,.153,Z-.079],.19,.004,.111,.002,[0,.09,0]);
 }),
 citerne:workshop('citerne',({b,rod,hose,put})=>{
  // Parked hose runs from the existing filter support to a hooked ring,
  // then to a capped stub. It remains clear of the actual gravity tap.
  b(M.plate,[.738,.879,-.49],.096,.21,.23,.012,[0,.64,0]);
  hose(M.dark,[[.78,.862,-.53],[.83,.744,-.61],[.80,.54,-.74],[.68,.351,-.752],[.60,.31,-.715],[.60,.492,-.663],[.64,.703,-.621],[.725,.783,-.612]],.023);
  rod(M.steel,[.773,.862,-.528],[.798,.830,-.568],.036,.032);
  rod(M.filterPaint,[.724,.783,-.612],[.745,.856,-.599],.041,.033,10);
  rod(M.steel,[.745,.856,-.599],[.750,.875,-.596],.039,.039,10);
  put(new T.TorusGeometry(.098,.015,5,12,Math.PI*1.52),M.plate,[.756,.787,-.564],[0,Math.PI/2,0]);
 }),
 };
}
