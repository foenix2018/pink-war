// Tête nue du héros (casque retiré sur les tenues 1 à 6, épilogue du chapitre 20) : la même que celle de la tenue civile,
// refaite d'après la planche de l'utilisateur (tools/blender/heros_planche). Origine : l'os « Head » ; le visage regarde +Z.
const TETES=Object.freeze({
 // La tenue de combat est plus grande que le corps civil : la tête est mise à son échelle, les yeux à la hauteur de l'ancienne.
 ghju:Object.freeze({url:new URL('./assets/heroes/ghju-tete-v6.glb',import.meta.url).href,echelle:1.28,y:.019,z:-.012}),
 lylu:Object.freeze({url:new URL('./assets/heroes/lylu-tete-v12.glb',import.meta.url).href,echelle:1.22,y:.046,z:-.012})
});
const fichiers=new Map();
export const aTete=id=>!!TETES[id];
function octets(id){
 if(!fichiers.has(id))fichiers.set(id,fetch(TETES[id].url).then(r=>{if(!r.ok)throw Error('Tête indisponible ('+r.status+')');return r.arrayBuffer();}).catch(error=>{fichiers.delete(id);throw error;}));
 return fichiers.get(id);
}
export const chaufferTete=id=>octets(id);
export async function chargerTete(id){
 const t=TETES[id],[{GLTFLoader},data]=await Promise.all([import('./vendor/s19-gltf-loader.js?v=20261124b'),octets(id)]);
 const root=(await new GLTFLoader().parseAsync(data.slice(0),t.url)).scene;
 root.name=id.toUpperCase()+' / tête nue';root.scale.setScalar(t.echelle);root.position.set(0,t.y,t.z);
 return root;
}
