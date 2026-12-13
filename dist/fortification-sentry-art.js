import {makeOrdreDefenses} from './ordre-defense-models.js?v=4';
import {batchOrdreHardware} from './campaign-ordre-defenses.js';

export function attachFortSentries(T,scene,encounter,{present=()=>true}={}){
 const root=new T.Group();root.name='Pink Wars / vigies des remparts';scene.add(root);
 const plate=new T.BoxGeometry(1,1,1),foot=new T.CylinderGeometry(.075,.075,.10,8);
 const signal=new T.BoxGeometry(.14,.08,.075);
 const mounting=new T.MeshStandardMaterial({color:0x445159,roughness:.40,metalness:.74});
 const bolt=new T.MeshStandardMaterial({color:0x919a9f,roughness:.32,metalness:.71});
 const ally=new T.MeshBasicMaterial({color:0x81dfff,toneMapped:false});
 const armed=new T.MeshBasicMaterial({color:0xffae5f,toneMapped:false});
 const mounts=encounter.units.map(u=>{
  const s=u.site,design=makeOrdreDefenses(T,['turret']),model=design.props[0],parts=batchOrdreHardware(T,model);
  const pivot=new T.Group();pivot.position.set(s.x,s.y,s.z);pivot.rotation.y=s.yaw;pivot.visible=false;
  pivot.name='Vigie / '+s.id;root.add(pivot);pivot.add(design.root);
  model.root.position.set(0,0,0);model.root.scale.setScalar(s.scale);
  if(s.ally){model.eye.material=ally;model.root.name='Vigie de Vesper / optique bleue';}
  const E=(g,m,x,y,z,w=1,h=1,d=1)=>{
   const o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);
   o.castShadow=true;o.receiveShadow=true;pivot.add(o);return o;
  };
  const saddle=s.base==='ridge',h=saddle?.54:s.base==='ouest'?.26:.23;
  const w=s.base==='ouest'?1.22:1.55,d=s.base==='ouest'?.57:1.52;
  E(plate,mounting,0,-h/2,0,w,h,d);
  // Raised isolator and four anchors match the existing architectural support.
  for(const x of [-w*.42,w*.42])for(const z of [-d*.40,d*.40])E(foot,bolt,x,.029,z);
  const pilot=E(signal,s.ally?ally:armed,0,.095,d*.498);
  pilot.userData.noWorldShadow=true;pilot.visible=false;
  return {u,design,model,pivot,pilot,parts,lastHp:3};
 });
 function paint(t,eye){
  for(const q of mounts){
   const {u,design,model,pivot,pilot}=q,s=u.site;
   pivot.visible=present(s)&&(!eye||Math.hypot(s.x-eye.x,s.z-eye.z)<125);
   if(u.hp>q.lastHp){design.reset();q.lastHp=3;}
   if(u.hp<q.lastHp){while(model.health>u.hp)design.hit('turret',u.hitAt);q.lastHp=u.hp;}
   if(!pivot.visible)continue;
   design.update(t);
   if(u.hp&&u.aim){
    const from=encounter.origin(u),dx=u.aim.x-from.x,dz=u.aim.z-from.z;
    model.head.rotation.y=Math.atan2(dx,dz)-s.yaw;
    model.head.rotation.x=-Math.atan2(u.aim.y-from.y,Math.hypot(dx,dz));
   }
   pilot.visible=!!(u.hp&&(s.ally||u.mark!==null));pilot.scale.x=u.mark!==null?1.18:1;
  }
 }
 return {
  paint,
  dispose(){
   const geo=new Set(),mats=new Set(),tex=new Set();
   root.traverse(o=>{if(o.geometry&&o.geometry!==plate&&o.geometry!==foot&&o.geometry!==signal)geo.add(o.geometry);
    for(const m of [].concat(o.material??[]))if(![mounting,bolt,ally,armed].includes(m)){
     mats.add(m);if(m.map)tex.add(m.map);
    }
   });
   for(const q of mounts)for(const inst of q.parts)inst.dispose();
   for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const t of tex)t.dispose();
   for(const g of [plate,foot,signal])g.dispose();for(const m of [mounting,bolt,ally,armed])m.dispose();root.removeFromParent();
  },
 };
}
