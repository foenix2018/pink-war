// Un seul monde pour les véhicules : hangar B, double sas et vallée dans le même repère (celui de la vallée). Module pur.
// La porte extérieure est creusée dans la falaise (tools/blender/porte-hangar) : on la franchit en roulant ou en volant, sans changer de scène.
import {RD_HANGAR,RD_HANGAR_OUTER} from './aegis-rd-layout.js?v=rd5-z2-zones-abc-rd-work-hangar2';
import {createHangarTerrain,measureAt,PARK} from './hangar-drive-physics.js?v=5';
import * as V from './t01-vallee-terrain.js?v=3-porte';
import {valleySurface} from './shaheen-arcade.js?v=3-porte';
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
export const PORTE=Object.freeze({x:17.2,z:-1,largeur:RD_HANGAR.width,hauteur:RD_HANGAR.height,profondeur:RD_HANGAR.depth,course:RD_HANGAR.travel});
export const DECALAGE=Object.freeze({x:PORTE.x-RD_HANGAR_OUTER.x,z:PORTE.z-RD_HANGAR_OUTER.z});
export const PORTES=Object.freeze({interieure:RD_HANGAR.z+DECALAGE.z,exterieure:PORTE.z});
/** Limite entre les deux sols, un mètre devant la porte : le tablier y est plan, à la hauteur du hangar. */
export const SEUIL=0;
export const versVallee=p=>({...p,x:p.x+DECALAGE.x,z:p.z+DECALAGE.z});
export const versHangar=p=>({...p,x:p.x-DECALAGE.x,z:p.z-DECALAGE.z});
export const PLACE=Object.freeze(Object.fromEntries(Object.entries(PARK).map(([k,p])=>[k,Object.freeze(versVallee(p))])));
/** Vrai sous la falaise : cavité du hangar, double sas, et le mètre de tablier devant la porte. */
export const dansHangar=(x,z)=>z<SEUIL&&(z<PORTES.interieure+.4?x>7.7&&x<37.5:Math.abs(x-PORTE.x)<PORTE.largeur/2+.05);
const NOMS={interieure:'PORTE DU HANGAR',exterieure:'PORTE EXTÉRIEURE'};
/** Double sas automatique : la porte s'ouvre devant qui s'en approche, jamais les deux à la fois, jamais sur quelqu'un. */
export function creerSas(kind,{interieure=0}={}){
 const etat={interieure:{open:borne(interieure,0,1),requested:interieure>.5?1:0},exterieure:{open:0,requested:0}},noeuds={};
 let cap=0,voulue=null,forcee=null,avant=null,qui=null;
 const sujet=(e,p)=>p?{x:p.x,z:p.z,mx:.3,mz:.3,pied:true}:(m=>({x:e.x,z:e.z,mx:m.x,mz:m.z}))(measureAt(kind,e));
 const dans=(s,id,marge)=>Math.abs(s.z-PORTES[id])<s.mz+marge&&Math.abs(s.x-PORTE.x)<PORTE.largeur/2+s.mx+.15;
 const ecart=(s,id)=>Math.abs(PORTES[id]-s.z)-s.mz,enFace=s=>Math.abs(s.x-PORTE.x)<PORTE.largeur/2+1.5,autre=id=>id==='interieure'?'exterieure':'interieure';
 function step(dt,e,p=null){
  dt=borne(dt||0,0,.2);const s=sujet(e,p),v=avant!==null&&qui===!!p&&dt>0?(s.z-avant)/dt:0;avant=s.z;qui=!!p;
  if(Math.abs(v)>.3&&Math.abs(v)<60)cap=Math.sign(v);
  const portee=(s.pied?2.6:7)+Math.abs(v)*1.7,devant=['interieure','exterieure'].filter(id=>cap*(PORTES[id]-s.z)>0&&ecart(s,id)<portee&&enFace(s)).sort((a,b)=>ecart(s,a)-ecart(s,b))[0]||null;
  if(forcee&&ecart(s,forcee)>10)forcee=null;
  // Une porte appelée reste appelée tant qu'on est devant elle et qu'on ne s'en éloigne pas franchement.
  const tenue=voulue&&enFace(s)&&ecart(s,voulue)<(s.pied?3.2:9)&&v*Math.sign(PORTES[voulue]-s.z)>-.9;
  voulue=forcee||(tenue&&!(devant&&etat[devant].open>.001)?voulue:devant)||(voulue&&dans(s,voulue,.6)?voulue:null);
  // Derrière le 4×4, la porte attend que la vue extérieure soit passée elle aussi.
  const passage=kind==='t01'&&!s.pied&&!forcee&&enFace(s)?['interieure','exterieure'].find(id=>etat[id].open>.5&&ecart(s,id)<4.5):null;
  for(const id of ['interieure','exterieure']){
   const g=etat[id],b=etat[autre(id)];g.requested=(voulue===id||passage===id)&&b.open<=.001?1:0;
   const occupee=dans(sujet(e),id,.35)||p&&dans(s,id,.25);
   if(!(g.requested<g.open&&occupee))g.open=borne(g.open+Math.sign(g.requested-g.open)*Math.min(Math.abs(g.requested-g.open),dt/1.2),0,1);
   for(const n of noeuds[id]||[])n.node.position.y=n.origine+PORTE.course*g.open;
  }
 }
 const proche=(e,p)=>{const s=sujet(e,p);return enFace(s)?['interieure','exterieure'].filter(id=>ecart(s,id)<(s.pied?2.6:5)).sort((a,b)=>ecart(s,a)-ecart(s,b))[0]||null:null;};
 return {
  etat,step,
  snapshot:()=>({interieure:{...etat.interieure},exterieure:{...etat.exterieure},voulue,cap}),
  remettre(ouverte=0){Object.assign(etat.interieure,{open:borne(ouverte,0,1),requested:ouverte>.5?1:0});Object.assign(etat.exterieure,{open:0,requested:0});cap=0;voulue=forcee=avant=qui=null;for(const id of ['interieure','exterieure'])for(const n of noeuds[id]||[])n.node.position.y=n.origine+PORTE.course*etat[id].open;},
  /** Commande à la main : utile quand on s'arrête devant la porte ou qu'on veut repartir en marche arrière. */
  activer(e,p=null){const id=proche(e,p);if(!id)return 'Approche de la porte du hangar.';forcee=id;return etat[autre(id)].open>.001?'Le sas ferme l’autre porte, puis ouvre celle-ci.':'Ouverture de la porte.';},
  contexte(e,p=null){const id=proche(e,p);return id&&voulue!==id&&etat[id].open<.5?NOMS[id]+' · OUVRIR':'';},
  bloque(x,z,y=0){if(Math.abs(x-PORTE.x)>=PORTE.largeur/2+.02)return false;for(const id of ['interieure','exterieure'])if(Math.abs(z-PORTES[id])<PORTE.profondeur/2+.06&&(etat[id].open<.999||y>etat[id].open*PORTE.course-.03))return true;return false;},
  attacher(id,node,origine=node?.position.y){if(node)(noeuds[id]??=[]).push({node,origine});},
 };
}
/** Sol, obstacles et rayons des deux lieux réunis. `hauteur` donne l'altitude du Shaheen : au-dessus de l'entrée, c'est le toit qui compte. */
export function creerTerrainSortie(kind,sas,hauteur=()=>0){
 const h=createHangarTerrain(kind,{blocked:(x,z,y)=>sas.bloque(x+DECALAGE.x,z+DECALAGE.z,y)}),X=DECALAGE.x,Z=DECALAGE.z;
 const bas=()=>hauteur()<=1.45,tablier=(x,z)=>z>=SEUIL&&z<7.3&&x>8.6&&x<25.8;
 const bloque=(x,z)=>dansHangar(x,z)?h.bloque(x-X,z-Z):V.bloque(x,z);
 const local=p=>({x:p.x-X,y:p.y,z:p.z-Z});
 // Façade de béton en avant de la porte (jambages, linteau, projecteurs) : la caméra et les tirs s'y arrêtent.
 function facade(a,b){if(Math.min(a.z,b.z)>1.5)return null;const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),N=Math.max(2,Math.ceil(L/.12));
  for(let i=1;i<=N;i++){const t=i/N,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(z>-1.2&&z<1.5&&y<8.05&&Math.abs(x-PORTE.x)<10.7&&(y>4.42||Math.abs(x-PORTE.x)>PORTE.largeur/2+.1))return t;}return null;}
 function rayon(nom){const libre=rayonLibre(nom);return nom!=='impactVolume'?libre:(a,b)=>{const u=libre(a,b),v=a.z>-1.2?facade(a,b):null;return u===null?v:v===null?u:Math.min(u,v);};}
 function rayonLibre(nom){return (a,b)=>{
  const A=a.z<SEUIL,C=b.z<SEUIL;if(A===C)return A&&(dansHangar(a.x,a.z)||dansHangar(b.x,b.z))?h[nom](local(a),local(b)):V[nom](a,b);
  const k=(SEUIL-a.z)/(b.z-a.z),m={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:SEUIL};
  // Au-dessus du linteau ou à côté de l'entrée, le rayon rencontre le massif de béton.
  const perce=Math.abs(m.x-PORTE.x)<PORTE.largeur/2&&m.y<4.6,un=A?h[nom](local(a),local(m)):V[nom](a,m);if(un!==null)return un*k;if(!perce)return nom==='impactVolume'&&m.y<7.9&&Math.abs(m.x-PORTE.x)<10.3?k:null;
  const deux=A?V[nom](m,b):h[nom](local(m),local(b));return deux===null?null:k+deux*(1-k);
 };}
 return {DEPART:PLACE[kind],bloque,
  solTerrain:(x,z)=>dansHangar(x,z)?0:V.solTerrain(x,z),solRoulant:(x,z)=>dansHangar(x,z)?h.solRoulant(x-X,z-Z):V.solRoulant(x,z),
  adherence:(x,z)=>dansHangar(x,z)||tablier(x,z)?.9:V.adherence(x,z),matiere:(x,z)=>dansHangar(x,z)||tablier(x,z)?'concrete':V.matiere(x,z),
  surface:(x,z)=>dansHangar(x,z)?bas()||z<PORTES.exterieure-9?h.surface(x-X,z-Z):8:valleySurface(x,z,V.solTerrain),
  impactSol:rayon('impactSol'),impactVolume:rayon('impactVolume')};
}
/** Plafond du hangar et linteau des portes pour le Shaheen ; hors de l'entrée, rien ne le limite. Vrai si l'appareil s'est présenté trop haut. */
export function limiterShaheen(avant,e,terrain){
 if(e.mode!=='pilote')return false;const m=measureAt('shaheen',e);if(e.z-m.z>=PORTES.exterieure+.3||!dansHangar(PORTE.x,Math.min(e.z,-.1))||Math.abs(e.x-PORTE.x)>21)return;
 if(avant.y>4.2)return;                                                      // au-dessus du toit
 const sous=['interieure','exterieure'].some(id=>Math.abs(e.z-PORTES[id])<m.z),plafond=(sous?PORTE.hauteur:5.8)-m.height-.2;
 if(e.y>plafond){if(avant.y>plafond+.05&&e.z>PORTES.exterieure){Object.assign(e,{x:avant.x,z:avant.z,yaw:avant.yaw,vz:Math.max(0,e.vz)});return true;}e.y=plafond;e.vy=Math.min(0,e.vy);}
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 for(const [x,z]of [[0,0],[-4.45,-3.66],[4.45,-3.66],[-4.45,4.59],[4.45,4.59],[0,-6.65],[0,6.52],[-2,-5],[2,-5],[-2,5],[2,5]])if(!Number.isFinite(terrain.surface(e.x+c*x+s*z,e.z-s*x+c*z))){Object.assign(e,{x:avant.x,z:avant.z,yaw:avant.yaw,vx:0,vz:0});return;}
}
/** À pied, revenir vers le laboratoire rend la main au refuge ; garé à sa place, l'engin suffit. */
export const rentreAuRefuge=p=>p.z<39.6+DECALAGE.z&&p.x>7&&p.x<38;
export const gare=(kind,s)=>{const p=PLACE[kind];return Math.hypot(s.x-p.x,s.z-p.z)<1.25&&Math.abs(Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw)))<.42&&Math.hypot(s.u??s.vx??0,s.w??s.vz??0)<.35&&(kind!=='shaheen'||s.phase==='sol');};
