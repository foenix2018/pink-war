import {mountRoofMachines,filmFacadeServiceBays} from './m20-film-hard-surface.js?v=modeles-1';
import {createFilmSurfacePack,dressMorningRoofs} from './m20-film-detail.js?v=hd-1';
import {metricUvs} from './m19bis-front-materials.js';
import {campaignPolishedTrim} from './campaign-polished-trim.js';
import {attachMorningContacts} from './m20-morning-contact.js';
import {renderMorningRepairs,renderDawnServiceGarden,morningCraneFootings} from './m20-morning-repair.js';
import {VEILLE_SUN,attachVeilleSolarHalo} from './m20-solar-halo.js';
import {attachCloudFallback,placeSkyDome} from './campaign-cloud-sky.js';
import {morningFacadeTier,planMorningFacade,facadePose,facadeGlassGeometry} from './m20-morning-facades.js?v=hd-1';
import {buildMorningFixtures} from './m20-morning-roof-fixtures.js?v=modeles-1';
import {mountMorningPavers} from './m20-morning-roof.js?v=hd-1';
import {loadCrowdPack} from './campaign-crowd.js';
import {dawnBuildingPlan,morningTowerGeometry} from './m20-dawn-buildings.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {Assembly,matrix} from './geo.js';
import {solveChain} from './hero-posing.js';
import {ease} from './m20-post-credits-rules.js';
import {DAWN_PHOTO,DAWN_PHOTO_ROTATION} from './m20-dawn-cradle.js?v=soleil-20';
import {installPinkWarsSoldier} from './level2-player.js';
export const MORNING_DURATION=45.4;
export const MORNING_CREDITS_END=54.8;
export const MORNING_LINES=Object.freeze([
 {at:6,to:9.4,who:'LYLU',text:'Tu crois qu’elles ont eu peur ?'},
 {at:10.15,to:12.4,who:'GHJU',text:'Oui.'},
 {at:13.05,to:16.5,who:'LYLU',text:'Alors pourquoi elles l’ont fait ?'},
 {at:17.1,to:22.45,who:'GHJU',text:'Parce qu’elles nous aimaient davantage qu’elles n’avaient peur.'},
 {at:30.55,to:35.5,who:'LYLU',text:'J’aurais juste voulu leur dire merci une dernière fois.'},
 {at:36.55,to:40.6,who:'GHJU',text:'Peut-être qu’elles nous ont entendus.'}
]);
const rand=i=>{const f=Math.sin(i*12.463+2.831)*56754.984;return f-Math.floor(f);};
export function morningAt(t){
 const city=t<MORNING_DURATION,credit=t>=MORNING_DURATION,up=ease(37.8,MORNING_DURATION,t);
 return {city,credit,signal:city&&t>3.9&&t<12,dialogue:MORNING_LINES.find(l=>t>=l.at&&t<l.to)||null,
  black:Math.max(1-ease(.50,2.4,t),ease(42.4,MORNING_DURATION,t)),title:credit&&t>=46.3&&t<53.8,done:t>=MORNING_CREDITS_END,
  retract:up};
}
export function createFirstMorning(T,{compact=false,reduced=false,gear={},detail=null,onDispose=()=>{}}={}){
 const scene=new T.Scene();scene.background=new T.Color(0xdcafae);scene.fog=new T.FogExp2(0xc9a7ad,.006);applyExteriorAtmosphere(T,scene,'epilogue');
 const out=new T.Group();scene.add(out);out.name='Vesper / la ville blessée mais vivante';
 const hd=detail||createFilmSurfacePack(T,{compact});
 const mats=[],geo=[],tex=[],a=new Assembly(),unit=new T.BoxGeometry(1,1,1);geo.push(unit);
 const std=(color,roughness=.74,metalness=.13)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});mats.push(m);return m;};
 const basic=(color,other={})=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,...other});mats.push(m);return m;};
 const tier=[0x495061,0x645e69,0x677381,0x5b6573,0x848286,0x7d7776,0x546c74].map(c=>std(c)), concrete=std(0x67727b), steel=std(0x849194,.58,.45), plank=std(0x7d6654), asphalt=std(0x414953), grass=std(0x5d745b), glaz=std(0x26374d,.39,.43), shade=std(0x3f4a54);
 const bright=basic(0xddbb8c), glimmer=basic(0xd0a6a0), coral=basic(0xd69b9c), silver=std(0xb3ada2), palette=[bright,glimmer,coral];
 const textured=new Set([...tier,concrete,asphalt]);
 for(const m of textured)hd.apply(m,{strength:m===asphalt?.47:.36});
 const box=(m,x,y,z,w,h,d,r=0)=>{
  const t=matrix([x,y,z],[0,r,0],[w,h,d]);
  if(!textured.has(m)){a.add(unit,m,t,false);return;}
  const g=metricUvs(unit,t,m===asphalt?1.95:2.55);a.add(g,m,null,false);g.dispose();
 };
 // Rooftop, parapet and mended handrail: the camera never reuses the N20 battlefield.
 box(concrete,0,-.31,1.30,11.8,.61,10.8);box(shade,0,-.755,1.30,12.2,.30,11.2);box(tier[0],0,-18,1.30,11.26,34.8,10.2);
 const roof=mountMorningPavers(T,out,hd);
 box(concrete,0,.24,-3.78,11.8,.44,.47);
 for(const q of [-1,1])box(concrete,q*5.74,.22,1.52,.40,.43,10.9);
 const hardware={steel,shade,coat:std(0x5b6568,.69,.38),worn:std(0x75685e,.82,.22),
  aluminum:std(0xa6a7a5,.52,.57),black:std(0x272d31,.87,.09),copper:std(0x996c49,.56,.47)};
 const roofFixtures=buildMorningFixtures(hardware,box,{includeVents:false});
 const roofMachines=mountRoofMachines(T,out,{compact,mats:hardware});
 roofFixtures.vents=roofMachines.units;
 const panes=[
  std(0x32465a,.51,.28),std(0x617687,.42,.27),std(0x414d5e,.48,.29),
  std(0xa49686,.58,.10),
 ];
 const glassProbe=campaignPolishedTrim(T,'instrument',{compact}).envMap;
 for(const p of [glaz,...panes.slice(0,3)]){p.envMap=glassProbe;p.envMapIntensity=.46;p.roughness*=.79;}
 panes[3].emissive.setHex(0x916a4b);panes[3].emissiveIntensity=.20;
 const warmGlass=basic(0xdac29d);
 const faceTrim=[std(0x827f7b,.83,.08),std(0x5d6570,.68,.32),shade];
 let detailedFacades=0,facadePanes=0,serviceBays=0;const workSites=[],blocks=[],roofSites=[];
 // Facades step towards the foreground and dense windows only near the visible axis.
 box(asphalt,0,-37,-149,526,.30,319);box(concrete,0,-36.79,-30,391,.18,12.0);
 for(let j=0;j<11;j++)box(tier[0],-208+j*41,-36.62,-129,7,.16,220);
 for(let ix=0;ix<15;ix++)for(let iz=0;iz<(compact?9:11);iz++){
  const i=iz*15+ix,x=(ix-7)*24+(rand(i+9)-.5)*7,z=-20-iz*24-(rand(i+17)*4);
  const h=7+rand(i+730)*38+Math.max(0,iz-2)*1.4,w=7+rand(i+9)*9,d=8+rand(i+13)*7,top=-36.8+h;
  if(ix===7&&iz<2)continue;
  const wall=tier[i%tier.length],baseY=-36.8+h*.5;
  const authored=iz<3&&ix>1&&ix<13&&h>8,form=authored?dawnBuildingPlan(i,x,z,w,d,top):null;
  if(form){
   const raw=morningTowerGeometry(T,form),g=metricUvs(raw,null,2.55);a.add(g,wall,undefined,false);raw.dispose();g.dispose();
  }else box(wall,x,baseY,z,w,h,d);
  const ledge=form?form.at(top):{x,z,w,d};
  blocks.push({x,z,w:w+1.4,d:d+1.4});
  roofSites.push({row:iz,col:ix,i,top,at:form?form.at:()=>({x,z,w,d}),service:i%3!==0});
  if((iz===1&&(ix===6||ix===8))||(iz===2&&ix===5))
   workSites.push({x,z,w,d,top,at:form?form.at:()=>({x,z,w,d})});
  if(i%3!==0){
   box(tier[(i+2)%tier.length],ledge.x+ledge.w*.1,top+2.15,ledge.z-ledge.d*.08,ledge.w*.62,4.2,ledge.d*.58);
   box(concrete,ledge.x,top+.15,ledge.z,ledge.w+.45,.33,ledge.d+.45);
  }
  if(i%4===0){box(steel,ledge.x+ledge.w*.31,top+3,ledge.z-ledge.d*.27,.17,6.0,.17);box(steel,ledge.x+ledge.w*.31,top+4.2,ledge.z-ledge.d*.27,1.9,.12,.20);}
  const level=morningFacadeTier(iz,ix),stories=Math.min(compact?6:9,Math.floor(h/3.3));
  if(level&&stories){
   const at=form?form.at:()=>({x,z,w,d}),kit=planMorningFacade({i,at,top,stories,detail:level});
   for(const p of kit.surround){
    const t=facadePose(at,p);a.add(unit,faceTrim[p.tone],matrix(t.pos,t.rot,t.scale),false);
   }
   for(let n=0;n<panes.length;n++){
    const selected=kit.panes.filter(p=>p.tone===n);
    if(selected.length){
     const g=facadeGlassGeometry(T,at,selected);a.add(g,panes[n],undefined,false);g.dispose();
    }
   }
   // The front service housing is fixed to the roof, with no free-floating lights.
   for(const p of kit.rooftop)box(faceTrim[p.tone],p.x,p.y,p.z,p.w,p.h,p.d);
   serviceBays+=filmFacadeServiceBays({row:iz,col:ix,i},at,top,stories,facadePose,(mark,t)=>{
    const material={trim:faceTrim[0],glass:panes[1],joint:faceTrim[2],metal:hardware.aluminum,light:warmGlass}[mark];
    a.add(unit,material,matrix(t.pos,t.rot,t.scale),false);
   });
   detailedFacades++;facadePanes+=kit.panes.length;
  }else if(iz<6)for(let k=0;k<stories;k++){
   const y=top-1.6-k*3.35,p=form?form.at(y):{x,z,w,d};
   const frontAt=h=>{const f=form?form.at(h):p;return f.z+f.d*.5;};
   const f=frontAt(y),angle=Math.atan2(frontAt(y+.37)-frontAt(y-.37),.74);
   const band=(m,xx,yy,off,ww,hh,depth)=>a.add(unit,m,matrix([xx,yy,frontAt(yy)+off],[angle,0,0],[ww,hh,depth]),false);
   band(glaz,p.x,y,.022,p.w*.85,.74,.056);
   for(let c=0;c<5;c++)if(rand(2+i*70+k*5+c)>.46){
    band(palette[(i+k+c)%3],p.x+(c-2)*p.w*.159,y+.025,.058,p.w*.104,.32,.022);
   }
   if(k%2===0){box(wall,p.x-p.w*.49,y-.44,f,p.w*.10,.27,.25);box(wall,p.x+p.w*.49,y-.44,f,p.w*.10,.27,.25);}
  }
 }
 // Interrupted rooflines and works on two adjacent blocks give the skyline a human scale.
 const copper=std(0x7b6954,.73,.32),warm=std(0x9b8064,.80,.24),mesh=std(0x526a66,.67,.26);
 const beam=(m,a0,b0,r)=>a.limb(m,a0,b0,r,r,false);
 const repairs=renderMorningRepairs(workSites,{box,beam,compact,mat:{shade,plank,steel,cloth:mesh,weathered:copper}});
 const footings=morningCraneFootings(blocks,[[-39,-86,43,24],[35,-145,50,34]]);
 for(const [x,z,height,boom] of footings){
  const feet=-36.61,y=feet+height;
  box(concrete,x,feet+.18,z+.42,2.4,.36,2.5);
  for(const q of [-1,1])box(shade,x+q*.58,feet+.38,z+.42,.36,.15,1.4);
  for(const q of [-1,1]){
   const xx=x+q*.42;beam(warm,[xx,feet,z],[xx,y,z],.085);
   beam(warm,[xx,feet,z+.84],[xx,y,z+.84],.085);
  }
  for(let k=0;k<height/2;k++){
   const h=feet+k*2;
   beam(copper,[x-.41,h,z+.86],[x+.43,h+1.91,z+.86],.043);
   beam(copper,[x-.42,h,z],[x+.43,h,z],.042);
  }
  beam(warm,[x-4,y+.1,z+.41],[x+boom,y+.1,z+.41],.095);
  beam(warm,[x,y+3.1,z+.41],[x+boom*.88,y+.12,z+.41],.045);
  beam(warm,[x,y+3.1,z+.41],[x-3.85,y+.1,z+.41],.053);
  beam(steel,[x+boom*.61,y,z+.41],[x+boom*.61,y-5.8,z+.41],.021);
  box(shade,x-3.8,y+.23,z+.41,1.30,.64,.79);
 }
 // The front service terrace shows ordinary work and a small lit pedestrian path.
 box(concrete,6.85,-5.22,-16.55,9.5,.44,6.0);box(tier[2],6.85,-21.38,-16.55,9.18,32.1,5.8);
 box(grass,8.52,-4.99,-17.4,2.72,.05,2.72);box(plank,4.48,-4.96,-17.4,1.14,.074,2.70);
 box(steel,6.85,-4.52,-19.49,9.55,.09,.078);
 for(let i=0;i<6;i++)box(steel,2.15+i*1.89,-4.74,-19.49,.045,.47,.050);
 const solar=std(0x385569,.28,.37);solar.envMap=glassProbe;solar.envMapIntensity=.56;
 const rooftopHD=dressMorningRoofs(roofSites,box,{frame:steel,solar,black:shade,gravel:concrete});
 const plants=renderDawnServiceGarden({box,beam,compact,mat:{shade,concrete,soil:std(0x443930,.98,0),
  leaf:std(0x6a814e,.86,.02),dry:std(0x938256,.89,.02),pale:std(0x83945d,.81,.02)}});
 a.build(out);for(const q of a.items)q.geometry.dispose();geo.push(...a.meshes.map(o=>o.geometry));
 const rim=new T.HemisphereLight(0xf4e7df,0x879db6,1.37);scene.add(rim);
 const sun=new T.DirectionalLight(0xffdbac,2.81);sun.position.fromArray(VEILLE_SUN);scene.add(sun);
 // The sky backlights the roof. A soft local return from the opposite
 // façades gives the two silhouettes readable materials without moving the sun.
 const roofBounce=new T.PointLight(0xd9e7f2,19,7.8,2);
 roofBounce.position.set(1.42,3.2,1.10);scene.add(roofBounce);
 const solarHalo=attachVeilleSolarHalo(T,{root:scene,sun,compact});
 const roofContacts=attachMorningContacts(T,scene);
 const sky=new T.Mesh(new T.SphereGeometry(325,32,14),basic(0xffffff,{side:T.BackSide,depthWrite:false,fog:false}));geo.push(sky.geometry);sky.renderOrder=-50;sky.visible=false;sky.frustumCulled=false;scene.add(sky);
 const clouds=attachCloudFallback(T,scene,'epilogue',{low:compact,light:sun.position.toArray()});applyExteriorAtmosphere(T,scene,'epilogue',{sky,photo:true});
 let disposed=false,photo=false,players=[],t=0,st=morningAt(0);
 const photoReady=new T.TextureLoader().loadAsync(new URL(DAWN_PHOTO,import.meta.url).href).then(photoMap=>{
  if(disposed){photoMap.dispose();return;}
  photoMap.colorSpace=T.SRGBColorSpace;photoMap.repeat.x=-1;photoMap.offset.x=1;photoMap.updateMatrix();tex.push(photoMap);
  clouds.dispose();sky.material.map=photoMap;sky.material.needsUpdate=true;sky.rotation.y=DAWN_PHOTO_ROTATION;sky.visible=true;photo=true;
 }).catch(()=>{});
 const actors=Promise.all(['ghju','lylu'].map(async id=>{
  const g=await installPinkWarsSoldier(T,scene,id);
  await Promise.all([g.model.shadowUnit.gear.ready,g.model.shadowUnit.suit.ready]);
  if(disposed){g.dispose();return null;}
  g.model.setLevel(gear[id]||1);g.model.gun.visible=false;
  g.model.root.visible=true;g.model.root.name='Vesper / '+id.toUpperCase();return g;
 })).then(xs=>players=xs.filter(Boolean)).catch(()=>{});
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
  t=Math.min(MORNING_CREDITS_END,t+Math.max(0,dt||0));st=morningAt(t);
  const close=ease(4,17,t),wide=reduced?0:st.retract, angle=reduced?.28:.58-close*1.43+.75*ease(32.4,36,t)+wide*.38;
  const eye=[Math.sin(angle)*(3.76-close*.83)+5.2*wide,1.62+wide*4.4,2.52-close*.92+wide*6.92];
  if(camera){camera.position.fromArray(eye);camera.fov=45+wide*6;camera.lookAt(wide*.75,1.38-wide*1.35,-1.80-wide*6.2);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);if(sky.visible)placeSkyDome(sky,camera);solarHalo.update({haze:st.city?.83:0,core:st.city?.82:0},camera);}
  const contact=ease(35.4,37.4,t)*(1-ease(40.9,42.4,t)),regard=ease(7.5,14,t)*(1-ease(21.3,25.9,t));
  for(const [i,p] of players.entries()){
   const m=p.model,s=i?1:-1;const root=m.root;
   root.visible=st.city;root.position.set(s*(.55-contact*.095),.071,-1.68+i*.034);root.rotation.y=-s*.29*regard;
   m.animate(t,false,0,0,0,Math.max(dt,.017),{unarmed:true});m.gun.visible=false;if(m.freeHand)m.freeHand.visible=false;
   m.actor?.bone('Head')?.rotateY(s*(.26*regard-.12*contact));
   m.actor?.bone('Head')?.rotateX(.10*ease(25,31,t));
   if(i===0&&contact>.003&&m.arms?.[1]){
    const arm=m.arms[1];root.updateMatrixWorld(true);
    const wrist=arm.hand.getWorldPosition(new T.Vector3()).lerp(new T.Vector3(.276,1.44,-1.521),contact);
    solveChain(arm.upper,arm.fore,arm.hand,wrist,new T.Vector3(-.14,1.48,-1.33));root.updateMatrixWorld(true);
   }
   m.actor?.skeleton?.update();
  }
  roofContacts.update(camera,players);
  for(const {root,i} of vehicles){
   const f=((t*(4.4+i*.62)+i*49.97)%238)-119;
   root.position.set(i%2?-f:f,3.4+i*3.8,-60-i*15.3);root.rotation.y=i%2?Math.PI:0;
  }
  for(const {root,bones:b,i,hip} of children){
   root.visible=st.city;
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
 return {scene,ready:Promise.all([actors,photoReady,childReady]),tick,stats:()=>({time:t,actors:players.length,photo,traffic:vehicles.length,children:children.length,roofTiles:roof.tiles,roofTriangles:roof.triangles,roofFixtures,machines:{units:roofMachines.units,parts:roofMachines.pieces,batches:roofMachines.batches},serviceBays,rooftopHD,textureSize:hd.size,detailedFacades,facadePanes,repairs,cranes:footings.length,plants,city:st.city,credits:st.credit,done:st.done}),dispose(){
  disposed=true;roofContacts.dispose();solarHalo.dispose();clouds.dispose();roof.dispose();roofMachines.dispose();if(!detail)hd.dispose();releaseChildren();players.forEach(g=>g.dispose());for(const g of geo)g.dispose();for(const m of mats)m.dispose();for(const x of tex)x.dispose();onDispose();
 }};
}
