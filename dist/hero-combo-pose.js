// Combo du héros vu de l'extérieur : mouvements libres joués en corps entier (hero-combo-motion-data.js), fondus l'un dans l'autre
// sans repasser par la garde. L'arme est sanglée sur la poitrine le temps du combo (rlh-firefighter.js).
import * as T from './vendor/three.webgpu.min.js';
import {HERO_COMBO_MOTION as MOTION} from './hero-combo-motion-data.js';

// Un mouvement par coup du combo de six : droite, gauche, pied droit, gauche, droite, pied gauche. Le jeu reste crosse / poing / pied.
export const COMBO_MOVES=Object.freeze([
 Object.freeze({clip:'cross'}),Object.freeze({clip:'jab'}),Object.freeze({clip:'kick'}),
 Object.freeze({clip:'punchL'}),Object.freeze({clip:'hookR'}),Object.freeze({clip:'kick',mirror:true})]);
// `prise` : images d'élan jouées avant l'impact ; `arret` : l'image se fige un instant au contact ; `retour` : fondu final vers la garde.
export const COMBO_TIMING=Object.freeze({prise:6,arret:.05,fondu:.085,vitesse:1.25,suite:.34,retour:.24});
const smooth=u=>(u=Math.max(0,Math.min(1,u)))*u*(3-2*u);

/** Image du mouvement et poids de la pose, `t` secondes après le début du coup et `delay` l'instant du contact. */
export function comboFrame(step,t,delay=.17){
 const move=COMBO_MOVES[((step|0)%COMBO_MOVES.length+COMBO_MOVES.length)%COMBO_MOVES.length],clip=MOTION.clips[move.clip],k=COMBO_TIMING;
 const debut=Math.max(0,clip.impact-k.prise),apres=t-delay-k.arret;
 const frame=t<delay?debut+(clip.impact-debut)*Math.pow(Math.max(0,t/delay),1.6):clip.impact+Math.max(0,apres)*MOTION.fps*k.vitesse;
 return {move,frame:Math.min(clip.frames-1,frame),w:1-smooth((apres-k.suite)/k.retour)};
}

export function createHeroComboPose({root,actor,hips}){
 const {data,bone}=actor,noms=['Hips','Spine','Spine1','Spine2','Neck','Head',...['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].flatMap(n=>['Left'+n,'Right'+n])];
 const os=noms.map(nom=>{const b=bone(nom);if(!b)return null;let p=0;for(let o=b;o.parent;o=o.parent)p++;const autre=nom.startsWith('Left')?'Right'+nom.slice(4):nom.startsWith('Right')?'Left'+nom.slice(5):nom;
  return {b,nom,autre,p,repos:new T.Quaternion().fromArray(data.bones[actor.bones.indexOf(b)].q),pose:b.quaternion.clone(),depart:b.quaternion.clone(),monde:new T.Quaternion()};}).filter(Boolean).sort((a,b)=>a.p-b.p);
 // Rotation monde de repos : le miroir gauche / droite se fait sur l'écart au repos, pas sur le repère propre de chaque os.
 const reposMonde=new Map();for(const o of os){const q=new T.Quaternion();let i=actor.bones.indexOf(o.b);const chaine=[];while(i>=0){chaine.unshift(i);i=data.bones[i].parent;}for(const k of chaine)q.multiply(new T.Quaternion().fromArray(data.bones[k].q));reposMonde.set(o.nom,q);}
 const rq=new T.Quaternion(),pq=new T.Quaternion(),q=new T.Quaternion(),q2=new T.Quaternion(),tour=new T.Quaternion(),v=new T.Vector3(),h=new T.Vector3(),Y=new T.Vector3(0,1,0);
 const etat={w:0,coup:null,actif:false};let decalage=new T.Vector3(),decalageDepart=new T.Vector3(),turn=0,turnDepart=0;
 function lire(track,f,out){const i=Math.floor(f),j=Math.min(track.length/4-1,i+1);return out.fromArray(track,i*4).slerp(q2.fromArray(track,j*4),f-i);}
 /** `coup` : player.meleeBlow ({step,t,delay,turn,id}). À appeler après l'animation de base ; renvoie le poids de la pose. */
 function poser(coup){
  if(!coup||coup.step==null){etat.w=0;etat.actif=false;etat.coup=null;return 0;}
  const {move,frame,w}=comboFrame(coup.step,coup.t,coup.delay),clip=MOTION.clips[move.clip];
  if(w<=0){etat.w=0;etat.actif=false;return 0;}
  // Nouveau coup : on repart de la pose affichée à l'image d'avant (coup précédent encore tenu, ou garde).
  if(etat.coup!==coup.id){etat.coup=coup.id;for(const o of os)o.depart.copy(etat.actif?o.pose:o.b.quaternion);decalageDepart.copy(etat.actif?decalage:v.set(0,0,0));turnDepart=etat.actif?turn:0;}
  const u=smooth(coup.t/COMBO_TIMING.fondu),i=Math.floor(frame),j=Math.min(clip.frames-1,i+1),k=frame-i;
  let d=(coup.turn||0)-turnDepart;d=Math.atan2(Math.sin(d),Math.cos(d));turn=turnDepart+d*u;tour.setFromAxisAngle(Y,turn);
  root.updateMatrixWorld(true);root.getWorldQuaternion(rq);
  for(const o of os){
   const track=clip.bones[move.mirror?o.autre:o.nom];
   if(track){
    lire(track,frame,q);
    if(move.mirror){ // écart au repos de l'autre côté, réfléchi dans le plan sagittal
     q.multiply(q2.copy(reposMonde.get(o.autre)).invert());q.set(q.x,-q.y,-q.z,q.w).multiply(reposMonde.get(o.nom));}
    q.premultiply(tour).premultiply(rq);o.b.parent.getWorldQuaternion(pq);q.premultiply(pq.invert());
   }else q.copy(o.repos);
   o.pose.copy(o.depart).slerp(q,u);
   if(w<1)o.b.quaternion.slerp(o.pose,w);else o.b.quaternion.copy(o.pose);
   o.b.updateWorldMatrix(false,false);
  }
  // Bassin : hauteur et balancement du mouvement libre, puis pied le plus bas ramené au sol.
  v.fromArray(clip.hips,i*3).lerp(h.fromArray(clip.hips,j*3),k);h.fromArray(clip.hips,clip.impact*3);v.sub(h).setY(0);if(move.mirror)v.x*=-1;v.x*=.6;v.z*=.6;v.clampLength(0,.28); // l'avancée du coup appartient au moteur : bassin d'aplomb à l'impact
  
  decalage.copy(decalageDepart).lerp(v.applyQuaternion(tour),u);
  const s=root.getWorldScale(h).y;root.updateMatrixWorld(true);
  hips.getWorldPosition(v).add(h.copy(decalage).setY(0).multiplyScalar(s*w).applyQuaternion(rq));
  let bas=Infinity;const sol=root.getWorldPosition(h).y;
  for(const [nom,haut] of [['LeftFoot',.10],['RightFoot',.10],['LeftToeBase',.035],['RightToeBase',.035]]){const b=bone(nom);if(b)bas=Math.min(bas,(b.getWorldPosition(h).y-sol)/s-haut);}
  if(Number.isFinite(bas))v.y-=bas*s*w;
  hips.position.copy(hips.parent.worldToLocal(v));root.updateMatrixWorld(true);
  etat.w=w;etat.actif=true;return w;
 }
 return {poser,etat};
}
