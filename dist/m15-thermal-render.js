import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
export async function makeThermalVisual(T,root){
 let gltf,holder;try{gltf=await new GLTFLoader().loadAsync(new URL('./assets/pweis/n15-thermal.glb',import.meta.url).href);
 const ice=gltf.scene.getObjectByName('GateFrost'),control=gltf.scene.getObjectByName('ThermalControl');if(!ice||!control)throw Error('Éléments thermiques manquants');
 holder=new T.Group();holder.name='N15 · équipements de maintenance thermique';root.add(holder);
 const mount=(name,obj,x,y,z,yaw=0)=>{const a=new T.Group();a.name=name;a.position.set(x,y,z);a.rotation.y=yaw;a.add(obj);holder.add(a);return a;};
 const frost=mount('Croûte sur seuil du sas',ice,-110,8.018,90.23);
 const points=[mount('Sélecteur du sas',control,-114.10,8.99,90.52),mount('Sélecteur du poste B2',control.clone(true),-122.95,14.84,-34.145,Math.PI/2)];
 const parts=points.map(a=>{let l=a.getObjectByName('ThermalLever'),mesh=a.getObjectByName('ThermalStatus');if(!l||!mesh||!mesh.isMesh)throw Error('Sélecteur incomplet');mesh.material=mesh.material.clone();return {a,l,mesh,rotation:l.rotation.x};});
 let state={enabled:false,gate:0,lab:0},visible=0,last='';holder.visible=false;const cold=new T.Color(0x55caff),warm=new T.Color(0xff9d46),ready=new T.Color(0x5dffc1);
 function update(t,p){if(!p)return;holder.visible=state.enabled;let nearbyGate=Math.hypot(p.x+110,p.z-90)<30,nearbyLab=Math.hypot(p.x+122,p.z+34)<22;frost.visible=nearbyGate&&state.gate<.999;frost.scale.set(1,Math.max(.06,1-state.gate),Math.max(.08,1-state.gate));parts[0].a.visible=nearbyGate;parts[1].a.visible=nearbyLab;visible=Number(frost.visible)+Number(nearbyGate)+Number(nearbyLab);
  const key=[state.gate,state.lab,state.active].join('|');if(last===key)return;last=key;parts.forEach((v,i)=>{const progress=i?state.lab:state.gate,col=progress>=1?ready:progress>0?warm:cold;v.l.rotation.x=v.rotation-.52*progress;v.mesh.material.color.copy(col);v.mesh.material.emissive?.copy(col);v.mesh.material.emissiveIntensity=progress>=1?1.8:1.15;});}
 return {set:s=>{state=s;},update,stats:()=>({loaded:true,state,visible}),dispose(){holder.removeFromParent();const geoms=new Set(),mats=new Set();holder.traverse(o=>{if(o.isMesh){geoms.add(o.geometry);mats.add(o.material);}});for(const g of geoms)g.dispose();for(const m of mats)m.dispose();}};
 }catch(error){holder?.removeFromParent();console.warn('N15 équipements thermiques indisponibles, parcours d’origine',error.message);return null;}
}
