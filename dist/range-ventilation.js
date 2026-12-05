// Service ventilation on the outer aisles, away from the player sightlines.
const zRuns=[34,27,19,10,-6,-22,-38,-54,-61];
const vents=[{x:-10.7,z:24},{x:10.7,z:24},{x:-10.7,z:8},{x:10.7,z:8}];
const section=[[-.29,-.16],[-.18,-.26],[.18,-.26],[.29,-.16],[.29,.17],[.18,.24],[-.18,.24],[-.29,.17]];
export function rangeVentilationPlan(){
 return {x:[-10.7,10.7],y:4.34,zRuns:[...zRuns],diffusers:vents.map(v=>({...v,y:4.08})),minimumY:3.85};
}
export function attachRangeVentilation(T,root,mats,{low=false}={}){
 const plan=rangeVentilationPlan(),sections=new Map(),parts=[],owned=[],active=[];
 function tri(z,m,a,b,c){
  const k=Math.floor((z+65)/32)+':'+m;
  if(!sections.has(k))sections.set(k,{m,p:[]});sections.get(k).p.push(...a,...b,...c);
 }
 function quad(z,m,a,b,c,d){tri(z,m,a,b,c);tri(z,m,a,c,d);}
 function box(z,m,[x,y,q],[w,h,d]){
  const a=[x-w/2,y-h/2,q-d/2],b=[x+w/2,y-h/2,q-d/2],c=[x+w/2,y-h/2,q+d/2],e=[x-w/2,y-h/2,q+d/2];
  const up=p=>[p[0],p[1]+h,p[2]],f=up(a),g=up(b),i=up(c),j=up(e);
  quad(z,m,a,b,c,e);quad(z,m,j,i,g,f);quad(z,m,a,f,g,b);quad(z,m,c,i,j,e);
  quad(z,m,b,g,i,c);quad(z,m,e,j,f,a);
 }
 for(const x of plan.x){
  const profile=(z,scale=1,y=4.34)=>section.map(([u,v])=>[x+u*scale,y+v*scale,z]);
  for(let i=1;i<zRuns.length;i++){
   const z=zRuns[i-1],w=zRuns[i],a=profile(z),b=profile(w);
   for(let j=0;j<a.length;j++){const k=(j+1)%a.length;quad(z,j%4===0?'trim':'metal',a[k],a[j],b[j],b[k]);}
  }
  for(const z of [29,13,-3,-19,-35,-51]){
   const d=profile(z+.057,1.08),e=profile(z-.057,1.08);
   for(let j=0;j<d.length;j++){const k=(j+1)%d.length;quad(z,'trim',d[k],d[j],e[j],e[k]);}
   box(z,'trim',[x,4.76,z],[.08,.38,.085]);
  }
 }
 for(const {x,y,z} of plan.diffusers){
  const rings=[
   [y+.09,.48,.56,.14],[y+.008,.68,.69,.15],[y-.15,.72,.72,.17],[y-.19,.59,.63,.18],
  ].map(([h,w,d,c])=>[[-w/2+c,-d/2],[w/2-c,-d/2],[w/2,-d/2+c],[w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]].map(([u,v])=>[x+u,h,z+v]));
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8;quad(z,i===2?'metal':'trim',rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j]);
  }
  box(z,'dark',[x,y-.065,z],[.51,.045,.58]);
  // Fixed inward-tilted louvers, with a working fan behind the grille.
  for(let j=-2;j<=2;j++){
   const v=z+j*.098;
   quad(z,'trim',[x-.24,y-.175,v-.032],[x+.24,y-.175,v-.032],[x+.24,y-.146,v+.027],[x-.24,y-.146,v+.027]);
  }
  box(z,'cyan',[x-.30,y-.148,z+.176],[.019,.025,.073]);
 }
 let triangles=0;
 for(const {m,p} of sections.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap((v,i)=>i%3===0?[(p[i]+p[i+2])*.51,p[i+1]*.77]:[]),2));
  g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mats[m]);o.name='Stand / gaines pliées et bouches de ventilation';o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);parts.push(o);triangles+=p.length/9;
 }
 const fp=[],fu=[];
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,pt=(r,u)=>[r*Math.cos(a+u),0,r*Math.sin(a+u)];
  const p=[pt(.04,-.10),pt(.05,.45),pt(.191,.29),pt(.21,-.16)];
  for(const index of [0,1,2,0,2,3]){fp.push(...p[index]);fu.push(.5+p[index][0],.5+p[index][2]);}
 }
 const rotor=new T.BufferGeometry();rotor.setAttribute('position',new T.Float32BufferAttribute(fp,3));rotor.setAttribute('uv',new T.Float32BufferAttribute(fu,2));rotor.computeVertexNormals();
 const fanMat=new T.MeshStandardMaterial({color:0x819ca7,metalness:.31,roughness:.65,side:T.DoubleSide});
 owned.push(rotor,fanMat);
 const batch=new T.InstancedMesh(rotor,fanMat,plan.diffusers.length);batch.name='Stand / hélices de ventilation';batch.userData.noWorldShadow=true;root.add(batch);
 const pose=new T.Object3D();
 for(const v of plan.diffusers)active.push(v);
 function update(t){
  if(!Number.isFinite(t))return;
  active.forEach(({x,y,z},i)=>{
   pose.position.set(x,y-.109,z);pose.rotation.set(0,i*.7+t*(i%2?.46:-.42),0);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
  });
  batch.instanceMatrix.needsUpdate=true;
 }
 update(0);batch.computeBoundingSphere();
 // Only high quality: a handful of faint motes in the lateral discharge,
 // above head height. No haze, no global fog, no new light and no night bloom.
 let motes=null,drift=[];
 if(!low){
  const g=new T.IcosahedronGeometry(.012,0),m=new T.MeshBasicMaterial({color:0x8db0be,transparent:true,opacity:.135,depthWrite:false});
  owned.push(g,m);motes=new T.InstancedMesh(g,m,18);motes.name='Stand / poussières de ventilation latérale';motes.userData.noWorldShadow=true;motes.frustumCulled=false;root.add(motes);
  drift=Array.from({length:18},(_,i)=>({v:active[i%4],phase:((i*73)%103)/103,offset:((i*171)%113)/113-.5}));
 }
 function frame(t){
  update(t);
  if(!motes||!Number.isFinite(t))return;
  drift.forEach(({v,phase,offset},i)=>{
   const p=(phase+t*.085)%1;
   pose.position.set(v.x+offset*.39+p*.61,-p*.23+v.y-.22,v.z+offset*.57-p*1.04);
   pose.rotation.set(0,0,0);pose.scale.setScalar(Math.sin(Math.PI*p)*.95+.05);pose.updateMatrix();motes.setMatrixAt(i,pose.matrix);
  });motes.instanceMatrix.needsUpdate=true;pose.scale.setScalar(1);
 }
 frame(0);
 return {update:frame,stats:{runs:2,diffusers:vents.length,triangles,batches:parts.length+1+(motes?1:0),motes:drift.length,minimumY:3.63},
  dispose(){for(const o of parts){o.removeFromParent();o.geometry.dispose();}batch.removeFromParent();batch.dispose();if(motes){motes.removeFromParent();motes.dispose();}for(const o of owned)o.dispose();}};
}
