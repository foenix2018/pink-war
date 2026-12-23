// Stand de tir : la halle calculée dans Blender (tools/blender/stand) remplace l'ancien décor du champ de tir.
// Restent vivants : cibles, commandes, écrans, armes du râtelier, sac de frappe. Les règles du stand (shooting-range.js) ne changent pas.
import {createM18Rendu} from './m18-rendu.js';
import {RANGE_TERMINALS} from './range-terminal-layout.js';
import {STAND_SOLIDES} from './stand-solides.js';
export const STAND_ZONES=Object.freeze(['poste','champ']);
export const STAND_JOINT=17.4;   // z où la zone des postes rejoint le champ de tir
// `?decor=ancien` garde l'ancien stand ; il sert aussi de repli si un fichier manque ou si le moteur n'est pas WebGL.
export const standBlenderVoulu=(renderer,search='')=>!!renderer?.isWebGLRenderer&&new URLSearchParams(search).get('decor')!=='ancien';
const NUIT=0x070b14,PORTILLON=[-8.77,35.805];   // axe des charnières
let ciblePromise=null;
const chargerCible=()=>ciblePromise||=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/stand/cible.glb',import.meta.url).href)).catch(e=>{ciblePromise=null;throw e;});

export async function createStandDecor(T,scene,{renderer,compact=false,economie=false,etape}={}){
 const root=new T.Group();root.name='Stand / décor Blender';
 const rendu=createM18Rendu(T,root,{compact,dossier:'stand',renderer,economie,niveaux:compact});
 let fait=0;const suite=v=>{etape?.(++fait,STAND_ZONES.length+1);return v;};
 const [cible]=await Promise.all([chargerCible().then(suite),...STAND_ZONES.map(id=>rendu.zone(id).then(suite))]);
 const oeil=new T.Vector3(),avant={},stats={blender:1,zones:rendu.zones.size,triangles:[...rendu.zones.values()].reduce((n,z)=>n+z.triangles,0),retires:0};
 let art=null,actif=false,courante=null;const ajouts=[];
 // Mécanique commune à toutes les cibles : quatre pièces modelées, partagées, jamais copiées.
 const modele={};cible.scene.updateMatrixWorld(true);
 for(const nom of ['plaque','charniere','mat','pied']){
  const o=cible.scene.getObjectByName(nom);if(!o)throw Error('Cible incomplète : '+nom);
  modele[nom]=[];o.traverse(m=>{if(m.isMesh){const q=m.material;if(q.map){q.emissive.setHex(0xffffff);q.emissiveMap=q.map;q.emissiveIntensity=.10;q.map.anisotropy=compact?2:8;}modele[nom].push({geometry:m.geometry,material:q});}});
 }
 // L'ancien décor s'efface avant d'avoir été dessiné une seule fois : il n'occupe jamais la mémoire graphique.
 function installer(stand){
  art=stand;const garder=new Set(art.vivants);for(const o of garder)if(o.parent!==art.root)art.root.add(o);
  for(const o of [...art.root.children])if(!garder.has(o)){o.traverse(n=>{if(n.isMesh||n.isLine){n.geometry?.dispose();stats.retires++;}});o.removeFromParent();}
  art.root.add(root);
  // Écrans tactiles : même image et même pose que la zone sensible (range-terminal-layout.js).
  const plan=new T.PlaneGeometry(1,1),ecran=art.ecranTerminal;
  if(ecran){ecran.emissiveIntensity=.62;for(const t of RANGE_TERMINALS){const m=new T.Mesh(plan,ecran);m.name='Écran tactile / voie';m.position.set(t.x,t.y,t.z);m.scale.set(t.width,t.height,1);m.rotation.x=t.tilt;m.userData.noWorldShadow=true;art.root.add(m);ajouts.push(m);}}
  art.poserCible(modele);
  const sac=art.obstacles.filter(o=>o.id==='range-heavy-bag');art.obstacles.splice(0,art.obstacles.length,...STAND_SOLIDES.map(o=>({...o})),...sac);
  // Les lampes du jeu n'éclairent plus que ce qui bouge ; elles prennent la couleur des cloches de la halle.
  const L=art.lumieres;L.voute.color.setHex(0xffe0bd);L.voute.groundColor.setHex(0x2c2a28);L.voute.intensity=.62;L.ambiance.color.setHex(0xb8c4d8);L.ambiance.intensity=.16;
  L.cle.color.setHex(0xffd2a0);L.cle.intensity=.42;L.appoint.color.setHex(0x8fb2ff);L.appoint.intensity=.30;
  for(const s of L.travees){s.color.setHex(0xffc890);s.intensity=46;s.castShadow=false;}L.ratelier.color.setHex(0xffd8a8);L.ratelier.intensity=26;
  art.decor=api;
 }
 function activer(vrai){
  if(vrai===actif)return;actif=vrai;
  if(vrai){Object.assign(avant,{env:scene.environment,force:scene.environmentIntensity,fond:scene.background});scene.background=new T.Color(NUIT);rendu.reste.setRGB(.50,.48,.47);courante=null;suivre(oeil.set(0,1.65,24),0);}
  else{scene.environment=avant.env;scene.environmentIntensity=avant.force;scene.background=avant.fond;}
 }
 // Reflets de la zone où l'on se trouve, brasero qui tremble, petites pièces seulement de près sur téléphone.
 // Portillon du refuge : pièce mobile, charnières côté est ; il s'ouvre dans le sas.
 const portillon=rendu.zones.get('poste')?.pieces.get('portillon')||null;let ouvert=-1;
 function porte(v){
  if(!portillon||v===ouvert)return;ouvert=v;const a=1.54*v*v*(3-2*v),c=Math.cos(a),s=Math.sin(a),[x,z]=PORTILLON;
  portillon.rotation.y=a;portillon.position.set(x-(x*c+z*s),0,z-(-x*s+z*c));portillon.updateMatrixWorld(true);
 }
 function suivre(p,temps=0,sortie=0){
  if(!actif)return;porte(sortie);const id=p.z<STAND_JOINT?'champ':'poste',z=rendu.zones.get(id);
  if(id!==courante){courante=id;scene.environment=z.env;scene.environmentIntensity=z.KE*.9;}
  const f=.90+.07*Math.sin(temps*7.3)+.05*Math.sin(temps*12.7+1.3)+.04*Math.sin(temps*23.1+.4);for(const q of rendu.zones.values())q.force.value=f;
  if(compact)rendu.eloigner(p);
 }
 const api={root,rendu,stats,installer,activer,suivre,porte,portillon,get actif(){return actif;},get zone(){return courante;},
  prechauffer:o=>rendu.prechauffer({scene,...o}),
  dispose(){activer(false);for(const m of ajouts)m.removeFromParent();ajouts[0]?.geometry.dispose();rendu.dispose();root.removeFromParent();}};
 return api;
}
