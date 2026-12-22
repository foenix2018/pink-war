// LYLU civil : port athlétique ajouté aux captures de mouvement (demande du créateur, 22/12/2026).
// La capture d'attente part bassin en avant, buste en arrière : le torse revient d'aplomb au-dessus du bassin,
// épaules en arrière et basses, regard à l'horizontale (la somme des angles latéraux reste proche de zéro).
// Rotations faibles autour des axes du personnage ; la pose de l'animation est remise en place avant
// chaque mise à jour, car le mixer ne réécrit pas une piste dont la valeur n'a pas changé.
const RAD=Math.PI/180;
// [os, axe du personnage (x = latéral, y = vertical, z = avant), degrés]
export const POSTURE=Object.freeze([
 ['Spine','x',6],['Chest','x',2],['Neck','x',-4],['Head','x',-3],
 ['LeftShoulder','y',-7],['RightShoulder','y',7],['LeftShoulder','z',-2],['RightShoulder','z',2]
]);
export function postureWeight(clip,{moving=false,sprint=false}={}){
 if(!/^civil_(idle|walk|run)/.test(clip||''))return 0;
 return !moving?1:sprint?.25:.7;
}
export function createCivilPosture(T,visual){
 const bones=new Map();visual.traverse(o=>{if(o.isBone&&!bones.has(o.name))bones.set(o.name,o);});
 const moves=POSTURE.filter(([n])=>bones.has(n)).map(([n,axis,deg])=>({bone:bones.get(n),axis:new T.Vector3(+(axis==='x'),+(axis==='y'),+(axis==='z')),angle:deg*RAD}));
 const touched=[...new Set(moves.map(m=>m.bone))],saved=touched.map(()=>new T.Quaternion());
 const body=new T.Quaternion(),parent=new T.Quaternion(),turn=new T.Quaternion(),axis=new T.Vector3();
 let weight=0,applied=false;
 return {
  get weight(){return weight;},joints:touched.map(b=>b.name),
  restore(){if(applied)touched.forEach((b,i)=>b.quaternion.copy(saved[i]));applied=false;},
  apply(target,dt){
   weight+=(target-weight)*(1-Math.exp(-dt*7));
   if(weight<.002)return;
   touched.forEach((b,i)=>saved[i].copy(b.quaternion));applied=true;
   visual.getWorldQuaternion(body);
   for(const m of moves){
    m.bone.parent.getWorldQuaternion(parent);
    axis.copy(m.axis).applyQuaternion(body).applyQuaternion(parent.invert());
    m.bone.quaternion.premultiply(turn.setFromAxisAngle(axis,m.angle*weight));
   }
  }
 };
}
