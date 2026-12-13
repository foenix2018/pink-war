import {attachCloudFallback} from './campaign-cloud-sky.js';
import {directionToSun} from './campaign-aperture-daylight.js';
import {buildCoreAccess18Bis} from './m18bis-core-access.js';
import {buildAnchors18Bis} from './m18bis-anchors.js';
import {buildShaft18Bis} from './m18bis-shaft.js';
import {buildSeparation18Bis} from './m18bis-separation.js';
import {buildChambre18Bis} from './m18bis-chambre.js';
import {buildBunker18Bis} from './m18bis-bunker.js';
import {buildArchives18Bis} from './m18bis-archives.js';
import {buildJanus18Bis} from './m18bis-janus.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {BUILDINGS,GATE,HELIX_CALMER,HELIX_HUT,HELIX_WALL,JANUS,JANUS_LINK,JANUS_ROOF_STEPS,JANUS_STREET_PROFILE,SERVICE_TERMINUS,janusWalls} from './m18bis-layout.js';
export async function buildM18Bis(T,scene,{compact=false}={}){
 scene.fog=new T.Fog(0xa6b2c3,48,119);
 scene.background=new T.Color(0x9caec2);
 const root=new T.Group();scene.add(root);
 const m=(color,roughness=.70,metalness=.12)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mats={asphalt:m(0xd0d5da,.78,.02),walk:m(0xa6a7a5,.84,.04),rock:m(0xd3cbbd,.87,.03),
 helixFace:m(0xe4ddcf,.86,.025),primer:m(0x7d807c,.76,.14),gray:m(0x687579,.78,.22),alu:m(0x57616a,.57,.45),
 blue:m(0x626e7e,.60,.42),ink:m(0x25323d,.67,.53),plaster:m(0xd5cfbf,.85,.11),
 steel:m(0x262d30,.54,.56),zinc:m(0x596776,.79,.42),reveals:m(0x3e4b59,.74,.37),panel:m(0x707988,.76,.35),sand:m(0x4a4b41,.93,.01),paint:m(0xc3c5bf,.76,.03),
 yellow:m(0xbd9750,.82,.02),bark:m(0x4b4236,.96,.02),
 leaf0:m(0x364539,.90,.02),leaf1:m(0x39463d,.92,.01),leaf2:m(0x52624b,.92,.02),helixGravel:m(0x777467,.96,.01),
 glass:m(0x697f95,.41,.52),darkGlass:m(0x435569,.40,.49),litGlass:m(0xb6ac92,.46,.39),
 warm:new T.MeshBasicMaterial({color:0xffe1ad,toneMapped:false}),
 };
 for(const k of ['leaf0','leaf1','leaf2'])mats[k].side=T.DoubleSide;
 const mesh=new Assembly();let distantTrim=false;
 const units={asphalt:8.2,walk:2.4,rock:3.5,helixFace:3.5,primer:3.4,plaster:3.4};
 const add=(k,g,tr)=>{const a=units[k]?metricUvs(g,tr,units[k]):null;mesh.add(a??g,mats[k],a?null:tr,!compact&&!distantTrim&&k!=='warm');a?.dispose();g.dispose();};
 const b=(k,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0)=>add(k,r&&(!distantTrim||Math.min(w,h,d)>.58)?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,rz]));
 const bar=(k,a,c,r,r2=r,n=6)=>add(k,limb(a,c,r,r2,n));
 let seed=3391;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)|0)>>>0;
 const u=()=>rand()/4294967296;
 // The materials use the project’s licensed aggregate/concrete colour maps.
 const loader=new T.TextureLoader();
 const loads=Object.entries({asphalt:'asphalt-neutral.webp',rock:'concrete-neutral.webp',walk:'paving-neutral.webp',plaster:'concrete-neutral.webp'}).map(async([k,f])=>{
  try{
   const src=await loader.loadAsync('./assets/urban/'+f);let t=src;
   if(k==='asphalt'){
    // Keep the licensed aggregate grain and lift the midtones without flattening
    // the local tone variations. Periodic weathering keeps meter UV seams invisible.
    const c=document.createElement('canvas');c.width=c.height=512;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(src.image,0,0,512,512);
    const patch=ctx.getImageData(0,0,512,512),d=patch.data;
    const wetCanvas=document.createElement('canvas');wetCanvas.width=wetCanvas.height=128;
    const wetCtx=wetCanvas.getContext('2d'),wetPixels=wetCtx.createImageData(128,128);
    const tau=Math.PI*2;
    // Meter UVs and periodic fields keep the sheen continuous across both road slabs.
    const film=(v,w)=>Math.max(0,Math.min(1,
     .48+.26*Math.sin(v)+.16*Math.cos(2*v-w)+.19*Math.sin(3*v+2*w)+.085*Math.cos(5*v-3*w)));
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
     const ix=(y*128+x)*4,v=x*tau/128,w=y*tau/128;
     const r=Math.round(230-119*film(v,w));
     wetPixels.data.set([r,r,r,255],ix);
    }
    wetCtx.putImageData(wetPixels,0,0);
    const rough=new T.CanvasTexture(wetCanvas);rough.wrapS=rough.wrapT=T.RepeatWrapping;
    mats.asphalt.roughness=1;mats.asphalt.roughnessMap=rough;
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
     const ix=(y*512+x)*4,v=x*tau/512,w=y*tau/512;
     const variation=4.8*Math.sin(v+w)+3.6*Math.cos(3*v-2*w)+1.4*Math.sin(7*v+5*w);
     const wet=film(v,w);
     for(let q=0;q<3;q++)d[ix+q]=36+d[ix+q]*(1.27-wet*.17)+variation+wet*(q===2?9:q===1?6:3);
    }
    ctx.putImageData(patch,0,0); t=new T.CanvasTexture(c);src.dispose();
   }
   t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mats[k].map=t;mats[k].needsUpdate=true;
   if(k==='rock'){mats.helixFace.map=t;mats.helixFace.emissiveMap=t;mats.helixFace.emissive.set(0x93816c);mats.helixFace.emissiveIntensity=.20;mats.helixFace.needsUpdate=true;}
  }catch{}
 });
 // Low sun and a photographic-style procedural dawn, without the concept sheet as a skybox.
 const sc=document.createElement('canvas');sc.width=768;sc.height=384;
 const cx=sc.getContext('2d'),g=cx.createLinearGradient(0,0,0,384);
 for(const [a,c] of [[0,'#52729e'],[.32,'#92a9cb'],[.42,'#bfc9dc'],[.48,'#d5c9d9'],[.525,'#e1c3c4'],[.56,'#d6babc'],[.72,'#8797ad'],[1,'#768591']])g.addColorStop(a,c);
 cx.fillStyle=g;cx.fillRect(0,0,768,384);
 // Thin cirrus bands with a wrapped longitudinal field; no seam as the player turns.
 const clouds=cx.getImageData(0,0,768,384),data=clouds.data;
 for(let y=145;y<223;y++)for(let x=0;x<768;x++){
  const t=x/768*2*Math.PI;
  const drift=y*.46+2.7*Math.sin(t*5)+1.2*Math.cos(t*18);
  const knots=.49*Math.sin(t*13+y*.066)+.32*Math.sin(t*27-y*.223)+.14*Math.sin(t*55+y*.11);
  const veil=Math.max(0,Math.sin(drift)*.57+knots-.48)*Math.exp(-(((y-184)/23)**2));
  const ix=4*(y*768+x),n=Math.min(.59,veil*1.72);
  for(const [i,tone] of [ [0,227],[1,218],[2,227] ])data[ix+i]=Math.round(data[ix+i]*(1-n)+tone*n);
 }
 cx.putImageData(clouds,0,0);
 // Low-resolution glazing reflection baked from the same dawn palette; it avoids
 // a second scene render and keeps the façade opaque where there is a solid wall.
 const pane=document.createElement('canvas');pane.width=96;pane.height=128;
 const pc=pane.getContext('2d'),pg=pc.createLinearGradient(0,0,0,pane.height);
 for(const [a,c] of [[0,'#e1eaf2'],[.27,'#cbd7e3'],[.51,'#b3c2d0'],[.65,'#c3c0c6'],[1,'#a8b7c8']])pg.addColorStop(a,c);
 pc.fillStyle=pg;pc.fillRect(0,0,pane.width,pane.height);
 pc.fillStyle='rgba(55,74,96,.10)';pc.fillRect(2,0,2,128);pc.fillRect(92,0,2,128);
 pc.fillStyle='rgba(231,231,236,.18)';pc.fillRect(8,28,58,1);pc.fillRect(10,30,37,1);
 const glazing=new T.CanvasTexture(pane);glazing.colorSpace=T.SRGBColorSpace;
 for(const k of ['glass','darkGlass'])mats[k].map=glazing;
 const skyTex=new T.CanvasTexture(sc);skyTex.colorSpace=T.SRGBColorSpace;
 const sky=new T.Mesh(new T.SphereGeometry(122,24,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,depthWrite:false,toneMapped:false,fog:false}));
 sky.renderOrder=-75;root.add(sky);
 const hemi=new T.HemisphereLight(0xb9cdee,0x666058,2.12);scene.add(hemi);
 const sun=new T.DirectionalLight(0xe4eeff,1.10);sun.position.set(6,12,10);scene.add(sun);
 attachCloudFallback(T,scene,18,{low:compact,light:sun.position.toArray()});
 sun.castShadow=!compact;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:25,bottom:-25,near:.8,far:90});sun.shadow.normalBias=.027;
 sun.target.position.set(1,0,-13);scene.add(sun.target);
 const lamp=(x,y,z,power,r)=>{const o=new T.PointLight(0xffb05f,power,r,2);o.position.set(x,y,z);root.add(o);};
 for(const x of [-2.43,2.75])lamp(x,5.08,GATE.z+.30,26,6.6);
 // Soft open-sky fill on the sign face; no hard secondary shadow pass.
 const wallBounce=new T.DirectionalLight(0xf3e6dc,.77);
 wallBounce.position.set(13,5,-2);wallBounce.target.position.set(HELIX_WALL.x,2,HELIX_WALL.z);
 root.add(wallBounce,wallBounce.target);
 // Asphalt sits between curbs; the road veers visually toward the JANUS frontage.
 b('sand',0,-.22,-30,105,.28,98);
 b('asphalt',.02,-.079,-14.5,8.52,.156,42.7);
 b('asphalt',2.2,-.08,-38.9,22.0,.151,15.2);
 b('asphalt',-.38,-.085,-57.93,6.20,.161,24.8);
 for(const side of [-1,1]){
  const x=-.38+side*3.13;
  b('walk',x,.067,-56.8,.73,.137,26.8,.023);
  b('rock',x-side*.36,.046,-56.8,.109,.095,26.8,.01);
 }
 for(let i=0;i<5;i++){
  const z=-36.36-i*4.45;
  b('paint',.70,.006,z,.091,.005,1.52);
 }
 // The service road ends at a real recess in the plinth, not against an exposed mesh fence.
 const end=SERVICE_TERMINUS, ew=(end.w-end.opening)/2, dz=end.zFront-end.d, cy=2.61;
 distantTrim=true;
 b('asphalt',end.x,-.075,dz-1.10,end.w,.14,5.04);
 b('rock',end.x,.074,dz-.11,end.opening+.15,.15,1.77,.018);
 for(const side of [-1,1]){
  const x=end.x+side*(end.opening+ew)/2;
  b('rock',x,end.h/2,end.zFront-end.d/2,ew,end.h,end.d,.034);
  const xEdge=end.x+side*(end.w/2+.11);
  // Return the plinth to the adjoining walls; the sky should not read as a light fixture.
  b('reveals',xEdge,end.h/2,end.zFront-end.d/2,.27,end.h,end.d+.08,.026);
  b('zinc',x,end.h*.49,end.zFront+.042,ew-.066,end.h-.24,.134,.015);
  b('steel',x,.48,end.zFront+.115,ew-.116,.86,.06,.012);
  b('zinc',end.x+side*end.opening/2,cy/2,end.zFront-.069,.17,cy,.23,.022);
  b('steel',x,2.26,end.zFront+.047,.31,.16,.17,.014);
  b('warm',x,2.229,end.zFront+.132,.151,.039,.014,.006);
  b('reveals',x,2.38,end.zFront-.039,.21,.27,.11,.015);
  b('steel',end.x+side*(end.opening/2-.23),.56,end.zFront-.93,.12,1.10,.13,.021);
 }
 b('reveals',end.x,(end.h+cy)/2,end.zFront-end.d/2,end.w,end.h-cy,end.d,.03);
 b('steel',end.x,cy+.011,end.zFront-.10,end.opening+.25,.13,.39,.02);
 for(const x of [end.x-.91,end.x+.91]){
  b('steel',x,cy-.049,end.zFront-.37,.44,.091,.38,.012);
  b('warm',x,cy-.097,end.zFront-.37,.28,.013,.22,.006);
 }
 // Existing inaccessible lane limit remains aligned with the front of the recess.
 // The opaque door is behind jambs and guide rails; it reads as the campus back entrance.
 b('darkGlass',end.x,cy/2,dz,end.opening,cy,.17,.025);
 b('steel',end.x,cy-.112,dz+.128,end.opening-.074,.154,.118,.016);
 for(const side of [-1,1]){
  const x=end.x+side*(end.opening/2-.14);
  b('steel',x,1.21,dz+.19,.094,2.38,.08,.008);
  b('warm',x,1.78,dz+.235,.051,.23,.012,.005);
 }
 for(let i=0;i<8;i++)b('zinc',end.x,.16+i*.325,dz+.107,end.opening-.09,.019,.058,.004);
 for(const side of [-1,1])b('steel',end.x+side*(end.opening/2-.055),cy/2,dz+.15,.063,cy,.11,.009);
 const rear={x:-.54,z:-71.3,w:8.10,d:7.7,h:11.05}, skin=rear.z+rear.d/2;
 b('reveals',rear.x,(rear.h+end.h)/2,rear.z,rear.w,rear.h-end.h,rear.d,.049);
 b('zinc',rear.x,rear.h-.42,rear.z,rear.w+.10,.85,rear.d+.14,.033);
 b('steel',rear.x,rear.h+.046,rear.z,rear.w+.17,.085,rear.d+.21,.015);
 for(let i=0;i<8;i++){
  const sw=rear.w/8,xx=rear.x-rear.w/2+(i+.50)*sw;
  b('panel',xx-sw*.5+.022,7.17,skin+.086,.070,5.94,.18,.012);
  b(i%3===0?'glass':'darkGlass',xx,8.85,skin+.013,sw-.071,2.01,.028,.007);
  b(i===4?'litGlass':'glass',xx,6.08,skin+.013,sw-.071,1.61,.028,.007);
  b('zinc',xx,7.42,skin+.05,sw-.016,.68,.131,.011);
 }
 b('steel',rear.x,4.23,skin+.079,rear.w+.09,.27,.24,.02);
 distantTrim=false;
 for(const s of [-1,1]){
  b('walk',s*5.08,.097,-15.60,1.56,.198,40.5,.04);
  for(let i=0;i<32;i++){
   const z=4.09-i*1.27;
   b('rock',s*4.30,.079,z,.178,.174,1.25,.017);
   b('ink',s*5.09,.202,z,1.50,.008,.015,0);
  }
  b(s<0?'yellow':'paint',s*4.02,.007,-15.4,.069,.009,36.4);
 }
 for(let i=0;i<9;i++){
  const z=1.5-i*4.75;if(Math.abs(z-HELIX_CALMER.z)<1.32)continue;
  b('paint',.70,.009,z,.112,.006,1.73);
  for(let j=0;j<4;j++)b('asphalt',.70+(u()-.5)*.09,.014,z+(u()-.5)*1.6,.035,.005,.041);
 }
 const calm=HELIX_CALMER, unit=calm.w/13;
 for(let i=0;i<13;i++){
  const x=calm.x-calm.w/2+(i+.50)*unit;
  b('ink',x,calm.h/2,calm.z,unit-.009,calm.h,calm.d,.014);
  for(const stripe of [-.105,.105]){
   b(i%3===0?'paint':'yellow',x,calm.h+.002,calm.z+stripe,unit-.055,.008,.102,.005);
  }
  for(const side of [-1,1])b('alu',x+side*(unit/2-.048),calm.h+.003,calm.z,.023,.009,.031,.004);
 }
 // Fine shoulder wear underneath the main composition, clear of the traffic path.
 const wear=document.createElement('canvas');wear.width=192;wear.height=512;
 const wc=wear.getContext('2d');wc.lineCap='round';
 for(let i=0;i<38;i++){
  const y=18+u()*476,x=10+u()*80,length=7+u()*60,drift=(u()-.5)*16;
  wc.strokeStyle=i%3?'rgba(26,25,24,.25)':'rgba(172,174,168,.17)';
  wc.lineWidth=.6+u()*1.1;wc.beginPath();wc.moveTo(x,y);wc.lineTo(x+drift*.7,y+length*.62);wc.lineTo(x+drift,y+length);wc.stroke();
 }
 const wearTex=new T.CanvasTexture(wear);wearTex.colorSpace=T.SRGBColorSpace;
 for(const side of [-1,1]){
  const scuff=new T.Mesh(new T.PlaneGeometry(1.63,14.4),new T.MeshBasicMaterial({map:wearTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  scuff.rotation.x=-Math.PI*.5;scuff.position.set(side*3.16,.001,-4.41);root.add(scuff);
 }
 // Thin aggregate scars follow the curb; no overlapping coplanar markings.
 for(let i=0;i<36;i++){
  const sign=i%2?1:-1,z=3-u()*32,x=sign*(3.25+u()*.55);
  b('primer',x,.0006,z,.014+u()*.014,.003,.13+u()*.53,0,0,(u()-.5)*1.25,0);
 }
 for(const s of [-1,1])for(const z of [-8.7,-19.8,-28.3]){
  b('ink',s*4.55,.205,z,.24,.035,.657,.008);
  for(let i=0;i<6;i++)b('alu',s*4.55,.226,z+(i-2.5)*.099,.203,.009,.019);
 }
 // The name is stencilled on the concrete mass, not hung on a board.
 const wall=HELIX_WALL;
 b('rock',wall.x,.22,wall.z,wall.w+.08,.44,wall.d+.12,.048);
 for(let i=0;i<5;i++){
  const z=wall.z+wall.d/2-(i+.5)*wall.d/5;
  b(i===0||i===4?'rock':'helixFace',wall.x,2.10,z,wall.w,3.37,wall.d/5-.019,.015);
  for(const y of [.53,3.55])b('primer',wall.x+wall.w/2+.002,y,z+.45,.009,.041,.045,.004);
 }
 b('rock',wall.x,3.827,wall.z,wall.w+.06,.106,wall.d+.052,.013);
 // The small floor fixture lights the lettered face from the accessible curb side.
 const wallFixture={x:wall.x+wall.w/2+.63,y:.28,z:wall.z-1.67};
 b('steel',wallFixture.x,wallFixture.y-.055,wallFixture.z,.24,.14,.15,.028,0,0,.33);
 b('warm',wallFixture.x-.029,wallFixture.y+.024,wallFixture.z,.135,.021,.076,.008,0,0,.33);
 const wash=new T.SpotLight(0xffc28e,25,5.6,.74,.72,2);
 wash.position.set(wallFixture.x,wallFixture.y+.045,wallFixture.z);
 wash.target.position.set(wall.x+wall.w/2,1.94,wall.z-.62);root.add(wash,wash.target);
 // Aged concrete panels: water runs down joints, not across the printed name.
 const stain=document.createElement('canvas');stain.width=192;stain.height=128;
 const st=stain.getContext('2d');for(let i=0;i<180;i++){
  const x=u()*192,y=u()*128,h=3+u()*36;
  const g=st.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(39,34,27,.16)');g.addColorStop(1,'rgba(39,34,27,0)');
  st.fillStyle=g;st.fillRect(x,y,1+u()*2,h);
 }
 const stainMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(stain),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const streaks=new T.Mesh(new T.PlaneGeometry(wall.d-.04,3.33),stainMat);
 streaks.position.set(wall.x+wall.w/2+.008,2.1,wall.z);streaks.rotation.y=Math.PI/2;root.add(streaks);
 const label=(title,sub,tiny,w,h,x,y,z,{color='#181b1c',logo=false,rotate=0,letters=false,landmark=false}={})=>{
  const c=document.createElement('canvas');c.width=640;c.height=227;const p=c.getContext('2d');p.fillStyle=color;p.strokeStyle=color;
  if(logo){p.lineWidth=7;for(const ns of [34,21]){p.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3,px=63+ns*Math.cos(a),py=82+ns*Math.sin(a);i?p.lineTo(px,py):p.moveTo(px,py);}p.closePath();p.stroke();}}
  const ox=logo?119:30;
  p.font=landmark?'650 124px sans-serif':letters?'600 112px sans-serif':'700 92px system-ui';p.fillText(title,ox,111);
  p.font=landmark?'600 28px system-ui':'600 25px system-ui';p.fillText(sub,ox+3,151);p.font=landmark?'700 26px system-ui':'700 19px system-ui';p.fillText(tiny,ox+3,184);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const n=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.14,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,toneMapped:false}));
  n.position.set(x,y,z);n.rotation.y=rotate;root.add(n);
 };
 label('HELIX','CAMPUS DE RECHERCHE','ACCÈS SECTEUR 18',6.26,2.66,-6.377,2.30,-8.84,{logo:true,rotate:Math.PI/2,letters:true,landmark:true});
 // Campus fencing on actual low plinths, running behind the portique.
 for(const s of [-1,1]){
  const x=s>0?6.14:-6.02;
  b('rock',x,.237,-18.20,.32,.474,12.38,.035);
  for(let i=0;i<8;i++){
   const z=-12.23-i*1.68;
   b('steel',x,1.475,z,.12,2.13,.123,.012);
   if(i===7)continue;
   for(const y of [.52,2.21])b('steel',x,y,z-.84,.068,.07,1.68,.008);
   for(let j=0;j<8;j++){
    const zz=z-.088-j*.202;
    b('alu',x,1.347,zz,.029,1.71,.033);
   }
  }
  for(const z of [-13.48,-17.35,-21.20,-25.15,-29.3]){
   b('rock',s*4.83,.132,z,.32,.263,.33,.027);
   b('steel',s*4.83,.651,z,.106,.855,.106,.012);
   b('warm',s*4.83,1.031,z+.059,.071,.047,.02);
   b('alu',s*4.83,1.128,z,.123,.115,.126,.012);
  }
 }
 for(const [x,z] of [[5.58,-19.2],[-5.7,-23.9],[6.28,-30.4],[-5.68,-34.2]]){
  const s=Math.sign(x);
  b('rock',x,.29,z,.41,.58,.41,.049);bar('steel',[x,.56,z],[x,5.28,z],.081);
  bar('steel',[x,5.28,z],[x-s*.77,5.30,z],.065);
  b('ink',x-s*.80,5.26,z,.51,.119,.249,.030);
  b('warm',x-s*.80,5.19,z,.37,.025,.173,.010);
 }
 // Complete campus envelopes, with solid banding around actual window reveals.
 const bands=(x,skinZ,w,h,access=null)=>{
  distantTrim=true;
  const panelW=1.44,cols=Math.max(1,Math.ceil(w/panelW)),dx=w/cols;
  const levels=Array.from({length:Math.floor((h-.56)/2.30)},(_,i)=>1.78+i*2.30);
  const c=x-w/2;
  for(let i=0;i<cols;i++){
   const mx=c+(i+.5)*dx;
   const foot=access?.left??Infinity,heel=access?.right??-Infinity;
   const door=mx+dx*.5>foot&&mx-dx*.5<heel;
   b('zinc',mx,h-.21,skinZ,dx-.013,.39,.39,.02);
   if(!door)b('panel',mx,.46,skinZ,dx-.016,.90,.38,.015);
   for(const [j,y] of levels.entries()){
    if(door&&y<3.12)continue;
    const filled=access?.blank&&mx>access.blank[0]&&mx<access.blank[1]&&j===1;
    b(j%2?'zinc':'panel',mx,y+.91,skinZ,dx-.014,.62,.38,.017);
    if(filled){
     b('zinc',mx,y+.03,skinZ,dx-.014,1.20,.377,.016);
     continue;
    }
    const pane=dx-.186;
    b('reveals',mx,y,skinZ-.108,pane,1.20,.12,.02);
    b(u()<.15?'litGlass':u()<.58?'glass':'darkGlass',mx,y,skinZ-.040,pane-.07,1.105,.023,.009);
    b('alu',mx,y,skinZ-.009,.035,1.115,.042,.005);
    b('alu',mx,y+.29,skinZ-.009,pane-.05,.024,.044,.005);
    b('panel',mx,y-.647,skinZ+.012,pane+.06,.106,.42,.015);
   }
   if(!door)b('panel',mx-dx*.5+.047,(h+.06)*.50,skinZ,.095,h,.39,.012);
  }
  b('steel',x,h-.02,skinZ,w+.10,.115,.45,.016);
  distantTrim=false;
 };
 for(const p of BUILDINGS){
  const {x,z,w,d,h}=p,front=z+d*.5;
  if(p.id==='janus'){
   // The original walk-in threshold stays where the mission meets the workshop.
   const ax=JANUS.gateX-JANUS.gateWidth/2, bx=JANUS.gateX+JANUS.gateWidth/2;
   // JANUS reads as one tall curtain wall, not as a stack of isolated windows.
   // The dark glazing sits behind the metal grid and never fills the real passage.
   const pier=3.08, edge=12.52, gridL=pier+.32, bay=(edge-gridL)/8, lintel=3.24, crown=JANUS_STREET_PROFILE.cornice;
   distantTrim=true;
   b('panel',pier,(crown+.04)/2,front+.10,.52,crown-.04,.64,.04);
   b('panel',edge,(crown+.04)/2,front+.10,.41,crown-.04,.59,.038);
   for(const [x0,x1] of [[gridL,ax],[bx,edge-.16]]){
    const w=x1-x0,mx=(x0+x1)/2;
    b('reveals',mx,.41,front,w,.82,.39,.015);
    b('zinc',mx,1.98,front-.02,w,2.38,.29,.014);
    for(let i=0,n=Math.ceil(w/1.26);i<n;i++){
     const dw=w/n,xx=x0+(i+.5)*dw;
     b(i===1?'glass':'darkGlass',xx,2.06,front+.143,dw-.10,1.84,.041,.008);
     b('alu',xx-dw/2+.033,1.98,front+.195,.042,2.28,.077,.005);
    }
   }
   const mid=(edge+gridL)/2, width=edge-gridL;
   b('reveals',mid,(lintel+crown)/2,front-.154,width,crown-lintel,.29,.036);
   for(let i=0;i<8;i++){
    const xx=gridL+(i+.5)*bay;
    b('panel',xx,8.35,front+.018,bay-.014,.48,.36,.018);
    b(i%3===0?'glass':'darkGlass',xx,7.19,front+.048,bay-.052,1.84,.042,.007);
    b(i===5?'litGlass':'glass',xx,4.52,front+.048,bay-.052,2.24,.043,.007);
    b('alu',xx,4.06,front+.091,bay-.058,.043,.042,.005);
    b('steel',xx-bay*.44,4.55,front+.088,.032,2.14,.043,.005);
    b('zinc',xx,5.94,front+.078,bay-.015,.57,.17,.014);
    b('alu',xx-bay/2,5.80,front+.119,.040,5.04,.113,.005);
    b('steel',xx,7.69,front+.126,bay-.022,.033,.081,.005);
    b('alu',xx,8.35,front+.208,.34,.21,.036,.006);
   }
   b('steel',mid,crown+.04,front-.025,width+.63,.13,.69,.021);
   b('zinc',(JANUS.xRight+edge)/2,8.65,front-.29,JANUS.xRight-edge+.28,.62,.75,.03);
   bands((JANUS.xRight+edge)/2,front-.29,JANUS.xRight-edge,8.40);
   distantTrim=true;
   b('reveals',5.66,5.64,front+.19,3.8,.76,.12,.024);
   label('JANUS','','',4.98,2.05,5.66,5.64,front+.261,{color:'#d2e0eb',letters:true});
   b('zinc',(pier+edge)/2,8.59,front-.28,edge-pier,.1,.53,.012);
   for(const y of [2.77,5.06,8.31])b('warm',pier,y,front+.429,.045,.112,.018,.004);
   // A grounded concrete plinth and sheltered fixture rhythm carry the road toward JANUS.
   for(const [x0,x1] of [[pier+.27,ax],[bx,edge-.16]]){
    const w=x1-x0,mx=(x0+x1)/2;
    b('rock',mx,.245,front+.20,w,.49,.27,.016);
    b('steel',mx,3.243,front+.272,w,.13,.61,.015);
    b('zinc',mx,3.357,front+.21,w,.12,.47,.008);
    for(const x of [x0+w*.30,x0+w*.73]){
     b('steel',x,3.163,front+.422,.32,.073,.20,.01);
     b('warm',x,3.123,front+.422,.21,.012,.124,.004);
    }
   }
   distantTrim=false;
   const c=JANUS.gateX;
   b('steel',c,3.18,front+.55,3.67,.17,1.21,.04);
   for(const side of [-1,1]){
    b('reveals',c+side*1.72,1.54,front+.14,.148,3.08,.41,.035);
    b('zinc',c+side*1.85,1.51,front+.55,.16,3.04,.42,.022);
    b('warm',c+side*1.61,2.56,front+.42,.039,.41,.035,.01);
   }
   b('walk',c,-.034,front+.62,3.36,.068,1.59,.015);
   b('warm',c,3.071,front+.62,2.28,.025,.073,.008);
   // No extra dynamic light per fixture. Keep a single warm source at the public door.
   lamp(c,2.81,front+1.12,53,7.2);
   for(const s of [-1,1]){
    const x=c+s*1.69;
    b('walk',x,.006,front+2.09,.105,.017,1.47,.007);
    for(const zz of [front+1.48,front+2.58]){
     b('steel',x,.353,zz,.128,.71,.128,.017);
     b('warm',x,.605,zz+.066,.069,.096,.014,.006);
    }
   }
  }else{
   b('gray',x,h*.5,z,w-.49,h,d-.61,.063);
   b('rock',x,.305,z,w+.023,.61,d+.02,.030);
   if(p.id==='janus-services'){
    // A long ribbon wraps the street corner. The roof steps stay legible above it.
    distantTrim=true;
    const fx=x+w/2-.022, z0=front-.092, z1=front-d+.32, ribbonY=4.66;
    b('reveals',x,ribbonY,z0,w+.022,1.10,.21,.019);
    b('reveals',fx,ribbonY,(z0+z1)/2,.23,1.10,z0-z1,.019);
    for(let i=0;i<5;i++){
     const sx=x+(i-2)*w/5;
     b(i===1?'litGlass':'glass',sx,ribbonY,z0+.118,w/5-.058,.79,.036,.008);
     b('alu',sx-w/10+.037,ribbonY,z0+.15,.048,1.08,.085,.007);
    }
    for(let i=0;i<17;i++){
     const dz=(z0-z1)/17, zz=z0-(i+.50)*dz;
     b(i%7===1||i%7===2?'litGlass':'glass',fx+.128,ribbonY,zz,.044,.79,dz-.062,.008);
     b('alu',fx+.153,ribbonY,zz+dz/2-.02,.088,1.07,.043,.007);
    }
    for(const y of [ribbonY-.55,ribbonY+.55]){
     b('steel',x,y,z0+.045,w+.28,.068,.37,.012);
     b('steel',fx+.057,y,(z0+z1)/2,.37,.068,z0-z1+.022,.012);
    }
    b('panel',x,5.63,z0,w-.05,.59,.22,.022);
    b('panel',x,2.50,z0,w-.04,2.95,.19,.021);
    for(let i=0;i<4;i++){
     const sx=x+(i-1.5)*1.25;
     b('zinc',sx,2.42,z0+.108,1.202,2.63,.042,.009);
     b('reveals',sx,1.64,z0+.133,1.06,.53,.069,.011);
     for(const yy of [1.50,1.63,1.76])b('steel',sx,yy,z0+.173,.96,.035,.038,.006);
    }
    distantTrim=false;
   }else bands(x,front-.10,w,h);
   b('steel',x,h-.12,z,w+.11,.239,d+.10,.032);
   // Long recessed ribbon of light in the wing facing the approach.
   distantTrim=true;
   for(const side of [-1,1]){
    const face=x+side*(w*.5-.062),count=Math.ceil(d/2.26),step=d/count;
    for(let i=0;i<count;i++){
     const vz=front-(i+.50)*step;
     if(p.id!=='janus-services'||side!==1)b('panel',face,h*.51,vz+step*.48,.18,h,.12,.01);
     for(const y of (p.id==='janus-services'&&side===1?[2.28]:[2.28,4.72,...(h>8?[7.05]:[])])){
      b('zinc',face,y+.79,vz,.194,.57,step-.035,.013);
      b('reveals',face-side*.081,y,vz,.063,1.22,step-.18,.014);
      b(i%7===2&&y>4?'litGlass':'glass',face-side*.035,y,vz,.028,1.10,step-.27,.010);
      b('alu',face-side*.004,y,vz,.044,1.15,.039,.005);
     }
    }
   }
   distantTrim=false;
   if(p.id==='janus-services'){
    // The street sees a single stepped industrial envelope approaching the main JANUS face.
    // Reinforced sheet metal above the window ribbon stays behind the edge of the footway.
    distantTrim=true;
    const riseBase=h-.06, facadeX=x+w/2-.04;
    for(const riser of JANUS_ROOF_STEPS){
     const length=riser.front-riser.back, middle=(riser.front+riser.back)/2, rh=riser.top-riseBase;
     b('zinc',x,riseBase+rh/2,middle,w-.075,rh,length-.018,.035);
     b('steel',x,riser.top+.031,middle,w+.035,.083,length+.013,.018);
     for(let i=0,n=Math.ceil(length/1.26);i<n;i++){
      const dz=length/n, zz=riser.front-(i+.50)*dz;
      b('panel',facadeX+.033,riseBase+rh*.55,zz,.074,rh-.19,dz-.023,.012);
      b('reveals',facadeX+.076,riseBase+rh*.32,zz,.055,.27,dz-.14,.008);
      b(i%4===2?'litGlass':'glass',facadeX+.093,riseBase+rh*.32,zz,.022,.184,dz-.23,.006);
      b('alu',facadeX+.084,riseBase+rh/2,zz+dz/2-.021,.092,rh-.05,.024,.004);
     }
    }
    const tieY=6.38;
    b('steel',facadeX+.076,tieY,-44.12,.15,.108,20.44,.023);
    b('ink',x-.53,h+.09,z-7.55,3.70,.28,10.38,.035);
    b('gray',x-.51,h+.71,z-10.3,3.18,1.24,4.37,.039);
    for(let i=0;i<7;i++)b('reveals',x+1.09,h+.76,z-12.14+i*.55,.054,.64,.063,.01);
    distantTrim=false;
   }
  }
  for(const s of [-1,1]){
   const xx=x+s*(w/2-.23);
   bar('reveals',[xx,h-.64,front+.23],[xx,.70,front+.23],.038);
   for(const y of [2.4,5.4,h-.83])b('alu',xx,y,front+.19,.14,.065,.22,.015);
  }
 }
 // Continuity of the JANUS frontage across the service lane: an elevated
 // enclosed connector lands on the two façades without blocking the road.
 const link=JANUS_LINK,span=link.xRight-link.xLeft,mx=(link.xLeft+link.xRight)/2;
 const front=link.z+link.depth/2,back=link.z-link.depth/2;
 b('zinc',mx,link.bottom+.19,link.z,span,.38,link.depth,.045);
 b('panel',mx,link.top-.195,link.z,span,.39,link.depth,.045);
 b('steel',mx,link.top+.038,link.z,span+.11,.12,link.depth+.09,.018);
 for(const z of [front,back]){
  b('reveals',mx,6.65,z,span,.29,.26,.02);
  b('zinc',mx,5.08,z,span,1.58,.22,.031);
  const crownBase=7.49,crownH=link.top-crownBase-.08;
  for(let i=0;i<8;i++){
   const x=link.xLeft+(i+.5)*span/8,sw=span/8;
   b(i>2&&i<6?'darkGlass':'glass',x,6.23,z-(z===front?.095:-.095),sw-.075,.74,.060,.014);
   b(i===1||i===4?'litGlass':'darkGlass',x,7.13,z-(z===front?.083:-.083),sw-.075,.53,.051,.011);
   b(i%3===0?'panel':'zinc',x,crownBase+crownH/2,z,sw-.027,crownH,.206,.014);
   for(const y of [5.89,6.68,7.42])b('alu',x,y,z,sw-.021,.050,.27,.005);
   b('panel',x-sw*.50,6.88,z,.079,4.54,.249,.010);
  }
  b('steel',mx,link.bottom+.10,z,span,.19,.28,.018);
 }
 for(const x of [link.xLeft+.18,link.xRight-.18]){
  b('reveals',x,link.bottom+.68,link.z,.38,1.36,link.depth-.035,.039);
  b('zinc',x,link.bottom-.028,link.z,.413,.055,link.depth-.12,.009);
 }
 // The wider silhouette belongs to the building, not to the foreground portico.
 // This setback element lands entirely on the connector and the solid west return of the workshop.
 const crown=JANUS_STREET_PROFILE, capRight=crown.crownRight, capW=capRight-crown.crownLeft;
 const capX=(capRight+crown.crownLeft)/2, capH=crown.crownTop-link.top;
 const capY=link.top+capH/2, capZ=crown.crownFront-crown.crownDepth/2;
 distantTrim=true;
 b('reveals',capX,capY,capZ,capW,capH,crown.crownDepth,.035);
 b('steel',capX,crown.crownTop+.01,capZ,capW+.074,.087,crown.crownDepth+.027,.017);
 for(let i=0;i<6;i++){
  const dw=capW/6, x=crown.crownLeft+(i+.50)*dw;
  b(i===1?'glass':'darkGlass',x,link.top+.88,crown.crownFront+.014,dw-.078,.69,.038,.009);
  b('zinc',x,crown.crownTop-.28,crown.crownFront+.04,dw-.016,.44,.10,.01);
  b('alu',x-dw/2+.011,capY,crown.crownFront+.055,.038,capH-.09,.09,.005);
 }
 b('panel',crown.crownLeft+.13,capY,crown.crownFront+.074,.24,capH,.232,.021);
 for(const x of [crown.crownLeft+.25,capRight-.29]){
  b('steel',x,link.top+.05,capZ,.38,.16,crown.crownDepth-.17,.015);
 }
 b('zinc',crown.crownLeft+.024,capY,capZ,.067,capH-.12,crown.crownDepth-.19,.011);
 distantTrim=false;
 // The connector soffit and the fixed threshold lights can be seen from below.
 for(let i=0;i<6;i++)b('reveals',mx,link.bottom+.015,back+.44+i*.84,span-.37,.029,.081,.006);
 for(const x of [-1.64,.76]){
  b('steel',x,link.bottom-.028,link.z,.36,.081,.83,.021);
  b('warm',x,link.bottom-.071,link.z,.24,.013,.59,.009);
 }
 // Low amber markers sit on the curb rather than making the entire street emissive.
 distantTrim=true;
 for(const side of [-1,1])for(const z of [-19.45,-26.85,-31.85]){
  const x=side*4.44;
  b('rock',x,.223,z,.24,.046,.24,.014);
  b('zinc',x,.626,z,.148,.80,.167,.017);
  b('steel',x,.988,z,.192,.086,.206,.014);
  b('warm',x,.881,z+.086,.106,.091,.015,.006);
  b('warm',x-side*.077,.881,z,.013,.091,.069,.005);
 }
 distantTrim=false;
 // Guard shelter and pedestrian rails in the lee of the gate.
 const hut=HELIX_HUT;
 b('rock',hut.x,.18,hut.z,1.60,.36,3.83,.038);
 b('ink',hut.x,2.38,hut.z,1.69,.13,3.84,.022,0,0,-.045);
 b('blue',hut.x,2.50,hut.z,1.88,.115,4.13,.027,0,0,-.07);
 for(const z of [-16.36,-14.65,-12.95]){
  b('steel',hut.x+.68,1.32,z,.074,2.16,.093,.014);
  b('steel',hut.x-.68,1.32,z,.074,2.16,.093,.014);
 }
 b('gray',hut.x,.66,hut.z,1.36,.63,3.57,.026);
 b('ink',hut.x,1.68,hut.z,1.17,1.42,3.11,.05);
 for(const z of [-15.5,-13.80]){
  b('glass',hut.x+.62,1.64,z,.030,1.12,1.52,.010);
  b('alu',hut.x+.658,1.46,z,.035,.038,1.55);
 }
 b('glass',hut.x,1.71,-12.92,1.24,1.20,.025);
 b('warm',hut.x+.656,2.17,-14.55,.032,.045,2.66,.008);
 for(const s of [-1,1]){
  const x=s*4.40;
  for(const z of [-12.7,-14.4,-16.13]){
   b('steel',x,.056,z,.26,.115,.26,.012);
   bar('yellow',[x,.10,z],[x,1.01,z],.044);
  }
  bar('yellow',[x,.91,-12.7],[x,.91,-16.13],.038);
 }
 // Branched canopy clusters, alpha-cut (never blended), with leaf silhouettes
 // authored into a small shared atlas and enough cross angles for side views.
 const leafCanvas=document.createElement('canvas');leafCanvas.width=192;leafCanvas.height=192;
 const lc=leafCanvas.getContext('2d');
 for(let i=0;i<337;i++){
  const t=u()*Math.PI*2,r=Math.sqrt(u()),x=96+Math.cos(t)*r*89,y=96+Math.sin(t)*r*73+Math.sin(t*3)*r*10;
  const a=u()*Math.PI*2,n=2.2+u()*5.6,h=1.3+u()*2.9;
  lc.save();lc.translate(x,y);lc.rotate(a);
  const shade=Math.round(45+u()*39);lc.fillStyle='rgb('+shade+','+(shade+13)+','+(shade-8)+')';
  lc.beginPath();lc.moveTo(-n,0);lc.quadraticCurveTo(-n*.38,-h,n,0);lc.quadraticCurveTo(n*.12,h,-n,0);lc.fill();
  lc.restore();
 }
 const leaves=new T.CanvasTexture(leafCanvas);leaves.colorSpace=T.SRGBColorSpace;leaves.anisotropy=4;
 mats.canopy=new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,roughness:.96,alphaTest:.42});
 for(const [x,z,height,lean] of [[-9.03,-4.94,10.72,.24],[-10.14,-8.55,11.02,-.26],[-8.87,-13.21,9.01,.36],[14.8,-19.2,6.2,.30],[-8.75,-28.3,7.3,-.25],[19.4,-32.6,6.2,.14]]){
  const n=compact?4:6;
  const crownScale=z>-16&&x<0 ? .79 : 1;
  const stem=[[x,-.06,z],[x+lean*.13,height*.30,z-.12],[x+lean*.60,height*.58,z+.03],[x+lean,height*.87,z-.08]];
  for(let k=0;k<3;k++)bar('bark',stem[k],stem[k+1],.22/(1+k*.59),.20/(1+(k+1)*.86),8);
  for(let j=0;j<13;j++){
   const h=height*(.37+j*.040),t=j*2.399963+(u()-.5)*.81,r=crownScale*(1.5+1.6*Math.sin(j/14*Math.PI)+u()*.43);
   const bx=x+lean*h/height,bz=z-.04,v=[bx+Math.cos(t)*r,h+1.05+u()*.71,bz+Math.sin(t)*r];
   const pivot=[bx+(v[0]-bx)*.58,h+.38,bz+(v[2]-bz)*.46];
   bar('bark',[bx,h-.45,bz],pivot,.071,.044,6);bar('bark',pivot,v,.045,.012,6);
   for(let k=0;k<n;k++){
    const f=.30+k/(n-1)*.64,th=t+(k%2?1:-1)*.72;
    const c=[bx+(v[0]-bx)*f+Math.cos(th)*.66,h+.81+u()*.71,bz+(v[2]-bz)*f+Math.sin(th)*.66];
    if(k%2===0)bar('bark',pivot,c,.019,.005,5);
    for(let b=0;b<(compact?2:3);b++){
     const w=crownScale*(1.22+u()*.63),p=new T.PlaneGeometry(1,1);
     add('canopy',p,matrix(c,[.16+u()*.70,t+b*Math.PI/2.84,(u()-.5)*.75],[w,w*.87,1]));
    }
   }
  }
 }
 // The planted shoulder sits behind the continuous curb. Gravel remains
 // visible between the scrub instead of filling the verge with a dark hedge.
 const vergeEnd=-12.32,vergeStart=-1.42;
 const herb=new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,color:0xdfd5ad,roughness:.93,alphaTest:.44});
 mats.helixHerb=herb;
 b('helixGravel',-5.99,.093,(vergeStart+vergeEnd)/2,1.52,.118,vergeStart-vergeEnd,.022);
 b('rock',-5.19,.175,(vergeStart+vergeEnd)/2,.12,.17,vergeStart-vergeEnd,.012);
 for(let i=0;i<34;i++){
  const z=vergeEnd+.12+i*.31,x=-5.30-u()*.98,r=.040+u()*.078;
  b(i%3?'helixGravel':'rock',x,.154+r*.24,z,r*1.6,r*.67,r*1.3,r*.25,0,u()*Math.PI,0);
 }
 for(const [x,z,r] of [[-5.68,-11.71,.66],[-6.12,-10.11,.82],[-5.71,-8.72,.43],[-6.13,-6.79,.65],[-5.56,-5.24,.5],[-6.31,-3.89,.81],[-5.69,-2.62,.49]]){
  const count=compact?10:17;
  for(let i=0;i<count;i++){
   const a=i*2.399963,dr=r*Math.sqrt((i+.55)/count),xx=x+Math.sin(a)*dr*.47,zz=z+Math.cos(a)*dr;
   const h=.14+u()*.18,w=(.30+u()*.26)*(.88+.21*r),wy=.24+u()*.22;
   for(let j=0;j<2;j++)add('helixHerb',new T.PlaneGeometry(1,1),matrix([xx,h+.15,zz],[.11+u()*.46,a+j*Math.PI*.5,(u()-.5)*.8],[w,wy,1]));
   if(i%5===0)b('rock',xx,.156,zz,.061+u()*.15,.065,.09+u()*.1,.024,0,u()*Math.PI,0);
  }
 }
 // Small rooftop screens break up the skyline without duplicating buildings.
 for(let i=0;i<8;i++){
  const x=i<4?-40+i*6.2:27+(i-4)*6.9,z=-111-u()*8,h=6+u()*13;
  b(i%2?'gray':'primer',x,h/2,z,7.5,h,7.1,.07);
  b('ink',x,h+.11,z,7.57,.22,7.16,.025);
 }
 const objects=mesh.build(root);
 for(const o of objects)if(o.material.isMeshStandardMaterial)o.receiveShadow=!compact;
 for(const q of mesh.items)q.geometry.dispose();
 // The portique is a single Blender asset with grouped materials.
 let gateLoaded=false;
 const archivesArt=buildArchives18Bis(T,root,{compact});
 const separationPromise=buildSeparation18Bis(T,root,{compact});
 const shaftPromise=buildShaft18Bis(T,root,{compact});
 const anchorsPromise=buildAnchors18Bis(T,root,{compact});
 const corePromise=buildCoreAccess18Bis(T,root,{compact});
 const [janusArt,bunkerArt,chambreArt,separationArt,shaftArt,anchorsArt,coreArt,...contents]=await Promise.allSettled([buildJanus18Bis(T,root,{compact,sunDirection:directionToSun(sun)}),buildBunker18Bis(T,root,{compact}),buildChambre18Bis(T,root,{compact}),separationPromise,shaftPromise,anchorsPromise,corePromise,...loads,Promise.all([
  import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(new URL('./assets/m18bis/portique.glb.gz',import.meta.url),{expectedBytes:515788,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'})
 ]).then(async([{GLTFLoader},bytes])=>{
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  model.position.set(GATE.x,GATE.y,GATE.z);model.name='M18 bis / portique HELIX Blender';root.add(model);
  model.traverse(o=>{if(o.isMesh){o.castShadow=!compact;o.receiveShadow=true;}});
  gateLoaded=true;
 })]);
 if(chambreArt.status!=='fulfilled')throw Error('Chambre indisponible : '+chambreArt.reason?.message);
 if(bunkerArt.status!=='fulfilled')throw Error('Bunker indisponible : '+bunkerArt.reason?.message);
 if(janusArt.status!=='fulfilled')throw Error('Atelier JANUS indisponible : '+janusArt.reason?.message);
 if(separationArt.status!=='fulfilled')throw Error('Laboratoire indisponible : '+separationArt.reason?.message);
 if(shaftArt.status!=='fulfilled')throw Error('Puits indisponible : '+shaftArt.reason?.message);
 if(anchorsArt.status!=='fulfilled')throw Error('Ancrages indisponibles : '+anchorsArt.reason?.message);
 if(coreArt.status!=='fulfilled')throw Error('Accès au cœur indisponible : '+coreArt.reason?.message);
 if(!gateLoaded)throw Error('Portique Blender indisponible : '+contents.at(-1)?.reason?.message);
 return {root,sun,coreDoor:coreArt.value.setDoorOpen,followSky(p,camera){sky.position.copy(p);if(camera)janusArt.value.updateDaylight(camera);shaftArt.value?.updateLights?.(p);anchorsArt.value?.updateLights?.(p);coreArt.value?.updateLights?.(p);},stats:{blender:1,facades:BUILDINGS.length,batches:objects.length,janus:janusArt.value,archives:archivesArt,bunker:bunkerArt.value,chambre:chambreArt.value,separation:separationArt.value,shaft:shaftArt.value,anchors:anchorsArt.value,core:coreArt.value}};
}
