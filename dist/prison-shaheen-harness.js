// Prison extraction: authored PW18 textile and the actual Shaheen mesh.
// Anchors measured by Blender on the visible GLB underside in loadGoelandFlight coordinates.
// The historic island fallback has its own verified anchors. No new aircraft behavior or physics.
import {solveChain} from './hero-posing.js';
export const PRISON_HARNESS_SLOTS=Object.freeze([[-.78,0],[.78,0],[-1.24,1.45],[0,-1.55],[1.24,1.45]].map(Object.freeze));
export const NATIVE_HARNESS_EYES=Object.freeze([[-.222,.64,.091],[.234,.64,.081]].map(Object.freeze));
export const NATIVE_HARNESS_GRIPS=Object.freeze([[.235,.14,.066],[-.235,.14,.066]].map(Object.freeze));
export const SHAHEEN_ANCHORS=Object.freeze([[[-1.002,0.1648,0.091],[-0.546,0.1,0.081]],[[0.558,0.1,0.091],[1.014,0.16479,0.081]],[[-1.462,0.12592,1.541],[-1.006,0.1648,1.531]],[[-0.222,0.1324,-1.459],[0.234,0.1324,-1.469]],[[1.018,0.16479,1.541],[1.474,0.12592,1.531]]]);
export const LEGACY_ANCHORS=Object.freeze([[[-1.002,0.2362,0.091],[-0.546,0.69999,0.081]],[[0.558,0.69999,0.091],[1.014,0.2306,0.081]],[[-1.03,1.03886,1.541],[-0.78,0.84206,1.531]],[[-0.222,0.7341,-1.459],[0.234,0.73433,-1.469]],[[0.78,0.84273,1.541],[1.03,1.03738,1.531]]]);
// Original beveled textile from drone.bin.gz, normalized along Y in Blender 4.3.2.
// Geometry preserves the original 26 triangles, not a runtime cylinder.
const textilePosition=[-0.023036,0.499827,0.006031,-0.025076,0.5,0.00395,-0.025018,-0.492165,0.005208,-0.023002,-0.495564,0.005212,-0.025018,-0.492165,0.005208,-0.025018,-0.492165,-0.002698,-0.023123,-0.492337,-0.004778,-0.025018,-0.492165,-0.002698,-0.025076,0.5,-0.003956,-0.023123,-0.492337,-0.004778,-0.023002,-0.495564,-0.002694,-0.025018,-0.492165,-0.002698,0.023092,-0.496774,-0.004773,0.024989,-0.497004,-0.002692,0.023067,-0.5,-0.002688,-0.023123,-0.492337,-0.004778,-0.025076,0.5,-0.003956,-0.023036,0.499827,-0.006036,-0.023002,-0.495564,0.005212,-0.025018,-0.492165,-0.002698,-0.023002,-0.495564,-0.002694,-0.023036,0.499827,0.006031,-0.025018,-0.492165,0.005208,-0.023123,-0.492337,0.007289,0.023036,0.495333,-0.006031,0.024989,-0.497004,-0.002692,0.023092,-0.496774,-0.004773,0.023092,-0.496774,0.007294,0.025076,0.49516,0.003956,0.023036,0.495333,0.006036,0.023067,-0.5,-0.002688,0.024989,-0.497004,0.005214,0.023067,-0.5,0.005218,0.023092,-0.496774,-0.004773,-0.023002,-0.495564,-0.002694,-0.023123,-0.492337,-0.004778,0.023036,0.495333,-0.006031,-0.023123,-0.492337,-0.004778,-0.023036,0.499827,-0.006036,-0.025018,-0.492165,0.005208,-0.025076,0.5,-0.003956,-0.025018,-0.492165,-0.002698,0.023067,-0.5,0.005218,-0.023002,-0.495564,-0.002694,0.023067,-0.5,-0.002688,0.023036,0.495333,0.006036,-0.023123,-0.492337,0.007289,0.023092,-0.496774,0.007294,0.025076,0.49516,0.003956,0.024989,-0.497004,-0.002692,0.025076,0.49516,-0.00395,0.023036,0.495333,-0.006031,0.025076,0.49516,-0.00395,0.024989,-0.497004,-0.002692,0.023092,-0.496774,0.007294,0.024989,-0.497004,0.005214,0.025076,0.49516,0.003956,0.023067,-0.5,-0.002688,0.024989,-0.497004,-0.002692,0.024989,-0.497004,0.005214,0.023092,-0.496774,-0.004773,0.023067,-0.5,-0.002688,-0.023002,-0.495564,-0.002694,0.023036,0.495333,-0.006031,0.023092,-0.496774,-0.004773,-0.023123,-0.492337,-0.004778,-0.025018,-0.492165,0.005208,-0.025076,0.5,0.00395,-0.025076,0.5,-0.003956,0.023067,-0.5,0.005218,-0.023002,-0.495564,0.005212,-0.023002,-0.495564,-0.002694,0.023036,0.495333,0.006036,-0.023036,0.499827,0.006031,-0.023123,-0.492337,0.007289,0.025076,0.49516,0.003956,0.024989,-0.497004,0.005214,0.024989,-0.497004,-0.002692];
const textileNormal=[-0.714007,0.000846,0.700138,-0.714007,0.000846,0.700138,-0.714007,0.000846,0.700138,-0.860215,-0.509931,-0.0,-0.860215,-0.509931,-0.0,-0.860215,-0.509931,-0.0,-0.739327,-0.000897,-0.673346,-0.739327,-0.000897,-0.673346,-0.739327,-0.000897,-0.673346,-0.690889,-0.410332,-0.595231,-0.690889,-0.410332,-0.595231,-0.690889,-0.410332,-0.595231,0.648301,-0.416756,-0.637197,0.648301,-0.416756,-0.637197,0.648301,-0.416756,-0.637197,-0.714004,-0.000825,-0.700141,-0.714004,-0.000825,-0.700141,-0.714004,-0.000825,-0.700141,-0.860209,-0.509941,-0.0,-0.860209,-0.509941,-0.0,-0.860209,-0.509941,-0.0,-0.739324,0.000919,0.673349,-0.739324,0.000919,0.673349,-0.739324,0.000919,0.673349,0.73895,-0.000812,-0.67376,0.73895,-0.000812,-0.67376,0.73895,-0.000812,-0.67376,0.714008,0.000928,0.700137,0.714008,0.000928,0.700137,0.714008,0.000928,0.700137,0.841679,-0.539978,-0.0,0.841679,-0.539978,-0.0,0.841679,-0.539978,-0.0,-0.052054,-0.543333,-0.837902,-0.052054,-0.543333,-0.837902,-0.052054,-0.543333,-0.837902,0.0,-0.001268,-0.999999,0.0,-0.001268,-0.999999,0.0,-0.001268,-0.999999,-1.0,-5.9e-05,-0.0,-1.0,-5.9e-05,-0.0,-1.0,-5.9e-05,-0.0,-0.095854,-0.995395,-0.0,-0.095854,-0.995395,-0.0,-0.095854,-0.995395,-0.0,-0.0,0.001268,0.999999,-0.0,0.001268,0.999999,-0.0,0.001268,0.999999,1.0,-8.8e-05,-0.0,1.0,-8.8e-05,-0.0,1.0,-8.8e-05,-0.0,0.714003,-0.00095,-0.700142,0.714003,-0.00095,-0.700142,0.714003,-0.00095,-0.700142,0.738942,0.00079,0.673768,0.738942,0.00079,0.673768,0.738942,0.00079,0.673768,0.841667,-0.539997,-0.0,0.841667,-0.539997,-0.0,0.841667,-0.539997,-0.0,-0.052059,-0.541681,-0.838971,-0.052059,-0.541681,-0.838971,-0.052059,-0.541681,-0.838971,0.0,-0.001268,-0.999999,0.0,-0.001268,-0.999999,0.0,-0.001268,-0.999999,-1.0,-5.9e-05,-0.0,-1.0,-5.9e-05,-0.0,-1.0,-5.9e-05,-0.0,-0.095849,-0.995396,-0.0,-0.095849,-0.995396,-0.0,-0.095849,-0.995396,-0.0,-0.0,0.001268,0.999999,-0.0,0.001268,0.999999,-0.0,0.001268,0.999999,1.0,-8.8e-05,-0.0,1.0,-8.8e-05,-0.0,1.0,-8.8e-05,-0.0];
export function createPrisonHarnessRig(T,zone){
 const aircraft=zone?.group,original=zone?.pieces?.get('harnais');
 if(!aircraft||!original||original.parent!==aircraft)throw Error('Harnais Shaheen absent');
 const material=new T.MeshStandardMaterial({color:0x434a55,roughness:.83,metalness:0});
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(textilePosition,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(textileNormal,3));geometry.computeBoundingSphere();
 const ribbons=new T.InstancedMesh(geometry,material,PRISON_HARNESS_SLOTS.length*2);ribbons.name='Prison / textiles PW18 · 10 sangles';ribbons.frustumCulled=false;ribbons.castShadow=false;ribbons.userData.noWorldShadow=true;aircraft.add(ribbons);
 const anchors=zone.goeland?SHAHEEN_ANCHORS:LEGACY_ANCHORS;
 const transform=new T.Object3D(),up=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0),forward=new T.Vector3(0,0,1);
 const harnesses=PRISON_HARNESS_SLOTS.map(([x,z],i)=>{
  const group=i===0?original:original.clone(true);if(i)aircraft.add(group);
  group.name='Prison / récupération '+['GHJU','LYLU','détenu A','détenu B','détenu C'][i];
  group.position.set(x,-5,z);group.rotation.set(0,0,0);group.visible=true;
  const straps=NATIVE_HARNESS_EYES.map((eye,j)=>{
   const a=new T.Vector3(...anchors[i][j]),b=new T.Vector3(...eye).add(group.position),delta=a.clone().sub(b),len=delta.length();
   // Roll is fixed by the aircraft forward direction, with the original textile face perpendicular to it.
   // The two same-side endpoints cannot swap. Use an orthogonal local frame, not arbitrary cylinder rotation.
   const y=delta.clone().normalize(),z=forward.clone().addScaledVector(y,-forward.dot(y)).normalize(),x=xAxis.clone().crossVectors(y,z).normalize();z.crossVectors(x,y).normalize();
   transform.position.copy(a).add(b).multiplyScalar(.5);
   transform.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
   transform.scale.set(1,len,1);transform.updateMatrix();ribbons.setMatrixAt(i*2+j,transform.matrix);
   return {upper:a,lower:b};
  });
  return {x,z,group,straps,gripTargets:()=>NATIVE_HARNESS_GRIPS.map(p=>group.localToWorld(new T.Vector3(...p)).toArray())};
 });
 ribbons.instanceMatrix.needsUpdate=true;
 return {harnesses,ribbons,snapshot:()=>harnesses.map(h=>({x:h.x,z:h.z,grips:h.gripTargets(),straps:h.straps.map(s=>({upper:s.upper.toArray(),lower:s.lower.toArray()}))}))};
}
// The civilian Rocketbox rigs already supply the native hip/knee seat pose.
// After their animation update, use game wrist IK to touch the original handles.
export function holdPrisonDetainee(T,actor,harness,blend){
 if(!actor?.bones||!harness||blend<=0)return;
 const root=actor.root,grips=harness.gripTargets();root.updateMatrixWorld(true);
 const forward=root.localToWorld(new T.Vector3(0,0,-1)).sub(root.getWorldPosition(new T.Vector3())).normalize(),right=root.localToWorld(new T.Vector3(1,0,0)).sub(root.getWorldPosition(new T.Vector3())).normalize();
 for(const [i,side] of ['L','R'].entries()){
  const upper=actor.bones['upper'+side],fore=actor.bones['fore'+side],hand=actor.bones['hand'+side];if(!upper||!fore||!hand)continue;
  const handle=new T.Vector3(...grips[i]),wrist=handle.clone().addScaledVector(forward,-.055);
  const target=hand.getWorldPosition(new T.Vector3()).lerp(wrist,blend);
  const pole=root.localToWorld(new T.Vector3(i===0?-.42:.42,1.02,.04));solveChain(upper,fore,hand,target,pole);
  // Native fingers point +X; the hand faces the strap, with palm +Y toward its partner.
  const fingers=forward.clone(),palm=right.clone().multiplyScalar(i===0?1:-1),cross=fingers.clone().cross(palm).normalize();palm.crossVectors(cross,fingers).normalize();
  const orientation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fingers,palm,cross));
  hand.quaternion.slerp(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(orientation),blend);
  for(const name of ['Finger0','Finger01','Finger02','Finger1','Finger11','Finger12','Finger2','Finger21','Finger22','Finger3','Finger31','Finger32','Finger4','Finger41','Finger42']){
   const b=actor.model.getObjectByName('Bip01_'+side+'_'+name);if(!b?.userData.base0)continue;
   const curl=name.endsWith('0')?.28:name.length===7?.65:.85;
   b.quaternion.slerp(b.userData.base0.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),curl)),blend);
  }
  hand.updateWorldMatrix(false,true);
 }
}
