// L'ambulance d'Inès : seul véhicule roulant du chapitre 3, donc seul modèle que Blender ne cuit pas avec son décor.
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {m03ReadAsset,m03Wait} from './m03-startup-limits.js?v=1';
export async function loadM03Ambulance(){
 const url=new URL('./assets/m03-reconstruction/ambulance.glb',import.meta.url),lire=()=>m03ReadAsset(url,r=>r.arrayBuffer());
 let octets;try{octets=await lire();}catch{octets=await lire();}
 const modele=(await m03Wait(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(octets,url.href),22000,'Décodage trop long : ambulance')).scene;
 // Vitres et optiques : une matière « transmission » ferait redessiner toute la rue derrière elle, à chaque image.
 modele.traverse(o=>{for(const m of [o.material].flat())if(m?.transmission>0){
  m.opacity=Math.min(.82,.94-.52*m.transmission);m.transmission=0;m.thickness=0;m.transparent=true;m.depthWrite=false;m.roughness=Math.min(m.roughness,.16);m.needsUpdate=true;}});
 return modele;
}
