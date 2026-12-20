import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {addReconstructionFixtures} from './m20-pixels-reconstruction.js?v=creation-6';
import {addCorridorFixtures,addRoundedDoorway,addRoundedDoorLeaf} from './m20-pixels-corridor.js?v=creation-5';
import {addTerminalFurniture,addTerminalHousing} from './m20-pixels-terminal-furniture.js?v=creation-5';
import {DOTO_CANVAS} from './doto-canvas.js';
import {Assembly,matrix} from './geo.js';
import {addScanGantry} from './m20-scan-gantry.js?v=1';
import {HAND_SHAPE} from './m20-sculpted-hand-data.js?v=1';
import {PIXELS_DURATION,pixelsAt,pixelsCamera,POST_CREDIT_CUES,ease} from './m20-post-credits-rules.js?v=montage-final-3';
const boot=['SYS ARCHIVE / LOCAL RECOVERY','CACHE .......... READING','ROUTINE ........ REBUILDING','PORT 03 ........ RESPONSE','MEMORY ............ READY'];
const keepers=['SYSTEM RECOVERY ...... COMPLETE','GLOBAL NETWORK ........ STABLE','HUMAN AUTHORITY ....... ACTIVE','AUTONOMOUS CONTROL . RESTRICTED','GUARDIAN PROCESSES ........ 02','STATUS ................. ACTIVE'];
const restore=['ARCHIVED NEURAL PATTERNS','COGNITIVE INTEGRITY .... UNKNOWN','RESTORATION ROUTINE .. AVAILABLE','PROJECT: TRANSCENDENCE','ACCESS ................. GRANTED'];
function value(i){const v=Math.sin(i*129.187+42.37)*43758.452;return v-Math.floor(v);}
function scanText(ctx,rows,phase){ctx.fillStyle='#94cea8';ctx.textBaseline='top';ctx.textAlign='left';ctx.font='16px '+DOTO_CANVAS;for(const [i,s] of rows.entries()){if(i>=phase)break;ctx.fillText(s,24,44+i*26);}}
function fillGlass(T,w,h,depth){
 const g=new T.PlaneGeometry(w,h,16,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/(w*.5),y=p.getY(i)/(h*.5);p.setZ(i,depth*(1-.59*x*x-.41*y*y));}
 p.needsUpdate=true;g.computeVertexNormals();return g;
}
export function createPostCredits(T,{compact=false,cue=()=>{},reduced=false,reconstructionOnly=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x020407);scene.fog=new T.FogExp2(0x090d11,.047);
 const room=new T.Group(),vault=new T.Group();scene.add(room,vault);room.name='Les deux pixels / salle informatique';vault.name='Les deux pixels / annexe de reconstruction';
 const geometry=[],material=[],textures=[],unit=new T.BoxGeometry(1,1,1);geometry.push(unit);
 const std=(color,roughness=.66,metalness=.2,more={})=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});material.push(m);return m;};
 const basic=(color,more={})=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,...more});material.push(m);return m;};
 const node=(g,m,p,parent)=>{const a=new T.Mesh(g,m);if(p)a.position.set(...p);parent.add(a);return a;};
 const capture=g=>{geometry.push(g);return g;};
 const concreteCanvas=document.createElement('canvas');concreteCanvas.width=256;concreteCanvas.height=256;
 const paint=concreteCanvas.getContext('2d');const noise=paint.createImageData(256,256);
 const spots=Array.from({length:22},(_,i)=>[256*value(10+i),256*value(40+i),5+value(70+i)*37,7+value(100+i)*60,(value(130+i)-.68)*35]);
 for(let i=0;i<65536;i++){
  const a=i%256,b=i>>8,j=i*4;
  let v=117+value(i)*28;
  for(const [x,y,rx,ry,p] of spots){const dx=Math.min(Math.abs(a-x),256-Math.abs(a-x))/rx,dy=Math.min(Math.abs(b-y),256-Math.abs(b-y))/ry;v+=p*Math.max(0,1-dx*dx-dy*dy);}
  v+=(value((a*.31)|0)-.5)*12;
  noise.data[j]=v;noise.data[j+1]=v*.94;noise.data[j+2]=v*.86;noise.data[j+3]=255;
 }
 paint.putImageData(noise,0,0);
 const tex=new T.CanvasTexture(concreteCanvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);tex.anisotropy=4;textures.push(tex);
 const stone=std(0x718387,.91,.03,{map:tex}), slate=std(0x304654,.48,.56),
  olive=std(0x465851,.68,.33), enamel=std(0x606d71,.53,.44),
  silver=std(0x85969a,.41,.62), black=std(0x242e34,.81,.19),
  rust=std(0x726050,.83,.37), bronze=std(0x9b6a45,.57,.53), rubber=std(0x202026,.92,.01),
  white=std(0xcfd8d9,.44,.28), cold=basic(0xa6c9d6), warn=basic(0xb59058);
 const A=new Assembly(),V=new Assembly();
 const box=(a,m,x,y,z,w,h,d,r=0)=>a.add(unit,m,matrix([x,y,z],[0,r,0],[w,h,d]),false);
 const rail=(a,m,pts,r=.027)=>{
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(path,compact?9:15,r,compact?6:8,false);
  a.add(g,m,null,false);g.dispose();
 };
 const disc=(a,m,x,y,z,r,d)=>{const g=new T.CylinderGeometry(r,r,d,compact?20:32);a.add(g,m,matrix([x,y,z]),false);g.dispose();};
 const wall=(a,m,x,y,z,w,h,d)=>box(a,m,x,y,z,w,h,d);
 function shell(a,x,z,w,d,h,open=false){
  wall(a,stone,x,-.13,z,w,.24,d);wall(a,stone,x,h+.13,z,w,.26,d);
  if(!open)wall(a,stone,x,h*.5,z-d*.5,w,h,.23);
  for(const s of [-1,1]){
   wall(a,stone,x+s*w*.5,h*.5,z,.23,h,d);
   box(a,slate,x+s*(w*.5-.13),.14,z,.19,.28,d);
   box(a,slate,x+s*(w*.5-.13),h-.29,z,.19,.29,d);
   for(let p=0;p<4;p++)box(a,enamel,x+s*(w*.5-.14),h*.5,z+(p-1.6)*d*.20,.17,h,.10);
  }
  for(let i=0;i<8;i++)box(a,black,x-w*.47+i*w*.13,.004,z,.012,.009,d*.97);
 }
 shell(A,0,.7,7.7,7.0,3.8);wall(A,stone,0,1.9,4.2,7.7,3.8,.15);
 const terminalFurniture=addTerminalFurniture(A,{enamel,black,slate,silver,olive,rust,rubber,bronze},box,rail,T);
 for(const s of [-1,1]){
  const x=s*2.85,z=-1.52;
  box(A,slate,x,.99,z,.91,1.98,.65);box(A,black,x,1.01,z+.337,.753,1.76,.037);
  for(let i=0;i<8;i++){
   const y=.29+i*.196;
   box(A,i%3===0?olive:enamel,x,y,z+.38,.69,.129,.054);
   for(let j=0;j<5;j++)box(A,black,x-.17+j*.083,y-.007,z+.414,.068,.018,.012);
   for(const q of [-1,1])box(A,silver,x+q*.30,y,z+.421,.022,.030,.018);
  }
  box(A,bronze,x,.06,z+.37,.19,.055,.07);
  for(let i=0;i<4;i++){const zz=-2.62+i*.46;
   rail(A,i%3===0?rust:rubber,[[s*3.1,3.73,zz],[s*2.67,3.17,zz+.12],[s*1.98,3.06,zz+.25],[s*.97,3.64,zz+.37]],.016+i*.006);}
  rail(A,rubber,[[s*2.87,.42,-1.23],[s*2.64,.065,-.81],[s*1.87,.038,-.74],[s*1.61,.045,.58],[s*2.42,.09,1.2]],.031);
 }
 box(A,slate,0,3.53,-.42,2.06,.17,.37);box(A,enamel,0,3.434,-.42,1.91,.042,.25);
 const tubeHousing=basic(0xc0d5da);const deadTube=node(unit,tubeHousing,[0,3.407,-.42],room);deadTube.scale.set(1.81,.026,.13);
 const papers=std(0x93806a,.98,0);
 for(let i=0;i<6;i++)box(A,papers,-.9+value(i+30)*.26,1.16+i*.001,-.07+value(i+18)*.12,.25-i*.008,.003,.18,Math.PI*value(i+1));
 const relay=new T.Group();room.add(relay);relay.visible=false;
 if(reconstructionOnly){
  const rel=new Assembly();
  const B=(m,x,y,z,w,h,d)=>rel.box(m,[w,h,d],[x,y,z],[0,0,0],.007,false);
  B(slate,.38,.919,.265,.53,.215,.085);
  B(enamel,.38,.917,.312,.454,.164,.015);
  B(black,.38,1.047,.204,.57,.047,.186);
  const led=basic(0x51d9ef);
  B(led,.228,.965,.325,.025,.023,.012);
  for(let i=0;i<3;i++){
   const x=.238+i*.126;
   for(const [r,len,z,m] of [[.043,.022,.332,black],[.031,.057,.363,silver],[.026,.041,.405,slate]]){
    const g=new T.CylinderGeometry(r,r,len,compact?10:17);g.rotateX(Math.PI*.5);g.translate(x,.884,z);rel.add(g,m,null,false);g.dispose();
   }
   for(let j=0;j<4;j++)B(black,x,.910,.390+j*.006,.047,.007,.004);
   rail(rel,rubber,[[x,.883,.42],[x,.859,.47],[x-.025,.778-.024*i,.51+i*.041],[x-.14,.668-.04*i,.58+i*.044],[x-.34,.48,.56+i*.05]],.020+i*.003);
  }
  for(const x of [.159,.602])for(const y of [.847,.989])B(silver,x,y,.323,.016,.016,.006);
  rel.build(relay);for(const q of rel.items)q.geometry.dispose();geometry.push(...rel.meshes.map(m=>m.geometry));
 }
 const terminal=new T.Group();terminal.position.set(0,1.251,-.02);room.add(terminal);
 const crtCase=new Assembly(),casePlastic=std(0x9a967d,.68,.08),caseDark=std(0x4c4a3e,.73,.11);
 const terminalHousing=addTerminalHousing(T,crtCase,{casePlastic,caseDark,black,bronze},box,{compact});
 crtCase.build(terminal); for(const item of crtCase.items)item.geometry.dispose();
 geometry.push(...crtCase.meshes.map(m=>m.geometry));

 const crtCanvas=document.createElement('canvas');crtCanvas.width=512;crtCanvas.height=288;
 const c=crtCanvas.getContext('2d'),cv=new T.CanvasTexture(crtCanvas);cv.colorSpace=T.SRGBColorSpace;cv.magFilter=T.LinearFilter;textures.push(cv);
 const display=node(capture(fillGlass(T,.775,.523,.039)),basic(0xffffff,{map:cv}),[0,.313,.237],terminal);
 display.name='Tube / balayage et deux pixels';
 const diodeMat=basic(0x2d2920),diode=node(capture(new T.SphereGeometry(.014,9,7)),diodeMat,[-.344,-.018,.245],terminal);diode.scale.z=.42;
 const fan=new T.Group();fan.position.set(2.85,1.78,-1.132);room.add(fan);
 for(let i=0;i<5;i++){const rotor=new T.Group();rotor.rotation.z=i*Math.PI*2/5;fan.add(rotor);const blade=node(unit,black,[.055,.005,0],rotor);blade.scale.set(.075,.026,.017);blade.rotation.z=.36;}
 const fanRing=node(capture(new T.TorusGeometry(.098,.014,7,22)),silver,[2.85,1.78,-1.119],room);
 const gltf=Promise.resolve();
 const sky=new T.HemisphereLight(0xb4ccd6,0x806454,.95);scene.add(sky);
 const desk=new T.PointLight(0xc9dce6,0,9,2);desk.position.set(-1.3,3.3,1.24);room.add(desk);
 const edge=new T.PointLight(0xaa7550,0,6,2);edge.position.set(2.1,2.13,-1.32);room.add(edge);
 const screenGlow=new T.PointLight(0xa8d5b7,0,2.65,2);screenGlow.position.set(-.05,1.64,.50);room.add(screenGlow);
 shell(V,0,5.05,3.68,7.8,3.45,true);shell(V,0,-1.85,7.1,5.8,3.85);
 for(const q of [-1,1]){
  box(V,slate,q*1.72,1.7,3.06,.22,3.42,.51);
  box(V,enamel,q*1.58,1.7,3.08,.08,3.40,.17);
  box(V,enamel,q*1.32,1.42,1.18,.19,2.83,.24);
  box(V,black,q*1.40,1.4,1.18,.34,2.81,.15);
  for(let i=0;i<6;i++)box(V,slate,q*1.45,.028,7.65-i*.93,.25,.037,.89);
 }
 box(V,slate,0,3.24,3.06,3.55,.39,.61);
 for(const q of [-1,1]){
  for(const z of [6.8,4.8,2.1]){box(V,black,q*1.68,.78,z,.065,.69,.52);for(let n=0;n<9;n++)box(V,enamel,q*1.637,.49+n*.074,z,.023,.024,.44);}
 }
 box(V,white,0,2.97,1.18,2.83,.19,.22);box(V,black,0,.13,1.18,2.83,.23,.27);
 const corridorFixtures=addCorridorFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive},box,rail);
 addRoundedDoorway(T,V,{black,slate,enamel,silver,rubber},{compact});
 const glazed=std(0x929186,.39,.14,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 node(capture(new T.PlaneGeometry(2.55,2.61)),glazed,[0,1.51,1.184],vault);
 const handOil=basic(0x8c7c69,{transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<17;i++){const o=node(unit,handOil,[-1.03+value(i+60)*2.06,1.31+value(i+84)*1.5,1.199],vault);o.scale.set(.011+value(i+100)*.018,.06+value(i+140)*.54,.0015);o.rotation.z=value(i+170)*.09;}
 const leaves=[-1,1].map(q=>{
  const g=new T.Group();g.position.set(q*.755,1.49,3.057);vault.add(g);
  const trim=new Assembly();
  addRoundedDoorLeaf(T,trim,{black,slate,enamel,silver,bronze,olive},q,{compact});
  const seal=basic(0x794635);trim.box(seal,[.028,.45,.03],[-q*.65,.19,.228],[0,0,0],.011,false);
  trim.build(g);for(const item of trim.items)item.geometry.dispose();geometry.push(...trim.meshes.map(m=>m.geometry));
  return {g,q,seal};
 });
 const panels=[7.55,6.32,5.09,3.86,2.37,-.67,-3.36].map((z,i)=>{
  const y=i<5?3.29:3.71;box(V,slate,0,y+.045,z,1.82,.16,.29);
  const a=node(unit,basic(0x161b22),[0,y-.06,z],vault);a.scale.set(1.55,.024,.15);
  const light=new T.PointLight(0xbcd8eb,0,6);light.position.set(0,y-.25,z);vault.add(light);
  return{a,light,t:35.05+i*.46};
 });
 // Soft static occlusion for the large fixtures: the prop scale reads without enabling
 // expensive shadow maps on the mobile cinematic. The same shaft meshes run on WebGL/WebGPU.
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=64;
 const contactCtx=contactCanvas.getContext('2d');
 const contactGradient=contactCtx.createRadialGradient(32,32,1,32,32,32);
 contactGradient.addColorStop(0,'rgba(3,8,13,.83)');
 contactGradient.addColorStop(.59,'rgba(3,8,13,.58)');
 contactGradient.addColorStop(1,'rgba(3,8,13,0)');
 contactCtx.fillStyle=contactGradient;contactCtx.fillRect(0,0,64,64);
 const contactMap=new T.CanvasTexture(contactCanvas);textures.push(contactMap);
 const contactMat=basic(0xffffff,{map:contactMap,transparent:true,opacity:.0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const contactGeo=capture(new T.PlaneGeometry(1,1)),shadowBatch=new Assembly();
 for(const [x,z,w,d] of [[0,-2.14,3.8,3.32],[-2.50,-2.69,1.58,1.78],[2.53,-2.51,1.24,1.27],[-2.54,-4.10,1.19,1.13],[2.54,-4.10,1.19,1.13],[-1.40,1.16,.60,.77],[1.40,1.16,.60,.77]]){
  shadowBatch.add(contactGeo,contactMat,matrix([x,.038,z],[-Math.PI*.5,0,0],[w,d,1]),false);
 }
 shadowBatch.build(vault);for(const item of shadowBatch.items)item.geometry.dispose();
 geometry.push(...shadowBatch.meshes.map(m=>m.geometry));
 for(const m of shadowBatch.meshes)m.renderOrder=1;
 const shaftCanvas=document.createElement('canvas');shaftCanvas.width=64;shaftCanvas.height=128;
 const shaftCtx=shaftCanvas.getContext('2d'),shaftData=shaftCtx.createImageData(64,128);
 for(let y=0;y<128;y++)for(let x=0;x<64;x++){
  const u=x/63,v=y/127,i=(y*64+x)*4;
  const opacity=Math.pow(Math.sin(Math.PI*u),1.85)*Math.sin(Math.PI*(.11+v*.78))*(1-v*.65);
  shaftData.data[i]=shaftData.data[i+1]=shaftData.data[i+2]=255;shaftData.data[i+3]=Math.round(opacity*255);
 }
 shaftCtx.putImageData(shaftData,0,0);
 const shaftMap=new T.CanvasTexture(shaftCanvas);textures.push(shaftMap);
 const shaftMat=(color)=>basic(color,{map:shaftMap,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 const corridorShaft=shaftMat(0xaccfe8),creationShaft=shaftMat(0xb6d6dc);
 function shaft(a,b,r0,r1,mat){
  const [x0,y0,z0]=a,[x1,y1,z1]=b,batch=new Assembly();
  for(const theta of [0,Math.PI*.5,Math.PI*.25]){
   const c=Math.cos(theta),s=Math.sin(theta),g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([x0-c*r0,y0,z0-s*r0,x0+c*r0,y0,z0+s*r0,x1+c*r1,y1,z1+s*r1,x1-c*r1,y1,z1-s*r1],3));
   g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
   batch.add(g,mat,null,false);g.dispose();
  }
  batch.build(vault);for(const p of batch.items)p.geometry.dispose();
  geometry.push(...batch.meshes.map(o=>o.geometry));for(const m of batch.meshes)m.renderOrder=2;
  return batch.meshes;
 }
 const hallRayMeshes=shaft([0,3.07,2.38],[.13,.53,3.38],.115,.49,corridorShaft);
 const roomRayMeshes=[
  ...shaft([-.87,3.34,-2.33],[-.47,1.13,-1.89],.07,.42,creationShaft),
  ...shaft([.77,3.45,-2.66],[.45,1.12,-2.02],.065,.36,creationShaft),
 ];
 const technical=createTechnicalFloorKit(T,vault,{low:compact,accent:0xb5ddd5});
 technical.add('reconstruction',{x1:-3.18,x2:3.18,z1:-4.55,z2:.76},{y:.013,nominal:.66,approach:{axis:'x',side:1,centre:0,width:2.6}});
 const reconstruction=addReconstructionFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive,white},box,rail,{
  round(m,x,y,z,w,h,d,r,rx=0){V.box(m,[w,h,d],[x,y,z],[rx,0,0],r,false);},
  cylinder(m,x,y,z,r,h,rx=0){const g=new T.CylinderGeometry(r,r,h,compact?12:24);
   V.add(g,m,matrix([x,y,z],[rx,0,0]),false);g.dispose();
  }
 });
 const chamber=new T.Group();chamber.position.set(0,0,-2.16);vault.add(chamber);
 const chamberBase=new Assembly();const C=(...a)=>box(chamberBase,...a);
 for(const y of [.11,.24,.31])disc(chamberBase,y===.24?enamel:slate,0,y,0,y===.31?1.39:1.55,y===.11?.23:.134);
 const gantry=addScanGantry(T,chamberBase,{std,black,silver,bronze,rubber,olive,box,rail,matrix,textures,compact});
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3+.13,x=Math.sin(angle)*1.49,z=Math.cos(angle)*1.49;
  if(z>.52)continue; // front remains a true opening for the shot
  rail(chamberBase,silver,[[x,.23,z],[x,1.17,z],[x*.98,2.91,z],[x*.92,3.54,z]],.068);
  rail(chamberBase,bronze,[[x*.88,.39,z*.88],[x*.88,2.37,z*.88],[x*.72,3.35,z*.72]],.033);
  C(slate,x,.54,z,.23,.21,.21);C(enamel,x,2.95,z,.24,.21,.22);
 }
 // Flanged channels, isolation shoes and lower cable returns for a believable machine.
 for(const side of [-1,1]){
  for(const z of [-.68,.22,.85]){
   C(black,side*1.03,.389,z,.38,.118,.31);
   C(silver,side*1.15,.455,z,.083,.045,.086);
   C(black,side*1.15,.481,z,.043,.012,.048);
  }
  for(const a of [-.94,-.48,.48,.94]){
   const x=side*Math.cos(a)*1.47,z=Math.sin(a)*1.47;
   C(enamel,x,.171,z,.17,.13,.15,-a*side);
   C(silver,x*.993,.239,z,.074,.026,.07,-a*side);
  }
  rail(chamberBase,bronze,[[side*.67,.23,.96],[side*1.01,.25,1.12],[side*1.27,.28,.84],[side*1.32,.31,.16],[side*1.36,.41,-.39]],.021);
  rail(chamberBase,rubber,[[side*.74,.23,.94],[side*1.05,.26,1.07],[side*1.22,.31,.78],[side*1.25,.33,.13],[side*1.27,.44,-.43]],.025);
 }
 for(const z of [-.86,-.48,-.10,.28,.66]){
  C(black,0,.470,z,.91,.095,.082);
  for(const side of [-1,1])C(silver,side*.389,.522,z,.057,.020,.071);
 }
 for(const side of [-1,1]){
  C(silver,side*.366,.745,.09,.024,.024,1.91);
  C(slate,side*.405,.702,.09,.073,.107,1.98);
  for(const z of [-.64,.09,.82])C(black,side*.43,.757,z,.06,.048,.118);
 }
 const bayStatus=[];
 for(const q of [-1,1]){
  const m=basic(0x151b20),wire=node(unit,m,[q*1.15,.709,.58],chamber);wire.scale.set(.014,.036,.90);
  const well=node(unit,m,[q*1.06,2.72,-.78],chamber);well.scale.set(.033,.48,.019);
  bayStatus.push({m,q});
 }
 const bayFill=new T.PointLight(0xb9dbef,0,4.3,2);bayFill.position.set(-1.41,2.41,1.01);chamber.add(bayFill);
 const bayRim=new T.PointLight(0xa6c8c0,0,3.8,2);bayRim.position.set(1.46,2.6,-.95);chamber.add(bayRim);
 const half=capture(new T.CylinderGeometry(1.48,1.48,2.91,compact?26:44,1,true,1.30,3.50));
 node(half,std(0x8db0bd,.26,.18,{transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}),[0,1.82,0],chamber);
 // A tapered cradle with convex ends and a stepped rounded supporting frame.
 function cradlePart(m,x,y,z,width,length,depth,b){
  const W=width*.5,L=length*.5,profile=new T.Shape();
  profile.moveTo(-W*.49,-L);
  profile.bezierCurveTo(-W*.91,-L*.95,-W,-L*.66,-W,-L*.38);
  profile.bezierCurveTo(-W,L*.00,-W*.83,L*.24,-W*.77,L*.59);
  profile.bezierCurveTo(-W*.72,L*.82,-W*.57,L,-W*.38,L);
  profile.lineTo(W*.38,L);
  profile.bezierCurveTo(W*.57,L,W*.72,L*.82,W*.77,L*.59);
  profile.bezierCurveTo(W*.83,L*.24,W,L*.00,W,-L*.38);
  profile.bezierCurveTo(W,-L*.66,W*.91,-L*.95,W*.49,-L);
  profile.closePath();
  const g=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:compact?1:3,curveSegments:compact?5:12,steps:1});
  chamberBase.add(g,m,matrix([x,y,z],[-Math.PI*.5,0,0]),false);g.dispose();
 }
 for(const x of [-.90,.90]){
  // Two silver pump manifolds sit in flanged isolation cradles.
  cradlePart(black,x,.365,0,.42,1.58,.11,.022);
  const impeller=new T.CylinderGeometry(.132,.156,1.13,compact?12:24);
  chamberBase.add(impeller,slate,matrix([x,.629,-.025],[Math.PI*.5,0,0]),false);impeller.dispose();
  for(const z of [-.64,.59]){
   const flange=new T.CylinderGeometry(.165,.165,.075,compact?12:24);
   chamberBase.add(flange,silver,matrix([x,.63,z],[Math.PI*.5,0,0]),false);flange.dispose();
  }
  for(const z of [-.40,.0,.40]){
   const ring=new T.TorusGeometry(.144,.012,6,compact?16:27);
   chamberBase.add(ring,bronze,matrix([x,.63,z]),false);ring.dispose();
  }
  rail(chamberBase,bronze,[[x,.643,.65],[x,.68,.78],[x*.86,.693,.87],[x*.72,.635,.83],[x*.63,.60,.71]],.021);
 }
 cradlePart(slate,0,.478,.060,.82,1.99,.23,.033);
 const liner=std(0x557178,.84,.035),bedFoam=std(0xa6b3ae,.87,.035);
 cradlePart(liner,0,.738,.06,.705,1.91,.067,.028);
 cradlePart(bedFoam,0,.810,.15,.61,1.46,.036,.024);
 const pillow=new T.SphereGeometry(1,compact?12:24,compact?8:14);
 chamberBase.add(pillow,bedFoam,matrix([0,.856,-.615],[-.10,0,0],[.227,.048,.162]),false);pillow.dispose();
 for(const x of [-.308,.308]){
  rail(chamberBase,rubber,[[x*.67,.835,-.83],[x*.94,.842,-.62],[x,.841,-.32],[x*.98,.835,.26],[x*.79,.832,.65],[x*.48,.823,.92]],.018);
  for(const z of [-.51,-.18,.18,.51,.73])C(silver,x,.787,z,.052,.025,.091);
 }

 for(const z of [-.52,.57])C(silver,0,.43,z,.97,.07,.155);
 for(const side of [-1,1]){
  const bx=side*1.0;rail(chamberBase,black,[[bx,3.47,0],[bx*1.31,2.87,-.57],[bx*1.22,1.34,-.6],[bx,.68,-.46]],.035);
  const ring=capture(new T.CircleGeometry(.014,13));
  node(ring,basic(0xf3efca),[side*.68,.55,1.46],chamber);
 }
 C(slate,1.51,1.32,-.69,.36,.78,.50);C(enamel,1.51,1.42,-.421,.36,.33,.06);
 const lil=basic(0x52273f),blu=basic(0x294155);
 const l1=node(unit,lil,[1.445,1.44,-.384],chamber),l2=node(unit,blu,[1.572,1.44,-.384],chamber);for(const l of [l1,l2])l.scale.set(.047,.036,.012);
 const bcv=document.createElement('canvas');bcv.width=320;bcv.height=148;
 const bc=bcv.getContext('2d');bc.fillStyle='#061314';bc.fillRect(0,0,320,148);
 bc.fillStyle='#9dc4bd';bc.font='15px '+DOTO_CANVAS;bc.fillText('BIO-SYNTHETIC RECONSTRUCTION',14,31);bc.fillText('NEURAL TEMPLATE .... LOADED',14,64);bc.fillText('BODY MATRIX ... INITIALIZING',14,100);
 const btx=new T.CanvasTexture(bcv);btx.colorSpace=T.SRGBColorSpace;textures.push(btx);
 const prompt=node(capture(new T.PlaneGeometry(.32,.147)),basic(0xffffff,{map:btx}),[1.51,1.51,-.381],chamber);prompt.visible=false;
 for(const [a,parent] of [[A,room],[V,vault],[chamberBase,chamber]]){a.build(parent);for(const p of a.items)p.geometry.dispose();geometry.push(...a.meshes.map(m=>m.geometry));}
 // Life-sized blue silhouette, distinct head/neck/torso/arms/legs, without facial detail.
 const vox=[],step=compact?.034:.024;
 const ell=(x,y,z,a,b,c,rx,ry,rz)=>((x-a)/rx)**2+((y-b)/ry)**2+((z-c)/rz)**2;
 for(let z=.82;z>-.86;z-=step)for(let y=.89;y<1.24;y+=step)for(let x=-.34;x<=.34;x+=step){
  const ax=Math.abs(x);
  const h=Math.min(
   ell(x,y,z,0,1.043,-.690,.115,.130,.151), // closed, featureless head
   ell(x,y,z,0,.996,-.508,.070,.091,.119),
   ell(x,y,z,0,1.025,-.305,.207,.110,.222), // upper trunk
   ell(x,y,z,0,.986,-.045,.154,.095,.193),
   ell(x,y,z,0,1.000,.127,.158,.099,.160), // pelvis
   ell(ax,y,z,.191,.996,-.363,.062,.066,.103), // shoulder
   ell(ax,y,z,.223,.969,-.211,.045,.053,.155),
   ell(ax,y,z,.252,.948,.012,.040,.050,.181),
   ell(ax,y,z,.271,.935,.195,.037,.032,.069), // hands stay silhouette only
   ell(ax,y,z,.090,.974,.298,.077,.068,.206), // two thighs
   ell(ax,y,z,.103,.949,.496,.056,.055,.103),
   ell(ax,y,z,.112,.946,.630,.047,.048,.161), // two shins
   ell(ax,y,z,.115,.932,.782,.047,.039,.083));
  if(h>.56&&h<=1.05)vox.push([x,y,z]);
 }
 const voxels=new T.InstancedMesh(capture(new T.OctahedronGeometry(step*.51,0)),basic(0xffffff),vox.length);
 const temp=new T.Object3D(),color=new T.Color(),fine=new T.Color(0x9addff),dull=new T.Color(0x2373ec);
 for(let i=0;i<vox.length;i++){
  temp.position.set(...vox[i]);temp.rotation.set(value(i)*1.8,value(i+33)*2.1,0);temp.updateMatrix();
  voxels.setMatrixAt(i,temp.matrix);voxels.setColorAt(i,color.copy(dull).lerp(fine,value(i)));
 }
 voxels.instanceMatrix.needsUpdate=true;voxels.instanceColor.needsUpdate=true;voxels.computeBoundingSphere();voxels.count=0;chamber.add(voxels);

 const armMat=std(0x97a8af,.37,.57),jointMat=std(0x345561,.45,.61);
 const cyl=capture(new T.CylinderGeometry(1,1,1,compact?10:16));
 const upper=node(cyl,armMat,null,chamber),fore=node(cyl,white,null,chamber),hydraulic=node(cyl,bronze,null,chamber);
 // Mechanical sleeves and link collars travel with the original joint chain.
 const sleeves=[
  {part:node(cyl,slate,null,chamber),seg:0,a:.06,b:.19,r:.133},
  {part:node(cyl,silver,null,chamber),seg:0,a:.19,b:.222,r:.138},
  {part:node(cyl,enamel,null,chamber),seg:0,a:.24,b:.72,r:.115},
  {part:node(cyl,slate,null,chamber),seg:0,a:.80,b:.92,r:.124},
  {part:node(cyl,slate,null,chamber),seg:1,a:.05,b:.19,r:.112},
  {part:node(cyl,silver,null,chamber),seg:1,a:.21,b:.244,r:.108},
  {part:node(cyl,enamel,null,chamber),seg:1,a:.26,b:.66,r:.094},
  {part:node(cyl,black,null,chamber),seg:1,a:.70,b:.78,r:.102},
  {part:node(cyl,slate,null,chamber),seg:1,a:.86,b:.96,r:.108},
 ];
 const hose=node(cyl,rubber,null,chamber);
 const jig=node(capture(new T.SphereGeometry(1,15,12)),jointMat,null,chamber);jig.scale.setScalar(.143);
 const pivot=node(capture(new T.SphereGeometry(1,12,10)),jointMat,null,chamber);pivot.scale.setScalar(.122);
 const optic=new T.Group();chamber.add(optic);
 const neck=node(cyl,enamel,[0,-.06,0],optic);neck.scale.set(.084,.22,.084);
 const hood=node(cyl,slate,[0,-.19,0],optic);hood.scale.set(.112,.13,.112);
 const opticCollar=node(cyl,silver,[0,-.116,0],optic);opticCollar.scale.set(.113,.023,.113);
 const opticRim=node(cyl,black,[0,-.251,0],optic);opticRim.scale.set(.103,.026,.103);
 const opticFins=new Assembly();
 for(let a=0;a<8;a++){
  const t=a*Math.PI*.25;box(opticFins,slate,.101*Math.cos(t),-.168,.101*Math.sin(t),.028,.102,.017,-t);
 }
 opticFins.build(optic);for(const item of opticFins.items)item.geometry.dispose();
 geometry.push(...opticFins.meshes.map(m=>m.geometry));
 const activeLens=basic(0xa6d7ff);
 const lens=node(cyl,activeLens,[0,-.26,0],optic);lens.scale.set(.053,.013,.053);
 const laser=node(cyl,basic(0xdceeff,{transparent:true,opacity:.84,depthWrite:false}),null,chamber);
 const beamAura=node(cyl,basic(0x4ca3ff,{transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending}),null,chamber);
 const beamSpot=node(capture(new T.TorusGeometry(.026,.002,5,20)),basic(0xa2d7ff,{transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending}),null,chamber);
 beamSpot.rotation.x=-Math.PI*.5;
 const sparkCount=compact?16:30,sparks=new T.InstancedMesh(capture(new T.OctahedronGeometry(1)),basic(0xffffff),sparkCount);
 const sparkRGB=new T.Color(),origin=new T.Vector3(),sparkSeeds=Array.from({length:sparkCount},(_,i)=>[value(9000+i),value(9150+i),value(9300+i),value(9450+i)]);
 sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);chamber.add(sparks);
 for(let i=0;i<sparkCount;i++)sparks.setColorAt(i,sparkRGB.setHex(i%7===0?0xc1ebff:i%5===0?0x599dff:i%3===0?0xb5daff:0x2d83ff));
 // Volumetric-looking soft optics; no screen-wide bloom or extra shadow map.
 const laserCanvas=document.createElement('canvas');laserCanvas.width=laserCanvas.height=96;
 const lc=laserCanvas.getContext('2d'),lg=lc.createRadialGradient(48,48,1,48,48,47);
 lg.addColorStop(0,'rgba(250,255,255,.92)');lg.addColorStop(.15,'rgba(174,217,255,.66)');
 lg.addColorStop(.40,'rgba(84,170,255,.32)');lg.addColorStop(.67,'rgba(65,118,255,.14)');lg.addColorStop(1,'rgba(55,128,255,0)');
 lc.fillStyle=lg;lc.fillRect(0,0,96,96);
 const haloMap=new T.CanvasTexture(laserCanvas);haloMap.colorSpace=T.SRGBColorSpace;textures.push(haloMap);
 const haloMat=new T.SpriteMaterial({map:haloMap,color:0x9fc8ff,opacity:.74,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});material.push(haloMat);
 const opticsHalo=new T.Sprite(haloMat),impactHalo=new T.Sprite(haloMat);
 opticsHalo.scale.set(.24,.24,1);impactHalo.scale.set(.26,.26,1);opticsHalo.renderOrder=impactHalo.renderOrder=5;chamber.add(opticsHalo,impactHalo);
 const assemblyCount=compact?34:66,assemblers=new T.InstancedMesh(capture(new T.OctahedronGeometry(1,0)),basic(0xffffff),assemblyCount);
 assemblers.instanceMatrix.setUsage(T.DynamicDrawUsage);assemblers.frustumCulled=false;chamber.add(assemblers);
 const particlePoint=new T.Vector3(),particleOrigin=new T.Vector3();
 for(let i=0;i<assemblyCount;i++)assemblers.setColorAt(i,sparkRGB.setHex(i%11===0?0xe0f3ff:i%7===0?0x6cb3ff:0x92d6ff));
 // The last insert shows only a small hand, not a face or a new character rig.
 const hand=new T.Group();hand.position.set(.248,.999,.339);hand.visible=false;chamber.add(hand);
 const synthSkin=std(0xa09280,.77,.02,{emissive:0x291e15,emissiveIntensity:.045});
 const nail=std(0xa89880,.57,.02);
 const ellipsoid=capture(new T.SphereGeometry(1,16,10));
 const pad=node(ellipsoid,std(0x405c5c,.89,.06),[.250,.951,.350],chamber);pad.scale.set(.142,.029,.177);pad.visible=false;
 const support=new T.Group();support.position.set(.250,.933,.350);chamber.add(support);support.visible=false;
 const rest=new Assembly();
 rest.box(liner,[.253,.126,.290],[0,-.023,0],[0,0,0],.027,false);
 for(const x of [-.090,.090])rest.box(silver,[.066,.031,.24],[x,-.066,0],[0,0,0],.008,false);
 rest.build(support);for(const p of rest.items)p.geometry.dispose();geometry.push(...rest.meshes.map(m=>m.geometry));
 // One welded skin surface for the palm, wrist, thumb web and fingers.
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const handBind=new Int16Array(decode(HAND_SHAPE.p).buffer),handWeights=decode(HAND_SHAPE.w);
 const handGeometry=capture(new T.BufferGeometry()),handPositions=new T.BufferAttribute(new Float32Array(handBind.length),3);
 handGeometry.setAttribute('position',handPositions.setUsage(T.DynamicDrawUsage));
 handGeometry.setIndex(new T.BufferAttribute(new Uint16Array(decode(HAND_SHAPE.i).buffer),1));
 const palm=node(handGeometry,synthSkin,null,hand);palm.frustumCulled=false;
 const fingernails=[
  [-.033,-.0012,.087,.0043,.0075],[-.014,.0008,.113,.0045,.0085],[.007,.0018,.122,.0047,.0088],
  [.025,.0018,.104,.0043,.0081],[.056,.0020,.052,.0050,.0078]
 ].map(([x,y,z,rx,rz],i)=>{
  const o=node(ellipsoid,nail,null,hand);o.scale.set(rx,.00118,rz);o.rotation.y=i===4?.42:.10;
  return {o,x,y,z};
 });
 // Same sculpt drives the visible atom cloud, with evenly scattered triangle samples.
 const particleN=compact?1130:2400,particleGeo=capture(new T.BufferGeometry());
 const particlePos=new T.BufferAttribute(new Float32Array(particleN*3),3).setUsage(T.DynamicDrawUsage);
 const particleCol=new Float32Array(particleN*3),samples=new Float32Array(particleN*5);
 const handIndices=handGeometry.index.array;
 const c1=new T.Color(0x1b98ed),c2=new T.Color(0xd0ffff);
 for(let i=0;i<particleN;i++){
  const h=(Math.floor(value(2701+i)*handIndices.length/3))*3;
  const u=Math.sqrt(value(i+3121)),v=value(5172+i);
  samples.set([handIndices[h],handIndices[h+1],handIndices[h+2],1-u,u*(1-v)],i*5);
  const a=value(i+914),k=i*3;
  particleCol[k]=c1.r+(c2.r-c1.r)*a;particleCol[k+1]=c1.g+(c2.g-c1.g)*a;particleCol[k+2]=c1.b+(c2.b-c1.b)*a;
 }
 particleGeo.setAttribute('position',particlePos);particleGeo.setAttribute('color',new T.BufferAttribute(particleCol,3));
 const handCloudMat=new T.PointsMaterial({vertexColors:true,size:.00215,transparent:true,opacity:.91,depthWrite:false,blending:T.AdditiveBlending,map:haloMap,toneMapped:false});
 material.push(handCloudMat);
 const handCloud=new T.Points(particleGeo,handCloudMat);handCloud.frustumCulled=false;handCloud.visible=reconstructionOnly;hand.add(handCloud);
 const fingerMotion=new Float32Array(5);
 const fingerLift=[.0031,.0100,.0108,.0066,.0023];
 const fingerCurl=[.0015,.0044,.0048,.0032,.0018];
 function shapeHand(tc){
  for(let i=0;i<5;i++){
   const at=.43+i*.082;
   fingerMotion[i]=Math.sin(Math.PI*ease(at,at+.77,tc));
  }
  for(let i=0,j=0;i<handWeights.length;i+=2,j+=3){
   const f=handWeights[i],influence=handWeights[i+1]/255,m=fingerMotion[f]*influence;
   handPositions.array[j  ]=handBind[j  ]*1e-5+(f-2)*.00048*m;
   handPositions.array[j+1]=handBind[j+1]*1e-5+fingerLift[f]*m;
   handPositions.array[j+2]=handBind[j+2]*1e-5-fingerCurl[f]*m;
  }
  handPositions.needsUpdate=true;
  if(reconstructionOnly){
   const arr=handPositions.array,d=particlePos.array;
   for(let i=0,j=0;i<particleN;i++,j+=5){
    const a=3*samples[j],b=3*samples[j+1],c=3*samples[j+2],p=samples[j+3],q=samples[j+4],r=1-p-q;
    const k=3*i,w=.0013*Math.sin(tc*3+i*8.15);
    d[k]=p*arr[a]+q*arr[b]+r*arr[c]+w;
    d[k+1]=p*arr[a+1]+q*arr[b+1]+r*arr[c+1]+w*.72;
    d[k+2]=p*arr[a+2]+q*arr[b+2]+r*arr[c+2]+w*.56;
   }
   particlePos.needsUpdate=true;
  }else handGeometry.computeVertexNormals();
  for(let i=0;i<5;i++){
   const {o,x,y,z}=fingernails[i],m=fingerMotion[i];
   o.position.set(x+(i-2)*.00045*m,y+fingerLift[i]*.96*m,z-fingerCurl[i]*m);
   o.rotation.x=-.19*m;
  }
 }
 shapeHand(0);
 const trace=new T.PointLight(0x62a5ff,0,4);chamber.add(trace);
 const span=new T.Vector3(),yAxis=new T.Vector3(0,1,0),sleeveA=new T.Vector3(),sleeveB=new T.Vector3();
 const align=(obj,a,b,r)=>{span.subVectors(b,a);obj.scale.set(r,span.length(),r);obj.position.copy(a).lerp(b,.5);obj.quaternion.setFromUnitVectors(yAxis,span.normalize());};
 const connectorDuration=1.55, recStart=34.85-connectorDuration;
 let t=reconstructionOnly?recStart:0,lastPaint='',loaded=true,disposed=false,s=pixelsAt(t),lastCue=0;
 function crt(next){
  const key=next.crt+Math.trunc(next.t*17);if(key===lastPaint)return;lastPaint=key;
  c.fillStyle=next.crt==='off'?'#080c0e':'#071211';c.fillRect(0,0,512,288);
  if(next.crt!=='off'){
   c.fillStyle='rgba(53,106,82,.10)';for(let j=0;j<288;j+=4)c.fillRect(0,j,512,1);
   c.fillStyle='rgba(178,219,192,.072)';c.fillRect(7,(next.t*29)%282,498,6);
  }
  if(next.crt==='cursor'&&Math.sin(next.t*8)>-.2){c.fillStyle='#d2e7dd';c.fillRect(28,41,9,13);}
  if(next.crt==='boot')scanText(c,boot,Math.ceil((next.t-11.65)*1.10));
  if(next.crt==='guardians')scanText(c,keepers,Math.ceil((next.t-26.0)*2.5));
  if(next.crt==='restore')scanText(c,restore,Math.ceil((next.t-29.9)*2.3));
  for(const p of next.dots)if(p.visible){c.shadowColor=p.color;c.shadowBlur=9;c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),4,4);c.shadowBlur=0;}
  cv.needsUpdate=true;
 }
 function update(dt,camera){
  const before=t;t=Math.min(PIXELS_DURATION,t+Math.max(0,dt||0));s=pixelsAt(t);if(!reconstructionOnly)crt(s);
  const connector=reconstructionOnly&&t<34.85;
  while(lastCue<POST_CREDIT_CUES.length&&POST_CREDIT_CUES[lastCue].t<=t){const e=POST_CREDIT_CUES[lastCue++];if(e.t>before)cue(e);}
  relay.visible=connector;
  room.visible=s.scene==='terminal';vault.visible=s.scene==='corridor'||s.scene==='chamber';
  desk.intensity=18*ease(4.0,6.5,t)*(1-ease(33.55,34.3,t));edge.intensity=4*ease(5.2,6.4,t);screenGlow.intensity=s.crt==='off'?0:1.5;
  deadTube.visible=t>4.18&&t<34.3;tubeHousing.color.setHex(t<5.2||t>33.2?0x667276:0xa8bbbe);
  diodeMat.color.setHex(s.bootLamp&&(t>8||Math.sin(t*7)>0)?0xf0af6b:0x2d2920);if(s.fan)fan.rotation.z-=dt*7.7;
  for(const {a,light,t:at} of panels){const lightOn=ease(at,at+.39,t);light.intensity=lightOn*14;a.material.color.setRGB(.62*lightOn,.78*lightOn,.89*lightOn);}
  for(const {g,q,seal} of leaves){g.position.x=q*(.755+1.65*s.door);seal.color.setHex(s.door>.30?0x519782:0x9b563c);}
  const handDark=1-ease(53.42,53.85,t);
  contactMat.opacity=.73*ease(36.40,39.10,t);
  corridorShaft.opacity=.15*ease(36.38,37.40,t)*(1-ease(40.3,42.9,t));
  creationShaft.opacity=.105*ease(39.65,41.43,t)*handDark;
  for(const mesh of shadowBatch.meshes)mesh.visible=contactMat.opacity>0;
  for(const mesh of hallRayMeshes)mesh.visible=corridorShaft.opacity>0;
  for(const mesh of roomRayMeshes)mesh.visible=creationShaft.opacity>0;
  const power=ease(39.1,41.25,t),scanPower=ease(45.8,47.1,t)*(1-ease(53.35,53.85,t));
  bayFill.intensity=(1.75*power+1.35*scanPower)*(1-ease(53.45,53.85,t));
  bayRim.intensity=2.2*power*(1-ease(53.60,53.85,t));
  for(const {m,q} of bayStatus){
   const alive=power*(.35+.65*ease(q<0?43.4:44.2,46.6,t));
   if(q<0)m.color.setRGB(.62*alive,.33*alive,.49*alive);
   else m.color.setRGB(.29*alive,.51*alive,.64*alive);
  }
  lil.color.setHex(s.secondary?0xff94c6:0x52273f);blu.color.setHex(s.secondary?0x8edaff:0x294155);
  prompt.visible=t>42;
  const body=ease(46,53.24,t);
  const count=Math.floor(body*vox.length),unsettled=Math.min(assemblyCount,Math.round(assemblyCount*(1-ease(53.05,53.72,t))));
  const settled=Math.max(0,count-unsettled);
  voxels.count=settled;
  // The head traverses a continuous path instead of jumping between voxel indices.
  const scan=0.795-1.50*body,nod=ease(43.0,47.78,t);
  const xScan=.057*Math.sin(t*7.7)*ease(45.75,47.6,t)*(1-ease(52.62,53.79,t));
  const mount=new T.Vector3(-.77,3.46,-.57),elbow=new T.Vector3(-.49+.47*ease(43,50,t),2.29+.16*Math.cos(t*.083),.38),
   head=new T.Vector3(xScan*.60,2.11-.48*nod,scan+.051),mark=new T.Vector3(xScan,1.02,scan);
  align(upper,mount,elbow,.103);align(fore,elbow,head,.087);align(hydraulic,mount.clone().add(new T.Vector3(-.11,0,0)),elbow.clone().add(new T.Vector3(-.1,.12,0)),.038);
  for(const {part,seg,a,b,r} of sleeves){
   const start=seg?elbow:mount,end=seg?head:elbow;
   align(part,sleeveA.copy(start).lerp(end,a),sleeveB.copy(start).lerp(end,b),r);
  }
  align(hose,sleeveA.set(elbow.x-.133,elbow.y+.06,elbow.z+.044),sleeveB.set(head.x-.105,head.y-.027,head.z+.058),.025);
  jig.position.copy(elbow);pivot.position.copy(mount);optic.position.copy(head);
  const handInsert=s.hand,beamOn=s.linelight&&!handInsert;
  laser.visible=beamAura.visible=beamSpot.visible=sparks.visible=opticsHalo.visible=impactHalo.visible=assemblers.visible=beamOn;
  if(beamOn){
   origin.copy(head);origin.y-=.265;
   align(laser,origin,mark,.0045);
   align(beamAura,origin,mark,.017+.003*Math.sin(t*6.2));
   opticsHalo.position.copy(origin);opticsHalo.position.y-=.016;
   impactHalo.position.copy(mark);impactHalo.position.y+=.018;
   impactHalo.scale.setScalar(.235+.044*Math.sin(t*6.8));
   assemblers.count=Math.min(unsettled,count);
   for(let j=0;j<assemblers.count;j++){
    const v=vox[settled+j],u=1-(j+1)/(assemblers.count+1),f=u*u*(3-2*u);
    const angle=j*2.39996323+t*(1.55+(j%3)*.51),radius=(.035+.13*(1-u))*(.6+.4*value(j+4500));
    particleOrigin.set(origin.x+radius*Math.cos(angle),origin.y-(.04+value(j+8380)*.22),origin.z+radius*Math.sin(angle));
    particlePoint.set(v[0],v[1],v[2]);
    temp.position.copy(particleOrigin).lerp(particlePoint,f);
    temp.position.x+=Math.cos(angle)*radius*.28*(1-f);
    temp.position.y+=.087*Math.sin(Math.PI*f);
    temp.rotation.set(angle*.13,angle,angle*.39);
    const a=step*(.08+.21*f);
    temp.scale.set(a,a*(1.9-.83*f),a);temp.updateMatrix();
    assemblers.setMatrixAt(j,temp.matrix);
   }
   assemblers.instanceMatrix.needsUpdate=true;
   beamSpot.position.copy(mark);beamSpot.position.y-=.018;
   beamSpot.scale.setScalar(.78+.18*Math.sin(t*14));
   for(let i=0;i<sparkCount;i++){
    const [life,heading,spread,pace]=sparkSeeds[i],u=(life+(1.05+pace*.9)*t)%1,h=heading*6.2831853,r=(.018+spread*.097)*u;
    temp.position.set(mark.x+r*Math.cos(h),mark.y+.011+Math.sin(u*Math.PI)*(.024+pace*.11),mark.z+r*Math.sin(h));
    const a=.0007+(1-u)*.0034*(.45+spread);
    temp.scale.set(a,a*(1+pace*1.6),a);temp.rotation.set(u*.8,h,heading*.7);temp.updateMatrix();sparks.setMatrixAt(i,temp.matrix);
   }
   sparks.instanceMatrix.needsUpdate=true;
  }
  hand.visible=pad.visible=support.visible=handInsert;voxels.visible=!handInsert;
  if(reconstructionOnly){palm.visible=false;for(const {o} of fingernails)o.visible=false;}

  if(handInsert){
   const tc=t-53.85;
   shapeHand(tc);
   trace.position.set(.309,1.14,.434);trace.intensity=reconstructionOnly?.75:.11;
  }else{trace.position.copy(mark);trace.intensity=beamOn?5.0+.45*Math.sin(t*6.2):0;}
  lens.visible=beamOn;
  if(connector){
   const u=ease(recStart,34.85,t);
   // Tight insert of the existing feed into the terminal, then the corridor cut.
   if(camera){
    camera.position.set(1.02-.10*u,.770+.027*u,1.01-.064*u);
    camera.lookAt(.355,.895,.32);camera.fov=33;
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   }
   desk.position.set(.38,1.01,.70);desk.color.setHex(0x5bcde9);desk.intensity=.87;
   s.black=Math.max(1-ease(recStart,recStart+.22,t),ease(34.69,34.85,t));
  }else if(camera){
   const shot=pixelsCamera(t,reduced);
   if(reconstructionOnly&&t>=52.05&&!handInsert){camera.fov=43;camera.position.set(1.62,1.69,-2.18);camera.lookAt(0,1.03,-2.14);}
   else if(reconstructionOnly&&t>=46.3&&t<48.65){camera.fov=47;camera.position.set(.91,1.62,-1.03);camera.lookAt(head.x,1.29,-2.16+scan);}
   else if(handInsert){camera.fov=25;camera.position.set(.353,1.093,-1.548);camera.lookAt(.239,1.012,-1.689);}
   else{
    // Rise just enough to read the completed body as a silhouette before the hand insert.
    const peek=ease(49.65,51.72,t);
    camera.fov=shot.fov+(45-shot.fov)*peek;
    const eye=shot.eye;
    camera.position.set(eye[0]+(1.11-eye[0])*peek,eye[1]+(2.69-eye[1])*peek,eye[2]+(-.84-eye[2])*peek);
    const look=shot.look;
    camera.lookAt(look[0]*(1-peek),look[1]+(1.025-look[1])*peek,look[2]+(-2.18-look[2])*peek);
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  return s;
 }
 return {scene,ready:gltf,presentation:()=>s,
  play(){t=reconstructionOnly?recStart:0;lastCue=reconstructionOnly?POST_CREDIT_CUES.length:0;lastPaint='';s=pixelsAt(t);},tick:update,
  stats:()=>({time:t,scene:s.scene,crt:s.crt,dots:s.dots.filter(x=>x.visible).length,terminal:loaded,terminalFurniture,terminalHousing,corridorFixtures,reconstruction,gantry,voxels:voxels.count,voxelsTotal:vox.length,laser:laser.visible,particles:sparks.visible?sparks.count:0,assembling:assemblers.visible?assemblers.count:0,laserHalo:opticsHalo.visible,bodyCoverage:vox.length?voxels.count/vox.length:0,contactShadow:contactMat.opacity,roomRays:creationShaft.opacity,corridorRays:corridorShaft.opacity,door:s.door,hand:hand.visible,face:false,ended:s.ended}),
  dispose(){technical.dispose();disposed=true;for(const m of material)m.dispose();for(const g of geometry)g.dispose();for(const m of textures)m.dispose();terminal.traverse(o=>{if(o.isMesh&&!geometry.includes(o.geometry)){o.geometry.dispose();o.material?.dispose?.();}});}
 };
}
