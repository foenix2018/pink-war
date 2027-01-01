// Un seul monde pour les véhicules : hangar B, double sas et vallée dans le même repère (celui de la vallée). Module pur.
// La porte extérieure est creusée dans la falaise (tools/blender/porte-hangar) : on la franchit en roulant ou en volant, sans changer de scène.
import {RD_HANGAR,RD_HALL} from './aegis-rd-layout.js?v=rd7-b03';
import {createHangarTerrain,measureAt,PARK,CHASSE_POINTS} from './hangar-drive-physics.js?v=grand-hall-2';
import * as V from './t01-vallee-terrain.js?v=hud-compact-1-pied-1';
import {valleySurface} from './shaheen-arcade.js?v=hud-compact-1-pied-1-b03';
import {massif} from './montagne-terrain.js?v=2';
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
export const PORTE=Object.freeze({x:17.2,z:-1,largeur:RD_HANGAR.width,hauteur:RD_HANGAR.height,profondeur:RD_HANGAR.depth,course:RD_HANGAR.travel});
export const DECALAGE=Object.freeze({x:PORTE.x-RD_HANGAR.x,z:PORTE.z-RD_HANGAR.z});
/** Limite entre les deux sols, un mètre devant la porte : le tablier y est plan, à la hauteur du hangar. */
export const SEUIL=0;
export const versVallee=p=>({...p,x:p.x+DECALAGE.x,z:p.z+DECALAGE.z});
export const versHangar=p=>({...p,x:p.x-DECALAGE.x,z:p.z-DECALAGE.z});
export const PLACE=Object.freeze(Object.fromEntries(Object.entries(PARK).map(([k,p])=>[k,Object.freeze(versVallee(p))])));
const HALL={x0:RD_HALL.x0+DECALAGE.x,x1:RD_HALL.x1+DECALAGE.x,z0:RD_HALL.z0+DECALAGE.z,z1:RD_HALL.z1+DECALAGE.z};
/** Vrai sous la falaise : grotte R&D, grand hall, et le mètre de tablier devant la porte. `y` : au-dessus, c'est la montagne ; plus bas que le sol du hangar, un trou du relief. */
export const dansHangar=(x,z,y=0)=>z<SEUIL&&y<7.6&&y>-1.5&&(z<HALL.z0?x>7.7&&x<37.5:z<HALL.z1?(x>HALL.x0-.1||x>DECALAGE.x-32&&z>DECALAGE.z+60.65&&z<DECALAGE.z+73.15)&&x<HALL.x1+.2:Math.abs(x-PORTE.x)<PORTE.largeur/2+.05);
/** Porte unique et automatique : elle s'ouvre devant l'engin ou la personne qui s'en approche, des deux côtés, et ne se ferme jamais sur quelqu'un. */
export function creerPorte(kind){
 const etat={open:0,requested:0};let vantail=null,avant=null,qui=null,marche=null;
 const sujet=(e,p)=>p?{x:p.x,z:p.z,y:0,mx:.3,mz:.3,pied:true}:(m=>({x:e.x,z:e.z,y:e.y||0,mx:m.x,mz:m.z}))(measureAt(kind,e));
 const dessous=(s,marge)=>Math.abs(s.z-PORTE.z)<s.mz+marge&&Math.abs(s.x-PORTE.x)<PORTE.largeur/2+s.mx+.15;
 const lever=()=>{if(vantail)vantail.node.position.y=vantail.origine+PORTE.course*etat.open;};
 return {
  etat,snapshot:()=>({...etat}),
  /** Depuis que l'on est à pied : point de départ, et vrai si l'on est passé dehors. C'est ce qui distingue rentrer de descendre. */
  get marche(){return marche;},
  step(dt,e,p=null){
   if(!p)marche=null;else{marche??={x:p.x,z:p.z,dehors:false};if(!dansHangar(p.x,p.z,p.elevation??p.y??0))marche.dehors=true;}
   dt=borne(dt||0,0,.2);const s=sujet(e,p),v=avant!==null&&qui===!!p&&dt>0?Math.min(30,Math.abs(s.z-avant)/dt):0;avant=s.z;qui=!!p;
   // Plus on arrive vite, plus elle s'ouvre tôt ; au-dessus de l'entrée, le Shaheen ne la commande pas.
   const portee=(s.pied?4.4:7)+v*1.7+(etat.requested?1.6:0);
   etat.requested=s.y<5&&Math.abs(s.x-PORTE.x)<PORTE.largeur/2+1.5&&Math.abs(s.z-PORTE.z)-s.mz<portee?1:0;
   if(!(etat.requested<etat.open&&(dessous(sujet(e),.35)||p&&dessous(s,.25))))etat.open=borne(etat.open+Math.sign(etat.requested-etat.open)*Math.min(Math.abs(etat.requested-etat.open),dt/1.1),0,1);
   lever();
  },
  remettre(){Object.assign(etat,{open:0,requested:0});avant=qui=marche=null;lever();},
  bloque(x,z,y=0){return Math.abs(x-PORTE.x)<PORTE.largeur/2+.02&&Math.abs(z-PORTE.z)<PORTE.profondeur/2+.06&&(etat.open<.999||y>etat.open*PORTE.course-.03);},
  attacher(node){vantail={node,origine:node.position.y};},
 };
}
/** Sol, obstacles et rayons des deux lieux réunis. `hauteur` donne l'altitude du Shaheen : au-dessus de l'entrée, c'est le toit qui compte. */
export function creerTerrainSortie(kind,porte,hauteur=()=>0){
 const h=createHangarTerrain(kind,{blocked:(x,z,y)=>porte.bloque(x+DECALAGE.x,z+DECALAGE.z,y)}),X=DECALAGE.x,Z=DECALAGE.z;
 const bas=()=>hauteur()<=4.2,ici=(x,z)=>dansHangar(x,z,hauteur()),tablier=(x,z)=>z>=SEUIL&&z<7.3&&x>8.6&&x<25.8;
 const bloque=(x,z)=>ici(x,z)?h.bloque(x-X,z-Z):V.bloque(x,z);
 const local=p=>({x:p.x-X,y:p.y,z:p.z-Z});
 // Façade de béton en avant de la porte (jambages, linteau, projecteurs) : la caméra et les tirs s'y arrêtent.
 function facade(a,b){if(Math.min(a.z,b.z)>1.5)return null;const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),N=Math.max(2,Math.ceil(L/.12));
  for(let i=1;i<=N;i++){const t=i/N,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(z>-1.2&&z<1.5&&y<8.05&&Math.abs(x-PORTE.x)<10.7&&(y>4.42||Math.abs(x-PORTE.x)>PORTE.largeur/2+.1))return t;}return null;}
 function rayon(nom){const libre=rayonLibre(nom);return nom!=='impactVolume'?libre:(a,b)=>{const u=libre(a,b),v=a.z>-1.2?facade(a,b):null;return u===null?v:v===null?u:Math.min(u,v);};}
 function rayonLibre(nom){return (a,b)=>{
  const A=a.z<SEUIL,C=b.z<SEUIL;const sousA=dansHangar(a.x,a.z,a.y),sousB=dansHangar(b.x,b.z,b.y);if(A===C||!sousA&&!sousB)return sousA||sousB?h[nom](local(a),local(b)):V[nom](a,b);
  const k=(SEUIL-a.z)/(b.z-a.z),m={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:SEUIL};
  // Au-dessus du linteau ou à côté de l'entrée, le rayon rencontre le massif de béton.
  const perce=Math.abs(m.x-PORTE.x)<PORTE.largeur/2&&m.y<4.6,un=A?h[nom](local(a),local(m)):V[nom](a,m);if(un!==null)return un*k;if(!perce)return nom==='impactVolume'&&m.y<7.9&&Math.abs(m.x-PORTE.x)<10.3?k:null;
  const deux=A?V[nom](m,b):h[nom](local(m),local(b));return deux===null?null:k+deux*(1-k);
 };}
 return {DEPART:PLACE[kind],bloque,
  solTerrain:(x,z)=>ici(x,z)?0:V.solTerrain(x,z),solRoulant:(x,z)=>ici(x,z)?h.solRoulant(x-X,z-Z):V.solRoulant(x,z),
  vaste:(x,z)=>!!massif()&&!ici(x,z),adherence:(x,z)=>ici(x,z)||tablier(x,z)?.9:V.adherence(x,z),matiere:(x,z)=>ici(x,z)||tablier(x,z)?'concrete':V.matiere(x,z),
  surface:(x,z)=>dansHangar(x,z)&&bas()?h.surface(x-X,z-Z):dansHangar(x,z)&&z>-13&&x<27.5?Math.max(8,massif()?valleySurface(x,z,V.solTerrain):8):valleySurface(x,z,V.solTerrain),
  impactSol:rayon('impactSol'),impactVolume:rayon('impactVolume')};
}
/** Plafond du hangar et linteau des portes pour le Shaheen ; hors de l'entrée, rien ne le limite. Vrai si l'appareil s'est présenté trop haut. */
export function limiterShaheen(avant,e,terrain){
 if(e.mode!=='pilote')return false;const m=measureAt(e.chasse?'chasse':'shaheen',e);if(e.z-m.z>=PORTE.z+.3||!dansHangar(PORTE.x,Math.min(e.z,-.1))||Math.abs(e.x-PORTE.x)>30||e.z<-60)return;
 if(avant.y>4.2)return;                                                      // au-dessus du toit
 const sous=Math.abs(e.z-PORTE.z)<m.z,plafond=(sous||e.chasse?PORTE.hauteur:5.8)-m.height-.2;
 if(e.y>plafond){if(avant.y>plafond+.05&&e.z>PORTE.z){Object.assign(e,{x:avant.x,z:avant.z,yaw:avant.yaw,vz:Math.max(0,e.vz)});return true;}e.y=plafond;e.vy=Math.min(0,e.vy);}
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 for(const [x,z]of e.chasse?CHASSE_POINTS:[[0,0],[-4.45,-3.66],[4.45,-3.66],[-4.45,4.59],[4.45,4.59],[0,-6.65],[0,6.52],[-2,-5],[2,-5],[-2,5],[2,5]])if(!Number.isFinite(terrain.surface(e.x+c*x+s*z,e.z-s*x+c*z))){Object.assign(e,{x:avant.x,z:avant.z,yaw:avant.yaw,vx:0,vz:0});return;}
}
export const gare=(kind,s)=>{const p=PLACE[kind];return Math.hypot(s.x-p.x,s.z-p.z)<1.25&&Math.abs(Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw)))<.42&&Math.hypot(s.u??s.vx??0,s.w??s.vz??0)<.35&&(kind==='t01'||s.phase==='sol');};

/** À pied devant la porte du hangar : le refuge passe la main au monde commun, et la porte s'ouvre. Repère du hangar. */
export const devantSortie=l=>l.z>RD_HALL.z0&&RD_HANGAR.z-l.z<4.2&&Math.abs(l.x-RD_HANGAR.x)<RD_HANGAR.width/2+.4;
/**
 * À pied sous la falaise, la porte refermée derrière soi, le refuge reprend la main sans qu'on le voie. L'engin laissé dehors est regaré.
 * Descendre d'un engin ne suffit jamais : il faut être rentré par la porte, ou s'être éloigné de l'engin en marchant.
 */
export function rentreAuRefuge(kind,p,e,porte){
 if(!dansHangar(p.x,p.z,p.elevation??p.y??0)||porte.etat.open>.001)return false;
 const m=porte.marche,pas=m?Math.hypot(p.x-m.x,p.z-m.z):Infinity,rentre=!m||m.dehors,loin=Math.hypot(p.x-e.x,p.z-e.z);
 if(PORTE.z-p.z<=5.4)return false;
 if(gare(kind,e))return loin>(kind==='t01'?3.4:kind==='chasse'?5.4:9.6);
 if(dansHangar(e.x,e.z,e.y||0))return pas>6&&loin>(kind==='t01'?9:15);
 return rentre||pas>6;
}
