// Blender +Y becomes world -Z. The boss root owns yaw and elevation.
export async function loadPrime(){
 const [response,{GLTFLoader}]=await Promise.all([
  fetch(new URL('./assets/enemies/Convergence-Prime.glb.gz',import.meta.url)),
  import('./vendor/s19-gltf-loader.js')
 ]);
 if(!response.ok)throw Error('Convergence-Prime '+response.status);
 let bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]===31&&bytes[1]===139){
  const {gunzipSync}=await import('./vendor/fflate.module.js');
  bytes=gunzipSync(bytes);
 }
 return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene;
}

// Only the avatar turns. Shield, destructible rings and ray origin share the
// fixed encounter coordinates, including when a checkpoint is restored.
export function rigPrime(actor){
 const get=name=>{
  const part=actor.getObjectByName(name);
  if(!part)throw Error('Convergence Prime / '+name);
  return part;
 };
 const visor=get('Visor'),halo=get('Corona'),core=get('Reactor'),flag=get('Standard');
 const arms=[-1,1].map(k=>({k,arm:get('Arm'+k),hand:get('Palm'+k),fore:get('Gauntlet'+k)}));
 const light=new Set();
 actor.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  if(m.name==='Alliage'){m.metalness=.46;m.roughness=.39;}
  if(m.name==='Iris'||m.name==='Filament')light.add(m);
 });
 let yaw=Math.PI,prev;
 actor.name='CONVERGENCE PRIME / Colosse';
 return (s,t,target,center)=>{
  const a=s.attack,dt=prev==null?1:Math.max(0,Math.min(.1,t-prev));prev=t;
  const charge=a?Math.max(0,Math.min(1,(t-a.start)/Math.max(.01,a.fireAt-a.start))):0;
  const lift=charge*(a?.type==='pulse'?.38:.19);
  const aim=a||target;
  if(aim){
   const delta=Math.atan2(center.x-aim.x,center.z-aim.z)-yaw;
   yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*5));
  }
  actor.rotation.y=yaw;
  halo.rotation.y=t*.27;
  visor.rotation.x=.085+.042*Math.sin(t*1.8)+charge*.135;
  flag.rotation.x=.035*Math.cos(t*2.7);
  core.rotation.z=t*.42;
  core.scale.setScalar(1+.024*Math.sin(t*7)+charge*.047);
  for(const m of light)m.emissiveIntensity=(s.phase===3?4:1.55)+charge*3+.32*Math.sin(t*6);
  for(const {k,arm,fore,hand} of arms){
   arm.rotation.z=k*(.043*Math.sin(t*1.56+k)+lift*.32);
   fore.rotation.x=-lift-.054*Math.cos(t*1.56+k);
   hand.rotation.z=k*(.09*Math.sin(t*2.6+k)+charge*.27);
  }
 };
}
