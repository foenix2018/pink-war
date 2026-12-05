export function helixHeadhouses(b){
 // Cooling plants remain where they are. Wings step in toward the west
 // at the front and toward the east at the rear, not two identical boxes.
 return [
  {z1:b.z2-13.6,z2:b.z2-.75,p:[[b.x1+1.15,b.h],[b.x1+2.9,b.h+2.9],[b.x1+8.1,b.h+3.9],[b.x1+11.7,b.h+6.6],[b.x1+19.2,b.h+6.6],[b.x2-5.8,b.h+4.0],[b.x2-2.0,b.h]]},
  {z1:b.z1+.5,z2:b.z1+6.62,p:[[b.x1+2.15,b.h],[b.x1+5.0,b.h+2.2],[b.x1+15.2,b.h+3.3],[b.x1+17.6,b.h+5.2],[b.x2-4.1,b.h+5.2],[b.x2-1.6,b.h+2.1],[b.x2-1.6,b.h]]},
 ];
}
export function renderM08HelixEnvelope(b,M,{quad,box,piece,low,withCommandCrown=false}){
 const sub=(a,v)=>a.map((x,i)=>x-v[i]);
 const Q=(m,a,k,c,tri=false)=>quad(m,a,sub(k,a),sub(c,a),tri);
 const heads=helixHeadhouses(b);
 let channels=0;
 for(const {z1,z2,p} of (withCommandCrown?heads.slice(1):heads))for(let i=0;i<p.length-1;i++){
  const [[x,h],[X,H]]=p.slice(i,i+2),base=b.h-.035,y=Math.min(h,H),W=X-x;
  if(W>.025){
   Q(M.panel,[x,h,z1],[x,h,z2],[X,H,z1]);
   if(y>base+.01){
    Q(M.graphite,[x,base,z2],[X,base,z2],[x,y,z2]);
    Q(M.graphite,[X,base,z1],[x,base,z1],[X,y,z1]);
   }
   if(H>h+.025){
    Q(M.panel,[X,y,z2],[X,H,z2],[x,y,z2],true);
    Q(M.panel,[X,y,z1],[x,y,z1],[X,H,z1],true);
   }else if(h>H+.025){
    Q(M.panel,[x,y,z2],[X,y,z2],[x,h,z2],true);
    Q(M.panel,[x,y,z1],[x,h,z1],[X,y,z1],true);
   }
   if(y>b.h+1.9){
    for(const z of [z1-.027,z2+.027]){
     box(M.dark,x+.13,X-.13,y-1.33,y-.35,z-.032,z+.032);
     for(let k=0;k<(low?3:5);k++){
      const v=y-1.20+k*.16;
      const front=z>z2;
      if(front)Q(M.steel,[x+.22,v,z+.048],[X-.22,v,z+.048],[x+.22,v+.10,z+.082]);
      else Q(M.steel,[X-.22,v,z-.048],[x+.22,v,z-.048],[X-.22,v+.10,z-.082]);
     }
     channels++;
    }
   }
  }else if(H!==h){
   const t=Math.max(h,H);
   Q(M.graphite,[x,base,z2],[x,base,z1],[x,t,z2]);
  }
 }
 // Two tapered pilasters transfer the prominent headhouse into existing
 // masonry. The JANUS identity panel and the ground-level route are clear.
 const front=b.z2+.04;
 for(const [x,side] of [[b.x1+4,-1],[b.x2-4,1]]){
  const shift=side*.80,h=b.h-.14,w=.88;
  Q(M.panel,[x-w/2,4.0,front+.18],[x+w/2,4.0,front+.18],[x+shift-w/2,h,front+.18]);
  Q(M.graphite,[x+side*w/2,4.0,front],[x+side*w/2,4.0,front+.18],[x+shift+side*w/2,h,front]);
  for(const yy of [6.5,12.5,19.5]){
   const X=x+shift*(yy-4)/(h-4);
   piece(M.steel,X,yy,front+.07,1.36,.16,.32);
  }
 }
 return {headhouses:heads.length,ventFields:channels};
}
