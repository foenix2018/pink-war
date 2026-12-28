import {releaseM17ColdCache} from './m17-cold-cache.js';
import {batchStaticGeometry} from './static-geometry-batch.js';
import {isEparsMirrorSource} from './m17-wet-mirror.js?v=pw-water-1';
import {attachFreightRearWalls} from './m17-fret-back-walls.js?v=2';
import {STRUCTURAL_METAL,mapM17StructuralMetal,createM17StructuralSky} from './m17-structural-metal.js?v=2';
import {STREET_PAVE_CHARTS,mapM17StreetPaving} from './m17-street-surfaces.js?v=1';
import {CHURCH_ATLAS_NAMES,churchUVGeometry} from './m17-church-surfaces.js?v=1';
import {applyM17FacadePatina} from './m17-facade-patina.js';
import {attachM17Runoff} from './m17-runoff-detail.js';
import {rippleNormalMap} from './water-detail.js';
// Niveau 17 · décors Blender des neuf zones (d'après la planche « Le soulèvement des hommes »).
// Les modèles sont construits par art/m17/build.py ; une maille par matériau et par zone.
// Le plan (collisions, emprises) est synchrone ; les modèles se chargent autour du joueur.
import {PERIMETER} from './m17-perimeter-data.js?v=vesper-remparts-1';
import {ZONES} from './m17-zones-data.js?v=estrade-aegis-17-1';
import {attachBarrageGlints} from './m17-wet-street.js?v=m17-helix-5';
import {createEparsMirror} from './m17-wet-mirror.js?v=pw-water-1';
import {createEparsContacts,ATELIERS_CONTACTS,createAegisShadows,createAbriShadows,createRelaisShadows,createFretShadows,createOrdreShadows,createResistanceShadows,createHelixShadows} from './m17-epars-contact.js?v=m17-helix-5';
import {REFINEMENT} from './m17-refinement-data.js?v=densite-1';
const refinements=new Map(REFINEMENT.map(z=>[z.zone,z]));
import {fetchPinkBinary} from './pink-binary-payload.js';

const H=22,LINK=7,REACH=36,WALL=6;
export {PERIMETER};
export function perimeterColliders(y){
 return PERIMETER.flatMap(section=>section.colliders.map((p,i)=>({id:'m17-rempart-'+section.key+'-'+i,kind:p.kind,x:p.x,z:p.z,y:y+p.y,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.10})));
}
const EXIT_DIR={front:[0,1],right:[1,0],left:[-1,0]};

// Emprise d'une zone construite : son secteur, ses fronts bâtis, et la rue qui mène à la suivante.
function footprints(z){
 const [cx,cz]=z.center,[fx,fz]=z.forward,rx=-fz,rz=fx,out=[{x1:cx-H-WALL,x2:cx+H+WALL,z1:cz-H-WALL,z2:cz+H+WALL}];
 const e=EXIT_DIR[z.exit];
 if(e){
  const dx=rx*e[0]+fx*e[1],dz=rz*e[0]+fz*e[1],a=H,b=H+(z.link??REACH),w=LINK+WALL;
  const xs=[cx+dx*a,cx+dx*b],zs=[cz+dz*a,cz+dz*b];
  out.push(Math.abs(dx)>.5?{x1:Math.min(...xs),x2:Math.max(...xs),z1:cz-w,z2:cz+w}:{x1:cx-w,x2:cx+w,z1:Math.min(...zs),z2:Math.max(...zs)});
 }
 return out;
}
const AREAS=ZONES.map(z=>({zone:z.zone,sector:z.sector,rects:footprints(z)}));
export const BUILT_SECTORS=ZONES.map(z=>z.sector);
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function eparsHazeWeight(x,z){
 return smooth(100,115,z)*(1-smooth(139,153,z))*(1-smooth(8,18,Math.abs(x+145)));
}
export function zoneAt(x,z){for(const a of AREAS)if(a.rects[0].x1+WALL<=x&&x<=a.rects[0].x2-WALL&&a.rects[0].z1+WALL<=z&&z<=a.rects[0].z2-WALL)return a.zone;return 0;}
/** Vrai si le point appartient au décor d'une zone reconstruite : l'ancien décor y est retiré. */
export function zoneOwns(x,z){for(const a of AREAS)for(const r of a.rects)if(x>=r.x1&&x<=r.x2&&z>=r.z1&&z<=r.z2)return true;return false;}
/** Collisions des zones, au format du plan de niveau (même géométrie que le modèle). */
export function zoneColliders(floorY){
 const out=[];
 for(const z of ZONES)z.colliders.forEach((c,i)=>out.push({id:'m17-zone'+z.zone+'-'+i,kind:c.kind,x:c.x,z:c.z,y:floorY+c.y,hx:c.w/2,hz:c.d/2,height:c.h,navPad:.12}));
  for(const z of REFINEMENT)for(const [i,c] of (z.colliders??[]).entries())out.push({id:'m17-detail'+z.zone+'-'+i,kind:c.kind,x:c.x,z:c.z,y:floorY+c.y,hx:c.w/2,hz:c.d/2,height:c.h,navPad:.12});
 return out;
}

/** Masque l'ancien décor dans l'emprise des zones construites (maillages et instances). */
export function retireLegacyInZones(T,root,keep,{compactInstances=false}={}){
 root.updateMatrixWorld(true);
 const box=new T.Box3(),c=new T.Vector3(),m=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0),p=new T.Vector3(),color=new T.Color();
 let meshes=0,instances=0;
 (function walk(o){
  if(keep(o))return;
  if(o.isInstancedMesh){
   const pack=compactInstances&&!o.morphTexture;
   let changed=false,out=0;
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);
    if(zoneOwns(p.x,p.z)){
     if(!pack)o.setMatrixAt(i,zero);
     changed=true;instances++;continue;
    }
    if(pack&&out!==i){
     o.setMatrixAt(out,m);
     if(o.instanceColor){o.getColorAt(i,color);o.setColorAt(out,color);}
    }
    out++;
   }
   if(changed){
    if(pack){o.count=out;if(out===0)o.visible=false;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
    o.instanceMatrix.needsUpdate=true;if(o.count>0)o.computeBoundingSphere?.();
   }
  }else if(o.isMesh){
   box.setFromObject(o);box.getCenter(c);
   if(box.max.x-box.min.x<120&&box.max.z-box.min.z<120&&zoneOwns(c.x,c.z)){o.visible=false;meshes++;}
  }
  for(const child of o.children)walk(child);
 })(root);
 return {meshes,instances};
}

// Finitions : cartes CC0 et teintes par nom de matériau Blender.
const SETS={
 pierre:'./assets/m17/sandstone_blocks_08',paves:'./assets/m17/cobblestone_floor_03',bois:'./assets/m17/wood_planks_dirt',
 marbre:'./assets/m17/marble_01',trottoir:'./assets/cc0-m17/pavement_05',
 eparsPierre:'./assets/m17/epars-pierre',eparsBeton:'./assets/m17/epars-beton',
 rempart:'./assets/m17/vesper-rempart',asphalteHelix:'./assets/m17/helix-asphalte',
 garance:'./assets/m17/atelier-garance',chanvre:'./assets/m17/atelier-chanvre',
 metalCaisse:'./assets/cc0/rusty_painted_metal',abriLinge:'./assets/m17/abri-linge',zincAegis:'./assets/m17/aegis-zinc',
 brique:'./assets/m17/red_brick_03',beton:'./assets/m17/concrete_floor_worn_001',
};
const FINISH={
 'Reprise pierre ORDRE':{set:'paves',color:0x9a8d7e,rough:.69,repeat:1.04,env:.72},
 'Reprise sombre ORDRE':{set:'paves',color:0x5b5f65,rough:.61,repeat:1.02,env:.77},
 'Peinture calcaire ORDRE':{set:'beton',color:0xa69b85,rough:.84,repeat:1.9,env:.27},
 'Béton sombre ORDRE':{set:'beton',color:0x898891,rough:.91,repeat:1.04,env:.48},
 'Pochoir contrôlé ORDRE':{atlas:true,path:'./assets/m17/carrefour-pochoir.webp',cutoff:.35,rough:.93},
 'Pavés du carrefour':{set:'paves',color:0x777577,rough:.59,repeat:1.04,env:.96},
 'Peinture du carrefour':{set:'beton',color:0xd9d3bf,rough:.81,repeat:2.1,env:.4},
 'Toile camp Résistance':{fabric:'resistance-canevas.webp',color:0xb1a389,rough:.89,env:.12},
 'Toile camp huilée':{fabric:'resistance-canevas.webp',color:0x858574,rough:.81,env:.19},
 'Asphalte HELIX':{set:'asphalteHelix',color:0x9b9ba0,rough:.84,env:.64},
 'Reprises HELIX':{set:'asphalteHelix',color:0x83838a,rough:.93,env:.55},
 'Peinture HELIX patinée':{set:'beton',color:0xe9dfca,rough:.79,env:.35},
 'Coupole HELIX':{window:'epars-verre-froid',color:0xb6aea1,emission:.17,env:.72},
 'Plaque horizon HELIX':{atlas:true,path:'./assets/m17/helix-horizon-signal.webp',rough:.61,glow:.74,cutoff:.1},
 'Halo horizon HELIX':{softGlass:'helix-horizon-brume.webp?v=2'},
 'Plaque portique HELIX':{atlas:true,path:'./assets/m17/helix-portique.webp',rough:.73,cutoff:.1},
 'Feuillage Résistance':{atlas:true,path:'./assets/m17/resistance-feuillage.webp',cutoff:.35,rough:.91},
 'Bronze patiné Résistance':{color:0x636452,rough:.52,metal:.59,env:.86,hf:{diff:'./assets/m15/hf/workshop_diff_256.jpg',normal:'./assets/m15/hf/workshop_nor_gl_128.jpg',mean:.6495322532744484,strength:.22}},
 'Calcaire du carrefour':{set:'pierre',diff:'./assets/m17/carrefour-calcaire-diff_512.jpg',color:0xd9c8b5,rough:.84,repeat:1.04,env:.58},
 'Calcaire ombré ORDRE':{set:'pierre',diff:'./assets/m17/carrefour-calcaire-diff_512.jpg',color:0xa69b88,rough:.87,repeat:1.04,env:.45},
 'Volets ternis ORDRE':{set:'bois',color:0x85826d,rough:.90,repeat:1.24,env:.46},
 'Zinc de Vesper':{set:'zincAegis',noNormal:true,color:0xa7aeb7,rough:.71,repeat:1.02,env:.74},
 'Pierre haussmannienne':{set:'pierre',color:0xe6e0d6,repeat:1},
 'Pierre ocre':{set:'pierre',color:0xcbc0ae,repeat:1},
 'Pierre sombre':{set:'pierre',color:0x77736c,repeat:1},
 'Pavés mouillés':{set:'paves',color:0x8d8b88,rough:.45,repeat:1.25,env:1.1},
 'Pierre Épars':{set:'eparsPierre',normal:'pierre',color:0xc9bbab,rough:.97,repeat:.87},
 'Béton Épars':{set:'eparsBeton',normal:'beton',color:0xb8a99a,rough:.93,repeat:1.55},
 'Vitrine Épars':{window:'epars-vitrine-chaude',emission:.84,env:.54},
 'Fenêtre Épars':{window:'epars-vitrine-chaude',emission:.63,env:.51},
 'Verre Épars froid':{window:'epars-verre-froid',emission:0,env:.69},
 'Rempart calcaire':{set:'rempart',color:0xcfbfa3,rough:.93,repeat:.75},
 'Rempart chaux':{set:'rempart',color:0xd9cbb5,rough:.93,repeat:.80},
 'Rempart fumée':{set:'rempart',color:0xadab98,rough:.93,repeat:.75},
 'Pavés repris des ateliers':{set:'paves',color:0x50535b,rough:.56,repeat:1.24,env:.89},
 'Mortier de rive des ateliers':{set:'eparsBeton',normal:'beton',color:0x3e3b39,rough:.95,repeat:1.8},
 'Marquage usé':{set:'eparsBeton',normal:'beton',color:0x8f8b80,rough:.85,repeat:1.67},
 'Lierre des ateliers':{atlas:true,path:'./assets/m17/atelier-lierre.webp',cutoff:.35,rough:.94,env:.22},
 'Pierre ateliers':{set:'eparsPierre',normal:'pierre',color:0xc1b1a1,rough:.95,repeat:.94},
 'Bouteille atelier':{set:'metalCaisse',normalSuffix:'normal',color:0xb0593a,rough:.80,repeat:.64},
 'Pochoir pavé AEGIS':{atlas:true,color:0x9e395e,rough:.78,env:.31,cutoff:.41},
 'Zinc patiné AEGIS':{set:'zincAegis',noNormal:true,color:0xadb8c3,rough:.93,repeat:.71,env:.77},
 'Parabole aluminium AEGIS':{set:'zincAegis',noNormal:true,color:0xfff0d7,rough:.91,repeat:1.12,env:.90},
 'Brique du relais':{set:'brique',color:0xaf9a89,rough:.87,repeat:1.04,env:.36},
 'Métal cuivre relais':{set:'metalCaisse',normalSuffix:'normal',color:0x9a7762,rough:.81,repeat:1.14,env:.535},
 'Pignon du fret':{set:'beton',color:0x8493a3,rough:.84,repeat:1.95,env:.38},
 'Pavés du fret':{set:'paves',color:0x887f79,rough:.49,repeat:1.55,env:1.06},
 'Quai gris de fret':{set:'beton',color:0xb6aaa0,rough:.69,repeat:1.32,env:.62},
 'Ballast':{set:'beton',diff:'./assets/m17/fret-ballast-diff_512.jpg',color:0xffffff,rough:.94,repeat:1.55},
 'Acier jaune':{set:'metalCaisse',diff:'./assets/m17/fret-portique-diff_512.jpg',normalSuffix:'normal',color:0xffffff,rough:.66,repeat:1.13,env:.69},
 'Wagon rouge':{set:'metalCaisse',diff:'./assets/m17/fret-wagon-diff_512.jpg',normalSuffix:'normal',color:0xffffff,rough:.79,repeat:.97,env:.57},
 'Conteneur olive':{set:'metalCaisse',diff:'./assets/m17/fret-conteneur-diff_512.jpg',normalSuffix:'normal',color:0xffffff,rough:.78,repeat:1.01,env:.53},
 'Conteneur gris':{set:'metalCaisse',normalSuffix:'normal',color:0x969da4,rough:.73,repeat:1.01,env:.61},
 'Fonte de la halle':{set:'metalCaisse',diff:'./assets/m17/fret-fonte-diff_512.jpg',normalSuffix:'normal',color:0xffffff,rough:.74,repeat:.94,env:.64},
 'Verre de la halle':{window:'epars-verre-froid',color:0xadc9e1,emission:.11,env:.91},
 'Pavés du relais':{set:'paves',color:0x787272,rough:.53,repeat:1.55,env:.92},
 'Beton du relais':{set:'eparsBeton',normal:'beton',color:0x5d6571,rough:.64,repeat:.87,env:.81},
 'Plan imprimé du relais':{screen:'relais-ecrans.jpg',emission:0,env:.22},
 'Écrans du relais':{screen:'relais-ecrans.jpg',emission:1.24,env:.34},
 'Jour poussiéreux refuge':{softGlass:'abri-jour.png'},
 'Linge épais refuge':{set:'abriLinge',noNormal:true,color:0xf9fcff,rough:.99,repeat:1.29,env:.28},
 'Drap refuge':{set:'chanvre',noNormal:true,color:0x9aa8b9,rough:.98,repeat:1.12,env:.23},
 'Pavés place AEGIS':{set:'paves',color:0x626068,rough:.36,repeat:1.09,env:1.31},
 'Pierre place AEGIS':{set:'pierre',color:0xc2b6a7,rough:.94,repeat:.87},
 'Pavés ateliers':{set:'paves',color:0x565963,rough:.41,repeat:1.24,env:1.1},
 'Verre lanterne Épars':{lantern:true,color:0x5e514a,rough:.72,metal:.01,env:.26},
 'Garance atelier':{set:'garance',noNormal:true,rough:.94,repeat:.94,env:.31},
 'Chanvre atelier':{set:'chanvre',noNormal:true,rough:.98,repeat:1.04,env:.22},
 'Pavés Épars':{set:'paves',color:0x666972,rough:.43,repeat:1.25,env:1.02},
 'Enduit délavé':{set:'pierre',color:0xa8a093,rough:.84,repeat:.87},
 'Pied de mur mouillé':{set:'pierre',color:0x585852,rough:.70,repeat:.76,env:.62},
 'Épars dalle brisée':{set:'eparsBeton',normal:'beton',color:0x8d9092,rough:.74,repeat:2.5},
 'Épars éclat pierre':{set:'eparsPierre',normal:'pierre',color:0x9a9c9a,rough:.78,repeat:2.3},
 'Épars mortier':{set:'eparsBeton',normal:'beton',color:0x60646b,rough:.89,repeat:2.6},
 'Épars poussière humide':{set:'eparsBeton',normal:'beton',color:0x585b63,rough:.74,repeat:1.65},
 'Toile portée Épars':{atlas:true,path:'./assets/m17/epars-toile.webp?v=1',rough:.95,env:.14},
 'Ourlet Épars':{color:0x64313e,rough:.94,env:.14,hf:{diff:'./assets/m11/hf/linen_diff_128.jpg',normal:'./assets/m11/hf/linen_nor_gl_128.jpg',mean:.727753710279381,strength:.32}},
 'Contreventement naval':{set:'bois',color:0x735445,rough:.83,repeat:1.44},
 'Béton reprise Épars':{set:'eparsBeton',normal:'beton',color:0x8e8881,rough:.89,repeat:1.25},
 'Filigrane de pluie':{color:0x232e40,rough:.105,metal:.03,env:1.32},
 'Trottoir':{set:'trottoir',color:0x9a958e,rough:.6,repeat:1},
 'Bordure granit':{set:'pierre',color:0x8a8783,repeat:2},
 'Caisse peinte Épars':{set:'metalCaisse',normalSuffix:'normal',color:0x859176,rough:.88,repeat:.83,env:.49},
 'Bois caisse':{set:'bois',color:0xc4a27e,repeat:1.4},
 'Menuiserie':{set:'bois',color:0x6b4a31,repeat:1},
 'Marbre':{set:'marbre',color:0xe8e2d8,repeat:.6},
 'Gravats':{set:'pierre',color:0xa49a8e,repeat:2},
 'Béton barrière':{set:'pierre',color:0xc9c4bc,repeat:3},
 'Enseignes':{atlas:true},
 'Enseignes lumineuses':{atlas:true,glow:.55},
 'Pochoir rose':{atlas:true,color:0xd01a6e},
 'Écran rose':{atlas:true,glow:1.3},
 'Flaque':{color:0x303743,rough:.12,metal:.025,env:1.32},
 'Brique':{set:'brique',color:0xd8c8bd,repeat:1},
 'Béton sol':{set:'beton',color:0x9c9a96,rough:.5,repeat:1,env:.6},
 'Dallage':{set:'marbre',color:0xd4cdc2,rough:.45,repeat:1,env:.55},
 'Vitrail atlas':{atlas:true,glow:1.1},
};

export function attachM17Zones(T,scene,{floorY=12,compact=false,low=false,fetchImpl=globalThis.fetch,onZone=null,details=true,renderer=null}={}){
 const root=new T.Group();root.name='M17 / zones Blender';root.position.y=floorY;scene.add(root);
 let eparsMirror=null,reflectingZone=0,wantedReflection=0;
 let baseFog=null;const distanceHaze=new T.Color(0xa7a7b0);

 const wetStreet=details?attachBarrageGlints(T,root):null;
 const runoff=details?attachM17Runoff(T,root,{compact}):null;
 const reducedEffects=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const eparsContacts=details?createEparsContacts(T,root):null;
 const aegisShadows=details?createAegisShadows(T,root,{compact}):null;
 const abriShadows=details?createAbriShadows(T,root,{compact}):null;
 const relaisShadows=details?createRelaisShadows(T,root,{compact}):null;
 const fretShadows=details?createFretShadows(T,root,{compact}):null;
 const helixShadows=details?createHelixShadows(T,root,{compact}):null;
 const resistanceShadows=details?createResistanceShadows(T,root,{compact}):null;
 const ordreShadows=details?createOrdreShadows(T,root,{compact}):null;
 const shopContacts=details?createEparsContacts(T,root,ATELIERS_CONTACTS):null;
 const loader=new T.TextureLoader(),texCache=new Map(),matCache=new Map(),loaded=new Map(),pending=new Map();
 const textures=[],ramparts=new Map(),patinaMaterials=new Map(),texturePending=new Set();
 let evictionRequested=false,rampartsSettled=false;const cold={sweeps:0,mats:0,maps:0,texels:0};
 const lights=Array.from({length:low?0:compact?2:4},()=>{const l=new T.PointLight(0xffb36b,0,14,2);scene.add(l);return l;});
 // Reflets : le ciel couvert du niveau sert de carte d'environnement aux seules matières des zones.
 let envMap=null;
 if(!low){envMap=loader.load(new URL('./assets/cc0-m17-env/ciel-couvert-paris.webp',import.meta.url).href);envMap.mapping=T.EquirectangularReflectionMapping;envMap.colorSpace=T.SRGBColorSpace;textures.push(envMap);}
 function tex(path,srgb,onError){
  if(texCache.has(path))return texCache.get(path);
  texturePending.add(path);
  const settled=()=>{texturePending.delete(path);pruneCold();};
  const t=loader.load(path,settled,undefined,()=>{onError?.();settled();});t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:8;
  texCache.set(path,t);textures.push(t);return t;
 }
 const size='512';
 function churchAtlas(type){
  const suffix=compact&&type!=='vitraux'?'compact':'atlas';
  const t=tex('./assets/m17/nef-'+type+'-'+suffix+'.webp?v=1',type!=='relief');
  t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;
 }
 function churchMaterial(src){
  const name=src.name;const key='Nef : '+name;
  if(matCache.has(key))return matCache.get(key);
  const glass=name==='Verrière travaillée refuge',floor=name.startsWith('Ardoise');
  const map=churchAtlas(glass?'vitraux':'calcaire');
  const m=new T.MeshStandardMaterial({name,map,side:T.DoubleSide,
    color:glass||name==='Pierre claire nef'?0xffffff:name==='Pierre humide nef'?0xe6e5e3:name==='Ardoise nef sombre'?0xf2f2f0:0xf9f8f6,
    metalness:0,roughness:glass?.38:floor?.81:.89});
  if(glass){m.emissiveMap=map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.58;}
  else if(!low){m.normalMap=churchAtlas('relief');m.normalScale.set(.66,.66);}
  if(envMap){m.envMap=envMap;m.envMapIntensity=glass?.35:floor?.54:.27;}
  matCache.set(key,m);return m;
 }
 function streetMaterial(src,chart){
  const name=src.name;if(matCache.has(name))return matCache.get(name);
  const preset=compact?'compact':'hd';
  function texture(kind){
   const t=tex('./assets/m17/vesper-paves-'+chart.key+'-'+kind+'-'+preset+'.webp?v=3',kind==='couleur');
   t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;
  }
  const m=new T.MeshStandardMaterial({name,map:texture('couleur'),side:T.DoubleSide,
    color:0xf2f1f0,roughness:.72,metalness:0});
  if(chart.key==='est'){m.roughness=1;m.roughnessMap=texture('rugosite');}
  if(!low){m.normalMap=texture('relief');m.normalScale.set(.62,.62);}
  if(envMap){m.envMap=envMap;m.envMapIntensity=.49;}
  matCache.set(name,m);return m;
 }
 let structuralSky=null;
 function structuralMetal(name,slot){
  const key='Structure / '+name;
  if(matCache.has(key))return matCache.get(key);
  if(!structuralSky){structuralSky=createM17StructuralSky(T);textures.push(structuralSky);}
  function map(kind){
   const t=tex('./assets/m17/metal-structure-'+kind+'-'+(compact?'compact':'hd')+'.webp?v=2',kind==='base');
   t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;
  }
  const orm=map('orm');
  const m=new T.MeshStandardMaterial({name,map:map('base'),roughnessMap:orm,metalnessMap:orm,
    roughness:1,metalness:1,side:T.DoubleSide,envMap:structuralSky,envMapIntensity:[.71,.82,1.04,.64][slot]});
  m.userData.structuralMetal=true;
  if(!low){m.normalMap=map('normal');m.normalScale.set(.66,.66);}
  matCache.set(key,m);return m;
 }
 function aegisJoinRoof(T,g){
  const pos=g.attributes.position, array=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){
   array[i*2]=(pos.getX(i)+116)/81;
   array[i*2+1]=(pos.getZ(i)+45)/133;
  }
  g.setAttribute('uv',new T.BufferAttribute(array,2));
 }
 function material(src,aegisRoof=false){
  const name=src.name,key=aegisRoof?name+' / AEGIS':name;
  if(matCache.has(key))return matCache.get(key);
  const f=FINISH[name]||{};
  if(f.softGlass){
   const m=new T.MeshBasicMaterial({name,map:tex('./assets/m17/'+f.softGlass,true),color:0xffffff,
       transparent:true,depthWrite:false,opacity:compact?.53:.79,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
   matCache.set(name,m);return m;
  }
  const m=new T.MeshStandardMaterial({name,side:T.DoubleSide});
  m.color.setRGB(src.color.r,src.color.g,src.color.b);m.roughness=src.roughness??.8;m.metalness=src.metalness??0;
  if(src.emissive&&(src.emissive.r+src.emissive.g+src.emissive.b)>0){m.emissive.copy(src.emissive);m.emissiveIntensity=Math.min(4,src.emissiveIntensity||1);}
  if(f.set){
   const base=SETS[f.set];
   m.map=tex(f.diff??base+'_diff_'+size+'.jpg',true);
   if(!low&&!f.noNormal){m.normalMap=tex((f.normal?SETS[f.normal]:base)+'_'+(f.normalSuffix??'nor')+'_'+size+'.jpg',false);m.normalScale=new T.Vector2(.62,.62);}
   m.roughnessMap=tex(base+'_rough_'+size+'.jpg',false);m.roughness=f.rough??1;
   if(f.color!==undefined)m.color.setHex(f.color);
  }
  if(aegisRoof){
   m.map=tex('./assets/m17/aegis-zinc-jonction-'+(compact?'compact':'hd')+'.webp?v=1',true);
   m.map.wrapS=m.map.wrapT=T.ClampToEdgeWrapping;m.color.setHex(0xfaf9f6);m.roughness=.78;m.metalness=.53;
  }
  if(f.fabric){
   m.map=tex('./assets/m17/'+f.fabric,true);m.roughness=f.rough;m.color.setHex(f.color);
   if(!low){m.bumpMap=m.map;m.bumpScale=.021;}
  }
  if(f.screen){m.map=tex('./assets/m17/'+f.screen,true);m.roughness=.76;
    m.emissive.setHex(0xffffff);m.emissiveMap=f.emission?m.map:null;m.emissiveIntensity=f.emission;}
  if(f.lantern){
   m.map=tex('./assets/m17/atelier-lanterne-albedo.webp',true);
   m.emissiveMap=tex('./assets/m17/atelier-lanterne-emission.webp',true);
   m.emissive.setHex(0xffffff);m.emissiveIntensity=1.07;
  }
  if(f.window){m.map=tex('./assets/m17/'+f.window+'.jpg',true);m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=f.emission;m.roughness=.28;}
  if(f.atlas){
   m.map=tex(f.path??'./assets/m17/m17-enseignes.png?v=2',true);m.alphaTest=f.cutoff??.45;m.roughness=f.rough??.78;m.metalness=0;
   if(f.color!==undefined)m.color.setHex(f.color);else m.color.setHex(0xffffff);
   if(f.glow){m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=f.glow;}
  }
  if(!f.set&&!f.atlas&&f.color!==undefined){m.color.setHex(f.color);m.roughness=f.rough??m.roughness;m.metalness=f.metal??m.metalness;}
  if(f.hf){m.map=tex(f.hf.diff,true,()=>{m.map=null;m.color.multiplyScalar(f.hf.mean);m.needsUpdate=true;});m.color.multiplyScalar(1/f.hf.mean);if(!low){m.normalMap=tex(f.hf.normal,false,()=>{m.normalMap=null;m.needsUpdate=true;});m.normalScale.setScalar(f.hf.strength);}}
  if(envMap&&!f.atlas){m.envMap=envMap;m.envMapIntensity=f.env??(m.metalness>.3?.7:.35);}
  matCache.set(key,m);return m;
 }
 // Géométries recopiées dans l'instance de three du chapitre (le chargeur GLB embarque la sienne).
 let runoffNormal=null,runoffClock=0;
 function copyGeometry(g){
  const out=new T.BufferGeometry();
  for(const k of ['position','normal','uv']){const a=g.getAttribute(k);if(a)out.setAttribute(k,new T.BufferAttribute(new Float32Array(a.array),a.itemSize));}
  if(g.index)out.setIndex(new T.BufferAttribute(g.index.array.slice(),1));
  out.computeBoundingSphere();out.computeBoundingBox();return out;
 }
 async function load(z,detail=false){
  const url=new URL('./assets/m17/'+(z.perimeter?'perimetre-':detail?'finition-':'zone-')+z.zone+'.glb.gz?v='+z.bytes,import.meta.url);
  const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),
   fetchPinkBinary(url,{fetchImpl,expectedBytes:z.bytes,valid:b=>b[0]===103&&b[1]===108&&b[2]===84&&b[3]===70})]);
  const {scene:glb}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),new URL('.',url).href);
  const group=new T.Group();group.name=z.perimeter?'Rempart de Vesper / '+z.key:(detail?'Finitions Blender / ':'Zone ')+z.zone;let triangles=0,patinaBatches=0;
  glb.updateMatrixWorld(true);
  glb.traverse(o=>{
   if(!o.isMesh)return;
   let g=copyGeometry(o.geometry);g.applyMatrix4(new T.Matrix4().fromArray(o.matrixWorld.elements));
   const church=z.zone===4&&!z.perimeter&&CHURCH_ATLAS_NAMES.has(o.material.name);
   if(church)g=churchUVGeometry(T,g,o.material.name);
   const pavement=STREET_PAVE_CHARTS[o.material.name];
   if(pavement)mapM17StreetPaving(T,g,pavement);
   const sourceName=o.material.name;
   const metal=z.perimeter?undefined:z.zone===5?(
      sourceName==='Zinc toiture'||sourceName==='Zinc patiné AEGIS'?1:sourceName==='Rail acier'?2:STRUCTURAL_METAL[sourceName]
    ):z.zone===6?(sourceName==='Fonte de la halle'?0:STRUCTURAL_METAL[sourceName]):
      z.zone===3&&sourceName==='Zinc galvanisé Vesper'?1:undefined;
   if(metal!==undefined)g=mapM17StructuralMetal(T,g,metal,z.zone===3?'aegis':undefined);
   const aegisRoof=z.zone===3&&!detail&&!z.perimeter&&o.material.name==='Zinc toiture';
   if(aegisRoof)aegisJoinRoof(T,g);
   let surface=church?churchMaterial(o.material):pavement?streetMaterial(o.material,pavement):metal!==undefined?structuralMetal(o.material.name,metal):material(o.material,aegisRoof);
   // Les anciennes flaques triangulées ne se superposent plus à la patine humide de la nef.
   if(z.zone===4&&!z.perimeter&&!detail&&surface.name==='Filigrane de pluie'){
    g.dispose();o.geometry.dispose?.();return;
   }
   if((z.zone>=7&&z.zone<=9)&&!detail&&!z.perimeter&&surface.name==='Filigrane de pluie'){
    surface=surface.clone();
    surface.alphaMap=tex('./assets/m17/carrefour-ruissellement.webp',false);
    surface.transparent=true;surface.opacity=z.zone===9?(compact?.59:.70):(compact?.72:.90);
    surface.depthWrite=false;surface.alphaTest=.024;surface.envMapIntensity=.84;
   }
   if(surface.name==='Flaque'||surface.name==='Filigrane de pluie'){
    runoffNormal??=rippleNormalMap(T);surface.normalMap=runoffNormal;surface.normalScale?.set(.21,.17);surface.needsUpdate=true;
   }
   if(details&&!z.perimeter&&surface.isMeshStandardMaterial&&!surface.transparent&&!surface.alphaTest&&applyM17FacadePatina(T,g,surface.name)){
    if(!patinaMaterials.has(surface)){
     const layered=surface.clone();layered.name=surface.name+' / patine métrique';layered.vertexColors=true;patinaMaterials.set(surface,layered);
    }
    surface=patinaMaterials.get(surface);patinaBatches++;
   }
   // Superseded decorative quads had directions unrelated to the actual sun.
   if(surface.name==='Jour poussiéreux refuge'){g.dispose();o.geometry.dispose?.();return;}
   const mesh=new T.Mesh(g,surface);if(surface.alphaMap)mesh.userData.ownsRunoff=true;if(pavement)mesh.userData.noWorldShadow=true;mesh.name=o.name;mesh.receiveShadow=true;mesh.castShadow=false;
   mesh.matrixAutoUpdate=false;mesh.updateMatrix();group.add(mesh);triangles+=(g.index?g.index.count:g.attributes.position.count)/3;
   o.geometry.dispose?.();
  });
  group.userData.triangles=triangles;group.userData.patinaBatches=patinaBatches;
  if(z.zone===6&&!z.perimeter&&!detail)attachFreightRearWalls(T,group);
  if(z.zone===7&&!z.perimeter&&!detail&&typeof document!=='undefined'){
   try{
    const {installCarrefourWreck}=await import('./m17-carrefour-wreck.js?v=2');
    await installCarrefourWreck(T,group);
   }catch(error){console.warn('Carrefour : épave simple de secours',error);}
  }
  return group;
 }
 function want(index){
  const keep=compact?1:2,set=new Set();
  for(let k=-keep;k<=keep;k++){const z=ZONES[index+k];if(z)set.add(z.zone);}
  return set;
 }
 let current=-1,lightClock=0,wanted=new Set();
 const retryAt=new Map(),finishes=new Map(),finishPending=new Map();
 function pruneCold(){
  if(disposed||!compact||onZone||!evictionRequested||overview||!rampartsSettled||pending.size||finishPending.size||texturePending.size)return;
  evictionRequested=false;const result=releaseM17ColdCache({root:scene,matCache,patinaMaterials,texCache,textures});cold.sweeps++;
  for(const k of ['mats','maps','texels'])cold[k]+=result[k];
 }
 function disposeGroup(group){group.userData.disposeCarrefourWreck?.();group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();if(o.userData.ownsRunoff||o.userData.ownsFreightRearWall)o.material.dispose();});}
 function ensure(index,all=false){
  wanted=all?new Set(ZONES.map(z=>z.zone)):want(index);
  for(const z of ZONES){
   if(!wanted.has(z.zone)||loaded.has(z.zone)||pending.has(z.zone)||(retryAt.get(z.zone)??0)>Date.now())continue;
   pending.set(z.zone,load(z).then(group=>{
    if(disposed||!wanted.has(z.zone)){disposeGroup(group);if(!disposed)evictionRequested=true;return;}
    loaded.set(z.zone,group);root.add(group);runoff?.bindZone(z.zone,group);
    onZone?.(z.zone,group);
    const f=details&&refinements.get(z.zone);
    if(f&&!finishPending.has(z.zone))finishPending.set(z.zone,load(f,true).then(layer=>{
      if(disposed||!wanted.has(z.zone)||!loaded.has(z.zone)){disposeGroup(layer);if(!disposed)evictionRequested=true;return;}
      const parent=loaded.get(z.zone);
    finishes.set(z.zone,layer);parent.add(layer);
    if(compact||low){
     const result=batchStaticGeometry(T,parent,{sector:28,minParts:2,name:'M17 / décor fixe groupé',
      include:o=>(o.parent===parent||o.parent===layer)&&!o.userData.ownsRunoff&&!o.material?.alphaTest&&!o.material?.emissiveMap&&
        !/Flaque|Filigrane de pluie/.test(o.material?.name??'')&&!isEparsMirrorSource(o.material?.name),
      onMerge:o=>o.geometry.dispose()});
     parent.userData.savedDraws=result.savedDraws;
    }
    }).catch(error=>console.warn('Finitions 17, zone '+z.zone,error)).finally(()=>{finishPending.delete(z.zone);pruneCold();}));
   }).catch(error=>{retryAt.set(z.zone,Date.now()+5000);console.error('Zone '+z.zone+' du niveau 17 indisponible',error);}).finally(()=>{pending.delete(z.zone);pruneCold();}));
  }
  for(const [n,group] of loaded)if(!wanted.has(n)){if(n===reflectingZone){eparsMirror?.dispose();eparsMirror=null;reflectingZone=0;}disposeGroup(group);loaded.delete(n);finishes.delete(n);evictionRequested=true;}
  pruneCold();
 }
 let disposed=false;
 const rampartReady=Promise.all(PERIMETER.map(entry=>load(entry).then(group=>{
  if(disposed){disposeGroup(group);return;}
  ramparts.set(entry.key,group);root.add(group);lightClock=0;
 }).catch(error=>console.error('Rempart absent : '+entry.key,error)))).then(()=>{rampartsSettled=true;pruneCold();});

 function nearestIndex(x,z){
  let best=0,d=Infinity;
  ZONES.forEach((s,i)=>{const e=Math.hypot(x-s.center[0],z-s.center[1]);if(e<d){d=e;best=i;}});
  return best;
 }
 let overview=false;
 function update(x,z,dt=1/60,{all=false}={}){
  runoffClock+=Math.max(0,Math.min(.075,dt||0));if(runoffNormal)runoffNormal.offset.set(runoffClock*.020,-runoffClock*.013);
  const i=nearestIndex(x,z);
  runoff?.update(ZONES[i].zone,x,z,dt,{all,reduced:!!reducedEffects?.matches});
  if(i!==current||all!==overview){current=i;overview=all;ensure(i,all);}
  else if(ZONES.some(z=>wanted.has(z.zone)&&!loaded.has(z.zone)&&!pending.has(z.zone)&&(retryAt.get(z.zone)??0)<=Date.now()))ensure(i,all);
  const ateliers=!all&&i===1&&z>23&&z<68&&Math.abs(x+145)<9.3;
  const relais=!all&&i===4&&x>-12.5&&x<32.45&&z>-47.7&&z<-12.7;
  const fret=!all&&i===5&&x>-14&&x<32.45&&z>-145&&z<-86.5;
  const helix=!all&&i===8&&x>92.9&&x<117.1&&z>42.9&&z<87.1;
  const resistance=!all&&i===7&&x>82.9&&x<127.1&&z>-47.1&&z<-2.9;
  const ordre=!all&&i===6&&x>80.8&&x<127.5&&z>-138&&z<-92;
  const abri=!all&&i===3&&x>-80.5&&x<-59.5&&z>-57.5&&z<-12.5;
  const aegis=!all&&i===2&&x>-92&&x<-48&&Math.abs(z-45)<18;
  const renderQuality=renderer?.frameBudget?.quality?.();
  const restrained=renderQuality==='performance'||renderQuality==='low';
  wantedReflection=details&&!compact&&!low&&!restrained&&renderer?.isWebGLRenderer&&!all
    ?(i===0&&z>102&&z<149?1:ateliers?2:aegis?3:abri?4:relais?5:fret?6:ordre?7:resistance?8:helix?9:0):0;
  if(wantedReflection!==reflectingZone) {
   eparsMirror?.dispose();eparsMirror=null;reflectingZone=0;
   const group=loaded.get(wantedReflection);
   if(group){eparsMirror=createEparsMirror(T,renderer,group,floorY,wantedReflection===2?{zMin:23,zMax:68}:wantedReflection===3?{zMin:27,zMax:63,xMin:-92,xMax:-48,strength:1.28,flipX:true}:wantedReflection===4?{zMin:-57.5,zMax:-12.5,xMin:-80.5,xMax:-59.5,strength:1.13,flipX:true,planeY:.065,skyColor:0x2a3035}:wantedReflection===5?{zMin:-47.7,zMax:-12.7,xMin:-12.5,xMax:32.45,strength:1.18,flipX:true,planeY:.061,skyColor:0x3c4659,jointContrast:.23}:wantedReflection===6?{zMin:-145,zMax:-86.5,xMin:-14,xMax:32.45,strength:1.03,flipX:true,planeY:.073,skyColor:0x394550,jointContrast:.20}:wantedReflection===7?{zMin:-138,zMax:-92,xMin:80.8,xMax:127.5,strength:1.04,flipX:true,planeY:.072,skyColor:0x434956,jointContrast:.23}:wantedReflection===8?{zMin:-47,zMax:-3,xMin:83,xMax:127,strength:.94,flipX:true,planeY:.073,skyColor:0x55596a,jointContrast:.23}:wantedReflection===9?{zMin:43,zMax:87,xMin:93,xMax:117,strength:.99,flipX:true,planeY:.073,skyColor:0x4d5562,jointContrast:.21}:{});reflectingZone=wantedReflection;}
  }
  const haze=(details&&!all&&i===0)?eparsHazeWeight(x,z):0;
  if(haze>.001&&scene.fog?.isFogExp2){
   if(!baseFog)baseFog={fog:scene.fog,density:scene.fog.density,color:scene.fog.color.clone()};
   if(scene.fog===baseFog.fog){scene.fog.density=baseFog.density+(.0084-baseFog.density)*haze;scene.fog.color.copy(baseFog.color).lerp(distanceHaze,haze*.42);}
  }else if(baseFog){if(scene.fog===baseFog.fog){scene.fog.density=baseFog.density;scene.fog.color.copy(baseFog.color);}baseFog=null;}
  eparsContacts?.show(i===0&&loaded.has(1)&&!all);
  shopContacts?.show(ateliers&&loaded.has(2));
  aegisShadows?.show(!all&&i===2&&x>-99&&x<-41&&z>14&&z<76);
  abriShadows?.show(abri);
  relaisShadows?.show(relais);
  fretShadows?.show(fret);
  ordreShadows?.show(ordre);
  resistanceShadows?.show(resistance);
  helixShadows?.show(helix);
  wetStreet?.update(x,z,helix&&loaded.has(9)||resistance&&loaded.has(8)||ordre&&loaded.has(7)||fret&&loaded.has(6)||relais&&loaded.has(5)||abri&&loaded.has(4)||aegis&&loaded.has(3)||ateliers&&loaded.has(2)||!all&&i===0&&loaded.has(1)&&Math.abs(x-ZONES[0].center[0])<15&&z>102&&z<149,helix?8:resistance?7:ordre?6:fret?5:relais?4:abri?3:aegis?2:ateliers?1:0);
  lightClock-=dt;
  if(lights.length&&lightClock<=0){
   lightClock=.5;
   const near=[...PERIMETER.flatMap(s=>ramparts.has(s.key)?s.lights:[]),...ZONES.flatMap(s=>loaded.has(s.zone)?[...s.lights,...(finishes.has(s.zone)?refinements.get(s.zone)?.lights??[]:[])]:[])].map(l=>({l,d:Math.hypot(l.x-x,l.z-z)})).sort((a,b)=>a.d-b.d);
   if(i===0&&z>111&&z<145){
    const strong=near.filter(({l})=>l.y>=5.4&&l.power>=2).slice(0,2);
    const shop=near.find(({l})=>l.y<3.6&&l.power>=1.55);
    const focus=lights.length>=4?[...strong,...(shop?[shop]:[])]:[];
    for(let k=focus.length-1;k>=0;k--){const a=focus[k];const j=near.indexOf(a);if(j>=0)near.splice(j,1);near.unshift(a);}
   }
   if(aegis&&lights.length){
    const already=near.filter(({l})=>l.x>-64.15&&l.x<-63.55&&Math.abs(l.y-4.97)<.06)
      .sort((a,b)=>a.d-b.d).slice(0,lights.length>=4?2:1);
    for(let k=already.length-1;k>=0;k--){const a=already[k];near.splice(near.indexOf(a),1);near.unshift(a);}
   }
   if(abri&&lights.length){
    const fixture=near.filter(({l})=>l.y>=4.37&&l.y<=5.25&&l.power>=2.1&&Math.abs(l.x+70)<2.5);
    const anchors=fixture.slice(0,lights.length>=4?2:1);
    const local=near.find(({l,d})=>l.x>-64&&l.x<-63.1&&l.y<3&&l.power>=2&&d<14);
    if(local&&lights.length>=4)anchors.push(local);
    for(let k=anchors.length-1;k>=0;k--){const a=anchors[k];near.splice(near.indexOf(a),1);near.unshift(a);}
   }
   if(relais&&lights.length){
    const hall=near.filter(({l})=>l.x>-5.1&&l.x<2.2&&l.z<-30&&l.y<5.4&&l.power>=1.05);
    const focus=hall.slice(0,lights.length>=4?3:2);
    for(let k=focus.length-1;k>=0;k--){const a=focus[k];near.splice(near.indexOf(a),1);near.unshift(a);}
   }
   if(fret&&lights.length){
    // Give the platform's mounted lamps a slot before distant point sources.
    // The global 2/4-light budget is unchanged.
    const clock=near.find(({l,d})=>Math.abs(l.x-4.88)<.03&&Math.abs(l.y-7.68)<.03&&d<25);
    const platform=near.find(({l,d})=>Math.abs(l.x-5.5)<.03&&Math.abs(l.y-5.84)<.03&&d<21);
    for(const a of [platform,clock])if(a){near.splice(near.indexOf(a),1);near.unshift(a);}
   }
   if(ordre&&lights.length){
    const podium=near.filter(({l})=>l.y>7.81&&l.y<7.9&&l.x>109&&l.x<117&&l.power>=2).slice(0,lights.length>=4?2:1);
    const lowWall=near.find(({l,d})=>l.y===3.22&&l.power>1.6&&d<37.5);
    if(lowWall&&lights.length>=4)podium.push(lowWall);
    for(const a of podium.reverse()){near.splice(near.indexOf(a),1);near.unshift(a);}
   }
   lights.forEach((p,k)=>{const n=near[k];if(!n){p.intensity=0;return;}p.position.set(n.l.x,n.l.y+floorY,n.l.z);p.color.setHex(n.l.color);p.distance=n.l.distance;p.intensity=(abri||relais||fret?11.2:7.6)*n.l.power;});
  }
 }
 async function whenReady(x,z,{all=false,includeDetails=false}={}){update(x,z,0,{all});await Promise.all([rampartReady,runoff?.ready,...pending.values()]);if(includeDetails)await Promise.all([...finishPending.values(),aegisShadows?.ready(),abriShadows?.ready(),relaisShadows?.ready(),fretShadows?.ready(),ordreShadows?.ready(),resistanceShadows?.ready(),helixShadows?.ready()]);}
 return {root,update,whenReady,readyAt:(x,z)=>loaded.has(ZONES[nearestIndex(x,z)].zone),hasRampart:key=>ramparts.has(key),renderReflections(camera,dt){try{eparsMirror?.update(camera,dt);}catch(error){console.warn('Reflets du Barrage désactivés',error);eparsMirror?.dispose();eparsMirror=null;}},
  stats:()=>({savedDraws:[...loaded.values()].reduce((n,g)=>n+(g.userData.savedDraws??0),0),runoff:runoff?.stats()??null,patinaBatches:[...loaded.values(),...finishes.values()].reduce((s,g)=>s+(g.userData.patinaBatches||0),0),loaded:[...loaded.keys()],pending:[...pending.keys()],refined:[...finishes.keys()],triangles:[...loaded.values()].reduce((n,g)=>n+g.userData.triangles,0)+[...finishes.values()].reduce((n,g)=>n+g.userData.triangles,0),perimeter:[...ramparts.keys()].sort(),perimeterTriangles:[...ramparts.values()].reduce((n,g)=>n+g.userData.triangles,0),materials:matCache.size,textureCache:texCache.size,cold:{...cold},haze:!!baseFog,aegisShadows:aegisShadows?.stats()??null,abriShadows:abriShadows?.stats()??null,relaisShadows:relaisShadows?.stats()??null,fretShadows:fretShadows?.stats()??null,ordreShadows:ordreShadows?.stats()??null,resistanceShadows:resistanceShadows?.stats()??null,helixShadows:helixShadows?.stats()??null,ordreWreck:loaded.get(7)?.userData.carrefourWreck??null,mirror:eparsMirror?.stats()??null}),
  dispose(){disposed=true;runoff?.dispose();runoffNormal?.dispose();if(baseFog&&scene.fog===baseFog.fog){scene.fog.density=baseFog.density;scene.fog.color.copy(baseFog.color);}wetStreet?.dispose();eparsContacts?.dispose();shopContacts?.dispose();aegisShadows?.dispose();abriShadows?.dispose();relaisShadows?.dispose();fretShadows?.dispose();ordreShadows?.dispose();resistanceShadows?.dispose();helixShadows?.dispose();eparsMirror?.dispose();for(const g of ramparts.values())disposeGroup(g);ramparts.clear();for(const g of loaded.values())disposeGroup(g);loaded.clear();finishes.clear();wanted.clear();for(const m of patinaMaterials.values())m.dispose();patinaMaterials.clear();for(const m of matCache.values())m.dispose();for(const t of textures)t.dispose();textures.length=0;texCache.clear();matCache.clear();texturePending.clear();lights.forEach(l=>l.removeFromParent());root.removeFromParent();}};
}
