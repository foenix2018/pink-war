// These are roof caps, not walkable decks. Keep the existing opaque slabs,
// the fitted interior ceilings and the JANUS inspection sign below them.
export function m04PassageCrownPlans(areas){
 return areas.flatMap(a=>{
  const base=a.roof+.292;
  if(a.id==='sas')return [{
   id:a.id,base,z1:a.z1+.25,z2:a.z2-.25,skin:'panel',fascia:'steel',
   cross:[[a.x1+.36,0],[-8.84,1.08],[-6.94,1.86],[-1.42,.84],[1.10,.83],[6.76,1.74],[8.95,1.0],[a.x2-.36,0]]
  }];
  if(a.id==='maintenance')return [{
   id:a.id,base,z1:a.z1+.25,z2:a.z2-.25,skin:'corrugated',fascia:'dark',
   cross:[[a.x1+.10,0],[-1.59,.48],[-.44,1.24],[.42,1.24],[1.47,.38],[a.x2-.10,0]]
  }];
  return [];
 });
}

export function renderM04PassageCrowns(areas,M,quad){
 const plans=m04PassageCrownPlans(areas);
 const v=(a,b)=>a.map((x,i)=>x-b[i]);
 let triangles=0;
 const triangle=(material,a,b,c)=>{
  quad(M[material],a,v(b,a),v(c,a),true);triangles++;
 };
 for(const p of plans){
  const pt=([x,h],z)=>[x,p.base+h,z],g=([x],z)=>[x,p.base,z];
  for(let i=1;i<p.cross.length;i++){
   const a=p.cross[i-1],b=p.cross[i],P=pt(a,p.z1),Q=pt(b,p.z1),R=pt(a,p.z2);
   const finish=p.id==='sas'&&i===4?'plate':p.skin;
   quad(M[finish],P,v(R,P),v(Q,P));triangles+=2;
   for(const [z,d] of [[p.z1,-1],[p.z2,1]]){
    const A=g(a,z),B=g(b,z),C=pt(b,z),D=pt(a,z);
    if(b[1]>.005)triangle(p.fascia,A,d>0?B:C,d>0?C:B);
    if(a[1]>.005)triangle(p.fascia,A,d>0?C:D,d>0?D:C);
   }
  }
 }
 return {buildings:plans.length,triangles};
}
