// Chute libre d'un héros : le corps entier est posé os par os (chapitre 19). Les poses sont des DIRECTIONS de membres dans le repère
// du personnage debout (x droite, y tête, −z ventre) ; le tangage et le roulis du corps appartiennent au niveau (ile-corps.js).
// Membre droit décrit, gauche en miroir ; `g` remplace le côté gauche quand la pose n'est pas symétrique.
import * as T from './vendor/three.webgpu.min.js';

const P=(bras,avant,main,cuisse,tibia,pied,dos=0,tete=0,g=null)=>({membres:[bras,avant,main,cuisse,tibia,pied],g,dos,tete});
export const POSES_CHUTE=Object.freeze({
 // Accroché au harnais : coudes bas, mains aux sangles, jambes qui pendent.
 suspendu:P([.42,-.86,-.10],[-.30,.72,-.62],[-.35,.80,-.45],[.11,-.97,-.20],[.05,-.92,.38],[.10,-.80,-.58],.05,-.10),
 // Largage : tête la première, bras plaqués en arrière.
 plongeon:P([.52,-.70,.46],[.30,-.93,.14],[.22,-.95,.05],[.13,-.98,.06],[.08,-.93,.34],[.06,-.86,.50],-.10,.10),
 // Position plate : bassin en avant, bras ouverts coudes à angle droit, paumes vers le sol, genoux fléchis, regard devant.
 plat:P([.95,.10,.26],[.30,.92,.22],[.16,.97,-.06],[.40,-.90,.16],[.16,-.62,.77],[.10,-.62,.78],.30,.52),
 // Dérive vers l'avant : bras ramenés en delta, jambes plus tendues.
 delta:P([.74,-.55,.38],[.56,-.80,.16],[.48,-.87,.02],[.24,-.96,.12],[.12,-.88,.46],[.08,-.80,.58],.16,.46),
 // Rétablissement : genoux ramenés devant, bras écartés pour l'équilibre.
 retabli:P([.88,.06,-.30],[.66,.44,-.58],[.60,.62,-.42],[.26,-.55,-.79],[.09,-.96,.24],[.12,-.20,-.97],-.26,-.12),
 // Descente sous les réacteurs : debout, genoux souples, mains basses.
 approche:P([.66,-.74,.02],[.50,-.66,-.52],[.62,-.38,-.66],[.18,-.92,-.35],[.06,-.93,.36],[.14,-.42,-.90],-.10,-.16),
 // Réception : pied droit à plat, genou et main gauches au sol, bras droit en balancier.
 reception:P([.74,-.10,.62],[.62,.20,.74],[.50,.34,.78],[.32,-.02,-.95],[-.03,-.99,.14],[.10,-.52,-.85],-.95,.55,
  [[-.30,-.86,-.42],[.02,-.98,-.18],[-.20,-.42,-.88],[-.22,-.95,.14],[-.05,-.12,.99],[-.02,-.80,.58]])
});
export const NOMS_POSES=Object.freeze(Object.keys(POSES_CHUTE));
const OS=['Arm','ForeArm','Hand','UpLeg','Leg','Foot'],BOUT=['ForeArm','Hand','HandMiddle1','Leg','Foot','ToeBase'];
const X=new T.Vector3(1,0,0);

export function createHeroFreefallPose({root,actor,hips}){
 const {data,bone}=actor,rest=[],restQ=i=>rest[i]??=(()=>{const b=data.bones[i],q=new T.Quaternion().fromArray(b.q),p=new T.Vector3().fromArray(b.p);if(b.parent<0)return {q,p};const r=restQ(b.parent);return {q:r.q.clone().multiply(q),p:p.applyQuaternion(r.q).add(r.p)};})();
 const base=(d,n,out)=>{const z=n.clone().addScaledVector(d,-n.dot(d)).normalize();return out.makeBasis(d,z,new T.Vector3().crossVectors(d,z));};
 const m=new T.Matrix4(),membres=[];
 for(const cote of ['Right','Left'])for(let k=0;k<6;k++){
  const b=bone(cote+OS[k]),i=actor.bones.indexOf(b),e=bone(cote+BOUT[k]),j=e?actor.bones.indexOf(e):-1,r=restQ(i);
  const d=j>=0?restQ(j).p.clone().sub(r.p).normalize():membres.at(-1).d0.clone(),bras=k<3;
  // Axe de la charnière (coude, genou) au repos : bras en croix paumes vers le bas, jambes droites.
  const n=bras?new T.Vector3(0,cote==='Right'?1:-1,0):new T.Vector3(-1,0,0);
  if(bras&&Math.abs(d.y)>.8)n.set(0,0,cote==='Right'?-1:1);
  membres.push({b,k,cote,d0:d,avant:new T.Quaternion().setFromRotationMatrix(base(d,n,m)).invert().multiply(r.q),dir:new T.Vector3()});
 }
 const dos=['Spine','Spine1','Spine2'].map(bone).filter(Boolean),cou=['Neck','Head'].map(bone).filter(Boolean);
 const rq=new T.Quaternion(),pq=new T.Quaternion(),q=new T.Quaternion(),n=new T.Vector3(),v=new T.Vector3(),tourne=(b,angle)=>{
  root.getWorldQuaternion(rq);b.parent.getWorldQuaternion(pq);const axe=v.copy(X).applyQuaternion(rq).applyQuaternion(pq.invert());b.quaternion.premultiply(q.setFromAxisAngle(axe,angle));b.updateWorldMatrix(false,true);};
 const etat={w:0,appui:0};
 /** `chute` : {w, poids:{pose:0..1}, vent 0..1, temps, virage −1..1, sol}. À appeler après l'animation de base ; w = 1 l'efface entièrement. */
 function poser(chute){
  const w=Math.max(0,Math.min(1,chute?.w||0));etat.w=w;if(!w)return false;
  let total=0,cambre=0,tete=0;for(const o of membres)o.dir.set(0,0,0);
  for(const nom of NOMS_POSES){const p=chute.poids[nom]||0;if(p<=0)continue;total+=p;const s=POSES_CHUTE[nom];cambre+=s.dos*p;tete+=s.tete*p;
   for(const o of membres){const g=o.cote==='Left',d=g&&s.g?s.g[o.k]:s.membres[o.k];o.dir.x+=d[0]*p*(g&&!s.g?-1:1);o.dir.y+=d[1]*p;o.dir.z+=d[2]*p;}}
  if(!total)return false;
  root.updateMatrixWorld(true);
  for(const b of dos)tourne(b,cambre/total/dos.length*w);for(const b of cou)tourne(b,tete/total/cou.length*w);
  const t=chute.temps||0,f=chute.vent||0,vir=chute.virage||0;
  for(const o of membres){
   const s=o.cote==='Left'?-1:1,bout=o.k===1||o.k===2||o.k>=4?1:.4,ph=o.k*1.7+(s<0?2.3:0);
   // Le vent bat les avant-bras et les tibias ; en virage, un coude descend et l'autre monte.
   o.dir.z+=total*(f*bout*(.045*Math.sin(t*23+ph)+.05*Math.sin(t*9.1+ph*1.9))+(o.k<3?-.26*vir*s:.10*vir*s));
   o.dir.x+=total*f*bout*.035*Math.sin(t*7.3+ph);o.dir.y+=total*f*.03*Math.sin(t*2.1+ph);o.dir.normalize();
  }
  for(let i=0;i<membres.length;i++){
   const o=membres[i],a=membres[o.k<3?i-o.k:i-o.k+3],c=membres[o.k<3?i-o.k+1:i-o.k+4];
   n.crossVectors(a.dir,c.dir);if(n.lengthSq()<.004)n.copy(o.k<3?v.set(0,0,o.cote==='Right'?1:-1):v.set(-1,0,0));
   if(Math.abs(n.normalize().dot(o.dir))>.97)n.set(0,0,1);
   q.setFromRotationMatrix(base(o.dir,n,m)).multiply(o.avant);
   root.getWorldQuaternion(rq);o.b.parent.getWorldQuaternion(pq);o.b.quaternion.slerp(q.premultiply(rq).premultiply(pq.invert()),w);o.b.updateWorldMatrix(false,true);
  }
  if(chute.sol){ // réception : le bassin descend jusqu'à ce que le premier appui touche le sol
   let bas=Infinity;const s=root.getWorldScale(v).y;root.getWorldPosition(n);const sol=n.y;
   for(const [nom,h] of [['LeftFoot',.10],['RightFoot',.10],['LeftToeBase',.035],['RightToeBase',.035],['LeftLeg',.075],['RightLeg',.075],['LeftHand',.07]]){const b=bone(nom);if(b){b.getWorldPosition(n);bas=Math.min(bas,(n.y-sol)/s-h);}}
   etat.appui=bas;hips.getWorldPosition(n);n.y-=bas*s;hips.position.copy(hips.parent.worldToLocal(n));root.updateMatrixWorld(true);
  }
  return true;
 }
 return {poser,etat};
}
