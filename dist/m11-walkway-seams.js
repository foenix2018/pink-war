const TAU=Math.PI*2;
const relative=(p,q)=>[p[0]-q[0],p[2]-q[2]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const onSameDeck=(floors,x,y,z)=>floors.some(f=>y<=f.height+.035&&x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2);

// The traversal has always supplied capped ramp endpoints. Fill only the
// exposed cap wedges not covered by either of the original straight spans.
export function exposedRampCaps(route,floors,{radius=2.895,slices=48}={}){
 const caps=[];
 for(let i=1;i<route.length-1;i++){
  const p=route[i],a=relative(p,route[i-1]),b=relative(route[i+1],p);
  const aTheta=Math.atan2(a[1],a[0]),bTheta=Math.atan2(b[1],b[0]);
  let turn=(bTheta-aTheta+3*Math.PI)%TAU-Math.PI;
  if(Math.abs(turn)<.025)continue;
  const from=aTheta-Math.sign(turn)*Math.PI/2,to=from+turn;
  const steps=Math.max(2,Math.ceil(Math.abs(turn)*slices/TAU));
  const xy=t=>[p[0]+radius*Math.cos(t),p[1],p[2]+radius*Math.sin(t)];
  const faces=[];
  for(let n=0;n<steps;n++){
   const l=xy(from+(to-from)*n/steps),r=xy(from+(to-from)*(n+1)/steps);
   const v=[(l[0]+r[0])/2-p[0],(l[2]+r[2])/2-p[2]];
   if(dot(v,a)<-1e-7||dot(v,b)>1e-7)continue;
   if(onSameDeck(floors,p[0]+v[0]*.78,p[1],p[2]+v[1]*.78))continue;
   faces.push(turn>0?[p,r,l]:[p,l,r]);
  }
  if(faces.length)caps.push({index:i,faces});
 }
 return caps;
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const height=(p,y)=>[p[0],y,p[2]];
// Close the variable-height joint between a flat tread and the sloped
// side lane. Split at the actual crossing rather than emitting a bow-tie.
export function treadSideClosure(a,b,y){
 const da=y-a[1],db=y-b[1];
 if(Math.abs(da)+Math.abs(db)<.001)return [];
 const ta=height(a,y),tb=height(b,y);
 if(da*db>=0)return [[a,b,tb,ta]];
 const c=lerp(a,b,da/(da-db));
 return [[a,c,ta,lerp(a,ta,.5)],[c,b,lerp(b,tb,.5),tb]];
}

export function m11TreadLane(points,maxRiser=.138,authoredCount=0){
 const [a,b,c,d]=points,dy=c[1]-b[1];
 if(Math.abs(dy)<.03)return [];
 const count=authoredCount||Math.ceil(Math.abs(dy)/maxRiser),steps=[];
 let before=b[1];
 for(let i=0;i<count;i++){
  const from=i/count,to=(i+1)/count;
  const l=lerp(a,d,from),r=lerp(b,c,from),le=lerp(a,d,to),re=lerp(b,c,to);
  const y=lerp(b,c,(from+to)/2)[1]+.016;
  steps.push({tread:[l,r,re,le].map(p=>height(p,y)),riser:[height(l,before),height(r,before),height(r,y),height(l,y)],
   close:i===count-1?[height(le,y),height(re,y),re,le]:null,cheeks:[treadSideClosure(l,le,y),treadSideClosure(r,re,y)]});
  before=y;
 }
 return steps;
}
