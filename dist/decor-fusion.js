// Téléphone : une pièce cuite n'est plus dessinée matière par matière. Les photographies de matières sont empilées dans une seule texture
// et chaque sommet porte le numéro de la sienne : quarante à soixante dessins par pièce deviennent cinq à dix, pour la même image.
import {allege,decoupe,morceau,resserre} from './decor-compact.js';
// Matières de chaque lieu, dans l'ordre de la pile (tests/519 vérifie qu'aucune ne manque).
export const PILES=Object.freeze({
 planque:['beton','brique','carreau','coffrage','ecorce','gravier','herbe','larmee','metal','mousse','parpaing','pave','planche','platre','roche','rouille','sol','tissu','tole'],
 m03:['asphalte','beton','bois','brique','coffrage','larmee','metal','parpaing','pierre','planche','platre','rouille','sol','tissu','tole'],
 'm19-citadelle':['beton','brique','coffrage','gravier','larmee','metal','planche','refract','roche','rouille','sol','tole'],
 m08:['bac','coffrage','dallec','hangar','laquep','larmee','metal','rivet','tole','voile','volet'],
 prison:['brique','coffrage','dallec','gravier','laquep','metal','planche','roche','rouille','tissu','tole','voile'],
 stand:['brique','coffrage','gravier','larmee','metal','mousse','rouille','sol','tissu','tole'],
});
export const fusionnable=g=>(g.t==='plan'||g.t==='detail')&&!g.flaque&&g.role!=='eau'&&g.u==null;
// Empile des textures ASTC de même taille : chaque niveau de détail contient toutes les couches bout à bout.
export function pile(T,textures){
 const a=textures[0],mips=a.mipmaps.map((m,i)=>{const t=m.data.length,data=new Uint8Array(t*textures.length);
  textures.forEach((q,k)=>{const n=q.mipmaps[i];if(!n||n.data.length!==t)throw Error('Matières de tailles différentes');data.set(n.data,k*t);});return {data,width:m.width,height:m.height};});
 const t=new T.CompressedArrayTexture(mips,a.image.width,a.image.height,textures.length,a.format,a.type);
 t.colorSpace=a.colorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=mips.length>1?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=2;t.needsUpdate=true;
 t.onUpdate=()=>{t.mipmaps=[];};return t;
}
// Réunit les groupes d'une pièce : un lot de surfaces planes et un lot de détails par pièce mobile. `fiche(g)` donne la ligne de réglages du groupe.
export function fusionner(groupes,pw,fiche,{max=7000,mini=6,niveaux=false}={}){
 const lots=new Map();
 for(const g of groupes){
  const cle=g.t+'|'+(g.part||''),lot=lots.get(cle)||lots.set(cle,{t:g.t,part:g.part,fiches:[],textes:[],G:[]}).get(cle);
  let a=g.arrays,m=g.morceaux;
  if(g.t==='detail'){const f=allege(a.position,a.normal,{pas:pw.pas},{maille:.005,fil:.002,barre:.002}),r=resserre(a,m.map(f).filter(i=>i.length),g.nv);a=r.attributs;m=r.morceaux;}
  const ligne=fiche(g),texte=ligne.join();let k=lot.textes.indexOf(texte);if(k<0){k=lot.textes.push(texte)-1;lot.fiches.push(ligne);}
  if(k>62)throw Error('Trop de matières dans une pièce');
  lot.G.push({a,m,k});
 }
 for(const lot of lots.values()){
  const n=lot.G.reduce((s,q)=>s+q.a.position.length/4,0),ni=lot.G.reduce((s,q)=>s+q.m.reduce((t,i)=>t+i.length,0),0),out={position:new Uint16Array(n*4),normal:new Int8Array(n*4),teinte:new Uint8Array(n*4)};
  if(lot.t==='plan')out.uv1=new Uint16Array(n*2);
  const index=new Uint32Array(ni),classe=new Uint8Array(n);let v=0,o=0;
  for(const {a,m,k} of lot.G){
   const c=a.position.length/4;out.position.set(a.position,v*4);out.normal.set(a.normal,v*4);out.teinte.set(a.teinte,v*4);if(out.uv1)out.uv1.set(a.uv1,v*2);
   for(let i=0;i<c;i++){out.teinte[(v+i)*4+3]+=k*4;classe[v+i]=k;}
   for(const ids of m)for(let i=0;i<ids.length;i++)index[o++]=ids[i]+v;
   v+=c;
  }
  // Chaque morceau garde ses propres sommets : index courts, et rien d'inutile à envoyer.
  lot.morceaux=decoupe(out.position,index,pw,{max,mini}).map(ids=>{
   const r=resserre({...out,classe},[ids],n),{classe:q,...attributs}=r.attributs,entier=r.morceaux[0];
   const L=niveaux&&lot.t==='detail'&&entier.length>900?[{maille:.035},{maille:.08,fil:.015,barre:.024}].map(p=>allege(attributs.position,attributs.normal,{pas:pw.pas},{...p,classe:q})(entier)):null;
   return {attributs,index:entier,legers:L};
  });
  delete lot.G;delete lot.textes;
 }
 return [...lots.values()];
}
// Un seul programme pour tout le décor. Ligne de réglages : couche, 1/taille, rugosité, métal | reflets, humidité, photographie (0 ou 1), libre.
export function fondue(material,{pw,fiches,maps}){
 const avant=material.onBeforeCompile,cle=material.customProgramCacheKey(),lo={value:pw.lo},ext={value:pw.pas.map(v=>v*65535)},N=64,table=new Float32Array(N*8);fiches.forEach((f,i)=>table.set(f,i*8));
 const fiche={value:table},pileMaps={value:maps};
 material.onBeforeCompile=function(shader,renderer){
  avant.call(this,shader,renderer);Object.assign(shader.uniforms,{pwLo:lo,pwExt:ext,pwFiche:fiche,pwMaps:pileMaps});
  shader.vertexShader=`uniform vec3 pwLo;uniform vec3 pwExt;uniform vec4 pwFiche[${N*2}];attribute vec4 teinte;varying vec3 vPwC;varying vec3 vPwU;varying vec4 vPwR;varying vec2 vPwE;
vec3 pwLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}
`+shader.vertexShader
   .replace('#include <uv_vertex>',`vec3 pwP=pwLo+position*pwExt;int pwW=int(teinte.w*255.0+.5),pwK=pwW>>2,pwA=pwW&3;vec4 pwF=pwFiche[pwK*2],pwG=pwFiche[pwK*2+1];
vPwU=vec3(vec2(pwA==0?pwP.z:pwP.x,pwA==1?pwP.z:pwP.y)*pwF.y,pwF.x);vPwR=vec4(pwF.zw,pwG.x,pwG.z);vPwE=pwG.yw;vPwC=pwLin(teinte.rgb);
#include <uv_vertex>`)
   .replace('#include <begin_vertex>','vec3 transformed=pwP;');
  shader.fragmentShader='uniform mediump sampler2DArray pwMaps;varying vec3 vPwC;varying vec3 vPwU;varying vec4 vPwR;varying vec2 vPwE;\n'+shader.fragmentShader
   .replace('uniform float pwMouille;','\n#define pwMouille vPwE.x\n')
   .replace('#include <map_fragment>','vec4 pwS=mix(vec4(.5),texture(pwMaps,vPwU),vPwR.w);diffuseColor.rgb*=2.0*pwS.rgb;')
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vPwC;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*2.0*vPwR.x*pwS.a;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vPwR.y;')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\niblIrradiance*=vPwR.z;radiance*=vPwR.z;');
 };
 material.customProgramCacheKey=()=>cle+'|fondue';return material;
}
export {morceau};
