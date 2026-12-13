import {VEILLE_SUN,veilleSolarState,attachVeilleSolarHalo} from './m20-solar-halo.js';
import {buildCampaignCloudSky} from './campaign-cloud-sky.js';
export const DAWN_PHOTO='./assets/cc0-m20-env/vesper-aurore.webp';
// Panoramic source brightest around u=.565; turn that patch toward the shared solar vector.
export const DAWN_PHOTO_ROTATION=2.33;
export const DAWN_HEADING=Object.freeze({elevation:12,rose:0xff7cac,ice:0x79dfff});
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export function dawnShot(time){
 const open=smooth(0,8.5,time);
 return {x:7.5+open*2.7,y:3.85+open*1.35,z:9.6-open*.95,target:2.08+open*.40,fov:46+open*5};
}
// A late environmental cue: the quiet section and the opening of the existing
// farewell keep the original night. The curtain lifts before the film cut.
export function dawnWeatherBeat(farewell={},epilogue={}){
 if(epilogue.active)return {active:true,time:Math.max(0,epilogue.time||0)};
 const elapsed=Number.isFinite(farewell.elapsed)?farewell.elapsed:0;
 const time=farewell.active&&farewell.quiet?Math.max(0,elapsed-28)*.56:0;
 return {active:time>0,time};
}
export function attachDawnWeather(T,{sky,scene,sun,textures,compact,alive=()=>true}){
 const dawn=buildCampaignCloudSky(T,scene,'epilogue',{low:compact,light:VEILLE_SUN,surface:true});dawn.repeat.x=-1;dawn.offset.x=1;dawn.updateMatrix();textures.push(dawn);
 const oldFog=scene.fog?.color.clone(),fogTint=new T.Color(0xb7a3a8),oldDensity=scene.fog?.density;
 const oldSun=sun.color.clone(),sunTint=new T.Color(0xffc28d),base=sun.intensity;
 const oldPosition=sun.position.clone().sub(sun.target.position),rimPosition=new T.Vector3(...VEILLE_SUN);
 const direction=oldPosition.clone();sun.userData.pwDynamicDirection=direction;
 const halo=attachVeilleSolarHalo(T,{root:sky.parent,sun,compact});
 // Blend to a real exposure on the same sphere budget. Reuse the mission fog
 // and directional light to keep the valley colour, shadow direction and sky in agreement.
 const dome=new T.Mesh(sky.geometry,new T.MeshBasicMaterial({map:dawn,side:T.BackSide,transparent:true,
  opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:sky.material.toneMapped}));
 dome.position.copy(sky.position);dome.scale.setScalar(.985);
 dome.visible=false;dome.renderOrder=-15;dome.name='Aube / transition du ciel';
 dome.frustumCulled=false;dome.userData.noWorldShadow=true;sky.parent.add(dome);
 let photo=false;
 const ready=new T.TextureLoader().loadAsync(new URL(DAWN_PHOTO,import.meta.url).href).then(tex=>{
  if(!alive()){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;tex.repeat.x=-1;tex.offset.x=1;tex.updateMatrix();textures.push(tex);
  dome.material.map=tex;dome.material.toneMapped=false;dome.material.needsUpdate=true;
  dome.rotation.y=DAWN_PHOTO_ROTATION;photo=true;
 }).catch(()=>{});
 function dawnWeather({active,time},camera){
  const solar=veilleSolarState(active,time),t=solar.light;
  dome.position.copy(sky.position);dome.scale.copy(sky.scale).multiplyScalar(.985);
  dome.visible=active;dome.material.opacity=smooth(0,5.2,active?time:0);
  sun.color.copy(oldSun).lerp(sunTint,t*.68);sun.intensity=base+t*.57;
  direction.copy(oldPosition).lerp(rimPosition,t);
  sun.position.copy(sun.target.position).add(direction);
  halo.update(solar,camera);
  if(oldFog){
   scene.fog.color.copy(oldFog).lerp(fogTint,t*.66);
   if(Number.isFinite(oldDensity))scene.fog.density=oldDensity*(1-t*.15);
  }
 }
 dawnWeather.ready=ready;
 dawnWeather.dispose=()=>{halo.dispose();delete sun.userData.pwDynamicDirection;dome.removeFromParent();dome.material.dispose();};
 dawnWeather.haloStats=halo.stats;
 dawnWeather.stats=()=>({photo,active:dome.visible,blend:dome.material.opacity,fogDensity:scene.fog?.density??null});
 return dawnWeather;
}
// Weathered concrete paving sits over the original terrace, never changes its collider.
export function dawnPaving(floor,sample){
 const positions=[],uv=[],colors=[],indices=[];
 for(let row=0;row<8;row++)for(let col=0;col<10;col++){
  const x=106.8+col*1.78+(row%2)*.34,z=-150.30+row*2.15;
  if((col*5+row*7)%23===2)continue;
  const w=1.69-(Math.sin(col*2.4+row)*.038+.043),d=2.06-.05*Math.cos(row*1.7+col);
  const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{
   const px=x+u*w*.5+v*.035*Math.sin(col+row),pz=z+v*d*.5+u*.026*Math.cos(row-col);
   const py=sample(px,pz)+.045;
   return [px,py,pz];
  });
  if(corners.some(([px,,pz])=>px<floor.x1+.3||px>floor.x2-.3||pz<floor.z1+.3||pz>floor.z2-.3))continue;
  const start=positions.length/3,level=.67+.20*(.5+.5*Math.sin(col*4.29+row*2.12));
  for(const [x,y,z] of corners){positions.push(x,y,z);uv.push(x/2.5,-z/2.5);colors.push(level,level*.975,level*.93);}
  indices.push(start,start+1,start+2,start+1,start+3,start+2);
 }
 return {positions,uv,colors,indices,count:indices.length/6};
}
// Cast shell, radial cooling flanges, separate lens seat; shared by the two heads.
const CASE_SECTION=[
 [0,-.50],[.158,-.50],[.23,-.443],[.265,-.35],[.265,-.28],
 [.325,-.282],[.325,-.227],[.267,-.221],[.265,-.15],
 [.335,-.153],[.335,-.101],[.266,-.095],[.268,-.024],
 [.339,-.027],[.339,.029],[.283,.034],[.295,.125],
 [.331,.194],[.345,.314],[.321,.444],[.292,.492],
 [.233,.492],[.214,.399],[.208,.312],[.172,.271],[0,.271],
];
export function createDawnOpticModel(T,compact){
 return new T.LatheGeometry(CASE_SECTION.map(([r,y])=>new T.Vector2(r,y)),compact?16:26);
}
export function renderDawnCradle(T,{x,y,z,geo,mats,inst,box,cyl,beam,mesh,light,compact}){
 const shellId='dawnShell', hullId='dawnHull';
 mats.dawnCeramic=new T.MeshStandardMaterial({color:0xb0a59e,metalness:.34,roughness:.46});
 mats.dawnGraphite=new T.MeshStandardMaterial({color:0x33404d,metalness:.49,roughness:.51});
 mats.dawnBronze=new T.MeshStandardMaterial({color:0xa16f47,metalness:.48,roughness:.58});
 const shape=new T.Shape();
 [[-2.83,-1.15],[-2.25,-2.16],[-1.20,-2.38],[1.20,-2.38],[2.25,-2.16],[2.83,-1.15],[2.83,1.15],[2.25,2.16],[1.20,2.38],[-1.20,2.38],[-2.25,2.16],[-2.83,1.15]].forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();
 const deck=new T.ExtrudeGeometry(shape,{depth:.30,steps:1,bevelEnabled:true,bevelThickness:.062,bevelSize:.038,bevelSegments:1});deck.rotateX(-Math.PI/2);
 geo[shellId]=deck;
 const cheek=new T.Shape();
 [[-.47,0],[.47,0],[.42,.65],[.28,1.23],[-.28,1.23],[-.42,.65]].forEach(([u,v],i)=>i?cheek.lineTo(u,v):cheek.moveTo(u,v));cheek.closePath();
 const hood=new T.ExtrudeGeometry(cheek,{depth:.44,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:1});hood.translate(0,0,-.22);geo[hullId]=hood;
 geo.dawnOptic=createDawnOpticModel(T,compact);
 inst(shellId,'dawnGraphite',x,y+.10,z,1,1.03,1);
 inst(shellId,'dawnBronze',x,y+.38,z,.99,.73,.96);
 inst(shellId,'dawnGraphite',x,y+.60,z,.91,1.15,.88);
 inst(shellId,'dawnCeramic',x,y+.94,z,.84,.72,.83);
 // The standing surface is just above the structural deck; no floor ring.
 cyl(x,y+1.179,z,.94,.06,'dawnGraphite');
 for(const q of [-1,1])for(const s of [-1,1]){
  const bx=x+q*1.86,bz=z+s*1.43;
  cyl(bx,y+.18,bz,.21,.33,'steel');cyl(bx,y+.34,bz,.15,.10,'dawnBronze');
  box(bx,y+.49,bz,.15,.056,.21,q<0?'pink':'blue');
 }
 const volumes=[],projectorMaterials=[];
 for(const q of [-1,1]){
  const bx=x+q*2.10,bz=z-.38,px=x+q*1.83;
  const accent=q<0?'pink':'blue',col=q<0?DAWN_HEADING.rose:DAWN_HEADING.ice;
  inst(hullId,'dawnGraphite',bx,y+.78,bz,1,1,1);
  beam([bx,y+1.23,bz],[bx,y+3.26,bz],.138,'dawnBronze','cyl');
  beam([bx,y+3.20,bz],[px,y+3.84,bz+.19],.165,'dawnGraphite');
  beam([bx+q*.17,y+2.32,bz],[px+q*.11,y+3.83,bz+.18],.091,'steel','cyl');
  const from=new T.Vector3(px,y+3.72,bz+.19),to=new T.Vector3(x,y+2.30,z);
  const mid=to.clone().lerp(from,.5),dir=to.clone().sub(from);
  const m=new T.MeshBasicMaterial({color:col,opacity:.17,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
  projectorMaterials.push(m);
  const volume=mesh(new T.CylinderGeometry(.013,.075,dir.length(),compact?8:16,1,true),m,...mid.toArray());volume.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());volume.visible=false;volumes.push(volume);
  // The emissive glass is recessed within a dark barrel, carried by a fork
  // with structural ends and separate electrical runs. No extra light sources.
  const pol=d=>from.clone().addScaledVector(dir,d);
  beam(pol(-.58).toArray(),pol(.205).toArray(),1.14,'dawnGraphite','dawnOptic');
  const end=pol(.207);
  const seat=mesh(new T.TorusGeometry(.263,.028,8,compact?20:30),mats.dawnBronze,...end.toArray());
  seat.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir);seat.name='Aube / bague optique';
  const inner=mesh(new T.TorusGeometry(.204,.018,6,compact?16:26),mats[accent],...pol(.187).toArray());
  inner.quaternion.copy(seat.quaternion);inner.name='Aube / joint luminescent';
  const glassMat=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.48,metalness:.27,roughness:.21});
  const lens=mesh(new T.SphereGeometry(.184,compact?16:24,12),glassMat,...pol(.145).toArray());
  lens.quaternion.copy(seat.quaternion);lens.scale.z=.31;lens.name='Aube / lentille bombée';
  for(const s of [-1,1]){
   const f=pol(-.163),pivot=[f.x,f.y+.03,f.z+s*.331],elbow=[bx+q*.134,y+2.88,bz+s*.255];
   beam([bx,y+1.23,bz+s*.242],elbow,.092,'dawnGraphite','cyl');
   beam(elbow,pivot,.123,'dawnCeramic','cyl');
   beam([f.x,f.y+.03,f.z+s*.249],pivot,.114,'dawnBronze','cyl');
   beam([bx+q*.14,y+1.31,bz+s*.25],[bx+q*.138,y+2.72,bz+s*.27],.030,'dawnBronze','cyl');
   box(bx,y+1.58,bz+s*.272,.315,.40,.064,'dawnCeramic');
   for(let j=0;j<4;j++)box(bx,y+1.458+j*.073,bz+s*.31,.251,.023,.064,'dark');
  }
  beam([bx,y+1.16,bz+.29],[bx+q*.25,y+1.29,bz+.31],.053,accent,'cyl');
  light(px,y+2.95,bz+.57,col,26,10);
 }
 // Service cover and anchors are fixed to the plinth, not free-standing decoration.
 for(const q of [-1,1]){
  const bx=x+q*1.52;
  box(bx,y+.38,z+2.005,.46,.39,.083,'dawnBronze');
  box(bx,y+.38,z+2.064,.373,.291,.039,'dawnGraphite');
  for(const u of [-1,1])for(const v of [-1,1])
   box(bx+u*.161,y+.38+v*.112,z+2.088,.032,.031,.023,'steel');
  for(let k=0;k<4;k++)box(bx,y+.30+k*.053,z+2.092,.257,.018,.022,'dawnBronze');
  beam([bx,y+.23,z+2.02],[bx+q*.22,y+.18,z+1.92],.032,'dawnBronze','cyl');
 }
 const fasciaSignals=[];
 for(const q of [-1,1]){
  box(x+q*1.89,y+.81,z+2.157,.19,.28,.085,'dawnBronze');
  const color=q<0?DAWN_HEADING.rose:DAWN_HEADING.ice;
  const m=new T.MeshBasicMaterial({color,toneMapped:false,transparent:true,opacity:.08});
  fasciaSignals.push(m);
  const lens=mesh(new T.BoxGeometry(.091,.184,.023),m,x+q*1.89,y+.81,z+2.207);
  lens.name='Aube / témoin de façade';
  for(let k=0;k<4;k++)box(x+q*1.85,y+.45,z+1.94+k*.024,.23,.025,.048,'dawnGraphite');
 }
 light(x+2.1,y+4.12,z+3.37,0xffcb9e,73,17);
 return function updateCradle({active,time}){
  for(const [i,v] of volumes.entries()){
   v.visible=active&&time>.27;
   projectorMaterials[i].opacity=.10+smooth(.4,2.5,time)*.31;
   fasciaSignals[i].opacity=active ? .08+.84*smooth(.42+i*.18,1.45+i*.22,time):.04;
  }
 };
}
