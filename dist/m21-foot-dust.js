export function createFootDust(T,{low=false}={}){
 const max=low?30:54,xyz=new Float32Array(max*3),rgba=new Float32Array(max*4);
 const group=new T.BufferGeometry();
 group.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 group.setAttribute('color',new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage));
 const d=24,a=new Uint8Array(d*d*4);
 for(let y=0;y<d;y++)for(let x=0;x<d;x++){
  const t=(y*d+x)*4,r=Math.hypot((x+.5)/d*2-1,(y+.5)/d*2-1);
  a[t]=a[t+1]=a[t+2]=255;a[t+3]=255*Math.max(0,1-r)**1.85*(.72+.28*Math.sin(x*3+y*5)**2);
 }
 const map=new T.DataTexture(a,d,d);map.needsUpdate=true;
 const material=new T.PointsMaterial({map,size:.49,opacity:.66,transparent:true,vertexColors:true,depthWrite:false,alphaTest:.008,toneMapped:true});
 const mesh=new T.Points(group,material);mesh.frustumCulled=false;mesh.visible=false;mesh.name='Les Sables muets · poussière des pas';mesh.renderOrder=2;
 const particles=Array.from({length:max},()=>({age:0,life:0}));let serial=0,emitted=0,active=0;
 function step(p,yaw,foot,kind,sprint=false){
  if(!foot||!p.grounded||!['sand','dirt'].includes(kind))return;
  const s=Math.sin(yaw),c=Math.cos(yaw),side=foot%2===0?-.134:.134;
  const n=sprint?(low?4:6):(low?2:4);
  for(let j=0;j<n;j++){
   const k=++serial,q=particles[(k-1)%max],phi=k*2.39996323;
   const a=.06+.08*(j/n);
   q.x=p.x+side*c+.135*s+Math.cos(phi)*a;q.z=p.z-side*s+.135*c+Math.sin(phi)*a;q.y=p.elevation+.034+(j%3)*.035;
   q.vx=Math.cos(phi)*.34+.16*s+.045;q.vz=Math.sin(phi)*.28+.18*c;q.vy=.17+.13*Math.sin(k*1.73)**2;q.age=0;q.life=.43+.20*Math.sin(k*3.13)**2;
   q.sand=kind==='sand';q.strength=p.crouched?.14:sprint?.42:.29;emitted++;
  }
 }
 function update(dt){
  active=0;
  if(!mesh.visible&&!particles.some(p=>p.life>0))return;
  for(const p of particles){if(!p.life)continue;p.age+=dt;
   if(p.age>=p.life){p.life=0;continue;}
   const i=active++,t=p.age/p.life;
   xyz.set([p.x+p.vx*p.age,p.y+p.vy*p.age-.13*p.age*p.age,p.z+p.vz*p.age],i*3);
   rgba.set(p.sand?[.73,.54,.39,p.strength*(1-t)**1.5]:[.48,.37,.31,p.strength*.79*(1-t)**1.5],i*4);
  }
  group.setDrawRange(0,active);mesh.visible=active>0;
  if(active){group.attributes.position.needsUpdate=true;group.attributes.color.needsUpdate=true;}
 }
 return {mesh,step,update,reset(){for(const p of particles)p.life=0;active=0;mesh.visible=false;group.setDrawRange(0,0);},stats:()=>({pool:max,active,emitted})};
}
