// Interlude III : gestes que la bibliothèque de mouvements n'a pas. On oriente les os après la mise à jour du personnage.
export function creerGestes(T){
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),q=new T.Quaternion(),w=new T.Quaternion(),p=new T.Quaternion(),but=new T.Vector3(),coude=new T.Vector3(),ep=new T.Vector3(),n=new T.Vector3(),cote=new T.Vector3();
 /** Tourne l'os pour que son enfant parte dans la direction voulue (monde), avec un poids k. */
 const orienter=(os,enfant,dir,k)=>{os.getWorldPosition(a);enfant.getWorldPosition(b);b.sub(a).normalize();q.setFromUnitVectors(b,d.copy(dir).normalize());os.getWorldQuaternion(w);q.multiply(w);os.parent.getWorldQuaternion(p).invert();q.premultiply(p);os.quaternion.slerp(q,k);os.updateMatrixWorld(true);};
 const suite=(o,re)=>o.children.find(c=>c.isBone&&re.test(c.name))||o.children.find(c=>c.isBone);
 const bras=actor=>actor.gestes??={L:[actor.bones.upperL,suite(actor.bones.upperL,/Forearm/i)],R:[actor.bones.upperR,suite(actor.bones.upperR,/Forearm/i)],haut:0};
 return {
  /** Mains levées, à hauteur de tête ; k va de 0 à 1. */
  rendre(actor,k,t=0){const G=bras(actor),r=actor.root;r.updateMatrixWorld(true);const cx=Math.cos(r.rotation.y),sx=Math.sin(r.rotation.y);
   for(const [c,s] of [['L',1],['R',-1]]){const [u,f]=G[c],m=suite(f,/Hand/i),o=.05*Math.sin(t*1.7+s);if(!u||!f||!m)continue;
    // repère du personnage : +x à sa gauche, -z devant lui selon le modèle ; on ne se sert que du côté et du haut
    dirLocal(u,f,s,cx,sx);orienter(u,f,n.set(cote.x*.86,.30+o,cote.z*.86),k);orienter(f,m,n.set(cote.x*.16,.98,cote.z*.16),k);}},
  /** Deux mains sur une poignée qui tourne : le coude se place tout seul, à l'extérieur. */
  saisir(actor,x,y,z,k=1,cotes=['L','R']){const G=bras(actor);actor.root.updateMatrixWorld(true);for(const c of cotes){const [u,f]=G[c],m=suite(f,/Hand/i);if(!u||!f||!m)continue;u.getWorldPosition(ep);f.getWorldPosition(coude);m.getWorldPosition(but);const l1=ep.distanceTo(coude),l2=coude.distanceTo(but);
    but.set(x,y,z);const D=Math.min(ep.distanceTo(but),(l1+l2)*.985),ux=n.copy(but).sub(ep).normalize(),g=Math.acos(Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))));const bas=new T.Vector3(0,-1,0).addScaledVector(ux,ux.y).normalize(),dir=ux.clone().multiplyScalar(Math.cos(g)).addScaledVector(bas,Math.sin(g));orienter(u,f,dir,k);f.getWorldPosition(coude);orienter(f,m,n.copy(but).sub(coude),k);}},
 };
 function dirLocal(u,f,s,cx,sx){u.getWorldPosition(a);u.parent.getWorldPosition(b);cote.copy(a).sub(b);cote.y=0;if(cote.lengthSq()<1e-8)cote.set(s*cx,0,-s*sx);cote.normalize();}
}
