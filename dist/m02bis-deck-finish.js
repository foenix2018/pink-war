import {arrivalSurfacePixel} from './m02bis-arrival-fitout.js?v=quai-1-sas-hd-2';

export const TRANSIT_DECK_MATERIAL='Transit · tôle galvanisée grenaillée';

// One tileable material set for all deck plates, generated at load time.
// Joints are geometry; this adds only close-range abrasion and microrelief.
export function finishTransitDeck(T,root,{low=false}={}){
 const materials=new Set();
 root.traverse(o=>{if(o.isMesh&&o.material?.name===TRANSIT_DECK_MATERIAL)materials.add(o.material);});
 if(!materials.size)return 0;
 const n=low?96:128,h=new Float32Array(n*n),mat=new Uint8Array(n*n*4),nor=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,p=arrivalSurfacePixel(x,y,n,'deck');
  const tooth=.010*Math.sin(Math.PI*2*(23*x+11*y)/n)*Math.cos(Math.PI*2*(17*x-13*y)/n);
  h[i]=p.height+tooth;const v=Math.max(76,Math.min(242,189+1.12*(p.shade-184)+tooth*70));
  mat.set([v-3,v,v+2,255],i*4);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dx=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*2.7;
  const dy=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*2.7;
  const l=Math.hypot(dx,dy,1);nor.set([128-127*dx/l,128-127*dy/l,128+127/l,255],(y*n+x)*4);
 }
 function texture(data,srgb){
  const t=new T.DataTexture(data,n,n,T.RGBAFormat,T.UnsignedByteType);
  t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.anisotropy=low?2:4;t.repeat.set(2.1,1.58);t.needsUpdate=true;return t;
 }
 const col=texture(mat,true),grain=texture(nor,false);
 for(const m of materials){
  m.map=col;m.normalMap=grain;m.normalScale.set(.16,.16);m.roughness=.83;m.metalness=.56;
  m.color.setHex(0x687987);m.needsUpdate=true;
 }
 return materials.size;
}
