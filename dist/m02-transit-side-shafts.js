// The Bas-Niveaux artwork shows a stratified tower with enclosed vertical
// transport beside its occupied core. These non-playable flank volumes are
// bolted to the upper lobby shell, with daylight between both profiles.
const sections=[
 {side:-1,points:[[8.4,8.52,1.82,.33],[9.6,8.51,2.17,1.72],[14.5,9.23,1.92,2.23],[18.75,9.38,1.68,2.70],[23.36,8.93,1.63,2.05],[25.16,8.22,1.09,.86],[26.28,7.55,.61,.41]]},
 {side:1,points:[[8.4,8.54,1.45,.31],[10.23,9.43,1.61,1.27],[15.63,9.65,1.78,1.76],[20.0,9.3,1.68,1.94],[22.34,8.3,1.48,1.21],[24.38,7.53,1.08,.38],[25.02,6.99,.64,.19]]},
];
export function m02TransitShaftPlan(lobby){
 if(!lobby)return [];
 const z=lobby.z2-.98;
 return sections.map(spec=>({...spec,rings:spec.points.map(([y,x,w,d])=>[
  [-1,0],[1,0],[1.01,.47],[.62,1],[-.62,1],[-1.01,.47]
 ].map(([u,v])=>[spec.side*x+w*u,y,z+d*v]))}));
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function emitM02TransitShafts(lobby,M,triangle){
 const towers=m02TransitShaftPlan(lobby);
 function quad(m,a,b,c,d){triangle(m,a,b,c);triangle(m,a,c,d);}
 let panes=0,triangles=0;
 const patch=(m,...p)=>{quad(m,...p);triangles+=2;};
 for(const {rings,side} of towers){
  for(let n=1;n<rings.length;n++)for(let j=0;j<6;j++){
   const k=(j+1)%6,a=rings[n-1][j],b=rings[n-1][k],c=rings[n][k],d=rings[n][j];
   if(n<2||n>4||j<2){patch(n===1?M.plate:M.helixBlack,a,d,c,b);continue;}
   const mid=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v), len=Math.hypot(a[0]-b[0],a[2]-b[2]),nx=(b[2]-a[2])/(len||1),nz=-(b[0]-a[0])/(len||1);
   const p=(u,v,o=0)=>{const a=mid(u,v);return[a[0]+nx*o,a[1],a[2]+nz*o]};
   const cols=j===3?2:1;
   for(let i=0;i<cols;i++){
    const L=i/cols,R=(i+1)/cols,l=L+.08/cols,r=R-.08/cols;
    const f0=p(l,.11),f1=p(r,.11),f2=p(r,.93),f3=p(l,.93),g0=p(l,.11,-.16),g1=p(r,.11,-.16),g2=p(r,.93,-.16),g3=p(l,.93,-.16);
    patch(M.plate,p(L,0),p(L,.11),p(R,.11),p(R,0));
    patch(M.plate,p(L,.93),p(L,1),p(R,1),p(R,.93));
    patch(M.steel,p(L,.11),p(L,.93),f3,f0);patch(M.steel,f1,f2,p(R,.93),p(R,.11));
    patch(M.dark,f0,g0,g3,f3);patch(M.dark,f1,f2,g2,g1);
    patch(M.dark,f0,f1,g1,g0);patch(M.dark,f3,g3,g2,f2);
    patch(M.transitGlazing,g0,g3,g2,g1);
    if(j===3)patch(side<0?M.helix:M.amber,p(l,.19,-.155),p(l,.203,-.155),p(r,.203,-.155),p(r,.19,-.155));
    panes++;
   }
  }
  const cap=rings.at(-1),center=cap[0].map((v,i)=>(v+cap[3][i])/2);
  for(let i=0;i<cap.length;i++){triangle(M.plate,center,cap[(i+1)%6],cap[i]);triangles++;}
 }
 return {shafts:towers.length,panes,triangles};
}
