import {inDormAnnex,DORM_ANNEX_DOORS} from './aegis-resident-annex-layout.js?v=1';
// La planque : pièces calculées dans Blender (m18-rendu.js), posées dans l'ancien refuge à la place de ce qu'elles remplacent.
import {lecteur} from './decor-compact.js';
import {collectRefugeLamps} from './planque-lens.js?v=4-campaign';
import {createM18Rendu} from './m18-rendu.js?v=optique-1-refuge-repos-3-rd3-c1-boot-budget2-dortoir-est1';
import {chargerVisibilite,createVisibles} from './decor-visible.js';
import {viderPieces,reunirRestes,PLANQUE_VIVANT} from './planque-coupe.js';
// `boite` : volume habitable (x0,y0,z0,x1,y1,z1) ; `plafond` : hauteur à partir de laquelle on ne garde rien en vue de plan ;
// `bas` et `sousSol` : niveau technique ; `fond` : enveloppe rocheuse ; `noms` : anciens objets retirés en entier ; `dehors` : extérieur, visible de partout sauf d'une pièce fermée ; `vide` : volumes où l'ancien décor s'efface (à défaut, `boite`) ; `autres` : volumes habitables de plus ;
// `portes` : la pièce n'est visible du dehors que si l'une d'elles s'ouvre ; `jour` : elle a une vitrine ou une baie libre.
export const PLANQUE_ZONES=Object.freeze([
 {id:'centre',nom:'Appartement · archives, salon, recharge',boite:[-4.55,-.2,-12,4.55,3.95,11.9],plafond:2.72,portes:['aegis-apartment']},
 {id:'ouest',nom:'Suites et salle de sport',boite:[-11.02,-.2,-12,-4.55,3.95,11.9],plafond:2.72,portes:['suite-ghju','suite-lylu','gym']},
 {id:'est',nom:'Tenues, armurerie, atelier',boite:[4.55,-.2,-12,11.02,3.95,11.9],plafond:2.72,portes:['atelier','armurerie','tenues']},
 {id:'command',nom:'Commandement et renseignement',boite:[-27.3,-.2,-12,-11.02,3.95,11.55],plafond:2.80,jour:true},
 {id:'clinique',nom:'Infirmerie et ingénierie',boite:[11.02,-.2,-12,27.3,3.95,11.55],plafond:2.80,jour:true},
 {id:'biblio',nom:'Bibliothèque',boite:[10.5,-.2,17,27.2,3.95,24.85],plafond:2.80,jour:true},
 {id:'dortoir',nom:'Dortoir et sanitaires',boite:[-12.9,-4.8,-5,-3.3,-.62,13],plafond:-1.60,portes:['aegis-resident-entry'],jour:true},
 {id:'refectoire',nom:'Réfectoire',boite:[10.8,-4.8,16.3,25.9,-.62,28.3],plafond:-1.60,portes:['aegis-canteen'],jour:true},
 {id:'repos',nom:'Salle de repos',boite:[-25.8,-4.8,28.5,-11,-.62,36.3],plafond:-1.60,jour:true},
 {id:'rue',nom:'Rue des Passerelles',boite:[-26.95,-.3,11.55,26.95,3.95,17],plafond:2.55,dehors:true,vide:[[-26.95,-.3,11.55,-11,3.95,17],[11,-.3,11.55,26.95,3.95,17],[-11,-.3,11.9,11,3.95,17]]},
 {id:'coursives',nom:'Coursives hautes',boite:[-8.9,3.95,2.35,16.35,8.2,16.9],plafond:3.4,dehors:true,autres:[[16.35,3.95,14.85,26.7,9.7,24.85]],vide:[[-8.9,3.95,2.35,16.35,8.2,16.9],[16.35,3.95,14.85,26.7,9.7,24.85],[10,-.35,17.2,10.72,4.2,25.9],[10,-.35,24.63,27.4,4.2,25.9],[26.96,-.35,17.2,27.4,4.2,25.9]]},
 {id:'terrasse',nom:'Terrasse du forum',boite:[-26.9,-.4,17,-8.9,3.95,28.45],plafond:2.4,dehors:true,autres:[[-26,-.4,28.45,-7,2.6,36.45],[-9.1,-4.55,24.6,-7,1.3,36.45]],vide:[[-26.9,-.4,17,-8.9,3.95,28.45],[-26,-.6,28.45,-10.9,2.6,36.45],[-11,-.6,34.8,-7,1.3,36.45],[-9.1,-4.55,24.6,-7,1.3,36.45]]},
 {id:'cour',nom:'Forum, cour et allée des services',boite:[-26.85,-4.8,13,26.85,-.45,43.05],plafond:-1.9,dehors:true,autres:[[-9,-.45,17,10.35,3.4,43]],vide:[
  [-27.1,-4.85,12.9,10.72,-.45,28.36],[10.72,-4.85,12.9,27.1,-.45,16.22],[25.98,-4.85,16.22,27.1,-.45,28.4],[10.72,-4.85,28.42,27.1,-.45,43],[-10.9,-4.85,28.36,10.72,-.45,43],[-27.1,-4.85,36.42,-10.9,-.45,43],[-27.1,-4.85,28.36,-25.9,-.45,36.42],
  [-8.9,-.45,17,10.35,3.4,43],[10.35,-.45,25,27.1,3.4,43],[-27.1,-.45,36.45,-8.9,3.4,43],[19.95,-9.15,37,23.7,-3.4,49.4]]},
 {id:'grotte',nom:'Caverne et puits de lune',boite:[-40,14,-24,40,30,64],plafond:-30,dehors:true,fond:true,vide:[[-40,-26,-24,-27.12,24,64],[27.12,-26,-24,40,24,64],[-40,-26,-24,40,24,-11.9],[-40,-26,51.45,40,24,64],[-40,9.82,-24,40,30,64],[-29.5,-.5,43.2,22.5,10,64]],noms:/front rocheux|embrasure de la baie|voûte et puits ouvert|affleurement du versant/i},
 {id:'couloir',nom:'Couloir technique et lac',boite:[-26.85,-9.4,32.94,26.85,-5.05,41.5],plafond:-6.5,dehors:true,bas:true,autres:[[19.88,-9.4,41.5,26.85,-5.05,50.7]],vide:[
  [-27.1,-9.7,32.7,27.1,-5.0,41.6],[-27.1,-26,41.6,19.9,-4.98,54],[19.9,-9.7,41.6,27.1,-5.0,54],[-26.6,-9.7,20.7,-13.2,-5.0,32.7],[-27.1,-9.7,12.7,27.1,-5.0,20.68]]},
 {id:'armes',nom:'Armurerie et équipement',boite:[-12.94,-9.4,20.68,9.64,-5.05,32.94],plafond:-6.5,portes:['aegis-armory','aegis-outfits'],sousSol:true},
 {id:'quai',nom:'Réserves et départ',boite:[10.11,-9.4,20.68,26.85,-5.05,32.94],plafond:-6.5,portes:['aegis-storage','aegis-mission-access'],sousSol:true},
 {id:'services',nom:'École, bureau, archives, atelier de survie',boite:[-27.2,-4.8,43.1,20.2,-.62,51.6],plafond:-1.60,portes:['aegis-resistance-school','aegis-resistance-office','aegis-resistance-archives','aegis-resistance-maintenance'],jour:true},
]);
// Les pièces fermées d'abord : l'emprise d'un extérieur les englobe.
const PAR_PRIORITE=[...PLANQUE_ZONES].sort((a,b)=>(a.dehors?1:0)-(b.dehors?1:0));
const PAR_ID=new Map(PLANQUE_ZONES.map(z=>[z.id,z])),APPARTEMENT=['centre','ouest','est'];
// Pièce où se trouve un point, ou null dans la rue, la cour et les coursives.
export function planqueZoneAt(x,y,z){
 for(const {id,boite,autres=[]} of PAR_PRIORITE)for(const b of [boite,...autres])if(x>=b[0]&&x<=b[3]&&z>=b[2]&&z<=b[5]&&y>=b[1]-.3&&y<=b[4])return id;
 return null;
}
// Pièces à dessiner depuis un point. `ouverte(id)` : la porte est-elle au moins entrebâillée ?
export function planqueVisibles(x,y,z,ouverte=()=>true){
 // Beyond these new opaque walls, the old baked rooms are visible only
 // through the actual openings. Do not change the existing visibility table.
 if(inDormAnnex({x,y,z})){
  const front=ouverte(DORM_ANNEX_DOORS[1].id),link=ouverte(DORM_ANNEX_DOORS[0].id);
  if(!front&&!link)return new Set();
  if(!front&&link)return new Set(['dortoir']);
 }
 const ici=planqueZoneAt(x,y,z),vues=new Set(),passage=q=>q.portes?.some(ouverte);
 if(ici)vues.add(ici);
 if(APPARTEMENT.includes(ici)){
  if(ici==='centre'){for(const id of ['ouest','est'])if(passage(PAR_ID.get(id)))vues.add(id);}
  else if(passage(PAR_ID.get(ici))){vues.add('centre');const face=ici==='ouest'?'est':'ouest';if(passage(PAR_ID.get(face)))vues.add(face);}
  if(!vues.has('centre')||!passage(PAR_ID.get('centre')))return vues;
 }else if(ici&&!PAR_ID.get(ici).dehors&&!PAR_ID.get(ici).jour&&!passage(PAR_ID.get(ici)))return vues;
 // Dehors, ou par une porte ouverte : les pièces du même niveau, et celles que l'on surplombe depuis la rue.
 // Niveau technique : le couloir, les salles dont la porte est ouverte, la caverne ; la cour par la trémie de l’escalier.
 const escalier=x>17&&z>34&&y<-3.6;
 if(y<-6.6||escalier){for(const q of PLANQUE_ZONES)if(q.bas||q.fond||q.sousSol&&passage(q))vues.add(q.id);if(y<-6.6){if(x>14&&z>36)vues.add('cour');return vues;}}
 const haut=y>-3.4,bas=y<-.7||z>12;
 for(const q of PLANQUE_ZONES){if(vues.has(q.id)||q.bas||q.sousSol||q.id==='ouest'||q.id==='est')continue;const etage=q.boite[1]>-1;if(q.dehors||(etage?haut:bas)&&(q.jour||passage(q)))vues.add(q.id);}
 return vues;
}
// Les plafonds, poutres et luminaires passent en fin de liste : la vue de plan s'arrête avant eux.
export function rangerPlafond(mesh,limite){
 const g=mesh.geometry,p=g.attributes.position,idx=g.index;if(!idx||mesh.userData.planqueBas!==undefined)return;
 const lire=lecteur(g),q=new mesh.position.constructor(),h=new Float32Array(p.count);for(let i=0;i<p.count;i++)h[i]=lire(i,q).applyMatrix4(mesh.matrixWorld).y;   // sommets compacts : hauteur en mètres
 const a=idx.array,bas=[],haut=[];for(let i=0;i<a.length;i+=3)(Math.min(h[a[i]],h[a[i+1]],h[a[i+2]])>limite?haut:bas).push(a[i],a[i+1],a[i+2]);
 mesh.userData.planqueBas=bas.length;if(!haut.length||!bas.length)return;
 a.set(bas);a.set(haut,bas.length);idx.needsUpdate=true;
}
export function createPlanqueDecor(T,scene,{compact=false,renderer=null,economie=false,lampes=[],zones=PLANQUE_ZONES.map(z=>z.id),rdPortal=false,rdC=false,onAsset=null}={}){
 const root=new T.Group();root.name='Planque / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'planque',renderer,economie,residentAnnex:true,niveaux:compact,fusion:compact,rdPortal,rdC,onRefugeAsset:onAsset,geometryFiles:rdPortal&&rdC?{grotte:'grotte-rdc.bin.gz'}:null}),pretes=new Set(),stats={blender:1,zones:0,triangles:0,ancien:null,get zone(){return courante;}};
 let courante,plan=null,clarte=1;const oeil=new T.Vector3();const avant={env:null,force:1},ombres=[];
 async function charger(id){
  if(pretes.has(id))return;
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  const z=await rendu.zone(id);try{z.refugeLamps=collectRefugeLamps(z,lecteur,id);}catch(error){z.refugeLamps=[];console.warn('Refuge / sources optiques ignorées',error);}z.group.visible=false;stats.triangles+=z.triangles;stats.zones++;pretes.add(id);
 }
 // L'ancien décor ne s'efface qu'une fois la pièce neuve prête à prendre sa place.
 function remplacer(racine){
  const boites=zones.filter(id=>pretes.has(id)).flatMap(id=>PAR_ID.get(id).vide||[PAR_ID.get(id).boite]);
  const noms=zones.filter(id=>pretes.has(id)&&PAR_ID.get(id).noms).map(id=>PAR_ID.get(id).noms);
  if(noms.length){const usees=[];racine.traverse(o=>{if(o.isMesh&&noms.some(n=>n.test(o.name||'')))usees.push(o);});for(const o of usees){o.removeFromParent();o.geometry.dispose();}}
  stats.ancien=viderPieces(T,racine,boites);if(compact)stats.restes=reunirRestes(T,racine);
  const tri=(o,vivant)=>{vivant||=PLANQUE_VIVANT.test(o.name||'');if(vivant)return;if(o.isMesh&&!o.isSkinnedMesh)ombres.push(o);for(const c of o.children)tri(c,false);};tri(racine,false);
  return stats.ancien;
 }
 // Dans une pièce refaite, l'ombre des murs est déjà cuite : seuls les personnages et les objets vivants en projettent encore.
 function ombrer(vrai){for(const o of ombres){if(vrai){delete o.userData.noWorldShadow;o.castShadow=!!o.userData.planqueOmbre;}else{o.userData.planqueOmbre=o.castShadow;o.userData.noWorldShadow=true;o.castShadow=false;}}}
 // Téléphone : ce que les murs cachent n'est pas dessiné (decor-visible.js). Le jeu ajoute ses propres objets au fil de leur chargement.
 let visibles=null,recense=0,compte=-1;
 const RANG=new Map(PLANQUE_ZONES.map((z,i)=>[z.id,i])),FERMEES=PLANQUE_ZONES.filter(z=>!z.dehors);
 const pieceDe=b=>{for(const z of FERMEES){const q=z.boite;if(b.min.x>q[0]+.35&&b.max.x<q[3]-.35&&b.min.z>q[2]+.35&&b.max.z<q[5]-.35&&b.min.y>q[1]-.1&&b.max.y<q[4])return z.id;}return null;};
 async function voir(url=new URL('./assets/planque/visible.bin.gz',import.meta.url)){
  if(!compact||zones.some(id=>!pretes.has(id)))return false;
  visibles=createVisibles(T,await chargerVisibilite(url),{pieceAt:(x,y,z)=>RANG.get(planqueZoneAt(x,y,z))??-1,pieceDe});
  root.updateMatrixWorld(true);for(const z of rendu.zones.values())z.group.traverse(o=>{if(o.isMesh)visibles.decor(o);});
  return true;
 }
 function recenser(){
  let n=0;scene.traverse(()=>{n++;});if(n===compte)return;compte=n;
  const L=[];const tri=o=>{if(o===root||o.userData.toujoursVu)return;if(o.isMesh&&o.geometry?.attributes?.position)L.push(o);for(const c of o.children)tri(c);};tri(scene);L.forEach(visibles.objet);
 }
 // Écran de chargement, téléphone : les objets du jeu passent aussi par la carte graphique, par petits lots, dans un coin de deux points.
 async function prechaufferVivant({camera,lot=30,etape}={}){
  if(!compact||!renderer?.isWebGLRenderer)return false;
  const L=[],lampes_=[],masques=new Map(),coupes=new Set();const tri=o=>{if(!o.visible||o===root)return;if(o.isLight)lampes_.push(o);if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.material)L.push(o);for(const c of o.children)tri(c);};tri(scene);
  const vues=new Set(),uniques=L.filter(o=>{const m=Array.isArray(o.material)?o.material:[o.material],cle=m.map(q=>q.uuid).join()+o.geometry?.uuid;return !vues.has(cle)&&vues.add(cle);});
  const CANAL=30,masque=camera.layers.mask,taille=renderer.getViewport(new T.Vector4()),coin=renderer.getScissor(new T.Vector4()),coupe=renderer.getScissorTest();
  for(const l of lampes_){masques.set(l,l.layers.mask);l.layers.enable(CANAL);}
  try{
   for(let i=0;i<uniques.length;i+=lot){
    const part=uniques.slice(i,i+lot);for(const o of part){masques.set(o,o.layers.mask);o.layers.enable(CANAL);if(o.frustumCulled){coupes.add(o);o.frustumCulled=false;}}
    camera.layers.set(CANAL);renderer.setScissorTest(true);renderer.setScissor(0,0,2,2);renderer.setViewport(0,0,2,2);
    try{renderer.render(scene,camera);renderer.getContext().flush();}finally{renderer.setViewport(taille);renderer.setScissor(coin);renderer.setScissorTest(coupe);camera.layers.mask=masque;for(const o of part){o.layers.mask=masques.get(o);masques.delete(o);if(coupes.delete(o))o.frustumCulled=true;}}
    etape?.(Math.min(uniques.length,i+lot),uniques.length);await new Promise(r=>setTimeout(r,0));
   }
  }finally{for(const l of lampes_)l.layers.mask=masques.get(l);}
  return uniques.length;
 }
 // Vu d'en haut depuis une coursive, l'étage reste dessiné ; depuis le bas il s'efface pour montrer les pièces.
 function enPlan(vrai,y=0){
  const etat=vrai?(y>3?'haut':'bas'):'non';if(plan===etat)return;plan=etat;
  for(const [id,z] of rendu.zones){const limite=PAR_ID.get(id).plafond,coupe=vrai&&!(id==='coursives'&&etat==='haut');z.group.updateWorldMatrix(true,true);z.group.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;if(coupe)rangerPlafond(o,limite);if(o.userData.planqueBas!==undefined){o.geometry.setDrawRange(0,coupe?o.userData.planqueBas:Infinity);}});}
 }
 function suivre({x,y,z,vue='sol',ouverte,camera=null,rdIsolated=false}){
  const tout=vue==='plan'||vue==='drone';if(compact&&vue==='plan'){for(const q of rendu.zones.values())q.group.visible=true;rendu.eloigner(oeil,{force:2});}enPlan(vue==='plan',y);
  const vues=tout?null:rdIsolated?new Set():planqueVisibles(x,y,z,ouverte),id=tout||rdIsolated?null:planqueZoneAt(x,y,z);
  for(const [n,q] of rendu.zones){const v=!vues||vues.has(n);if(q.group.visible!==v)q.group.visible=v;}
  if(visibles&&!rdIsolated){if(tout||!camera)visibles.tout();else{if(--recense<0){recense=90;recenser();}visibles.suivre(camera,vues);}}
  // Téléphone : arrondis et petites pièces seulement de près.
  if(compact&&vue!=='plan'&&!rdIsolated)rendu.eloigner(oeil.set(x,y+1.6,z));
  if(id===courante)return id;
  const q=id&&rendu.zones.get(id),dedans=!!(courante&&rendu.zones.get(courante));if(!!q!==dedans)ombrer(!q);
  if(!avant.env){avant.env=scene.environment;avant.force=scene.environmentIntensity;}
  // Les lampes du jeu n'éclairent plus que ce qui bouge : elles se mettent au niveau de la pièce.
  for(const [lampe,part] of lampes){lampe.userData.planqueForce??=lampe.intensity;lampe.intensity=lampe.userData.planqueForce*(q?part:1);}
  scene.environment=q?q.env:avant.env;scene.environmentIntensity=(q?q.KE:avant.force)*clarte;
  rendu.reste.setRGB(...(q?[.52,.51,.54]:[.45,.45,.50]));courante=id;return id;
 }
 // Alerte : la part de ciel et de plafonniers que reçoivent les personnages baisse avec le reste.
 return {root,zones,charger,assombrir(k=1){clarte=k;courante=undefined;},voir,get visibles(){return visibles;},pret:id=>pretes.has(id),remplacer,suivre,rendu,prechauffer:o=>rendu.prechauffer({scene,...o}),prechaufferVivant,stats,dispose:rendu.dispose};
}
