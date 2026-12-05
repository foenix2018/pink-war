import {citadelShoulderPlan} from './m19-citadel-shoulders.js';
import {citadelWingProfile} from './m19-ordre-envelopes.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {createOrdreReflections} from './ordre-atmosphere.js';

// Original geometric interpretation of the supplied Pink Wars concept.
// +Z is the sentinel approach; the +Z side of the nave faces the player.
export const CITADEL=Object.freeze({x:105,z:39,ground:12,foundationBase:10.85,passage:19,spire:123.75});
const {x:X,z:Z,ground:Y}=CITADEL;
export const citadelFoundations=Object.freeze([
 ...[-1,1].flatMap(s=>[
  {x:X+s*23.4,z:Z-1.6,w:25.5,d:7.8,h:4.7},
  {x:X+s*56,z:Z-5.0,w:37.5,d:6.4,h:3.3}
 ])
].map(p=>Object.freeze(p)));
export const citadelCollisions=()=>citadelFoundations.map(p=>({kind:'citadelle-soubassement',
 x:p.x,z:p.z,y:CITADEL.foundationBase,hx:p.w/2,hz:p.d/2,height:p.h,surface:'metal',navPad:.08}));

export function createOrdreCitadel(T,parent,{compact=false,groundAt=()=>Y,cladding}={}){
 const root=new T.Group();root.name='Citadelle d’ORDRE / enveloppe extérieure';parent.add(root);
 const make=(color,roughness,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const M={
  obsidian:make(0x373741,.69,.34,{emissive:0x261d2d,emissiveIntensity:.42}),steel:make(0x90949f,.43,.47,{emissive:0x656373,emissiveIntensity:.25}),
  ceramic:make(0xc3bbc5,.45,.29,{emissive:0x9b8c9c,emissiveIntensity:.25}),graphite:make(0x51515d,.58,.38,{emissive:0x403748,emissiveIntensity:.29}),
  black:make(0x13111c,.64,.34),
  scarlet:make(0x69142b,.40,.25,{emissive:0xfd1747,emissiveIntensity:2.95}),
  pink:make(0x942938,.31,.23,{emissive:0xff446e,emissiveIntensity:3.7}),
  amber:make(0x6a3640,.67,.26,{emissive:0xff9b76,emissiveIntensity:.72})
 };
 for(const key of ['obsidian','steel','graphite']){
  M[key].map=cladding?.map??null;
  M[key].normalMap=cladding?.normalMap??null;
  M[key].normalScale.set(.24,.24);
 }
 const by=new Map(),fixed=new Set(),temp=new T.Object3D();
 const boxGeo=new T.BoxGeometry(1,1,1);const cyl=new T.CylinderGeometry(1,1,1,compact?8:12);
 function add(k,g,px,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  temp.position.set(px,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d);temp.updateMatrix();
  const part=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(temp.matrix);
  if(!by.has(k))by.set(k,[]);by.get(k).push(part);
 }
 const box=(k,px,y,z,w,h,d)=>add(k,boxGeo,px,y,z,w,h,d);
 function profile(k,px,y,z,outline,depth,bevel=.22){
  const poly=new T.Shape();outline.forEach(([a,b],i)=>i?poly.lineTo(a,b):poly.moveTo(a,b));poly.closePath();
  const g=new T.ExtrudeGeometry(poly,{depth,bevelEnabled:bevel>0,bevelThickness:bevel*.45,bevelSize:bevel,bevelSegments:1,steps:1});
  g.translate(0,0,-depth/2);add(k,g,px,y,z);g.dispose();
 }
 function strut(k,a,b,w,d=w){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),m=p.addScaledVector(v,.5);
  temp.position.copy(m);temp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());temp.scale.set(w,v.length(),d);temp.updateMatrix();
  if(!by.has(k))by.set(k,[]);by.get(k).push(boxGeo.toNonIndexed().applyMatrix4(temp.matrix));
 }
 function spire(px,z,height,width,base=groundAt(px,z)-.29){
  const a=width/2;
  profile('obsidian',px,base,z,[[-a,0],[a,0],[a*.91,height*.36],[a*.60,height*.46],[a*.40,height*.82],[a*.14,height],[-a*.23,height],[-a*.43,height*.65],[-a*.71,height*.51]],width*.68,.24);
  for(const s of [-1,1]){
   const off=s*a*.68;
   profile(s===1?'steel':'graphite',px+off,base,z+width*.24,[[-a*.37,0],[a*.43,0],[a*.32,height*.34],[a*.13,height*.55],[a*.07,height*.81],[-a*.15,height*.73],[-a*.27,height*.37]],width*.34,.13);
   strut('ceramic',[px+s*a*.87,base+1,z+width*.49],[px+s*a*.37,base+height*.48,z+width*.40],width*.09,width*.11);
  }
  profile('black',px,base,z+width*.355,[[-a*.21,3],[a*.21,3],[a*.145,height*.57],[a*.052,height*.78],[-a*.065,height*.78],[-a*.14,height*.50]],.15,0);
  strut('scarlet',[px,base+3,z+width*.36+.09],[px,base+height*.78,z+width*.36+.09],width*.092,.15);
  for(let f=.20;f<.64;f+=.105)box('graphite',px,base+height*f,z+width*.36+.16,width*.34,.27,.12);
 }
 for(const p of citadelFoundations){
  box('obsidian',p.x,CITADEL.foundationBase+p.h/2,p.z,p.w,p.h,p.d);
  box('steel',p.x,CITADEL.foundationBase+p.h-.24,p.z,p.w+.06,.40,p.d+.05);
 }
 // Outer wings: wedge buttresses, recessed vertical conduits, upper service drums.
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const off=14.5+i*10.4,x=X+s*off,z=Z-2.55-i*.45,h=20.0+i%3*3-(i>3?5:0);
   profile('obsidian',x,Y+3.0,z,citadelWingProfile(i,h,s),6.5,.18);
   profile('steel',x+s*2.15,Y+2.55,z+3.70,[[-1.60,0],[1.55,0],[.98,h*.60],[.37,h*.94],[-.50,h],[-1.13,h*.45]],1.35,.20);
   profile('ceramic',x-s*2.82,Y+3.00,z+3.54,[[-.55,0],[.72,0],[.35,h*.55],[.17,h*.77],[-.30,h*.69]],.66,.08);
   box('black',x,Y+3+h*.42,z+3.28,1.24,h*.77,.26);
   box('scarlet',x,Y+4+h*.38,z+3.43,.19,h*.66,.12);
   box('graphite',x,Y+h+2.9,z,9.52,.62,6.45);
   for(let j=-2;j<=2;j++)box('amber',x+j*1.52,Y+h+2.2,z+3.32,.68,.20,.14);
  }
  for(const [off,d,h,w] of [[45,-34,89,13],[25,-22,65,11],[61,-43,60,10],[34,-56,78,10],[56,-69,50,8],[73,-55,44,8],[18,-61,62,7]])
   spire(X+s*off,Z+d,h,w);
 }
 // Lower wings read as sloped ribs rooted in the original foundations.
 const shoulderPlan=citadelShoulderPlan(CITADEL,citadelFoundations);
 for(const p of shoulderPlan){
  const front=p.z+p.depth*.5;
  profile(p.material,p.x,p.y,p.z,p.section,p.depth,.11);
  const [[l],[r],[c,ch],[e,eh],[f,fh],[g,gh],[j,jh]]=p.section;
  const lined=[[l*.73,.28],[r*.67,.28],[c*.70,ch],[e*.85,eh-.25],[f,fh-.27],[g*.71,gh-.37],[j*.74,jh-.31]];
  profile(p.outer?'steel':'graphite',p.x,p.y,front,lined,.12,0);
  const foot=[p.x+g*.67,p.y+.29,front+.075],throat=[p.x+e*.72,p.y+eh-.44,front+.075];
  strut(p.outer?'ceramic':'steel',foot,throat,.19,.075);
 }
 // Repeated paired buttresses slope inward, leaving a continuous 19 m opening.
 for(const s of [-1,1]){
  const X0=X+s*18.0;
  profile('obsidian',X0,Y+3,Z+1.5,[[s*-7.6,0],[s*7.7,0],[s*6,7],[s*3.4,16],[s*3.1,28],[s*1.35,47],[s*-2,57],[s*-3.2,54],[s*-4,30],[s*-5.7,16]],7.2,.36);
  profile('ceramic',X0+s*2.75,Y+3,Z+5.25,[[s*-2.0,0],[s*2.8,0],[s*.75,12],[s*0,24],[s*-1.0,38],[s*-2.02,47],[s*-3.9,48],[s*-3.07,33],[s*-2.8,17]],1.55,.18);
  strut('pink',[X+s*10.32,Y+.4,Z+5.4],[X+s*10.32,Y+14.25,Z+5.4],.30,.26);
  strut('scarlet',[X+s*10.32,Y+14.25,Z+5.4],[X,Y+27.1,Z+5.4],.28,.26);
  strut('black',[X+s*11.68,Y+13.8,Z+5.05],[X,Y+29.65,Z+5.05],1.29,.80);
  strut('steel',[X+s*11.70,Y+14.4,Z+5.27],[X,Y+30.10,Z+5.27],.69,.75);
  for(let j=0;j<7;j++)box('amber',X+s*(13.6+j*.61),Y+17.1+j*.21,Z+5.28,.35,.13,.10);
 }
 // Fortified observation decks and roof-mounted defence hardware. Their bases
 // sit on the authored wings, beyond the playable nave and its foundations.
 for(const s of [-1,1])for(const offset of [26,46,65]){
  const x=X+s*offset,z=Z-2.8,h=Y+(offset===65?20:25);
  profile('graphite',x,h,z,[[-4,0],[4,0],[3.3,1.3],[-3.3,1.3]],4.6,.12);
  for(const q of [-1,1]){
   strut('steel',[x+q*3.35,h+1.3,z+1.8],[x+q*3.35,h+2.55,z+1.8],.12);
   strut('steel',[x+q*3.35,h+2.55,z+1.8],[x-q*3.35,h+2.55,z+1.8],.10);
  }
  add('graphite',cyl,x,h+1.6,z,.82,.58,.82);
  profile('obsidian',x,h+1.8,z,[[-1.3,0],[1.3,0],[1.0,1.25],[.5,1.65],[-.9,1.47]],2.4,.15);
  for(const q of [-1,1]){
   strut('steel',[x+q*.48,h+2.52,z+.85],[x+q*.48,h+2.39,z+4.0],.22,.25);
   strut('black',[x+q*.48,h+2.39,z+3.18],[x+q*.48,h+2.36,z+4.25],.30,.30);
  }
  box('scarlet',x,h+2.62,z+1.28,.32,.13,.06);
 }
 // Recessed bays and vertical braces lend scale to the occupied façades.
 for(const s of [-1,1])for(let i=0;i<5;i++){
  const x=X+s*(16+i*10.4),z=Z+1.05-i*.45;
  for(let j=0;j<4;j++){
   const y=Y+7+j*3.4;
   box('black',x,y,z,5.3,2.25,.12);
   for(let k=-2;k<=2;k++)box(k===0?'scarlet':'amber',x+k*.83,y,z+.08,.11,1.36,.06);
   box('steel',x,y-1.10,z+.11,5.42,.12,.19);
  }
 }
 box('graphite',X,Y+12.49,Z-23,20,.60,13.20);
 spire(X,Z-23,99,19,Y+12.75);
 for(const s of [-1,1]){box('graphite',X+s*11.5,Y+12.49,Z-28,8.5,.60,6.6);spire(X+s*11.5,Z-28,77,8,Y+12.75);}
 const streaks=[];
 for(const side of [-1,1])for(let z=Z+5;z<Z+47;z+=3.5){
  const px=X+side*4.8,za=z+.27,zb=z+3.1,ya=groundAt(px,za),yb=groundAt(px,zb);
  strut('black',[px,ya+.03,za],[px,yb+.03,zb],.36,.044);
  strut('scarlet',[px,ya+.057,za+.12],[px,yb+.057,zb-.12],.086,.026);
  if(Math.abs(ya-yb)<.08)streaks.push({x:px-side*.59,y:ya+.061,z:(za+zb)/2,w:1.55,d:2.75,color:0xbb1539});
 }
 const reflections=createOrdreReflections(T,root,streaks);
 const glowTube=(px,z,base,dy,r)=>{add('black',cyl,px,base+dy/2,z,r*1.24,dy,r*1.24);add('pink',cyl,px,base+dy/2,z+.43,r*.66,dy,r*.66);};
 glowTube(X,Z-10,Y+28,44,1.35);
 // Architectural crowns: paired open rings built from steel truss segments.
 // Luminous inserts leave deliberate interruptions in the rail, as in the concept.
 function crown(cx,y,cz,r,count,wide){
  for(let i=0;i<count;i++){
   const t=i/count*Math.PI*2,u=(i+1)/count*Math.PI*2;
   const at=(a,rad,dy)=>[cx+Math.cos(a)*rad,y+dy,cz+Math.sin(a)*rad];
   strut('graphite',at(t,r-wide*.43,0),at(u,r-wide*.43,0),.67,wide*.48);
   strut('steel',at(t,r+wide*.43,.49),at(u,r+wide*.43,.49),.42,wide*.39);
   if(i%5!==4)strut('scarlet',at(t+.015,r-wide*.57,-.33),at(u-.010,r-wide*.57,-.33),.26,.39);
   if(i%2===0)strut('steel',at(t,r-wide*.52,-.30),at(u,r+wide*.50,.61),.18,.21);
  }
 }
 crown(X,Y+62,Z-24,28,compact?38:54,1.64);
 crown(X,Y+51,Z-25,48,compact?48:64,2.52);
 crown(X,Y+33,Z-10,6.8,compact?21:30,1.05);
 // A low-cost distant scarlet moon without a billboard or a photographic copy.
 const moonGeo=new T.SphereGeometry(30,compact?24:36,compact?16:24);
 const pos=moonGeo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i)/30,b=pos.getY(i)/30,c=pos.getZ(i)/30;
  const n=Math.sin(a*16.4+Math.sin(c*14+b*18)*1.6)*Math.sin(b*10.5+a*9.5)+.37*Math.cos(c*17+a*22+b*8);
  const k=Math.max(.15,Math.min(1,.50+n*.27+a*.22+b*.29));
  colors.push(.23+.63*k,.025+.14*k,.08+.25*k);
 }
 moonGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const moonMat=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
 const moon=new T.Mesh(moonGeo,moonMat);moon.name='Lune rouge / citadelle';moon.position.set(237,119,-177);root.add(moon);
 const meshStats={triangles:moonGeo.index.count/3,batches:1};
 for(const [k,parts] of by){
  const geom=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!geom)continue;
  const out=new T.Mesh(geom,M[k]);out.name='Citadelle / '+k;out.receiveShadow=false;out.castShadow=false;out.userData.noWorldShadow=true;root.add(out);fixed.add(geom);
  meshStats.triangles+=geom.attributes.position.count/3;meshStats.batches++;
 }
 boxGeo.dispose();cyl.dispose();
 return {root,stats:()=>({shoulders:shoulderPlan.length,...meshStats,spire:CITADEL.spire,foundations:citadelFoundations.length,passage:CITADEL.passage,crowns:3}),
  dispose(){reflections.dispose();root.removeFromParent();for(const g of fixed)g.dispose();for(const m of Object.values(M))m.dispose();moonGeo.dispose();moonMat.dispose();}};
}
