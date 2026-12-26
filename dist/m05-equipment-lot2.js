// N05 lot 2, original Blender geometry and true CC0 Poly Haven medical props.
// This module replaces visual meshes only after validation; gameplay devices,
// colliders, area transitions, HUD and functional controls are not rewritten.
export async function installM05EquipmentLot2(T,root,{low=false,devices}={}){
 const report={ready:false,variant:low?'compact':'normal',hidden:0,valves:0,triangles:0,batches:0};let asset=null;
 try{
  const original=[];const wanted=[['cabinet',24.6,-63],['cabinet',21,-64.6],['cot',7,-40.4],['cot',11,-40.4],['desk',11,-32]];
  for(const [name,x,z] of wanted){const found=root.children.filter(o=>o.name?.startsWith('PW / '+name)&&Math.abs(o.position.x-x)<.002&&Math.abs(o.position.z-z)<.002);if(found.length!==1)throw Error('Missing exact prop '+name+' '+x+','+z);original.push(found[0]);}
  for(const o of root.children)if(o.name?.startsWith('Objets / local / ')||o.name?.startsWith('Objets / secours / ')||o.name==='PW / secours / mobilier de service')original.push(o);
  if(!original.some(o=>o.name==='PW / secours / mobilier de service')||!original.some(o=>o.name?.startsWith('Objets / local / '))||!original.some(o=>o.name?.startsWith('Objets / secours / ')))throw Error('Missing wall/table fittings');
  const current=['vanne-1','vanne-2','vanne-3'].map(id=>devices?.get(id));
  if(current.some(v=>!v?.moving||!v.g||v.moving.parent!==v.g))throw Error('Valve pivot unavailable');
  const valveParts=current.map(v=>{const originals=v.g.children.filter(o=>o!==v.moving&&o!==v.lamp&&(o.geometry?.type==='CylinderGeometry'||o.geometry?.type==='BoxGeometry'));const label=v.g.children.find(o=>o.geometry?.type==='PlaneGeometry'&&Math.abs(o.position.y-2.1)<.001);if(originals.length!==2||!label)throw Error('Valve visuals unmatched');return {v,originals,label,spokes:[...v.moving.children]};});
  const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');
  const path=low?'n05-equipment-lot2-compact.glb':'n05-equipment-lot2.glb';asset=(await new GLTFLoader().loadAsync(new URL('./assets/m05/obj/'+path,import.meta.url).href)).scene;
  if(!root.parent)throw Error('World removed during download');
  const keys=['VALVE_BODY','VALVE_WHEEL','CABINET_A','CABINET_B','LOCAL_RELAY','COT_A','COT_B','AID_TABLE','AID_WALL'];const source=Object.fromEntries(keys.map(n=>[n,asset.getObjectByName(n)]));if(Object.values(source).some(o=>!o))throw Error('Incomplete Blender mesh roots');
  asset.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.userData.noWorldShadow=true;report.batches++;report.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  const templBody=source.VALVE_BODY,templWheel=source.VALVE_WHEEL;templBody.removeFromParent();templWheel.removeFromParent();
  const clones=valveParts.map(()=>({body:templBody.clone(true),wheel:templWheel.clone(true)}));
  root.add(asset);asset.name='N05 / instruments et mobilier de secours';
  original.forEach(o=>o.visible=false);
  for(let i=0;i<valveParts.length;i++){
   const {v,originals,label,spokes}=valveParts[i],{body,wheel}=clones[i];
   body.position.set(0,0,0);wheel.position.set(0,0,0);v.g.add(body);v.moving.add(wheel);
   originals.forEach(o=>o.visible=false);spokes.forEach(o=>o.visible=false);
   // Empty draw range retains the existing animation pivot and children.
   v.moving.userData.oldWheelGeometry=v.moving.geometry;v.moving.geometry=new T.BufferGeometry();v.moving.geometry.setAttribute('position',new T.Float32BufferAttribute([],3));v.moving.geometry.setDrawRange(0,0);
   label.position.z=.585;
   report.valves++;report.hidden+=originals.length+spokes.length+1;
  }
  report.hidden+=original.length;report.ready=true;return report;
 }catch(err){if(asset&&!asset.parent){const g=new Set(),m=new Set(),t=new Set();asset.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}console.warn('[N05 kit 2]',err?.message||err);return {...report,error:String(err?.message||err)};}
}
