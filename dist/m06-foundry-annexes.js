import {m06RoofSpans} from './m06-roof-spans.js';

const forms={
 cabine:{cover:'oxidised',cap:'graphite',outline:[[0,0],[.16,.60],[.37,1.30],[.67,1.46],[.88,.55],[1,0]]},
 quai:{cover:'corrugated',cap:'plate',outline:[[0,0],[.125,1.03],[.29,2.25],[.52,2.84],[.75,2.37],[.89,1.19],[1,0]]}
};

// Each skin is tied to one surviving slab. Breaks remain open for the
// existing light shafts, and upper volumes don't change either ramp.
export function planM06FoundryAnnexes(areas){
 return areas.filter(a=>Object.hasOwn(forms,a.id)).flatMap(a=>{
  const f=forms[a.id],x1=a.x1+.23,x2=a.x2-.23,y=a.roof+(a.id==='cabine'?.066:-.012);
  return m06RoofSpans(a).map(({from,to},i)=>({
   id:a.id,base:y,from:from+.11,to:to-.11,
   cover:f.cover,cap:f.cap,
   section:f.outline.map(([x,h])=>[x1+x*(x2-x1),y+h*(a.id==='quai'?(1-.095*(i%3)):1)])
  })).filter(p=>p.to-p.from>.3);
 });
}

export function renderM06FoundryAnnexes({areas,M,quad,box}){
 const rows=planM06FoundryAnnexes(areas),v=(a,b)=>a.map((x,i)=>x-b[i]);
 let panels=0;
 for(const p of rows){
  for(let n=1;n<p.section.length;n++){
   const [x,y]=p.section[n-1],[X,Y]=p.section[n],A=[x,y,p.from],B=[X,Y,p.from],C=[x,y,p.to];
   quad(M[p.cover],A,v(C,A),v(B,A));panels++;
   for(const [z,s] of [[p.from,-1],[p.to,1]]){
    const P=[x,p.base,z],Q=[X,p.base,z],R=[X,Y,z],S=[x,y,z];
    if(Y>p.base+.005)quad(M[p.cap],P,v(s<0?R:Q,P),v(s<0?Q:R,P),true);
    if(y>p.base+.005)quad(M[p.cap],P,v(s<0?S:R,P),v(s<0?R:S,P),true);
   }
  }
  // Seam cap and channel at the eaves; no stick or rail extends into a slot.
  for(const [x,y] of [p.section[0],p.section.at(-1),p.section[Math.floor(p.section.length/2)]]){
   box(M.dark,x-.077,x+.077,y-.026,y+.064,p.from,p.to);
  }
 }
 return {annexes:new Set(rows.map(v=>v.id)).size,bays:rows.length,panels};
}
