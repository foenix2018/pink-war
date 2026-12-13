import {rampCollision} from './world-collision.js';
export function memoryRoofPlan(r){
 const base=r.height+r.h,rx=r.w/2;
 const profile=[[-1,0],[-.91,1.44],[-.62,3.54],[-.27,4.52],[.09,4.86],[.48,4.42],[.78,2.83],[1,0]].map(([x,y])=>[r.x+rx*x,base+y]);
 const steps=Array.from({length:7},(_,i)=>r.z-r.d/2+i*r.d/6);
 return {profile,steps,base};
}
export function memoryGableLintels(r){
 const y=r.height+4.40,h=r.h-4.40;
 return [-1,1].flatMap(s=>[
  {kind:'linteau des mémoires',x:r.x,z:r.z+s*r.d/2,y,hx:5.02,hz:.30,height:h,surface:'concrete'},
  {kind:'linteau des mémoires',x:r.x+s*r.w/2,z:r.z,y,hx:.30,hz:5.02,height:h,surface:'concrete'},
 ]);
}
export function memoryRoofCollisions(r){
 const {profile,steps}=memoryRoofPlan(r),z=(steps[0]+steps.at(-1))/2,w=(steps.at(-1)-steps[0])/2;
 return profile.slice(1).map(([x,y],i)=>({...rampCollision([...profile[i],z],[x,y,z],w,.185),
  kind:'toiture des mémoires',surface:i===3||i===4?'glass':'metal'})).concat(memoryGableLintels(r));
}
export function attachMemoryRoof(T,r,{mats,beam,mesh,compact,northGlazed=false}){
 const {profile,steps,base}=memoryRoofPlan(r),glass=new T.MeshStandardMaterial({color:0x9ec4d3,transparent:true,opacity:.23,depthWrite:false,roughness:.27,side:T.DoubleSide,forceSinglePass:true});
 const positions=new Map();let panels=0;
 const Q=(m,points,tri=false)=>{
  if(!positions.has(m))positions.set(m,[]);
  for(const i of tri?[0,1,2]:[0,1,2,0,2,3])positions.get(m).push(...points[i]);
 };
 const A=(p,z,dh=0)=>[p[0],p[1]+dh,z];
 for(let i=0;i<profile.length-1;i++){
  const p=profile[i],q=profile[i+1];
  for(let n=0;n<steps.length-1;n++){
   const a=steps[n],b=steps[n+1],translucent=i===3||i===4;
   if(translucent){Q(glass,[A(p,a),A(p,b),A(q,b),A(q,a)]);panels++;}
   else{
    Q(mats.steel,[A(p,a),A(p,b),A(q,b),A(q,a)]);
    Q(mats.concrete,[A(q,a,-.18),A(q,b,-.18),A(p,b,-.18),A(p,a,-.18)]);
   }
  }
  for(const z of steps)beam(A(p,z,-.11),A(q,z,-.11),.19,'steel');
  const q1=[A(p,steps[0]),A(q,steps[0]),[q[0],base,steps[0]],[p[0],base,steps[0]]];
  if(p[1]===base)q1.pop();else if(q[1]===base)q1.splice(2,1);
  // Raised masonry end caps; the ground-level doorway is deliberately out of scope.
  if(!northGlazed)Q(mats.concrete,q1,q1.length===3);
  const last=steps.at(-1);
  Q(mats.concrete,q1.map(([x,y])=>[x,y,last]).reverse(),q1.length===3);
 }
 for(const [i,p] of profile.entries()){
  beam(A(p,steps[0],-.082),A(p,steps.at(-1),-.082),i%2?.115:.22,'dark');
  if(i<profile.length-1&&!compact){
   const q=profile[i+1];
   if(i%2===0)for(const z of steps.slice(1,-1))beam(A(p,z,-.23),A(q,z+.78,-.22),.085,'steel');
  }
 }
 for(const [mat,pos] of positions){
  const g=new T.BufferGeometry(),uv=[];
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  for(let i=0;i<pos.length;i+=3)uv.push((pos[i]+pos[i+2])/2.3,pos[i+1]/2.2);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const o=mesh(g,mat,0,0,0);o.receiveShadow=true;o.name='M16 / voûte des mémoires';
 }
 return {panels,batches:positions.size};
}
