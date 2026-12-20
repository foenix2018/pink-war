// Rings are derived from the exact authored trench profile. These are visible
// wear parts only: no extra terrain, collider, active heat, or draw call.
export function addFoundryEdging(cuts,wx,wz,mesh,low){
 const {pos,uv,col,ix}=mesh,metric=350/1505;
 let plates=0,fasteners=0;
 function face(points,tones){
  const first=pos.length/3,h=points.map(([u,v,y])=>[wx(v),y,wz(u)]);
  for(let i=0;i<points.length;i++){
   pos.push(...h[i]);uv.push(h[i][0]*.58,h[i][2]*.58);
   const v=Array.isArray(tones)?tones[i]:tones;col.push(v,v*.986,v*.965);
  }
  for(let i=1;i<points.length-1;i++){
   const a=h[0],b=h[i],c=h[i+1],ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   ix.push(first,...(ny>=0?[first+i,first+i+1]:[first+i+1,first+i]));
  }
 }
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function bolt(q,a,b,tone){
  const hex=[];for(let i=0;i<6;i++){
   const angle=Math.PI*i/3,r=.18,cs=r*Math.cos(angle),sn=r*Math.sin(angle);
   hex.push([q[0]+a[0]*cs+b[0]*sn,q[1]+a[1]*cs+b[1]*sn,.021]);
  }
  face(hex,tone);
  if(!low)for(let i=0;i<6;i++){
   const j=(i+1)%6;face([hex[i],hex[j],[hex[j][0],hex[j][1],.010],[hex[i][0],hex[i][1],.010]],tone*.71);
  }
  fasteners++;
 }
 for(let cutId=0;cutId<cuts.length;cutId++){
  const {top}=cuts[cutId],n=top.length/2;
  for(let side=0;side<2;side++){
   const tip=j=>side?top.at(-1-j):top[j];
   const opp=j=>side?top[j]:top.at(-1-j);
   const out=j=>{const p=tip(j),q=opp(j),d=Math.hypot(p[0]-q[0],p[1]-q[1]);return [(p[0]-q[0])/d,(p[1]-q[1])/d]};
   for(let j=1;j<n;j++){
    const a=tip(j-1),b=tip(j),A=out(j-1),B=out(j);
    const L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.01)continue;
    const axis=[(b[0]-a[0])/L,(b[1]-a[1])/L];
    const chunks=Math.max(1,Math.ceil(L/(low?11:8)));
    const fullWidth=.235/metric,gap=Math.min(.13/L,.055);
    const at=(t,c,y)=>{
     const q=lerp(a,b,t),v=lerp(A,B,t);
     const width=c;
     return [q[0]+v[0]*width,q[1]+v[1]*width,y];
    };
    for(let k=0;k<chunks;k++){
     const x=k/chunks+(k===0?0:gap*.5),y=(k+1)/chunks-(k===chunks-1?0:gap*.5),mid=(x+y)/2;
     const W=t=>fullWidth*Math.min(1,(j===1?t:1)*3+.20,(j===n-1?1-t:1)*3+.20);
     const light=.63+.08*Math.sin(1.71*k+3.1*j+side+cutId*6);
     face([at(x,0,.011),at(y,0,.011),at(y,W(y)*.78,.011),at(x,W(x)*.78,.011)],[light*.80,light*.86,light,light]);
     face([at(x,W(x)*.78,.011),at(y,W(y)*.78,.011),at(y,W(y),.003),at(x,W(x),.003)],light*1.10);
     // The hot-facing face follows the actual side slope and never overhangs its profile.
     const belly=t=>-.137*Math.min(1,j===1?t*4:1,j===n-1?(1-t)*4:1);
     const inset=t=>-.055*Math.min(1,j===1?t*4:1,j===n-1?(1-t)*4:1)/metric;
     face([at(x,0,.011),at(y,0,.011),at(y,inset(y),belly(y)),at(x,inset(x),belly(x))],[light*.64,light*.67,light*.34,light*.34]);
     plates++;
     if((y-x)*L>1.7&&(j+k+side)%2===0)bolt(at(mid,W(mid)*.57,.013),axis,lerp(A,B,mid),.88);
    }
   }
  }
 }
 return {plates,fasteners};
}
