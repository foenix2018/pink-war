// Security side of the Assembly bulkhead. Only visual faces are replaced;
// fixes meter-scale UVs and keeps the original doorway and wall boundary.
const S=350/1505;
export function appendSecurityBulkhead({low,spans,wx,wz,pos,uv,col,ix}){
 const start=ix.length,sections=[];
 for(const span of spans){
  const {u,base,top}=span,A=Math.min(span.v,span.V),B=Math.max(span.v,span.V);
  const a=wx(B)-.023,b=wx(A)+.023,origin=wz(u);
  const first=ix.length,bays=Math.max(2,Math.ceil((b-a)/(low?4.7:3.58)));
  function face(p,t,phase=0){
   const f=pos.length/3;
   for(const [x,y,z] of p){
    pos.push(x,y,origin-z);
    uv.push(x*.43+phase,y*.39+phase*.31);
    col.push(t*.95,t*.974,t);
   }
   for(let j=1;j<p.length-1;j++)ix.push(f,f+j,f+j+1);
  }
  function skin(x,X,y,Y,z,Z,t,p=0){face([[x,y,z],[X,y,z],[X,Y,Z],[x,Y,Z]],t,p);}
  // Closed black back plate and shallow folds, in the old inner envelope.
  skin(a,b,base,top,.579,.579,.445);
  const split=base+2.56;
  for(let n=0;n<bays;n++){
   const L=a+(b-a)*n/bays,R=a+(b-a)*(n+1)/bays,x=L+.027,X=R-.027,phase=n*.377;
   // Replace the previous stretched wall UV with individual folded cassettes.
   // Narrow reveals are intentionally dark, not emissive markers.
   const shade=[.765,.821,.744,.785][n%4];
   skin(x,X,base+.14,split-.072,.642,.665,shade*.82,phase);
   skin(x,X,split+.112,top-.69,.672,.648,shade,phase);
   skin(x,X,split+.028,split+.112,.601,.672,.48,phase);
   skin(x,X,split-.072,split-.021,.665,.601,.61,phase);
   skin(x,X,top-.69,top-.59,.648,.594,.64,phase);
   // One formed return on each vertical seam. The opposite side hides
   // behind the neighboring lip; do not model the invisible rear faces.
   face([[x,split+.112,.672],[x,top-.69,.648],[x,top-.60,.58],[x,split+.102,.58]],.50,phase);
   if(n%3===0){
    // Recessed stamped pull plus heel lip, part of the panel not a new switch.
    const C=x+(X-x)*.67,w=.31,h=split-.36;
    skin(C-w,C+w,h-.06,h+.06,.663,.665,.31,phase);
    skin(C-w*.85,C+w*.85,h+.025,h+.05,.667,.681,.88,phase);
   }
  }
  // Folded skirting and mounting rail frame the original gate break.
  skin(a,b,base+.05,base+.21,.607,.719,.54);
  skin(a,b,base+.21,base+.28,.719,.654,.81);
  skin(a,b,top-.45,top-.31,.598,.712,.68);
  skin(a,b,top-.31,top-.22,.712,.602,.85);
  for(const x of [a,b])face([[x,base+.1,.579],[x,base+.1,.642],[x,top-.58,.65],[x,top-.58,.579]],.52);
  // The old floating ledge was a pair of solid beams over empty space.
  // Mount a shallow utility raceway on this face, below the gate mechanism.
  if(A<=322&&B>=417){
   const L=wx(Math.min(417.4,B-.55)),R=wx(322.4);
   const duct=(x,X,j)=>{
    face([[x,1.66,.661],[X,1.66,.661],[X,1.74,1.075],[x,1.74,1.075]],.53,j);
    skin(x,X,1.74,2.01,1.075,1.074,.75,j);
    face([[x,2.01,1.074],[X,2.01,1.074],[X,2.11,.812],[x,2.11,.812]],.83,j);
    face([[x,1.718,1.07],[x,2.01,1.074],[x,2.11,.812],[x,1.66,.66]],.49,j);
    face([[X,1.718,1.07],[X,2.01,1.074],[X,2.11,.812],[X,1.66,.66]],.49,j);
    // Folded support extends into the body of the wall and below the duct.
    const C=(x+X)*.5,w=.19;
    face([[C-w,1.29,.666],[C+w,1.29,.666],[C+w,1.74,.989],[C-w,1.74,.989]],.63,j);
    skin(C-w,C+w,1.32,1.52,.678,.743,.73,j);
   };
   const n=6,d=(R-L)/n;
   for(let j=0;j<n;j++)duct(L+j*d+.018,L+(j+1)*d-.018,j*.213);
  }
  sections.push({...span,a,b,bays,start:first,end:ix.length});
 }
 return {start,end:ix.length,sections};
}
