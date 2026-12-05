// Reconstruct the centre lines from the same plan and ordering as
// tools/blender/m09_gardens.py (floor_circle, walkway and railing).
export function gardenRailLines(data,linkEnds,linkPoint){
 const out=[];
 function onWalk(x,z,y,ignore){
  if(data.platforms.some(p=>p.id!==ignore&&Math.hypot(x-p.x,z-p.z)<p.r+.25&&Math.abs(p.y-y)<1.6))return true;
  return data.links.some(l=>{
   if(l.id===ignore)return false;
   const [a,b]=linkEnds(l),dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz);
   if(t<0||t>1)return false;
   const p=linkPoint(l,t);return Math.hypot(x-p.x,z-p.z)<l.width/2+.3&&Math.abs(p.height-y)<1.6;
  });
 }
 for(const p of data.platforms){
  const n=p.r>30?48:28;
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,m=(a+b)/2;
   if(onWalk(p.x+Math.cos(m)*(p.r+.5),p.z+Math.sin(m)*(p.r+.5),p.y,p.id))continue;
   const pt=t=>[p.x+Math.cos(t)*(p.r-.25),p.y,p.z+Math.sin(t)*(p.r-.25)];
   out.push({a:pt(a),b:pt(b),light:i%3===0?.045:0});
  }
 }
 for(const l of data.links){
  const [a,b]=linkEnds(l),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
  const n=Math.max(1,Math.ceil(len/4)),w=l.width/2;
  for(let i=0;i<n;i++){
   const p=linkPoint(l,i/n),q=linkPoint(l,(i+1)/n),m=linkPoint(l,(i+.5)/n);
   for(const s of [-1,1]){
    if(onWalk(m.x+nx*(w+.65)*s,m.z+nz*(w+.65)*s,m.height,l.id))continue;
    const pt=v=>[v.x+nx*(w-.1)*s,v.height,v.z+nz*(w-.1)*s];
    // Walkway guides are stripped and reauthored on deck by the level art.
    out.push({a:pt(p),b:pt(q),light:0});
   }
  }
 }
 return out;
}
export function attachGardenRailShots(data,linkEnds,linkPoint){
 const centers=gardenRailLines(data,linkEnds,linkPoint);
 let i=0;
 const approx=(x,y)=>Math.abs(x-y)<1e-5;
 const shot=({a,b,light})=>{
  const [x,y,z]=a,[u,v,w]=b;
  const lift=([x,y,z],h)=>[x,y+h,z],tube=(a,b,r)=>({a,b,r,surface:'metal'});
  const shotParts=[tube(lift(a,.09),lift(a,1.27),.055),tube(lift(a,1.25),lift(b,1.25),.065),tube(lift(a,.52),lift(b,.52),.038)];
  if(light)shotParts.push(tube(lift(a,.25),lift(b,.25),light*1.8));
  return {shotParts,shotBounds:{x:(x+u)/2,z:(z+w)/2,y:Math.min(y,v),hx:Math.abs(u-x)/2+.12,hz:Math.abs(w-z)/2+.12,height:Math.abs(v-y)+1.34}};
 };
 return data.colliders.map(o=>{
  if(o.kind!=='garde-corps')return {...o};
  const r=centers[i++];
  if(!r)return {...o};
  const [x,y,z]=r.a,[u,v,w]=r.b;
  // A changed Blender export cannot silently shift collisions onto other rails.
  if(!approx(o.x,(x+u)/2)||!approx(o.z,(z+w)/2)||!approx(o.y,Math.min(y,v))||!approx(o.height,Math.abs(v-y)+1.28))return {...o};
  return {...o,...shot(r)};
 });
}
