// Blender +Y becomes world -Z. The boss root owns yaw and elevation.
export async function loadNyx(){
 const [response,{GLTFLoader}]=await Promise.all([
  fetch(new URL('./assets/enemies/NYX-9.glb.gz',import.meta.url)),
  import('./vendor/s19-gltf-loader.js')
 ]);
 if(!response.ok)throw Error('NYX-9 '+response.status);
 let bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]===31&&bytes[1]===139){
  const {gunzipSync}=await import('./vendor/fflate.module.js');
  bytes=gunzipSync(bytes);
 }
 return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene;
}

export function rigNyx(model){
 const get=name=>{
  const part=model.getObjectByName(name);
  if(!part)throw Error('NYX-9 / '+name);
  return part;
 };
 const mask=get('Mask'),sides=[-1,1].map(k=>({
  k,arm:get('Arm'+k),elbow:get('Elbow'+k),hip:get('Hip'+k),knee:get('Knee'+k),
  valve:get('Valve'+k),crown:get('Crown'+k),train:get('Train'+k)
 }));
 const metal=new Set(),energy=new Set();
 model.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  if(m.name==='Alliage'){
   metal.add(m);m.roughness=.4;m.metalness=.5;
  }else if(m.name==='Iris'||m.name==='Filament')energy.add(m);
  if(m.transparent)m.depthWrite=false;
 });
 model.name='NYX-9 / SPECTRE';
 return (s,t,open)=>{
  const dash=s.action==='lunge',charge=s.action==='charge',warn=charge?s.warn||0:0;
  for(const m of metal){
   const cloak=s.phase<3;
   if(m.transparent!==cloak){m.transparent=cloak;m.needsUpdate=true;}
   m.opacity=cloak?(s.phase===1?.83:.64)+.09*Math.sin(t*3):1;
  }
  for(const m of energy)m.emissiveIntensity=2.8+.6*Math.sin(t*6)+warn*3;
  mask.rotation.y=.07*Math.sin(t*2);
  mask.rotation.x=open?-.26:charge?.14:.015*Math.cos(t*3);
  for(const {k,arm,elbow,hip,knee,valve,crown,train} of sides){
   valve.position.x=k*(open?.265:.03);
   valve.rotation.z=open?k*.32:0;
   arm.rotation.z=k*(dash?.06:open?.49:.08+warn*.49);
   arm.rotation.x=dash?1.12:charge?-.28:.07*k*Math.sin(3*t);
   elbow.rotation.x=dash?.36:k<0?2.1-.78*warn+.09*Math.sin(t*2):.19+.23*warn;
   hip.rotation.x=(k<0?.27:-.043)+k*.06*Math.cos(t*3)-(dash?.43:0);
   knee.rotation.x=(k<0?-.24:-.08)-.06*Math.sin(t*3+k)-(charge?.35:0);
   crown.rotation.y=.13*Math.sin(t*3+k);
   train.rotation.x=.12*Math.sin(t*4+k)-(dash?.64:0);
   train.rotation.y=k*.14*Math.cos(t*2);
  }
 };
}
