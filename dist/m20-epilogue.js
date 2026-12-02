// A voxelised fictional silhouette forms in the projection rig; no external assets.
export function createM20Epilogue(T,{low=false}={}){
 const root=new T.Group();root.name='Aube nouvelle / projection de mémoire';root.visible=false;
 const values=[],step=low?.086:.070;
 const ball=(x,y,z,a,b,c,rx,ry,rz)=>((x-a)/rx)**2+((y-b)/ry)**2+((z-c)/rz)**2;
 const body=(x,y,z)=>Math.min(
  ball(x,y,z,0,1.67,0,.25,.29,.23),
  ball(x,y,z,0,1.12,0,.30,.41,.20),
  ball(x,y,z,0,1.40,0,.13,.16,.13),
  ball(x,y,z,Math.sign(x)*(.32+Math.max(0,1.22-y)*.37),.99,.015,.112,.34,.112),
  ball(x,y,z,Math.sign(x)*.148,.39,.004,.119,.41,.124)
 );
 for(let j=0;j<=Math.ceil(2/step);j++){
  const y=.03+j*step;
  for(let i=-Math.ceil(.57/step);i<=Math.ceil(.57/step);i++)for(let k=-3;k<=3;k++){
   const x=i*step,z=k*step,v=body(x,y,z);
   if(v<=1.055&&v>.47)values.push({x,y,z,i,j,k});
  }
 }
 const pos=new T.Object3D(),rose=new T.Color(0xff7cb5),ice=new T.Color(0x77d2ff),pearl=new T.Color(0xe4e9ff),tint=new T.Color();
 const dotGeom=new T.BoxGeometry(.055,.055,.055),dotMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cloud=new T.InstancedMesh(dotGeom,dotMat,values.length);
 for(const [i,p] of values.entries()){
  const seed=Math.abs(Math.sin(p.i*43.8+p.j*21.2+p.k*15.1)),scale=.58+seed*.55;
  pos.position.set(p.x,p.y,p.z);pos.scale.setScalar(scale);pos.rotation.set(0,.23*seed,0);pos.updateMatrix();
  cloud.setMatrixAt(i,pos.matrix);tint.copy(p.x<0?rose:ice).lerp(pearl,.29+.44*seed);cloud.setColorAt(i,tint);
 }
 cloud.instanceMatrix.needsUpdate=true;cloud.instanceColor.needsUpdate=true;cloud.computeBoundingSphere();cloud.count=0;root.add(cloud);
 const pulseMat=new T.MeshBasicMaterial({color:0x8edbff,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const sweep=new T.Mesh(new T.PlaneGeometry(1.53,.81),pulseMat);sweep.rotation.x=-Math.PI/2;sweep.position.y=.02;root.add(sweep);
 const edgeMat=new T.MeshBasicMaterial({color:0xb6edff,transparent:true,opacity:.88,toneMapped:false,depthWrite:false});
 for(const q of [-1,1]){
  const edge=new T.Mesh(new T.BoxGeometry(1.52,.012,.015),edgeMat);
  edge.position.set(0,q*.398,.004);sweep.add(edge);
 }
 const leds=[rose,ice].map((color,i)=>{
  const led=new T.Mesh(new T.BoxGeometry(.095,.095,.095),new T.MeshBasicMaterial({color,toneMapped:false}));
  led.position.set(i?.94:-.94,.13,.17);led.visible=false;root.add(led);return led;
 });
 let time=0;
 const update=dt=>{
  if(!root.visible)return;
  time=Math.min(12,time+Math.max(0,dt));
  const reveal=Math.min(2.12,Math.max(-.01,(time-.67)*.37));
  let n=0;while(n<values.length&&values[n].y<=reveal)n++;cloud.count=n;
  sweep.position.y=Math.max(.03,reveal);sweep.visible=time<6.65;
  leds[0].visible=time>6.7;leds[1].visible=time>7.45;
 };
 return {
  root,update,play(){time=0;root.visible=true;cloud.count=0;leds.forEach(p=>p.visible=false);sweep.visible=true;},
  stop(){root.visible=false;},
  stats:()=>({active:root.visible,points:cloud.count,total:values.length,signals:leds.filter(p=>p.visible).length,time}),
 };
}
