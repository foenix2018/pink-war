// The dam's separated service towers are built against the two outer
// buttresses, facing downstream. No floor or roof is part of the player route.
const ring=[[-1,-.52],[-.62,-1],[.55,-1],[1,-.51],[1,.47],[.57,1],[-.59,1],[-1,.46]];
const TOWERS=[
 {id:'répartiteur ouest',x:-22.0,z:-30.9,skin:'concrete',profile:[
  [6.8,2.7,5.78,.58,.42],[15.4,2.4,3.8,.58,.42],[22.8,2.12,3.4,.58,.42],
  [28.8,1.85,2.1,.58,.42],[35.3,1.85,2.1,.58,.42],
  [36.0,2.65,2.56,.58,.42],[38.78,2.65,2.56,.58,.42],
  [39.34,2.82,2.63,.58,.42],[40.72,2.32,2.11,.58,.42]]},
 {id:'commande des vannes est',x:94,z:-29.62,skin:'yardConcrete',profile:[
  // The spare tower shell joins the dam at its rear toe, without moving the visible shaft.
  [8.4,2.90,6.62,0,0],[15.2,2.73,5.30,0,0],[22.8,2.38,4.28,0,0],
  [31.3,2.12,3.04,0,0],[35.4,2.12,3.04,0,0],
  [36.18,3.40,3.18,0,0],[39.22,3.40,3.18,0,0],
  [39.82,3.61,3.39,0,0],[40.63,2.78,2.56,0,0]]}
];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const shift=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
export function planM11ControlTowers(){
 return TOWERS.map(p=>{
  const sections=p.profile.map(([y,w,d,dx,dz])=>ring.map(([u,v])=>[p.x+dx+u*w,y,p.z+dz+v*d]));
  return {...p,sections};
 });
}
export function attachM11ControlTowers(k,{low=false,only=null}={}){
 const plans=planM11ControlTowers().filter((p,i)=>only===null||i===only),counts={towers:plans.length,glazedBays:0,braces:0};
 for(const p of plans){
  k.sector('Crête / '+p.id);
  const stack=p.sections;
  for(let n=1;n<stack.length;n++)for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length, a=stack[n-1][i],b=stack[n-1][j],c=stack[n][j],d=stack[n][i];
   if(n!==6){
    k.quad(a,d,c,b,n<=4?(i%4===0?'wetRock':p.skin):n===8?'edge':'steel');
    continue;
   }
   // The cabin frame surrounds an actual recessed pane. No opaque face
   // remains behind the glazing and the window bottom is a projecting sill.
   const at=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
   const length=Math.hypot(b[0]-a[0],b[2]-a[2]),nx=(b[2]-a[2])/length,nz=-(b[0]-a[0])/length;
   const uv=(u,v,offset=0)=>shift(at(u,v),nx*offset,0,nz*offset);
   const cols=i%2===1&&length>3.5?3:1;
   for(let bay=0;bay<cols;bay++){
    const u0=bay/cols,u1=(bay+1)/cols,l=u0+.060/cols,r=u1-.060/cols;
    const q0=uv(l,.19),q1=uv(r,.19),q2=uv(r,.83),q3=uv(l,.83);
    const v0=uv(l,.19,-.20),v1=uv(r,.19,-.20),v2=uv(r,.83,-.20),v3=uv(l,.83,-.20);
    k.quad(uv(u0,0),uv(u0,.19),uv(u1,.19),uv(u1,0),'dark');
    k.quad(uv(u0,.83),uv(u0,1),uv(u1,1),uv(u1,.83),'steel');
    k.quad(uv(u0,.19),uv(u0,.83),q3,q0,'edge');k.quad(q1,q2,uv(u1,.83),uv(u1,.19),'edge');
    k.quad(q0,v0,v3,q3,'steel');k.quad(q1,q2,v2,v1,'steel');
    k.quad(q0,q1,v1,v0,'edge');k.quad(q3,v3,v2,q2,'dark');
    k.quad(v0,v3,v2,v1,(i+bay)%5===0?'warmglass':'civicWarm');
    counts.glazedBays++;
   }
  }
  // Polygonal roof cap, tapering camera mast and collars. The roof furniture
  // is kept inside the cabin's silhouette except for the narrow antenna.
  const crown=stack.at(-1), y=crown[0][1],cx=p.x+p.profile.at(-1)[3],cz=p.z+p.profile.at(-1)[4];
  for(let i=0;i<ring.length;i++)k.quad([cx,y,cz],crown[(i+1)%8],mix(crown[i],crown[(i+1)%8],.5),crown[i],'steel');
  const end=p.x<0?3.5:5.7;
  k.cylinder([cx,y+.19,cz],.67,.38,'edge');
  k.rod([cx,y+.41,cz],[cx,y+end,cz],.12,'edge');
  for(const s of [-1,1]){
   k.rod([cx+s*.76,y+.10,cz+.44],[cx+.19,y+1.65,cz-.08],.052,'steel');
   k.rod([cx+s*.56,y+end-1.10,cz-.13],[cx+s*.83,y+end-.92,cz-.27],.037,'edge');
  }
  k.cylinder([cx,y+end,cz],.11,.26,'pink');
  if(p.x>0){
   // Compact open radar basket instead of a flat plate: back, lip, feed and mount.
   const center=[cx+1.08,y+.99,cz+.45], rim=[];
   for(let i=0;i<(low?8:12);i++){
    const a=2*Math.PI*i/(low?8:12);
    rim.push([center[0]+.76*Math.cos(a),center[1]+.65*Math.sin(a),center[2]-.42*Math.sin(a)]);
   }
   for(let i=0;i<rim.length;i++){const a=rim[i],b=rim[(i+1)%rim.length],c=[center[0],center[1]-.12,center[2]-.35];
    k.quad(c,a,mix(a,b,.5),b,'edge');k.rod(a,b,.046,'steel');
   }
   k.rod([center[0],y+.13,center[2]],[center[0],center[1]-.2,center[2]],.12,'steel');
   k.rod([center[0],center[1]-.12,center[2]-.35],[center[0]-.12,center[1]+.20,center[2]+.83],.045,'edge');
  }
  // Buttressed exterior route for conduits. Lower ends enter the masonry.
  for(const i of [4,6]){
   const j=(i+1)%8;
   for(let n=1;n<=4;n++){
    const a=shift(mix(stack[n-1][i],stack[n-1][j],.48),0,0,.066);
    const b=shift(mix(stack[n][i],stack[n][j],.39),0,0,.066);
    k.rod(a,b,.12,'edge');if(n>1){k.rod(shift(a,.18,0,.025),shift(b,.18,0,.025),.058,'dark');counts.braces++;}
   }
  }
 }
 return counts;
}
