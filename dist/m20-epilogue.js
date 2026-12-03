// A voxelised fictional silhouette forms in the projection rig; no external assets.
export function createM20Epilogue(T,{low=false}={}){
 const root=new T.Group();root.name='Aube nouvelle / projection de mémoire';root.visible=false;
 const values=[],step=low?.066:.052;
 const ball=(x,y,z,a,b,c,rx,ry,rz)=>((x-a)/rx)**2+((y-b)/ry)**2+((z-c)/rz)**2;
 // Original fictional figure: stepped light points, but a modeled jaw, crown,
 // hands, boots and soft shoulder silhouette instead of a single spheroid per limb.
 const body=(x,y,z)=>{const a=Math.abs(x);
  return Math.min(
   ball(a,y,z,0,1.71,-.009,.231,.249,.209),
   ball(a,y,z,0,1.55,.048,.173,.129,.15),
   ball(a,y,z,0,1.676,.199,.047,.061,.041),
   ball(a,y,z,0,1.872,-.018,.216,.109,.195),
   ball(a,y,z,.218,1.692,-.009,.049,.090,.059),
   ball(a,y,z,0,1.388,.001,.108,.13,.106),
   ball(a,y,z,0,1.18,.002,.280,.251,.173),
   ball(a,y,z,0,.950,.008,.236,.240,.165),
   ball(a,y,z,.254,1.272,.001,.108,.120,.105),
   ball(a,y,z,.304+Math.max(0,1.20-y)*.20,1.138,.004,.094,.222,.095),
   ball(a,y,z,.381,.909,.014,.078,.147,.079),
   ball(a,y,z,.397,.774,.042,.062,.105,.061),
   ball(a,y,z,.134,.646,-.003,.113,.242,.112),
   ball(a,y,z,.145,.390,.016,.096,.208,.10),
   ball(a,y,z,.160,.187,-.009,.092,.146,.094),
   ball(a,y,z,.160,.081,.063,.112,.061,.155)
  );
 };
 for(let j=0;j<=Math.ceil(2/step);j++){
  const y=.032+j*step;
  for(let i=-Math.ceil(.57/step);i<=Math.ceil(.57/step);i++)for(let k=-Math.ceil(.25/step);k<=Math.ceil(.25/step);k++){
   const x=i*step,z=k*step,v=body(x,y,z);
   if(v<=1.038&&v>.52)values.push({x,y,z,i,j,k});
  }
 }
 const pos=new T.Object3D(),rose=new T.Color(0xff7cb5),ice=new T.Color(0x77d2ff),pearl=new T.Color(0xe4e9ff),tint=new T.Color();
 const dotGeom=new T.BoxGeometry(step*.63,step*.63,step*.63),dotMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cloud=new T.InstancedMesh(dotGeom,dotMat,values.length);
 for(const [i,p] of values.entries()){
  const seed=Math.abs(Math.sin(p.i*43.8+p.j*21.2+p.k*15.1)),scale=.58+seed*.55;
  pos.position.set(p.x,p.y,p.z);pos.scale.setScalar(scale);pos.rotation.set(0,.23*seed,0);pos.updateMatrix();
  cloud.setMatrixAt(i,pos.matrix);tint.copy(p.x<-.012?rose:ice).lerp(pearl,.16+.33*seed+(p.y>1.49?.09:0));cloud.setColorAt(i,tint);
 }
 cloud.instanceMatrix.needsUpdate=true;cloud.instanceColor.needsUpdate=true;cloud.computeBoundingSphere();cloud.count=0;cloud.name='Aube / silhouette volumétrique';root.add(cloud);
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
