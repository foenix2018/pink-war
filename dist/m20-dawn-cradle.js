export const DAWN_HEADING=Object.freeze({elevation:12,rose:0xff7cac,ice:0x79dfff});
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export function dawnShot(time){
 const open=smooth(0,8.5,time);
 return {x:7.5+open*2.7,y:3.85+open*1.35,z:9.6-open*.95,target:2.08+open*.40,fov:46+open*5};
}
export function attachDawnWeather(T,{sky,scene,sun,textures,compact}){
 const c=document.createElement('canvas');c.width=compact?512:1024;c.height=compact?256:512;
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,c.height);
 for(const [u,color] of [[0,'#1b2b4a'],[.25,'#355579'],[.43,'#977c97'],[.493,'#f5ba88'],[.54,'#ffe0af'],[.61,'#bf8e72'],[1,'#433c57']])g.addColorStop(u,color);
 ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
 const dawn=new T.CanvasTexture(c);dawn.colorSpace=T.SRGBColorSpace;textures.push(dawn);
 const oldFog=scene.fog?.color.clone(),fogTint=new T.Color(0xb89994);
 const oldSun=sun.color.clone(),sunTint=new T.Color(0xffcc9d),base=sun.intensity;
 // One additional sphere draws behind solid world geometry and before the glass/FX.
 const dome=new T.Mesh(sky.geometry,new T.MeshBasicMaterial({map:dawn,side:T.BackSide,transparent:true,
  opacity:0,depthWrite:false,depthTest:true,fog:false,toneMapped:sky.material.toneMapped}));
 dome.position.copy(sky.position);dome.scale.setScalar(.985);
 dome.visible=false;dome.renderOrder=-15;dome.name='Aube / transition du ciel';
 sky.parent.add(dome);
 return function dawnWeather({active,time}){
  const t=active?smooth(0,6.2,time):0;
  dome.visible=active;dome.material.opacity=smooth(0,3.8,active?time:0);
  sun.color.copy(oldSun).lerp(sunTint,t*.68);sun.intensity=base+t*.66;
  if(oldFog)scene.fog.color.copy(oldFog).lerp(fogTint,t*.75);
 };
}
export function renderDawnCradle(T,{x,y,z,geo,mats,inst,box,cyl,beam,mesh,sign,light,compact}){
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
 geo.dawnCollar=new T.TorusGeometry(.24,.041,6,compact?12:20);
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
  const holder=mesh(new T.CylinderGeometry(.29,.33,.41,12),mats.dawnCeramic,...from.toArray());holder.quaternion.copy(volume.quaternion);holder.name='Projecteur optique / lentille';
  const cap=from.clone().addScaledVector(dir,.23);
  const eye=mesh(new T.SphereGeometry(.133,10,7),mats[accent],...cap.toArray());eye.scale.set(1,.75,.80);
  const a=from.clone().addScaledVector(dir,.17);
  const ring=mesh(new T.TorusGeometry(.215,.054,7,16),mats.dawnBronze,...a.toArray());ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir);
  beam([bx,y+1.16,bz+.29],[bx+q*.25,y+1.29,bz+.31],.053,accent,'cyl');
  light(px,y+2.95,bz+.57,col,26,10);
 }
 // The nameplate and paired diffusers are bolted to the outside of the actual plinth.
 box(x,y+.78,z+2.03,4.04,.58,.26,'dawnGraphite');
 sign('AUBE NOUVELLE',x,y+.78,z+2.198,3.40,.41,'#ffe0bd',{sub:'AEGIS / DERNIER SIGNAL',family:'aegis',mounted:true});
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
