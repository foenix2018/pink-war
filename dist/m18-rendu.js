// Décors calculés dans Blender (chapitre 18 : tools/blender/m18, chapitre 1 : tools/blender/m01) : géométrie, lumière et reflets.
// Surfaces planes : lightmap. Détails : éclairage par sommet. Aucune lampe à calculer en jeu.
import {ShaderChunk,Color} from './vendor/three.module.min.js';
// Taille réelle (m) couverte par une répétition de chaque matière photographiée.
const TILE={sol:4.2,beton:3.6,platre:2.6,metal:1.7,asphalte:2.6,herbe:2.2,coffrage:3.8,bois:1.4,parquet:2.6,carreau:2.4,terrazzo:.95,ecorce:1.1,gravier:1.6,
 brique:1.45,brique2:1.7,parpaing:2.2,pierre:2.4,rouille:1.6,tole:1.5,pave:1.8,planche:1.6,mousse:1.4,tissu:.5};
const RELIEF={sol:.16,beton:.85,platre:.6,metal:.35,asphalte:1.1,herbe:1,coffrage:.9,bois:.4,parquet:.6,carreau:.8,terrazzo:.3,ecorce:1.2,gravier:1,
 brique:1,brique2:1,parpaing:.9,pierre:1.1,rouille:.6,tole:1,pave:1.1,planche:.7,mousse:1,tissu:.5};
// Matières photographiées rangées avec le chapitre 1 ; les autres sont communes (assets/m18).
const CHAPITRE1=new Set(['brique','brique2','parpaing','pierre','rouille','tole','pave','planche','mousse','tissu']);
const MOUILLES=new Set(['asphalte','gravier','pave','sol','beton']);
const DOSSIER={m18:new URL('./assets/m18/',import.meta.url),m01:new URL('./assets/m01/',import.meta.url)};
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const TO_LINEAR=Float32Array.from({length:256},(_,i)=>linear(i/255));
export function readZone(buffer){
 const head=new DataView(buffer);if(head.getUint32(0,false)!==0x50573138)throw Error('Décor illisible');
 const size=head.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,size))),base=8+size;
 for(const g of h.groups){
  const n=g.nv,p=new Uint16Array(buffer,base+g.p,n*3),q=new Int8Array(buffer,base+g.n,n*3),a=new Uint8Array(buffer,base+g.a,n),c=new Uint8Array(buffer,base+g.c,n*3);
  const position=new Float32Array(n*3),normal=new Float32Array(n*3),uv=new Float32Array(n*2),color=new Float32Array(n*3);
  for(let i=0;i<n;i++){
   const k=i*3,x=position[k]=h.lo[0]+p[k]/65535*h.ext[0],y=position[k+1]=h.lo[1]+p[k+1]/65535*h.ext[1],z=position[k+2]=h.lo[2]+p[k+2]/65535*h.ext[2];
   const l=Math.hypot(q[k],q[k+1],q[k+2])||1;normal[k]=q[k]/l;normal[k+1]=q[k+1]/l;normal[k+2]=q[k+2]/l;
   uv[i*2]=a[i]===0?z:x;uv[i*2+1]=a[i]===1?z:y;
   color[k]=TO_LINEAR[c[k]];color[k+1]=TO_LINEAR[c[k+1]];color[k+2]=TO_LINEAR[c[k+2]];
  }
  const out={position,normal,uv,color};
  if(g.u!=null)out.uv=new Float32Array(buffer.slice(base+g.u,base+g.u+n*8));
  if(g.l!=null){const s=new Uint16Array(buffer,base+g.l,n*2);out.uv1=Float32Array.from(s,v=>v/65535);}
  const index=new Uint32Array(buffer.slice(base+g.i,base+g.i+g.ni*4));
  g.arrays=out;g.index=n<65536?Uint16Array.from(index):index;
 }
 return h;
}
// L'éclairage du décor est déjà cuit : les lampes directionnelles du jeu n'y ajoutent rien,
// elles y déposent seulement l'ombre des personnages. Lampe frontale et éclairs restent actifs.
export function bakedLights(chunk){
 const start=chunk.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),end=chunk.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
 if(start<0||end<start)throw Error('Éclairage three.js inattendu');
 const part=chunk.slice(start,end).replace('directLight.color *= ( directLight.visible','pwOmbre *= ( directLight.visible').replace(/RE_Direct\( directLight[^;]*;/,'');
 return 'float pwOmbre = 1.0;\n'+chunk.slice(0,start)+part+chunk.slice(end);
}
const LIGHTS=bakedLights(ShaderChunk.lights_fragment_begin);
// Part de lumière qui reste sous un personnage : ciel ouvert dehors, plafonniers dedans. Jamais du noir.
const reste={value:new Color(.4,.43,.5)};
// Chapitre 1 : grandes variations de teinte (aucune répétition visible) et plaques d'eau sur les sols après la pluie.
function patine(shader,macro,mouille){
 shader.uniforms.pwMacro={value:macro};shader.uniforms.pwMouille={value:mouille};
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vPw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPw=vec4(position,normal.y);');
 shader.fragmentShader=('uniform sampler2D pwMacro;uniform float pwMouille;varying vec4 vPw;float pwEau=0.0;\n'+shader.fragmentShader)
  .replace('#include <map_fragment>',`#include <map_fragment>
{vec3 pwM=texture2D(pwMacro,(abs(vPw.w)>.7?vPw.xz:vec2(vPw.x+vPw.z,vPw.y*.8))*.071).rgb;float pwF=texture2D(pwMacro,vPw.xz*.43+.3).g;
diffuseColor.rgb*=mix(.80,1.19,pwM.g);pwEau=pwMouille*step(.9,vPw.w)*smoothstep(.61,.67,pwM.r+(pwF-.5)*.16);diffuseColor.rgb*=mix(1.0,.46,pwEau);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*mix(1.0,.72,pwMouille),.045,pwEau);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,pwEau*.97));')
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=mix(1.0,2.6,pwEau);');
}
function baked(material,macro=null,mouille=0){
 material.onBeforeCompile=shader=>{shader.uniforms.pwReste=reste;shader.fragmentShader='uniform vec3 pwReste;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>',LIGHTS).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{vec3 pwTeinte=mix(pwReste,vec3(1.0),pwOmbre);reflectedLight.indirectDiffuse *= pwTeinte;reflectedLight.indirectSpecular *= pwTeinte;}');if(macro)patine(shader,macro,mouille);};
 material.customProgramCacheKey=()=>macro?'pw-cuit-patine':'pw-m18-cuit';return material;
}
async function binary(name,root){
 const response=await fetch(new URL(name+'.bin.gz',root));if(!response.ok)throw Error('Décor absent : '+name);
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]!==0x1f)return bytes.buffer;
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export function createM18Rendu(T,root,{compact=false,dossier='m18'}={}){
 const ROOT=DOSSIER[dossier];
 const loader=new T.TextureLoader(),shared=new Map(),zones=new Map(),load=(f,d=ROOT)=>loader.loadAsync(new URL(f,d).href);
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.channel=1;white.needsUpdate=true;const rameaux=new Map();
 const macro=dossier==='m01'?load('mat-macro.webp').then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;return t;}):Promise.resolve(null);
 async function surface(role){
  if(!TILE[role])return null;
  if(!shared.has(role))shared.set(role,Promise.all(['c','r',...(compact?[]:['n'])].map(async k=>{
   const t=await load(`mat-${role}-${k}${compact?'-m':''}.webp`,CHAPITRE1.has(role)?DOSSIER.m01:DOSSIER.m18);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/TILE[role]);t.anisotropy=compact?2:6;if(k==='c')t.colorSpace=T.SRGBColorSpace;return t;
  })).then(([c,r,n])=>({c,r,n})));
  return shared.get(role);
 }
 async function zone(name){
  const group=new T.Group();group.name='Blender / '+name;root.add(group);
  const [buffer,lm,env]=await Promise.all([binary(name,ROOT),load(name+(compact?'-lm-m.webp':'-lm.webp')),load(name+'-env.webp')]),h=readZone(buffer);let triangles=0;
  // Pièces mobiles (vantaux, portillons, cabine) : cuites avec leur zone, rangées chacune dans son groupe.
  const pieces=new Map(),piece=n=>{if(!n)return group;if(!pieces.has(n)){const p=new T.Group();p.name=`${name} / ${n}`;pieces.set(n,p);group.add(p);}return pieces.get(n);};
  lm.channel=1;lm.colorSpace=T.SRGBColorSpace;lm.anisotropy=2;
  env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
  for(const g of h.groups){
   const geometry=new T.BufferGeometry();
   for(const [k,v] of Object.entries(g.arrays))geometry.setAttribute(k,new T.BufferAttribute(v,k.startsWith('uv')?2:3));
   geometry.setIndex(new T.BufferAttribute(g.index,1));
   let material;
   if(g.t==='lueur')material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
   else if(g.t==='image'){const map=await load(`img-${g.img}.webp`);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;material=new T.MeshBasicMaterial({map,color:new T.Color().setScalar(g.eclat??1),transparent:g.alpha,depthWrite:!g.alpha,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});}
   else if(g.t==='feuille'){const f=g.role==='lierre'?'lierre':'feuillage';if(!rameaux.has(f))rameaux.set(f,load(f+'.webp',f==='lierre'?DOSSIER.m01:DOSSIER.m18));const map=await rameaux.get(f);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;material=baked(new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.8,metalness:0,envMap:env,envMapIntensity:h.KE*h.K*.12,lightMap:white,lightMapIntensity:Math.PI*h.K*1.6}));}
   else if(g.t==='verre')material=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:g.o,depthWrite:false,roughness:.06,metalness:0,envMap:env,envMapIntensity:h.KE*1.4,side:T.DoubleSide});
   else{
    const plan=g.t==='plan',maps=await surface(g.role==='peint'?'metal':g.role);
    material=baked(new T.MeshStandardMaterial({vertexColors:true,roughness:g.r*2,metalness:g.m,envMap:env,lightMap:plan?lm:white,lightMapIntensity:Math.PI*h.K}),plan&&g.role!=='eau'?await macro:null,MOUILLES.has(g.role)?h.mouille||0:0);
    // Les métaux reçoivent toute la scène ; les matières mates n'en gardent que le reflet rasant.
    material.envMapIntensity=h.KE*(plan?1:h.K)*(g.m>.3||g.role==='eau'?1:.35);
    if(maps){material.map=maps.c;material.color.setScalar(2);material.roughnessMap=maps.r;if(maps.n&&plan){material.normalMap=maps.n;material.normalScale.setScalar(RELIEF[g.role]??.35);}}
    else material.roughness=g.r;
   }
   const mesh=new T.Mesh(geometry,material);mesh.name=`${name} / ${g.t} ${g.role||''}`;mesh.receiveShadow=g.t==='plan'||g.t==='detail';mesh.castShadow=false;mesh.userData.noWorldShadow=true;
   // Herbe, branches et petit mobilier du campus : aucun plafond à y chercher pendant un saut ou un vol.
   if((dossier==='m18'?name==='ext':g.t==='feuille')&&g.t!=='plan')mesh.userData.noCeilingCollision=true;
   piece(g.part).add(mesh);triangles+=g.ni/3;
  }
  const box=new T.Box3().setFromObject(group),entry={name,group,env,box,KE:h.KE,K:h.K,pieces,triangles};zones.set(name,entry);return entry;
 }
 return {zone,zones,ciel:2,reste:reste.value,dispose(){for(const z of zones.values())z.group.removeFromParent();}};
}
