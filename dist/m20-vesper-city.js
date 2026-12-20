import {createVesperAftermath} from './m20-vesper-aftermath.js?v=1';
import {createVesperStreetShadows} from './m20-vesper-shadows.js?v=1';
// Vesper cinematic district. It is not a map replacement elsewhere in Pink Wars.
export const VESPER_GROUND=-36.8;
const rnd=i=>{const f=Math.sin(i*12.9898+78.233)*43758.5453;return f-Math.floor(f);};
const pick=(a,i)=>a[Math.abs(i)%a.length];
const sides=[[0,1],[1,0],[0,-1],[-1,0]];
export const VESPER_LANDMARKS=Object.freeze({
 dome:Object.freeze({x:24,z:-68,w:19,d:19,top:-1}),
 station:Object.freeze({x:-24,z:-52,w:13,d:14,top:-4}),
 viaduct:Object.freeze({x:2,z:-108,w:86,d:4,top:-12}),
});
export function vesperLayout(compact=false){
 const list=[];
 const rows=[-18.5,-35.5,-53,-70.5,-89,-109,-132,-157,-187,-219,-253];
 const left=compact?-6:-7,right=compact?6:7,wall=[0x9e8a77,0xb09d83,0x897d7b,0xa18b83,0xb5a490,0x818b88];
 for(let r=0;r<(compact?9:rows.length);r++)for(let c=left;c<=right;c++){
  const i=r*19+c+20,x0=c*17.9;
  if((c===0&&r<7)||(r===2&&(c===-1||c===1))||(r===3&&(c===1||c===2))||(r===5&&Math.abs(c)<3))continue;
  if(r>6&&rnd(i+981)<.13)continue;
  const x=x0+(rnd(i+21)-.5)*2.65,z=rows[r]+(rnd(i+87)-.5)*2.8,w=9.6+rnd(i+3)*5.0,d=9.8+rnd(i+201)*4.4;
  const reserve=[...Object.values(VESPER_LANDMARKS),{x:-10.8,z:-13.85,w:8.35,d:10.1},{x:6.85,z:-16.55,w:9.5,d:6.0}];
  if(reserve.some(b=>Math.abs(x-b.x)<(w+b.w)/2+.55&&Math.abs(z-b.z)<(d+b.d)/2+.55))continue;
  const recede=r<4?0:Math.min(r-3,4)*2;
  const h=21+rnd(i+431)*15+recede+(r>5&&i%13===0?8:0);
  const type=r<5?pick(['mansard','hips','stepped','mansard','mansard','terrace','hips'],i):pick(['hips','terrace','mansard','stepped'],i);
  list.push({i,x,z,w,d,h,top:VESPER_GROUND+h,type,tone:pick(wall,i),detail:r<3&&Math.abs(c)<=3?2:r<6&&Math.abs(c)<=5?1:0});
 }
 // Border the central roof with asymmetric blocks; no footprint overlaps its service terrace.
 list.push({i:360,x:-10.8,z:-13.85,w:8.35,d:10.1,h:31.6,top:-5.2,type:'mansard',tone:0xb5a18e,detail:2});
 return list;
}
function makeNoise(T,kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 const c=canvas.getContext('2d'),img=c.createImageData(192,192);
 for(let y=0;y<192;y++)for(let x=0;x<192;x++){
  const i=y*192+x,k=i*4,a=rnd(i+771),b=rnd(x*11+Math.floor(y/5)*103);
  const v=kind==='stone'?211+28*a+13*b:183+36*a+20*b;
  img.data[k]=v;img.data[k+1]=v;img.data[k+2]=v;img.data[k+3]=255;
 }
 c.putImageData(img,0,0);
 if(kind==='stone'){
  // Slightly engraved ashlar joints, repair patches and vertical water streaks.
  for(let r=0;r<6;r++){
   const y=r*32;
   c.fillStyle='#50463d42';c.fillRect(0,y,192,1);c.fillStyle='#fff9eb62';c.fillRect(0,y+1,192,1);
   for(let j=0;j<5;j++){const x=((r%2?17:0)+j*48)%192;c.fillStyle='#423b3636';c.fillRect(x,y+1,1,29);}
  }
  for(let i=0;i<42;i++){
   c.fillStyle=i%3?'#594a4622':'#efe7dc25';c.fillRect(rnd(i+61)*192,rnd(i+640)*192,.5+rnd(i)*2.1,4+rnd(i+91)*27);
  }
 }else{
  c.strokeStyle='#4d4a523b';c.lineWidth=1;
  for(let y=0;y<192;y+=13){c.beginPath();c.moveTo(0,y);c.lineTo(192,y);c.stroke();}
  for(let y=0;y<192;y+=13)for(let x=-8;x<192;x+=15){const z=x+(y%2?7:0);c.beginPath();c.moveTo(z,y);c.lineTo(z,y+12);c.stroke();}
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function makeFacadeAtlas(T){
 const cvs=document.createElement('canvas');cvs.width=512;cvs.height=512;
 const c=cvs.getContext('2d');
 for(let r=0;r<4;r++)for(let q=0;q<4;q++){
  const i=r*4+q,x=q*128,y=r*128;
  c.fillStyle='#ded0bd';c.fillRect(x,y,128,128);
  for(let j=0;j<320;j++){
   c.fillStyle=j%3?'#5e4d4a19':'#fff5dc4c';c.fillRect(x+rnd(j+i*50)*126,y+rnd(j*9+i*23)*126,1+j%4,1+j%3);
  }
  for(const yy of [16,49,82,117]){
   c.fillStyle='#86706a4e';c.fillRect(x,y+yy,128,1);c.fillStyle='#ffeed7';c.fillRect(x,y+yy+1,128,2);
  }
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   const k=i*41+row*7+col,xx=x+17+col*63,yy=y+15+row*62,lit=rnd(k+24)>.47;
   c.fillStyle='#f0dbc2';c.fillRect(xx-4,yy-3,33,45);c.fillStyle='#7c6665';c.fillRect(xx-1,yy-1,27,42);
   c.fillStyle=lit?pick(['#b78052','#d7ad72','#dcb182','#99704d'],k):pick(['#525664','#71747c','#5e626a','#655f6a'],k);c.fillRect(xx,yy,24,38);
   c.fillStyle='#3e354042';c.fillRect(xx,yy,24,6);c.fillStyle='#eee0cd54';c.fillRect(xx+11,yy+1,2,37);c.fillRect(xx,yy+13,24,2);
   c.fillStyle='#c9b392';c.fillRect(xx-4,yy+39,33,3);
  }
 }
 const texture=new T.CanvasTexture(cvs);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
}
export function createVesperCity(T,{compact=false}={}){
 const root=new T.Group();root.name='Vesper / tissu urbain reconstruit';
 const stoneMap=makeNoise(T,'stone'),slateMap=makeNoise(T,'slate'),atlas=makeFacadeAtlas(T);
 const std=(p={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.03,...p});
 const materials={
  stone:std({map:stoneMap,bumpMap:stoneMap,bumpScale:.11}),
  roof:std({map:slateMap,bumpMap:slateMap,bumpScale:.07,metalness:.22,roughness:.62}),
  trim:std(), street:std({roughness:.95}),
  glass:std({roughness:.43,metalness:.24}),facade:std({map:atlas,roughness:.90}),
  glow:new T.MeshBasicMaterial({vertexColors:true,fog:true}),
 };
 const sourceBox=new T.BoxGeometry(1,1,1).toNonIndexed(),flat=sourceBox.attributes.position,normal=sourceBox.attributes.normal;
 const buckets=Object.fromEntries(Object.keys(materials).map(k=>[k,{p:[],n:[],u:[],c:[]}]));
 const color=new T.Color(),geometries=[];
 const scale={stone:.40,roof:.56,trim:.22,street:.11,glass:.1,glow:.1,facade:.1};
 function point(b,x,y,z,nx,ny,nz,col,f,s){
  b.p.push(x,y,z);b.n.push(nx,ny,nz);
  if(Math.abs(ny)>.45)b.u.push(x*s,z*s);else if(Math.abs(nx)>.50)b.u.push(z*s,y*s);else b.u.push(x*s,y*s);
  b.c.push(col.r*f,col.g*f,col.b*f);
 }
 function box(k,hex,x,y,z,w,h,d,shade=1){
  const b=buckets[k],s=scale[k];color.setHex(hex);
  for(let i=0;i<flat.count;i++){
   const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
   const v=shade*(ny<-.2?.62:nx>.2?.91:nz<-.2?.91:1);
   point(b,x+flat.getX(i)*w,y+flat.getY(i)*h,z+flat.getZ(i)*d,nx,ny,nz,color,v,s);
  }
 }
 function tri(k,hex,a,b,c,shade=1){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),C=new T.Vector3(...c);
  const n=B.sub(A).cross(C.sub(A)).normalize();const store=buckets[k];color.setHex(hex);
  for(const p of [a,b,c])point(store,...p,n.x,n.y,n.z,color,shade,scale[k]);
 }
 function quad(k,c,a,b,d,e,shade=1){tri(k,c,a,b,d,shade);tri(k,c,a,d,e,shade);}
 const roofRing=(x,y,z,w,d)=>[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]];
 function loft(k,c,rings){
  for(let j=1;j<rings.length;j++){
   const a=rings[j-1],b=rings[j];
   for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(k,c,a[i],a[j],b[j],b[i],.94+(i%3)*.035);}
  }
  const cap=rings.at(-1),center=cap.reduce((r,p)=>r.map((v,k)=>v+p[k]/cap.length),[0,0,0]);
  for(let i=0;i<cap.length;i++)tri(k,c,center,cap[i],cap[(i+1)%cap.length]);
 }
 function ring(k,c,x,z,levels,n=12){
  loft(k,c,levels.map(([y,r])=>Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return[x+Math.cos(a)*r,y,z-Math.sin(a)*r];})));
 }
 const stone=[0xbbad97,0xac9683,0x938883,0xb0a495,0xa68b7c];
 const slate=[0x4c5565,0x45515e,0x5c4c58,0x506167];
 const iron=0x343542,cream=0xc4b39b,copper=0x65867e,road=0x5b5960;
 function atlasFace(b,face,floors){
  const [nx,nz]=sides[face],f=nz!==0,ux=f?nz:0,uz=f?0:-nx,w=f?b.w:b.d,d=(f?b.d:b.w)*.5+.035,base=b.top-floors*2.85;
  const x=b.x+nx*d,z=b.z+nz*d,count=Math.max(1,Math.round(w/4.5));
  const bt=buckets.facade,C=new T.Color(b.tone).lerp(new T.Color(0xe4d6c6),.54);
  for(let r=0;r<Math.ceil(floors/2);r++)for(let j=0;j<count;j++){
   const y0=base+r*5.7,y1=Math.min(b.top,y0+5.7),v=(y1-y0)/5.7;
   const a0=(j/count-.5)*w,a1=((j+1)/count-.5)*w;
   const pos=[[x+ux*a0,y0,z+uz*a0],[x+ux*a1,y0,z+uz*a1],[x+ux*a1,y1,z+uz*a1],[x+ux*a0,y1,z+uz*a0]];
   const bin=(b.i*3+face*13+r*7+j)%16,U=(bin%4)*.25,V=(3-(bin>>2))*.25;
   const uv=[[U+.003,V+.003],[U+.247,V+.003],[U+.247,V+.003+v*.244],[U+.003,V+.003+v*.244]];
   for(const i of [0,1,2,0,2,3]){bt.p.push(...pos[i]);bt.n.push(nx,0,nz);bt.u.push(...uv[i]);bt.c.push(C.r,C.g,C.b);}
  }
 }
 const model=vesperLayout(compact);let panes=0,balconies=0,chimneys=0,scars=0;
 const masonry=(c,x,y,z,w,h,d)=>box('stone',c,x,y,z,w,h,d);
 const trim=(c,x,y,z,w,h,d)=>box('trim',c,x,y,z,w,h,d);
 const roofing=(c,x,y,z,w,h,d)=>box('roof',c,x,y,z,w,h,d);
 function facade(b,s,base,floors,arcade=false){
  const [nx,nz]=sides[s],K=b.detail,front=nz!==0,wide=front?b.w:b.d;
  const count=K?Math.max(3,Math.floor(wide/2.09)):Math.max(2,Math.floor(wide/2.72));
  const delta=wide/(count+.33), edge=(front?b.d:b.w)*.5;
  const build=(key,c,u,v,dep,w,h,d)=>{
   const x=b.x+(front?u:0)+nx*(edge+dep),z=b.z+(front?0:u)+nz*(edge+dep);
   // Glass only needs the outward face. It replaces 12 box triangles with
   // two coplanar triangles while the physical stone surrounds stay 3D.
   if(key==='glass'||key==='glow'||key==='thin'){
    const dir=front?nz:-nx,ux=front?dir*w*.5:0,uz=front?0:dir*w*.5;
    const px=x+nx*d*.5,pz=z+nz*d*.5;
    return quad(key==='thin'?'trim':key,c,[px-ux,v-h*.5,pz-uz],[px+ux,v-h*.5,pz+uz],[px+ux,v+h*.5,pz+uz],[px-ux,v+h*.5,pz-uz]);
   }
   return box(key,c,x,v,z,front?w:d,h,front?d:w);
  };
  // Distant housing uses low-cost window planes only on the visible front and return.
  if(K===0&&s===2)return;
  if(K<2){atlasFace(b,s,floors);panes+=count*floors;return;}
  for(let j=0;j<floors;j++){
   const y=b.top-1.42-j*2.85;if(y<base+.7)continue;
   if(K===0&&floors>8&&j>5&&j%2)continue;
   const band=K===2&&(j%3===0||j===floors-1),h=band?1.38:1.10;
   if(band)build('trim',cream,0,y+.87,.075,wide+.16,.11,.14);
   for(let i=0;i<count;i++){
    const seed=b.i*137+j*11+i+s*63,u=(i-(count-1)*.5)*delta,w=(K===2?.90:.76)+(rnd(seed)-.5)*.13;
    if(K===2){
     build('thin',0x47424b,u+.035,y-h*.09,.065,w+.31,h+.31,.029);
     build('thin',pick(stone,seed),u,y,.085,w+.21,h+.22,.034);
    }
    const broken=rnd(seed+987)>(s===0||s===1?.79:.88),boarded=broken&&rnd(seed+812)>.37;
    const lit=!broken&&rnd(seed+872)>(j<2?.42:.64);
    const c=lit?pick([0x97633e,0xb77b4b,0xe6a45e,0xf5c38b,0x915c47],seed):pick([0x393a4b,0x4b4d57,0x5d5c63,0x4b6269],seed);
    build(lit?'glow':'glass',broken?(boarded?0x685147:0x2d272d):c,u,y,K===2?.115:.042,w,h,.025);panes++;
    if(broken){
     scars++;
     if(boarded)for(const e of [-.25,.04,.32])build('thin',e<.1?0x957965:0x5b483e,u,y+e*h,.149,w+.034,.097,.022);
     else{
      build('thin',0x6e6c6d,u-w*.28,y+h*.27,.143,w*.22,h*.31,.018);
      build('thin',0x544d4f,u+w*.29,y-h*.28,.141,w*.25,h*.25,.018);
     }
    }
    if(K===2){
     build('thin',iron,u,y,.138,.049,h,.030);
     build('thin',iron,u,y+.21,.140,w,.042,.030);
     if(j<4&&!broken)build('trim',cream,u,y-h*.51,.20,w+.19,.078,.26);
     if((j===0||j===3)&&(i%3!==2)&&!(broken&&rnd(seed+72)>.52)){
      build('thin',0x514b54,u+.03,y-h*.625-.12,.048,delta*.96,.27,.030);
      build('trim',cream,u,y-h*.58,.40,delta*.94,.12,.68);
      build('trim',iron,u,y-h*.27,.73,delta*.92,.038,.045);
      for(const f of [-.40,-.20,0,.20,.40])build('thin',iron,u+f*delta,y-h*.43,.73,.027,.41,.026);
      balconies++;
     }
    }
   }
  }
  if(K===2){
   for(const u of [-wide*.5+.19,wide*.5-.19])build('trim',cream,u,(base+b.top)/2,.035,.28,b.top-base,.15);
   if(arcade)for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*delta;
    build('trim',cream,u,base+1.24,.12,1.30,2.38,.22);
    build('glass',0x58464b,u,base+1.23,.255,1.07,2.10,.052);
   }
  }
 }
 const strippedRoofs=new Set([18,38,41,57]);
 let breaches=0;
 function damagedPitch(b,c,rings){
  breaches++;
  const pickAt=(A,B,u)=>A.map((v,i)=>v+(B[i]-v)*u);
  const missing=b.i%2?1:0,ends=[[.33,.79],[.42,.65],[.28,.72]];
  for(let n=0;n<2;n++){
   const a=rings[n],h=rings[n+1];
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    if(i!==missing){quad('roof',c,a[i],a[j],h[j],h[i]);continue;}
    const al=pickAt(a[i],a[j],ends[n][0]),ar=pickAt(a[i],a[j],ends[n][1]);
    const bl=pickAt(h[i],h[j],ends[n+1][0]),br=pickAt(h[i],h[j],ends[n+1][1]);
    quad('roof',c,a[i],al,bl,h[i]);quad('roof',c,ar,a[j],h[j],br);
    const k=pickAt(al,ar,.33),q=pickAt(bl,br,.69);
    tri('roof',c,al,k,bl);
    tri('roof',c,ar,br,q);
    for(const [a,b] of [[al,bl],[ar,br]]){
     const n0=[a[0],a[1]-.12,a[2]],n1=[b[0],b[1]-.17,b[2]];
     quad('trim',0x776259,a,n0,n1,b);
    }
   }
  }
  const cap=rings[2];quad('roof',c,cap[0],cap[1],cap[2],cap[3]);
  const [a,z]=[b.x+b.w*(missing?.27:0),b.z+b.d*(missing?0:.32)];
  trim(0x463c40,a,b.top+.084,z,missing?2.45:4.7,.14,missing?4.7:2.5);
  for(let i=0;i<4;i++){
   const q=(i-1.5)*.81,xx=a+(missing?0:q),zz=z+(missing?q:0);
   trim(i===2?0x80584a:0x443437,xx,b.top+.31+i*.064,zz,missing?1.77:.15,.183,missing?.15:1.75);
  }
  for(let i=0;i<9;i++){
   const k=b.i*31+i;roofing(i%3===0?0x6a5654:0x43383c,a+(rnd(k)-.5)*2.8,b.top+.13+rnd(k+18)*.22,z+(rnd(k+167)-.5)*2.2,.19+rnd(k+653)*.47,.07+rnd(k+11)*.19,.25+rnd(k+43)*.45);
  }
 }
 function building(b){
  const {x,z,w,d,h,top,i,detail}=b,base=VESPER_GROUND;
  masonry(strippedRoofs.has(i)?pick([0x786967,0x89746e,0x8b7b76],i):b.tone,x,base+h*.5,z,w,h,d);
  if(detail){
   trim(cream,x,top+.035,z,w+.34,.15,d+.34);
   trim(pick(stone,i),x,top-.24,z,w+.46,.17,d+.46);
   if(detail===2)trim(cream,x,base+.29,z,w+.43,.56,d+.43);
  }
  if(b.type==='terrace'){
   roofing(pick(slate,i),x,top+.23,z,w+.09,.38,d+.10);
   roofing(pick(slate,i+1),x+w*.15,top+1.16,z-d*.06,w*.37,1.65,d*.31);
   if(detail)for(const dz of [-d/2,d/2])trim(cream,x,top+.64,z+dz,w,.38,.14);
  }else if(b.type==='stepped'){
   masonry(pick(stone,i),x+w*.05,top+1.0,z,w*.74,1.85,d*.75);
   roofing(pick(slate,i),x+w*.05,top+2.10,z,w*.79,.35,d*.80);
   roofing(pick(slate,i+1),x+w*.19,top+2.75,z-d*.11,w*.32,1.13,d*.43);
  }else{
   const mans=b.type==='mansard',hh=mans?2.45:2.86,c=pick(slate,i);
   const r0=roofRing(x,top+.11,z,w+.30,d+.30),r1=roofRing(x,top+hh*.72,z,w*(mans?.68:.49),d*(mans?.70:.47)),r2=roofRing(x,top+hh,z,w*.48,d*.36);
   if(strippedRoofs.has(i))damagedPitch(b,c,[r0,r1,r2]);
   else loft('roof',c,[r0,r1,r2]);
   if(detail){
    const n=detail===2?3:2;
    for(let k=0;k<n;k++){
     if(strippedRoofs.has(i)&&k===1&&i%2===0)continue;
     const xx=x+w*.61*((k+.5)/n-.5),f=z+d*.37;
     masonry(b.tone,xx,top+1.08,f,1.24,1.47,.84);
     loft('roof',c,[roofRing(xx,top+1.80,f,1.46,1.0),roofRing(xx,top+2.33,f,.22,.71)]);
     box('glass',0x636772,xx,top+1.11,f+.45,.62,.85,.042);
     trim(cream,xx,top+.66,f+.47,.85,.065,.18);
    }
   }
  }
  if(detail||i%4===0){
   for(let j=0;j<(detail===2?2:1);j++){
    const xx=x+(j-.3)*w*.36,zz=z-d*.20,yy=top+(b.type==='terrace'?1.04:2.86);
    masonry(0x93746c,xx,yy,zz,.52,1.78,.57);trim(cream,xx,yy+.88,zz,.67,.13,.69);chimneys++;
   }
  }
  const floors=Math.floor(h/2.85);
  for(let s=0;s<4;s++)facade(b,s,base,floors,true);
 }
 // Continuous paved surface, with a principal axis and complete cross streets.
 box('street',0x71646b,0,VESPER_GROUND-.24,-146,400,.42,306);
 for(let i=-6;i<=6;i++){
  const x=i*17.9+8.9;box('street',road,x,VESPER_GROUND+.035,-147,i===-1||i===0?4.8:3.3,.09,306);
  if(i>=-4&&i<=3)for(const q of [-1,1])box('trim',0x9c8b83,x+q*2.18,VESPER_GROUND+.105,-96,.27,.11,149);
 }
 box('street',0x62545c,0,VESPER_GROUND+.09,-119,8.5,.09,238);
 for(let y=0;y<30;y++)box('trim',0xae966f,0,VESPER_GROUND+.143,-y*5-17,.13,.027,2.15);
 for(const z of [-26,-43,-62,-81,-100,-121,-146,-171,-201,-237]){
  box('street',road,0,VESPER_GROUND+.065,z,340,.10,4.15);
  for(const q of [-1,1])box('trim',0xa18e85,0,VESPER_GROUND+.130,z+q*2.27,193,.115,.40);
  if(z>-104)for(let i=0;i<6;i++)box('trim',0xbcaa95,0,VESPER_GROUND+.155,z+(i-2.5)*.486,5.25,.018,.17);
 }
 // Tended trees, low planters and parked service vans bring scale to the boulevard.
 const shrubs=[0x697261,0x687966,0x807b60,0x777555];
 for(let i=0;i<20;i++){
  const side=i%2?1:-1,z=-26-Math.floor(i/2)*7.4-(i%2?.9:0),x=side*(4.4+rnd(i+711)*.38);
  if([-26,-43,-62,-81,-100].some(st=>Math.abs(st-z)<2.5))continue;
  trim(0x9b8272,x,VESPER_GROUND+.20,z,1.22,.33,1.25);
  trim(0x786052,x,VESPER_GROUND+1.48,z,.12,2.77,.12);
  for(let k=0;k<3;k++){
   const kx=x+(rnd(i*7+k)-.5)*.84,kz=z+(rnd(i*17+k)-.5)*.81,y=VESPER_GROUND+2.18+k*.32;
   ring('trim',pick(shrubs,i+k),kx,kz,[[y-.38,.32],[y-.13,.61],[y+.21,.57],[y+.55,.22]],7);
  }
  if(i%4===0){
   const xx=side*2.85,zz=z+1.37;
   trim(0x46454e,xx,VESPER_GROUND+.51,zz,1.34,.83,2.57);
   trim(0xb18872,xx,VESPER_GROUND+1.04,zz-.31,1.27,.64,1.52);
   box('glass',0x757887,xx,VESPER_GROUND+1.10,zz+.46,1.05,.34,.049);
   for(const q of [-1,1])box('glow',0xd39b69,xx+q*.48,VESPER_GROUND+.62,zz+1.30,.16,.11,.027);
  }
 }
 model.forEach(building);
 // The service terrace was previously a single blank storage wall.
 const service={i:1002,x:6.85,z:-16.55,w:9.19,d:5.82,top:-5.22,detail:1,tone:0xab9d91};
 for(let side=0;side<4;side++)atlasFace(service,side,10);
 for(let j=1;j<=7;j++)trim(0x9e8d80,6.85,-5.20-j*4.05,-16.55,9.40,.12,6.04);
 // Anchor the roof slab to a weathered inhabited block, visible below it in the aerial shot.
 facade({i:989,x:0,z:1.3,w:11.27,d:10.3,top:-.82,detail:2},1,VESPER_GROUND,11,true);
 facade({i:989,x:0,z:1.3,w:11.27,d:10.3,top:-.82,detail:2},0,VESPER_GROUND,11,true);
 for(let j=1;j<10;j++)trim(0x9e9285,0,-.8-j*3.1,1.3,11.44,.14,10.48);
 // Old conservatory: a ribbed copper dome, lantern and masonry base.
 {
  const {x,z,w,d,top}=VESPER_LANDMARKS.dome;
  masonry(0xae9e87,x,(VESPER_GROUND+top)/2,z,w,top-VESPER_GROUND,d);
  for(let s=0;s<4;s++)facade({i:461,x,z,w,d,top,detail:2},s,VESPER_GROUND,10,true);
  trim(cream,x,top+.19,z,w+.47,.30,d+.47);
  ring('stone',0xb7aa95,x,z,[[top,6.45],[top+2.4,6.45]],20);
  ring('trim',0xc5b99d,x,z,[[top+2.25,6.68],[top+2.58,6.68]],20);
  const slices=[[top+2.51,6.33],[top+3.78,6.26],[top+5.25,5.71],[top+6.65,4.59],[top+7.86,3.04],[top+8.60,1.31],[top+8.78,.68]];
  ring('roof',copper,x,z,slices,32);
  for(let q=0;q<16;q++){
   const a=q*Math.PI/8,xx=Math.cos(a),zz=-Math.sin(a),vv=[[top+2.58,6.40],...slices.slice(1)];
   for(let j=1;j<vv.length;j++){
    const [y0,r0]=vv[j-1],[y1,r1]=vv[j],off=.065;
    quad('trim',0x9da292,[x+xx*(r0+off)+zz*.028,y0,z+zz*(r0+off)-xx*.028],[x+xx*(r0+off)-zz*.028,y0,z+zz*(r0+off)+xx*.028],[x+xx*(r1+off)-zz*.028,y1,z+zz*(r1+off)+xx*.028],[x+xx*(r1+off)+zz*.028,y1,z+zz*(r1+off)-xx*.028]);
   }
  }
  ring('stone',0xc5b99d,x,z,[[top+8.73,.65],[top+9.85,.65]],12);
  ring('roof',0x5c7776,x,z,[[top+9.84,.77],[top+10.53,.20],[top+11.01,.028]],12);
  trim(0xc5a171,x,top+11.08,z,.07,.29,.07);
 }
 // The old station keeps its stone building; the two pointed towers are gone.
 {
  const {x,z,w,d,top}=VESPER_LANDMARKS.station;
  masonry(0xb3a38f,x,(top+VESPER_GROUND)/2,z,w,top-VESPER_GROUND,d);
  for(let s=0;s<4;s++)facade({i:514,x,z,w,d,top,detail:2},s,VESPER_GROUND,10,true);
  trim(cream,x,top-.16,z,w+.6,.53,d+.55);
  roofing(0x54636e,x,top+.14,z,w+.03,.20,d+.03);
  for(const dz of [-1,1])trim(0xaca295,x,top+.30,z+dz*d*.49,w+.1,.30,.15);
  for(const dx of [-1,1])trim(0xaca295,x+dx*w*.49,top+.30,z,.15,.30,d);
 }
 // The elevated railway has actual arch voids. Everything carries back to ground.
 {
  const {x,z,w,d,top}=VESPER_LANDMARKS.viaduct;
  trim(0x8c7c78,x,top,z,w,.73,d);trim(0xb0a094,x,top+.58,z,w,.20,d+.15);
  for(let i=0;i<9;i++){
   const xx=x-w/2+i*w/8; masonry(0x9a8b83,xx,(VESPER_GROUND+top-6)/2,z,1.48,top-6-VESPER_GROUND,d);
   trim(0x9c8b83,xx,-35.8,z,2.26,1.8,d+.30);
  }
  for(let i=0;i<8;i++){
   const x0=x-w/2+i*w/8,pitch=w/8,center=x0+pitch/2;
   for(let k=0;k<8;k++){
    const xx=center+(k-3.5)*pitch/8,from=top-6+3.15*Math.sqrt(Math.max(0,1-((xx-center)/(pitch/2))**2));
    masonry(0xa39689,xx,(from+top)/2,z,pitch/8+.018,top-from,d-.18);
   }
  }
  for(const dz of [-d*.5,d*.5])trim(0x796b70,x,top+.49,z+dz,w,.09,.068);
 }
 // Two skyline cranes with base supports placed in work courtyards.
 for(const [x,z,height,boom] of [[-43,-82,35,23],[50,-117,43,29]]){
  const y=VESPER_GROUND+height,steel=0x806344;
  for(const dx of [-.53,.53])for(const dz of [-.41,.41])trim(steel,x+dx,(VESPER_GROUND+y)/2,z+dz,.12,height,.13);
  trim(steel,x+boom*.30,y+.17,z,boom,.18,.40);trim(steel,x+boom*.30,y+.78,z,boom,.10,.17);
  for(let k=0;k<10;k++)trim(steel,x+boom*(k/10-.2),y+.45,z,.087,.57,.11);
  trim(0x5d5351,x-3.65,y+.32,z,1.73,.67,1.04);trim(0x614f50,x+boom*.52,y-2.5,z,.025,5.4,.025);
  trim(0x7d6250,x,VESPER_GROUND+.64,z,4.1,1.2,3.1);
 }
 sourceBox.dispose();
 let triangles=0;
 for(const [k,o] of Object.entries(buckets)){
  if(!o.p.length)continue;
  const g=new T.BufferGeometry();
  for(const [name,v,n] of [['position',o.p,3],['normal',o.n,3],['uv',o.u,2],['color',o.c,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,n));
  g.computeBoundingSphere();triangles+=g.attributes.position.count/3;geometries.push(g);
  const m=new T.Mesh(g,materials[k]);m.name='Vesper / '+k;root.add(m);
 }
 const aftermath=createVesperAftermath(T,{blocks:model,ground:VESPER_GROUND,compact});root.add(aftermath.root);
 const urbanShadows=createVesperStreetShadows(T,root,[...model,...Object.values(VESPER_LANDMARKS).filter(m=>m.d>5)],VESPER_GROUND,compact);
 return {root,update:aftermath.update,stats:{buildings:model.length,panes,balconies,chimneys,scars,breaches,aftermath:aftermath.stats,triangles,batches:Object.keys(materials).length,landmarks:3,streetShadows:urbanShadows?.stats||null},dispose(){
  aftermath.dispose();urbanShadows?.dispose();root.removeFromParent();for(const g of geometries)g.dispose();for(const m of Object.values(materials))m.dispose();stoneMap.dispose();slateMap.dispose();atlas.dispose();
 }};
}
