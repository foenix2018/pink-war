// Combo du héros vu de l'extérieur : mouvements libres joués en corps entier (hero-combo-motion-data.js), enchaînés sans repasser par la
// garde. Rien ne se fige : l'élan de chaque os se prolonge dans le coup suivant (inertie amortie), le bassin part avant les épaules et les
// épaules avant les bras, le buste s'arme puis se déroule, et les pieds restent plantés au sol tant qu'ils ne font pas un vrai pas.
// L'arme est sanglée sur la poitrine le temps du combo (rlh-firefighter.js).
import * as T from './vendor/three.webgpu.min.js';
import {HERO_COMBO_MOTION as MOTION} from './hero-combo-motion-data.js';
import {frameDelta} from './frame-timing.js';

// Deux enchaînements de six, joués à tour de rôle ; le jeu reste crosse / poing / pied. `cote` : côté qui frappe (1 droite, -1 gauche).
const coup=(clip,cote,o={})=>Object.freeze({clip,cote,mirror:false,torsion:1,penche:.10,...o});
export const COMBO_CHAINS=Object.freeze([
 Object.freeze([coup('cross',1),coup('jab',-1),coup('kick',1,{penche:-.16}),coup('punchL',-1),coup('hookR',1,{torsion:.7,penche:-.48}),coup('kick',-1,{mirror:true,penche:-.16})]),
 Object.freeze([coup('jab',-1),coup('revers',1,{torsion:.6,penche:0}),coup('kick',-1,{mirror:true,penche:-.16}),coup('marteau',1,{torsion:.6,penche:-.18}),coup('hookR',-1,{mirror:true,torsion:.7,penche:-.48}),coup('kick',1,{penche:-.16})])]);
export const COMBO_MOVES=COMBO_CHAINS[0];
// `prise` : images d'élan jouées avant l'impact ; `ralenti` / `lent` : le geste ralentit au contact, sans s'arrêter ; `retour` : fondu final.
export const COMBO_TIMING=Object.freeze({prise:6,ralenti:.06,lent:.35,vitesse:1.2,suite:.30,retour:.32});
const smooth=u=>(u=Math.max(0,Math.min(1,u)))*u*(3-2*u),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),modulo=(n,m)=>((n|0)%m+m)%m;

/** Image du mouvement et poids de la pose, `t` secondes après le début du coup et `delay` l'instant du contact. */
export function comboFrame(step,t,delay=.17,chain=0){
 const move=COMBO_CHAINS[modulo(chain,COMBO_CHAINS.length)][modulo(step,6)],clip=MOTION.clips[move.clip],k=COMBO_TIMING;
 const debut=Math.max(0,clip.impact-k.prise),a=Math.max(0,t-delay),cours=(Math.min(a,k.ralenti)*k.lent+Math.max(0,a-k.ralenti))*MOTION.fps*k.vitesse;
 const frame=t<delay?debut+(clip.impact-debut)*Math.pow(Math.max(0,t/delay),1.35):clip.impact+cours;
 return {move,frame:Math.min(clip.frames-1,frame),w:1-smooth((a-k.ralenti-k.suite)/k.retour)};
}
// Bras du coup, ramené du côté gauche et dans le repère de la caméra (−Z devant) : main par rapport à l'épaule (m) et sens de l'avant-bras.
// Sert à la vue à la première personne (melee-limb-fx.js), où seule la main libre se voit.
const GAUCHES=new Set(['jab','punchL']),bq=new T.Quaternion(),bn=new T.Quaternion(),bv=new T.Vector3();
export function comboArm(step,t,delay,chain,out){
 const {move,frame,w}=comboFrame(step,t,delay,chain),clip=MOTION.clips[move.clip],pre=GAUCHES.has(move.clip)?'Left':'Right',sx=pre==='Left'?1:-1;
 if(/^kick/.test(move.clip))return null;
 const i=Math.floor(frame),j=Math.min(clip.frames-1,i+1),k=frame-i;out.main.set(0,0,0);
 for(const [nom,l] of [['Arm',.27],['ForeArm',.27]]){const a=clip.bones[pre+nom];bq.fromArray(a,i*4).slerp(bn.fromArray(a,j*4),k);bv.set(0,1,0).applyQuaternion(bq);bv.x*=sx;out.main.addScaledVector(bv,l);out.avant.copy(bv);}
 out.w=w;out.move=move;return out;
}
/** Torsion du buste autour de l'impact : armé (négatif), déroulé jusqu'au contact, dépassement puis relâchement. */
export function comboTorsion(t,delay=.17){
 const arme=Math.sin(Math.PI*clamp(t/(delay*.75),0,1)),passe=smooth((t-delay*.35)/(delay*.85));
 return -.55*arme*(1-passe)+passe*Math.exp(-Math.max(0,t-delay-.05)*5.5);
}
// Vitesse de rattrapage de chaque os (1/s) quand il ne frappe pas : le bassin mène, les mains et la tête suivent.
const SUIVI={Hips:24,Spine:21,Spine1:19,Spine2:17,Neck:15,Head:13,Shoulder:16,Arm:13.5,ForeArm:12,Hand:11,UpLeg:30,Leg:30,Foot:26,ToeBase:26};
// Part de la torsion prise par chaque étage (le reste du corps en hérite) ; la tête reste tournée vers l'ennemi.
const ETAGE={Hips:.42,Spine:.6,Spine1:.8,Spine2:1,Neck:.45,Head:.18};
const TORSION=.40,VMAX=16;
// Bras qui a frappé : ramené en garde (première image du mouvement) sans attendre la fin du geste, pour ne jamais rester tendu.
export const comboRappel=(t,delay=.17)=>smooth((t-delay-.07)/.20);

export function createHeroComboPose({root,actor,hips}){
 const {data,bone}=actor,noms=['Hips','Spine','Spine1','Spine2','Neck','Head',...['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'].flatMap(n=>['Left'+n,'Right'+n])];
 const os=noms.map(nom=>{const b=bone(nom);if(!b)return null;let p=0;for(let o=b;o.parent;o=o.parent)p++;const cote=nom.startsWith('Left')?-1:nom.startsWith('Right')?1:0,type=cote?nom.replace(/^(Left|Right)/,''):nom;
  return {b,nom,cote,type,jambe:/Leg|Foot|Toe/.test(type),autre:cote<0?'Right'+type:cote>0?'Left'+type:nom,p,repos:new T.Quaternion().fromArray(data.bones[actor.bones.indexOf(b)].q),pose:b.quaternion.clone(),
   but:b.quaternion.clone(),butAvant:b.quaternion.clone(),x0:new T.Vector3(),v0:new T.Vector3(),vitesse:new T.Vector3()};}).filter(Boolean).sort((a,b)=>a.p-b.p);
 // Rotation monde de repos : le miroir gauche / droite se fait sur l'écart au repos, pas sur le repère propre de chaque os.
 const reposMonde=new Map();for(const o of os){const q=new T.Quaternion();let i=actor.bones.indexOf(o.b);const chaine=[];while(i>=0){chaine.unshift(i);i=data.bones[i].parent;}for(const k of chaine)q.multiply(new T.Quaternion().fromArray(data.bones[k].q));reposMonde.set(o.nom,q);}
 const rq=new T.Quaternion(),pq=new T.Quaternion(),q=new T.Quaternion(),q2=new T.Quaternion(),tour=new T.Quaternion(),garde=new T.Quaternion(),v=new T.Vector3(),h=new T.Vector3(),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1);
 const etat={w:0,coup:null,actif:false,debut:0,pas:0,rootSpeed:0};
 const reposBassin=(()=>{root.updateMatrixWorld(true);const y=hips.getWorldPosition(new T.Vector3()).y-root.getWorldPosition(new T.Vector3()).y;return y/root.getWorldScale(new T.Vector3()).y;})();let hauteur=reposBassin;
 let decalage=new T.Vector3(),decalageDepart=new T.Vector3(),turn=0,turnDepart=0,dernierT=0;
 const racine=new T.Vector3(),racineAvant=new T.Vector3(),elan=new T.Vector3();
 const pieds=[-1,1].map(cote=>({cote,cuisse:bone((cote<0?'Left':'Right')+'UpLeg'),genou:bone((cote<0?'Left':'Right')+'Leg'),pied:bone((cote<0?'Left':'Right')+'Foot'),pose:new T.Vector3(),de:new T.Vector3(),but:new T.Vector3(),u:1,arc:0,poids:1}));
 function lire(track,f,out){const i=Math.floor(f),j=Math.min(track.length/4-1,i+1);return out.fromArray(track,i*4).slerp(q2.fromArray(track,j*4),f-i);}
 // Rotation (plus court chemin) vers vecteur axe × angle, et retour.
 function versVecteur(r,out){if(r.w<0)r.set(-r.x,-r.y,-r.z,-r.w);const s=Math.hypot(r.x,r.y,r.z);return s<1e-6?out.set(0,0,0):out.set(r.x,r.y,r.z).multiplyScalar(2*Math.atan2(s,r.w)/s);}
 function depuisVecteur(a,out){const n=a.length();return n<1e-6?out.identity():out.setFromAxisAngle(h.copy(a).multiplyScalar(1/n),n);}
 // Écart résiduel d'un ressort à amortissement critique, parti de x0 avec la vitesse v0.
 function reste(o,t,y,out){const e=Math.exp(-y*t);return out.copy(o.v0).addScaledVector(o.x0,y).multiplyScalar(t).add(o.x0).multiplyScalar(e);}
 const posMonde=(b,out)=>out.setFromMatrixPosition(b.matrixWorld);
 // Jambe à deux os : la cheville va au point voulu, le genou garde son plan, le pied garde son orientation.
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),axe=new T.Vector3(),fq=new T.Quaternion();
 function tournerMonde(b,r){b.getWorldQuaternion(q);b.parent.getWorldQuaternion(pq);b.quaternion.copy(pq.invert().multiply(q.premultiply(r)));b.updateWorldMatrix(false,true);}
 function jambe(p,cible){
  posMonde(p.cuisse,A);posMonde(p.genou,B);posMonde(p.pied,C);p.pied.getWorldQuaternion(fq);
  const a=A.distanceTo(B),b=B.distanceTo(C),d=clamp(A.distanceTo(cible),Math.abs(a-b)+.02,(a+b)*.995);
  const act=Math.acos(clamp((a*a+b*b-A.distanceToSquared(C))/(2*a*b),-1,1)),vou=Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  axe.copy(A).sub(B).cross(v.copy(C).sub(B));if(axe.lengthSq()<1e-7)axe.copy(X).applyQuaternion(rq);axe.normalize();
  tournerMonde(p.genou,q2.setFromAxisAngle(axe,vou-act));posMonde(p.pied,C);
  tournerMonde(p.cuisse,q2.setFromUnitVectors(C.sub(A).normalize(),v.copy(cible).sub(A).normalize()));
  p.pied.parent.getWorldQuaternion(pq);p.pied.quaternion.copy(pq.invert().multiply(fq));p.pied.updateWorldMatrix(false,true);
 }
 /** `coup` : player.meleeBlow ({step,chain,t,delay,turn,id}). À appeler après l'animation de base ; renvoie le poids de la pose. */
 function poser(coup,pas=1/60){
  if(!coup||coup.step==null){etat.w=0;etat.actif=false;etat.coup=null;etat.rootSpeed=0;return 0;}
  const {move,frame,w}=comboFrame(coup.step,coup.t,coup.delay,coup.chain),clip=MOTION.clips[move.clip],delay=coup.delay||.17,dt=frameDelta(pas);
  if(w<=0){etat.w=0;etat.actif=false;return 0;}
  const neuf=etat.coup!==coup.id,entree=neuf&&!etat.actif;
  if(neuf){etat.coup=coup.id;decalageDepart.copy(etat.actif?decalage:v.set(0,0,0));turnDepart=etat.actif?turn:0;}
  const t=coup.t,u=smooth(t/.10),i=Math.floor(frame),j=Math.min(clip.frames-1,i+1),k=frame-i,pied=/^kick/.test(move.clip);
  let d=(coup.turn||0)-turnDepart;d=Math.atan2(Math.sin(d),Math.cos(d));turn=turnDepart+d*u;tour.setFromAxisAngle(Y,turn);
  root.updateMatrixWorld(true);root.getWorldQuaternion(rq);const s=root.getWorldScale(h).y;root.getWorldPosition(racine);
  // Élan du bond : le buste plonge dans le sens du déplacement, puis se redresse.
  if(entree){racineAvant.copy(racine);elan.set(0,0,0);etat.rootSpeed=0;}
  // Use the entire presentation frame, not the physics slice. A 125ms frame
  // otherwise claims a 2.5x faster displacement and pitches the torso too far.
  if(dt>0){v.copy(racine).sub(racineAvant).setY(0).multiplyScalar(1/dt);if(v.lengthSq()>400)v.set(0,0,0);etat.rootSpeed=v.length();v.applyQuaternion(q.copy(rq).invert());elan.lerp(v,1-Math.exp(-dt*14));racineAvant.copy(racine);}
  const rappel=comboRappel(t,delay),tors=comboTorsion(t,delay)*TORSION*move.torsion*move.cote,plonge=move.penche*smooth(t/delay)*Math.exp(-Math.max(0,t-delay-.08)*4)+clamp(elan.length()*.032,0,.26);
  axe.copy(elan);if(axe.lengthSq()<.04||pied)axe.copy(Z).applyQuaternion(tour);axe.normalize();const bascule=v.crossVectors(Y,axe).normalize().clone(),flanc=-.10*tors/TORSION;
  for(const o of os){
   const track=clip.bones[move.mirror?o.autre:o.nom];
   if(track){
    lire(track,frame,q);if(!pied&&!o.jambe&&o.cote===move.cote&&rappel>0)q.slerp(garde.fromArray(track,0),rappel*.85);
    if(move.mirror){ // écart au repos de l'autre côté, réfléchi dans le plan sagittal
     q.multiply(q2.copy(reposMonde.get(o.autre)).invert());q.set(q.x,-q.y,-q.z,q.w).multiply(reposMonde.get(o.nom));}
    q.premultiply(tour);
    // Torsion et inclinaison : tronc par étages ; les bras suivent les épaules, sauf celui qui frappe (il reste sur la cible).
    const frappe=!pied&&o.cote===move.cote&&!o.jambe,part=o.jambe?0:ETAGE[o.type]??(frappe?.12:.85);
    if(part){q.premultiply(q2.setFromAxisAngle(Y,tors*part));q.premultiply(q2.setFromAxisAngle(bascule,plonge*Math.min(1,part*(o.type==='Head'?1:1.1))));if(!o.cote)q.premultiply(q2.setFromAxisAngle(axe,flanc*part));}
    q.premultiply(rq);o.b.parent.getWorldQuaternion(pq);o.but.copy(q.premultiply(pq.invert()));
   }else o.but.copy(o.repos);
   if(neuf){
    // Le coup part de la pose affichée à l'image d'avant, avec sa vitesse : l'élan passe d'un geste à l'autre.
    versVecteur(q.copy(entree?o.b.quaternion:o.pose).multiply(q2.copy(o.but).invert()),o.x0);
    if(entree)o.v0.set(0,0,0);else o.v0.copy(o.vitesse).clampLength(0,VMAX);
   }
   const frappe=o.cote===move.cote&&(pied?o.jambe:!o.jambe)||pied&&o.jambe,suivi=frappe?Math.max(5.2/delay,SUIVI[o.type]):SUIVI[o.type]||18;
   q2.copy(o.pose);depuisVecteur(reste(o,t,suivi,v),q);
   if(neuf&&entree)q2.copy(o.b.quaternion);
   o.pose.copy(q).multiply(o.but).normalize();
   if(dt>0)versVecteur(q.copy(o.pose).multiply(q2.invert()),o.vitesse).multiplyScalar(1/dt);
   if(w<1)o.b.quaternion.slerp(o.pose,w);else o.b.quaternion.copy(o.pose);
   o.b.updateWorldMatrix(false,false);
  }
  // Bassin : balancement du mouvement libre, poids jeté dans le coup, genoux fléchis ; puis pied le plus bas ramené au sol.
  v.fromArray(clip.hips,i*3).lerp(h.fromArray(clip.hips,j*3),k);h.fromArray(clip.hips,clip.impact*3);v.sub(h).setY(0);if(move.mirror)v.x*=-1;v.multiplyScalar(.8);
  v.z+=.09*comboTorsion(t,delay)*(pied?.4:1);v.clampLength(0,.30); // l'avancée du coup appartient au moteur
  decalage.copy(decalageDepart).lerp(v.applyQuaternion(tour),smooth(t/.14));
  root.updateMatrixWorld(true);
  hips.getWorldPosition(v).add(h.copy(decalage).multiplyScalar(s*w).applyQuaternion(rq));
  let bas=Infinity;const sol=racine.y;
  for(const [nom,haut] of [['LeftFoot',.10],['RightFoot',.10],['LeftToeBase',.035],['RightToeBase',.035]]){const b=bone(nom);if(b)bas=Math.min(bas,(b.getWorldPosition(h).y-sol)/s-haut);}
  if(Number.isFinite(bas)){ // hauteur du bassin lissée et bornée : les appuis sont refaits ensuite, le corps ne tombe jamais à genoux
   let haut=Math.max((v.y-sol)/s-bas,reposBassin*(move.clip==='hookR'?.80:.82));if(entree)hauteur=(hips.getWorldPosition(h).y-sol)/s;hauteur+=(haut-hauteur)*(1-Math.exp(-dt*20));v.y+=(sol+hauteur*s-v.y)*w;}
  hips.position.copy(hips.parent.worldToLocal(v));root.updateMatrixWorld(true);
  // Appuis : chevilles voulues par le geste, avant la flexion.
  const libre=pied?smooth(t/(delay*.5))*(1-smooth((t-delay-.16)/.14)):0;let enPas=0;
  for(const p of pieds){posMonde(p.pied,p.but);p.poids=w*(p.cote===move.cote?1-libre:1);if(entree){p.pose.copy(p.but);p.u=1;}else if(p.poids<.5){p.pose.copy(p.but);p.u=1;}if(p.u<1)enPas++;}
  const flexion=(.045+.05*Math.sin(Math.PI*clamp(t/(delay*1.5),0,1))+clamp(elan.length()*.006,0,.05))*s*w*(pied?.5:1);
  posMonde(hips,v).y-=flexion;hips.position.copy(hips.parent.worldToLocal(v));root.updateMatrixWorld(true);
  const ordre=pieds[0].pose.distanceToSquared(pieds[0].but)>pieds[1].pose.distanceToSquared(pieds[1].but)?[0,1]:[1,0];
  for(const n of ordre){
   const p=pieds[n],ecart=Math.hypot(p.but.x-p.pose.x,p.but.z-p.pose.z)/s;
   // Un pied reste planté ; il ne se lève que pour un vrai pas, l'un après l'autre (les deux seulement dans un long bond).
   if(dt>0&&p.u>=1&&ecart>(enPas?.55:.17)){p.u=0;p.de.copy(p.pose);p.arc=clamp(.05+ecart*.09,.05,.14);enPas++;etat.pas++;}
   if(p.u<1){p.u=Math.min(1,p.u+dt/.15);const e=smooth(p.u);p.pose.copy(p.de).lerp(p.but,e);}
   if(p.poids<.02)continue;
   A.copy(p.pose);A.y=p.but.y+(p.u<1?Math.sin(Math.PI*p.u)*p.arc*s:0);A.lerp(p.but,1-p.poids);jambe(p,A.clone());
  }
  root.updateMatrixWorld(true);dernierT=t;etat.w=w;etat.actif=true;return w;
 }
 return {poser,etat};
}
