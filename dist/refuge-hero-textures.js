// Planque instance only. Campaign, galleries and desktop keep the authored sources.
export function refugeHeroTextureSize(width,height,maxEdge){
 if(!(width>0&&height>0&&maxEdge>0))throw new Error('Dimensions de texture invalides');
 const scale=Math.min(1,maxEdge/Math.max(width,height));
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
const compactMaps=new Set(['belt_ao', 'cloak_ghju', 'cloak_lylu', 'cloak_uc_ghju', 'cloak_uc_lylu', 'fabric', 'fabric_nor', 'face_ghju_skin', 'hips_ao', 'jetpack_ao', 'mantle_ao', 'plates_diff', 'plates_nor', 'plates_rough', 'suit_hex_ghju', 'suit_hex_glow_ghju', 'suit_hex_glow_lylu', 'suit_hex_lylu', 'suit_hex_nor', 'suit_hex_rough', 'tabard_uc', 'uc_carbon_diff', 'uc_carbon_nor', 'uc_carbon_rough']);
export function refugeArmorMapURL(url,maxEdge){
 if(maxEdge<384||maxEdge>512)return url;
 const match=String(url).match(/\/assets\/heroes\/([^/]+)\.(?:jpg|png)$/);
 if(!match||!compactMaps.has(match[1]))return url;
 return url.replace(/[^/]+$/, 'refuge-384/'+match[1]+'.webp');
}
export function createRefugeHeroTextureLoader(T,maxEdge,{
 loadImage=url=>new T.ImageLoader().loadAsync(url),
 createCanvas=()=>document.createElement('canvas'),
}={}){
 const images=new Map(),textures=new Map();let queue=Promise.resolve();
 function getSource(url){
  if(images.has(url))return images.get(url);
  const pending=queue.then(async()=>{
   const im=await loadImage(refugeArmorMapURL(url,maxEdge)),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
   const [width,height]=refugeHeroTextureSize(w,h,maxEdge);
   if(width===w&&height===h)return new T.Source(im);
   const cv=createCanvas();cv.width=width;cv.height=height;
   const context=cv.getContext('2d',{alpha:true});
   if(!context)throw new Error('Texture légère indisponible');
   context.imageSmoothingQuality='high';context.drawImage(im,0,0,width,height);
   return new T.Source(cv);
  });
  // Release each full-size temporary before decoding the next. A failed
  // image does not poison later requests and can be retried on the next load.
  queue=pending.catch(()=>{});
  images.set(url,pending);pending.catch(()=>{if(images.get(url)===pending)images.delete(url);});
  return pending;
 }
 return function loadTexture(url,{srgb=true,repeat=true,channel=0,flipY=true,tile=1}={}){
  const key=JSON.stringify([url,srgb,repeat,channel,flipY,tile]);
  if(textures.has(key))return textures.get(key);
  const pending=getSource(url).then(source=>{
   const t=new T.Texture();t.source=source;
   t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
   if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
   t.channel=channel;t.flipY=flipY;t.repeat.setScalar(tile);t.anisotropy=2;
   t.userData.refugeHeroSource=url;t.needsUpdate=true;
   return t;
  });
  textures.set(key,pending);pending.catch(()=>{if(textures.get(key)===pending)textures.delete(key);});
  return pending;
 };
}
