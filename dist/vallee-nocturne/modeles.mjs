import * as T from 'three';
import {createArenaTurretArt} from './game/arena-turret-art.js';
// Géométrie, optique et articulations d'origine du mode Arène. Seules les coordonnées changent.
export function makeTurrets(root,descriptors){
 const mk=(hex,metalness=.6)=>new T.MeshStandardMaterial({color:hex,metalness,roughness:.48});
 const optics={laser:(g)=>{
  const group=new T.Group();g.add(group);
  return{group,aim(){}};
 }};
 const art=createArenaTurretArt(T,root,{paint:mk(0x9ba4b3),steel:mk(0xaeb6bd,.74),black:mk(0x191f2a,.35)},{
  low:true,optics,descriptors
 });
 const pedestal=new T.CylinderGeometry(1.97,2.10,.62,12);
 const plinthMat=mk(0x424a55);
 for(const {health,group} of art.models.values()){
  health.visible=false;
  const plinth=new T.Mesh(pedestal,plinthMat);plinth.position.y=-.31;plinth.name='Socle haut — dégagement du détecteur';group.add(plinth);
 }
 return art;
}
export function removeOldHeads(scene){
 let old=[];
 scene.traverse(o=>{if(/^ORB_0[1-4]$/.test(o.name))old.push(o)});
 for(const o of old)o.removeFromParent();
 return old.length;
}
