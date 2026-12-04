// The workshop and its nested relay keep their authored roof slabs. The
// upper skins identify the volumes from outside without changing ceilings.
export function m04EastEnvelopePlans(areas){
 const workshop=areas.find(x=>x.id==='atelier'),relay=areas.find(x=>x.id==='relais-est');
 if(!workshop||!relay)return [];
 return [
  {id:workshop.id,base:workshop.roof+.288,front:workshop.z1+1.6,rear:workshop.z2-1.6,
   cover:'corrugated',end:'plate',profile:[[42.4,0],[47.6,1.14],[55.2,3.98],[61.5,4.52],[69.8,2.1],[76.5,0]]},
  {id:relay.id,base:relay.roof+.288,front:relay.z1+1.2,rear:relay.z2-1.2,
   cover:'steel',end:'dark',profile:[[80.8,0],[82.1,1.02],[84.3,2.5],[88.1,2.5],[90.65,1.04],[91.3,0]]}
 ];
}

export function renderM04EastEnvelopes(areas,M,{quad,box}){
 const plans=m04EastEnvelopePlans(areas),v=(a,b)=>a.map((x,i)=>x-b[i]);
 let panels=0;
 for(const p of plans){
  const pt=([x,h],z)=>[x,p.base+h,z],g=([x],z)=>[x,p.base,z];
  for(let i=1;i<p.profile.length;i++){
   const a=p.profile[i-1],b=p.profile[i],A=pt(a,p.front),B=pt(b,p.front),C=pt(a,p.rear);
   quad(M[p.cover],A,v(C,A),v(B,A));panels++;
   for(const [z,s] of [[p.front,-1],[p.rear,1]]){
    const P=g(a,z),Q=g(b,z),R=pt(b,z),S=pt(a,z);
    if(b[1]>.005)quad(M[p.end],P,v(s<0?R:Q,P),v(s<0?Q:R,P),true);
    if(a[1]>.005)quad(M[p.end],P,v(s<0?S:R,P),v(s<0?R:S,P),true);
   }
  }
  for(const [x] of [p.profile[0],p.profile.at(-1)]){
   box(M.dark,x-.08,x+.08,p.base-.01,p.base+.11,p.front,p.rear);
  }
  // Standing seam caps. Relay gets a short contrasting cap instead of
  // a generic second floor or a fake glass room.
  for(const k of p.id==='atelier'?[2,3,4]:[2,3]){
   const [x,h]=p.profile[k];
   box(M.plate,x-.06,x+.06,p.base+h-.025,p.base+h+.075,p.front+.12,p.rear-.12);
  }
 }
 // The west-facing court façade has a single clear 4 m opening (z 26–30).
 // Cantilevered canopy: deliberately no columns or geometry at foot level.
 const edgeL=[39.83,4.87,24.8],frontL=[37.25,4.29,24.8],span=[0,0,6.42];
 quad(M.plate,frontL,span,v(edgeL,frontL));
 quad(M.dark,[edgeL[0],edgeL[1]-.12,edgeL[2]],span,v(frontL,edgeL));
 quad(M.steel,[frontL[0],frontL[1]-.12,frontL[2]],span,[0,.12,0]);
 quad(M.steel,[frontL[0],frontL[1]-.12,frontL[2]], [0,.12,0],v(edgeL,frontL));
 quad(M.steel,[frontL[0],frontL[1]-.12,frontL[2]+span[2]],v(edgeL,frontL),[0,.12,0]);
 return {buildings:plans.length,panels,facades:1,details:'existing station materials'};
}
