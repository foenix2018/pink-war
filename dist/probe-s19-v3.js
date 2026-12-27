import {attachS19,tickOptic} from './enemy-optical-vfx.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
// Pink Wars — SONDE S-19 visual adapter (Blender V3).
// Only replaces the probe's appearance after a verified, locally hosted GLB loads.
// The existing 7-bone probe rig retains flight, targeting, hitboxes, damage, and death.
// Never blocks gameplay: a missing asset automatically falls back to original meshes.
export const S19_V3_ASSET = new URL('./assets/enemies/sonde-s19-v3-game.glb', import.meta.url).href;
export const S19_V3_COMPRESSED = new URL('./assets/enemies/sonde-s19-v3-game.pwgz', import.meta.url).href;
// Même modèle réduit dans Blender : 48 546 triangles au lieu de 230 790. En jeu, une sonde mesure moins d'un mètre ;
// la version complète reste celle de la galerie, vue de près.
export const S19_V3_LITE = new URL('./assets/enemies/sonde-s19-i2-lite.glb', import.meta.url).href;
export const S19_V3_ROTORS = Object.freeze(['LEFT_REAR','LEFT_FRONT','RIGHT_REAR','RIGHT_FRONT']);

let shared = null, full = false;
/** Galerie : modèle complet. À appeler avant de créer la sonde. */
export function preferFullS19() { full = true; }
function source() {
  if (!shared) {
    shared = import('./vendor/s19-gltf-loader.js').then(({GLTFLoader,cloneS19}) =>
      (async()=>{
        const loader=new GLTFLoader();
        let gltf;
        if(!full)try{gltf=await loader.loadAsync(S19_V3_LITE);return {scene:gltf.scene,cloneS19};}catch{/* modèle complet ci-dessous */}
        try{
          const bytes=await fetchPinkBinary(S19_V3_COMPRESSED,{expectedBytes:6931624,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70});
          const buffer=bytes.byteOffset===0&&bytes.byteLength===bytes.buffer.byteLength?bytes.buffer:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
          gltf=await loader.parseAsync(buffer,new URL('.',S19_V3_ASSET).href);
        }catch{
          gltf=await loader.loadAsync(S19_V3_ASSET);
        }
        return {scene:gltf.scene,cloneS19};
      })()
    );
  }
  return shared;
}

export function preloadProbeS19V3(){return source().then(()=>true,()=>false);}

export function probeS19V3State(time,flight={},simulationTime=time) {
  const destroyed=flight.rotorDestroyed||[];
  const damaged=(flight.limpUntil||0)>simulationTime;
  return {
    rotors:S19_V3_ROTORS.map((name,index)=>({
      name,index,broken:!!destroyed[index],
      angle:time*(destroyed[index]?0:damaged&&index===0?12:42)*
        ((index===0||index===3)?1:-1),
      scale:destroyed[index]?.015:1,
    })),
    eyePitch:Math.max(-.55,Math.min(.4,flight.aimPitch||0)),
    charge:Math.max(0,Math.min(1,flight.chargeProgress||0)),
    shot:simulationTime-(flight.lastShotAt??-99)<.13,
  };
}

// This single material batch contains the four static dark discs, over
// the independent blade assemblies. In M12 use only the real blade silhouette.
export const S19_DISC_BATCH='LEFT_FRONT / enclosed high speed dark rotor disc';
export function exposeS19Ducts(visual) {
 // GLTFLoader sanitizes node names; support the exporter name and its sanitized equivalent.
 const norm=name=>name.replace(/[^a-zA-Z0-9_]/g,'');
 const key=norm(S19_DISC_BATCH);
 let hidden=0;
 visual.traverse(o=>{if(o.isMesh&&norm(o.userData?.name??o.name)===key){o.visible=false;hidden++;}});
 return hidden;
}

const accentNames=['IRIS 05 / glowing ruby tracking annulus','IRIS 07 / ruby emission eye',
                   'IRIS 08 / photonic central pupil','Bottom sensor red emitter'];

/** Mount only for form='probe', keeping native rig as the gameplay authority. */
export function installProbeS19V3(root,pelvis,{load=source,showOpenDucts=false}={}) {
  if (typeof window==='undefined') return null;
  const originalMeshes=root.children.filter(child=>child.isSkinnedMesh);
  let attached=null,alive=true,rotors=[],accents=[],gimbal=null;

  function animate(time,flight={},simulationTime=time) {
    if(!attached)return;tickOptic(root,time,(flight.hp??1)<=0||flight.disabled===true);
    const state=probeS19V3State(time,flight,simulationTime);
    for(const rotor of state.rotors) {
      const bone=rotors[rotor.index];
      if(!bone)continue;
      bone.rotation.y=rotor.angle;
      bone.scale.setScalar(rotor.scale);
    }
    // The camera gimbal tracks the target independently of the hull's bank.
    if(gimbal)gimbal.rotation.x=state.eyePitch;
    for(const {mesh,material,strength} of accents) {
      if(!material)continue;
      material.emissiveIntensity=strength*(1+state.charge*.75+
        (state.shot?1.2:0)+Math.sin(time*5)*.035);
      mesh.visible=true;
    }
  }

  // An enemy may be destroyed while a network request is still in progress.
  const removed=()=>{alive=false;};
  root.addEventListener('removed',removed);
  const ready=load().then(({scene,cloneS19})=>{
    if(!alive)return false;
    const visual=cloneS19(scene);
    visual.name='SONDE S-19 / Blender V3 / optimized production asset';
    visual.position.set(0,-.55,0); // native pelvis pivot is y=.55.
    visual.traverse(o=>{
      if(!o.isMesh&&!o.isSkinnedMesh)return;
      o.castShadow=!o.material?.isMeshBasicMaterial;
      o.receiveShadow=false; // phone / Quest / tablet budget.
      o.frustumCulled=!o.isSkinnedMesh;  // pales et iris tournent sur leur axe : leur sphère englobante les suit.
    });
    rotors=S19_V3_ROTORS.map(name=>visual.getObjectByName('FAN_'+name)||null);
    if(rotors.some(x=>!x))throw new Error('S-19 V3 has missing fan bones');
    gimbal=visual.getObjectByName('IRIS_STABILIZER')||null;
    accents=accentNames.map(name=>{
      const mesh=visual.getObjectByName(name);
      if(!mesh?.isMesh)return null;
      // Each drone must have independent flashing and alert materials.
      mesh.material=mesh.material.clone();
      return {mesh,material:mesh.material,strength:mesh.material.emissiveIntensity||1};
    }).filter(Boolean);
    if(showOpenDucts)root.userData.s19HiddenDiscs=exposeS19Ducts(visual);
    pelvis.add(visual);
    attached=visual;attachS19(root,visual);
    originalMeshes.forEach(mesh=>{mesh.visible=false;});
    root.userData.probeRevision='S-19 / Blender V3 Fidelity';
    root.userData.s19V3DrawCalls=visual.children.length;
    return true;
  }).catch(error=>{
    console.warn('[Pink Wars S-19 V3] Fallback to original drone:',error?.message||error);
    if(attached){attached.removeFromParent();attached=null;}
    originalMeshes.forEach(mesh=>{mesh.visible=true;});
    return false;
  });
  const api={ready,animate,get visual(){return attached;}};
  root.userData.s19V3=api;
  return api;
}
