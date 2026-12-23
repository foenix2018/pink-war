// Ce que l'on peut voir depuis chaque endroit d'un décor, calculé à l'avance (tools/mesure/visibilite.py) : un objet caché par les murs
// n'est plus envoyé à la carte graphique. Portes supposées ouvertes ; hors des endroits connus, tout reste dessiné.
import {lecteur} from './decor-compact.js';
export function lireVisibilite(buffer){
 const d=new DataView(buffer);if(d.getUint32(0,false)!==0x50575631)throw Error('Visibilité illisible');
 const n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,n)));let o=8+n;
 const cles=new Uint32Array(buffer,o,h.vues);o+=h.vues*4;const utiles=new Uint32Array(buffer,o,h.utiles);o+=h.utiles*4;
 const bits=new Uint8Array(buffer,o),vues=new Map(),rang=new Map(),{origine:O,oeil:E,cible:C,no,nc}=h;
 cles.forEach((k,i)=>vues.set(k,i));utiles.forEach((k,i)=>rang.set(k,i+1));   // case 0 : tout ce qui est hors des volumes habités
 // Endroits visibles depuis un point d'une pièce, ou null si ce point n'a pas été calculé.
 function depuis(x,y,z,piece){
  const a=(x-O[0])/E[0]|0,b=(y-O[1])/E[1]|0,c=(z-O[2])/E[2]|0,cle=(i,j,k)=>vues.get(((i*no[1]+j)*no[2]+k)*32+piece);
  let v=cle(a,b,c);if(v===undefined)v=cle(a,b-1,c)??cle(a,b+1,c)??cle(a+1,b,c)??cle(a-1,b,c)??cle(a,b,c+1)??cle(a,b,c-1);
  return v===undefined?null:v;
 }
 const vu=(v,cases)=>{const d=v*h.octets;for(const c of cases)if(bits[d+(c>>3)]&1<<(c&7))return true;return false;};
 const case_=(p,a)=>Math.max(0,Math.min(nc[a]-1,Math.floor((p-O[a])/C[a])));
 // Cases d'un volume.
 function casesBoite(m,M,sortie=new Set()){
  for(let i=case_(m.x,0);i<=case_(M.x,0);i++)for(let j=case_(m.y,1);j<=case_(M.y,1);j++)for(let k=case_(m.z,2);k<=case_(M.z,2);k++)sortie.add(rang.get((i*nc[1]+j)*nc[2]+k)??0);
  return sortie;
 }
 // Cases réellement occupées par les triangles d'un morceau de décor : un long morceau en L ne compte pas ce qu'il entoure.
 function casesMorceau(T,mesh){
  const g=mesh.geometry,lire=lecteur(g),ids=g.index.array,P=[new T.Vector3(),new T.Vector3(),new T.Vector3()],m=new T.Vector3(),M=new T.Vector3(),s=new Set(),v=[-1,0,0,0,0,0];
  for(let t=0;t<ids.length;t+=3){
   for(let q=0;q<3;q++){lire(ids[t+q],P[q]).applyMatrix4(mesh.matrixWorld);if(q){m.min(P[q]);M.max(P[q]);}else{m.copy(P[0]);M.copy(P[0]);}}
   const a=case_(m.x,0),b=case_(m.y,1),c=case_(m.z,2),d=case_(M.x,0),e=case_(M.y,1),f=case_(M.z,2);
   if(a!==v[0]||b!==v[1]||c!==v[2]||d!==v[3]||e!==v[4]||f!==v[5]){v[0]=a;v[1]=b;v[2]=c;v[3]=d;v[4]=e;v[5]=f;casesBoite(m,M,s);}
  }
  return s;
 }
 return {...h,depuis,vu,casesBoite,casesMorceau};
}
export async function chargerVisibilite(url){
 const r=await fetch(url);if(!r.ok)throw Error('Visibilité absente');const o=new Uint8Array(await r.arrayBuffer());
 return lireVisibilite(o[0]===0x1f?await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():o.buffer);
}
// Tri des objets suivis. Un objet caché quitte les calques de la caméra : `visible` reste au jeu, et ses enfants gardent leur propre sort.
// `pieceDe(boite)` : pièce fermée qui contient tout l'objet, ou null ; derrière sa porte close, il n'est pas dessiné non plus.
export function createVisibles(T,donnees,{pieceAt,pieceDe=()=>null}){
 const suivis=[],connus=new WeakSet(),boite=new T.Box3(),point=new T.Vector3(),MARGE=.6;let derniere='',tour=0,vue=null,pieces=null;
 const poser=(e,vrai)=>{if(e.vu===vrai)return;e.vu=vrai;if(vrai)e.o.layers.mask=e.masque;else{e.masque=e.o.layers.mask;e.o.layers.mask=0;}};
 const juger=e=>poser(e,(vue===null||donnees.vu(vue,e.cases))&&(!pieces||e.piece===null||pieces.has(e.piece)));
 function situer(e){
  const {o}=e,m=o.matrixWorld.elements;
  if(o.isSkinnedMesh){point.setFromMatrixPosition(o.skeleton?.bones[0]?.matrixWorld||o.matrixWorld);boite.setFromCenterAndSize(point,point.clone().set(2.6,3.2,2.6));}
  else{
   if(o.isInstancedMesh||o.isBatchedMesh){if(!o.boundingBox)o.computeBoundingBox();boite.copy(o.boundingBox);}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();boite.copy(o.geometry.boundingBox);}
   if(boite.isEmpty()||!Number.isFinite(boite.min.x+boite.max.x+boite.min.y+boite.max.y))return false;boite.applyMatrix4(o.matrixWorld);
  }
  e.piece=pieceDe(boite);boite.expandByScalar(MARGE);e.cases=Uint32Array.from(donnees.casesBoite(boite.min,boite.max));e.x=m[12];e.y=m[13];e.z=m[14];e.r=m[0];return true;
 }
 return {
  suivis,donnees,
  decor(o){connus.add(o);suivis.push({o,cases:Uint32Array.from(donnees.casesMorceau(T,o)),piece:null,vu:true,masque:o.layers.mask,fixe:true});derniere='';},
  // Objets du jeu : ajoutés une fois, puis replacés s'ils ont bougé.
  objet(o){if(connus.has(o))return;connus.add(o);const e={o,piece:null,vu:true,masque:o.layers.mask,os:o.isSkinnedMesh};if(situer(e)){suivis.push(e);derniere='';}},
  suivre(camera,vues){
   const p=camera.getWorldPosition(point),ici=pieceAt(p.x,p.y,p.z),v=ici<0?null:donnees.depuis(p.x,p.y,p.z,ici),cle=(v??'tout')+'|'+(vues?[...vues].sort().join():'');
   if(cle!==derniere){derniere=cle;vue=v;pieces=vues;suivis.forEach(juger);}
   // Un sixième des objets mobiles vérifié à chaque image.
   tour=(tour+1)%6;for(let i=tour;i<suivis.length;i+=6){const e=suivis[i];if(e.fixe)continue;const m=e.o.matrixWorld.elements;if(e.os||Math.abs(m[12]-e.x)+Math.abs(m[13]-e.y)+Math.abs(m[14]-e.z)>.2||Math.abs(m[0]-e.r)>.2){situer(e);juger(e);}}
   return v;
  },
  tout(){if(derniere==='tout')return;derniere='tout';vue=null;pieces=null;for(const e of suivis)poser(e,true);},
 };
}
