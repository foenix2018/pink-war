import {createVesperRoofShadows,VESPER_SUN} from './m20-vesper-shadows.js?v=1';
import {createVesperCity} from './m20-vesper-city.js?v=1-sans-tours-ombres-apres-ordre';
import {buildMorningFixtures} from './m20-morning-roof-fixtures.js';
import {mountMorningPavers} from './m20-morning-roof.js';
import {loadCrowdPack} from './campaign-crowd.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {Assembly,matrix} from './geo.js';
import {makeDisarm,disarmAt,disarmWalk,DISARM_CUT} from './m20-disarm.js?v=pas-casques-1';
import {ease} from './m20-post-credits-rules.js';
import {DAWN_PHOTO} from './m20-dawn-cradle.js';
import {installPinkWarsSoldier} from './level2-player.js';
export const MORNING_DURATION=45.4;
export const ROOF_WALK_EXTENSION=1.25;
export const HELMET_REMOVAL_EXTENSION=2.50;
export const ROOF_TOTAL_EXTENSION=ROOF_WALK_EXTENSION+HELMET_REMOVAL_EXTENSION;
// Real-time ramps at the ends only. Never ease the whole shot as if it were a slow-motion clip.
export function morningStoryTime(real){
 const a=1.61,b=a+ROOF_WALK_EXTENSION;
 if(real<b){
  const ramp=.48,slow=(a-ramp*.5)/(b-ramp*.5),x=Math.max(0,real);
  if(x<b-ramp)return x*slow;
  const u=(x-(b-ramp))/ramp;
  return x*slow+(1-slow)*ramp*u*u*u*(1-.5*u);
 }
 const shifted=real-ROOF_WALK_EXTENSION,begin=3.38,end=6.375,span=end-begin;
 if(shifted<begin)return shifted;
 const D=span+HELMET_REMOVAL_EXTENSION;
 if(shifted>=begin+D)return shifted-HELMET_REMOVAL_EXTENSION;
 const x=shifted-begin,ramp=.48,k=(span-ramp)/(D-ramp),a2=Math.min(x,D-x),u=Math.min(1,a2/ramp);
 const edge=k*a2+(1-k)*ramp*(u-u*u*u+.5*u*u*u*u);
 return begin+(x<=D*.5?edge:span-edge);
}
const morningStoryRate=t=>(morningStoryTime(t+.0001)-morningStoryTime(Math.max(0,t-.0001)))/(t<.0001?t+.0001:.0002);
export const MORNING_CREDITS_END=54.8;
export const MORNING_LINES=Object.freeze([
 {at:7.18,to:9.55,who:'LYLU',text:'Tu crois qu’elles ont eu peur ?'},
 {at:10.45,to:12.4,who:'GHJU',text:'Oui.'},
 {at:13.05,to:16.5,who:'LYLU',text:'Alors pourquoi elles l’ont fait ?'},
 {at:17.1,to:22.45,who:'GHJU',text:'Parce qu’elles nous aimaient davantage qu’elles n’avaient peur.'},
 {at:30.55,to:35.5,who:'LYLU',text:'J’aurais juste voulu leur dire merci une dernière fois.'},
 {at:36.55,to:40.6,who:'GHJU',text:'Peut-être qu’elles nous ont entendus.'}
]);
export const WEAPON_INSERT_START=2.91;
export const HELMET_LIFT_INSERT=4.625;
export const FIRST_HELMET_GROUND_INSERT=6.375;
export const DIALOGUE_START=7.02;
export const GHJU_PROFILE_INSERT=17.1;
export const CITY_AERIAL_START=22.5;
export const WALKTHROUGH_START=30.55;
export const STATIC_POSE_AT=7.02;
export const ROOF_STORYBOARD=Object.freeze([
 [0,'boots'],[WEAPON_INSERT_START,'weapon-insert'],[DISARM_CUT,'helmet-grip'],
 [HELMET_LIFT_INSERT,'helmet-lift'],[FIRST_HELMET_GROUND_INSERT,'helmet-floor'],
 [DIALOGUE_START,'dialogue'],[GHJU_PROFILE_INSERT,'ghju-profile'],[CITY_AERIAL_START,'city-aerial'],[WALKTHROUGH_START,'rear-tracking']
].map(Object.freeze));
export function morningShotAt(t){
 return t>=MORNING_DURATION?'credits':ROOF_STORYBOARD.findLast(([at])=>t>=at)?.[1]||'boots';
}
export function dialogueFacing(){return 0;}
export function dialogueCamera(_t,aspect){
 const fit=Math.max(1,1.24/(aspect||1.77));
 return {eye:[.15+2.29*fit,1.79,-1.69-1.50*fit],
  target:[.10,1.633,-1.68],fov:aspect>1.55?12.5:13.6};
}

export function walkthroughCamera(t,aspect,reduced=false){
 // The ninth board stays a rear view. Move gently towards the gap, never
 // through it: faces stay out of view and both shoulders remain in frame.
 const fit=Math.max(1,1.21/(aspect||1.77)),p=reduced?0:ease(WALKTHROUGH_START,42.4,t);
 return {eye:[-.075+.155*p,1.55+.05*p,.88+(fit-1)*1.87-.34*p],
  target:[.07,1.14,-8],fov:35+5*(fit-1)};
}
export function ghjuProfileCamera(t,aspect,reduced=false,focus=[-.49,1.64,-1.73]){
 const fit=Math.max(1,1.21/(aspect||1.77)),p=reduced?0:ease(GHJU_PROFILE_INSERT,CITY_AERIAL_START,t);
 return {eye:[focus[0]+1.53*fit-.12*p,focus[1]+.030,focus[2]-.51*fit],
  target:[focus[0]-.022,focus[1]+.005,focus[2]-.035],fov:15.5+3*(fit-1)};
}

export function morningAt(t){
 const city=t<MORNING_DURATION,credit=t>=MORNING_DURATION,up=ease(37.8,MORNING_DURATION,t);
 return {city,credit,signal:city&&t>3.9&&t<12,dialogue:MORNING_LINES.find(l=>t>=l.at&&t<l.to)||null,
  black:Math.max(1-ease(.44,1.65,t),ease(42.4,MORNING_DURATION,t)),title:credit&&t>=46.3&&t<53.8,done:t>=MORNING_CREDITS_END,
  retract:up};
}
export function createFirstMorning(T,{compact=false,reduced=false,gear={},cue=()=>{},onDispose=()=>{}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0xdcafae);scene.fog=new T.FogExp2(0xd2a3a2,.0064);applyExteriorAtmosphere(T,scene,'epilogue');
 scene.fog.color.setHex(0xd5a8a6);scene.fog.density=.00635;
 const out=new T.Group();scene.add(out);out.name='Vesper / la ville blessée mais vivante';
 const mats=[],geo=[],tex=[],a=new Assembly(),unit=new T.BoxGeometry(1,1,1);geo.push(unit);
 const std=(color,roughness=.74,metalness=.13)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});mats.push(m);return m;};
 const basic=(color,other={})=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,...other});mats.push(m);return m;};
 const tier=[0x495061,0x645e69,0x677381,0x5b6573,0x848286,0x7d7776,0x546c74].map(c=>std(c)), concrete=std(0x67727b), steel=std(0x849194,.58,.45), plank=std(0x7d6654), grass=std(0x5d745b), glaz=std(0x26374d,.39,.43), shade=std(0x3f4a54);
 const coral=basic(0xd69b9c),silver=std(0xb3ada2);
 const box=(m,x,y,z,w,h,d,r=0)=>a.add(unit,m,matrix([x,y,z],[0,r,0],[w,h,d]),false);
 // Rooftop, parapet and mended handrail: the camera never reuses the N20 battlefield.
 box(concrete,0,-.31,1.30,11.8,.61,10.8);box(shade,0,-.755,1.30,12.2,.30,11.2);box(tier[0],0,-18,1.30,11.26,34.8,10.2);
 const roof=mountMorningPavers(T,out);
 box(concrete,0,.24,-3.78,11.8,.44,.47);
 for(const q of [-1,1])box(concrete,q*5.74,.22,1.52,.40,.43,10.9);
 const roofFixtures=buildMorningFixtures({
  steel,shade,coat:std(0x5b6568,.69,.38),worn:std(0x75685e,.82,.22),
  aluminum:std(0xa6a7a5,.52,.57),black:std(0x272d31,.87,.09),
 },box);
 const cityMesh=createVesperCity(T,{compact});out.add(cityMesh.root);
 const roofShadow=createVesperRoofShadows(T,out,{compact});
 // The front service terrace shows ordinary work and a small lit pedestrian path.
 box(concrete,6.85,-5.22,-16.55,9.5,.44,6.0);box(tier[2],6.85,-21.38,-16.55,9.18,32.1,5.8);
 box(grass,8.52,-4.99,-17.4,2.72,.05,2.72);box(plank,4.48,-4.96,-17.4,1.14,.074,2.70);
 box(steel,6.85,-4.52,-19.49,9.55,.09,.078);
 for(let i=0;i<6;i++)box(steel,2.15+i*1.89,-4.74,-19.49,.045,.47,.050);
 a.build(out);for(const q of a.items)q.geometry.dispose();geo.push(...a.meshes.map(o=>o.geometry));
 const rim=new T.HemisphereLight(0xfde5df,0x7d86ae,1.02);scene.add(rim);
 const sun=new T.DirectionalLight(0xffbf89,3.32);sun.position.set(VESPER_SUN.x*28,VESPER_SUN.y*28,VESPER_SUN.z*28);scene.add(sun);
 // Cool bounce gives armour and faces separation without flattening the sun-lit city.
 const bounce=new T.PointLight(0xb7caf0,3.55,9,2);bounce.position.set(1.40,2.48,-.41);out.add(bounce);
 const frontBounce=new T.DirectionalLight(0xe9bfd8,.39);frontBounce.position.set(2,1.1,-.38);scene.add(frontBounce);
 // Wide angled sun shafts cross the space between the two actors, not their faces.
 const sunCanvas=document.createElement('canvas');sunCanvas.width=64;sunCanvas.height=128;
 const sunCtx=sunCanvas.getContext('2d'),sunData=sunCtx.createImageData(64,128);
 for(let y=0;y<128;y++)for(let x=0;x<64;x++){
  const u=x/63,v=y/127,i=(y*64+x)*4;
  sunData.data[i]=sunData.data[i+1]=sunData.data[i+2]=255;
  sunData.data[i+3]=Math.round(255*Math.pow(Math.sin(Math.PI*u),2.6)*Math.sin(Math.PI*v)*(.64+.36*v));
 }
 sunCtx.putImageData(sunData,0,0);
 const sunTex=new T.CanvasTexture(sunCanvas);tex.push(sunTex);
 const sunRayMat=basic(0xffbf79,{map:sunTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const sunRays=new T.Group();scene.add(sunRays);
 function ray(top,bottom,r0,r1,angle){
  const c=Math.cos(angle),s=Math.sin(angle),[x,y,z]=top,[xx,yy,zz]=bottom;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([x-r0*c,y,z-r0*s,x+r0*c,y,z+r0*s,xx+r1*c,yy,zz+r1*s,xx-r1*c,yy,zz-r1*s],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);geo.push(g);
  const m=new T.Mesh(g,sunRayMat);m.renderOrder=10;sunRays.add(m);
 }
 for(const th of [0,.9]){
  ray([-3.0,3.55,-6.8],[1.60,.08,1.31],.13,.46,th);
  ray([-2.77,3.71,-7.0],[1.90,.12,1.18],.075,.23,th);
 }
 const sunGlow=document.createElement('canvas');sunGlow.width=sunGlow.height=128;
 const sg=sunGlow.getContext('2d'),sgg=sg.createRadialGradient(64,64,0,64,64,64);
 sgg.addColorStop(0,'#ffffe8');sgg.addColorStop(.075,'#fffac9');sgg.addColorStop(.12,'#ffc980a0');sgg.addColorStop(.33,'#f3a25234');sgg.addColorStop(1,'#ffb25900');
 sg.fillStyle=sgg;sg.fillRect(0,0,128,128);
 const halo=new T.CanvasTexture(sunGlow);halo.colorSpace=T.SRGBColorSpace;tex.push(halo);
 const dawnMat=new T.SpriteMaterial({map:halo,color:0xffbb77,opacity:.85,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false});mats.push(dawnMat);
 const dawn=new T.Sprite(dawnMat);dawn.position.set(-11,11,-188);dawn.scale.set(57,57,1);scene.add(dawn);
 const sky=new T.Mesh(new T.SphereGeometry(325,32,14),basic(0xffffff,{side:T.BackSide,depthWrite:false,fog:false}));geo.push(sky.geometry);sky.renderOrder=-50;sky.visible=false;scene.add(sky);applyExteriorAtmosphere(T,scene,'epilogue',{sky,photo:true});
 let disposed=false,photo=false,players=[],actions=[],t=0,realTime=0,st=morningAt(0);
 const photoReady=new T.TextureLoader().loadAsync(new URL(DAWN_PHOTO,import.meta.url).href).then(photoMap=>{
  if(disposed){photoMap.dispose();return;}
  photoMap.colorSpace=T.SRGBColorSpace;photoMap.repeat.x=-1;photoMap.offset.x=1;photoMap.updateMatrix();tex.push(photoMap);
  sky.material.map=photoMap;sky.material.needsUpdate=true;sky.rotation.y=1.44;sky.visible=true;photo=true;
 }).catch(()=>{});
 const actors=Promise.allSettled(['ghju','lylu'].map(async (id,i)=>{
  const g=await installPinkWarsSoldier(T,scene,id);
  try{
   g.model.setLevel(gear[id]||1);
   await Promise.all([g.model.shadowUnit.gear.ready,g.model.shadowUnit.suit.ready]);
   if(disposed){g.dispose();return;}
   const act=await makeDisarm(T,scene,g,i);
   if(disposed){act.dispose();g.dispose();return;}
   g.model.root.visible=true;g.model.root.name='Vesper / '+id.toUpperCase();
   players[i]=g;actions[i]=act;
  }catch(error){g.dispose();console.warn('Vesper / personnage indisponible',id,error);}
 }));
 const impactPlayed=[false,false],gesture=[];
 const poseLocked=[false,false];
 const vehicles=Array.from({length:5},(_,i)=>{
  const root=new T.Group();scene.add(root);
  const body=new T.Mesh(unit,i%2?silver:steel);body.scale.set(2.7,.48,.85);root.add(body);
  const canopy=new T.Mesh(unit,glaz);canopy.position.set(.13,.25,0);canopy.scale.set(1.13,.32,.58);root.add(canopy);
  for(const z of [-.56,.56]){const n=new T.Mesh(unit,shade);n.position.set(0,-.025,z);n.scale.set(1.55,.29,.26);root.add(n);}
  const rear=new T.Mesh(unit,coral);rear.scale.set(.045,.07,.55);rear.position.x=-1.38;root.add(rear);
  return{root,i};
 });
 const children=[],childGeometry=new Set(),childMaterials=new Set();
 const childKeys=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
 const releaseChildren=()=>{
  for(const g of childGeometry)g.dispose();
  for(const m of childMaterials)m.dispose();
  childGeometry.clear();childMaterials.clear();
 };
 const childReady=loadCrowdPack('epilogue').then(({scene:cast})=>{
  cast.traverse(o=>{if(o.isMesh){childGeometry.add(o.geometry);childMaterials.add(o.material);}});
  if(disposed){releaseChildren();return;}
  for(let i=0;i<3;i++){
   const id='AUBE_0'+(i+1),root=cast.getObjectByName(id);if(!root)continue;
   const bones=Object.fromEntries(childKeys.map(k=>[k,root.getObjectByName(id+'_'+k)]));
   if(Object.values(bones).some(v=>!v))continue;
   root.visible=false;out.add(root);children.push({root,bones,i,hip:bones.Pelvis.position.y});
  }
 }).catch(error=>console.warn('Vesper / jeunes du quartier indisponibles',error));
 function tick(dt,camera){
  realTime=Math.min(MORNING_CREDITS_END+ROOF_TOTAL_EXTENSION,realTime+Math.max(0,dt||0));
  t=Math.min(MORNING_CREDITS_END,morningStoryTime(realTime));st=morningAt(t);
  if(t<1.65)st.black=1-ease(.44,1.65,realTime); // Keep the fade independent of the slower feet.
  const walkRays=.18*ease(.32,1.3,t)*(1-ease(2.98,3.38,t));
  const finalRays=.36*ease(36.57,38.52,t)*(1-ease(40.85,43.6,t));
  sunRayMat.opacity=walkRays+finalRays;sunRays.visible=sunRayMat.opacity>0;
  const shot=morningShotAt(t);
  cityMesh.update(t,st.city);
  dawn.visible=st.city&&shot!=='ghju-profile';
  dawn.position.x=shot==='rear-tracking'?18:-11;
  dawn.position.y=shot==='boots'||shot==='weapon-insert'?14:shot==='city-aerial'?12:27;
  if(camera){
   const fit=Math.max(1,Math.min(1.7,1.18/(camera.aspect||1.7)));
   if(shot==='boots'){
    const z=(disarmWalk(t,0).z+disarmWalk(t,1).z)*.5;
    camera.position.set(.03,.095,z+1.26*fit);camera.fov=43+4*(fit-1);camera.lookAt(0,.255,z-.095);
   }else if(shot==='weapon-insert'){
    const point=actions[1]?.weaponInsert()||{x:1.40,z:-1.17,y:.10};
    camera.position.set(.18,.263,point.z+1.65*fit);
    camera.fov=51+4*(fit-1);camera.lookAt(.075,.39,point.z-.40);
   }else if(shot==='helmet-grip'||shot==='helmet-lift'){
    const lift=shot==='helmet-lift',p=reduced?0:ease(HELMET_LIFT_INSERT,5.6,t);
    camera.position.set(lift?.030:.015,lift?1.67+.067*p:1.58,-1.68+(lift?2.12:2.17)*fit);
    camera.fov=(lift?39:36)+5*(fit-1);
    camera.lookAt(.018,lift?1.71+.055*p:1.57,-1.72);
   }else if(shot==='helmet-floor'){
    const point=actions[1]?.helmetInsert()||{x:.86,y:.21,z:-1.49},p=reduced?0:ease(FIRST_HELMET_GROUND_INSERT,DIALOGUE_START,t);
    camera.position.set(point.x+(.50-.07*p)*fit,point.y+.091,point.z+.64*fit);camera.fov=42;
    camera.lookAt(point.x-.22,point.y+.020,point.z-.13);
   }else if(shot==='city-aerial'){
    const p=reduced?.30:ease(CITY_AERIAL_START,WALKTHROUGH_START,t);
    camera.position.set(13+9*p,12.7+6.6*p,15.2+1.5*p);
    camera.fov=58;camera.lookAt(-4-5*p,-9-5*p,-31-9*p);
   }else if(shot==='ghju-profile'){
    const face=players[0]?.model?.actor?.bone('Head');
    const fp=face?face.getWorldPosition(new T.Vector3()).add(new T.Vector3(-.01,.108,-.023)).toArray():undefined;
    const frame=ghjuProfileCamera(t,camera.aspect,reduced,fp);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }else if(shot==='rear-tracking'){
    const frame=walkthroughCamera(t,camera.aspect,reduced);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }else if(shot==='dialogue'){
    const frame=dialogueCamera(t,camera.aspect,reduced);
    camera.position.fromArray(frame.eye);camera.fov=frame.fov;camera.lookAt(...frame.target);
   }
  }
  if(camera){camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}
  for(const [i,p] of players.entries()){
   if(!p)continue;const m=p.model,s=i?1:-1;const root=m.root;
   root.visible=st.city;
   if(!st.city)continue;
   if(poseLocked[i]){
    actions[i]?.tickFace(t,st.dialogue);
    if(shot==='rear-tracking')root.position.x=s*.405;
    if(i===0&&shot==='rear-tracking'&&players[1]&&actions[0]){
     players[1].model.root.position.x=.405;
     const shoulder=players[1].model.actor.bone('LeftArm').getWorldPosition(new T.Vector3()).add(new T.Vector3(-.017,.027,.037));
     const contact=ease(35.62,36.73,t);if(contact>0){actions[0].touchShoulder(shoulder,contact);m.actor.skeleton.update();}
    }
    continue;
   }
   const moment=Math.min(t,STATIC_POSE_AT),walk=disarmWalk(moment,i),action=disarmAt(moment,i);
   const elapsed=Math.max(.001,Math.min(dt||.016,.05));
   root.position.set(s*.49,.071,walk.z);root.rotation.y=s*dialogueFacing(moment);
   m.animate(realTime,walk.moving,0,0,0,elapsed,{unarmed:action.released,preview:!action.released,jetpackStage:1,velocity:{x:0,z:-walk.speed*morningStoryRate(realTime)}});
   if(m.shadowUnit.cape?.anchor)m.shadowUnit.cape.anchor.visible=false;
   if(actions[i]){
    gesture[i]=actions[i].tick(moment,st.dialogue);
    if(gesture[i].landed&&!impactPlayed[i]){impactPlayed[i]=true;cue({name:'drop',pan:s*.40});}
   }
   m.actor?.skeleton?.update();
   // Once the helmets are lowered, freeze the whole pose, not just the head.
   // The following frames update only facial morphs; no idle or hand IK.
   if(t>=STATIC_POSE_AT)poseLocked[i]=true;
  }
  const smallProps=[];
  if(st.city&&!['dialogue','ghju-profile'].includes(shot))for(const act of actions){
   const hp=act.helmetGrounded?act.helmetInsert():null,wp=act.weaponInsert();
   if(hp)smallProps.push({x:hp.x,y:hp.y,z:hp.z,rx:.21,rz:.24});
   if(wp&&wp.y<.34)smallProps.push({x:wp.x,y:wp.y,z:wp.z,rx:.27,rz:.13});
  }
  roofShadow.update(t,shot,players,smallProps,st.city);
  if(!st.city)actions.forEach(act=>act.hide());
  for(const {root,i} of vehicles){
   const f=((t*(4.4+i*.62)+i*49.97)%238)-119;
   root.position.set(i%2?-f:f,3.4+i*3.8,-60-i*15.3);root.rotation.y=i%2?Math.PI:0;
  }
  for(const {root,bones:b,i,hip} of children){
   root.visible=st.city&&shot!=='rear-tracking'&&shot!=='city-aerial'&&shot!=='ghju-profile';
   if(!root.visible)continue;
   const distance=(t*1.17+i*1.32)%11.4,forward=distance<=5.7,p=forward?distance:11.4-distance;
   const stride=reduced?0:Math.sin(t*7.9+i*.93);
   root.position.set(reduced?4.6+i*.88:4.05+p,-4.975,-16.78+i*.43);
   root.rotation.y=(forward?1:-1)*Math.PI*.5;
   b.Pelvis.position.y=hip+.030*Math.abs(stride);
   b.Chest.rotation.x=reduced?0:.10;
   b.Head.rotation.y=.17*Math.sin(i+(reduced?0:t*.61));
   for(const [side,k] of [[-1,'L'],[1,'R']]){
    const swing=stride*side;
    b['Thigh'+k].rotation.x=-.31*swing;
    b['Knee'+k].rotation.x=.34*Math.max(0,swing);
    b['Foot'+k].rotation.x=-.15*swing;
    b['Upper'+k].rotation.x=.31*swing-.06;
    b['Elbow'+k].rotation.x=reduced?-.22:-.62-.13*Math.abs(swing);
   }
  }
  return st;
 }
 return {scene,ready:Promise.all([actors,photoReady,childReady]),tick,stats:()=>({time:realTime,storyTime:t,sunRays:sunRayMat.opacity,actors:players.filter(Boolean).length,faces:actions.filter(a=>a.hasFace).length,poseLocked:poseLocked.filter(Boolean).length,helmetsGrounded:actions.map(a=>a.helmetGrounded),helmetContact:actions.map(a=>a.helmetContact),shot:morningShotAt(t),walk:players.map((_,i)=>disarmWalk(t,i)),disarm:gesture,photo,traffic:vehicles.length,children:children.length,roofTiles:roof.tiles,roofTriangles:roof.triangles,roofFixtures,detailedFacades:cityMesh.stats.buildings,facadePanes:cityMesh.stats.panes,cityModel:cityMesh.stats,roofShadows:roofShadow.stats(),city:st.city,credits:st.credit,done:st.done}),dispose(){
  disposed=true;roofShadow.dispose();cityMesh.dispose();roof.dispose();releaseChildren();actions.forEach(a=>a.dispose());players.forEach(g=>g.dispose());for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const x of tex)x.dispose();onDispose();
 }};
}
