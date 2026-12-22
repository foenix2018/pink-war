// Chapitre 1, « Le Dernier Signal » : assemble les zones calculées dans Blender (m18-rendu.js), le ciel d'aube,
// les portes et la cabine mobiles, la lumière qui suit les personnages et les impacts sur le décor visible.
import {createM18Rendu} from './m18-rendu.js';
import {impactsRapides} from './m01-impacts.js';
// Soleil de l'aube : même direction que dans la cuisson (tools/blender/m01/zones/commun.py).
export const M01_SOLEIL=Object.freeze([.72,.50,.48]);
const AUBE=[...M01_SOLEIL,0xffd2ae,2.2];
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages ; `voit` : zones visibles d'ici.
export const M01_ZONES=Object.freeze([
 {id:'cour',nom:'Cour de la caserne',sol:AUBE,ciel:true,voit:['ville','cour','station','hangar']},
 {id:'station',nom:'Station AEGIS 07',sol:[.2,1,.35,0xffe6cc,1],voit:['ville','cour','station','hangar']},
 {id:'hangar',nom:'Hangar',sol:[.15,1,.25,0xe9f0ff,1.05],voit:['ville','cour','station','hangar','rue']},
 {id:'rue',nom:'Quartier des secours',sol:AUBE,ciel:true,voit:['ville','station','hangar','rue','annexe','ilot']},
 {id:'annexe',nom:'Annexe médicale',sol:[.3,1,.2,0xf1f6ff,.95],voit:['ville','rue','annexe','boutique','ilot']},
 {id:'boutique',nom:'Boutique ouest',sol:[.35,1,.2,0xffeedd,.95],voit:['ville','annexe','boutique','ilot']},
 {id:'ilot',nom:'Îlot effondré',sol:AUBE,ciel:true,voit:['ville','rue','annexe','boutique','ilot','viaduc']},
 {id:'viaduc',nom:'Carrefour du viaduc',sol:AUBE,ciel:true,voit:['ville','ilot','viaduc','a3']},
 {id:'a3',nom:'Relais A3',sol:AUBE,ciel:true,voit:['ville','viaduc','a3','archives','serre']},
 {id:'archives',nom:'Archives végétales',sol:[.4,1,.3,0xf3f6e4,1.1],voit:['ville','a3','archives','serre']},
 {id:'serre',nom:'Grande serre',sol:[.45,1,.3,0xf6f8ea,1.2],voit:['ville','archives','serre']},
]);
const RANG=new Map(M01_ZONES.map((z,i)=>[z.id,i]));
// Zone où se trouve un point du parcours (mètres du jeu). Les seuils sont ceux des portes visibles.
export function m01ZoneAt(x,z){
 if(x>109.4&&z>-86.4)return z>-41.7?'serre':'archives';
 if(x>85.6)return 'a3';
 if(x>53.9&&z<-70)return 'viaduc';
 if(z<=-76.2)return 'ilot';
 if(x>21.2&&x<35&&z<-49.95)return z<-63.8?'boutique':'annexe';
 if(x<13.2)return z>2.8?'cour':z>-13.1?'station':z>-37.2?'hangar':'rue';
 return z>2.8?'cour':'rue';
}
// Pièces mobiles, cuites avec leur zone : axe et course (m) d'ouverture.
export const M01_PIECES=Object.freeze({
 annexe:[['rue','porteG','x',-2.75],['rue','porteD','x',2.75]],
 ouest:[['annexe','ouestG','x',-1.25],['annexe','ouestD','x',1.25]],
 viaduc:[['ilot','sas7','y',3.45]],
 a3:[['viaduc','sas8','y',3.45]],
 grille:[['a3','sas9','y',-2.55]],
 archives:[['archives','arcG','x',-1.5],['archives','arcD','x',1.5]],
 serre:[['archives','serG','x',-1.88],['archives','serD','x',1.88]],
 cage:[['serre','liftG','x',-2.08],['serre','liftD','x',2.08]],
});
export function createM01Decor(T,scene,{compact=false}={}){
 const root=new T.Group();root.name='Chapitre 1 / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'m01'});
 const travaux=[{id:'ville',nom:'Vesper'},...M01_ZONES],pretes=new Set(),actionneurs=new Map();
 let cabine=null,relais=null;const stats={blender:1,zones:travaux.length,triangles:0,get zone(){return courante;}};
 async function charger(id){
  if(pretes.has(id))return;
  // Un premier essai interrompu ne doit pas laisser un décor à moitié monté.
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  const z=await rendu.zone(id);z.group.traverse(o=>{if(o.isMesh)impactsRapides(T,o);});stats.triangles+=z.triangles;pretes.add(id);
 }
 // À appeler quand toutes les zones sont là : ciel, portes, cabine.
 async function finir(){
  const ciel=await new T.TextureLoader().loadAsync(new URL(`./assets/m01/ciel${compact?'-m':''}.webp`,import.meta.url).href);
  ciel.mapping=T.EquirectangularReflectionMapping;ciel.colorSpace=T.SRGBColorSpace;
  scene.background=ciel;scene.backgroundIntensity=rendu.ciel;scene.backgroundRotation.y=0;
  for(const [nom,liste] of Object.entries(M01_PIECES))actionneurs.set(nom,liste.map(([zone,piece,axe,course])=>{
   const g=rendu.zones.get(zone).pieces.get(piece);if(!g)throw Error(`Pièce mobile absente : ${zone} / ${piece}`);return {g,axe,course};}));
  cabine=rendu.zones.get('serre').pieces.get('cabine');relais=rendu.zones.get('viaduc').pieces.get('relais');
 }
 const ouvrir=(nom,part)=>{for(const {g,axe,course} of actionneurs.get(nom)||[]){const v=course*part;if(g.position[axe]===v)continue;g.position[axe]=v;g.updateMatrixWorld(true);}};
 const descendre=y=>{if(cabine&&cabine.position.y!==y){cabine.position.y=y;cabine.updateMatrixWorld(true);}};
 const alimenter=v=>{if(relais)relais.visible=v;};
 let courante=null,images=0;
 // Les deux premières images dessinent tout : textures et reflets sont prêts avant le départ.
 function suivre(x,z){
  const id=m01ZoneAt(x,z),tout=images++<2;
  if(id===courante&&images!==3)return M01_ZONES[RANG.get(id)];
  courante=id;const c=M01_ZONES[RANG.get(id)],zone=rendu.zones.get(id);
  for(const [n,q] of rendu.zones)q.group.visible=tout||c.voit.includes(n);
  scene.environment=zone.env;scene.environmentIntensity=zone.KE*(c.ciel?1.25:.9);   // à contre-jour, une silhouette ennemie reste lisible
  rendu.reste.setRGB(...(c.ciel?[.37,.40,.47]:[.56,.56,.58]));
  return c;
 }
 return {root,travaux,charger,pret:id=>pretes.has(id),finir,zones:rendu.zones,suivre,ouvrir,descendre,alimenter,visible:id=>!!rendu.zones.get(id)?.group.visible,dispose:rendu.dispose,stats};
}
