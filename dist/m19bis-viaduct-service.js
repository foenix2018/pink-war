// The remaining elevated approach is a continuous superstructure over the
// three surviving piers. The two lower stumps terminate below the missing spans.
const tops=[20.86,20.28,19.74],thickness=1.36;
const lerp=(a,b,t)=>a+(b-a)*t;
export function planApproachViaduct(piers,ground){
 const supports=piers.map(([x,z,h],i)=>{
  const linked=i<3,foot=ground(x,z),axis=linked?tops[i]:foot+h;
  return {x,z,foot,linked,axis,shaftTop:linked?axis-thickness*.5-.40:axis};
 });
 const spans=[0,1].map(i=>{
  const a=supports[i],b=supports[i+1],e0=i===0?-.086:0,e1=i===1?1.091:1;
  return {i,a,b,e0,e1,at:(t,u=0,v=0)=>[lerp(a.x,b.x,t)+u,lerp(a.axis,b.axis,t)+v,lerp(a.z,b.z,t)]};
 });
 return {supports,spans,thickness};
}
function deckGeometry(T,s,depth){
 const w=3.10,b=depth/2;
 const section=[[-w+.23,-b],[-w,-b+.23],[-w,b-.16],[-w+.18,b],[w-.18,b],[w,b-.16],[w,-b+.23],[w-.23,-b]];
 const cross=(t,last)=>section.map(([x,y],j)=>{
  const v=s.at(t,x,y);
  if(last){v[2]+=[.42,-.19,.13,-.41,.18,-.34,.07,.29][j];v[1]+=[.08,.14,-.07,-.12,.04,.11,-.06,.08][j];}
  return v;
 });
 const a=cross(s.e0,false),z=cross(s.e1,s.i===1),p=[],uv=[];
 function tri(x,y,z,axis){
  for(const v of [x,y,z]){
   p.push(...v);
   uv.push((axis===2?v[2]:v[0])*.37,(axis===1?v[2]:v[1])*.37);
  }
 }
 for(let j=0;j<a.length;j++){
  const k=(j+1)%a.length,flat=j===3||j===7,axis=flat?1:2;
  tri(a[j],z[k],z[j],axis);tri(a[j],a[k],z[k],axis);
 }
 if(s.i===0)for(let k=1;k<a.length-1;k++)tri(a[0],a[k+1],a[k],0);
 if(s.i===1)for(let k=1;k<z.length-1;k++)tri(z[0],z[k],z[k+1],0);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return g;
}
export function renderApproachViaduct(T,plan,{add,block,rod}){
 let plates=0;
 const {supports,spans,thickness}=plan;
 for(const p of supports.filter(p=>p.linked)){
  const {x,z,axis}=p,y=axis-thickness/2;
  block('concrete',[x,y-.28,z],[3.92,.49,3.8],0,.09);
  for(const u of [-1.12,1.12]){
   block('iron',[x+u,y-.103,z],[.82,.18,.72],0,.045);
   block('dark',[x+u,y-.028,z],[.65,.084,.56],0,.015);
   for(const zOff of [-.244,.244])rod('rust',[x+u-.296,y-.18,z+zOff],[x+u-.296,y+.014,z+zOff],.036);
  }
  for(const u of [-1.5,1.5])block('wall',[x+u,y-.55,z],[.28,.31,3.44],0,.036);
 }
 for(const s of spans){
  add(deckGeometry(T,s,thickness),'concrete');
  const yaw=Math.atan2(s.a.x-s.b.x,s.a.z-s.b.z);
  const a=s.e0,b=s.e1;
  for(const u of [-2.32,2.32]){
   for(const y of [-.591,-.286])rod('iron',s.at(a,u,y),s.at(b-.022,u,y),.109);
   for(let j=0;j<=5;j++){
    const t=.07+j*.16;
    block('dark',s.at(t,u,-.444),[.15,.388,.133],yaw,0);
    rod('rust',s.at(t,u,-.58),s.at(t+.10,u,-.28),.061);
   }
  }
  for(const u of [-.73,.73]){
   rod('rust',s.at(a+.011,u,.863),s.at(b-.06,u,.863),.048);
   rod('iron',s.at(a+.015,u,.912),s.at(b-.07,u,.912),.063);
  }
  for(let j=0;j<20;j++){
   const t=a+.03+(b-a-.07)*j/20;
   block(j%4===0?'rust':'dark',s.at(t,0,.739),[2.26,.105,.214],yaw,0);plates++;
   if(j%3===0)for(const u of [-.78,.78])block('iron',s.at(t,u,.818),[.181,.065,.187],yaw,0);
  }
  for(const u of [-2.75,2.75]){
   const limit=s.i===0?7:5;
   for(let j=0;j<limit;j++){
    const t=a+.09+j*.137;
    rod('iron',s.at(t,u,.61),s.at(t,u+.035,1.72),.053);
    if(j+1<limit)rod('iron',s.at(t,u+.035,1.68),s.at(t+.137,u+.035,1.68),.044);
    block('rust',s.at(t,u,.736),[.198,.109,.213],yaw,.022);
   }
  }
  if(s.i===1)for(let k=0;k<8;k++){
   const x=-2.56+k*.73,h=k%2?.28:-.24;
   rod(k%2?'iron':'rust',s.at(b-.041,x,h),s.at(b+.035+(k%3)*.016,x+.075*(k%2?1:-1),h-.27),.047,.031);
  }
 }
 return {bearings:supports.filter(s=>s.linked).length,spans:spans.length,stumps:supports.filter(s=>!s.linked).length,sleepers:plates};
}
