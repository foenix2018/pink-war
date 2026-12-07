import {loadAegisAssemblyKit} from './aegis-workshop-blender.js?v=assembly-1';
import {finishMaterial} from './aegis-material-finishes.js';
import {merge,limb,loft,ball} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';
import {canteenMenu,CANTEEN_COUNTER} from './aegis-canteen-service.js';

export const CANTEEN_BYTES=255432;
export const KITCHEN_UNITS=Object.freeze([[13.32,1.38],[15.51,2.77],[18.54,2.93],[21.5,2.73],[23.53,.92]].map(Object.freeze));
export function loadAegisCanteenKit(read){
 return loadAegisAssemblyKit({
  url:new URL('./assets/aegis-blender/refectoire.glb.gz',import.meta.url),
  size:CANTEEN_BYTES,names:['canteen-counter','canteen-wash','canteen-table'],
  finishes:['Graphite','Steel','Blanket','Linen','Walnut']
 },read);
}
export function createCanteenArt(T,materials,floor,{low=false,finishes,canteenKit}={}){
 const root=new T.Group();root.name='AEGIS / cuisine collective';root.position.set(0,floor,CANTEEN_COUNTER.z);
 const own=[],geo=[],pool=new Map();
 function mat(color,roughness=.7,metalness=.1,props={}){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,...props});own.push(m);return m;
 }
 const steel=materials.get('Métal brossé')||mat(0x9ca6a8,.44,.61);
 const dark=materials.get('Cadres anthracite')||mat(0x26373b,.67,.40);
 const tile=mat(0x688078,.67,.05),apron=mat(0x506660,.69,.36),ivory=mat(0xbcb2a0,.67,.04);
 const copper=mat(0xb48257,.50,.63),wood=mat(0x795b43,.82),rubber=mat(0x272d2c,.85);
 if(finishes){
  tile.color.setHex(0x83a497);wood.color.setHex(0xc4ac94);
  finishMaterial(tile,finishes,'enamel');finishMaterial(ivory,finishes,'enamel');finishMaterial(wood,finishes,'walnut');
  // Powder-coated steel fronts, not the same finish as the stainless worktop.
  apron.color.setHex(0x748681);apron.map=steel.map;apron.roughness=.69;apron.metalness=.22;
 }
 const broth=mat(0xa67642,.73),bread=mat(0xc39561,.91,.01);
 const glass=mat(0xa6c8c0,.25,.13,{transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 const live=mat(0x84e8c3,.58,.04,{emissive:0x84e8c3,emissiveIntensity:1.4});
 const vanes=low?8:13;
 function add(m,g,x=0,y=0,z=0){
  if(g.index){const n=g.toNonIndexed();g.dispose();g=n;}g.translate(x,y,z);
  if(!pool.has(m))pool.set(m,[]);pool.get(m).push(g);
 }
 const box=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d),x,y,z);
 const tube=(m,a,b,r1,r2=r1)=>add(m,limb(a,b,r1,r2,vanes));
 const pipe=(m,points,r)=>add(m,domesticLine(T,points,r,{low}));
 const disk=(m,x,y,z,r,h,top=r)=>add(m,new T.CylinderGeometry(top,r,h,vanes),x,y,z);
 const block=(x,z,w,d)=>{
  for(const s of [-1,1])for(const e of [-1,1]){
   disk(dark,x+s*w*.42,.044,z+e*d*.33,.064,.073);
   tube(steel,[x+s*w*.42,.07,z+e*d*.33],[x+s*w*.42,.24,z+e*d*.33],.035);
  }
  box(dark,x,.21,z,w-.08,.09,d-.03);
  box(apron,x,.61,z,w,.73,d-.055);
  box(steel,x,1.00,z,w+.035,.077,d);
  box(dark,x,.944,z+d/2-.022,w+.020,.057,.033);
 };
 function drawer(x,y,z,w,h){
  box(dark,x,y,z,w,h,.032);box(steel,x,y,z+.024,w-.04,h-.035,.039);
  tube(rubber,[x-w*.20,y+.055,z+.052],[x+w*.20,y+.055,z+.052],.017);
 }
 function pot(x,y,z,r,height){
  add(steel,loft([[0,r*.78,r*.78],[.035,r,r],[height,r,r],[height+.024,r*1.03,r*1.03]],vanes),x,y,z);
  disk(dark,x,y+height+.03,z,r*1.03,.026);disk(steel,x,y+height+.052,z,r*.84,.034,r*.69);
  tube(rubber,[x-.052,y+height+.087,z],[x+.052,y+height+.087,z],.017);
  for(const s of [-1,1]){
   tube(steel,[x+s*r*.94,y+height*.68,z-.075],[x+s*(r+.09),y+height*.68,z-.075],.014);
   tube(steel,[x+s*(r+.09),y+height*.68,z-.075],[x+s*(r+.09),y+height*.68,z+.075],.017);
   tube(steel,[x+s*(r+.09),y+height*.68,z+.075],[x+s*r*.94,y+height*.68,z+.075],.014);
  }
 }
 let kitchenBlender=null;
 if(canteenKit){
  const anchors=KITCHEN_UNITS.map(([x,w])=>{
   const a=new T.Group();a.position.x=x;if(x!==21.5)a.scale.x=w/1.38;root.add(a);
   return[x===21.5?'canteen-wash':'canteen-counter',a];
  });
  try{
   kitchenBlender=canteenKit.mount(T,root,anchors,{Graphite:dark,Steel:steel,Blanket:apron,Linen:ivory},{low});
   for(const mesh of [...root.children])if(mesh.isMesh){
    if(!pool.has(mesh.material))pool.set(mesh.material,[]);
    pool.get(mesh.material).push(mesh.geometry);
    mesh.removeFromParent();
   }
  }catch{/* keep original cabinets and sinks */}
  finally{for(const [,node] of anchors)node.removeFromParent();}
 }
 // The washable backsplash follows the wall rather than standing in the aisle.
 box(dark,18.19,1.314,-1.046,11.86,.753,.043);
 for(let row=0;row<3;row++)for(let i=0;i<32;i++)
  add(tile,new T.PlaneGeometry(.362,.231),12.453+i*.37,1.065+row*.239,-1.020);
 for(const y of [.945,1.684])box(steel,18.188,y,-1.020,11.87,.031,.034);
 const hot=[14.55,15.46,16.37],pans=[17.86,18.55,19.24];
 // Left to right: clean trays, cooker, serving pass, wash/water, return.
 if(!kitchenBlender){
 for(const [x,w] of KITCHEN_UNITS)block(x,0,w,.92);
 for(const x of [13.32,14.83,16.16,17.63,19.19,20.78,22.17,23.53])drawer(x,.66,.439,x===23.53?.70:1.12,.59);
 }
 for(const x of hot){
  disk(dark,x,1.05,-.03,.339,.038);
  disk(copper,x,1.075,-.03,.274,.021);
  pot(x,1.085,-.03,.259,x===15.46?.36:.28);
  disk(steel,x,.901,.448,.044,.023);
  box(live,x+.109,.884,.463,.028,.018,.012);
 }
 // Slotted extraction lips, tapered canopy and plumbing anchored into the wall.
 box(dark,15.5,2.56,-.11,3.54,.20,.89);
 add(steel,loft([[-.17,1.74,.44],[-.12,1.72,.44],[.15,1.47,.31],[.20,1.37,.26]],8).rotateY(Math.PI/8),15.5,2.46,-.105);
 box(steel,15.5,2.383,.293,3.45,.102,.056);
 for(let i=0;i<15;i++)box(dark,14.02+i*.21,2.38,.323,.114,.028,.014);
 for(const x of [14.68,16.18]){
  tube(dark,[x,2.62,-.13],[x,2.98,-.13],.19);
  pipe(steel,[[x,2.88,-.13],[x,3.08,-.13],[x,3.14,-.38],[x,3.14,-1.23]],.144);
  disk(steel,x,2.768,-.13,.185,.049);
 }
 // Wash bench: inset bowls on top of sealed units, with real faucets and a stack of enamel cups.
 if(!kitchenBlender)for(const x of [20.84,21.84]){
  box(dark,x,1.041,.048,.654,.018,.524);
  for(const s of [-1,1]){
   box(steel,x+s*.31,1.057,.05,.043,.039,.538);
   box(steel,x,1.057,.05+s*.254,.656,.035,.038);
  }
  const b=x+.191;
  pipe(copper,[[b,1.041,-.235],[b,1.20,-.235],[b,1.388,-.228],[b,1.467,-.155],[b,1.466,-.054],[b,1.406,-.014]],.026);
  disk(steel,b,1.061,-.233,.05,.043);box(rubber,b+.079,1.15,-.211,.126,.024,.036);
 }
 const supply=[[22.6,1.037,-.40],[22.6,1.15,-.52],[22.6,1.33,-.70],[22.6,1.50,-.978],[22.6,2.06,-.978],[22.75,2.14,-.978],[23.53,2.14,-.978]];
 pipe(copper,supply,.041);
 for(const y of [1.71,1.976])box(steel,22.6,y,-1.018,.14,.037,.119);
 box(steel,23.53,2.14,-1.029,.184,.174,.14);
 tube(copper,[23.53,2.14,-.979],[23.53,2.14,-1.116],.051);
 for(let i=0;i<5;i++)disk(ivory,22.72,1.065+i*.034,-.023,.113,.038,.128);
 // Hot pass: distinct portions in trays, removable sneeze shield, steel rail.
 for(const x of pans){
  box(dark,x,1.043,.03,.601,.024,.47);box(steel,x,1.056,.03,.558,.029,.43);box(broth,x,1.077,.03,.471,.016,.335);
  for(const o of [-.11,.03,.13])add(ivory,ball([0,0,0],[.032,.014,.025],[6,4]),x+o,1.093,.037+o*.26);
  tube(steel,[x-.12,1.087,-.092],[x+.09,1.115,-.18],.016);
 }
 for(const x of [17.36,19.75]){
  tube(steel,[x,1.035,-.26],[x,1.51,-.26],.027);
  tube(steel,[x,1.51,-.26],[x,1.60,.203],.021);
  box(dark,x,1.053,-.26,.105,.034,.105);
 }
 box(steel,18.555,1.604,.207,2.433,.035,.049);
 add(glass,new T.PlaneGeometry(2.40,.352).rotateX(-.29),18.555,1.420,.197);
 for(let i=0;i<7;i++){
  const y=1.061+i*.026;box(i%2?steel:dark,13.32,y,-.066,.595,.029,.414);
  box(steel,13.32,y,.144,.614,.016,.035);
 }
 for(let i=0;i<6;i++)add(bread,ball([0,0,0],[.091,.066,.136],[8,5]),19.62+(i%2)*.154,1.127+(i>3?.07:0),-.27+Math.floor(i/2)*.106);
 box(wood,19.70,1.055,-.187,.387,.056,.373);
 // Distinct dish-return bin with three stacked trays and a lined mouth.
 box(dark,23.52,1.065,.044,.771,.079,.612);box(steel,23.52,1.121,.056,.782,.081,.625);
 box(rubber,23.52,1.168,.059,.669,.020,.434);
 for(let i=0;i<3;i++)box(steel,23.53,1.187+i*.028,.011,.59,.028,.36);
 for(const x of [13.32,23.52]){
  box(tile,x,1.80,-1.187,1.19,.67,.105);box(steel,x,1.499,-1.047,1.22,.058,.42);
  for(const s of [-1,1])tube(dark,[x+s*.51,1.34,-1.23],[x+s*.51,1.485,-.93],.027);
  for(let i=0;i<3;i++)pot(x+(i-1)*.36,1.529,-1.064,.126,.226);
 }
 // Four phase variants of the same installed menu screen. The raster updates
 // only when the story changes, no continuous canvas work or extra lights.
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const screen=new T.MeshBasicMaterial({map,toneMapped:false});own.push(screen);
 box(dark,19.59,2.441,-1.106,3.580,1.18,.187);
 box(steel,19.59,2.442,-1.001,3.477,1.08,.055);
 for(const s of [-1,1])box(copper,19.59+s*1.730,2.441,-.960,.039,1.013,.044);
 add(screen,new T.PlaneGeometry(3.355,1.006),19.59,2.440,-.966);
 pipe(rubber,[[21.30,2.33,-.994],[21.53,2.31,-.994],[21.72,2.35,-.992],[21.82,2.49,-.993],[21.82,2.91,-.994]],.023);
 box(dark,21.82,2.95,-1.076,.22,.21,.18);box(steel,21.82,2.95,-.976,.166,.146,.039);
 box(steel,21.82,2.66,-1.016,.103,.041,.083);
 let current='';
 function update(phase){
  if(current===phase)return;current=phase;const menu=canteenMenu(phase);
  c.fillStyle='#13292c';c.fillRect(0,0,768,256);
  c.fillStyle=menu.tint;c.fillRect(14,15,740,3);c.font='bold 27px system-ui';c.fillText('AEGIS  /  '+menu.tag,31,58,702);
  c.fillStyle='#f6ead7';c.font='bold 49px system-ui';c.fillText(menu.dish,29,127,704);
  c.fillStyle='#bbe6de';c.font='bold 29px system-ui';c.fillText(menu.drink,31,172,701);
  c.font='23px system-ui';c.fillText(menu.note,31,222,703);map.needsUpdate=true;
 }
 let triangles=0;
 for(const [m,items] of pool){
  const g=merge(items);items.forEach(p=>p.dispose());geo.push(g);triangles+=g.attributes.position.count/3;
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=!low;root.add(mesh);
 }
 update('quotidien');
 return{root,update,snapshot:()=>({revision:1,phase:current,dish:canteenMenu(current).dish,hotPositions:3,washBasins:2,trayReturn:true,kitchenBlender:kitchenBlender?{assemblies:kitchenBlender.assemblies,batches:kitchenBlender.batches,triangles:kitchenBlender.triangles}:null,triangles,draws:root.children.length}),
  dispose(){root.removeFromParent();geo.forEach(g=>g.dispose());own.forEach(m=>m.dispose());map.dispose();}};
}
