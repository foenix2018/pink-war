// Original, tileable ashlar and dressed stone. Offline relief bake, no new custom shader.
export const M07_ASHLAR_UV=Object.freeze([4.8,3.2]);
export const M07_DRESSED_UV=Object.freeze([2.4,2.4]);

export function createM07AqueductFinish(T){
 const loader=new T.TextureLoader(),pending=[];
 function load(stem,srgb,material,slot){
  let settle;pending.push(new Promise(r=>{settle=r;}));
  const map=loader.load(new URL('./assets/m07-aqueduct/'+stem+'.webp',import.meta.url).href,settle,undefined,()=>{material[slot]=null;material.needsUpdate=true;settle();});
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;map.anisotropy=4;
  material[slot]=map;
 }
 function mat(name,stem,color,roughness,scale,vertexColors=true){
  const m=new T.MeshStandardMaterial({name,color,roughness,vertexColors});
  load(stem+'-diff',true,m,'map');load(stem+'-normal',false,m,'normalMap');m.normalScale.set(scale,scale);
  return m;
 }
 const ashlar=mat('Aqueduc · pierre appareillée','assises',0xe8e4d8,.95,.62);
 const dressed=mat('Aqueduc · voussoirs et mortier','voussoirs',0xe8e3d6,.92,.72);
 return {ashlar,dressed,ready:Promise.all(pending)};
}

// Project in metres onto the dominant local face, including the soffit.
// At the wall foot a continuous colour gradient darkens stones without an overlay.
export function finishM07StoneGeometry(T,g,{ashlar=false,seed=0,base=null,mortar=false}={}){
 const p=g.attributes.position,n=g.attributes.normal;
 const uv=new Float32Array(p.count*2),colors=new Float32Array(p.count*3);
 const [su,sv]=ashlar?M07_ASHLAR_UV:M07_DRESSED_UV;
 const frac=x=>x-Math.floor(x);
 const a=frac(seed*.61803398875),b=ashlar?0:frac(seed*.41421356),tint=.87+.23*frac(seed*.71113),wet=new T.Color(0x9ca489);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
  const side=ny>nx&&ny>nz,across=nx>nz?z:x;
  uv[i*2]=(side?x:across)/su+a;
  uv[i*2+1]=(side?z:y+(base??0))/sv+b;
  const foot=base===null?0:Math.min(.78,Math.max(0,1.0-(y+base)/1.9)*.74);
  const c=tint*(mortar?.70:1);
  colors[i*3]=c*(1+(wet.r-1)*foot);colors[i*3+1]=c*(1+(wet.g-1)*foot);colors[i*3+2]=c*(1+(wet.b-1)*foot);
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(colors,3));return g;
}

// The original voussoir gap is 0.012 rad. A recessed infill seals the slit,
// overlapping the two stones internally, without changing the open silhouette.
export function m07MortarKey(p,j,count){
 const angle=j*Math.PI/count,a=angle-.011,b=angle+.011;
 const outer=p.outer-.006,inner=p.inner+.004;
 const at=(r,t)=>[r*Math.cos(t),p.rise*(r/p.outer)*Math.sin(t)];
 return {points:[at(outer,a),at(outer,b),at(inner,b),at(inner,a)],depth:p.depth-.018};
}
