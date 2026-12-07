import {mountAegisCourSides,COUR_SIDE_VENTS} from './aegis-cour-sides-blender.js';
import {mountAegisCourEntry} from './aegis-cour-entry-blender.js';
// Rue des Passerelles: the public high street between the private AEGIS apartment and its service wings.
// All freestanding silhouettes are overhead; the three entrance clearances and promenade stay unobstructed.
import {Assembly,bevelBox,matrix} from './geo.js';
import {DISTRICT_ENTRIES,streetFrameMembers} from './hideout-district-layout.js?v=access-v2';

export const DISTRICT_PORTALS=Object.freeze([
 {id:'signal',...DISTRICT_ENTRIES.command,code:'01',title:'COMMANDEMENT',sub:'TRANSMISSIONS  /  LIAISON AEGIS',color:'#f8bc74',hex:0xf8bc74},
 {id:'apartment',...DISTRICT_ENTRIES.home,code:'02',title:'AEGIS · ENTRÉE',sub:'APPARTEMENT  /  AILES INTÉRIEURES',color:'#ffc198',hex:0xffc198},
 {id:'clinic',...DISTRICT_ENTRIES.clinic,code:'03',title:'CLINIQUE',sub:'SOINS  /  INGÉNIERIE',color:'#8fc5ff',hex:0x8fc5ff}
].map(Object.freeze));
export const DISTRICT_WIDTH=53.7;

function labelTexture(T,low,draw){
 if(!globalThis.document)return null;
 const canvas=document.createElement('canvas');canvas.width=low?384:768;canvas.height=low?84:168;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.scale(canvas.width/768,canvas.height/168);draw(ctx);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;return t;
}
function plate(ctx,p,variant){
 const color=p.color;
 ctx.fillStyle=variant==='rear'?'#14242a':'#122027';ctx.fillRect(0,0,768,168);
 ctx.strokeStyle='#52616a';ctx.lineWidth=2;ctx.strokeRect(4,4,760,160);
 ctx.fillStyle=color;ctx.fillRect(0,0,768,5);ctx.fillRect(104,20,2,130);ctx.fillRect(116,142,616,2);
 for(let i=0;i<31;i++){
  const x=(i*191)%767,y=(i*47)%165;
  ctx.globalAlpha=.05+(i%3)*.035;ctx.fillStyle=i%2?'#ffffff':'#000000';ctx.fillRect(x,y,18+(i*19)%53,1+i%3);
 }
 ctx.globalAlpha=1;
 ctx.fillStyle=color;ctx.font='700 54px ui-monospace, monospace';ctx.fillText(p.code,20,96,72);
 ctx.font='600 15px ui-monospace, monospace';ctx.fillText('AEGIS',24,124);
 ctx.fillStyle='#f9ede2';ctx.font='800 52px sans-serif';ctx.fillText(p.title,123,84,620);
 ctx.fillStyle=color;ctx.font='700 25px ui-monospace, monospace';ctx.fillText(p.sub,125,124,602);
}
function streetPoster(ctx,p){
 ctx.fillStyle='#131b21';ctx.fillRect(0,0,768,168);ctx.fillStyle=p.color;ctx.fillRect(9,8,750,9);
 ctx.font='800 48px sans-serif';ctx.fillStyle='#ecded2';ctx.fillText(p.title,22,78,718);
 ctx.font='700 25px ui-monospace, monospace';ctx.fillStyle=p.color;ctx.fillText(p.sub,24,124,714);
 ctx.strokeStyle='#73848b';ctx.lineWidth=2;ctx.strokeRect(8,8,752,152);
}

export function createHideoutDistrictArt(T,{low=false,facadeZ=11.9,courEntryKit,courSidesKit}={}){
 const root=new T.Group();root.name='AEGIS / Rue des Passerelles';
 root.userData.acousticDistrict=true;
 const batched=new Assembly(),materials=[],textures=[],panels=[],pulse=[];
 const standard=(color,metalness=.54,roughness=.47)=>{
  const m=new T.MeshStandardMaterial({color,metalness,roughness});materials.push(m);return m;
 };
 const emission=(color,intensity=.82)=>{
  const c=new T.Color(color);const m=new T.MeshStandardMaterial({color:c.clone().multiplyScalar(.24),emissive:c,emissiveIntensity:intensity,roughness:.43});
  materials.push(m);return m;
 };
 const frame=standard(0x26373e),steel=standard(0x70858d,.65,.38),insulator=standard(0x151e24,.35,.76),
 warmTrim=standard(0xc38d50,.32,.61),repair=standard(0x3c545b,.57,.60),edgeMark=standard(0xac8c53,.04,.89),
 trenchMetal=standard(0x333e43,.64,.65),drainInner=standard(0x181e24,.10,.9),whiteMark=standard(0x8e9b99,.05,.92),
 railLight=emission(0xbeccbd,.75);
 const courEntry=mountAegisCourEntry(T,root,courEntryKit,{Steel:steel,Graphite:insulator,SlateEnamel:repair,Copper:warmTrim,PorcelainLight:railLight},low);
 const courSides=courSidesKit&&mountAegisCourSides(T,root,courSidesKit,{
  Steel:steel,Graphite:insulator,CommandEnamel:standard(0x594b3d,.35,.54),
  ClinicEnamel:standard(0x406177,.32,.46),SignalAmber:emission(0xf8bc74,.76),
  SignalBlue:emission(0x8fc5ff,.76),PorcelainLight:railLight
 },low);
 const box=(m,s,p,r=0,rot=[0,0,0])=>batched.add(r?bevelBox(...s,r,1):new T.BoxGeometry(...s),m,matrix(p,rot),false);
 const limb=(m,a,b,r1,r2=r1)=>batched.limb(m,a,b,r1,r2,false);
 const solidPanel=(p,x,y,z,w,h,paint,ry=0)=>{
  const texture=labelTexture(T,low,ctx=>paint(ctx,p));if(!texture)return;
  textures.push(texture);
  const m=new T.MeshBasicMaterial({map:texture,toneMapped:false,side:T.DoubleSide});
  materials.push(m);
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);mesh.rotation.y=ry;mesh.name='Signalétique / '+p.title;
  root.add(mesh);panels.push(mesh);
 };
 // Narrow channel flush to the current floor finish. Surface texture stays visible.
 for(let i=-12;i<=12;i++){
  const x=i*2.08;
  box(drainInner,[1.78,.008,.102],[x,.008,13.43]);
  for(let n=-4;n<=4;n++)box(trenchMetal,[.022,.008,.093],[x+n*.176,.012,13.43]);
  box(edgeMark,[i%4?.78:.38,.003,.026],[x-.42,.004,16.40]);
  if(i%4===0)box(whiteMark,[.12,.003,.067],[x-.17,.005,16.40]);
  if(i%5===0){
   // Weathered maintenance stamp plates, not an interaction marker.
   box(steel,[.49,.008,.15],[x+.42,.008,13.68],.002);
   for(let j=0;j<3;j++)box(trenchMetal,[.039,.006,.088],[x+.31+j*.11,.013,13.68],0,[0,.25,0]);
  }
 }
 // Solid stepped returns tie both facade offsets into the structural backing.
 for(const x of [-11.16,11.16]){
  box(frame,[.32,3.30,.68],[x,1.65,11.74],0);
  box(steel,[.105,3.01,.035],[x,1.54,12.095],.011);
 }
 // The suspended metal "small businesses" read as architecture: flange bolts, sloped rain lip,
 // separate lampholders, gaskets, service cabling and a working pulse lamp per storefront.
 for(const p of DISTRICT_PORTALS){
  const z=p.z,x=p.x, gap=p.width*.5;
  if(courEntry&&p.id==='apartment'){
   solidPanel({...p,title:'APPARTEMENT',sub:'GHJU  /  LYLU'},x,3.117,z+.811,2.52,.32,plate);
   continue;
  }
  if(courSides&&p.id!=='apartment'){
   solidPanel({...p,sub:p.id==='signal'?'TRANSMISSIONS AEGIS':'SOINS AEGIS'},x,2.953,z+(p.id==='signal'?.885:.769),2.72,.298,plate);
   continue;
  }
  const marker=emission(p.hex,.95);pulse.push(marker);
  const enamel=standard(p.hex,.26,.56);
  for(const s of [-1,1]){
   const j=x+s*(gap+.12);
   box(frame,[.16,2.38,.13],[j,1.30,z+.19],.019);
   box(repair,[.22,.25,.17],[j,.17,z+.20],.017);
   box(steel,[.165,.18,.172],[j,2.38,z+.20],.012);
   for(const y of [.23,2.33])box(insulator,[.056,.059,.013],[j,y,z+.30],.007);
   box(marker,[.025,.66,.01],[j,1.76,z+.262],.004);
   box(insulator,[.065,.72,.027],[j,1.76,z+.236],.005);
   // Restored enamel low down and a caged signal above: neither intrudes into the opening.
   box(enamel,[.106,.102,.017],[j,.61,z+.267],.005);
   box(enamel,[.106,.031,.017],[j,.704,z+.267],.004);
   box(insulator,[.112,.152,.066],[j,2.035,z+.237],.011);
   box(marker,[.071,.095,.023],[j,2.034,z+.272],.011);
   for(const dy of [-.028,0,.028])box(steel,[.091,.011,.014],[j,2.034+dy,z+.285],.003);
   // Arms into the wall, rods and diagonal tie-back live over the 2.4m sightline.
   limb(steel,[j,2.80,z+.08],[j,2.75,z+1.23],.043);
   limb(frame,[j,3.24,z+.05],[j,2.76,z+1.12],.028);
   limb(steel,[x+s*Math.min(1.22,gap*.76),2.75,z+1.14],[x+s*Math.min(1.22,gap*.76),2.52,z+1.14],.022);
  }
  box(insulator,[p.width+.50,.133,1.16],[x,2.80,z+.65],.024,[.14,0,0]);
  box(steel,[p.width+.57,.067,.12],[x,2.745,z+1.24],.012);
  box(insulator,[p.width+.07,.06,.18],[x,2.69,z+.38],.013);
  box(railLight,[p.width-.23,.028,.05],[x,2.653,z+.38],.006);
  const h=.465,w=p.width-.42;
  box(frame,[w+.092,h+.095,.090],[x,2.694,z+1.284],.017);
  box(insulator,[w+.038,h+.032,.087],[x,2.692,z+1.307],.009);
  solidPanel(p,x,2.697,z+1.356,w,h,plate);
  for(const s of [-1,1])box(marker,[.032,h*.66,.019],[x+s*(w*.5+.026),2.697,z+1.352],.004);
 }
 // The only residence entrance is a shallow folded arch, not a row of
 // competing storefronts. The lowest flange stays above the door opening.
 if(!courEntry){
 const archProfile=[[-2.44,2.76],[-2.39,3.12],[-1.78,3.74],[-.81,4.05],[0,4.12],[.81,4.05],[1.78,3.74],[2.39,3.12],[2.44,2.76]];
 const arch=new T.Shape();
 arch.moveTo(...archProfile[0]);for(const p of archProfile.slice(1))arch.lineTo(...p);
 for(const [x,y] of [...archProfile].reverse())arch.lineTo(x*.939,y-(y>3?.187:.026));
 arch.closePath();
 batched.add(new T.ExtrudeGeometry(arch,{depth:.79,bevelEnabled:false,steps:1}),frame,matrix([0,0,12.015]),false);
 for(const depth of [12.10,12.44,12.78]){
  batched.add(new T.ExtrudeGeometry(arch,{depth:.045,bevelEnabled:false,steps:1}),steel,matrix([0,0,depth]),false);
 }
 for(let i=1;i<archProfile.length;i++){
  const a=archProfile[i-1],b=archProfile[i];
  limb(i===1||i===8?warmTrim:railLight,[a[0]*.98,a[1]-.042,12.829],[b[0]*.98,b[1]-.042,12.829],.018);
 }
 }
 const boards=[
  {x:-23.5,color:'#f9b072',title:'FRÉQUENCE 19',sub:'MÉTÉO  ·  RELEVÉ DE LA VILLE',hex:0xf9b072},
  {x:-13.03,color:'#80cecd',title:'CHAÎNE LOCALE',sub:'NOUVELLES DU REFUGE',hex:0x80cecd},
  {x:-3.86,color:'#e9bc89',title:'RUE DES PASSERELLES',sub:'PASSERELLE EST  /  OUEST',hex:0xe9bc89},
  {x:3.86,color:'#e5b7d7',title:'ÉTAGE 02  ·  AEGIS',sub:'APPARTEMENTS  /  SERVICES',hex:0xe5b7d7},
  {x:13.05,color:'#accbfe',title:'RELAIS DU QUARTIER',sub:'INFORMATIONS  /  ENTRAIDE',hex:0xaccbfe},
  {x:23.5,color:'#c5dea3',title:'LA VEILLE',sub:'AIDE MÉDICALE  ·  JOUR ET NUIT',hex:0xc5dea3}
 ];
 // Surface-mounted illuminated community notices (no holograms in the traffic lane).
 for(const p of boards){
  const x=p.x,y=2.14,z=facadeZ+.17-(Math.abs(x)>11.3?.35:0);
  // Slotted domestic return, access flap and numbered wiring run under each notice.
  // Mounts against the wall; only the 10 cm pressed fascia stands proud.
  if(!courSides||!COUR_SIDE_VENTS.includes(x)){
  box(insulator,[1.18,.40,.085],[x,1.215,z-.005],.009);
  box(trenchMetal,[1.11,.34,.055],[x,1.215,z+.038],.010);
  for(let n=0;n<6;n++)box(insulator,[.94,.014,.025],[x,1.11+n*.043,z+.069],.003);
  box(warmTrim,[.11,.039,.012],[x+.414,1.337,z+.074],.007);
  }
  box(insulator,[1.73,.49,.11],[x,y,z],.023);
  box(repair,[1.65,.43,.16],[x,y,z],.018);
  solidPanel(p,x,y,z+.087,1.58,.346,streetPoster);
  for(const side of [-1,1]){
   box(steel,[.082,.054,.03],[x+side*.74,y-.21,z+.085],.007);
   limb(insulator,[x+side*.41,y-.23,z+.09],[x+side*.41,y-.44,z+.03],.016);
  }
 }
 // Utility trunk and framed porcelain lamps make the setback feel inhabited.
 for(const [a,b] of [[-25.82,-20.4],[-16.6,-9.5],[-5.8,-1.85],[1.85,5.8],[9.5,16.6],[20.4,25.82]]){
  const z=facadeZ-(Math.abs(a+b)*.5>11.3?.35:0);
  limb(insulator,[a,2.96,z+.155],[b,2.96,z+.155],.031);
  limb(steel,[a,3.05,z+.155],[b,3.05,z+.155],.021);
  const n=Math.floor((b-a)/1.20);
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/Math.max(1,n);
   box(repair,[.07,.23,.15],[x,3.006,z+.145],.004);
  }
 }
 batched.build(root);
 for(const item of batched.items)item.geometry.dispose();
 batched.items.length=0;
 let next=0,disposed=false;
 function update(t,player){
  if(disposed||!Number.isFinite(t)||t<next||player&&(Math.abs(player.elevation||0)>1.1||player.z<9||player.z>27))return;
  next=t+.13;
  for(let i=0;i<pulse.length;i++)pulse[i].emissiveIntensity=.85+.12*Math.sin(t*(.91+i*.044)+i*1.32);
 }
 function snapshot(){return{revision:'rue-des-passerelles-2',courEntryBlender:!!courEntry,courSidesBlender:!!courSides,blocks:DISTRICT_PORTALS.map(p=>({id:p.id,x:p.x,width:p.width,title:p.title})),facadeZ,width:DISTRICT_WIDTH,walkway:[12.4,16.7],collision:streetFrameMembers(),communityNotices:boards.length,draws:root.children.length};}
 function dispose(){
  if(disposed)return;disposed=true;root.removeFromParent();
  for(const mesh of [...batched.meshes,...panels])mesh.geometry.dispose();
  for(const geo of courEntry?.geometries??[])geo.dispose();
  for(const geo of courSides?.geometries??[])geo.dispose();
  for(const m of materials)m.dispose();
  for(const t of textures)t.dispose();
 }
 return{root,update,snapshot,dispose};
}
