import {refugeHeroTextureSize} from './refuge-hero-textures.js';

// Register only on the two refuge GLB loaders. Their meshes, rig, expressions
// and UVs are untouched. Serialise embedded image decodes before retaining a
// capped canvas, so the four largest originals need not all coexist.
export function capRefugeGltfImages(loader,maxEdge,{createCanvas=()=>document.createElement('canvas'),logger=console.warn}={}){
 if(!maxEdge)return loader;
 loader.register(parser=>{
  const original=parser.loadImageSource?.bind(parser),sized=new WeakSet();let queue=Promise.resolve();
  if(!original)return {name:'PINK_refuge_image_budget'};
  parser.loadImageSource=function(...args){
   const task=queue.then(()=>original(...args)).then(texture=>{
    const source=texture?.source,image=source?.data;
    if(!image||sized.has(source))return texture;
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
    if(!(w>0&&h>0))return texture;
    const [width,height]=refugeHeroTextureSize(w,h,maxEdge);
    if(width!==w||height!==h){
     try{
      const canvas=createCanvas();canvas.width=width;canvas.height=height;
      const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw new Error('Canvas 2D indisponible');
      ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,width,height);
      // The GLTF parser caches this Source and its texture clones share it.
      // Keep that same Source, replacing only its oversized backing image.
      source.data=canvas;source.needsUpdate=true;texture.needsUpdate=true;
      image.close?.();
     }catch(error){logger('Planque / texture civile gardée à sa taille originale',error);}
    }
    sized.add(source);
    return texture;
   });
   queue=task.catch(()=>{});
   return task;
  };
  return {name:'PINK_refuge_image_budget'};
 });
 return loader;
}
