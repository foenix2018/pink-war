import {fetchPinkBinary} from './pink-binary-payload.js';

// Local to the scene: do not keep all of the campaign's meshes resident.
// Two simultaneous consumers of a scene still own their own decoded geometry.
export const CROWD_PACKS=Object.freeze({
 epilogue:320716,
 planque:1458612,
 quartier:880168,
 soulevement:780312,
 triage:362284,
 vesper:870884,
});
export async function loadCrowdPack(key){
 if(!Object.hasOwn(CROWD_PACKS,key))throw new Error('Unknown campaign crowd: '+key);
 const url=new URL('./assets/campaign-crowd/'+key+'.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([
  import('./vendor/s19-gltf-loader.js'),
  fetchPinkBinary(url,{expectedBytes:CROWD_PACKS[key],valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})
 ]);
 // No textures, lights, additional loaders, animation stacks or shadow maps in the bundles.
 return new GLTFLoader().parseAsync(bytes.buffer,new URL('.',url).href);
}
