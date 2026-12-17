// One shared PBR finish for exposed N1 steel. Keep the paint hue, and let
// oxidation/scratches reduce gloss locally rather than tinting everything orange.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const wrap=(v,n)=>(v%n+n)%n;
const hash=(x,y)=>{
 let i=Math.imul(x+47,1779033703)^Math.imul(y+71,295559667);
 return ((Math.imul(i^(i>>>16),73244475)>>>0)/4294967295);
};
function noise(u,v,n){
 const x=Math.floor(u*n),y=Math.floor(v*n),dx=u*n-x,dy=v*n-y,a=dx*dx*(3-2*dx),b=dy*dy*(3-2*dy);
 const at=(x,y)=>hash(wrap(x,n),wrap(y,n));
 const p=at(x,y)*(1-a)+at(x+1,y)*a,q=at(x,y+1)*(1-a)+at(x+1,y+1)*a;
 return p+(q-p)*b;
}
export function exteriorMetalTexel(x,y,n=192){
 const u=wrap(x,n)/n,v=wrap(y,n)/n;
 const patina=.68*noise(u,v,6)+.28*noise(u,v,16)+.16*noise(u,v,33);
 const streak=noise(u+.004*Math.sin(6.28318530718*v),v,40); // small defects get the fine texture, large stains are soft
 const rust=clamp((patina-.635)*3.35);
 const scar=clamp((noise(u,v,69)-.85)*1.5)*(.5+.5*streak);
 const grain=(hash(wrap(x,n),wrap(y,n))-.5)*8;
 const shade=191+30*(patina-.5)+44*scar-51*rust+grain;
 return {rust,rough:clamp(.65+.25*rust-.21*scar,.48,.92),height:.45-.029*rust+.056*scar+grain*.004,
  rgb:[shade+26*rust,shade+2-16*rust,shade+4-29*rust]};
}
export function isExteriorMetal(material){
 if(!material||Array.isArray(material)||!material.isMeshStandardMaterial||
    material.transparent||material.opacity<.995||material.transmission>0||
    (material.emissive?.getHex()??0)!==0)return false;
 return /acier|inox|alliage|galvan|aluminium|zinc|fonte|émail|peinture écaillée/i.test(material.name)
    &&(material.metalness>=.16||/rouille|peinture écaillée/i.test(material.name));
}
export function exteriorMetalFace(zone,name,verts){
 const every=fn=>verts.every(fn);
 if(/Horizon|Cabine10|Lift10|Sas10|Annexe|Intérieur|Vitrage|Luminaire|Diffuseur/i.test(name))return false;
 if(zone==='station'){
  if(/^Desserte03/.test(name))return true;
  return every(([x,y,z])=>z>=3.29||(z<-37.56&&z>-45.3)||(y>7.53&&z>-37.6));
 }
 if(zone==='street')return every(([x,y,z])=>z>=-52.72||x<21.88||x>34.12);
 if(zone==='shop'){
  if(/^(Vitrine06|Cour06|Sas07)/.test(name))return true;
  return every(([,y,z])=>z<-76.24||y>3.37);
 }
 if(zone==='viaduct')return true;
 if(zone==='a3'){
  if(/^Sas09/.test(name))return true;
  return every(([x,y,z])=>x<109.48||x>121.16||z<-99.82||z>-95.19||y>8.34);
 }
 if(zone==='archives'){
  if(/^Porte09/.test(name))return true;
  return every(([x,y,z])=>z<-65.55);
 }
 if(zone==='greenhouse')return every(([x,y,z])=>x<110.49||x>128.55||z>-14.74||y>9.77);
 return false;
}
const texCache=new WeakMap();
function maps(T,low){
 if(!texCache.has(T))texCache.set(T,new Map());
 const cache=texCache.get(T),key=!!low;if(cache.has(key))return cache.get(key);
 const n=low?128:256,height=new Float32Array(n*n),data=[0,1,2].map(()=>new Uint8Array(n*n*4));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=exteriorMetalTexel(x,y,n),j=y*n+x,i=j*4;
  height[j]=p.height;
  data[0].set([...p.rgb.map(v=>clamp(Math.round(v),0,255)),255],i);
  const a=Math.round(p.rough*255),metal=Math.round((.92-.66*p.rust)*255);
  data[2].set([255,a,metal,255],i);
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const dx=(height[y*n+wrap(x+1,n)]-height[y*n+wrap(x-1,n)])*2.7;
  const dy=(height[wrap(y+1,n)*n+x]-height[wrap(y-1,n)*n+x])*2.7,l=Math.hypot(dx,dy,1);
  data[1].set([128-127*dx/l,128-127*dy/l,128+127/l,255],4*(y*n+x));
 }
 const result=data.map((d,i)=>{
  const t=new T.DataTexture(d,n,n,T.RGBAFormat,T.UnsignedByteType);
  t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.repeat.set(2.4,2.4);t.anisotropy=low?2:4;t.needsUpdate=true;
  return t;
 });
 cache.set(key,result);return result;
}
// A material split only changes triangle order. Vertex streams are read-only
// here: share them with the original geometry instead of cloning each stream.
export function splitExteriorMetalGeometry(T,src,inside,outside){
 const g=new T.BufferGeometry();
 for(const [name,attribute] of Object.entries(src.attributes))g.setAttribute(name,attribute);
 for(const [name,targets] of Object.entries(src.morphAttributes??{}))g.morphAttributes[name]=targets;
 g.morphTargetsRelative=src.morphTargetsRelative;
 g.name=src.name;g.boundingBox=src.boundingBox?.clone()??null;g.boundingSphere=src.boundingSphere?.clone()??null;
 g.userData={...src.userData};g.setDrawRange(src.drawRange.start,src.drawRange.count);
 g.setIndex(inside.concat(outside));
 g.addGroup(0,inside.length,0);g.addGroup(inside.length,outside.length,1);return g;
}
function copiedStreamBytes(src){
 const streams=[...Object.values(src.attributes),...Object.values(src.morphAttributes??{}).flat()];
 const arrays=new Set(streams.map(a=>a.isInterleavedBufferAttribute?a.data.array:a.array));
 let bytes=0;for(const a of arrays)bytes+=a.byteLength;return bytes;
}
const attached=new WeakSet();
export function applyExteriorMetal(T,root,zone,{low=false}={}){
 root.updateMatrixWorld(true);
 const report={meshes:0,triangles:0,split:0,copyBytesAvoided:0},cache=new Map();
 root.traverse(o=>{
  const base=o.material,src=o.geometry;
  if(!o.isMesh||attached.has(o)||!isExteriorMetal(base)||!src?.attributes.uv)return;
  const pos=src.attributes.position,a=src.index,n=a?.count??pos.count;
  const p=new T.Vector3(),world=[];
  for(let i=0;i<pos.count;i++)world.push(p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).toArray());
  const name=[o.parent?.name,o.name,base.name].join(' / '),inside=[],outside=[];
  for(let i=0;i<n;i+=3){
   const f=[i,i+1,i+2].map(j=>a?a.getX(j):j);
   const bucket=exteriorMetalFace(zone,name,f.map(j=>world[j]))?outside:inside;
   bucket.push(...f);
  }
  if(!outside.length)return;
  if(!cache.has(base)){
   const [map,normalMap,surface]=maps(T,low);
   const metal=base.clone();
   metal.name=base.name+' / métal extérieur patiné';metal.map=map;metal.normalMap=normalMap;
   metal.roughnessMap=metal.metalnessMap=surface;metal.roughness=.97;
   metal.metalness=clamp(base.metalness+.16,.39,.83);
   metal.color.lerp(new T.Color(0x78838a),zone==='viaduct'?.16:.23);
   metal.normalScale.setScalar(.68);
   cache.set(base,metal);
  }
  const metal=cache.get(base);attached.add(o);
  if(!inside.length)o.material=metal;
  else {
   const g=splitExteriorMetalGeometry(T,src,inside,outside);
   report.copyBytesAvoided+=copiedStreamBytes(src);
   o.geometry=g;o.material=[base,metal];report.split++;
  }
  report.meshes++;report.triangles+=outside.length/3;
 });
 return report;
}
