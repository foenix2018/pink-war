// Polished aluminum, local to the instrument housings. A small HDR sky/roof
// reflection probe supplies the reflected world even on low graphics settings.
const cap=x=>Math.max(0,Math.min(1,x));
const byte=x=>Math.round(cap(x)*255);
const hash=(i,j)=>{
 let h=Math.imul(i+147,1640531513)^Math.imul(j+77,2654435761);
 h=Math.imul(h^(h>>>16),2246822519);return ((h^(h>>>13))>>>0)/4294967295;
};
export function veilleSilverGrain(w=96,h=64){
 const albedo=new Uint8Array(w*h*4),normal=new Uint8Array(w*h*4),rough=new Uint8Array(w*h*4);
 const row=(v,j)=>hash((v+h)%h,j);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,k=(y*w+x)*4;
  const line=row(y,9),near=row(y-1,9),next=row(y+1,9);
  const mark=Math.cos(u*Math.PI*2+row(y,4)*6.283),grain=hash(x,y);
  const streak=(line-.5)*(.53+.47*mark**2);
  const stain=(hash(x>>3,y>>2)-.5)*.021;
  const reflect=.963+streak*.043+(grain-.5)*.02+stain*.38;
  albedo.set([byte(reflect),byte(reflect+.009),byte(reflect+.019),255],k);
  // Long shallow grooves parallel to U: the main normal change is across V.
  normal.set([byte(.5+(hash(x+1,y)-grain)*.018),byte(.5+(near-next)*.125),253,255],k);
  rough.set([255,byte(.91+streak*.14+(grain-.5)*.032),255,255],k);
 }
 return {albedo,normal,rough};
}
export function veilleSilverReflection(w=128,h=64,{hdr=false}={}){
 const data=hdr?new Float32Array(w*h*4):new Uint8Array(w*h*4),toPreview=x=>byte(1-Math.exp(-x));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const phi=((i+.5)/w-.5)*2*Math.PI,lat=((j+.5)/h-.5)*Math.PI;
  const y=Math.sin(lat),x=Math.cos(lat)*Math.cos(phi),z=Math.cos(lat)*Math.sin(phi);
  const front=cap((-x*.27-y*.18+z*.946)*.5+.5)**18;
  const back=cap((x*.28-y*.12-z*.952)*.5+.5)**21;
  const sky=cap((-x*.50+y*.48-z*.721)*.5+.5)**27;
  const tall=cap((x*.79+y*.59+z*.15)*.5+.5)**54;
  const strip=Math.exp(-(((y-.14)*9.4)**2))*(.12+.05*Math.sin(2*phi+.2));
  const l=.055+.21*Math.max(0,y)+strip+2.9*front+1.65*back+3.1*sky+1.7*tall;
  const r=l+.13*sky,g=l+.045*front,b=l+.13*front+.07*back;
  data.set(hdr?[r,g,b,1]:[toPreview(r),toPreview(g),toPreview(b),255],(j*w+i)*4);
 }
 return data;
}
export function createVeilleSilver(T,{compact=false}={}){
 const w=compact?64:96,h=64,g=veilleSilverGrain(w,h);
 const tex=(data,w,h,srgb,wrap)=>{
  const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType);
  if(srgb)t.colorSpace=T.SRGBColorSpace;
  if(wrap){t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;}
  else t.minFilter=T.LinearFilter;
  t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
 };
 const map=tex(g.albedo,w,h,true,true),normalMap=tex(g.normal,w,h,false,true),roughnessMap=tex(g.rough,w,h,false,true);
 const linear=veilleSilverReflection(128,64,{hdr:true});
 const hdr=Uint16Array.from(linear,T.DataUtils.toHalfFloat);
 const envMap=new T.DataTexture(hdr,128,64,T.RGBAFormat,T.HalfFloatType);
 envMap.colorSpace=T.LinearSRGBColorSpace;envMap.mapping=T.EquirectangularReflectionMapping;
 envMap.minFilter=envMap.magFilter=T.LinearFilter;envMap.needsUpdate=true;
 const material=new T.MeshPhysicalMaterial({
  name:'Veille / aluminium argent poli (grain fin)',color:0xe6e9ec,metalness:.97,roughness:compact?.19:.16,
  map,normalMap,roughnessMap,normalScale:new T.Vector2(.12,.12),
  anisotropy:compact?.23:.31,anisotropyRotation:0,envMap,envMapIntensity:1.22,
 });
 return {material,dispose(){material.dispose();for(const t of [map,normalMap,roughnessMap,envMap])t.dispose();}};
}
