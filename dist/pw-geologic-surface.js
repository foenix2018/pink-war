import {slateAtlasTexel} from './m20-slate-weathering.js';
// Natural rock: one packed mipmapped atlas plus a dip-aware, world-space material.
// Shared by standard Three WebGL2 and WebGPU node conversion. No effect on colliders.
const P={
 6:{detail:'shale',reflectance:0.82,stone:[1.05,.96,.88],dip:[-.24,.12],scale:12,grain:.25},
 7:{detail:'beds',reflectance:0.64,stone:[.96,1.04,.91],dip:[.20,-.26],scale:9.6,grain:.29},
 11:{detail:'fault',reflectance:0.58,stone:[.94,.97,1.09],dip:[.63,-.19],scale:10,grain:.25},
 12:{detail:'fault',reflectance:0.65,stone:[.90,.98,1.10],dip:[.20,.11],scale:11.5,grain:.29},
 13:{detail:'beds',reflectance:0.54,stone:[1.02,1.00,1.01],dip:[-.27,.32],scale:11,grain:.26},
 14:{detail:'shale',reflectance:0.6,stone:[.92,1.00,1.08],dip:[.58,-.38],scale:13.6,grain:.32},
 15:{detail:'fault',reflectance:0.39,stone:[.95,.99,1.10],dip:[.81,.31],scale:14,grain:.33},
 16:{detail:'fault',reflectance:0.37,stone:[.93,1.055,1.005],dip:[.28,-.43],scale:12.5,grain:.31},
 19:{detail:'fault',reflectance:0.21,stone:[.94,.99,1.06],dip:[.20,.39],scale:12,grain:.35},
 20:{detail:'shale',reflectance:0.60,stone:[.95,1.0,1.045],dip:[.34,-.42],scale:14.2,grain:.30,scanMix:.29,vertical:1.04,normalStrength:.31,broken:true}
};
export const geologicalChapterIds=Object.freeze(Object.keys(P).map(Number));
const clamp=x=>Math.min(1,Math.max(0,x));
const cubic=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=(x,n)=>(x%n+n)%n;
const hash=(x,y,s)=>{let n=Math.imul(x+187,1978331329)^Math.imul(y+71,3812015801)^Math.imul(s,1597334677);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967295;};
function tileNoise(u,v,n,s){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=cubic(x-i),b=cubic(y-j);
 const h=(dx,dy)=>hash(wrap(i+dx,n),wrap(j+dy,n),s);
 return mix(mix(h(0,0),h(1,0),a),mix(h(0,1),h(1,1),a),b);
}
export function geologicalTexel(chapter,u,v){
 const q=P[chapter];if(!q)throw new RangeError('No geological profile for chapter '+chapter);
 if(chapter===20)return slateAtlasTexel(u,v,tileNoise,hash);
 const n=(u,v,count,key)=>tileNoise(u,v,count,key+chapter*31);
 const U=u+(n(u,v,5,21)-.5)*.24,V=v+(n(u,v,7,23)-.5)*.20;
 const base=n(U,V,7,2),vein=n(U+n(U,V,6,9)*.13,V,12,4),pore=n(U,V,45,7),spark=n(u,v,101,12);
 const seam=Math.max(0,1-Math.abs(vein-.50)*6.8)**6;
 const grain=.56*base+.18*vein+.18*pore+.08*spark;
 const weather=n(u,v,3,11),recess=clamp(.24+.62*grain-.28*seam);
 const face=clamp(.50+grain*.65-seam*.23+q.grain*(pore-.45)*.63+(spark-.45)*.13);
 const oxidation=(weather-.5)*.09,seamTint=(vein-.5)*.041;
 return [clamp(face*q.stone[0]+oxidation+seamTint),clamp(face*q.stone[1]+oxidation*.17),clamp(face*q.stone[2]-oxidation*.29-seamTint),recess];
}
export function bakeGeologicalAtlas(chapter,size){
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const rgba=geologicalTexel(chapter,x/size,y/size),i=(y*size+x)*4;
  for(let k=0;k<4;k++)data[i+k]=Math.round(rgba[k]*255);
 }
 return data;
}
const dipGlsl=q=>`
 varying vec3 vPwStoneP;
 varying vec3 vPwStoneN;
 uniform sampler2D pwStoneAtlas;
 vec4 pwStone(vec3 p, vec3 n){
  float t=p.y+p.x*${q.dip[0]}+p.z*${q.dip[1]};
  float a=sin(dot(p,vec3(.039,.017,-.032)));
  float b=sin(dot(p,vec3(-.057,.042,.024))+1.9);
  vec3 w=pow(abs(n),vec3(3.0));
  w=w/max(.001,w.x+w.y+w.z);
  vec2 u=vec2(p.z*0.91+a*1.25,t*${(q.vertical??1.72).toFixed(3)}+b*.66);
  vec2 v=vec2(p.x*1.09+b*.88,p.z*.89+t*.31+a*.75);
  vec2 s=vec2(p.x*.97-b*1.17,t*${(q.vertical?q.vertical*.93:1.59).toFixed(3)}+a*.62);
  ${q.broken? `
   // Domains deliberately drift at unrelated scales in all three world axes.
   float drift=sin(dot(p,vec3(.113,.097,.061))+1.2*sin(dot(p,vec3(.027,-.039,.044))));
   float fold=sin(dot(p,vec3(-.052,.083,.101))+1.4*sin(dot(p,vec3(.047,.031,-.018))));
   u+=vec2(drift*4.6+fold*2.9,fold*3.4-drift*2.0);
   v+=vec2(fold*4.7-drift*2.0,drift*4.9+fold*2.1);
   s+=vec2(fold*4.2+drift*2.3,drift*3.3-fold*2.9);
  ` : ''}
  vec4 ore=texture2D(pwStoneAtlas,u/${q.scale.toFixed(3)}+vec2(.31,.53))*w.x
     +texture2D(pwStoneAtlas,v/${q.scale.toFixed(3)}+vec2(.13,.21))*w.y
     +texture2D(pwStoneAtlas,s/${q.scale.toFixed(3)}+vec2(.67,.07))*w.z;
  ${q.broken? `
   // Rotated small-scale reading: unrelated periods break recognisable copies.
   vec4 chips=texture2D(pwStoneAtlas,vec2(dot(u,vec2(.73,-.68)),dot(u,vec2(.68,.73)))/7.91+vec2(.07,.61))*w.x
     +texture2D(pwStoneAtlas,vec2(dot(v,vec2(.73,-.68)),dot(v,vec2(.68,.73)))/8.27+vec2(.52,.38))*w.y
     +texture2D(pwStoneAtlas,vec2(dot(s,vec2(.73,-.68)),dot(s,vec2(.68,.73)))/8.59+vec2(.10,.85))*w.z;
   float exposure=smoothstep(-.76,.78,drift*.61+fold*.39);
   float runoff=smoothstep(.03,.78,sin(dot(p,vec3(.053,-.123,.059))+drift*.85+fold*.42));
   ore=mix(ore,chips,.32+.33*exposure);
   ore.rgb=mix(vec3(.58,.59,.61),ore.rgb,.58+.17*exposure);
   ore.rgb*=mix(vec3(1.05,1.02,.96),vec3(.87,.92,1.02),runoff)*(.85+.28*exposure);
  ` : ''}
  // Bedding follows the actual scan. Avoid synthetic bands (and their distant moiré).
  float minerals=smoothstep(.35,.76,ore.a);
  vec3 patina=mix(vec3(.89,.94,.98),vec3(1.11,1.04,.92),minerals);
  ore.rgb*=patina*(.83+.25*ore.a)*${q.reflectance};
  return ore;
 }
`;
function attachWebGL(mat,tex,q,chapter,wet,strength){
 const base=mat.onBeforeCompile,prior=mat.customProgramCacheKey?.()||'';
 mat.onBeforeCompile=function(shader,renderer){
  base.call(this,shader,renderer);
  shader.uniforms.pwStoneAtlas={value:tex};
  shader.vertexShader='varying vec3 vPwStoneP;\nvarying vec3 vPwStoneN;\n'+shader.vertexShader
   .replace('#include <project_vertex>',`#include <project_vertex>
    vec4 pwStonePoint=vec4(transformed,1.);
    #ifdef USE_BATCHING
     pwStonePoint=batchingMatrix*pwStonePoint;
    #endif
    #ifdef USE_INSTANCING
     pwStonePoint=instanceMatrix*pwStonePoint;
    #endif
    vPwStoneP=(modelMatrix*pwStonePoint).xyz;
    vPwStoneN=inverseTransformDirection(transformedNormal,viewMatrix);`);
  shader.fragmentShader=dipGlsl(q)+shader.fragmentShader
   .replace('#include <map_fragment>',`vec4 rockOre=pwStone(vPwStoneP,normalize(vPwStoneN));
    diffuseColor.rgb*=mix(vec3(${q.reflectance}),rockOre.rgb,${strength.toFixed(3)});`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor *= mix(${wet?'.74,.96':'.89,1.06'}, rockOre.a);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 stoneX=dFdx(-vViewPosition), stoneY=dFdy(-vViewPosition);
    float rockFoot=max(length(stoneX),length(stoneY));
    vec3 stoneR=cross(stoneY,normal),stoneS=cross(normal,stoneX);
    float stoneDet=dot(stoneX,stoneR);
    float stoneAmp=${(wet?.16:q.normalStrength??.21).toFixed(3)}*(1.-smoothstep(.15,.80,rockFoot));
    vec3 stoneGrad=sign(stoneDet)*(dFdx(rockOre.a)*stoneR+dFdy(rockOre.a)*stoneS)*stoneAmp;
    normal=normalize(normal*max(abs(stoneDet),.00000001)-stoneGrad);`);
 };
 mat.customProgramCacheKey=()=>prior+'/pw-stone-4/'+chapter+'/'+wet+'/'+strength;
}
function attachNodes(n,mat,tex,q,wet,strength){
 const {positionWorld:p,normalWorldGeometry:g,positionView:pView,normalViewGeometry:frontN,faceDirection,
  texture,vec2,vec3,float,materialColor,materialRoughness,mix,smoothstep,dFdx,dFdy,sign}=n;
 const t=p.y.add(p.x.mul(q.dip[0]),p.z.mul(q.dip[1])),a=p.dot(vec3(.039,.017,-.032)).sin(),b=p.dot(vec3(-.057,.042,.024)).add(1.9).sin();
 const abs=g.normalize().abs().pow(3),w=abs.div(abs.x.add(abs.y,abs.z).max(.001));
 let u=vec2(p.z.mul(.91).add(a.mul(1.25)),t.mul(q.vertical??1.72).add(b.mul(.66))).div(q.scale).add(vec2(.31,.53));
 let v=vec2(p.x.mul(1.09).add(b.mul(.88)),p.z.mul(.89).add(t.mul(.31),a.mul(.75))).div(q.scale).add(vec2(.13,.21));
 let s=vec2(p.x.mul(.97).sub(b.mul(1.17)),t.mul(q.vertical?q.vertical*.93:1.59).add(a.mul(.62))).div(q.scale).add(vec2(.67,.07));
 let exposure,runoff,raw;
 if(q.broken){
  const drift=p.dot(vec3(.113,.097,.061)).add(p.dot(vec3(.027,-.039,.044)).sin().mul(1.2)).sin();
  const fold=p.dot(vec3(-.052,.083,.101)).add(p.dot(vec3(.047,.031,-.018)).sin().mul(1.4)).sin();
  u=u.add(vec2(drift.mul(4.6).add(fold.mul(2.9)),fold.mul(3.4).sub(drift.mul(2))).div(q.scale));
  v=v.add(vec2(fold.mul(4.7).sub(drift.mul(2)),drift.mul(4.9).add(fold.mul(2.1))).div(q.scale));
  s=s.add(vec2(fold.mul(4.2).add(drift.mul(2.3)),drift.mul(3.3).sub(fold.mul(2.9))).div(q.scale));
  exposure=smoothstep(-.76,.78,drift.mul(.61).add(fold.mul(.39)));
  runoff=smoothstep(.03,.78,p.dot(vec3(.053,-.123,.059)).add(drift.mul(.85),fold.mul(.42)).sin());
 }
 raw=texture(tex,u).mul(w.x).add(texture(tex,v).mul(w.y),texture(tex,s).mul(w.z));
 if(q.broken){
  const detail=(a,ox,oy,m,px,py)=>{
   const uv=a.sub(vec2(ox,oy)).mul(q.scale);
   return texture(tex,vec2(uv.dot(vec2(.73,-.68)),uv.dot(vec2(.68,.73))).div(m).add(vec2(px,py)));
  };
  const chips=detail(u,.31,.53,7.91,.07,.61).mul(w.x)
   .add(detail(v,.13,.21,8.27,.52,.38).mul(w.y),detail(s,.67,.07,8.59,.10,.85).mul(w.z));
  raw=mix(raw,chips,exposure.mul(.33).add(.32));
 }
 const ore=raw.toVar();
 const rockColor=q.broken?mix(vec3(.58,.59,.61),ore.rgb,exposure.mul(.17).add(.58))
  .mul(mix(vec3(1.05,1.02,.96),vec3(.87,.92,1.02),runoff),exposure.mul(.28).add(.85)):ore.rgb;
 const minerals=smoothstep(.35,.76,ore.a);
 const patina=mix(vec3(.89,.94,.98),vec3(1.11,1.04,.92),minerals);
 mat.colorNode=materialColor.mul(mix(vec3(q.reflectance),rockColor.mul(patina).mul(ore.a.mul(.25).add(.83)).mul(q.reflectance),strength));
 mat.roughnessNode=materialRoughness.mul(mix(wet?.74:.89,wet?.96:1.06,ore.a));
 const normal=frontN.mul(faceDirection),dx=dFdx(pView),dy=dFdy(pView),R=dy.cross(normal),S=normal.cross(dx),det=dx.dot(R);
 const amp=smoothstep(.15,.80,dx.length().max(dy.length())).oneMinus().mul(wet?.16:q.normalStrength??.21);
 mat.normalNode=normal.mul(det.abs().max(.00000001)).sub(
  R.mul(dFdx(ore.a)).add(S.mul(dFdy(ore.a))).mul(sign(det),amp)).normalize();
}
const pending=new Set(), sourceCache=new Map();
export async function awaitGeologicalDetail(){await Promise.all([...pending]);}
function readScan(family,size){
 const key=family+':'+size;
 if(sourceCache.has(key))return sourceCache.get(key);
 const job=(async()=>{
  if(typeof Image==='undefined'||typeof document==='undefined')return null;
  try{
   const source=new Image();
   source.src=new URL('./assets/pw-geology/'+family+'-packed.webp',import.meta.url).href;
   await source.decode();
   const c=document.createElement('canvas');c.width=c.height=size;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(source,0,0,size,size);
   return ctx.getImageData(0,0,size,size).data;
  }catch{return null;}
 })();
 sourceCache.set(key,job);
 return job;
}
export function createGeologicalSurface(T,chapter,{compact=false}={}){
 const q=P[chapter];if(!q)throw new RangeError('No geological profile for chapter '+chapter);
 const N=compact?128:256,data=bakeGeologicalAtlas(chapter,N),tex=new T.DataTexture(data,N,N,T.RGBAFormat,T.UnsignedByteType);
 tex.name='PW / texture géologique '+chapter;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=compact?2:4;tex.needsUpdate=true;
 let disposed=false;const bound=new WeakSet();
 const ready=readScan(q.detail,N).then(scan=>{
  if(!scan||disposed)return false;
  const scale=q.stone,colMix=q.scanMix??.71,heightMix=q.scanMix??.73;
  for(let i=0;i<data.length;i+=4){
   for(let c=0;c<3;c++)data[i+c]=Math.min(255,Math.round(mix(data[i+c],scan[i+c]*scale[c],colMix)));
   data[i+3]=Math.round(mix(data[i+3],scan[i+3],heightMix));
  }
  tex.needsUpdate=true;
  return true;
 });
 pending.add(ready);ready.finally(()=>pending.delete(ready));
 function bind(mat,{wet=false,strength=1}={}){
  if(!mat?.isMeshStandardMaterial||disposed||bound.has(mat))return mat;
  bound.add(mat);
  Object.assign(mat,{map:null,normalMap:null,roughnessMap:null,bumpMap:null,metalness:Math.min(mat.metalness??0,.025)});
  mat.roughness=wet?.79:.94;
  mat.userData.pwGeology={chapter,wet,strength,projections:3,atlas:N};
  attachWebGL(mat,tex,q,chapter,wet,strength);
  if(T.TSL)attachNodes(T.TSL,mat,tex,q,wet,strength);
  mat.needsUpdate=true;
  return mat;
 }
 return {bind,ready,texture:tex,dispose(){if(!disposed){disposed=true;tex.dispose();}}};
}
