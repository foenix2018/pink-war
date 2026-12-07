import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {merge,limb,loft,ball,armorPanel} from './geo.js';

export const OUTFIT_LOCKERS=Object.freeze({
 id:'outfit-lockers',name:'Réserve des accessoires',action:'Consulter les casiers d’armure',
 x:-9.05,z:8.12,elevation:0,y:0,room:'tenues',radius:1.55,
 categories:['Gants','Casques','Capes','Protections','Kits d’entretien']
});
export const LOCKERS_BYTES=306924;
export function loadAegisLockerKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/tenues.glb.gz',import.meta.url),
  size:LOCKERS_BYTES,names:['tenues-casiers','tenues-bac'],
  finishes:['Graphite','Steel','Blanket','Linen','DarkWalnut']
 },read);
}
const OLD_CRATES=[[-9.8,7.45,1],[-5.6,7.5,.8],[-10,9.9,.8],[-8.4,10,.8],[-6.8,10,.8]];
export function replaceLooseOutfitCrates(primitives,layout){
 let removed=0;
 for(const {material,geometry:g} of primitives){
  if(!g.index||!/^(Acier patiné|Cadres anthracite|Métal brossé|Tissu rose|Papier ivoire|Néon blanc)$/.test(material))continue;
  const p=g.attributes.position,i=g.index,keep=[];
  for(let n=0;n<i.count;n+=3){
   const q=[i.getX(n),i.getX(n+1),i.getX(n+2)];
   if(OLD_CRATES.some(([x,z,s])=>q.every(j=>Math.abs(p.getX(j)-x)<.55*s+.052&&
    p.getY(j)>-.017&&p.getY(j)<.68*s+.065&&p.getZ(j)>z-.375*s-.075&&p.getZ(j)<z+.375*s+.072)))removed++;
   else keep.push(...q);
  }
  if(keep.length!==i.count)g.setIndex(keep);
 }
 const n=layout.colliders.length;
 layout.colliders=layout.colliders.filter(b=>b.kind!=='Tenues de combat'||!OLD_CRATES.some(([x,z])=>Math.abs(b.x-x)<.01&&Math.abs(b.z-z)<.01));
 return{removed,looseColliders:n-layout.colliders.length};
}
export function installOutfitLockers(layout){
 layout.colliders.push({kind:'AEGIS / réserve des accessoires',x:-10.32,z:8.1,hx:.35,hz:2.08,y:0,height:2.49});
 layout.stations.push({...OUTFIT_LOCKERS});
}
export function createOutfitLockerArt(T,materials,{low=false,lockerKit}={}){
 const root=new T.Group();root.name='AEGIS / réserve textile et protections';root.position.set(-10.32,0,8.1);root.rotation.y=Math.PI/2;
 const pools=new Map(),owned=[],geo=[];
 const mat=(color,roughness=.65,metalness=.1)=>{
  const m=new T.MeshStandardMaterial({color,roughness,metalness});owned.push(m);return m;
 };
 const frame=materials.get('Cadres anthracite')||mat(0x282e35,.51,.36);
 const rail=materials.get('Métal brossé')||mat(0x777f8a,.4,.6);
 const rubber=mat(0x2e3336,.88,.0),crate=mat(0x596275,.75,.22),belt=mat(0xad835a,.73,.11);
 const fabric=mat(0x463944,.96),lining=mat(0x79606a,.93),visor=mat(0x172b3a,.23,.55),ceramic=mat(0xa6a7a5,.61,.18);
 const light=new T.MeshBasicMaterial({color:0xbadbe9,toneMapped:false});owned.push(light);
 function add(m,g,x=0,y=0,z=0){if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}g.translate(x,y,z);if(!pools.has(m))pools.set(m,[]);pools.get(m).push(g);}
 function box(m,x,y,z,w,h,d){add(m,new T.BoxGeometry(w,h,d),x,y,z);}
 function round(m,x,y,z,r,h,s=10){add(m,new T.CylinderGeometry(r,r,h,s),x,y,z);}
 function tube(m,a,b,r1,r2=r1){add(m,limb(a,b,r1,r2,low?6:9));}
 const cx=[1.63,.82,0,-.82,-1.63];
 let authored=null;
 if(lockerKit){
  const anchors=[['tenues-casiers',new T.Group()],...cx.map(x=>{const a=new T.Group();a.position.x=x;return ['tenues-bac',a];})];
  root.add(...anchors.map(a=>a[1]));
  try{
   authored=lockerKit.mount(T,root,anchors,{Graphite:frame,Steel:rail,Blanket:rubber,Linen:crate,DarkWalnut:belt},{low});
   for(const mesh of [...root.children])if(mesh.isMesh){
    if(!pools.has(mesh.material))pools.set(mesh.material,[]);
    pools.get(mesh.material).push(mesh.geometry);
    mesh.removeFromParent();
   }
  }catch{/* The existing cabinets and displays are the complete fallback. */}
  finally{for(const [,anchor] of anchors)anchor.removeFromParent();}
 }
 if(!authored){
 // Metal-backed shelving with a real heel space and an open work ledge.
 box(frame,0,1.30,-.263,4.14,2.38,.162);
 for(const x of [-2.025,-1.23,-.41,.41,1.23,2.025]){
  box(frame,x,1.28,.016,.051,2.37,.567);
  box(rail,x,1.29,.306,.045,2.42,.056);
  for(const yy of [.27,2.31])box(belt,x,yy,.335,.072,.15,.021);
 }
 for(const y of [.205,.868,1.54,2.16,2.449]){
  box(rail,0,y,.020,4.11,.043,.639);
  box(frame,0,y+.016,.333,4.12,.071,.032);
 }
 box(frame,0,.112,-.04,4.16,.205,.52);
 box(rail,0,.083,.237,4.11,.084,.085);
 // The five loose crates become the inventory bins: hinged lids with
 // recessed faceplates, carry grips and coded slot labels rather than piles.
 for(const [i,x] of cx.entries()){
  box(crate,x,.506,-.022,.70,.515,.50);
  box(frame,x,.774,-.021,.731,.055,.527);
  for(const s of [-1,1]){
   box(frame,x+s*.289,.515,.241,.065,.51,.048);
   box(rail,x+s*.236,.732,.249,.075,.09,.041);
   box(belt,x+s*.236,.701,.278,.043,.038,.019);
   tube(rail,[x+s*.094,.573,.253],[x+s*.094,.509,.288],.014);
  }
  tube(rubber,[x-.094,.51,.288],[x+.094,.51,.288],.019);
  box(frame,x,.382,.240,.568,.177,.04);
  box(belt,x,.221,.243,.677,.018,.021);
  box(crate,x,1.824,-.145,.676,.367,.223);
  box(frame,x,1.847,-.024,.59,.22,.025); // reserve tray, clear of the display shelf
  box(belt,x-.239,1.87,-.004,.036,.057,.015);
 }
 }
 box(light,0,2.383,.244,3.985,.018,.019);
 // Accessory silhouettes on the inspection shelf, visible at FPS height.
 for(const s of [-1,1]){
  const x=1.63+s*.127,y=1.124;
  add(rubber,ball([0,0,0],[.052,.088,.032],[9,6]),x,y,.125);
  for(let f=0;f<4;f++){
   const k=x+(f-1.5)*.021*s;
   tube(rubber,[k,y+.054,.128],[k+.007*s,y+.128-f*.010,.143],.012,.009);
  }
  tube(rubber,[x-.044*s,y+.012,.125],[x-.079*s,y+.064,.151],.016,.011);
  add(rail,armorPanel([[-.036,-.018],[.038,-.014],[.044,.027],[.013,.044],[-.038,.036]],.014,.004),x,y+.025,.151);
  box(belt,x,y-.061,.155,.091,.045,.02);
 }
 // Helmet on a service stand; face opening, visor gasket, hinges and mounts.
 const h=.82;
 round(rail,h,.923,.081,.099,.055);round(frame,h,1.011,.081,.046,.16);
 const shell=new T.SphereGeometry(.20,low?14:22,low?8:12,0,Math.PI*2,0,Math.PI*.74);shell.scale(1.05,1,.97);
 add(ceramic,shell,h,1.247,.075);
 const glass=new T.SphereGeometry(.201,low?11:17,5,.25,Math.PI-.50,.99,.47);glass.scale(1.03,.82,1.07);
 add(visor,glass,h,1.247,.080);
 for(const s of [-1,1]){
  add(frame,ball([0,0,0],[.065,.071,.059],[8,6]),h+s*.152,1.17,.145);
  box(rail,h+s*.175,1.268,.091,.042,.054,.096);
 }
 // A pleated hanging cape instead of a rigid block, resting above the ledge.
 tube(rail,[-.27,1.451,-.039],[.27,1.451,-.039],.017);
 const cloth=new T.PlaneGeometry(1,1,16,10);const p=cloth.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=.5-p.getY(i);
  p.setXYZ(i,u*(.35+.19*v),1.441-v*.528+.018*Math.cos(u*11)*v,.039+.035*Math.cos(u*32+v*1.1)+v*.056);
 }
 cloth.computeVertexNormals();fabric.side=T.DoubleSide;add(fabric,cloth);
 for(const s of [-1,1])box(lining,s*.144,1.405,.085,.047,.075,.031);
 // Two removable protection inserts and a lined maintenance tool tray.
 for(const [i,x] of [-.978,-.681].entries()){
  const p=armorPanel([[-.121,-.106],[.100,-.102],[.139,-.04],[.104,.124],[-.073,.143],[-.134,.034]],.029,.024);
  p.rotateZ(i?.20:-.18).rotateX(-.29);add(ceramic,p,x,1.083,.113);
  box(rubber,x,.939,.094,.22,.094,.174);
 }
 box(rubber,-1.63,.925,.055,.625,.075,.378);
 for(const [i,x] of [-1.828,-1.636,-1.444].entries()){
  tube(rail,[x,.992,.197],[x,.992,-.033],.027,.023);
  tube(i===1?belt:frame,[x,.993,.191],[x,.993,.081],.031,.029);
  round(rail,x,.992,-.044,.033,.039,8);
 }
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=96;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#192532';ctx.fillRect(0,0,640,96);
 for(const [i,label] of OUTFIT_LOCKERS.categories.entries()){
  const x=i*128;ctx.fillStyle=i%2?'#30718b':'#9a634e';ctx.fillRect(x+4,5,120,7);
  ctx.fillStyle='#dcf0fa';ctx.font='bold 17px sans-serif';ctx.textAlign='center';
  const lines=label.toUpperCase().split(' ');lines.forEach((v,j)=>ctx.fillText(v,x+64,47+j*21,118));
  ctx.font='12px monospace';if(lines.length===1)ctx.fillText('AEGIS · 0'+(i+1),x+64,75);
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const label=new T.MeshBasicMaterial({map:tex,toneMapped:false});owned.push(label);
 for(const [i,x] of cx.entries()){
  const g=new T.PlaneGeometry(.536,.153),uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+.012+.976*uv.getX(j))/5);
  add(label,g,x,.386,.261);
 }
 let triangles=0;
 for(const [m,items] of pools){
  const g=merge(items);items.forEach(q=>q.dispose());geo.push(g);triangles+=g.attributes.position.count/3;
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 return{root,snapshot:()=>({cases:5,blender:authored?{assemblies:authored.assemblies,batches:authored.batches}:null,displayed:OUTFIT_LOCKERS.categories,dedicatedStation:OUTFIT_LOCKERS.id,draws:root.children.length,triangles}),
  dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());tex.dispose();}};
}
