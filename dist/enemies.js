import {reco1MotionAssets} from './reco1-assets.js';
import {updateRobotOptic} from './enemy-optical-vfx.js';
import {trackAnimatedArmor} from './armor-contact.js';
import {addRPT17RefBody,addRPT17RefLeg,addRPT17RefTools,RPT17_REF_TOOL_PIVOTS,RPT17_REF_REVISION} from './rpt17-reference.js';
import {RPT17_DEPTH_SCALE,RPT17_STANCE,RPT17_EYE,RPT17_REST_BOB,rpt17FootStep} from './rpt17-motion.js';
import {OT01} from './ot01-behavior.js';
import {OT01_CODE,OT01_DISPLAY} from './ot01-identity.js';
import {installBR11} from './br11.js';
import {createSP09} from './sp09.js';
import {createSE04} from './se04-sentinel-v3.js';
import {createSentinel} from './sentinel-mk9.js?v=se03-blender-1';
import {createImpactMotion} from './enemy-body-response.js';
import {strideFrame} from './enemy-motion.js';
import {createReco1} from './reco1.js';
import {createRempart} from './enemy-rempart.js';
import {probeFlightState} from './probe-damage.js';
import {installProbeS19V3} from './probe-s19-v3.js';
import * as T from './vendor/three.webgpu.min.js';
import { Assembly, loft, matrix, merge, bevelBox, limb as lightweightLimb } from './geo.js';
import {equipmentSurfaces} from './equipment-surfaces.js';
import { enemyScale } from './enemy-combat.js';
import {enemyAlertState,ENEMY_OPTICS} from './enemy-alert.js';
import {enemySurfaces} from './enemy-surfaces.js';
import {listenerSurfaces} from './listener-surfaces.js?v=tr15-1';
import {bruteSurfaces} from './brute-surfaces.js';
import {BRUTE_V3} from './enemy-brute-v3.js';
import {FIELD_RIFLE,P07_RIFLE,SY05_RIFLE,LISTENER_TOOL,carriesFieldRifle} from './enemy-weapon-layout.js';
import {createRifleArmPose} from './enemy-rifle-pose.js?v=sy05-2';
import {buildHumanoidRobot} from './enemy-humanoid.js?v=sy05-2';
import {POSTER_CHASSIS_REVISION} from './enemy-poster-chassis.js';
import {createMocapDriver,MOCAP_REVISION} from './enemy-mocap.js?v=sy05-2';
import {posterWear,applyPosterWear} from './poster-wear.js';
import {HUMAN_REFERENCE,sampleHumanStep,humanIdleBob} from './enemy-human-motion.js';

export const ENEMY_PROFILES=Object.freeze({
 sp09:Object.freeze({name:'SP-09 · Spectre',silhouette:'hood, tattered cloak, pink visor and long precision rifle'}),
 spectre:Object.freeze({name:OT01_DISPLAY,silhouette:"slender graphite hunter / red visor / dorsal fins / paired retractable forearm blades"}),
 synth:Object.freeze({name:'SY-05 · Synthétique / tacticien autonome',silhouette:'tactical android / graphite armor / scarlet optics / adaptive cover'}),
 stalker:Object.freeze({name:'P-07 · Poursuivant / infanterie légère',silhouette:'swept helmet / scarlet visor / exposed actuators / three claws / burst carbine'}),
 seer:Object.freeze({name:'REC-01 · Reconnaissance blindée',silhouette:'REC-01 V11 / central red iris / segmented graphite armour / 41-bone RLH motion / aimed carbine'}),
 brute:Object.freeze({name:'BR-11 · BRUTE / LE BRISEUR',silhouette:'enormous angular siege mech / recessed red slit visor / exposed hydraulic pistons / asymmetric demolition hammer / long segmented legs'}),
 bulwark:Object.freeze({name:'R-11 · Rempart / unité de suppression',silhouette:'humanoid heavy chassis / faceted arm shields / integrated helmet'}),
 listener:Object.freeze({name:'TR-15 · Traqueur / réseau acoustique',silhouette:'open mechanical torso / wedge optical head / twin concave reflectors / hydraulic legs'}),
 scuttler:Object.freeze({name:'RPT-17 · Rampant / maintenance autonome',silhouette:'low / worn overlapping armour / hydraulic six-legged maintenance chassis'}),
 probe:Object.freeze({name:'S-19 · Sonde / quadrirotor militaire cyberpunk',silhouette:'armored X-frame / four triple-blade ducted motors / stabilized gimbal iris'})
});

const crawlerShell=loft([[.48,.25,.34],[.58,.37,.48],[.75,.43,.53],[.91,.38,.45],[1.02,.24,.31]],22);
const probeHull=loft([[.55,.40,.42,.06],[.65,.42,.44,.055],[.80,.34,.40,.08],[.90,.18,.26,.14],[.92,.06,.11,.16]],24);
const crawlerSegment=loft([[-.095,.32,.09],[-.06,.36,.14],[.055,.35,.135],[.095,.30,.09]],18).rotateX(Math.PI/2);
const foot=loft([[-.118,.094,.165,-.058],[-.095,.105,.171,-.064],[-.035,.099,.158,-.048],[.04,.073,.09,.01]],14);
const sensor=new T.SphereGeometry(1,10,7),shellSphere=new T.SphereGeometry(1,12,8);
const jointSphere=new T.SphereGeometry(1,8,6);
const shellDome=new T.SphereGeometry(1,14,7,0,Math.PI*2,0,Math.PI/2);
const ring=new T.TorusGeometry(.12,.012,5,16);
const bolt=new T.SphereGeometry(1,6,3);
const probeDuct=new T.TorusGeometry(.205,.038,6,24),probeRim=new T.TorusGeometry(.19,.022,6,24);

// Faceted plates articulate the bipeds; the crawler and drone retain their own
// mechanical forms. Small fittings are merged; no material or
// geometry is allocated per animation frame, even when a portal spawns a full wave.
class EnemyAssembly extends Assembly {
  constructor(boxCache){super();this.boxCache=boxCache;}
  box(material,size,position=[0,0,0],rotation=[0,0,0],radius=.006,shadow=true){
    // During one template bake, symmetric/repeated fittings have identical
    // immutable source buffers. Assembly.add still makes the transformed copy.
    const simple=Math.min(...size)<.025,key=size.join(':')+':'+(simple?'box':radius);
    let geometry=this.boxCache.get(key);
    if(!geometry){geometry=simple?new T.BoxGeometry(...size):bevelBox(...size,radius,1);this.boxCache.set(key,geometry);}
    return this.add(geometry,material,matrix(position,rotation),shadow);
  }
  limb(material,a,b,r1,r2=r1,shadow=true){
    return this.add(lightweightLimb(a,b,r1,r2,8),material,null,shadow);
  }
  ellipsoid(material,position,radii,rotation=[0,0,0],shadow=true){
    return this.add(Math.max(...radii)<=.15?jointSphere:shellSphere,material,matrix(position,rotation,radii),shadow);
  }
  dome(material,position,radii,rotation=[0,0,0],shadow=true){
    return this.add(shellDome,material,matrix(position,rotation,radii),shadow);
  }
}

// Rigid skin weights articulate armour at real pivots, without multiplying draw
// calls for every knee or crawler leg. Each variant shares these immutable buffers;
// only its inexpensive bone transforms belong to an individual enemy.
function bakeRig(assemblies){
  const batches=new Map();
  for(const {assembly,bone} of assemblies)for(const item of assembly.items){
    const key=`${item.material.uuid}:${item.shadow}`;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push({...item,bone});
  }
  return [...batches.values()].map(items=>{
    const geometry=merge(items.map(item=>item.geometry)),count=geometry.attributes.position.count;
    const indices=new Float32Array(count*4),weights=new Float32Array(count*4);let offset=0;
    for(const item of items)for(let i=0;i<item.geometry.attributes.position.count;i++){
      indices[offset*4]=item.bone;weights[offset*4]=1;offset++;
    }
    const paint=items[0].material.vertexColors;
    if(paint){
     const rgb=new Float32Array(count*3),fallback=items[0].material.userData.vertexFallback||[.25,.25,.25];let dest=0;
     for(const it of items){
      const src=it.geometry.attributes.color,n=it.geometry.attributes.position.count;
      if(src)for(let i=0;i<n;i++){rgb[dest++]=src.getX(i);rgb[dest++]=src.getY(i);rgb[dest++]=src.getZ(i);}
      else for(let i=0;i<n;i++){rgb[dest++]=fallback[0];rgb[dest++]=fallback[1];rgb[dest++]=fallback[2];}
     }
     geometry.setAttribute('color',new T.BufferAttribute(rgb,3));
    }
    geometry.setAttribute('skinIndex',new T.Float32BufferAttribute(indices,4));
    geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));geometry.computeBoundingSphere();
    return {geometry,material:items[0].material,shadow:items[0].shadow};
  });
}

function smallEnemyProfile(n=globalThis.navigator){
 return /iPhone|iPad|Android|Quest/i.test(n?.userAgent||'')||((n?.maxTouchPoints||0)>1&&/Mac/i.test(n?.platform||''));
}
export function createEnemyFactory(mats,{detail='high',chassisFinish=null,crawlerCompact=detail!=='high'||smallEnemyProfile()}={}){
  const cache=new Map(),surface=equipmentSurfaces(),wear=enemySurfaces(T);
  const frame=new T.MeshPhysicalMaterial({color:0x626a70,map:wear.metal,roughnessMap:wear.rough,bumpMap:wear.rough,bumpScale:.0007,roughness:.64,metalness:.64,clearcoat:.14,clearcoatRoughness:.52,envMap:mats.monster.envMap,envMapIntensity:.65});frame.name='ORDRE / worn graphite armour';
  const heavyFrame=frame.clone();heavyFrame.color.setHex(0x414b52);heavyFrame.roughness=.69;
  const bruteMaps=bruteSurfaces(T),bruteFrame=frame.clone();
  bruteFrame.name='BRUTE V3 / worn hard-surface graphite plating';bruteFrame.color.setHex(0x757b83);
  bruteFrame.map=bruteMaps.paint;bruteFrame.roughnessMap=bruteMaps.rough;
  bruteFrame.bumpMap=bruteMaps.relief;bruteFrame.bumpScale=.0012;
  bruteFrame.roughness=.67;bruteFrame.metalness=.70;bruteFrame.clearcoat=.06;
  const mechanism=new T.MeshStandardMaterial({color:0x181c20,map:surface.metal,bumpMap:surface.rough,bumpScale:.0004,roughness:.78,metalness:.38,envMap:mats.monster.envMap,envMapIntensity:.35});
  const servo=new T.MeshStandardMaterial({color:0x858c8b,roughness:.42,metalness:.80,envMap:mats.monster.envMap,envMapIntensity:.5});
  const synthShell=new T.MeshPhysicalMaterial({color:0xc5d4d7,map:surface.metal,roughnessMap:surface.rough,bumpMap:surface.rough,bumpScale:.00025,metalness:.38,roughness:.42,clearcoat:.5,clearcoatRoughness:.32,envMap:mats.monster.envMap,envMapIntensity:.4});
  const hazard=new T.MeshStandardMaterial({color:0x96825b,roughness:.78,metalness:.25});
  // This red material replaces the Brute's unused hazard slot; 6 batches total.
  const bruteEnergy=new T.MeshStandardMaterial({color:0xc11332,emissive:0xff1735,emissiveIntensity:1.3,roughness:.24,metalness:.35});
  bruteEnergy.name='BRUTE / permanently glowing scarlet reactor';

  const listenerMaps=listenerSurfaces(T),listenerFrame=frame.clone();
  listenerFrame.name='TR-15 / worn titanium enamel';listenerFrame.color.setHex(0x8b8983);listenerFrame.map=listenerMaps.paint;listenerFrame.roughnessMap=listenerMaps.rough;listenerFrame.bumpMap=listenerMaps.relief;listenerFrame.bumpScale=.0014;listenerFrame.roughness=.72;
  const listenerSignal=new T.MeshBasicMaterial({color:0xffffff,map:listenerMaps.signal,toneMapped:false});
  const spectreSignal=new T.MeshBasicMaterial({color:0xff1838,toneMapped:false});
  const spectreFrame=frame.clone();spectreFrame.color.setHex(0x4e535b);spectreFrame.name=OT01_CODE+' / worn graphite plates';
  // Poster finish for PO-07 and SY-05: worn riveted graphite, scarlet seams (the eyes keep the idle/alert colours).
  const posterFrame=frame.clone();posterFrame.color.setHex(0x5a5e64);posterFrame.roughness=.6;posterFrame.metalness=.72;posterFrame.name='PO-07 / SY-05 worn graphite plates';
  const posterHeavy=posterFrame.clone();posterHeavy.color.setHex(0x44474d);posterHeavy.name='PO-07 / SY-05 elite dark graphite';
  const listenerStencil=new T.MeshStandardMaterial({map:listenerMaps.label,roughness:.84,metalness:.28});
  // Poster finish on every armour plate: riveted seams, chipped edges, scratches and grime (poster-wear.js).
  const wornPlates=posterWear(T);
  for(const [m,color] of [[posterFrame,0x6e737b],[posterHeavy,0x585c63],[spectreFrame,0x666c75],[bruteFrame,0x7e848c],[listenerFrame,0x79767c]]){applyPosterWear(m,wornPlates,{color});m.clearcoat=.04;}
  listenerFrame.metalness=.55;

  const paint=(material,rough,metal,fallback)=>{
   const m=material.clone();m.vertexColors=true;m.color.setHex(0xffffff);m.map=null;
   m.roughness=rough;m.metalness=metal;m.userData.vertexFallback=fallback;return m;
  };
  const crawlerFrame=paint(applyPosterWear(frame.clone(),wornPlates,{bump:.0024}),.53,.76,[.19,.18,.20]);
  const crawlerHeavy=paint(applyPosterWear(heavyFrame.clone(),wornPlates,{bump:.0027}),.60,.69,[.17,.165,.19]);
  const referenceDark=paint(mechanism,.75,.49,[.028,.024,.031]),referenceServo=paint(servo,.49,.79,[.38,.35,.37]);

  function template(elite,ranged,form){
    const key=`${form}:${elite?1:0}:${ranged?1:0}`;if(cache.has(key))return cache.get(key);
    const armor=form==='scuttler'?crawlerFrame:form==='spectre'?spectreFrame:form==='brute'?bruteFrame:form==='listener'?listenerFrame:(form==='stalker'||form==='synth')?(elite?posterHeavy:posterFrame):elite?heavyFrame:frame,dark=mechanism;
    const glow=(form==='scuttler'||form==='spectre'||form==='stalker'||form==='synth')?spectreSignal:form==='listener'?listenerSignal:ranged?mats.cyan:form==='scuttler'?mats.rose:form==='seer'?(mats.pale||mats.cyan):mats.violet;
    const optics=new T.MeshBasicMaterial({color:ENEMY_OPTICS.idle,toneMapped:false});if(form==='listener')optics.color.setHex(0xff302a);optics.name=form==='brute'?'BRUTE / scarlet thoracic reactor':'ORDRE independent optics';
    const boxCache=new Map(),bones=[],assemblies=[],legRig=[],armRig=[],rotors=[],crawlerTools=[];let probeHead=null,probeSignal=null,groundGun=null,gunSignal=null,humanoid=null;
    function bone(name,position,parent=-1){bones.push({name,position,parent});return bones.length-1;}
    function assembly(index){const a=new EnemyAssembly(boxCache);assemblies.push({assembly:a,bone:index});return a;}
    const probe=form==='probe',crawler=form==='scuttler',pelvis=bone('pelvis',[0,probe?.55:crawler?.73:HUMAN_REFERENCE.joints.LeftUpLeg[1],0]);
    const thorax=(probe||crawler)?pelvis:bone('thorax',[0,HUMAN_REFERENCE.joints.Spine2[1]-HUMAN_REFERENCE.joints.LeftUpLeg[1],HUMAN_REFERENCE.joints.Spine2[2]],pelvis),a=assembly(thorax);

    function boneAt(name,point,parent=-1){const offset=[...point];let p=parent;while(p>=0){for(let k=0;k<3;k++)offset[k]-=bones[p].position[k];p=bones[p].parent;}return bone(name,offset,parent);}

    if(probe){
      // Rounded optical hull and four ducted fans: a surveillance machine,
      // with an exposed iris rather than a humanoid face or a cubic body.
      a.ellipsoid(dark,[0,.55,0],[.42,.31,.49]);
      a.add(probeHull,armor);
      // Graphite cladding and recessed cooling channels, baked with the existing rig.
      for(const side of [-1,1]){
        a.box(armor,[.14,.045,.34],[side*.23,.755,-.02],[0,0,side*.13],.018);
        for(let v=0;v<3;v++)a.box(dark,[.022,.008,.105],[side*(.30+v*.038),.792,-.07],[0,0,side*.12],.004);
      }
      for(let j=0;j<3;j++)a.box(servo,[.022,.012,.21],[0,.865,-.13+j*.13],[0,0,0],.004);
      // Four visible diagonal load-bearing arms, paired motor braces and armored collars:
      // all share baked skinned batches (no standalone geometry per frame).
      for(const side of [-1,1])for(const dir of [-1,1]){
        const armZ=dir*.42,motorX=side*.61;
        a.limb(armor,[side*.23,.62,dir*.15],[side*.50,.53,dir*.36],.078,.046);
        a.limb(dark,[side*.26,.48,dir*.16],[motorX,.475,armZ],.027,.023);
        a.limb(servo,[side*.49,.53,dir*.36],[motorX,.54,armZ],.022,.028);
        a.box(dark,[.075,.038,.11],[motorX,.55,armZ],[0,0,side*dir*.14],.011);
        a.box(hazard,[.048,.022,.035],[motorX,.553,armZ],[0,0,0],.008);
      }
      a.dome(armor,[0,.47,.03],[.35,.24,.39],[Math.PI,0,0]);
      a.add(ring,armor,matrix([0,.55,0],[Math.PI/2,0,0],[3.5,3.5,3.5]));
      for(let k=0;k<8;k++){const angle=k*Math.PI/4;a.add(bolt,servo,matrix([Math.cos(angle)*.37,.62,Math.sin(angle)*.39],[0,0,0],[.014,.015,.014]));}
      for(const side of [-1,1])a.box(hazard,[.10,.022,.20],[side*.23,.865,.02],[0,0,side*.2],.004);
      for(const side of [-1,1]){
        a.limb(dark,[side*.25,.41,.23],[side*.28,.23,.24],.019,.014);
        a.limb(servo,[side*.28,.23,.24],[side*.28,.23,-.24],.015,.015);
        a.limb(dark,[side*.28,.23,-.24],[side*.25,.41,-.23],.014,.019);
        a.limb(dark,[side*.21,.78,.10],[side*.26,1.02,.15],.016,.008);
        a.add(sensor,glow,matrix([side*.26,1.02,.15],[0,0,0],[.016,.018,.016]),false);
        for(const z of [-.42,.42]){
          const x=side*.61;
          a.limb(armor,[side*.24,.52,z*.45],[x,.49,z],.048,.034);
          a.limb(dark,[side*.28,.46,z*.45],[x,.44,z],.020,.013);
          a.add(probeDuct,armor,matrix([x,.49,z],[Math.PI/2,0,0]));
          a.add(probeRim,servo,matrix([x,.513,z],[Math.PI/2,0,0],[1.08,1.08,1.08]));
          for(const t of [-1,1])a.box(dark,[.027,.026,.066],[x+t*.183,.49,z],[0,0,0],.008);
          a.add(ring,glow,matrix([x,.476,z],[Math.PI/2,0,0],[1.53,1.53,1.53]),false);
          const rotor=bone('fan-'+side+'-'+z,[x,-.06,z],pelvis),r=assembly(rotor);rotors.push({index:rotor,side:z*side>0?1:-1});
          r.ellipsoid(dark,[x,.49,z],[.046,.023,.046]);
          // True three-blade silhouette: pitched, slim overlapping surfaces within the duct.
          for(let blade=0;blade<3;blade++){
            const theta=blade*Math.PI*2/3,dx=Math.cos(theta),dz=Math.sin(theta);
            r.box(servo,[.125,.014,.046],[x+dx*.082,.49,z+dz*.082],[0,-theta,.085],.011);
            r.box(hazard,[.021,.009,.045],[x+dx*.152,.494,z+dz*.152],[0,-theta,0],.004);
          }
          r.ellipsoid(armor,[x,.51,z],[.024,.013,.024]);
        }
      }
      probeHead=bone('optical-gimbal',[0,0,-.35],pelvis);const h=assembly(probeHead);
      h.ellipsoid(dark,[0,.55,-.40],[.21,.20,.18]);
      h.add(probeRim,armor,matrix([0,.55,-.59],[0,0,0]));
      h.add(sensor,dark,matrix([0,.55,-.60],[0,0,0],[.16,.16,.045]));
      probeSignal=bone('charged-iris',[0,0,-.18],probeHead);const s=assembly(probeSignal);
      s.add(sensor,optics,matrix([0,.55,-.665],[0,0,0],[.071,.071,.017]),false);
      s.add(ring,optics,matrix([0,.55,-.66],[0,0,0],[.79,.79,.79]),false);
    }else if(crawler){
      const rigMaterials={armor,heavyFrame:crawlerHeavy,dark:referenceDark,servo:referenceServo,accent:glow,optics};
      addRPT17RefBody(T,a,rigMaterials,crawlerCompact,false);
      for(const [i,p] of RPT17_REF_TOOL_PIVOTS.entries())crawlerTools.push(boneAt('rpt17-manipulator-'+i,p,pelvis));
      addRPT17RefTools(T,assembly(crawlerTools[0]),assembly(crawlerTools[1]),rigMaterials,crawlerCompact);
      for(const side of [-1,1])for(const [row,z] of [.28,-.02,-.32].entries()){
        const hip=[side*.27,.69,z],knee=[side*(row===1?.53:.59),.43,z+(row-1)*.17],ankle=[side*.73,.075,z+(row-1)*.31];
        const upper=bone(`leg-${side}-${row}-hip`,[hip[0],hip[1]-.73,hip[2]],pelvis);
        const lower=bone(`leg-${side}-${row}-knee`,knee.map((v,i)=>v-hip[i]),upper);
        const toe=bone(`leg-${side}-${row}-foot`,ankle.map((v,i)=>v-knee[i]),lower);
        addRPT17RefLeg(T,assembly(upper),assembly(lower),assembly(toe),rigMaterials,{side,hip,knee,ankle},crawlerCompact,{m12:chassisFinish==='m12'});
        legRig.push({upper,lower,foot:toe,side,row,hip,knee,ankle});
      }
      if(ranged){
        // The lens is already part of the shell. Only a tiny in-lens flash
        // is skinned to this same thorax joint; no separate weapon mesh.
        const {x,y,z}=RPT17_EYE;
        gunSignal=groundGun=boneAt('rpt17-central-eye',[x,y,z],pelvis);
        assembly(gunSignal).add(sensor,glow,matrix([x,y,z],[0,0,0],[.016,.016,.002]),false);
      }
    }else{
      humanoid=buildHumanoidRobot({form,elite,ranged,detail,armor,dark,servo,hazard:form==='listener'?listenerStencil:form==='brute'?bruteEnergy:hazard,optics,glow,reactor:form==='brute'?bruteEnergy:optics,boneAt,assembly,thorax,pelvis,chassisFinish});
      legRig.push(...humanoid.legRig);armRig.push(...humanoid.armRig);groundGun=humanoid.groundGun;gunSignal=humanoid.gunSignal;
    }
    const result={parts:bakeRig(assemblies),bones,legRig,armRig,pelvis,thorax,rotors,probeHead,probeSignal,groundGun,gunSignal,optics,humanoid,crawlerTools};
    cache.set(key,result);return result;
  }

  function warmTemplate(elite=false,ranged=false,form='stalker'){
    if(!['stalker','scuttler','brute','probe','listener','synth','spectre'].includes(form))return false;
    if(form==='stalker')ranged=true;
    if(form==='spectre')ranged=false;
    const key=`${form}:${elite?1:0}:${ranged?1:0}`;
    if(cache.has(key))return false;
    template(elite,ranged,form);if(form!=='probe'&&form!=='scuttler')reco1MotionAssets();return true;
  }
  function create(elite=false,ranged=false,form='stalker'){
    if(form==='sp09')return createSP09({detail,profile:ENEMY_PROFILES.sp09,fallback:()=>create(false,true,'stalker')});
    if(form==='sentinel'){
      // SE-03 · Sentinel (modèle Blender d'après la planche), en complément du SE-04 dans la campagne.
      const host={add(){},remove(o){o.removeFromParent();}};
      const actor=createSentinel(T,host,{environment:mats.monster?.envMap});const root=actor.root;
      root.name='SE-03 / Sentinel';root.userData.form='sentinel';root.userData.sentinel=actor;
      root.userData.animate=(clock,phase,moving,e={},simTime=clock)=>{const t=Number.isFinite(simTime)?simTime:clock;
        actor.update(.016,{moving:!!moving||Math.hypot(e.vx||0,e.vz||0)>.1,awareness:e.awareness,shotAt:e.lastShotAt??-9,hitAt:e.hitAt,dead:e.hp<=0,time:t});};
      root.userData.preview=(t)=>actor.preview(t,.016);
      root.userData.dispose=()=>actor.dispose();
      return root;
    }
    if(form==='se04')return createSE04({environment:mats.monster?.envMap,detail,fallback:()=>create(false,true,'brute')});
    if(form==='spectre')ranged=false;
    if(form==='seer')return createReco1({elite,environment:mats.monster?.envMap,detail:detail==='high'&&!smallEnemyProfile()?'high':'low'});
    if(form==='bulwark')return createRempart({elite,environment:mats.monster?.envMap,detail,chassisFinish});
    if(!['stalker','scuttler','brute','seer','probe','listener','bulwark','synth','spectre'].includes(form))form='stalker';
    if(form==='stalker')ranged=true;
    const kit=template(elite,ranged,form),root=new T.Group(),crawler=form==='scuttler',probe=form==='probe';
    root.name=({synth:'SY-05 / Synthétique',stalker:'P-07 / Poursuivant',scuttler:'RPT-17 / Rampant',brute:'BR-11 / Brute',seer:'REC-01 / Reconnaissance',probe:'S-19 / Sonde',listener:'TR-15 / Traqueur',bulwark:'R-11 / Rempart'})[form];
    if(form==='spectre')root.name=OT01_DISPLAY;
    root.userData.form=form;root.userData.designRevision='3.63.2';if(probe)root.userData.probeRevision='S-19 / original rig + Blender V3 visual';root.userData.profile=ENEMY_PROFILES[form];root.userData.surfaceStyle=form==='listener'?'worn titanium / open thoracic cage / directional acoustic reflectors / hydraulic limbs':form==='brute'?'worn graphite / large sharply bevelled siege plates / segmented piston mechanics / recessed scarlet reactor': 'weathered alloy / faceted humanoid armour / RLH joint proportions / articulated rifle stance';
    if(crawler){root.userData.carapaceRevision=RPT17_REF_REVISION;root.userData.dorsalRevision=RPT17_REF_REVISION;root.userData.legsRevision=RPT17_REF_REVISION;root.userData.surfaceStyle='industrial maintenance alloy / laminated beetle shell / six independent hydraulic limbs';}
    if(form==='brute'){root.userData.bruteRevision=BRUTE_V3.revision;if(chassisFinish==='m12')root.userData.chassisFinish='AEGIS / emboîtements du Briseur';}
    if(form==='stalker'||form==='synth')root.userData.posterRevision=POSTER_CHASSIS_REVISION;if(chassisFinish==='m12'&&['stalker','synth'].includes(form))root.userData.chassisFinish='AEGIS / axes et blindage articulés';
    if(form==='synth'){root.userData.designRevision='sy05-tactical-2';root.userData.posterRevision='sy05-tactical-2';}
    if(form==='stalker'){root.userData.designRevision='p07-infantry-1';root.userData.posterRevision='p07-infantry-1';}
    if(form==='listener')root.userData.designRevision=kit.humanoid.revision;
    if(form==='spectre'){root.userData.designRevision=kit.humanoid.revision;root.userData.surfaceStyle='graphite mantles / V fins / articulated hocks / retractable blades';}
    const joints=kit.bones.map(spec=>{const b=new T.Bone();b.name=spec.name;b.position.set(...spec.position);return b;});
    kit.bones.forEach((spec,i)=>(spec.parent<0?root:joints[spec.parent]).add(joints[i]));root.updateMatrixWorld(true);
    const skeleton=new T.Skeleton(joints);
    const eyeMaterial=kit.optics.clone();if(form==='stalker'||form==='synth')eyeMaterial.color.setHex(0xff4555);else if(crawler)eyeMaterial.color.setHex(0xad2646);root.userData.optics=eyeMaterial;root.userData.alertState='idle';
    root.addEventListener('removed',()=>{skeleton.dispose();eyeMaterial.dispose();});
    for(const part of kit.parts){
      const mesh=new T.SkinnedMesh(part.geometry,part.material===kit.optics?eyeMaterial:part.material);root.add(mesh);mesh.bind(skeleton,new T.Matrix4());
      mesh.castShadow=part.shadow&&!part.material.isMeshBasicMaterial;mesh.receiveShadow=part.shadow;
      // Gait stays inside a small, fixed culling margin; no CPU vertex bounds work per frame.
      mesh.boundingSphere=part.geometry.boundingSphere.clone();mesh.boundingSphere.radius+=.22;
    }
    const metric=enemyScale(form,elite);root.scale.set(metric,metric,metric*(crawler?RPT17_DEPTH_SCALE:1));
    const legs=kit.legRig.map(spec=>({...spec,fold:spec.fold&&{thigh:joints[spec.fold.thigh],shin:joints[spec.fold.shin]},upper:joints[spec.upper],lower:joints[spec.lower],foot:joints[spec.foot]}));
    const arms=kit.armRig.map(spec=>({...spec,upper:joints[spec.upper],lower:joints[spec.lower],wrist:joints[spec.wrist]}));
    const riflePose=ranged?(form==='listener'?createRifleArmPose(T,arms.filter(a=>a.side===-1),LISTENER_TOOL):carriesFieldRifle(form)?createRifleArmPose(T,arms,form==='stalker'?P07_RIFLE:form==='synth'?SY05_RIFLE:FIELD_RIFLE):null):null;
    if(riflePose&&form!=='listener')root.userData.fieldRifle={bone:joints[kit.groundGun],arms,targets:()=>riflePose.targets(joints[kit.groundGun])};
    if(riflePose&&form==='listener')root.userData.armTool={bone:joints[kit.groundGun],arms:arms.filter(a=>a.side===-1),targets:()=>riflePose.targets(joints[kit.groundGun])};
    root.userData.skeleton=skeleton;root.userData.legs=legs;root.userData.sensorAnchor=kit.humanoid?.sensorAnchor;
    if(kit.humanoid)root.userData.humanoidReference={source:HUMAN_REFERENCE.source,sourceBoneCount:HUMAN_REFERENCE.sourceBoneCount,sourceSha256:HUMAN_REFERENCE.sourceSha256};
    if(kit.humanoid)root.userData.supportHeight=Math.min(...kit.humanoid.legRig.map(l=>l.ankle[1]));
    if(!crawler&&!probe)for(const leg of legs)root.userData['leg'+leg.side]=leg.upper;
    const pelvis=joints[kit.pelvis],thorax=joints[kit.thorax],head=joints.find(joint=>joint.name==='sensor-head');
    if(root.userData.chassisFinish&&form!=='brute'){
      root.userData.damageJoints=[
        {bone:thorax,offset:[0,-.045,-.115]},
        {bone:head,offset:form==='synth'?[0,.145,-.150]:[0,.162,-.171]},
        {bone:legs[0]?.lower,offset:[0,0,-.060]},
        {bone:arms[1]?.lower,offset:[.03,0,-.028]},
        {bone:arms[1]?.wrist,offset:[0,-.042,-.018]}
      ];
    }
    // The Briseur's long, rigid toes lie outside the source mocap shoe.
    // Sample its actual toe/heel profile before placing the animated torso.
    const bruteSoles=form==='brute'&&chassisFinish==='m12'?legs.flatMap(leg=>[
      [-.17,.001,-.355],[.17,.001,-.355],[-.17,.001,.182],[.17,.001,.182],
      [-.20,.028,-.585],[.20,.028,-.585],[-.115,.034,.305],[.115,.034,.305]
    ].map(([x,y,z])=>({bone:leg.foot,offset:[x,y-leg.ankle[1],z-leg.ankle[2]]}))):null;
    const soleProbe=new T.Vector3();
    function settleBruteBoots(grounded){
      if(!bruteSoles||grounded===false)return;
      root.updateMatrixWorld(true);
      let support=Infinity;
      for(const {bone,offset} of bruteSoles)support=Math.min(support,soleProbe.set(...offset).applyMatrix4(bone.matrixWorld).y);
      pelvis.position.y+=T.MathUtils.clamp((root.matrixWorld.elements[13]-support)/root.scale.y,-.072,.22);
      root.updateMatrixWorld(true);
    }
    const direction=new T.Vector3(),bend=new T.Vector3(),knee=new T.Vector3(),target=new T.Vector3(),hip=new T.Vector3();
    const q=new T.Quaternion(),inverse=new T.Quaternion();
    // Cached bind directions let six independent two-link chains solve each foot
    // target. Alternating tripods keep three points of contact throughout a step.
    if(crawler||kit.humanoid)for(const leg of legs){
      leg.upperBind=new T.Vector3(...leg.knee).sub(new T.Vector3(...leg.hip));leg.upperLength=leg.upperBind.length();leg.upperBind.normalize();
      leg.lowerBind=new T.Vector3(...leg.ankle).sub(new T.Vector3(...leg.knee));leg.lowerLength=leg.lowerBind.length();leg.lowerBind.normalize();
    }
    // REC-01's native motion capture drives every humanoid chassis (see enemy-mocap.js).
    let mocap=null;
    if(kit.humanoid){
      const gunIndex=kit.groundGun,gunBind=new T.Vector3();
      if(gunIndex!==null){let i=gunIndex;while(i>=0){gunBind.add(new T.Vector3(...kit.bones[i].position));i=kit.bones[i].parent;}}
      const receivers=joints.filter(j=>j.name.startsWith('receiver-')).map(bone=>({bone,side:bone.name==='receiver-1'?1:-1}));
      mocap=createMocapDriver({form,ranged,legs,arms,pelvis:joints[kit.pelvis],thorax:joints[kit.thorax],head:joints.find(j=>j.name==='sensor-head'),gun:gunIndex!==null?joints[gunIndex]:null,gunBind,hipHeight:kit.humanoid.hipHeight,receivers});
      root.userData.mocapRevision=MOCAP_REVISION;root.userData.mocapTraits=mocap.traits;root.userData.nativeSkeleton=mocap.pose.skeleton;
      root.addEventListener('removed',()=>mocap.dispose());
    }
    const impactMotion=createImpactMotion();let impactTime=null;
    const motionSample=new Float64Array(5),crawlerStep=new Float64Array(4);
    const crawlerTilt=new T.Quaternion(),crawlerState=crawler?(root.userData.rpt17={contacts:6,mode:'idle'}):null;
    let crawlerX=0,crawlerZ=-1,crawlerPitch=0,crawlerRoll=0;
    if(crawler&&kit.groundGun!==null){root.userData.rpt17Emitter=joints[kit.gunSignal];root.userData.rpt17Emitter.scale.setScalar(.001);}

    let grip=0,previousTime=null,previousX=0,previousZ=0,motionSpeed=0,cycle=0;
    let previousProbeTime=null,dronePitch=0,droneRoll=0;
    root.userData.animate=(time,phase=0,moving=true,flight={},simulationTime=time)=>{
      const alert=enemyAlertState(flight,simulationTime);
      const reaction=impactMotion.update(impactTime===null?0:Math.max(0,simulationTime-impactTime),simulationTime,flight.hitImpulse);impactTime=simulationTime;
      if(form==='spectre'){
        const guarding=alert==='engaged'&&(flight.otGuard||flight.combatPose==='melee-windup'||simulationTime-(flight.lastMeleeAt??-99)<OT01.followThrough);
        const deploy=alert==='engaged'&&!guarding?1:.012,step=previousTime===null?1:Math.max(0,time-previousTime)*9;
        grip+=T.MathUtils.clamp(Number(guarding)-grip,-step,step);
        for(const g of kit.humanoid.grips){
          joints[g.knuckles].rotation.z=-g.side*grip*1.26;
          joints[g.mid].rotation.z=-g.side*grip*.91;
          joints[g.tipJoint].rotation.z=-g.side*grip*.53;
          joints[g.thumb].rotation.z=g.side*grip*.72;
          joints[g.thumb].rotation.x=grip*.3;
        }
        for(const i of kit.humanoid.bladeRig){
          const blade=joints[i],extension=blade.scale.y+T.MathUtils.clamp(deploy-blade.scale.y,-step,step);
          blade.scale.setScalar(extension);
          blade.position.x=kit.bones[i].position[0]-Math.sign(kit.bones[i].position[0])*.042*(1-extension);
        }
      }
      if(root.userData.alertState!==alert){eyeMaterial.color.setHex(form==='synth'?(alert==='engaged'?0xff4a40:alert==='alert'?0xff7566:0xff4555):form==='stalker'?(alert==='engaged'?0xffd0c8:alert==='alert'?0xff7777:0xff4555):form==='listener'?(alert==='alert'?0xff8a38:0xff302a):crawler?(alert==='engaged'?0xff596e:alert==='alert'?0xf93852:0xad2646):ENEMY_OPTICS[alert]);root.userData.alertState=alert;}
      if(crawler&&kit.groundGun!==null){
        const recently=simulationTime-(flight.lastShotAt??-99),pulse=recently>=0&&recently<.12?1:0;
        joints[kit.gunSignal].scale.setScalar(.001+(flight.chargeProgress||0)*1.20+pulse*1.35);
      }else if(kit.groundGun!==null){
        const pulse=simulationTime-(flight.lastShotAt??-99)<.12?1:0;
        const lowered=form==='listener'&&alert!=='engaged';
        joints[kit.groundGun].rotation.x=lowered?LISTENER_TOOL.patrolPitch:T.MathUtils.clamp(riflePose&&alert==='idle'?-.30:flight.aimPitch||0,FIELD_RIFLE.minPitch,FIELD_RIFLE.maxPitch);
        joints[kit.groundGun].position.z=kit.bones[kit.groundGun].position[2]+pulse*.05;
        joints[kit.gunSignal].scale.setScalar(1+(flight.chargeProgress||0)*.45+pulse*.9);
      }
      if(probe){
        const state=probeFlightState(flight),damaged=(flight.limpUntil||0)>simulationTime;
        const lostSide=(flight.rotorDestroyed||[]).reduce((v,off,i)=>v+(off?(i<2?-1:1):0),0);
        const fallTime=Math.max(0,simulationTime-(flight.crashStartedAt??simulationTime));
        // RLH-style tilt: convert actual world velocity into the drone's yaw frame.
        // The independent root yaw continues pointing the optical gimbal at the target.
        const yaw=flight.yaw??root.rotation.y,c=Math.cos(yaw),sn=Math.sin(yaw);
        const localX=c*(flight.motionX||0)-sn*(flight.motionZ||0);
        const localZ=sn*(flight.motionX||0)+c*(flight.motionZ||0);
        const desiredPitch=T.MathUtils.clamp(localZ*.052,-.23,.23);
        const desiredRoll=T.MathUtils.clamp(-localX*.056+lostSide*.12,-.26,.26);
        const dt=previousProbeTime===null?0:T.MathUtils.clamp(time-previousProbeTime,0,.1);
        previousProbeTime=time;
        const blend=1-Math.exp(-dt*7);
        dronePitch+=(desiredPitch-dronePitch)*blend;
        droneRoll+=(desiredRoll-droneRoll)*blend;
        pelvis.rotation.set(state.crashing?Math.min(1.2,fallTime*1.2):
            dronePitch+Math.sin(time*2+phase)*(state.lost?.042:.012),
          0,state.crashing?Math.min(1.6,fallTime*2.4):
            droneRoll+Math.sin(time*1.7+phase)*(state.lost?.06:.012)+(damaged?.035:0));
        pelvis.rotation.x+=reaction.pitch;pelvis.rotation.z+=reaction.roll;
        pelvis.position.y=.55+Math.sin(time*(state.lost?5:2.1)+phase)*(state.lost?.038:.018);
        for(const [i,rotor] of kit.rotors.entries()){
          const broken=!!flight.rotorDestroyed?.[i];
          joints[rotor.index].rotation.y=time*(broken?0:damaged&&i===0?12:42)*rotor.side+phase;
          joints[rotor.index].scale.setScalar(broken?.015:1);
        }
        joints[kit.probeHead].rotation.x=T.MathUtils.clamp((flight.aimPitch||0)-dronePitch,-.55,.4);
        const charge=T.MathUtils.clamp(flight.chargeProgress||0,0,1),flash=simulationTime-(flight.lastShotAt??-99)<.13?1:0;
        joints[kit.probeSignal].scale.setScalar(1+charge*(.35+.15*Math.sin(time*27))+flash*.7);
        root.userData.s19V3?.animate(time,flight,simulationTime);
        return;
      }
      // Infer real travelled distance: a stunned enemy or a shooter holding its
      // position must settle into an idle stance instead of walking in place.
      const elapsed=previousTime===null?0:time-previousTime,dt=Math.min(.1,Math.max(0,elapsed));
      if(previousTime===null||elapsed<=0){cycle=phase;motionSpeed=0;}
      else{
        const distance=Math.hypot(root.position.x-previousX,root.position.z-previousZ);
        const measured=moving&&distance<1.5?Math.min(5,distance/elapsed):0;
        motionSpeed+= (measured-motionSpeed)*(1-Math.exp(-dt*18));
        if(!moving||motionSpeed<.015)motionSpeed=0;
      }
      previousTime=time;previousX=root.position.x;previousZ=root.position.z;
      const amount=Math.min(1,motionSpeed/.4),pace=Math.min(1,motionSpeed/2.7);
      const stride=crawler?.155+pace*.080:form==='brute'?.14+pace*.12:.14+pace*.16;
      const runBlend=Math.max(0,Math.min(1,(motionSpeed-2.7)/1.4));
      const humanCycle=HUMAN_REFERENCE.walkRifle.cycle*(1-runBlend)+HUMAN_REFERENCE.run.cycle*runBlend;
      cycle+=kit.humanoid?motionSpeed*dt*Math.PI*2/humanCycle:motionSpeed*dt*Math.PI*(crawler?RPT17_STANCE:.50)/stride;
      root.userData.motionSpeed=motionSpeed;root.userData.gaitPhase=cycle;
      if(crawler){
        const mode=flight.combatPose??'idle',charge=mode==='melee-windup'||mode==='rpt17-charge'?Math.min(1,flight.chargeProgress||0):0;
        const strike=Math.max(0,1-(simulationTime-(flight.lastMeleeAt??-99))/.22);
        const speedX=flight.motionX||0,speedZ=flight.motionZ||0,y=root.rotation.y,c=Math.cos(y),sn=Math.sin(y);
        const vx=c*speedX-sn*speedZ,vz=sn*speedX+c*speedZ,length=Math.hypot(vx,vz);
        const mix=1-Math.exp(-dt*13);
        if(length>.06){crawlerX+=(vx/length-crawlerX)*mix;crawlerZ+=(vz/length-crawlerZ)*mix;}
        const heading=Math.max(.001,Math.hypot(crawlerX,crawlerZ));
        const firing=ranged&&simulationTime-(flight.lastShotAt??-99)>=0&&simulationTime-(flight.lastShotAt??-99)<.12;
        const steady=ranged?Math.max(firing?1:0,(flight.chargeProgress||0)*.80):0;
        const bob=-RPT17_REST_BOB+(1-steady)*(-amount*.027+Math.sin(cycle*2)*.012*amount-charge*.035+strike*.016);
        crawlerPitch+=(T.MathUtils.clamp(vz*.043,-.092,.092)+charge*.105-strike*.102+reaction.pitch*.45-crawlerPitch)*mix;
        crawlerRoll+=(T.MathUtils.clamp(-vx*.044,-.086,.086)+reaction.roll*.52+Math.sin(cycle)*.017*amount-crawlerRoll)*mix;
        pelvis.position.y=.73+bob;pelvis.rotation.set(crawlerPitch*(1-steady),0,crawlerRoll*(1-steady));
        crawlerTilt.copy(pelvis.quaternion).invert();
        let support=0;
        for(const leg of legs){
          rpt17FootStep(cycle,amount,leg.side,leg.row,crawlerStep);support+=crawlerStep[2];
          const footStroke=crawlerStep[0]*stride*amount,footLift=crawlerStep[1],outward=crawlerStep[3]*(leg.row===1?.039:.066);
          hip.set(leg.hip[0],leg.hip[1]-.73,leg.hip[2]);
          // The old pose stacked the three feet at one Z on each side.
          // Fan all six targets while preserving the original pivot chain and floors.
          const spread=(1-leg.row)*(.535-.150*amount);
          target.set(leg.side*(.684+charge*.014+outward)+crawlerX/heading*footStroke,
            leg.ankle[1]-(chassisFinish==='m12'?.0005:.0175)+footLift-pelvis.position.y,leg.ankle[2]+spread+crawlerZ/heading*footStroke).applyQuaternion(crawlerTilt);
          direction.copy(target).sub(hip);
          const distance=Math.max(Math.abs(leg.upperLength-leg.lowerLength)+.001,Math.min(direction.length(),leg.upperLength+leg.lowerLength-.0001));
          direction.normalize();target.copy(hip).addScaledVector(direction,distance);
          const along=(leg.upperLength**2-leg.lowerLength**2+distance**2)/(2*distance),height=Math.sqrt(Math.max(0,leg.upperLength**2-along**2));
          bend.set(leg.side,.29,.27*(1-leg.row)).addScaledVector(direction,-direction.dot(bend)).normalize();
          knee.copy(hip).addScaledVector(direction,along).addScaledVector(bend,height);
          direction.copy(knee).sub(hip).normalize();leg.upper.quaternion.setFromUnitVectors(leg.upperBind,direction);
          inverse.copy(leg.upper.quaternion).invert();direction.copy(target).sub(knee).normalize().applyQuaternion(inverse);
          leg.lower.quaternion.setFromUnitVectors(leg.lowerBind,direction);
          q.copy(pelvis.quaternion).multiply(leg.upper.quaternion).multiply(leg.lower.quaternion);
          leg.foot.quaternion.copy(q).invert();
        }
        for(const [i,id] of kit.crawlerTools.entries()){
         const tool=joints[id],a=Math.sin(cycle*.5+i*1.6)*amount;
         tool.rotation.x=.021*a-charge*.042+strike*.066;
         tool.rotation.y=(i===0?-1:1)*(.012*a+.034*strike);
        }
        crawlerState.contacts=flight.grounded===false?0:support;
        crawlerState.mode=mode;crawlerState.pitch=crawlerPitch*(1-steady);crawlerState.roll=crawlerRoll*(1-steady);
      }else{
        const pose=flight.combatPose||flight.tactics?.state,covered=['cover','return','relocate'].includes(pose),guard=pose==='guard',windup=pose==='windup'||pose==='melee-windup';
        const brace=(form==='listener'?.035:0)+(covered?.085:windup?.06:guard?.035:0)+.52*(flight.coverCrouch||0),aiming=alert==='engaged'&&!!flight.ranged;
        const recoil=Math.max(0,1-(simulationTime-(flight.lastShotAt??-99))/.16);
        if(mocap){
          const hit=Math.max(0,1-(simulationTime-(flight.hitAt??-99))/.25),pulse=simulationTime-(flight.lastShotAt??-99)<.12?1:0;
          const lowered=form==='listener'&&alert!=='engaged'?LISTENER_TOOL.patrolPitch:riflePose&&alert==='idle'?-.30:undefined;
          const stride=strideFrame(flight.motionX||0,flight.motionZ||0,flight.yaw||0);
          const r=mocap.update(dt,time,{frame:{x:root.position.x,z:root.position.z,yaw:root.rotation.y,scale:root.scale.x},grounded:flight.grounded!==false,impact:flight.hitImpulse?reaction:null,strideAngle:stride.angle,turnRate:flight.turnRate||0,speed:motionSpeed,alert,aiming,brace,recoil,hit,hitSide:(flight.hitSide||(Math.floor((flight.hitAt||0)*10)%2?1:-1)),covered,guard:guard||windup,grip,punchSide:flight.punchSide??1,meleeWindup:pose==='melee-windup'?flight.chargeProgress||0:0,meleeStrike:Math.max(0,1-(simulationTime-(flight.lastMeleeAt??-99))/(form==='spectre'?OT01.followThrough:.24)),
            pitch:T.MathUtils.clamp(flight.aimPitch||0,FIELD_RIFLE.minPitch,FIELD_RIFLE.maxPitch),lowered,pulse,phase:cycle,listener:form==='listener'?flight:null,simulationTime,cover:flight.coverCrouch||0});
          root.userData.nativeMotion=r.clip;root.userData.footContacts=r.plantedFeet;if(r.gait)root.userData.tacticalGait=r.gait;settleBruteBoots(flight.grounded);if(pose!=='melee-windup'&&simulationTime-(flight.lastMeleeAt??-99)>.24)riflePose?.update(joints[kit.groundGun],r.carry,r.gait);return;
        }
        const gait=Math.sin(cycle)*amount;sampleHumanStep(cycle,runBlend,motionSample);
        pelvis.position.y=kit.humanoid.hipHeight-brace+motionSample[4]*amount+humanIdleBob(time)*.12*(1-amount);
        for(const leg of legs){const k=leg.side===-1?0:2,lift=Math.max(0,motionSample[k])*amount,z=leg.ankle[2]+motionSample[k+1]*amount-leg.hip[2],x=leg.ankle[0]-leg.hip[0],reach=leg.upperLength+leg.lowerLength-.001;
          const support=leg.ankle[1]+lift+Math.sqrt(Math.max(.001,reach*reach-x*x-z*z))-(leg.hip[1]-kit.humanoid.hipHeight);pelvis.position.y=Math.min(pelvis.position.y,support);
        }
        root.userData.nativeMotion=amount>.03?(runBlend>.5?'run':'walkRifle'):'rifle';
        thorax.rotation.set((form==='spectre'?-.10:form==='stalker'?-.05:form==='listener'?-.023:.012)+pace*.032+(covered?.045:0)-recoil*.018,-gait*.024,(pose==='peek'?.035:0)+gait*.012);
        if(head){head.rotation.y=gait*.018+(alert==='idle'?Math.sin(time*.65+phase)*.06*(1-amount):0);head.rotation.x=-thorax.rotation.x*.6+(alert==='engaged'?T.MathUtils.clamp(flight.aimPitch||0,-.18,.18):0);}
        for(const leg of legs){
          const offset=leg.side===-1?0:2,lift=Math.max(0,motionSample[offset])*amount,z=motionSample[offset+1]*amount;
          hip.set(leg.hip[0],leg.hip[1]+pelvis.position.y-kit.humanoid.hipHeight,leg.hip[2]);
          target.set(leg.ankle[0],leg.ankle[1]+lift,leg.ankle[2]+z);
          direction.copy(target).sub(hip);const distance=Math.min(direction.length(),leg.upperLength+leg.lowerLength-.0001);direction.normalize();
          const along=(leg.upperLength**2-leg.lowerLength**2+distance**2)/(2*distance),height=Math.sqrt(Math.max(0,leg.upperLength**2-along**2));
          bend.set(0,0,form==='spectre'||form==='stalker'?1:-1).addScaledVector(direction,-direction.dot(bend)).normalize();knee.copy(hip).addScaledVector(direction,along).addScaledVector(bend,height);
          direction.copy(knee).sub(hip).normalize();leg.upper.quaternion.setFromUnitVectors(leg.upperBind,direction);
          inverse.copy(leg.upper.quaternion).invert();direction.copy(target).sub(knee).normalize().applyQuaternion(inverse);leg.lower.quaternion.setFromUnitVectors(leg.lowerBind,direction);
          q.copy(leg.upper.quaternion).multiply(leg.lower.quaternion);leg.foot.quaternion.copy(q).invert();
        }
        for(const arm of arms){
          arm.upper.rotation.x=gait*arm.side*(aiming?.035:form==='brute'?.065:.115)+(guard?.23:covered?.12:aiming?.08:0);
          arm.upper.rotation.z=arm.side*(guard?-.1:.015);arm.lower.rotation.x=(guard?.85:aiming?.38:covered?.26:.06)+Math.max(0,gait*arm.side)*.035;
          arm.wrist.rotation.x=-arm.lower.rotation.x*.4;
        }
        settleBruteBoots(flight.grounded);riflePose?.update(joints[kit.groundGun]);
      }
    };
    if(form==='brute'&&typeof window!=='undefined')installBR11(root,{pelvis,thorax,head,legs},detail);
    if(probe)installProbeS19V3(root,pelvis,{showOpenDucts:chassisFinish==='m12'});
    return root;
  }
  return {warmTemplate,create(...args){const actor=create(...args),animate=actor.userData.animate;if(animate)actor.userData.animate=(...pose)=>{const entity=pose[3],time=pose[4]??pose[0];updateRobotOptic(actor,time,(entity?.hp??1)<=0||entity?.iemUntil>time);if(entity?.id!=null)trackAnimatedArmor(entity,actor);if(entity?.iemUntil>time)return;return animate.apply(actor.userData,pose);};return actor;}};
}
