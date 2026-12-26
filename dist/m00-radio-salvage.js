// Reuse the game's genuine, authored technical radio station from M02bis.
// This is an existing room placed at its local origin; no geometry substitution or remodelling.
import {createWalkCollision} from './m00-walk-collision.js';
export const RADIO_ROOM_BOUNDS=Object.freeze({minX:-5.85,maxX:5.85,minZ:-4.82,maxZ:4.82});
export function prepareRadioRoom(T,model){const scene=new T.Scene();scene.background=new T.Color(0x151b21);const camera=new T.PerspectiveCamera(65,1.8,.06,110);const shell=model.scene;scene.add(shell);shell.position.x-=34;shell.position.z-=85;shell.updateMatrixWorld(true);
 const hemi=new T.HemisphereLight(0xdce9ea,0x596068,1.15);scene.add(hemi);const key=new T.DirectionalLight(0xf4deba,1.1);key.position.set(1,5,4);scene.add(key);for(const [x,z] of [[-2.7,-2.8],[2.65,.85]]){const l=new T.PointLight(0xe4f0e2,14,9,2);l.position.set(x,2.8,z);scene.add(l);}
 const collision=createWalkCollision(T,scene,RADIO_ROOM_BOUNDS);const materials=new Set(),geometries=new Set();shell.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);o.castShadow=false;o.receiveShadow=true;}});
 return {scene,camera,collision,dispose(){for(const g of geometries)g.dispose();for(const m of materials)m?.dispose();scene.clear();}};}
export async function createRadioSalvageRoom(T){const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import('./vendor/s19-gltf-loader.js'),import('./vendor/addons/libs/meshopt_decoder.module.js')]);const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);const model=await loader.loadAsync(new URL('./assets/m02bis/poste-radio.glb',import.meta.url).href);return prepareRadioRoom(T,model);}
