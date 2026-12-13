import {createFilmSurfacePack} from './m20-film-detail.js?v=hd-1';
import {metricUvs} from './m19bis-front-materials.js';
import {campaignPolishedTrim} from './campaign-polished-trim.js';
import {attachPixelFloor,renderPixelPlantroom} from './m20-pixels-surface.js';
import {addReconstructionFixtures} from './m20-pixels-reconstruction.js';
import {addCorridorFixtures} from './m20-pixels-corridor.js';
import {addTerminalFurniture} from './m20-pixels-terminal-furniture.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {Assembly,matrix} from './geo.js';
import {PIXELS_DURATION,pixelsAt,pixelsCamera,POST_CREDIT_CUES,ease} from './m20-post-credits-rules.js';
const CRT='./assets/m20-deux-pixels/terminal-ancien.glb';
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
export function createPostCredits(T,{compact=false,cue=()=>{},reduced=false,detail=null}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x020407);scene.fog=new T.FogExp2(0x090d11,.047);
 const room=new T.Group(),vault=new T.Group();scene.add(room,vault);room.name='Les deux pixels / salle informatique';vault.name='Les deux pixels / annexe de reconstruction';
 const hd=detail||createFilmSurfacePack(T,{compact});
 const geometry=[],material=[],textures=[],unit=new T.BoxGeometry(1,1,1);geometry.push(unit);
 const std=(color,roughness=.66,metalness=.2,more={})=>{const m=new T.MeshStandardMaterial({color,roughness,metalness,...more});material.push(m);return m;};
 const basic=(color,more={})=>{const m=new T.MeshBasicMaterial({color,toneMapped:false,...more});material.push(m);return m;};
 const node=(g,m,p,parent)=>{const a=new T.Mesh(g,m);if(p)a.position.set(...p);parent.add(a);return a;};
 const capture=g=>{geometry.push(g);return g;};
 const stone=std(0x69787c,.91,.03), slate=std(0x304654,.48,.56),
  olive=std(0x465851,.68,.33), enamel=std(0x606d71,.53,.44),
  silver=std(0x85969a,.41,.62), black=std(0x242e34,.81,.19),
  rust=std(0x726050,.83,.37), bronze=std(0x9b6a45,.57,.53), rubber=std(0x202026,.92,.01),
  white=std(0xcfd8d9,.44,.28), cold=basic(0xa6c9d6), warn=basic(0xb59058);
 const A=new Assembly(),V=new Assembly();
 hd.apply(stone,{strength:.34});
 const box=(a,m,x,y,z,w,h,d,r=0)=>{
  const t=matrix([x,y,z],[0,r,0],[w,h,d]);
  if(m!==stone){a.add(unit,m,t,false);return;}
  const g=metricUvs(unit,t,1.68);a.add(g,m,null,false);g.dispose();
 };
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
 const wear=[
  attachPixelFloor(T,room,{z:.70,w:7.40,d:6.72,compact}),
  attachPixelFloor(T,vault,{z:5.05,w:3.43,d:7.63,compact}),
  attachPixelFloor(T,vault,{z:-1.85,w:6.84,d:5.63,compact}),
 ];
 const terminalFurniture=addTerminalFurniture(A,{enamel,black,slate,silver,olive,rust,rubber,bronze},box,rail);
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
 const terminal=new T.Group();terminal.position.set(0,1.251,-.02);room.add(terminal);
 const stub=node(capture(new T.BoxGeometry(1.03,.69,.50)),olive,[0,.30,-.10],terminal);
 const crtCanvas=document.createElement('canvas');crtCanvas.width=512;crtCanvas.height=288;
 const c=crtCanvas.getContext('2d'),cv=new T.CanvasTexture(crtCanvas);cv.colorSpace=T.SRGBColorSpace;cv.magFilter=T.LinearFilter;textures.push(cv);
 const display=node(capture(fillGlass(T,.775,.523,.039)),basic(0xffffff,{map:cv}),[0,.313,.237],terminal);
 display.name='Tube / balayage et deux pixels';
 const diodeMat=basic(0x2d2920),diode=node(capture(new T.SphereGeometry(.014,9,7)),diodeMat,[-.344,-.018,.245],terminal);diode.scale.z=.42;
 const fan=new T.Group();fan.position.set(2.85,1.78,-1.132);room.add(fan);
 for(let i=0;i<5;i++){const rotor=new T.Group();rotor.rotation.z=i*Math.PI*2/5;fan.add(rotor);const blade=node(unit,black,[.055,.005,0],rotor);blade.scale.set(.075,.026,.017);blade.rotation.z=.36;}
 const fanRing=node(capture(new T.TorusGeometry(.098,.014,7,22)),silver,[2.85,1.78,-1.119],room);
 const gltf=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL(CRT,import.meta.url).href)).then(g=>{
  if(disposed){g.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});return;}
  terminal.add(g.scene);stub.visible=false;loaded=true;
 }).catch(()=>{});
 const sky=new T.HemisphereLight(0xb4ccd6,0x706159,.69);scene.add(sky);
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
 const glazed=std(0x929186,.39,.14,{transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
 node(capture(new T.PlaneGeometry(2.55,2.61)),glazed,[0,1.51,1.184],vault);
 const handOil=basic(0x8c7c69,{transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<17;i++){const o=node(unit,handOil,[-1.03+value(i+60)*2.06,1.31+value(i+84)*1.5,1.199],vault);o.scale.set(.011+value(i+100)*.018,.06+value(i+140)*.54,.0015);o.rotation.z=value(i+170)*.09;}
 const leaves=[-1,1].map(q=>{
  const g=new T.Group();g.position.set(q*.755,1.49,3.057);vault.add(g);
  const plate=node(unit,enamel,null,g);plate.scale.set(1.49,2.94,.26);
  const inset=node(unit,slate,[0,.21,.139],g);inset.scale.set(1.29,1.77,.035);
  const handle=node(unit,bronze,[-q*.35,.08,.173],g);handle.scale.set(.053,.44,.038);
  for(const u of [-.621,.621]){
   const seal=node(unit,rubber,[u,.21,.157],g);seal.scale.set(.023,1.70,.022);
   for(const v of [-.56,.98]){
    const screw=node(unit,silver,[u*.91,v,.161],g);screw.scale.set(.038,.034,.023);
   }
  }
  for(const v of [-1.23,-1.09,-.95]){
   const grille=node(unit,black,[0,v,.137],g);grille.scale.set(1.11,.037,.031);
  }
  const sill=node(unit,slate,[0,-1.365,.143],g);sill.scale.set(1.39,.103,.057);
  return {g,q};
 });
 const panels=[7.55,6.32,5.09,3.86,2.37,-.67,-3.36].map((z,i)=>{
  const y=i<5?3.29:3.71;box(V,slate,0,y+.045,z,1.82,.16,.29);
  const a=node(unit,basic(0x161b22),[0,y-.06,z],vault);a.scale.set(1.55,.024,.15);
  const light=new T.PointLight(i%3===0?0xd4e8f4:0xa9d0e7,0,6.6);light.position.set(0,y-.27,z);vault.add(light);
  return{a,light,t:35.05+i*.46};
 });
 const reconstruction=addReconstructionFixtures(V,{black,slate,enamel,silver,bronze,rubber,olive,white},box,rail);
 const plantroom=renderPixelPlantroom(A,V,{box,rail,compact,mat:{black,slate,enamel,steel:silver,copper:bronze,
  polish:campaignPolishedTrim(T,'machined',{compact})}});
 const chamber=new T.Group();chamber.position.set(0,0,-2.16);vault.add(chamber);
 const chamberBase=new Assembly();const C=(...a)=>box(chamberBase,...a);
 for(const y of [.11,.24,.31,3.41,3.63])disc(chamberBase,y===.24?enamel:y===3.41?bronze:slate,0,y,0,y===.31?1.39:1.55,y===.11?.23:.134);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,x=Math.sin(a)*1.386,z=Math.cos(a)*1.386;
  disc(chamberBase,silver,x,3.363,z,.050,.025);
  if(i%2===0)C(black,x*.87,3.341,z*.87,.102,.045,.086);
 }
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3+.13,x=Math.sin(angle)*1.49,z=Math.cos(angle)*1.49;
  if(z>.52)continue; // front remains a true opening for the shot
  rail(chamberBase,silver,[[x,.23,z],[x,1.17,z],[x*.98,2.91,z],[x*.92,3.54,z]],.068);
  rail(chamberBase,bronze,[[x*.88,.39,z*.88],[x*.88,2.37,z*.88],[x*.72,3.35,z*.72]],.033);
  C(slate,x,.54,z,.23,.21,.21);C(enamel,x,2.95,z,.24,.21,.22);
 }
 const half=capture(new T.CylinderGeometry(1.48,1.48,2.91,compact?26:44,1,true,1.30,3.50));
 node(half,std(0x8db0bd,.26,.18,{transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}),[0,1.82,0],chamber);
 for(const x of [-.90,.90]){
  C(black,x,.48,0,.41,.42,1.45);C(enamel,x,.69,0,.31,.13,1.28);
  for(const z of [-.51,0,.51])C(bronze,x,.79,z,.236,.06,.12);
 }
 C(slate,0,.61,.09,.78,.28,1.97);
 C(white,0,.78,.09,.68,.09,1.78);C(olive,0,.825,-.48,.57,.10,.46);
 C(white,0,.869,-.615,.54,.088,.36);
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
 // Only the silhouette of a fictional child: never enough data to identify a face.
 const vox=[],step=compact?.041:.032;
 const ell=(x,y,z,a,b,c,rx,ry,rz)=>((x-a)/rx)**2+((y-b)/ry)**2+((z-c)/rz)**2;
 for(let z=.79;z>-.82;z-=step)for(let y=.89;y<1.24;y+=step)for(let x=-.34;x<=.34;x+=step){
  const ax=Math.abs(x);
  const h=Math.min(ell(x,y,z,0,1.065,-.644,.133,.125,.18),
   ell(x,y,z,0,1.016,-.459,.094,.102,.127),
   ell(x,y,z,0,1.016,-.248,.215,.102,.243),
   ell(x,y,z,0,.998,.095,.154,.104,.235),
   ell(ax,y,z,.207,1.000,.004,.064,.071,.32),
   ell(ax,y,z,.244,.981,.299,.048,.067,.117),
   ell(ax,y,z,.083,.941,.408,.08,.061,.356),
   ell(ax,y,z,.088,.935,.704,.060,.043,.115));
  if(h>.65&&h<=1.05)vox.push([x,y,z]);
 }
 const voxels=new T.InstancedMesh(capture(new T.BoxGeometry(step*.54,step*.54,step*.56)),basic(0xffffff),vox.length);
 const temp=new T.Object3D(),color=new T.Color(),fine=new T.Color(0xd0f9f2),dull=new T.Color(0x63acbe);
 for(let i=0;i<vox.length;i++){temp.position.set(...vox[i]);temp.updateMatrix();voxels.setMatrixAt(i,temp.matrix);voxels.setColorAt(i,color.copy(dull).lerp(fine,value(i)));}
 voxels.instanceMatrix.needsUpdate=true;voxels.instanceColor.needsUpdate=true;voxels.computeBoundingSphere();voxels.count=0;chamber.add(voxels);
 const armMat=std(0x97a8af,.37,.57),jointMat=std(0x345561,.45,.61);
 const cyl=capture(new T.CylinderGeometry(1,1,1,compact?10:16));
 const upper=node(cyl,armMat,null,chamber),fore=node(cyl,white,null,chamber),hydraulic=node(cyl,bronze,null,chamber);
 const alloy=campaignPolishedTrim(T,'machined',{compact});
 const rings=Array.from({length:4},(_,i)=>node(cyl,i%2?alloy:slate,null,chamber));
 const harness=Array.from({length:3},()=>node(cyl,rubber,null,chamber));
 const spine=node(cyl,black,null,chamber),returnTube=node(cyl,bronze,null,chamber);
 const workLight=new T.PointLight(0xffc48d,0,3.1,2);
 workLight.position.set(-1.5,2.14,-.96);chamber.add(workLight);
 const jig=node(capture(new T.SphereGeometry(1,15,12)),jointMat,null,chamber);jig.scale.setScalar(.143);
 const pivot=node(capture(new T.SphereGeometry(1,12,10)),jointMat,null,chamber);pivot.scale.setScalar(.122);
 const optic=new T.Group();chamber.add(optic);
 const neck=node(cyl,enamel,[0,-.06,0],optic);neck.scale.set(.084,.22,.084);
 const hood=node(cyl,slate,[0,-.19,0],optic);hood.scale.set(.112,.13,.112);
 const activeLens=basic(0xbefce8);
 const lens=node(cyl,activeLens,[0,-.26,0],optic);lens.scale.set(.053,.013,.053);
 const laser=node(cyl,basic(0x98f1da,{transparent:true,opacity:.71,depthWrite:false}),null,chamber);
 const trace=new T.PointLight(0x69f2db,0,4);chamber.add(trace);
 const align=(obj,a,b,r)=>{const dir=new T.Vector3().subVectors(b,a);obj.scale.set(r,dir.length(),r);obj.position.copy(a).lerp(b,.5);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());};
 let t=0,lastPaint='',loaded=false,disposed=false,s=pixelsAt(0),lastCue=0;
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
  const before=t;t=Math.min(PIXELS_DURATION,t+Math.max(0,dt||0));s=pixelsAt(t);crt(s);
  while(lastCue<POST_CREDIT_CUES.length&&POST_CREDIT_CUES[lastCue].t<=t){const e=POST_CREDIT_CUES[lastCue++];if(e.t>before)cue(e);}
  room.visible=s.scene==='terminal';vault.visible=s.scene==='corridor'||s.scene==='chamber';
  desk.intensity=18*ease(4.0,6.5,t)*(1-ease(33.55,34.3,t));edge.intensity=4*ease(5.2,6.4,t);screenGlow.intensity=s.crt==='off'?0:1.5;
  deadTube.visible=t>4.18&&t<34.3;tubeHousing.color.setHex(t<5.2||t>33.2?0x667276:0xa8bbbe);
  diodeMat.color.setHex(s.bootLamp&&(t>8||Math.sin(t*7)>0)?0xf0af6b:0x2d2920);if(s.fan)fan.rotation.z-=dt*7.7;
  for(const {a,light,t:at} of panels){const lightOn=ease(at,at+.39,t);light.intensity=lightOn*14;a.material.color.setRGB(.62*lightOn,.78*lightOn,.89*lightOn);}
  for(const {g,q} of leaves)g.position.x=q*(.755+1.65*s.door);
  lil.color.setHex(s.secondary?0xff94c6:0x52273f);blu.color.setHex(s.secondary?0x8edaff:0x294155);
  prompt.visible=t>42;
  const count=Math.floor(s.line*vox.length);voxels.count=count;
  const p=vox[Math.min(vox.length-1,count)]||[0,.91,.8];
  const mount=new T.Vector3(-.77,3.46,-.57),elbow=new T.Vector3(-.49+.47*ease(42.9,48,t),2.29+.26*Math.cos(t*.17),.38),
   head=new T.Vector3(p[0]*.63,2.11-.48*ease(42.9,46.6,t),p[2]+.051),mark=new T.Vector3(p[0]*.5,1.02,p[2]);
  align(upper,mount,elbow,.103);align(fore,elbow,head,.087);align(hydraulic,mount.clone().add(new T.Vector3(-.11,0,0)),elbow.clone().add(new T.Vector3(-.1,.12,0)),.038);
  const along=(a,b,t)=>a.clone().lerp(b,t),dr=(v)=>new T.Vector3(v,0,.048);
  for(const [i,[a,b,t,r]] of [[mount,elbow,.19,.120],[mount,elbow,.82,.111],[elbow,head,.24,.101],[elbow,head,.83,.104]].entries()){
   align(rings[i],along(a,b,t-.038),along(a,b,t+.030),r);
  }
  const route=[along(mount,elbow,.10).add(dr(.108)),elbow.clone().add(dr(.137)),along(elbow,head,.53).add(dr(.108)),head.clone().add(dr(.079))];
  for(let i=0;i<3;i++)align(harness[i],route[i],route[i+1],.017);
  align(spine,along(elbow,head,.10).add(dr(-.073)),along(elbow,head,.88).add(dr(-.074)),.033);
  align(returnTube,along(mount,elbow,.34).add(dr(-.090)),along(mount,elbow,.91).add(dr(-.101)),.019);
  workLight.intensity=4.3*ease(37.8,38.5,t);
  jig.position.copy(elbow);pivot.position.copy(mount);optic.position.copy(head);
  laser.visible=s.linelight;if(s.linelight)align(laser,head.clone().add(new T.Vector3(0,-.265,0)),mark,.009);
  trace.position.copy(mark);trace.intensity=s.linelight?3.5:0;lens.visible=s.linelight;
  if(camera){const shot=pixelsCamera(t,reduced);camera.fov=shot.fov;camera.position.fromArray(shot.eye);camera.lookAt(...shot.look);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}
  return s;
 }
 return {scene,ready:gltf,presentation:()=>s,
  play(){t=0;lastCue=0;lastPaint='';s=pixelsAt(0);},tick:update,
  stats:()=>({time:t,scene:s.scene,crt:s.crt,dots:s.dots.filter(x=>x.visible).length,terminal:loaded,terminalFurniture,corridorFixtures,reconstruction,plantroom,voxels:voxels.count,voxelsTotal:vox.length,laser:laser.visible,door:s.door,face:false,ended:s.ended}),
  dispose(){disposed=true;if(!detail)hd.dispose();for(const f of wear)f.dispose();for(const m of material)m.dispose();for(const g of geometry)g.dispose();for(const m of textures)m.dispose();terminal.traverse(o=>{if(o.isMesh&&!geometry.includes(o.geometry)){o.geometry.dispose();o.material?.dispose?.();}});}
 };
}
