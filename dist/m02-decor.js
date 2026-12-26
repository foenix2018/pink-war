// Chapitre 2, « Les Profondeurs » : assemble les zones calculées dans Blender (m18-rendu.js), le plafond de brume de Vesper,
// la pluie, les portes mobiles, les écrans du local radio et la lumière qui suit les personnages.
import {createM18Rendu} from './m18-rendu.js?v=optique-1';
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages ; `voit` : zones visibles d'ici ; `ciel` : à l'air libre.
export const M02_ZONES=Object.freeze([
 {id:'arrivee',nom:'Monte-charge et couloir de service',sol:[.15,1,.35,0xdfe9e2,1.0],voit:['arrivee','soins','radio','marche']},
 {id:'soins',nom:'Dispensaire des Épars',sol:[.3,1,.25,0xecf5ec,1.05],voit:['arrivee','soins']},
 {id:'radio',nom:'Local radio',sol:[-.25,1,-.35,0xffd9a6,.85],voit:['arrivee','radio']},
 {id:'marche',nom:'Marché couvert',sol:[.2,1,.3,0xffdcb4,1.0],voit:['arrivee','marche','rueN','ville']},
 {id:'rueN',nom:'Rue des Bas-Niveaux',sol:[.45,1,.5,0xe6c4d6,1.05],ciel:true,voit:['ville','marche','rueN','rueS']},
 {id:'rueS',nom:'Passerelles du Transit',sol:[-.35,1,.45,0xd3d3ee,1.05],ciel:true,voit:['ville','marche','rueN','rueS','cour']},
 {id:'cour',nom:'Parvis de la tour',sol:[-.3,1,.6,0xe8dcea,1.1],ciel:true,voit:['ville','rueS','cour','tour']},
 {id:'tour',nom:'Tour du Transit',sol:[.25,1,.45,0xffe6cb,1.05],voit:['ville','rueS','cour','tour','coffre','quai']},
 {id:'coffre',nom:'Coffre de données',sol:[.2,1,.2,0xd6ecff,1.05],voit:['tour','coffre','quai']},
 {id:'quai',nom:'Quai du convoi 03',sol:[-.3,1,.25,0xf1ecdf,1.1],voit:['tour','coffre','quai']},
]);
const RANG=new Map(M02_ZONES.map((z,i)=>[z.id,i]));
// Zone où se trouve un point du parcours. Les seuils sont ceux des portes visibles.
export function m02ZoneAt(x,z){
 if(z>79.7){
  if(x<12)return 'marche';
  if(z>90)return 'arrivee';
  return x<28?'soins':'radio';
 }
 if(z>8)return 'rueN';
 if(z>-61)return 'rueS';
 if(z>-82.2)return 'cour';
 return x<-14.1?'coffre':x>14.1?'quai':'tour';
}
// Pièces mobiles, cuites avec leur zone : axe et course (m) d'ouverture.
export const M02_PIECES=Object.freeze({
 monte:[['arrivee','monte','y',2.68]],
 radio:[['radio','radio','y',2.70]],
 marche:[['arrivee','marche','y',2.86]],
 grille:[['marche','grille','y',4.18]],
 barrage:[['rueS','barrage','y',-3.62]],
 transit:[['rueS','transit','y',4.05]],
 tour:[['cour','porteG','x',-3.02],['cour','porteD','x',3.02]],
 coffre:[['tour','coffre','y',3.45]],
 quai:[['tour','quai','y',3.45]],
 convoi:[['quai','convoi','y',5.8]],
 fiche:[['radio','fiche','x',-.20]],
});
// Objets du scénario qui apparaissent ou disparaissent.
export const M02_OBJETS=Object.freeze({
 volant:['marche','volant'],badge:['tour','badge'],module:['coffre','module'],
 ecrans:['radio','ecrans'],travail:['radio','travail'],charge:['radio','charge'],signal:['radio','signal'],
});
// Pluie : traits fins tirés dans une boîte qui accompagne la caméra ; aucun dans les salles.
function pluie(T,compact){
 const n=compact?420:900,p=new Float32Array(n*6),q=new Float32Array(n*2);
 let s=7;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<n;i++){const x=r(),y=r(),z=r();p.set([x,y,z,x,y,z],i*6);q.set([0,1],i*2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('bout',new T.BufferAttribute(q,1));
 const u={t:{value:0},oeil:{value:new T.Vector3()}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute float bout;uniform float t;uniform vec3 oeil;varying float vA;
void main(){vec3 b=vec3(18.0,11.0,18.0);vec3 q=position*b;q.y-=t*(13.0+position.x*4.0);q.x+=t*.55;vec3 o=oeil-b*.5;q=mod(q-o,b)+o;
float h=.16+position.z*.22;q.y+=bout*h;q.x-=bout*h*.042;vec4 v=viewMatrix*vec4(q,1.0);float d=-v.z;vA=smoothstep(.5,1.8,d)*(1.0-smoothstep(5.5,9.0,d))*step(.02,q.y)*(.35+.65*position.x);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(.74,.72,.86,vA*.30);}`});
 const o=new T.LineSegments(g,m);o.name='Chapitre 2 / pluie';o.frustumCulled=false;o.visible=false;o.raycast=()=>{};o.userData.noWorldShadow=o.userData.noCeilingCollision=true;
 return {objet:o,suivre(oeil,temps){u.t.value=temps%600;u.oeil.value.copy(oeil);}};
}
export function createM02Decor(T,scene,{compact=false,renderer=null,economie=false}={}){
 const root=new T.Group();root.name='Chapitre 2 / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'m02',renderer,economie}),averse=pluie(T,compact);scene.add(averse.objet);
 const travaux=[{id:'ville',nom:'Ville haute de Vesper'},...M02_ZONES],pretes=new Set(),actionneurs=new Map(),objets=new Map();
 const stats={blender:1,zones:travaux.length,triangles:0,get zone(){return courante;}};
 async function charger(id){
  if(pretes.has(id))return;
  // Un premier essai interrompu ne doit pas laisser un décor à moitié monté.
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  const z=await rendu.zone(id);stats.triangles+=z.triangles;pretes.add(id);
 }
 const trouver=(zone,piece)=>{const g=rendu.zones.get(zone)?.pieces.get(piece);if(!g)throw Error(`Pièce mobile absente : ${zone} / ${piece}`);return g;};
 // À appeler quand toutes les zones sont là : ciel, portes, objets du scénario.
 async function finir(){
  await rendu.poserCiel(scene,{fichier:compact?'ciel-m':'ciel',intensite:1});
  for(const [nom,liste] of Object.entries(M02_PIECES))actionneurs.set(nom,liste.map(([zone,piece,axe,course])=>({g:trouver(zone,piece),axe,course})));
  for(const [nom,[zone,piece]] of Object.entries(M02_OBJETS))objets.set(nom,trouver(zone,piece));
  // La manivelle tourne autour de son axe réel (4,60 ; 1,18 ; 81,544).
  const roue=objets.get('volant');roue.position.set(4.60,1.18,81.544);for(const m of roue.children)m.position.set(-4.60,-1.18,-81.544);
 }
 const ouvrir=(nom,part)=>{for(const {g,axe,course} of actionneurs.get(nom)||[]){const v=course*part;if(g.position[axe]===v)continue;g.position[axe]=v;g.updateMatrixWorld(true);}};
 const montrer=(nom,vrai)=>{const g=objets.get(nom);if(g&&g.visible!==!!vrai)g.visible=!!vrai;};
 let courante=null,images=0,chaud=false;
 const prechauffer=async options=>{chaud=await rendu.prechauffer({scene,...options});courante=null;return chaud;};
 // Sans préparation préalable, les deux premières images dessinent tout : textures et reflets sont prêts avant le départ.
 function suivre(x,z){
  const id=m02ZoneAt(x,z),tout=!chaud&&images++<2;
  if(id===courante&&(chaud||images!==3))return M02_ZONES[RANG.get(id)];
  courante=id;const c=M02_ZONES[RANG.get(id)],zone=rendu.zones.get(id);
  for(const [n,q] of rendu.zones)q.group.visible=tout||c.voit.includes(n);
  scene.environment=zone.env;scene.environmentIntensity=zone.KE*(c.ciel?1.25:1);
  rendu.reste.setRGB(...(c.ciel?[.42,.40,.50]:[.55,.55,.57]));averse.objet.visible=!!c.ciel;
  return c;
 }
 return {root,travaux,charger,pret:id=>pretes.has(id),finir,prechauffer,zones:rendu.zones,suivre,ouvrir,montrer,roue:a=>{const g=objets.get('volant');if(g&&g.rotation.z!==a){g.rotation.z=a;g.updateMatrixWorld(true);}},
  pluie:averse.suivre,visible:id=>!!rendu.zones.get(id)?.group.visible,dispose:rendu.dispose,stats};
}
