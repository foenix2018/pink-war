import {dormAnnexCuts} from './aegis-resident-annex-layout.js?v=1';
import {RD_C_OPENING,validateRDCourMask,clearRDCourIndices} from './aegis-rd-refuge-links.js?v=1';
import {cutRefugeRDGroup} from './aegis-rd-portal.js';
import {collectCampaignLamps} from './planque-lens.js?v=4-campaign';
// Décors calculés dans Blender (chapitre 18 : tools/blender/m18, chapitre 1 : tools/blender/m01, Creuset : tools/blender/creuset) : géométrie, lumière et reflets.
// Surfaces planes : lightmap. Détails : éclairage par sommet. Aucune lampe à calculer en jeu.
// Sommets compacts (16 à 20 octets au lieu de 56) et, sur téléphone, textures ASTC : le niveau 1 occupait 330 Mo de mémoire graphique.
import {ShaderChunk,Color} from './vendor/three.module.min.js';
import {decoupe,morceau,allege,resserre,lecteur} from './decor-compact.js';
import {impactsRapides} from './m01-impacts.js';
import {PILES,fusionnable,fusionner,fondue,pile} from './decor-fusion.js';
// Taille réelle (m) couverte par une répétition de chaque matière photographiée.
const ILE={roche:13,herbe:6.5,gravier:5};   // une île entière : pas large et deux échelles mêlées, sinon le motif se répète
const TILE={sable:2.6,gres:2.8,sol:4.2,beton:3.6,platre:2.6,metal:1.7,asphalte:2.6,herbe:2.2,coffrage:3.8,bois:1.4,parquet:2.6,carreau:2.4,terrazzo:.95,ecorce:1.1,gravier:1.6,
 brique:1.45,brique2:1.7,parpaing:2.2,pierre:2.4,rouille:1.6,tole:1.5,pave:1.8,planche:1.6,mousse:1.4,tissu:.5,
 roche:3.4,refract:1.5,larmee:.8,
 hangar:4.6,voile:4.4,bac:2.2,rivet:1.9,dallec:2,laquep:2.2,volet:2};
const RELIEF={sable:1.1,gres:1.1,sol:.16,beton:.85,platre:.6,metal:.35,asphalte:1.1,herbe:1,coffrage:.9,bois:.4,parquet:.6,carreau:.8,terrazzo:.3,ecorce:1.2,gravier:1,
 brique:1,brique2:1,parpaing:.9,pierre:1.1,rouille:.6,tole:1,pave:1.1,planche:.7,mousse:1,tissu:.5,roche:1.25,refract:1,larmee:.8,
 hangar:.7,voile:.55,bac:.5,rivet:.7,dallec:.8,laquep:.4,volet:.6};
// Matières photographiées rangées avec le chapitre 1 ; les autres sont communes (assets/m18).
const CHAPITRE1=new Set(['brique','brique2','parpaing','pierre','rouille','tole','pave','planche','mousse','tissu']);
const CREUSET=new Set(['roche','refract','larmee']),JANUS=new Set(['hangar','voile','bac','rivet','dallec','laquep','volet']),SABLES=new Set(['sable','gres']);
const MOUILLES=new Set(['asphalte','gravier','pave','sol','beton','hangar']);
const DOSSIER={prison:new URL('./assets/prison-b/',import.meta.url),m21:new URL('./assets/m21/',import.meta.url),montagne:new URL('./assets/montagne/',import.meta.url),m18:new URL('./assets/m18/',import.meta.url),m01:new URL('./assets/m01/',import.meta.url),creuset:new URL('./assets/creuset/',import.meta.url),m02:new URL('./assets/m02/',import.meta.url),planque:new URL('./assets/planque/',import.meta.url),stand:new URL('./assets/stand/',import.meta.url),epilogue:new URL('./assets/epilogue/',import.meta.url),m03:new URL('./assets/m03-nuit/',import.meta.url),vallee:new URL('./assets/vallee/',import.meta.url),'m19-ile':new URL('./assets/m19-ile/',import.meta.url),'m19-citadelle':new URL('./assets/m19-citadelle/',import.meta.url),m08:new URL('./assets/m08-janus/',import.meta.url)};
const dossierDe=role=>SABLES.has(role)?DOSSIER.m21:JANUS.has(role)?DOSSIER.m08:CREUSET.has(role)?DOSSIER.creuset:CHAPITRE1.has(role)?DOSSIER.m01:DOSSIER.m18;
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const matiere=g=>g.role==='peint'?'metal':g.role;
const TO_LINEAR=Float32Array.from({length:256},(_,i)=>linear(i/255));
function entete(buffer){
 const head=new DataView(buffer);if(head.getUint32(0,false)!==0x50573138)throw Error('Décor illisible');
 const size=head.getUint32(4,true);return [JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,size))),8+size];
}
// Lecture en flottants, pour les outils et les tests (tools/blender/…/solides.mjs).
export function readZone(buffer){
 const [h,base]=entete(buffer);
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
  if(g.c2!=null){const s=new Uint8Array(buffer,base+g.c2,n*3);out.vive=Float32Array.from(s,v=>TO_LINEAR[v]);}
  if(g.l!=null){const s=new Uint16Array(buffer,base+g.l,n*2);out.uv1=Float32Array.from(s,v=>v/65535);}
  const index=new Uint32Array(buffer.slice(base+g.i,base+g.i+g.ni*4));
  g.arrays=out;g.index=n<65536?Uint16Array.from(index):index;
 }
 return h;
}
// Lecture du jeu : chaque attribut garde son format d'origine, complété à quatre octets comme l'attend la carte graphique.
export function lireZone(buffer,options){
 const [h,base]=entete(buffer),pw={lo:h.lo,pas:h.ext.map(e=>e/65535)};
 if(options?.rdCour)validateRDCourMask(h);
 for(const [groupId,g] of h.groups.entries()){
  const n=g.nv,p=new Uint16Array(buffer,base+g.p,n*3),q=new Int8Array(buffer,base+g.n,n*3),a=new Uint8Array(buffer,base+g.a,n),c=new Uint8Array(buffer,base+g.c,n*3);
  // teinte : couleur (sRGB) et, dans le quatrième octet, l'axe de projection de la matière.
  const position=new Uint16Array(n*4),normal=new Int8Array(n*4),teinte=new Uint8Array(n*4),out={position,normal,teinte};
  for(let i=0,k=0,j=0;i<n;i++,k+=3,j+=4){
   position[j]=p[k];position[j+1]=p[k+1];position[j+2]=p[k+2];position[j+3]=65535;
   normal[j]=q[k];normal[j+1]=q[k+1];normal[j+2]=q[k+2];
   teinte[j]=c[k];teinte[j+1]=c[k+1];teinte[j+2]=c[k+2];teinte[j+3]=a[i];
  }
  if(g.u!=null)out.uv=new Float32Array(buffer.slice(base+g.u,base+g.u+n*8));
  if(g.c2!=null){const s=new Uint8Array(buffer,base+g.c2,n*3),v=out.vive=new Uint8Array(n*4);for(let i=0;i<n;i++){v[i*4]=s[i*3];v[i*4+1]=s[i*3+1];v[i*4+2]=s[i*3+2];}}
  if(g.l!=null)out.uv1=new Uint16Array(buffer.slice(base+g.l,base+g.l+n*4));
  const index=new Uint32Array(buffer.slice(base+g.i,base+g.i+g.ni*4)),ids=n<65536?Uint16Array.from(index):index;
  const masked=options?.rdCour?clearRDCourIndices(ids,groupId,options.rdC):ids;
  let cut=options?.rdCour&&options.rdC?cutRefugeRDGroup(out,masked,pw,[RD_C_OPENING]):options?.rdPortal?cutRefugeRDGroup(out,masked,pw):{arrays:out,index:masked};
  const annex=options?.residentAnnex?dormAnnexCuts(options.residentAnnex,groupId):[];
  if(annex.length)cut=cutRefugeRDGroup(cut.arrays,cut.index,pw,annex);
  g.arrays=cut.arrays;g.nv=cut.arrays.position.length/4;g.ni=cut.index.length;
  g.morceaux=cut.index.length?(g.part?[cut.index]:decoupe(cut.arrays.position,cut.index,pw,options)):[];
  
 }
 h.groups=h.groups.filter(g=>g.ni>0);h.pw=pw;return h;
}
// Décodage par la carte graphique : position, couleur et coordonnées de la matière (projetée selon l'axe dominant de la face).
const PROJECTION=['MAP_UV','ROUGHNESSMAP_UV','NORMALMAP_UV'].map(n=>`#undef ${n}\n#define ${n} pwUv\n`).join('');
function compacte(material,pw,{projete=false,teinte=true,rugosite=false}={}){
 const avant=material.onBeforeCompile,cle=material.customProgramCacheKey(),lo={value:pw.lo},ext={value:pw.pas.map(v=>v*65535)};
 material.onBeforeCompile=function(shader,renderer){
  avant.call(this,shader,renderer);shader.uniforms.pwLo=lo;shader.uniforms.pwExt=ext;
  shader.vertexShader=`uniform vec3 pwLo;uniform vec3 pwExt;attribute vec4 teinte;${projete?PROJECTION.replace('#undef','\n#undef'):''}
${teinte?'varying vec3 vPwC;':''}
vec3 pwLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
`+shader.vertexShader
   .replace('#include <uv_vertex>',`vec3 pwP=pwLo+position*pwExt;${projete?'float pwA=teinte.w*255.0;vec2 pwUv=vec2(pwA<.5?pwP.z:pwP.x,pwA>.5&&pwA<1.5?pwP.z:pwP.y);':''}
#include <uv_vertex>${teinte?'\nvPwC=pwLin(teinte.rgb);':''}`)
   .replace('#include <begin_vertex>','vec3 transformed=pwP;');
  if(teinte)shader.fragmentShader='varying vec3 vPwC;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vPwC;');
  // Téléphone : la rugosité voyage dans le canal alpha de la couleur, une lecture de texture en moins par point.
  if(rugosite)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=sampledDiffuseColor.a;');
 };
 material.customProgramCacheKey=()=>`${cle}|c${+projete}${+teinte}${+rugosite}`;return material;
}
// L'éclairage du décor est déjà cuit : les lampes directionnelles du jeu n'y ajoutent rien,
// elles y déposent seulement l'ombre des personnages. Lampe frontale et éclairs restent actifs.
export function bakedLights(chunk,{ambiance=true}={}){
 const start=chunk.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),end=chunk.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
 if(start<0||end<start)throw Error('Éclairage three.js inattendu');
 const part=chunk.slice(start,end).replace('directLight.color *= ( directLight.visible','pwOmbre *= ( directLight.visible').replace(/(if \( directLight\.visible \) )?RE_Direct\( directLight[^;]*;/,'');
 // Lampe éteinte ou hors de portée (presque toujours) : son calcul est sauté.
 const lampes=chunk.slice(0,start).replace(/(if \( directLight\.visible \) )?RE_Direct\( directLight/g,'if ( directLight.visible ) RE_Direct( directLight');
 let avant=lampes,apres=chunk.slice(end);
 // Planque : les lampes d'ambiance et les ampoules du jeu n'éclairent que les personnages et les objets vivants.
 if(!ambiance){const p0=avant.indexOf('#if ( NUM_POINT_LIGHTS > 0 )'),h0=apres.indexOf('#if ( NUM_HEMI_LIGHTS > 0 )'),h1=apres.indexOf('#endif',h0);if(p0<0||h0<0||h1<0)throw Error('Éclairage three.js inattendu');avant=avant.slice(0,p0);apres=(apres.slice(0,h0)+apres.slice(h1+6)).replace('getAmbientLightIrradiance( ambientLightColor )','vec3( 0.0 )');}
 return 'float pwOmbre = 1.0;\n'+avant+part+apres;
}
const LIGHTS=bakedLights(ShaderChunk.lights_fragment_begin),SEUL=bakedLights(ShaderChunk.lights_fragment_begin,{ambiance:false});
// Part de lumière qui reste sous un personnage : ciel ouvert dehors, plafonniers dedans. Jamais du noir.
const reste={value:new Color(.4,.43,.5)};
// Teinte de toute la lumière cuite : blanche en temps normal, rouge pendant l'alerte de la planque.
const ambiance={value:new Color(1,1,1)};
// Chapitre 1 : grandes variations de teinte (aucune répétition visible) et plaques d'eau sur les sols après la pluie.
function patine(shader,macro,mouille){
 shader.uniforms.pwMacro={value:macro};shader.uniforms.pwMouille={value:mouille};
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vPw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPw=vec4(pwP,normal.y);');
 shader.fragmentShader=('uniform sampler2D pwMacro;uniform float pwMouille;varying vec4 vPw;float pwEau=0.0;\n'+shader.fragmentShader)
  .replace('#include <map_fragment>',`#include <map_fragment>
{vec3 pwM=texture2D(pwMacro,(abs(vPw.w)>.7?vPw.xz:vec2(vPw.x+vPw.z,vPw.y*.8))*.071).rgb;float pwF=texture2D(pwMacro,vPw.xz*.43+.3).g;
diffuseColor.rgb*=mix(.80,1.19,pwM.g);pwEau=pwMouille*step(.9,vPw.w)*smoothstep(.61,.67,pwM.r+(pwF-.5)*.16);diffuseColor.rgb*=mix(1.0,.46,pwEau);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*mix(1.0,.72,pwMouille),.045,pwEau);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,pwEau*.97));')
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=mix(1.0,2.6,pwEau);');
}
function deuxEchelles(material){
 const avant=material.onBeforeCompile,cle=material.customProgramCacheKey;
 material.onBeforeCompile=(shader,r)=>{avant?.call(material,shader,r);shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','vec4 sampledDiffuseColor=texture2D(map,vMapUv);sampledDiffuseColor.rgb=sqrt(sampledDiffuseColor.rgb*texture2D(map,vMapUv.yx*vec2(.31,-.27)+.37).rgb);diffuseColor*=sampledDiffuseColor;');};
 material.customProgramCacheKey=()=>(cle?.call(material)||'')+'-deux-echelles';
}
function baked(material,macro=null,mouille=0,seul=false){
 material.onBeforeCompile=shader=>{shader.uniforms.pwReste=reste;shader.uniforms.pwAmbiance=ambiance;shader.fragmentShader='uniform vec3 pwReste;uniform vec3 pwAmbiance;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>',seul?SEUL:LIGHTS).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{vec3 pwTeinte=mix(pwReste,vec3(1.0),pwOmbre)*pwAmbiance;reflectedLight.indirectDiffuse *= pwTeinte;reflectedLight.indirectSpecular *= pwTeinte;}');if(macro)patine(shader,macro,mouille);};
 material.customProgramCacheKey=()=>(macro?'pw-cuit-patine':'pw-m18-cuit')+(seul?'-seul':'');return material;
}
// Creuset : la lumière du métal en fusion et du réacteur est cuite à part. `force` la fait trembler, l'éteint ou l'allume.
function vive(material,{texture=null,rapport=1,force}){
 const avant=material.onBeforeCompile,cle=material.customProgramCacheKey();
 material.onBeforeCompile=(shader,renderer)=>{
  avant(shader,renderer);shader.uniforms.pwForce=force;shader.uniforms.pwRapport={value:rapport};
  if(texture){
   shader.uniforms.pwVive={value:texture};
   shader.fragmentShader='uniform sampler2D pwVive;uniform float pwForce;uniform float pwRapport;\n'+shader.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nirradiance+=texture2D(pwVive,vLightMapUv).rgb*lightMapIntensity*pwRapport*pwForce;');
  }else shader.vertexShader='attribute vec4 vive;uniform float pwForce;uniform float pwRapport;\n'+shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvPwC+=pwLin(vive.rgb)*pwRapport*pwForce;');
 };
 material.customProgramCacheKey=()=>cle+(texture?'-vive':'-vive-s');return material;
}
// Métal en fusion : deux couches de la même photographie glissent l'une sur l'autre ; la croûte sombre dérive, le jour passe dessous.
function fusion(T,texture,{clair=false,temps,force}){
 const m=new T.MeshBasicMaterial({map:texture,vertexColors:false,toneMapped:false});
 m.onBeforeCompile=shader=>{
  shader.uniforms.pwTemps=temps;shader.uniforms.pwForce=force;
  shader.fragmentShader='uniform float pwTemps;uniform float pwForce;\n'+shader.fragmentShader.replace('#include <map_fragment>',`{
vec2 pwU=vMapUv;float pwT=pwTemps*${clair?'.085':'.035'};vec2 pwO=vec2(sin(pwU.y*3.1+pwTemps*.21),cos(pwU.x*2.7-pwTemps*.17))*.035;
vec3 pwA=texture2D(map,pwU+pwO-vec2(pwT,0.0)).rgb,pwB=texture2D(map,pwU*1.73+vec2(.37,.11)-pwO.yx-vec2(pwT*1.45,pwT*.12)).rgb;
float pwC=clamp(max(pwA.r,pwB.r)*.62+pwA.r*pwB.r*.75+pwA.g*.5+${clair?'.24':'.02'},0.0,1.3);
float pwR=.88+.12*sin(pwTemps*.9+pwU.x*4.0+pwU.y*2.6);pwC*=pwR;
vec3 pwL=mix(vec3(.018,.007,.005),vec3(.72,.075,.012),smoothstep(.05,.45,pwC));pwL=mix(pwL,vec3(1.0,.36,.05),smoothstep(.40,.85,pwC));pwL=mix(pwL,vec3(1.0,.80,.42),smoothstep(.82,1.25,pwC));
diffuseColor.rgb=mix(pwL*.10+vec3(.012,.008,.007),pwL,clamp(pwForce,0.0,1.0));}`);
 };
 m.customProgramCacheKey=()=>'pw-fusion'+(clair?'-c':'');return m;
}
// Braises et plasma : suivent la même force que la lumière qu'ils portent.
function braise(material,force){
 material.onBeforeCompile=shader=>{shader.uniforms.pwForce=force;shader.fragmentShader='uniform float pwForce;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.05,1.0,clamp(pwForce,0.0,1.0));');};
 material.customProgramCacheKey=()=>'pw-braise';
}
export function decorAssetURL(name,root){
 const url=new URL(name,root);
 // A targeted refuge revision invalidates the changed geometry and its
 // lightmaps (WebP and compressed iPhone ASTC), not other campaign assets.
 if(new URL(root).pathname.endsWith('/assets/planque/')&&/^(couloir|armes|quai|cour|centre|ouest|rue)(?:\.bin\.gz|-lm(?:-m)?\.(?:webp|pwt\.gz))$/.test(name))url.searchParams.set('v',/^cour(?:\.bin\.gz|-lm)/.test(name)?'refuge-repos-3':'refuge-circulation-2');
 if(new URL(root).pathname.endsWith('/assets/montagne/'))url.searchParams.set('v','2');   // relief, rivière et chaînes : images changées ensemble
 return url;
}
// Déclarée ici et non dans `zone` : une fonction créée là-bas retiendrait toute la zone décodée (60 Mo rien qu'au refuge) aussi longtemps que ses sommets.
function rendreCopie(){this.array=null;}
async function binary(name,root){
 const response=await fetch(decorAssetURL(name,root));if(!response.ok)throw Error('Décor absent : '+name);
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes[0]!==0x1f)return bytes.buffer;
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
// Texture ASTC (tools/blender/commun/textures_iphone.py) : envoyée telle quelle à la carte graphique, huit fois plus petite qu'une image décodée.
// `saut` : niveaux de détail laissés de côté, quand l'appareil a déjà manqué de mémoire.
export async function compressee(T,name,root,saut=0){
 const o=new Uint8Array(await binary(name+'.pwt.gz',root)),d=new DataView(o.buffer,o.byteOffset);if(d.getUint32(0,false)!==0x50575431)throw Error('Texture illisible : '+name);
 const w=d.getUint16(4,true),h=d.getUint16(6,true),b=o[8],n=o[9],mips=[];
 for(let i=0,p=12;i<n;i++){const width=Math.max(1,w>>i),height=Math.max(1,h>>i),t=Math.ceil(width/b)*Math.ceil(height/b)*16;mips.push({data:o.subarray(p,p+t),width,height});p+=t;}
 mips.splice(0,Math.min(saut,n-1));
 const t=new T.CompressedTexture(mips,mips[0].width,mips[0].height,{4:T.RGBA_ASTC_4x4_Format,5:T.RGBA_ASTC_5x5_Format,6:T.RGBA_ASTC_6x6_Format,8:T.RGBA_ASTC_8x8_Format}[b],T.UnsignedByteType);
 t.colorSpace=o[10]?T.SRGBColorSpace:T.NoColorSpace;t.magFilter=T.LinearFilter;t.minFilter=mips.length>1?T.LinearMipmapLinearFilter:T.LinearFilter;t.needsUpdate=true;
 t.onUpdate=()=>{t.mipmaps=[];};return t;                 // une fois chez la carte graphique, la copie du processeur est rendue
}
const souffler=()=>new Promise(r=>setTimeout(r,0));
// `niveaux` : chaque morceau garde deux listes de triangles plus légères, choisies par `eloigner` selon sa distance.
// Panorama compressé du téléphone : un seul par ciel, quel que soit le nom demandé (ciel, ciel-m, ciel-1k, ciel-n…).
export const cielTelephone=fichier=>fichier.replace(/-(m|1k)$/,'')+'-m';
export function createM18Rendu(T,root,{compact=false,dossier='m18',renderer=null,economie=false,niveaux=false,fusion:fusion_=false,rdPortal=false,rdC=false,geometryFiles=null,onRefugeAsset=null,residentAnnex=false}={}){
 const seul=dossier==='planque'||dossier==='stand',ile=dossier==='m19-ile',pas=r=>ile&&ILE[r]||(seul&&r==='larmee'?1.3:TILE[r]),ROOT=DOSSIER[dossier],astc=compact&&!!renderer?.isWebGLRenderer&&renderer.extensions.has('WEBGL_compressed_texture_astc'),saut=economie?1:0;
 // Only the refuge opts in; all campaign callers get exactly their original
 // promises, with no tracking, timing or loading changes.
 const observer=dossier==='planque'&&typeof onRefugeAsset==='function'?onRefugeAsset:null;
 const track=(promise,name)=>observer?promise.then(result=>{try{observer({name,ok:true});}catch{}return result;},error=>{try{observer({name,ok:false});}catch{}throw error;}):promise;
 const petite=(f,d=ROOT)=>track(compressee(T,f,d,saut),f+'.pwt.gz');
 // Pile de matières du lieu : chargée une fois, partagée par toutes les pièces.
 const roles=astc&&fusion_&&PILES[dossier]||null;let pileMaps=null;
 const empiler=()=>pileMaps??=Promise.all(roles.map(r=>petite(`mat-${r}-m`,dossierDe(r)))).then(L=>pile(T,L));
 const loader=new T.TextureLoader(),shared=new Map(),zones=new Map(),load=(f,d=ROOT)=>track(loader.loadAsync(decorAssetURL(f,d).href),f);
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.channel=1;white.needsUpdate=true;const rameaux=new Map();
 const macro=dossier!=='m18'?(astc?petite('mat-macro',DOSSIER.m01):load('mat-macro.webp',DOSSIER.m01)).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;return t;}):Promise.resolve(null);
 async function surface(role){
  if(!TILE[role])return null;
  const d=dossierDe(role),regler=t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/pas(role));t.anisotropy=compact?2:6;return t;};
  if(!shared.has(role))shared.set(role,astc?petite(`mat-${role}-m`,d).then(c=>({c:regler(c),alpha:true})):Promise.all(['c','r',...(compact?[]:['n'])].map(async k=>{
   const t=regler(await load(`mat-${role}-${k}${compact?'-m':''}.webp`,d));if(k==='c')t.colorSpace=T.SRGBColorSpace;return t;
  })).then(([c,r,n])=>({c,r,n})));
  return shared.get(role);
 }
 const temps={value:0},constante={value:1},motif=f=>{const d=/^(caillebotis|lave)/.test(f)?DOSSIER.creuset:ROOT;if(!shared.has(f))shared.set(f,(astc?petite(f,d):load(f+'.webp',d)).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:6;t.colorSpace=T.SRGBColorSpace;return t;}));return shared.get(f);};
 // Affiches, écrans et photos : une seule texture par image, partagée entre les zones.
 const images=new Map(),image=n=>{if(!images.has(n))images.set(n,(astc?petite('img-'+n):load(`img-${n}.webp`)).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}));return images.get(n);};
 async function zone(name){
  const group=new T.Group();group.name='Blender / '+name;root.add(group);
  const lumiere=s=>astc?petite(name+s+'-m'):load(name+s+(compact?'-m.webp':'.webp'));
  const [buffer,lm,env]=await Promise.all([track(binary(geometryFiles?.[name]??(name+(rdPortal&&dossier==='planque'&&['cour','grotte'].includes(name)?'-rd':'')+'.bin.gz'),ROOT),name+' · géométrie'),lumiere('-lm'),astc?petite(name+'-env-m'):load(name+'-env.webp')]),h=lireZone(buffer,{...(rdPortal&&dossier==='planque'&&name==='cour'?{rdCour:true,rdC}:{}),...(residentAnnex&&dossier==='planque'?{residentAnnex:name}:{})});let triangles=0;
  // Lumière vive : seconde lightmap, chargée seulement si la zone en porte une.
  const force={value:1},lv=h.KV?await lumiere('-lv'):null;if(lv){lv.channel=1;lv.colorSpace=T.SRGBColorSpace;lv.anisotropy=2;}
  // Pièces mobiles (vantaux, portillons, cabine) : cuites avec leur zone, rangées chacune dans son groupe.
  const pieces=new Map(),piece=n=>{if(!n)return group;if(!pieces.has(n)){const p=new T.Group();p.name=`${name} / ${n}`;pieces.set(n,p);group.add(p);}return pieces.get(n);};
  lm.channel=1;lm.colorSpace=T.SRGBColorSpace;lm.anisotropy=2;
  env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
  // Téléphone : toutes les matières photographiées de la pièce en un seul matériau.
  const fondus=roles&&!lv?h.groups.filter(g=>fusionnable(g)&&(!TILE[matiere(g)]||roles.includes(matiere(g)))):[];
  if(fondus.length){
   const maps=await empiler(),grain=await macro,fiche=g=>{const r=matiere(g),plan=g.t==='plan',photo=!!TILE[r];
    return [photo?roles.indexOf(r):0,photo?1/pas(r):1,g.r,g.m,(plan?1:h.K)*(g.m>.3?1:.35),plan&&MOUILLES.has(g.role)?h.mouille||0:0,+photo,0];};
   for(const lot of fusionner(fondus,h.pw,fiche,{niveaux})){
    const plan=lot.t==='plan',material=fondue(baked(new T.MeshStandardMaterial({roughness:1,metalness:1,envMap:env,envMapIntensity:h.KE,lightMap:plan?lm:white,lightMapIntensity:Math.PI*h.K,side:dossier==='planque'&&plan?T.DoubleSide:T.FrontSide}),plan?grain:null,0,seul),{pw:h.pw,fiches:lot.fiches,maps});
    for(const {attributs:A,index,legers} of lot.morceaux){
     const attributs={};for(const [k,v] of Object.entries(A)){const a=attributs[k]=new T.BufferAttribute(v,k==='uv1'?2:4,true);if(k!=='position')a.onUpload(rendreCopie);}
     const mesh=new T.Mesh(morceau(T,attributs,index,h.pw),material);mesh.name=`${name} / ${lot.t} fondu`;mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData.noWorldShadow=true;
     if(legers){if(legers[0].length<index.length*.8)mesh.geometry.userData.entier=mesh.geometry.index;mesh.userData.niveaux=[mesh.geometry.index,...legers.map(a=>new T.BufferAttribute(a,1))];}
     impactsRapides(T,mesh);piece(lot.part).add(mesh);triangles+=index.length/3;
    }
   }
   h.groups=h.groups.filter(g=>!fondus.includes(g));for(const g of fondus){delete g.arrays;delete g.morceaux;}fondus.length=0;
  }
  for(const g of h.groups){
   // Téléphone : les sommets distants de moins de 5 mm n'en font qu'un, un quart de mémoire en moins sans différence à l'œil.
   if(compact&&g.t==='detail'){const f=allege(g.arrays.position,g.arrays.normal,h.pw,{maille:.005,fil:.002,barre:.002}),r=resserre(g.arrays,g.morceaux.map(f).filter(i=>i.length),g.nv);g.arrays=r.attributs;g.morceaux=r.morceaux;}
   // Matière projetée, sauf si le modèle porte ses propres coordonnées. Les normales ne servent qu'aux surfaces éclairées.
   const attributs={},projete=g.u==null;let material,teinte=true,rugosite=false;
   if(g.t==='lueur'){material=new T.MeshBasicMaterial({toneMapped:false});if(g.vif)braise(material,force);}
   else if(g.t==='image'){const map=await image(g.img);teinte=false;material=new T.MeshBasicMaterial({map,color:new T.Color().setScalar(g.eclat??1),transparent:g.alpha,depthWrite:!g.alpha,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});}
   else if(g.t==='feuille'){const f={lierre:'lierre',fleur:'fleur'}[g.role]||'feuillage',d={lierre:DOSSIER.m01,fleur:DOSSIER.planque}[f]||DOSSIER.m18;if(!rameaux.has(f))rameaux.set(f,astc?petite(f,d):load(f+'.webp',d));const map=await rameaux.get(f);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;material=baked(new T.MeshStandardMaterial({map,alphaTest:.42,side:T.DoubleSide,roughness:.8,metalness:0,envMap:env,envMapIntensity:h.KE*h.K*.12,lightMap:white,lightMapIntensity:Math.PI*h.K*1.6}),null,0,seul);}
   else if(g.t==='lave'){teinte=false;material=fusion(T,await motif(compact?'lave-m':'lave'),{clair:/^laveb/.test(g.n),temps,force:g.fixe?constante:force});}
   else if(g.t==='caillebotis'){const map=await motif('caillebotis');material=baked(new T.MeshStandardMaterial({map,alphaTest:.38,side:T.DoubleSide,roughness:.6,metalness:g.m,envMap:env,envMapIntensity:h.KE*h.K*(dossier==='m19-citadelle'?.2:1),lightMap:white,lightMapIntensity:Math.PI*h.K}),null,0,seul);if(lv)vive(material,{rapport:h.KV/h.K,force});}
   // Flaque : film d'eau posé sur le sol cuit, qui se voit au travers ; elle ne renvoie que le reflet de la scène.
   else if(g.flaque)material=new T.MeshStandardMaterial({transparent:true,opacity:g.o,depthWrite:false,roughness:.05,metalness:0,envMap:env,envMapIntensity:h.KE*(g.o>.4?2.2:1),polygonOffset:true,polygonOffsetFactor:-1});
   else if(g.t==='verre')material=new T.MeshStandardMaterial({transparent:true,opacity:g.o,depthWrite:false,roughness:.06,metalness:0,envMap:env,envMapIntensity:h.KE*1.4,side:T.DoubleSide});
   else{
    const plan=g.t==='plan',maps=await surface(g.role==='peint'?'metal':g.role);
    material=baked(new T.MeshStandardMaterial({roughness:g.r*2,metalness:g.m,envMap:env,lightMap:plan?lm:white,lightMapIntensity:Math.PI*h.K,side:dossier==='planque'&&(plan||['platre','beton','coffrage','brique','brique2','parpaing'].includes(g.role))?T.DoubleSide:T.FrontSide}),plan&&g.role!=='eau'?await macro:null,MOUILLES.has(g.role)?h.mouille||0:0,seul);
    // Les métaux reçoivent toute la scène ; les matières mates n'en gardent que le reflet rasant.
    material.envMapIntensity=h.KE*(plan?1:h.K)*(g.m>.3||g.role==='eau'?1:.35);
    if(maps){material.map=maps.c;material.color.setScalar(2);if(maps.alpha)rugosite=true;else material.roughnessMap=maps.r;if(maps.n&&(plan||g.role==='roche'||SABLES.has(g.role))){material.normalMap=maps.n;material.normalScale.setScalar(seul&&g.role==='larmee'?1.6:RELIEF[g.role]??.35);}}
    else material.roughness=g.r;
    if(lv)vive(material,{texture:plan?lv:null,rapport:h.KV/h.K,force});
   }
   compacte(material,h.pw,{projete:projete&&!!material.map,teinte,rugosite});
   if((ile&&ILE[matiere(g)]||g.role==='sable'||dossier==='prison'&&g.role==='roche')&&material.map)deuxEchelles(material);
   for(const [k,v] of Object.entries(g.arrays)){
    if(k==='normal'&&material.isMeshBasicMaterial||k==='uv1'&&g.t!=='plan'||k==='uv'&&!material.map)continue;
    const a=attributs[k]=new T.BufferAttribute(v,k.startsWith('uv')?2:4,k!=='uv');
    if(k!=='position')a.onUpload(rendreCopie);      // seules les positions servent encore au processeur
   }
   const legers=niveaux&&(g.t==='detail'||g.t==='verre')?[allege(g.arrays.position,g.arrays.normal,h.pw,{maille:.035}),allege(g.arrays.position,g.arrays.normal,h.pw,{maille:.08,fil:.015,barre:.024})]:null;
   for(const index of g.morceaux){
    const mesh=new T.Mesh(morceau(T,attributs,index,h.pw),material);mesh.name=`${name} / ${g.t} ${g.role||''}`;mesh.receiveShadow=g.t==='plan'||g.t==='detail'||g.t==='caillebotis';mesh.castShadow=false;mesh.userData.noWorldShadow=true;
    // Herbe, branches et petit mobilier du campus : aucun plafond à y chercher pendant un saut ou un vol.
    if((dossier==='m18'?name==='ext':g.t==='feuille')&&g.t!=='plan'||g.flaque)mesh.userData.noCeilingCollision=true;
    if(g.flaque){mesh.userData.noProjectileContact=true;mesh.raycast=()=>{};mesh.renderOrder=-1;}
    if(legers&&index.length>900){const L=legers.map(f=>f(index));if(L[0].length<index.length*.8)mesh.geometry.userData.entier=mesh.geometry.index;mesh.userData.niveaux=[mesh.geometry.index,...L.map(a=>new T.BufferAttribute(a,1))];}
    if(g.t==='image')mesh.userData.img=g.img;
    impactsRapides(T,mesh);piece(g.part).add(mesh);
   }
   triangles+=g.ni/3;delete g.arrays;delete g.morceaux;
  }
  if(dossier!=='planque')try{group.campaignOpticalLamps=collectCampaignLamps({group},lecteur);}catch(error){console.warn('Décor / halos ignorés',error);}
  const box=new T.Box3().setFromObject(group),entry={name,group,env,box,KE:h.KE,K:h.K,pieces,triangles,force};zones.set(name,entry);return entry;
 }
 // Choix du niveau de chaque morceau : entier de près, sans arrondis au-delà de `pres` mètres, silhouette au-delà de `loin`. `force` impose un niveau.
 function eloigner(point,{pres=6,loin=18,force=-1}={}){
  for(const z of zones.values()){
   if(!z.group.visible)continue;z.fins??=(()=>{const L=[];z.group.traverse(o=>{if(o.userData.niveaux)L.push(o);});return L;})();
   for(const o of z.fins){const g=o.geometry,d=force>=0?0:g.boundingBox.distanceToPoint(point),i=o.userData.niveaux[force>=0?force:d<pres?0:d<loin?1:2];if(g.index!==i)g.setIndex(i);}
  }
 }
 // Ciel lu directement dans son panorama. Le fond de three.js en refaisait un cube six fois plus lourd.
 async function poserCiel(scene,{fichier='ciel',intensite=2,dossier:lieu}={}){
  const d=DOSSIER[lieu]||ROOT;
  const t=astc?await petite(cielTelephone(fichier),d):await load(fichier+'.webp',d);t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;
  const dome=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({name:'Ciel',uniforms:{ciel:{value:t},force:{value:intensite}},side:T.BackSide,depthTest:false,depthWrite:false,toneMapped:false,
   vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.0)).xyww;}',
   fragmentShader:`uniform sampler2D ciel;uniform float force;varying vec3 vDir;
void main(){vec3 d=normalize(vDir);gl_FragColor=vec4(texture2D(ciel,vec2(atan(d.z,d.x)*.15915494309189535+.5,asin(clamp(d.y,-1.0,1.0))*.3183098861837907+.5)).rgb*force,1.0);
#include <colorspace_fragment>
}`}));
  dome.name='Ciel / sky';dome.frustumCulled=false;dome.renderOrder=-1000;dome.raycast=()=>{};Object.assign(dome.userData,{noWorldShadow:true,noProjectileContact:true,noCeilingCollision:true});scene.add(dome);return dome;
 }
 // Dessine une zone, seule, dans un coin de deux points : ses programmes, textures et sommets partent vers la carte graphique.
 // En jeu, à appeler juste avant l'image normale, qui recouvre ce coin.
 function chauffer(id,{renderer:r=renderer,scene,camera}={}){
  if(!r?.isWebGLRenderer)return false;
  const tous=[...zones.values()].map(z=>z.group),vus=tous.map(g=>g.visible),g=zones.get(id).group,hors=[];
  const vue=r.getViewport(new T.Vector4()),coin=r.getScissor(new T.Vector4()),coupe=r.getScissorTest();
  for(const q of tous)q.visible=q===g;
  g.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;hors.push(o);}});
  r.setScissorTest(true);r.setScissor(0,0,2,2);r.setViewport(0,0,2,2);
  try{r.render(scene,camera);r.getContext().flush();}
  finally{r.setViewport(vue);r.setScissor(coin);r.setScissorTest(coupe);tous.forEach((q,k)=>{q.visible=vus[k];});for(const o of hors)o.frustumCulled=true;}
  return true;
 }
 // Pendant l'écran de chargement : une zone à la fois. D'un seul bloc (900 objets, 80 programmes), l'iPhone perdait l'affichage.
 async function prechauffer({etape,ids=[...zones.keys()],...options}={}){
  let fait=false;
  for(let i=0;i<ids.length;i++){fait=chauffer(ids[i],options);if(!fait)return false;etape?.(i+1,ids.length);await souffler();}
  return fait;
 }
 return {zone,zones,eloigner,ciel:2,astc,poserCiel,chauffer,prechauffer,reste:reste.value,ambiance:ambiance.value,temps,dispose(){for(const z of zones.values())z.group.removeFromParent();}};
}
