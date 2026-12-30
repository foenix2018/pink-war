// Héroïne en tenue sur le vrai rig animé, pour le terminal de l’atelier. Réservé à la page d’aperçu autonome et à la
// capture hors ligne des silhouettes (tools/bake-terminal-silhouettes.mjs) : la planque ne charge jamais ce fichier,
// elle lit les silhouettes capturées (workshop-terminal-baked.js).
export async function loadTerminalHero(T,scene,hero){
 const [{installPinkWarsSoldier},{poseUnarmedForInspection},{createGlove},{attachArmModule}]=await Promise.all([
  import('./level2-player.js'),import('./hero-posing.js'),import('./hands.js'),import('./hero-arm-module.js')]);
 const r=await installPinkWarsSoldier(T,scene,hero),su=r.model.shadowUnit,model=r.model;su.helmet?.setFace?.(false);su.helmet?.setPonytail?.(false);model.root.visible=true;
 const gloves=[createGlove(r.kit.gloves,{mirror:true,sleeve:false,arm:false}),createGlove(r.kit.gloves,{sleeve:false,arm:false})];model.root.add(...gloves);
 model.setLevel(6);const arm=attachArmModule(model,hero==='lylu'?{id:'lylu',masculine:true}:{id:'ghju'});
 await Promise.all([su.gear.ready,su.suit.ready,su.outfits.ready,su.ultimate.ready,su.helmet.faceReady,arm.ready].map(p=>Promise.resolve(p).catch(()=>null)));su.helmet.settle?.();
 const bone=n=>model.actor.bone(n),at=n=>{const b=bone(n);return b?b.getWorldPosition(new T.Vector3()):null;};
 let stage=0;
 // Objet isolé (gant, module d’avant-bras, casque) : seuls ses maillages restent affichés, comme posé sur l’établi.
 let isolated=null;
 const restore=()=>{if(isolated){for(const [o,v] of isolated)o.visible=v;isolated=null;}};
 const isolate=focus=>{
  restore();
  const target={hands:gloves[1],leftArm:stage>=6?arm.root:null,head:bone('Head')}[focus];if(!target)return'all';
  const inside=o=>{for(let p=o;p;p=p.parent)if(p===target)return true;return false;};
  isolated=new Map();
  model.root.traverse(o=>{if(!o.isMesh)return;isolated.set(o,o.visible);o.visible=o.visible&&(inside(o)||(focus==='head'&&o.userData.astraHead===true));});
  // Casques des tenues 1 à 3 : fondus dans le corps, rien à isoler sous la tête → vue rapprochée sur l’héroïne.
  const size=visibleBox().getSize(new T.Vector3());
  if(!(Math.max(size.x,size.y,size.z)>.12)){restore();return'all';}
  return focus;
 };
 // Boîte des seuls maillages visibles (les pièces masquées des autres tenues faussent le centre).
 const visibleBox=()=>{const b=new T.Box3(),tmp=new T.Box3();model.root.updateMatrixWorld(true);model.root.traverseVisible(o=>{if(!o.isMesh||!o.geometry)return;if(o.isSkinnedMesh){o.computeBoundingBox();tmp.copy(o.boundingBox);}else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tmp.copy(o.geometry.boundingBox);}tmp.applyMatrix4(o.matrixWorld);b.union(tmp);});return b;};
 const axes=()=>{
  model.root.updateMatrixWorld(true);
  const l=at('LeftArm'),r=at('RightArm'),up=new T.Vector3(0,1,0),left=l.clone().sub(r).setY(0).normalize(),front=left.clone().cross(up).normalize();
  return{left,front,up};
 };
 return{
  id:hero,root:model.root,
  // Capture hors ligne : sous-ensembles isolables (tête, gant droit, gant gauche, module d’avant-bras).
  groups:()=>({head:bone('Head'),rightGlove:gloves[1],leftGlove:gloves[0],arm:arm.root}),
  async setStage(next){
   restore();
   if(next===stage)return;stage=next;model.setLevel(next);arm.setVisible(next===6);if(next===7)await Promise.all([su.astra.ready,su.airBoots.ready]);
   // Tenue 6 : le module d’avant-bras remplace le projecteur (tenue 2) et le lanceur (tenue 4).
   const fore=bone('LeftForeArm');if(fore)for(const g of fore.children)if(g.userData.outfitStage===2||g.userData.outfitStage===4)g.userData.outfitMax=next>=6?5:undefined;
   su.outfits.refreshUltimate?.();
   poseUnarmedForInspection(model,gloves);model.root.updateMatrixWorld(true);
  },
  isolate,
  // Cadrages : distance tirée du champ réel de la caméra (28°). Objet isolé : vue de 3/4 sur sa propre boîte.
  frame(focus,mode='all'){
   const {left,front}=axes(),yawOf=v=>Math.atan2(v.x,v.z),box=visibleBox(),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   if(mode!=='all'){
    const side={hands:front.clone().multiplyScalar(.55).sub(left),leftArm:front.clone().multiplyScalar(.6).add(left),head:front.clone().addScaledVector(left,.55)}[focus];
    return{center,distance:Math.max(size.x,size.y,size.z)*2.75+.08,yaw:yawOf(side),pitch:focus==='head'?.12:.18,radius:0};
   }
   if(focus==='back'){const c=at('Spine1');return{center:c,distance:2.5,yaw:yawOf(front.clone().negate().addScaledVector(left,.55)),pitch:.12,radius:.62};}
   if(focus==='leftArm'){const c=at('LeftForeArm').lerp(at('LeftHand'),.4);return{center:c,distance:1.95,yaw:yawOf(front.clone().multiplyScalar(.55).add(left)),pitch:.2,radius:.42};}
   if(focus==='head'){const h=at('Head');return{center:h.add(new T.Vector3(0,.08,0)),distance:1.45,yaw:yawOf(front.clone().addScaledVector(left,.4)),pitch:.06,radius:.34};}
   return{center,distance:size.y*2.3,yaw:yawOf(front.clone().addScaledVector(left,.45)),pitch:.06,radius:0};
  },
  anchor(kind,focus){
   const {left,front,up}=axes(),p=(n,f=0,u=0,l=0)=>(at(n)||at('Spine1')).addScaledVector(front,f).addScaledVector(up,u).addScaledVector(left,l);
   const hand=at('LeftHand'),fore=at('LeftForeArm'),world=o=>o?.getWorldPosition?.(new T.Vector3());
   // Gants : repères sur la main droite (dos de la main vers l’extérieur = -left).
   const rh=at('RightHand'),dir=rh.clone().sub(at('RightForeArm')).normalize(),out=left.clone().negate();
   switch(kind){
    case'chest':return p('Spine2',.13,.02);
    case'shoulder':return p('LeftArm',0,.07,.02);
    case'back':return p('Spine1',-.15,.04);
    case'thigh':return at('LeftUpLeg').lerp(at('LeftLeg'),.45).addScaledVector(front,.08);
    case'foot':return p('LeftFoot',.08,-.03);
    case'helmetTop':return p('Head',.02,.19);
    case'visor':return p('Head',.12,.09);
    case'eyes':return p('Head',.11,.06,-.04);
    case'temple':return p('Head',.03,.1,.1);
    case'ear':return p('Head',-.01,.04,.1);
    case'mouth':return p('Head',.11,-.01);
    case'shield':return world(arm.shield?.center||arm.shield)||fore.clone().lerp(hand,.5).addScaledVector(front,.05);
    case'grapple':return world(arm.grapple?.muzzle)||fore.clone().lerp(hand,.7);
    case'cannon':return world(arm.cannon?.muzzle)||fore.clone().lerp(hand,.8);
    case'forearm':return fore.clone().lerp(hand,.35).addScaledVector(left,.04);
    case'palm':return rh.clone().addScaledVector(dir,.06).addScaledVector(out,-.02);
    case'knuckles':return rh.clone().addScaledVector(dir,.09).addScaledVector(out,.03);
    case'fingers':return rh.clone().addScaledVector(dir,.15).addScaledVector(front,.01);
    case'wrist':return rh.clone().addScaledVector(dir,-.02).addScaledVector(out,.035);
    case'tank':return p('Spine1',-.2,.02);
    case'nozzle':return p('Spine',-.18,-.12);
    case'fin':return p('Spine1',-.17,0,.13);
    case'backCore':return p('Spine2',-.17,.06);
   }
   return p('Spine1');
  }
 };
}

