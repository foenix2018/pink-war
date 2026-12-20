import {Assembly,matrix} from './geo.js';
const rand=i=>{const f=Math.sin(i*12.9898+9.117)*43758.5453;return f-Math.floor(f);};
const smooth=x=>x*x*(3-2*x);
const sat=x=>Math.min(1,Math.max(0,x));
const fract=(x,z,seed)=>{
 const X=Math.floor(x),Z=Math.floor(z),u=smooth(x-X),v=smooth(z-Z);
 const a=rand(X*137+Z*223+seed),b=rand((X+1)*137+Z*223+seed),c=rand(X*137+(Z+1)*223+seed),d=rand((X+1)*137+(Z+1)*223+seed);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
};
export function vesperMistHeights(compact=false){return compact?[-34.4,-29.4,-23.9,-17.4,-12.9]:[-35.5,-32.4,-28.3,-24.4,-20.4,-16.9,-12.9];}
export function createVesperAftermath(T,{blocks,ground=-36.8,compact=false}={}){
 const root=new T.Group();root.name='Vesper / cicatrices d’ORDRE';
 const mist=new T.Group();root.add(mist);
 const materials=[],geometries=[],textures=[];
 const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a;};
 const texture=(c,b=true)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=b;t.minFilter=b?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter;textures.push(t);return t;};
 const std=(color,roughness=.87,metalness=.06)=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;};
 const basic=(args)=>{const m=new T.MeshBasicMaterial(args);materials.push(m);return m;};
 const noiseSize=compact?256:384,mapCanvas=canvas(noiseSize,noiseSize),nc=mapCanvas.getContext('2d');
 const im=nc.createImageData(noiseSize,noiseSize);
 for(let y=0;y<noiseSize;y++)for(let x=0;x<noiseSize;x++){
  const u=x/(noiseSize-1),v=y/(noiseSize-1),k=4*(y*noiseSize+x);
  const a=fract(u*6.8+1.6*v,v*12.5,31),b=fract(u*17.4,v*21.6,257),c=fract(u*35.4+v*5.2,v*34.8,423);
  const dx=Math.abs(u-.53),edge=smooth(sat(Math.min(u,1-u,v,1-v)*10));
  const channels=.53+.47*Math.exp(-12*dx*dx);
  const density=sat((.38+.9*a+.21*b+.11*c)*channels)*edge;
  const shade=.91+.09*a;
  im.data[k]=Math.round(206*shade);im.data[k+1]=Math.round(177*shade);im.data[k+2]=Math.round(190*shade);im.data[k+3]=Math.round(255*density);
 }
 nc.putImageData(im,0,0);
 const map=texture(mapCanvas),bands=[];
 const dims=[[216,200],[203,196],[196,185],[190,179],[182,166],[179,161],[171,156]];
 const heights=vesperMistHeights(compact);
 for(let i=0;i<heights.length;i++){
  const u=i/(heights.length-1),[w,d]=dims[i];
  const geometry=new T.PlaneGeometry(w,d);geometry.computeBoundingSphere();geometries.push(geometry);
  const m=basic({map,transparent:true,opacity:(compact?.58:.48)*(1-u*.86),depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide});
  const sheet=new T.Mesh(geometry,m);sheet.rotation.x=-Math.PI*.5;sheet.rotation.z=(i%2?.054:-.043);
  sheet.position.set(-5+i*1.6,heights[i],-85-i*.45);sheet.renderOrder=12+i;
  sheet.name='Brume basse / couche '+(i+1);mist.add(sheet);bands.push(sheet);
 }
 // Distressed painted insignia, not a clean new sign. The same stencil is
 // instanced onto correctly oriented masonry using a single shared texture.
 const label=canvas(768,392),cc=label.getContext('2d');
 cc.fillStyle='#2e292cda';cc.beginPath();
 cc.moveTo(20,25);cc.lineTo(750,12);cc.lineTo(760,353);cc.lineTo(692,369);cc.lineTo(553,351);cc.lineTo(340,383);cc.lineTo(125,365);cc.lineTo(27,375);cc.closePath();cc.fill();
 cc.strokeStyle='#a54448';cc.lineWidth=7;cc.strokeRect(39,44,682,290);
 cc.fillStyle='#973a45';cc.beginPath();cc.moveTo(91,185);cc.lineTo(154,108);cc.lineTo(221,185);cc.lineTo(154,252);cc.closePath();cc.fill();
 cc.fillStyle='#d5c4af';cc.beginPath();cc.moveTo(154,129);cc.lineTo(186,187);cc.lineTo(154,215);cc.lineTo(121,187);cc.closePath();cc.fill();
 cc.fillStyle='#341f26';cc.font='bold 54px monospace';cc.textAlign='center';cc.fillText('O',154,205);
 cc.textAlign='left';cc.fillStyle='#e8d2ba';cc.font='bold 126px sans-serif';cc.fillText('ORDRE',244,212);
 cc.font='bold 29px monospace';cc.fillText('ZONE SOUS CONTRÔLE',253,271);
 cc.globalCompositeOperation='destination-out';
 for(let i=0;i<5100;i++){
  const x=rand(i*2+8)*768,y=rand(i*8+91)*392;
  cc.fillStyle='rgba(0,0,0,'+(.22+rand(i+711)*.66)+')';
  cc.fillRect(x,y,1+rand(i*3+631)*9,1+rand(i*17+2)*7);
 }
 for(let i=0;i<29;i++){
  const x=(i+.3)*26,w=7+rand(100+i)*26,u=8+rand(22+i)*42;
  cc.beginPath();cc.moveTo(x,390);cc.lineTo(x+w*.39,389-u);cc.lineTo(x+w,390);cc.closePath();cc.fill();
 }
 cc.globalCompositeOperation='source-over';
 const signMap=texture(label),signMat=basic({map:signMap,transparent:true,depthWrite:false,toneMapped:false,opacity:.91});
 const wash=canvas(256,256),wc=wash.getContext('2d'),wi=wc.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const u=(x-127)/127,v=(y-127)/127,k=(y*256+x)*4;
  const f=fract(x*.026,y*.023,13),s=fract(x*.071,y*.015,411),a=Math.max(0,1-Math.hypot(u*(.95+.25*f),v*(.90+.35*s)));
  wi.data[k]=50+32*f;wi.data[k+1]=39+30*f;wi.data[k+2]=40+26*f;wi.data[k+3]=Math.round(255*a**1.48*(.23+.72*s));
 }
 wc.putImageData(wi,0,0);
 const washMap=texture(wash),washMat=basic({map:washMap,transparent:true,opacity:.78,depthWrite:false,toneMapped:false});
 const decalBatches=new Map([[signMat,{p:[],uv:[],name:'ORDRE / marquages d’occupation effacés',order:4}],[washMat,{p:[],uv:[],name:'Maçonnerie / coulures et suie',order:3}]]);
 let stencils=0,stains=0,barriers=0,ruins=0;
 function install(host,side,u,y,w,h,material){
  const front=side===0,n=front?host.z+host.d*.5:host.x+host.w*.5;
  const x=front?host.x+u:n+.168,z=front?n+.166:host.z-u,B=decalBatches.get(material);
  const corners=[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,.5,0,1]];
  for(const i of [0,1,2,0,2,3]){
   const [u,v,s,t]=corners[i];B.p.push(x+(front?u*w:0),y+v*h,z+(front?0:-u*w));B.uv.push(s,t);
  }
 }
 function nearest(x,z){return blocks.reduce((a,b)=>!a||(b.x-x)**2+(b.z-z)**2<(a.x-x)**2+(a.z-z)**2?b:a,null);}
 const fronts=[[18,-34,0],[-18,-35,1],[-32,-53,0]];
 const inUse=new Set();
 for(const [x,z,side] of fronts){
  const b=nearest(x,z);if(!b||inUse.has(b.i))continue;inUse.add(b.i);
  const w=Math.min(side?b.d*.80:b.w*.79,8.2);
  install(b,side,.02,b.top-3.85,w,w*.52,signMat);stencils++;
 }
 const near=blocks.filter(b=>b.detail===2&&b.z>-62);
 for(const b of near){
  for(const s of [0,1]){
   const w=s===0?b.w:b.d;
   if(rand(b.i*9+s*37)>.88)continue;
   install(b,s,(rand(b.i*7+s)-.5)*w*.34,b.top-(3.5+rand(b.i+s)*7.0),w*.88,8+rand(b.i+778)*10,washMat);stains++;
  }
 }
 // Many scuffs and signs share two batched meshes; nothing requires extra lights.
 for(const [material,b] of decalBatches){
  if(!b.p.length)continue;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.computeVertexNormals();g.computeBoundingSphere();geometries.push(g);
  const m=new T.Mesh(g,material);m.name=b.name;m.renderOrder=b.order;root.add(m);
 }
 // Street checks left to rust; restrained colour and a few intact red diodes.
 const a=new Assembly(),unit=new T.BoxGeometry(1,1,1),steel=std(0x505054,.77,.32),ash=std(0x817573),pale=std(0x7d695d),tar=std(0x292831),coal=std(0x544341),rust=std(0x774941,.91,.11),rustRed=basic({color:0x9c463d}),dormant=basic({color:0x992d35});
 const B=(m,x,y,z,w,h,d,r=0)=>a.add(unit,m,matrix([x,y,z],[0,r,0],[w,h,d]),false);
 const checkpoints=[[-2.9,-26],[2.5,-47],[-4.0,-73]];
 for(const [i,[x,z]] of checkpoints.entries()){
  B(ash,x,ground+.22,z,3.8,.33,.79,.05*i);
  for(const q of [-1,1]){
   B(tar,x+q*1.58,ground+.60,z,1.20,.85,.67,.06*i);
   B(rust,x+q*1.58,ground+.98,z,1.19,.12,.63);
   B(pale,x+q*1.58,ground+.67,z+.344,1,.26,.026);
   for(let j=0;j<4;j++)B(j%2?rust:tar,x+q*1.58+(j-1.5)*.24,ground+.67,z+.366,.14,.16,.026,-.10);
   barriers++;
  }
  B(steel,x-2.70,ground+1.89,z-.47,.25,3.76,.31);
  B(rust,x-2.7,ground+3.32,z-.43,.55,.49,.50);
  B(dormant,x-2.69,ground+3.35,z-.158,.155,.095,.044);
  B(steel,x-2.08,ground+2.86,z-.43,1.48,.14,.16);
  B(tar,x-1.40,ground+2.76,z-.24,.54,.32,.49);
  B(rustRed,x-1.40,ground+2.76,z+.016,.098,.082,.026);
  for(let k=0;k<8;k++){
   const j=i*8+k,xx=x+(rand(j+40)-.5)*4.88,zz=z+1.0+rand(j+311)*3.65;
   B(k%3?coal:ash,xx,ground+.18+rand(j)*.11,zz,.17+rand(j+30)*.53,.10+rand(j+188)*.23,.12+rand(j+19)*.40,rand(j+86)*4.8);ruins++;
  }
 }
 // Missing roof sections have rough rubble and exposed, bent strips rather than clean black rectangles.
 for(const b of near.filter(e=>rand(e.i+771)>.49)){
  const x=b.x+(rand(b.i+93)-.5)*b.w*.52,z=b.z+b.d*.32,y=b.top+.56;
  for(let i=0;i<7;i++){
   const k=b.i*11+i;B(i%4?coal:ash,x+(rand(k)-.5)*2.1,y+rand(k+22)*.28,z+(rand(k+42)-.5)*.99,.23+rand(k+61)*.68,.12+rand(k+31)*.44,.15+rand(k+91)*.41,rand(k+17)*5.5);ruins++;
  }
  for(const q of [-1,1])B(rust,x+q*.51,y+.26,z+.18,.034,1.26,.04,q*.47);
 }
 a.build(root);for(const q of a.items)q.geometry.dispose();geometries.push(...a.meshes.map(o=>o.geometry));unit.dispose();
 function update(t,on){
  root.visible=on;
  if(!on)return;
  for(const [i,b] of bands.entries()){b.position.x=-5+i*1.6+.95*Math.sin(t*.105+i*1.62);b.position.z=-85-i*.45+.57*Math.sin(t*.084+i*1.25);}
 }
 return {root,update,stats:{mistBands:bands.length,highestMist:heights.at(-1),stencils,stains,barriers,ruins,draws:root.children.length-1+bands.length},dispose(){
  root.removeFromParent();for(const g of new Set(geometries))g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
 }};
}
