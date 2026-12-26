import {addTerminalFurniture,addTerminalHousing} from './m20-pixels-terminal-furniture.js?v=creation-5';
import {Assembly,matrix} from './geo.js';
import {ease} from './m20-post-credits-rules.js?v=montage-final-3';

export const DOORS=Object.freeze({track:2.35,close:7.60,power:8.15,boot:8.64,pink:10.60,blue:12.35,approach:13.45,violet:15.15,black:15.40,audio:15.57,end:20.60});
// V3: play the existing motif, but deliberately omit its fourth attack at 2.7 s.
export const GOLD_POST_CREDIT_AUDIO=Object.freeze([
 Object.freeze({at:DOORS.audio,name:'doors-machines',pan:0,file:'assets/sfx/factory-machinery-loop.mp3',len:2.70,vol:.24}),
 Object.freeze({at:DOORS.audio+.46,name:'doors-three-notes',pan:0,file:'assets/sfx/pw-crt-4-notes.mp3',len:2.46,vol:.94}),
]);
export function doorsAt(t){
 const b=DOORS, phase=t>=b.black?'black':t>=b.violet?'violet':t>=b.blue?'pair':t>=b.pink?'pink':t>=b.boot?'boot':t>=b.power?'power':'off';
 const dots=[];
 if(phase==='violet') dots.push({x:256,y:144,color:'#c385ff'});
 if(phase==='pink'||phase==='pair'){
  const p=ease(b.approach,b.violet,t);
  const flash=t>=b.blue||(t-b.pink)%0.51<.31;
  if(flash)dots.push({x:213+43*p,y:146-2*p,color:'#ff75bd'});
  if(phase==='pair'&&(t>=b.approach||(t-b.blue)%.47<.34))dots.push({x:299-43*p,y:142+2*p,color:'#74cfff'});
 }
 return {t,phase,dots,shot:t>=b.black?'black':t>=b.close?'close':t>=b.track?'travelling':'wide',black:t>=b.black?1:1-ease(.16,1.45,t),ended:t>=b.end};
}
function value(i){const v=Math.sin(i*129.187+42.37)*43758.452;return v-Math.floor(v);}
function fillGlass(T,w,h,depth){
 const g=new T.PlaneGeometry(w,h,16,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/(w*.5),y=p.getY(i)/(h*.5);p.setZ(i,depth*(1-.59*x*x-.41*y*y));}
 p.needsUpdate=true;g.computeVertexNormals();return g;
}
export function createDoors095(T,{compact=false,reduced=false}={}){
 const scene=new T.Scene();scene.background=new T.Color(0x000000);
 const room=new T.Group();scene.add(room);room.name='Doors 095 / salle informatique';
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
  rust=std(0x726050,.83,.37), bronze=std(0x9b6a45,.57,.53), rubber=std(0x202026,.92,.01);
 const A=new Assembly();
 const box=(a,m,x,y,z,w,h,d,r=0)=>a.add(unit,m,matrix([x,y,z],[0,r,0],[w,h,d]),false);
 const rail=(a,m,pts,r=.027)=>{
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(path,compact?9:15,r,compact?6:8,false);
  a.add(g,m,null,false);g.dispose();
 };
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
 const papers=std(0x93806a,.98,0);
 for(let i=0;i<6;i++)box(A,papers,-.9+value(i+30)*.26,1.16+i*.001,-.07+value(i+18)*.12,.25-i*.008,.003,.18,Math.PI*value(i+1));
 // Workstation silhouettes match the storyboard without lighting the background.
 const stool=new T.CylinderGeometry(.203,.192,.053,24);
 A.add(stool,olive,matrix([-.69,.566,.51]),false);stool.dispose();
 box(A,slate,-.69,.294,.51,.048,.522,.048);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4;
  rail(A,slate,[[-.69,.11,.51],[-.69+.14*Math.cos(a),.088,.51+.14*Math.sin(a)],[-.69+.219*Math.cos(a),.060,.51+.219*Math.sin(a)]],.018);
  box(A,rubber,-.69+.219*Math.cos(a),.037,.51+.219*Math.sin(a),.058,.061,.041,a);
 }
 const grain=document.createElement('canvas');grain.width=grain.height=128;
 const gc=grain.getContext('2d'), gd=gc.createImageData(128,128);
 for(let i=0;i<16384;i++){
  const row=i>>7,x=i%128,q=159+value(i+2921)*57-22*value(((x+row*.36)/4)|0);
  gd.data.set([q,q*.97,q*.88,255],i*4);
 }
 gc.putImageData(gd,0,0);
 const patina=new T.CanvasTexture(grain);patina.colorSpace=T.SRGBColorSpace;patina.wrapS=patina.wrapT=T.RepeatWrapping;patina.repeat.set(2,2);textures.push(patina);
 const terminal=new T.Group();terminal.position.set(0,1.251,-.02);room.add(terminal);
 const crtCase=new Assembly(),casePlastic=std(0xb9ae8c,.62,.08,{map:patina,bumpMap:patina,bumpScale:.0018}),caseDark=std(0x4c4a3e,.73,.11);
 const terminalHousing=addTerminalHousing(T,crtCase,{casePlastic,caseDark,black,bronze},box,{compact});
 crtCase.build(terminal); for(const item of crtCase.items)item.geometry.dispose();
 geometry.push(...crtCase.meshes.map(m=>m.geometry));

 const crtCanvas=document.createElement('canvas');crtCanvas.width=512;crtCanvas.height=288;
 const c=crtCanvas.getContext('2d'),cv=new T.CanvasTexture(crtCanvas);cv.colorSpace=T.SRGBColorSpace;cv.magFilter=T.LinearFilter;cv.generateMipmaps=false;cv.minFilter=T.LinearFilter;textures.push(cv);
 const display=node(capture(fillGlass(T,.775,.523,.039)),basic(0xffffff,{map:cv}),[0,.313,.237],terminal);
 display.name='Tube / balayage et deux pixels';
 const diodeMat=basic(0x2d2920),diode=node(capture(new T.SphereGeometry(.014,9,7)),diodeMat,[-.344,-.018,.245],terminal);diode.scale.z=.42;
 const sky=new T.HemisphereLight(0xb4ccd6,0x50667a,.048);scene.add(sky);
 const desk=new T.PointLight(0x9ddced,0,6,2);desk.position.set(-.65,2.38,.85);room.add(desk);
 const edge=new T.PointLight(0xaa7550,0,6,2);edge.position.set(.66,1.94,-.57);room.add(edge);
 const screenGlow=new T.PointLight(0xc2ded2,0,1.85,2);screenGlow.position.set(-.05,1.64,.50);room.add(screenGlow);
 const veil=document.createElement('canvas');veil.width=64;veil.height=128;
 const vc=veil.getContext('2d'),vd=vc.createImageData(64,128);
 for(let i=0;i<8192;i++){
  const u=(i%64)/63,v=(i>>6)/127,j=i*4;
  vd.data.set([255,255,255,Math.round(255*Math.sin(Math.PI*u)**2.4*Math.sin(Math.PI*v)*(.40+.60*v))],j);
 }
 vc.putImageData(vd,0,0);const mist=new T.CanvasTexture(veil);textures.push(mist);
 const rayMat=basic(0x72d2ef,{map:mist,transparent:true,opacity:.08,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
 for(let i=0;i<3;i++){
  const x=i*.19,g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([1.13+x,3.8,-.25,1.24+x,3.8,-.25,-.53+x,1.21,.17,-.87+x,1.21,.17],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);node(capture(g),rayMat,null,room);
 }


 A.build(room);for(const item of A.items)item.geometry.dispose();
 geometry.push(...A.meshes.map(m=>m.geometry));
 const scan=c.createLinearGradient(0,0,512,288);scan.addColorStop(0,'#101d1c');scan.addColorStop(.55,'#040a0a');scan.addColorStop(1,'#0e1716');
 const shade=c.createRadialGradient(246,131,58,256,144,295);
 shade.addColorStop(0,'#0000');shade.addColorStop(.75,'#0001');shade.addColorStop(1,'#000a');
 let t=0,s=doorsAt(0),lastPaint='';
 function draw(s){
  const key=s.phase==='off'?'off':s.phase+Math.floor(s.t*24);
  if(lastPaint===key)return;lastPaint=key;
  if(s.phase==='off'){c.fillStyle=scan;c.fillRect(0,0,512,288);cv.needsUpdate=true;return;}
  c.fillStyle='#06110f';c.fillRect(0,0,512,288);
  if(s.phase==='power'){
   const p=ease(DOORS.power,DOORS.power+.32,s.t);
   const g=c.createRadialGradient(241,203,8,252,174,197);g.addColorStop(0,'rgba(28,220,157,'+(.35*p)+')');g.addColorStop(1,'#08a16200');c.fillStyle=g;c.fillRect(0,0,512,288);
   c.fillStyle='rgba(158,223,194,'+(.34*(1-p))+')';c.fillRect(0,144-19*p,512,Math.max(1,38*p));
  }
  if(s.phase==='boot'){
   const p=ease(DOORS.boot,DOORS.boot+.20,s.t)*(1-ease(DOORS.pink-.32,DOORS.pink,s.t));
   c.save();c.globalAlpha=p;c.fillStyle='#124c50';c.fillRect(0,0,512,288);
   c.fillStyle='#b8c2c1';c.fillRect(0,257,512,30);c.fillStyle='#e3edeb';c.fillRect(0,257,512,2);c.fillRect(8,264,75,15);
   c.fillStyle='#172b2e';c.font='11px monospace';c.fillText('Démarrer',14,276);
   c.fillStyle='#c9cfcb';c.fillRect(57,66,398,136);c.fillStyle='#131b33';c.fillRect(60,69,392,21);
   c.fillStyle='#f6faf3';c.font='bold 13px monospace';c.fillText('Initialisation',69,84);
   c.fillStyle='#d5dad6';c.fillRect(73,98,365,89);
   c.strokeStyle='#1b3444';c.lineWidth=2;c.strokeRect(101,114,42,38);
   c.fillStyle='#276268';c.fillRect(104,117,18,32);c.fillStyle='#376a94';c.fillRect(124,117,16,32);
   c.fillStyle='#13292c';c.font='bold 31px monospace';c.fillText('Doors 095',166,145);
   c.font='11px monospace';c.fillText('SYSTEME LOCAL',169,164);
   c.fillStyle='#869b98';c.fillRect(101,175,309,3);c.fillStyle='#315f71';c.fillRect(101,175,309*ease(DOORS.boot,DOORS.pink-.32,s.t),3);c.restore();
  }
  for(const d of s.dots){
   const x=Math.round(d.x),y=Math.round(d.y),halo=c.createRadialGradient(x,y,0,x,y,17);
   halo.addColorStop(0,d.color+'a8');halo.addColorStop(.24,d.color+'40');halo.addColorStop(1,d.color+'00');
   c.fillStyle=halo;c.fillRect(x-18,y-18,36,36);
   c.fillStyle=d.color;c.fillRect(x-3,y-3,6,6);
  }
  c.fillStyle=shade;c.fillRect(0,0,512,288);
  c.fillStyle='#0002';for(let y=1;y<288;y+=3)c.fillRect(0,y,512,1);
  cv.needsUpdate=true;
 }
 function tick(dt,camera){
  t=Math.min(DOORS.end,t+Math.max(0,dt||0));s=doorsAt(t);
  if(s.phase==='black'){room.visible=false;return s;}
  const u=reduced?.88:ease(DOORS.track,DOORS.close,t),p=reduced?0:ease(DOORS.close,DOORS.black,t),fit=Math.max(1,1.36/camera.aspect);
  rayMat.opacity=.125*(1-.65*u)*(s.shot==='close'?.30:1);
  if(s.shot==='close'){
   camera.position.set(.032-.027*p,1.561-.003*p,1.24*fit-.13*p);
   camera.lookAt(0,1.555,.25);camera.fov=36;
  }else{
   camera.position.set(1.27-.88*u,1.73-.22*u,3.53*fit-1.70*u);
   camera.lookAt(0,1.41+.11*u,.09+.13*u);camera.fov=49-7*u;
  }
  camera.updateProjectionMatrix();
  desk.intensity=3.34+.96*u;edge.intensity=.65+.26*u;
  const on=ease(DOORS.power,DOORS.power+.38,t);
  screenGlow.intensity=1.28*on*(s.phase==='violet'?1.31:1);
  diodeMat.color.setHex(on>.3?0xd4bb64:0x262720);
  draw(s);return s;
 }
 draw(s);
 return {scene,ready:Promise.resolve(),tick,play(){t=0;room.visible=true;s=doorsAt(0);draw(s);},
  presentation:()=>s,stats:()=>({...s,terminalFurniture,terminalHousing,renderMeshes:A.meshes.length+crtCase.meshes.length+2}),
  dispose(){for(const g of new Set(geometry))g.dispose();for(const m of new Set(material))m.dispose();for(const tex of textures)tex.dispose();scene.clear();}
 };
}
