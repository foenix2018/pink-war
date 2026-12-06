import {BRIDGE_RAILS} from './m11-layout.js?v=clearance-1';

function place(a,b,t,s=0,dy=0){
 const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
 return [a[0]+t*dx-dz*s/len,a[1]+(b[1]-a[1])*t+dy,a[2]+t*dz+dx*s/len];
}
export function m11ClimbSpans(){
 return BRIDGE_RAILS.filter(([a,b])=>{
  const y=(a[1]+b[1])/2,length=Math.hypot(b[0]-a[0],b[2]-a[2]);
  return y>=12.1&&y<25.1&&Math.abs(a[1]-b[1])>.50&&Math.min(a[0],b[0])>-51&&Math.max(a[0],b[0])<-18&&length>1.5;
 }).map(([a,b])=>({a,b,length:Math.hypot(b[0]-a[0],b[2]-a[2])}));
}
export function buildM11ClimbFrame(k,{low=false}={}){
 const {rod,box,quad,sector}=k;
 const spans=m11ClimbSpans();
 let gussets=0,luminaires=0;const sources=[];
 for(const [i,{a,b,length}] of spans.entries()){
  sector('Montée / limon assemblé '+i);
  const at=(t,s,y)=>place(a,b,t,s,y);
  const yaw=Math.atan2(a[2]-b[2],b[0]-a[0]);
  // Channels follow the rail's surveyed edge and sit entirely below the
  // playable deck. Cross-plates at every splice connect them to the deck.
  for(const z of [-.088,.088]){
   quad(at(0,z,-.10),at(0,z,-.315),at(1,z,-.315),at(1,z,-.10),'paint');
   quad(at(1,z,-.10),at(1,z,-.315),at(0,z,-.315),at(0,z,-.10),'paint');
  }
  rod(at(0,0,-.11),at(1,0,-.11),.090,'edge');
  rod(at(0,0,-.788),at(1,0,-.788),.092,'steel');
  const count=Math.ceil(length/(low?3.3:2.55));
  for(let j=0;j<=count;j++){
   const t=j/count;
   box(at(t,0,-.17),[.241,.27,.39],'dark',yaw);
   box(at(t,0,-.465),[.132,.64,.229],'steel',yaw);
   for(const s of [-1,1]){
    rod(at(t,s*.101,-.203),at(t,s*.148,-.203),.034,'edge');
    rod(at(t,s*.101,-.596),at(t,s*.148,-.596),.034,'edge');
   }
   if(j<count){
    const u=(j+1)/count;
    rod(at(t,0,-.76),at(u,0,-.22),.083,'steel',.063);
   }
   gussets++;
  }
  // Low guide lenses are fastened to existing edge posts, never a floor glow.
  const posts=Math.max(1,Math.ceil(length/3));
  if(length>2.65)for(let j=0;j<posts;j+=2){
   const t=j/posts;
   box(at(t,0,.235),[.191,.32,.172],'dark',yaw);
   for(const s of [-1,1]){
    box(at(t,s*.087,.265),[.143,.100,.024],'gold',yaw);
    box(at(t,s*.108,.265),[.108,.066,.015],'warm',yaw);
   }
   if(j===0)sources.push({position:at(t,.16,.41),colour:0xffc28f,intensity:7.8,range:4.7});
   luminaires++;
  }
 }
 return {spans:spans.length,gussets,luminaires,sources};
}
