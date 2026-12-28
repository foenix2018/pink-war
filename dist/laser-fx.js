import {createThermalMarks} from './armor-contact.js';
import {isMetaQuest} from './quest-render-budget.js';
import {createEnemyLaserBurst} from './enemy-laser-burst.js';
import {createVisualContactAnchor,updateVisualContactAnchor} from './visual-contact-anchor.js';
import {isEnemyLaserHit} from './projectile-contact.js';
import {createEclipseSparks} from './eclipse-sparks.js';
import {enemySignature,ENEMY_SIGNATURES} from './enemy-signatures.js';
import {enemyDischargeKind} from './enemy-discharge.js';
import {createIEMEffects} from './iem-fx.js';
// Actual projectile trails, with a fixed budget of two instanced draws and three
// short-lived lights. No per-shot light allocation, shadows or full-screen bloom.
export const LASER_TRAILS=Object.freeze({
  eclipse:{radius:.019,length:1.46,light:190,color:0xff56c7},
  iem:{radius:.014,length:5.2,light:145,color:0x54dfff},
  m12:{radius:.008,length:1.75,light:120},r9:{radius:.014,length:2.9,light:105},
  duor9:{radius:.014,length:2.9,light:105},bloom:{radius:.011,length:2.2,light:85},
  vortex:{radius:.016,length:4.7,light:125},groza40:{radius:.011,length:3.4,light:110},
  lance:{radius:.014,length:7.6,light:180},thorn:{radius:.017,length:9.2,light:210},
  nova:{radius:.033,length:2.6,light:240},aurora:{radius:.017,length:3.3,light:145},
  enemy:{radius:.014,length:1.95,light:85,color:0xff5233},
  'enemy-rail':{radius:.021,length:8.2,light:165,color:0xffc963},
  probe:{radius:.011,length:1.35,light:63,color:0xff7654},
  'enemy-pulse':{radius:.015,length:2.9,light:83,color:0xff6244},
  'rec02-support':{radius:.013,length:2.65,light:83,color:0x50e1ff},
  'arena-sentry':{radius:.017,length:4.7,light:112,color:0xff5142},
  'rec04-ion':{radius:.016,length:3.35,light:100,color:0xcd7aff},
  'bastion-pulse':{radius:.032,length:4.8,light:141,color:0xffae51},
  'enemy-heavy':{radius:.030,length:3.35,light:135,color:0xff9438}
});
const launcherTrail={radius:.012,length:.7,light:80,color:0xffb16d};
const TRACE_LIFE=.092, BASTION_BEAM_LIFE=.115, CAPACITY=96;
const eyeTravelProfile={...ENEMY_SIGNATURES.scuttler.trail,color:0xff3859};
const eyeFlashProfile={...eyeTravelProfile,length:Infinity};
const bastionBeamProfile={...ENEMY_SIGNATURES.bastion.trail,length:Infinity};
const machineTrails=Object.freeze({
  rotor:LASER_TRAILS.probe,scout:LASER_TRAILS['rec04-ion'],support:LASER_TRAILS['rec02-support'],
  sentry:LASER_TRAILS['arena-sentry'],bastion:LASER_TRAILS['bastion-pulse'],
  heavy:LASER_TRAILS['enemy-heavy'],rail:LASER_TRAILS['enemy-rail'],pulse:LASER_TRAILS['enemy-pulse'],
});
function profileFor(weapon,hostile,launcher,discharge,form){
  const kind=discharge??enemyDischargeKind(form,weapon);
  if(launcher)return launcherTrail;
  if(kind==='support')return ENEMY_SIGNATURES.rec02.trail;
  if(hostile&&form==='scuttler')return eyeTravelProfile;
  if(hostile)return enemySignature(form,weapon,kind)?.trail??machineTrails[kind]??LASER_TRAILS.enemy;
  return LASER_TRAILS[weapon]||LASER_TRAILS.r9;
}
const isPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
// Approximate diameter (m) of the illuminated point of contact.
export const IMPACT_GLOW=Object.freeze({
  eclipse:.54,iem:.5,m12:.18,r9:.18,bloom:.21,lance:.44,thorn:.68,nova:1.30,aurora:.40
});
export function createLaserFX(T,scene,palette={}) {
  const group=new T.Group();group.name='Laser cores, halos and pulse lights';scene.add(group);
  // Some campaign and XR callers pass only a colour palette.
  const compact=palette.low || globalThis.navigator?.maxTouchPoints>1 || isMetaQuest(globalThis.navigator);
  const bursts=createEnemyLaserBurst(T,group,compact);
  const heat=createThermalMarks(T,scene,compact);
  const electrical=createIEMEffects(T,scene),plainWhite=new T.Color(0xfffafc);
  const phaseOutline=new T.Shape();phaseOutline.moveTo(-.040,-.04);phaseOutline.lineTo(.034,-.04);phaseOutline.lineTo(.041,.02);phaseOutline.lineTo(.021,.141);phaseOutline.lineTo(-.007,.232);phaseOutline.lineTo(-.021,.067);phaseOutline.closePath();
  const phaseShape=new T.ExtrudeGeometry(phaseOutline,{depth:.009,bevelEnabled:false});
  const phaseMaterial=new T.MeshBasicMaterial({color:0xff65cd,toneMapped:false});
  const phaseBlades=new T.InstancedMesh(phaseShape,phaseMaterial,8);
  phaseBlades.name='ÉCLIPSE-01 / couteau projeté';phaseBlades.count=0;phaseBlades.frustumCulled=false;group.add(phaseBlades);
  const phaseSparks=createEclipseSparks(T,palette.rose??0xff65cd);group.add(phaseSparks.root);
  const restingDirection=new T.Vector3();
  const accent=new T.Color(palette.rose??0xff80b2),history=new Map(),residuals=[];
  const geometry=new T.CylinderGeometry(1,.23,1,6,1,true),capacity=CAPACITY;
  // Longitudinal fade for the white core; a separate soft radial falloff
  // on three crossed planes makes the color halo visible from every view.
  // This is a local effect, not a bloom render pass.
  const trailAlpha=u=>Math.min(1,u/.76)**1.5*Math.min(1,(1-u)/.035);
  function trailMap(width){
    const texels=new Uint8Array(width*64*4);
    for(let y=0;y<64;y++)for(let x=0;x<width;x++){
      const i=(y*width+x)*4,s=width===1?0:Math.abs((x/(width-1))*2-1);
      texels.fill(255,i,i+3);texels[i+3]=Math.round(255*trailAlpha(y/63)*(1-s)**2.4);
    }
    const map=new T.DataTexture(texels,width,64,T.RGBAFormat);
    map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
    return map;
  }
  const trailTexture=trailMap(1),haloTexture=trailMap(32),haloGeometry=new T.BufferGeometry();
  const positions=[],uvs=[],indices=[];
  for(let strip=0;strip<3;strip++){
    const angle=Math.PI*strip/3,x=Math.cos(angle),z=Math.sin(angle),i=strip*4;
    positions.push(-.24*x,-.5,-.24*z,.24*x,-.5,.24*z,x,.5,z,-x,.5,-z);
    uvs.push(0,0,1,0,1,1,0,1);indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  haloGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  haloGeometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));haloGeometry.setIndex(indices);
  const coreMaterial=new T.MeshBasicMaterial({map:trailTexture,transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const haloMaterial=new T.MeshBasicMaterial({map:haloTexture,transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false});
  const core=new T.InstancedMesh(geometry,coreMaterial,capacity),halo=new T.InstancedMesh(haloGeometry,haloMaterial,capacity);
  core.name='Laser / cœur blanc';halo.name='Laser / halo de couleur';
  for(const mesh of [core,halo]){mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);}
  const lights=Array.from({length:palette.low?1:3},()=>{const light=new T.PointLight(accent,0,5,2);light.castShadow=false;light.userData.life=0;group.add(light);return light;});
  // Moving luminous footprint beneath each laser projectile, like a colored
  // shadow cast on the pavement. Fixed instanced budget; no actual shadow maps.
  const glowSize=64,texels=new Uint8Array(glowSize*glowSize*4);
  for(let y=0;y<glowSize;y++)for(let x=0;x<glowSize;x++){
    const dx=(x+.5-glowSize/2)/(glowSize/2),dy=(y+.5-glowSize/2)/(glowSize/2);
    const r=Math.hypot(dx,dy),falloff=Math.max(0,Math.exp(-r*r*5.2)-Math.exp(-5.2));
    const i=(y*glowSize+x)*4;texels[i]=255;texels[i+1]=255;texels[i+2]=255;
    texels[i+3]=Math.round(240*falloff);
  }
  const footprintTexture=new T.DataTexture(texels,glowSize,glowSize,T.RGBAFormat);footprintTexture.needsUpdate=true;
  const footprintMaterial=new T.MeshBasicMaterial({map:footprintTexture,color:0xffffff,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,fog:false});
  const footprintGeometry=new T.PlaneGeometry(1,1);footprintGeometry.rotateX(-Math.PI/2);
  const footprintCapacity=20,footprints=new T.InstancedMesh(footprintGeometry,footprintMaterial,footprintCapacity);
  footprints.name='Laser / taches de lumière projetées au sol';
  footprints.frustumCulled=false;footprints.count=0;footprints.visible=false;
  footprints.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(footprints);
  const footprintColor=new T.Color(),footprintRotation=new T.Quaternion(),footprintPos=new T.Vector3(),footprintScale=new T.Vector3(),footprintMatrix=new T.Matrix4();
  const groundAfterglow=[];
  // Contact glow lies on the STRUCK surface itself, not on the ground only:
  // a cylinder of plasma on concrete, metal, robot armor, or a moving target.
  // Two instanced batches: feathered colored corona + tiny white-hot center.
  const contactCapacity=28,contactGeometry=new T.PlaneGeometry(1,1);
  const contactOuterMaterial=new T.MeshBasicMaterial({map:footprintTexture,color:0xffffff,
    transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,
    blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false});
  const contactInnerMaterial=contactOuterMaterial.clone();
  const contactOuter=new T.InstancedMesh(contactGeometry,contactOuterMaterial,contactCapacity);
  const contactInner=new T.InstancedMesh(contactGeometry,contactInnerMaterial,contactCapacity);
  for(const [i,mesh] of [contactOuter,contactInner].entries()){
    mesh.name=i?'Laser / cœur blanc incandescent sur impact':'Laser / point d impact lumineux coloré sur surface';
    mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);
  }
  const contactMarks=[];
  const normalAxis=new T.Vector3(0,0,1),contactNormal=new T.Vector3(),
    contactPosition=new T.Vector3(),contactQuaternion=new T.Quaternion(),contactScale=new T.Vector3(),
    contactMatrix=new T.Matrix4(),contactTint=new T.Color(),contactWhite=new T.Color(0xfff9ef);

  const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),delta=new T.Vector3(),mid=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion(),matrix=new T.Matrix4();
  const tint=new T.Color(),coreTint=new T.Color(),haloTint=new T.Color();
  const projectileTint=(profile,color)=>color!=null?tint.setHex(color):profile.color!=null?tint.setHex(profile.color):accent;
  let cursor=0,clock=0,hostileTrailCount=0,disposed=false;
  function illuminate(p,energy,life=.09,color=accent) {
    if(!isPoint(p))return;
    const light=lights[cursor++%lights.length];light.color.copy(color);light.position.set(p.x,p.y,p.z);
    light.userData.life=life;light.userData.max=life;light.userData.energy=energy;light.intensity=energy;
  }
  function queueResidual(from,to,profile,event,max=TRACE_LIFE) {
    residuals.push({from,to,profile,color:event.color,hostile:event.hostile,life:max,max});
    if(residuals.length>capacity)residuals.shift();
  }
  function shot(event) {
    const machineShot=event.type==='enemy-shot'||event.type==='turret-shot';
    const hostile=event.hostile??machineShot;
    const origin=event.origin||(machineShot||hostile?event:null);
    if(disposed||!isPoint(origin))return;
    const profile=profileFor(event.weapon,hostile,event.launcher,event.discharge,event.form);
    if(event.bulletId!=null)history.set(event.bulletId,{origin:{x:origin.x,y:origin.y,z:origin.z},visualOrigin:isPoint(event.visualOrigin)?event.visualOrigin:null,at:clock,eyeUntil:hostile&&event.form==='scuttler'?clock+.115:0,reflected:false});
    if(hostile&&event.discharge==='bastion'&&isPoint(event.beamTo)){
      queueResidual(origin,event.beamTo,bastionBeamProfile,{...event,hostile},BASTION_BEAM_LIFE);
    }
    // Brief local reflection; never use full-screen bloom or a new light per shot.
    illuminate(isPoint(event.visualOrigin)?event.visualOrigin:origin,profile.light*(hostile?.17:.31)*(event.power||1),.065,projectileTint(profile,event.color));
  }
  function impact(event) {
    if(disposed||!isPoint(event)||event.weapon==='arc')return;
    event=heat.project(event);
    const previous=history.get(event.bulletId),profile=profileFor(event.weapon,event.hostile,event.launcher,event.discharge,event.form);
    const start=previous?.origin??event.trailStart;
    const muzzle=previous?.visualOrigin;
    // Very near impacts can be between the player and the rendered barrel. Do not draw backwards.
    const ahead=muzzle&&start&&(event.x-muzzle.x)*(muzzle.x-start.x)+(event.y-muzzle.y)*(muzzle.y-start.y)+(event.z-muzzle.z)*(muzzle.z-start.z)>=0;
    const from=event.reflected?event.trailStart:ahead?muzzle:start;
    if(!event.meleeVisual&&from&&event.type!=='blade-parry'){
      const to={x:event.x,y:event.y,z:event.z};
      queueResidual(from,to,event.hostile&&event.form==='scuttler'&&!event.reflected?eyeFlashProfile:profile,event);
    }
    history.delete(event.bulletId);
    const normal=event.normal||{x:0,y:1,z:0};
    if(event.splash>0||event.launcher){
      // Keep direct light on nearby surfaces. The shared blast owns the visible flash.
      illuminate({x:event.x+normal.x*.08,y:event.y+normal.y*.08,z:event.z+normal.z*.08},profile.light*.50,.12,0xffbb75);
      return;
    }
    const burst=isEnemyLaserHit(event), beam=projectileTint(profile,event.color);
    if(burst)bursts.emit(event,beam);
    // Limit reflected light on close-up armour. The plasma supplies its own emission.
    const reflection=burst ? (event.weapon==='m12' ? .005 : .028) : (event.hostile ? .30 : .50);
    illuminate({x:event.x+normal.x*.08,y:event.y+normal.y*.08,z:event.z+normal.z*.08},
      profile.light*reflection,.12,beam);
    {
      const raw=event.normal;
      contactNormal.set(raw?.x??-event.direction?.x??0,raw?.y??-event.direction?.y??1,raw?.z??-event.direction?.z??0);
      if(!Number.isFinite(contactNormal.lengthSq())||contactNormal.lengthSq()<1e-5)contactNormal.set(0,1,0);
      contactNormal.normalize();
      const diameter=(event.hostile?Math.min(.6,.11+profile.radius*9):(IMPACT_GLOW[event.weapon]||IMPACT_GLOW.r9))*
        Math.max(.68,Math.min(1.6,Number(event.power)||1));
      const surfaceTint=palette.surfaceFeedback&&!event.hostile&&!burst
       ?({metal:0xffbe72,concrete:0xc2bbb0,ground:0xc2bbb0,rock:0xb4a38d,robot:0xffd9a1})[event.surface]:undefined;
      const life=burst ? .10 : event.surface==='robot' ? .19 : .42;
      const contact={x:event.x+contactNormal.x*.017,y:event.y+contactNormal.y*.017,z:event.z+contactNormal.z*.017};
      contactMarks.push({...contact,nx:contactNormal.x,ny:contactNormal.y,nz:contactNormal.z,
        anchor:burst?createVisualContactAnchor(event,contact,contactNormal):null,
        color:surfaceTint??event.color??profile.color,diameter,life,max:life});
      if(contactMarks.length>contactCapacity)contactMarks.shift();
    }
    if(!event.meleeVisual&&!event.hostile&&!event.launcher&&event.y>=-.15&&event.y<2.6){
      groundAfterglow.push({x:event.x,z:event.z,color:event.color??profile.color,size:Math.min(2.4,.65+profile.radius*12),life:.19,max:.19});
      if(groundAfterglow.length>footprintCapacity)groundAfterglow.shift();
    }
  }
  function renderTrail(from,to,profile,index,fade=1,color) {
    a.set(from.x,from.y,from.z);b.set(to.x,to.y,to.z);delta.subVectors(b,a);
    let length=delta.length();if(length<.001)return index;
    delta.divideScalar(length);length=Math.min(length,profile.length);a.copy(b).addScaledVector(delta,-length);
    mid.addVectors(a,b).multiplyScalar(.5);q.setFromUnitVectors(up,delta);
    const flare=projectileTint(profile,color);
    const radius=profile.radius*(.55+.45*fade);
    scale.set(radius,length,radius);matrix.compose(mid,q,scale);core.setMatrixAt(index,matrix);
    coreTint.copy(plainWhite).lerp(flare,.11).multiplyScalar(fade);core.setColorAt(index,coreTint);
    scale.set(radius*6.2,length,radius*6.2);matrix.compose(mid,q,scale);halo.setMatrixAt(index,matrix);
    haloTint.copy(flare).multiplyScalar(fade);halo.setColorAt(index,haloTint);
    return index+1;
  }
  function update(bullets=[],dt=0,game=null) {
    if(disposed)return;electrical.update(game);dt=Math.max(0,Math.min(.1,dt));clock+=dt;bursts.update(dt,game);heat.update(dt);let count=0,enemyTrails=0,knives=0;
    for(const blade of bullets){if(!blade.phaseKnife||knives>=phaseBlades.instanceMatrix.count||!isPoint(blade))continue;
      delta.set(blade.vx,blade.vy,blade.vz).normalize();q.setFromUnitVectors(up,delta);
      mid.set(blade.x,blade.y,blade.z).addScaledVector(delta,-.14);scale.set(1,1,1);matrix.compose(mid,q,scale);phaseBlades.setMatrixAt(knives++,matrix);
      if(knives===1){phaseSparks.root.position.copy(mid);phaseSparks.root.quaternion.copy(q);phaseSparks.update(clock,1,phaseMaterial.color);}
    }
    const drop=game?.eclipseDrop;
    if(isPoint(drop)&&knives<phaseBlades.instanceMatrix.count){
      restingDirection.set(Math.sin(drop.yaw),.035,-Math.cos(drop.yaw)).normalize();q.setFromUnitVectors(up,restingDirection);
      mid.set(drop.x,drop.y,drop.z);scale.set(1,1,1);matrix.compose(mid,q,scale);phaseBlades.setMatrixAt(knives++,matrix);
      phaseSparks.root.position.copy(mid);phaseSparks.root.quaternion.copy(q);phaseSparks.update(clock,.70,phaseMaterial.color);
    }
    if(!knives)phaseSparks.update(clock,0);
    phaseBlades.count=knives;phaseBlades.visible=knives>0;if(knives)phaseBlades.instanceMatrix.needsUpdate=true;
    for(const bullet of bullets) {
      // The arm cannon draws its own energy ball. A deflected bolt has a
      // new origin; never draw a streak back toward its former shooter.
      if(bullet.weapon==='arc'||count>=capacity||!isPoint(bullet))continue;
      const previous=history.get(bullet.id);
      const origin=Number.isFinite(bullet.originX)&&Number.isFinite(bullet.originY)&&Number.isFinite(bullet.originZ)
        ?{x:bullet.originX,y:bullet.originY,z:bullet.originZ}
        :previous?.reflected===!!bullet.reflected&&previous?.origin?previous.origin:{x:bullet.x,y:bullet.y,z:bullet.z};
      const muzzle=bullet.reflected?null:previous?.visualOrigin;
      const ahead=muzzle&&(bullet.x-muzzle.x)*(muzzle.x-origin.x)+(bullet.y-muzzle.y)*(muzzle.y-origin.y)+(bullet.z-muzzle.z)*(muzzle.z-origin.z)>=0;
      const eyeLinked=bullet.hostile&&bullet.form==='scuttler'&&!bullet.reflected&&clock<(previous?.eyeUntil??0);
      const profile=eyeLinked?eyeFlashProfile:profileFor(bullet.weapon,bullet.hostile,bullet.grenade,bullet.discharge,bullet.form);
      const next=renderTrail(eyeLinked?(muzzle??origin):ahead?muzzle:origin,bullet,profile,count,1,bullet.color);
      if(bullet.hostile)enemyTrails+=next-count;
      count=next;
      history.set(bullet.id,{origin,visualOrigin:muzzle,at:clock,eyeUntil:previous?.eyeUntil??0,reflected:!!bullet.reflected});
    }
    for(let i=residuals.length-1;i>=0;i--){
      const p=residuals[i];p.life-=dt;if(p.life<=0){residuals.splice(i,1);continue;}
      if(count<capacity){
        const next=renderTrail(p.from,p.to,p.profile,count,p.life/p.max,p.color);
        if(p.hostile)enemyTrails+=next-count;
        count=next;
      }
    }
    for(const [id,p] of history)if(clock-p.at>3)history.delete(id);
    hostileTrailCount=enemyTrails;
    for(const mesh of [core,halo]){mesh.count=count;mesh.visible=count>0;if(count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}}
    // Render live moving glows directly below laser projectiles. Height controls
    // spread and intensity: near-ground shots cast tight, saturated pools.
    let projected=0;
    const paint=(x,z,diameter,strength,color=accent)=>{
      if(projected>=footprintCapacity)return;
      footprintPos.set(x,.035,z);footprintScale.set(diameter,diameter,1);
      footprintMatrix.compose(footprintPos,footprintRotation,footprintScale);
      footprints.setMatrixAt(projected,footprintMatrix);
      footprintColor.copy(color).multiplyScalar(strength);
      footprints.setColorAt(projected,footprintColor);projected++;
    };
    for(const bullet of bullets){
      if(bullet.hostile||bullet.weapon==='arc'||bullet.grenade||!Number.isFinite(bullet.y)||bullet.y<0||projected>=footprintCapacity)continue;
      const height=Math.max(0,bullet.y);
      const diameter=Math.min(2.75,.8+height*.36+(bullet.weapon==='nova'?.5:0));
      paint(bullet.x,bullet.z,diameter,Math.max(.22,1.4-height*.16),projectileTint(profileFor(bullet.weapon,bullet.hostile,bullet.grenade,bullet.discharge,bullet.form),bullet.color));
    }
    for(let i=groundAfterglow.length-1;i>=0;i--){
      const g=groundAfterglow[i];g.life-=dt;
      if(g.life<=0){groundAfterglow.splice(i,1);continue;}
      paint(g.x,g.z,g.size*(1+(1-g.life/g.max)*.35),g.life/g.max,g.color==null?accent:tint.setHex(g.color));
    }
    footprints.count=projected;footprints.visible=projected>0;
    footprints.instanceMatrix.needsUpdate=true;
    if(footprints.instanceColor)footprints.instanceColor.needsUpdate=true;
    let countContacts=0;
    for(let i=contactMarks.length-1;i>=0;i--){
      const mark=contactMarks[i];mark.life-=dt;
      if(mark.life<=0){contactMarks.splice(i,1);continue;}
      const fade=mark.life/mark.max;
      const anchor=updateVisualContactAnchor(mark.anchor,game,dt);
      if(anchor){contactPosition.copy(anchor.point);contactNormal.copy(anchor.normal);}
      else{contactPosition.set(mark.x,mark.y,mark.z);contactNormal.set(mark.nx,mark.ny,mark.nz);}
      contactQuaternion.setFromUnitVectors(normalAxis,contactNormal);
      const impactColor=mark.color==null?accent:tint.setHex(mark.color);
      for(const [mesh,radius,layerColor,brightness] of [
        [contactOuter,mark.diameter*(1+.35*(1-fade)),impactColor,.9*fade],
        [contactInner,mark.diameter*.28,contactWhite,1.5*fade]]){
        contactScale.set(radius,radius,1);
        contactMatrix.compose(contactPosition,contactQuaternion,contactScale);
        mesh.setMatrixAt(countContacts,contactMatrix);
        contactTint.copy(layerColor).multiplyScalar(brightness);
        mesh.setColorAt(countContacts,contactTint);
      }
      countContacts++;
    }
    for(const mesh of [contactOuter,contactInner]){
      mesh.count=countContacts;mesh.visible=countContacts>0;
      if(countContacts){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
    }
    for(const light of lights){light.userData.life=Math.max(0,light.userData.life-dt);light.intensity=light.userData.life?light.userData.energy*(light.userData.life/light.userData.max)**2:0;}
  }
  function reset(){heat.reset();bursts.reset();phaseBlades.count=0;phaseBlades.visible=false;phaseSparks.update(clock,0);hostileTrailCount=0;electrical.reset();history.clear();residuals.length=0;groundAfterglow.length=0;contactMarks.length=0;for(const m of [contactOuter,contactInner]){m.count=0;m.visible=false;}footprints.count=0;footprints.visible=false;for(const m of [core,halo]){m.count=0;m.visible=false;}for(const light of lights){light.intensity=0;light.userData.life=0;}}
  return {shot,impact,update,reset,setVisible(value){group.visible=value;heat.setVisible(value);},setAccent(color){accent.setHex(color);for(const l of lights)l.color.copy(accent);},
    stats:()=>({thermalMarks:heat.count,enemyBursts:bursts.active,attachedImpacts:bursts.attached,iem:electrical.stats(),trails:core.count,hostileTrails:hostileTrailCount,capacity,groundGlows:footprints.count,impactGlows:contactOuter.count,lightCount:lights.length,activeLights:lights.filter(l=>l.intensity>0).length,cachedProjectiles:history.size}),
    dispose(){if(disposed)return;disposed=true;reset();heat.dispose();bursts.dispose();electrical.dispose();phaseSparks.dispose();phaseBlades.dispose();phaseShape.dispose();phaseMaterial.dispose();group.removeFromParent();core.dispose();halo.dispose();footprints.dispose();contactOuter.dispose();contactInner.dispose();contactGeometry.dispose();contactOuterMaterial.dispose();contactInnerMaterial.dispose();footprintGeometry.dispose();footprintMaterial.dispose();footprintTexture.dispose();trailTexture.dispose();haloTexture.dispose();haloGeometry.dispose();geometry.dispose();coreMaterial.dispose();haloMaterial.dispose();}
  };
}
