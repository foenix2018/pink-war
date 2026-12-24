import * as T from './vendor/three.webgpu.min.js';
import { createRLHGlove, syncRLHMaterials } from './rlh-gloves.js';
import { loft, armorPanel, bake, matrix, merge } from './geo.js';

// Keep the exact weapon/IK attachment frame. The imported RLH model has its own
// anatomical wrist origin; this adapter aligns that origin with the game's wrist.
export const GRIP=Object.freeze({halfWidth:.018,halfDepth:.0235,wrist:[.03,.052,.098],forearm:[0,Math.sin(.35),Math.cos(.35)]});
const basis=new T.Matrix4().makeBasis(new T.Vector3(0,-1,0),new T.Vector3(0,0,-1),new T.Vector3(1,0,0));
const orientation=new T.Quaternion().setFromRotationMatrix(basis).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.35));
const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
// Anatomical transition toward the elbow, shared by both tracked hands. Its
// radius meets the AÉGIS sleeve rather than emerging as a detached capsule.
const trackedForearmGeometry=loft([[-.43,.037,.031],[-.40,.048,.037],[-.32,.060,.044],[-.235,.064,.045]],18);
const trackedElbowPlate=armorPanel([[-.034,-.047],[.034,-.047],[.049,.020],[.031,.051],[-.031,.051],[-.049,.020]],.009,.008);
const trackedPlateGeometry=merge([bake(trackedElbowPlate,matrix([0,-.351,.046],[0,Math.PI,0])),bake(trackedElbowPlate,matrix([0,-.285,.049],[0,Math.PI,0],[.83,.58,.75]))]);
export const syncGloveMaterials=syncRLHMaterials;
export function createGlove(materials,{mirror=false,sleeve=true,arm=false,forearm=GRIP.forearm}={}){
  const group=new T.Group(),model=createRLHGlove(materials,{mirror,sleeve,arm}),base=new T.Vector3();let baseQuat=null;
  // Reflection belongs to the outer game frame, so hands/grips and IK agree.
  model.scale.setScalar(.81);model.quaternion.copy(orientation);model.position.set(...GRIP.wrist);group.add(model);
  if(mirror)group.scale.x=-1;
  group.name='Pink war RLH '+(mirror?'gauche':'droit');
  const rig=model.userData.rig;
  const localDirection=new T.Vector3(...forearm).normalize().applyQuaternion(orientation.clone().invert());
  // The cuff extends opposite the palm axis. A downwards default cuff bent
  // both wrists by about forty degrees despite neutral wrist bones.
  const cuffAxis=new T.Vector3(0,-1,0),toModel=orientation.clone().invert();
  rig.forearm.quaternion.setFromUnitVectors(cuffAxis,localDirection);
  const order=['middle','ring','pinky','index'];
  const digitBones=[...order.map(name=>rig.doigts[name].artic),rig.pouce.artic];
  const pose={trigger:0,grip:0,reload:0,relax:0};
  Object.assign(group.userData,{source:'RLH V40',rlh:model,rig,skeleton:model.userData.skeleton,pose,digitBones,fingerJoints:digitBones.map(chain=>chain[1]),assembly:model.userData.assembly,
    setLevel:level=>model.userData.setLevel(level),
    setVambrace:on=>model.userData.setVambrace?.(on),
    // Longue manche du gant : masquée quand la vue FPS porte le bras de la tenue (fps-outfit-arms.js).
    setManche:on=>model.userData.setManche?.(on),
    setBasePosition(position){base.set(...position);group.position.copy(base);},
    // null: back to Euler rotations set by the caller (rake), with no base orientation.
    setBaseQuaternion(q){baseQuat=q?q.clone():null;if(baseQuat)group.quaternion.copy(baseQuat);else group.quaternion.identity();},
    // Points the cuff along the forearm (a direction in this glove's frame, before mirroring).
    setForearm(direction=forearm){localDirection.set(...direction).normalize().applyQuaternion(toModel);rig.forearm.quaternion.setFromUnitVectors(cuffAxis,localDirection);},
    extendForearm(){
      // A glove built with its own forearm (arm) already reaches the elbow.
      if(group.userData.extendedForearm||model.userData.arm)return;
      const arm=new T.Group();arm.name='AÉGIS articulated forearm';
      const undersuit=new T.Mesh(trackedForearmGeometry,materials.fabric),plates=new T.Mesh(trackedPlateGeometry,materials.trim);
      undersuit.name='AÉGIS elbow undersuit';plates.name='AÉGIS overlapping elbow armour';
      arm.add(undersuit,plates);rig.forearm.add(arm);group.userData.extendedForearm=arm;
    },
    dispose:()=>model.userData.dispose()
  });
  // Live views of the wrapped glove (Object.assign would freeze a getter's value).
  Object.defineProperties(group.userData,{vambrace:{get:()=>model.userData.vambrace,enumerable:true},parts:{get:()=>model.userData.parts,enumerable:true}});
  // `wrap`: a hand on a foregrip has no trigger; its index closes round it like the other fingers.
  // `prise` [index, majeur, annulaire, auriculaire, pli du pouce, opposition du pouce] : fermeture mesurée doigt par doigt
  // sur le garde-main de l'arme (SUPPORT_GRIP de weapons.js), paume au contact.
  group.userData.animate=({trigger=0,grip=0,reload=0,relax=0,wrap=false,prise=null}={},dt=.016,handedness=1)=>{
    Object.assign(pose,{trigger:clamp(trigger),grip:clamp(grip),reload:clamp(reload),relax:clamp(relax)});
    const {trigger:t,grip:g,reload:r,relax:open}=pose;
    const closed={index:wrap?.8+g*.05:.28+t*.20,middle:.82+g*.05,ring:.85+g*.04,pinky:.82+g*.03,thumbCurl:.55+g*.08,thumbOpp:.80+g*.08,spread:.02,wristFlex:0,wristSide:0};
    if(prise){[closed.index,closed.middle,closed.ring,closed.pinky,closed.thumbCurl,closed.thumbOpp]=prise;closed.spread=.08;}
    const relaxed={index:.13,middle:.17,ring:.21,pinky:.28,thumbCurl:.15,thumbOpp:.25,spread:.20};
    const opened={index:.03,middle:.03,ring:.04,pinky:.06,thumbCurl:.05,thumbOpp:.10,spread:.85};
    for(const key of Object.keys(relaxed)){
      let target=closed[key];
      if(open<=.65)target+=(relaxed[key]-target)*open/.65;
      else target=relaxed[key]+(opened[key]-relaxed[key])*(open-.65)/.35;
      if(r>0&&key!=='spread')target+=(relaxed[key]-target)*r*.65;
      closed[key]=target;
    }
    rig.pose(closed);rig.maj(dt);
    // The RLH index is full adult length. Its three angles are fitted to the
    // existing trigger guard, rather than shrinking the finger to fit the gun.
    const pull=clamp((rig.etat.index-.28)/.20),held=wrap?0:1-Math.min(1,open/.65+r*.8);
    const index=rig.doigts.index.artic,angles=[.08+pull*.035,-(.80+pull*.30),-(.71+pull*.04)];
    for(let i=0;i<3;i++)index[i].rotation.x=index[i].rotation.x*(1-held)+angles[i]*held;
    const sign=(mirror?-1:1)*handedness;
    model.userData.setSide(sign<0?'G':'D');
    // A base orientation (support hand under a handguard) is kept; the reload tilt turns about the hand's own z.
    if(baseQuat){group.quaternion.copy(baseQuat);if(r)group.rotateZ(sign*r*.09);}else group.rotation.z=sign*r*.09;
    group.position.set(base.x,base.y+r*.014,base.z-r*.02);
  };
  group.userData.animate({},1);return group;
}
