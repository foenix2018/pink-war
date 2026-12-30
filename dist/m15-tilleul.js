// Niveau 15, entrée du site : un tilleul nu et, dessous, une pierre sans nom qui porte quatre entailles.
// Modèle : tools/blender/m15-tilleul/tilleul.py. Les collisions suivent le tronc et la pierre visibles.
import {GLTFLoader} from './vendor/s19-gltf-loader.js';
export const TILLEUL=Object.freeze({x:-119.4,y:8,z:118.4,yaw:0});
export const PIERRE=Object.freeze({x:TILLEUL.x+1.45,y:8,z:TILLEUL.z+.95});
export const tilleulCollisions=()=>[
 {id:'m15-tilleul',kind:'arbre',surface:'wood',x:TILLEUL.x+.05,z:TILLEUL.z,y:8,hx:.27,hz:.27,height:3.2,navPad:.12},
 {id:'m15-pierre',kind:'pierre',surface:'stone',x:PIERRE.x,z:PIERRE.z,y:8,hx:.30,hz:.12,height:.78,navPad:.12}
];
export function createTilleul(T,scene,{low=false}={}){
 const root=new T.Group(),textures=[],mats=[];root.name='N15 · tilleul et pierre';root.position.set(TILLEUL.x,TILLEUL.y,TILLEUL.z);root.rotation.y=TILLEUL.yaw;scene.add(root);let disposed=false;
 const carte=(f,srgb)=>{const t=new T.TextureLoader().load(new URL(f,import.meta.url).href);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:4;if(srgb)t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;};
 const ready=new GLTFLoader().loadAsync(new URL('./assets/m15/tilleul-pierre.glb',import.meta.url).href).then(g=>{
  const M={ecorce:()=>new T.MeshStandardMaterial({name:'N15 / écorce de tilleul',color:0x8b9696,map:carte('./assets/m09/bark.jpg',true),normalMap:carte('./assets/m09/bark-normal.jpg'),roughness:.94}),
   pierre:()=>new T.MeshStandardMaterial({name:'N15 / pierre sans nom',color:0xe6e6e0,map:carte('./assets/urban/concrete-neutral.webp',true),roughness:.90})};
  const L=[];g.scene.traverse(o=>{if(o.isMesh)L.push(o);});
  if(disposed){for(const o of L){o.geometry.dispose();o.material.dispose();}return false;}
  for(const o of L){o.material.dispose();const m=M[o.name==='pierre'?'pierre':'ecorce']();mats.push(m);o.material=m;o.castShadow=o.receiveShadow=true;}
  root.add(g.scene);root.updateMatrixWorld(true);return true;
 }).catch(e=>{console.warn('N15 / tilleul indisponible',e);return false;});
 return {root,ready,dispose(){disposed=true;scene.remove(root);root.traverse(o=>o.geometry?.dispose?.());for(const x of [...mats,...textures])x.dispose();}};
}
