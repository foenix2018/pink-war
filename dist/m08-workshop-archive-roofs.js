import {janusRoofBands} from './m08-joint-roofs.js';

const forms={
 ateliers:{inset:1.55,cover:'corrugated',end:'graphite',
  section:[[0,0],[.12,1.44],[.26,4.1],[.36,2.1],[.60,2.15],[.77,4.65],[.90,1.34],[1,0]]},
 archives:{inset:2.9,cover:'concrete',end:'panel',
  section:[[0,0],[.13,1.12],[.33,2.65],[.55,3.05],[.79,1.38],[.94,.39],[1,0]]}
};

// Dress each solid band individually, without replacing the existing inner
// ceiling or bridging the daylight breaks between them.
export function planM08ServiceRoofs(areas){
 return areas.filter(a=>Object.hasOwn(forms,a.id)).flatMap(a=>{
  const f=forms[a.id],y=a.roof-.014,x=a.x1+f.inset,w=a.x2-a.x1-2*f.inset;
  return janusRoofBands(a).map(({from,to},i)=>({
   id:a.id,y,from:from+.14,to:to-.14,cover:f.cover,end:f.end,
   section:f.section.map(([t,h])=>[x+t*w,y+h*(1-(i%3)*.10)])
  })).filter(p=>p.to-p.from>.6);
 });
}

export function renderM08ServiceRoofs(areas,M,{quad,box}){
 const rows=planM08ServiceRoofs(areas),v=(a,b)=>a.map((x,i)=>x-b[i]);
 let panels=0;
 for(const p of rows){
  for(let n=1;n<p.section.length;n++){
   const [x,y]=p.section[n-1],[X,Y]=p.section[n],A=[x,y,p.from],B=[X,Y,p.from],C=[x,y,p.to];
   quad(M[p.cover],A,v(C,A),v(B,A));panels++;
   for(const [z,s] of [[p.from,-1],[p.to,1]]){
    const P=[x,p.y,z],Q=[X,p.y,z],R=[X,Y,z],S=[x,y,z];
    if(Y>p.y+.005)quad(M[p.end],P,v(s<0?R:Q,P),v(s<0?Q:R,P),true);
    if(y>p.y+.005)quad(M[p.end],P,v(s<0?S:R,P),v(s<0?R:S,P),true);
   }
  }
  // Existing local tint on ridge supports; keep all attachments inside the band.
  const peaks=p.id==='ateliers'?[2,5]:[3];
  for(const n of peaks){
   const [x,y]=p.section[n];
   box(M.dark,x-.088,x+.088,y-.027,y+.085,p.from+.018,p.to-.018);
  }
 }
 return {buildings:new Set(rows.map(v=>v.id)).size,bands:rows.length,panels};
}
