import {readBlenderAsset} from './goeland.js?v=1';
import {RD_PARK,CHASSE_COLLIDERS} from './aegis-rd-layout.js?v=rd7-b03';
const asset=file=>readBlenderAsset(new URL('./assets/aegis-rd/'+file,import.meta.url));
export async function chargerBaie(){
 const {root}=await asset('aile-chasse.glb.gz?v=1');
 const ombre=root.getObjectByName('B03_Ombre');
 if(ombre){ombre.visible=false;ombre.material.transparent=true;ombre.material.depthWrite=false;}
 root.name='B03 / Atelier de chasse';
 root.userData.toujoursVu=true;
 return root;
}
export async function chargerChasseur(){
 const {root}=await asset('shaheen-c.glb.gz?v=3');
 for(const name of ['Pilote','Regard','Ecran_Radar','Ecran_Vol','Ecran_Armes','Verriere','Canon_G','Canon_D','Emetteur_G','Emetteur_D'])
  if(!root.getObjectByName(name))throw Error('Shaheen C / '+name);
 root.name='Shaheen C';
 return root;
}
export function garerChasseur(wing,root){
 const {x,z,yaw}=RD_PARK.chasse;
 root.position.set(x,.023,z);
 root.rotation.y=yaw-Math.PI/2;
 root.getObjectByName('Verriere').rotation.z=-.76;
 root.userData.toujoursVu=true;
 const ombre=wing.getObjectByName('B03_Ombre');
 if(ombre){root.add(ombre);ombre.visible=true;ombre.position.y=.006;}
 wing.add(root);
 return {root,sorti:false,
  install(layout){layout.colliders.push(...CHASSE_COLLIDERS);},
  update(l,wide){root.visible=!this.sorti&&(wide||Math.hypot(l.x-x,l.z-z)<38);},
  snapshot:()=>({visible:root.visible,x,z,baie:'B03'})};
}
