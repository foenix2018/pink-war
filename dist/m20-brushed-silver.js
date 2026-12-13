// Brushed aluminum, local to the instrument housings. A small sky/roof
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
  const reflect=.949+streak*.094+(grain-.5)*.028+stain;
  albedo.set([byte(reflect),byte(reflect+.009),byte(reflect+.019),255],k);
  // Long shallow grooves parallel to U: the main normal change is across V.
  normal.set([byte(.5+(hash(x+1,y)-grain)*.018),byte(.5+(near-next)*.125),253,255],k);
  rough.set([255,byte(.91+streak*.14+(grain-.5)*.032),255,255],k);
 }
 return {albedo,normal,rough};
}
export function veilleSilverReflection(w=128,h=64){
 const data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const phi=((i+.5)/w-.5)*2*Math.PI,lat=((j+.5)/h-.5)*Math.PI;
  const y=Math.sin(lat),x=Math.cos(lat)*Math.cos(phi),z=Math.cos(lat)*Math.sin(phi);
  const broad=cap((x*-.32+y*.45+z*.83)*.5+.5)**6;
  const window=cap((x*.66+y*.65-z*.37)*.5+.5)**15;
  const ridge=Math.exp(-(((y-.14)*4.7)**2))*(.16+.075*Math.sin(phi*2.0+.2));
  const l=.16+Math.max(0,y)*.29+ridge+broad*.46+window*.43;
  data.set([byte(l+.032*window),byte(l+.034*broad),byte(l+.065*broad+.023*Math.max(0,y)),255],(j*w+i)*4);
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
 const envMap=tex(veilleSilverReflection(),128,64,true,false);envMap.mapping=T.EquirectangularReflectionMapping;
 const material=new T.MeshPhysicalMaterial({
  name:'Veille / aluminium argent brossé',color:0xd9dfe4,metalness:.89,roughness:.36,
  map,normalMap,roughnessMap,normalScale:new T.Vector2(.29,.29),
  anisotropy:compact?.24:.42,anisotropyRotation:0,envMap,envMapIntensity:1.04,
 });
 return {material,dispose(){material.dispose();for(const t of [map,normalMap,roughnessMap,envMap])t.dispose();}};
}
