import {attachVesperSignalDecor} from './m00-vesper-signal-decor.js';
import {attachVesperEvacDecor} from './m00-vesper-evac-decor.js';
import {attachVesperStreetFinish} from './m00-vesper-street-finish.js';
import {createTilleulsDecor} from './m00-medical-finishes.js';
import {createVesperRoomDetails} from './m00-vesper-rooms.js';
import {createVesperUtilities} from './m00-vesper-utilities.js';
import {CAMPAIGN_EXTERIORS} from './campaign-exterior-profiles.js?v=1';
import {createVesperArchitecture} from './m00-vesper-architecture.js';
import {createVesperTransit} from './m00-vesper-transit.js';
import {createVesperScreens} from './m00-vesper-screen.js';
import {createCompanionModel} from './companion-model.js';
import {createVesperLife} from './m00-vesper-life.js';
import {vesperFrame} from './m00-vesper-plan.js';
import {disposeVesperAsset} from './m00-vesper-blender.js';
import {createMedicalCradles} from './m00-medical-cradles.js';

export function createVesperWorld(T,{compact=false,playable=false,blenderAssets=null}={}){
 const scene=new T.Scene(),city=new T.Group();scene.add(city);
 const ward=new T.Group();ward.name='Vesper / archive du complexe médical';scene.add(ward);
 const life=createVesperLife(T,city,{compact,medical:playable?null:ward});
 let disposed=false;
 const camera=new T.PerspectiveCamera(60,2,.07,820);
 const school=blenderAssets?.school||null;if(school){school.name='Vesper / école Blender';city.add(school);}const schoolLights=[];school?.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.name?.includes('École lumière / état même cycle')&&!schoolLights.some(a=>a[0]===m))schoolLights.push([m,m.emissiveIntensity]);});
 const architecture=createVesperArchitecture(T,city,{compact}),transit=createVesperTransit(T,city,{compact,templates:blenderAssets?.transit||null}),screens=createVesperScreens(T,city);
 const streetFinish=attachVesperStreetFinish(T,city,{compact});
 const evacDecor=attachVesperEvacDecor(T,city);
 const localizedFx=createVesperUtilities(T,city,{compact});
 const exteriorTint=new T.Color(CAMPAIGN_EXTERIORS[0].dome);
 const sky1=new T.Color(0x9cb4bd),sky2=new T.Color(0x182b45),timeSky=new T.Color();
 const warm=new T.Color(0xffdfac),cool=new T.Color(0xb9c9f8);
 scene.background=sky1.clone();scene.fog=new T.FogExp2(sky1.clone(),.0052);
 const sun=new T.DirectionalLight(warm,2.62);sun.position.set(-40,80,40);
 const fill=new T.HemisphereLight(0xd0dcef,0x89a6a0,1.90),landBounce=new T.AmbientLight(0xf8e4c8,.72);scene.add(sun,fill,landBounce);
 const owned=[],materials=[];
 const mat=(color,r=.7,m=.1)=>{const a=new T.MeshStandardMaterial({color,roughness:r,metalness:m});materials.push(a);return a;};
 const panorama=new T.TextureLoader().load(new URL('./assets/cc0/vesper-morning-sky.webp',import.meta.url).href,t=>{if(disposed)t.dispose();},undefined,()=>{});
 panorama.colorSpace=T.SRGBColorSpace;
 // Reflets : le même panorama éclaire les vitrages, l'acier et les carrosseries
 // (copie dédiée, le ciel affiché garde son mappage d'origine).
 const reflections=panorama.clone();reflections.mapping=T.EquirectangularReflectionMapping;reflections.colorSpace=T.SRGBColorSpace;reflections.needsUpdate=true;
 scene.environment=reflections;scene.environmentIntensity=compact?.55:.7;
 const skyGeometry=new T.SphereGeometry(650,40,22),skyUV=skyGeometry.attributes.uv;
 for(let i=0;i<skyUV.count;i++)skyUV.setX(i,1-skyUV.getX(i));
 const skyMat=new T.MeshBasicMaterial({map:panorama,color:0xffffff,side:T.BackSide,toneMapped:false,depthWrite:false,fog:false});
 const sky=new T.Mesh(skyGeometry,skyMat);sky.rotation.y=-.83;sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);
 const active=(color)=>{const a=new T.MeshBasicMaterial({color,toneMapped:false});materials.push(a);return a;};
 const box=new T.BoxGeometry(1,1,1);owned.push(box);
 const frame=mat(0x5c757e,.43,.58),concrete=mat(0x949e96,.91),rubber=mat(0x283534,.81),steel=mat(0x6b7972,.48,.41),glass=mat(0x263e48,.21,.53),foliage=mat(0x4f7754,.85);
 const light=active(0xf6edd9);
 const mesh=(p,g,m,s=[1,1,1])=>{
  const o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...s);return o;
 };
 const attach=(group,m,p,s,g=box)=>{const o=mesh(p,g,m,s);group.add(o);return o;};
 const skylineM=mat(0x5a6e78,.81,.19);
 const far=new T.InstancedMesh(box,skylineM,compact?69:102);city.add(far);
 const temp=new T.Object3D();
 for(let i=0;i<far.count;i++){
  const n=Math.sin(i*9.3822+17)*19536.225,k=n-Math.floor(n);
  const c=Math.sin(i*8.15+1)*8437,noise=c-Math.floor(c);
  const z=-192-(i%10)*12-22*k,x=(i%2===0?-1:1)*(18+Math.floor(i/2)*4.6+k*19),h=19+65*noise;
  temp.position.set(x,h*.48,z);temp.scale.set(6+k*10,h,8+noise*14);temp.rotation.y=(k-.5)*.24;temp.updateMatrix();far.setMatrixAt(i,temp.matrix);
 }
 far.computeBoundingSphere();
 const plantGeo=new T.IcosahedronGeometry(1,compact?0:1);owned.push(plantGeo);
 const green=new T.InstancedMesh(plantGeo,foliage,(compact?8:12)*9);city.add(green);
 for(let i=0;i<green.count;i++){
  const row=Math.floor(i/9),leaf=i%9,z=18-row*(compact?16:12);
  temp.position.set((row%2?-1:1)*(11.42+Math.sin(leaf*2.7)*.81),2.71+(leaf%4)*.24,z+Math.cos(leaf*2.5)*.92);
  temp.scale.set(.6+(leaf%3)*.10,.64,.59+Math.cos(leaf)*.18);temp.rotation.set(leaf*.61,row*.33,leaf*.57);temp.updateMatrix();green.setMatrixAt(i,temp.matrix);
 }
 green.computeBoundingSphere();
 const trunk=new T.CylinderGeometry(.13,.21,2.9,8);owned.push(trunk);
 for(let i=0;i<(compact?8:12);i++){
  const z=18-i*(compact?16:12),x=(i%2?-1:1)*11.42;
  attach(city,frame,[x,1.45,z],[1,1,1],trunk);
  attach(city,concrete,[x,.14,z],[.96,.28,1.22]);
 }
 // Years later, vegetation follows the cracks and curb cuts, not the
 // straight green line of a park. A small layered foreground makes the
 // very same street read differently after seven years.
 const ruins=new T.Group();ruins.name='Vesper / la rue après sept ans';city.add(ruins);
 const signalDecor=attachVesperSignalDecor(T,ruins,{compact});
 const growth=new T.InstancedMesh(plantGeo,foliage,compact?72:120);ruins.add(growth);
 for(let i=0;i<growth.count;i++){
  const n=Math.sin(i*12.77+5.23)*37388.414,u=n-Math.floor(n);
  const c=Math.sin(i*7.31+15)*23345,v=c-Math.floor(c),side=(i%2===0?-1:1);
  const x=side*(1.9+u*3.1),z=5-54*v,h=.11+.62*u;
  temp.position.set(x,h*.75,z);temp.scale.set(h*.8,h,h*.73);
  temp.rotation.set(-u*2,v*6,u*3);temp.updateMatrix();growth.setMatrixAt(i,temp.matrix);
 }
 growth.computeBoundingSphere();
 const asphalt=mat(0x484742,.93);
 for(let i=0;i<22;i++){
  const z=4-i*2.39,x=(i%3-1)*.92+.19*Math.sin(i);
  const o=attach(ruins,i%4===0?concrete:asphalt,[x,.020+i%3*.033,z],[.36+i%5*.28,.075,.55+(i%3)*.52],plantGeo);
  o.rotation.y=i*1.77;
 }
 for(const s of [-1,1]){
  const o=attach(ruins,frame,[s*4.28,.48,-15+s*3.86],[.17,1.21,.19]);o.rotation.z=s*.74;
  const t=attach(ruins,steel,[s*3.92,.66,-15+s*3.86],[.91,.083,.32]);t.rotation.z=s*.86;
 }
 const familyFrame=new T.Group();familyFrame.name='Vesper / borne des archives civiles';familyFrame.position.set(-2.87,1.82,-39.8);familyFrame.rotation.y=.18;city.add(familyFrame);
 attach(familyFrame,frame,[0,-.79,-.08],[.25,1.67,.24]);attach(familyFrame,concrete,[0,-1.69,-.08],[.74,.22,.52]);
 attach(familyFrame,steel,[0,0,-.05],[1.81,1.27,.13]);attach(familyFrame,rubber,[0,0,.026],[1.71,1.18,.06]);
 const familyImage=new T.TextureLoader().load(new URL('./art/prologue/02-secours.webp',import.meta.url).href,t=>{if(disposed)t.dispose();},undefined,()=>{});
 familyImage.colorSpace=T.SRGBColorSpace;
 const familyMat=new T.MeshBasicMaterial({map:familyImage,side:T.DoubleSide,toneMapped:false});materials.push(familyMat);
 const familyGeo=new T.PlaneGeometry(1.63,1.08);owned.push(familyGeo);
 attach(familyFrame,familyMat,[0,0,.061],[1,1,1],familyGeo);
 // Separate interior lens: no wall or doorway is teleported into the street.
 const shellPos={x:180,y:0,z:-28};
 ward.position.set(shellPos.x,shellPos.y,shellPos.z);
 for(const [p,s] of [[[0,-.17,-5],[13,.32,21]],[[0,5,-5],[13,.26,21]],[[-6.3,2.45,-5],[.30,5,21]],[[6.3,2.45,-5],[.30,5,21]],[[0,2.43,-14.5],[13,5,.3]]])attach(ward,concrete,p,s);
 for(let i=0;i<8;i++){
  const z=-13.6+i*2.47;
  for(const s of [-1,1]){
   attach(ward,frame,[s*6.04,2.5,z],[.34,4.92,.17]);attach(ward,rubber,[s*6.06,.24,z],[.19,.25,2.22]);
   attach(ward,frame,[s*3.1,4.64,z],[5.87,.13,.16]);
   attach(ward,light,[s*3.1,4.56,z],[5.71,.053,.085]);
  }
 }
 const wardCeramic=mat(0xb3c3c6,.64,.18),wardDark=mat(0x1d303a,.51,.29),wardBlack=mat(0x111b23,.67,.24);
 const phases=[0xf68fba,0x88d7ff].map(color=>{
  const m=mat(0x334955,.53,.26);m.emissive.setHex(color);m.emissiveIntensity=.08;return m;
 });
 const cradles=createMedicalCradles(T,ward,{ceramic:wardCeramic,dark:wardDark,black:wardBlack,frame,steel,rubber,glass,signals:phases},{compact});
 const pools=(playable?[]:[-1,1]).map(s=>{
  const g=new T.Group();g.name=s<0?'Archive rose / module':'Archive bleue / module';ward.add(g);
  return {g,s,model:createCompanionModel(T,g,s<0)};
 });
 const roomDetails=createVesperRoomDetails(T,{city,archive:city,ward,ruins},{compact});
 const clinicalFinish=createTilleulsDecor(T,ward,{compact});
 const wardLight=new T.PointLight(0x82bdcf,34,13,2);wardLight.position.set(shellPos.x+2.18,2.72,-36.8);scene.add(wardLight);
 const signal=new T.PointLight(0xd17fb1,0,9,2);signal.position.set(shellPos.x-2.18,2.64,-36.8);scene.add(signal);
 let previous=null;
 function update(index,seconds,ratio,{reduced=false,view=null,night=false}={}){
  if(playable)index=index===3?3:1;
  const f=vesperFrame(index,seconds,{reduced}),inside=index===4;
  // The announcement was not broadcast until 06 h 42. A playable scene at
  // 04 h 05 cannot show the dossier's later cinematic message.
  if(playable){f.message=false;if(night)f.daylight=.09;}
  city.visible=!inside;ward.visible=inside;ruins.visible=index===5;familyFrame.visible=index===1&&!playable;roomDetails.groups.archives.visible=index===1&&!playable;wardLight.visible=signal.visible=inside;
  camera.aspect=ratio;camera.fov=inside?59:f.fov;
  if(inside){
   const q=reduced?0:Math.min(1,seconds/7);
   camera.position.set(shellPos.x-.35+.27*q,2.04,-24.3-2.95*q);camera.lookAt(shellPos.x+.07,1.80,-37.4);
  }else{camera.position.set(...f.eye);camera.lookAt(...f.focus);}
  if(playable&&view){camera.position.set(view.x,view.eye,view.z);camera.rotation.set(view.pitch,view.yaw,0,'YXZ');camera.fov=65;}
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  sky.visible=!inside;sky.position.copy(camera.position);skyMat.color.setRGB(.42+.58*f.daylight,.47+.53*f.daylight,.57+.43*f.daylight).multiply(exteriorTint);
  timeSky.copy(sky2).lerp(sky1,f.daylight);scene.background.copy(timeSky);scene.fog.color.copy(timeSky);scene.fog.density=inside?.034:.0052+(1-f.daylight)*.0014;
  sun.color.copy(cool).lerp(warm,f.daylight);sun.intensity=inside?.24:.38+3.0*f.daylight;
  fill.intensity=inside?.97:.60+1.50*f.daylight;landBounce.intensity=inside?.24:.12+.96*Math.max(0,f.daylight-.34);
  evacDecor.update(index);life.update(index,seconds,f,reduced);localizedFx.update(index,seconds,f,camera,{reduced});
  if(inside){
   signal.intensity=10+43*f.signal;wardLight.intensity=34+19*f.signal;
   cradles.signal(f.signal);
   for(const a of pools){
    a.g.position.set(a.s*2.20,1.88+f.signal*.45,-9.63);
    a.g.rotation.y=a.s*.28;a.g.scale.setScalar(1.33);
    a.model.update(previous===f.signal&&reduced?0:1/45,{pulse:f.signal*.72});
   }
   previous=f.signal;
  }else{
   for(const [m,intensity] of schoolLights)m.emissiveIntensity=intensity*(night?.08:1);architecture.update(f);screens.update(index,f,seconds);transit.update(f,seconds,reduced,{playable});
  }
  return {scene,camera,frame:f};
 }
 return {update,stats:()=>({signalDecor:signalDecor.stats(),evacDecor:evacDecor.stats(),streetFinish:streetFinish.stats(),clinicalFinish:clinicalFinish.stats(),architecture:architecture.stats(),localizedFx:localizedFx.stats(),roomDetails:roomDetails.stats(),transit:transit.count,screens:screens.count,ward:pools.length,cradles:cradles.stats(),pedestrians:life.stats()}),
  dispose(){disposed=true;life.dispose();localizedFx.dispose();roomDetails.dispose();evacDecor.dispose();signalDecor.dispose();streetFinish.dispose();clinicalFinish.dispose();panorama.dispose();reflections.dispose();scene.environment=null;familyImage.dispose();skyGeometry.dispose();skyMat.dispose();architecture.dispose();transit.dispose();if(school)disposeVesperAsset(school);screens.dispose();cradles.dispose();for(const a of pools)a.model.dispose();for(const a of owned)a.dispose();for(const m of materials)m.dispose();scene.clear();}};
}
