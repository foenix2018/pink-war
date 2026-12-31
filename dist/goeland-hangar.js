import {rdPoint,RD_PARK} from './aegis-rd-layout.js?v=rd6-grand-hall';
import {RAMP_OPEN} from './goeland.js?v=1';

// Le nez regarde la porte de la vallée, la rampe l'atelier. Les quatre patins reposent sur
// la plaque d'inspection, les deux longerons du berceau restent dégagés.
const {x,z}=RD_PARK.shaheen,deck=.049,scale=1,u=.016*scale;
function volume(id,a,b,y,w,base,top){
 return {id:'rd-goeland-'+id,kind:'rd-equipment',...rdPoint(x-y*u,z-((a+b)*.5-635)*u,deck+base*u),
  hx:(b-a)*u/2,hz:w*u/2,height:(top-base)*u,mantle:false,traversalFloor:true};
}
export function hangarColliders(){
 const colliders=[
  volume('nez',206,273,0,180,31,144),volume('joues',273,345,0,224,31,160),
  volume('cellule',345,963,0,272,26,169),volume('poupe',963,1036,0,235,45,165),
  volume('rampe',1025,1109,0,137,-3,58)
 ];
 for(const s of [-1,1]){
  for(const a of [406,922]){
   colliders.push(volume('rotor-'+a+'-'+s,a-88,a+88,s*172,146,110,184),
    volume('bord-'+a+'-'+s,a-51,a+51,s*264,38,119,180));
  }
  for(const a of [357,853])colliders.push(volume('train-'+a+'-'+s,a-28,a+28,s*107,46,0,53));
  // Deux berceaux au sol de part et d'autre des patins.
  colliders.push({id:'rd-goeland-berceau-'+s,kind:'rd-equipment',...rdPoint(x+s*2.05,48.4),
   hx:2.8,hz:.26,height:.43,mantle:false,traversalFloor:true});
 }
 return colliders;
}
export function installHangarGoeland(wing,craft,apron){
 if(!craft)return null;
 const old=[];
 wing.traverse(o=>{if(o.isMesh&&/^12.*GOÉLAND/i.test(o.name))old.push(o);});
 if(!old.length)return null;
 const {root,ramp}=craft;
 root.rotation.y=Math.PI/2;root.scale.setScalar(scale);root.position.set(x,deck,z);
 craft.open(1);
 // Le bout de la rampe descend sur le sol au-delà de la plaque.
 ramp.rotation.z=RAMP_OPEN-.044;
 for(const o of old)o.removeFromParent();
 wing.add(root);
 if(apron){
  const shadow=apron.getObjectByName('Ombre_pont');
  if(shadow)shadow.material.depthWrite=false;
  apron.getObjectByName('Hangar_02')?.removeFromParent();              // enseigne de l'ancienne cloison
  wing.add(apron);
 }
 return {root,sorti:false,
  install(layout){layout.colliders=layout.colliders.filter(c=>c.id!=='rd-hangar-cradle').concat(hangarColliders());},
  update(local,wide){
   const distance=Math.hypot(local.x-x,local.z-z);
   root.visible=!this.sorti&&(wide||distance<28);
   if(apron)apron.visible=wide||distance<28;
   craft.hold.visible=wide||(local.z<z-3.8&&distance<16);
  },
  snapshot:()=>({visible:root.visible,hold:craft.hold.visible,rotors:craft.rotors.length,ramp:'open'})
 };
}
