// PBR static terminal geometry authored in Blender. Canvas screen and game interaction remain native.
export async function loadN19ConsoleModels(T,low){
 const tag=low?'compact':'full',out={rail:null,recon:null};
 let GLTFLoader;try{({GLTFLoader}=await import('./vendor/s19-gltf-loader.js'));}catch(e){console.warn('N19 pupitres — originales conservées',e.message);return out;}
 await Promise.all(Object.keys(out).map(async name=>{try{
 const url=new URL('./assets/m19-citadelle/obj/n19-'+name+'-console-'+tag+'.glb',import.meta.url),res=await fetch(url);
 if(!res.ok)throw Error('Missing GLB '+name);
 const model=(await new GLTFLoader().parseAsync(await res.arrayBuffer(),url.href.replace(/[^/]+$/,''))).scene;
 model.name='N19 Blender / '+name+' console';model.userData.blenderN19=true;
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 out[name]=model;
 }catch(e){console.warn('N19 console '+name+' — originale conservée',e.message);}}));
 return out;
}
