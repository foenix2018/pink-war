import {gateMotionEnvelope} from './m16-refuge-shell.js?v=m16-access-2';

export const ENTRY_BOOTH='access-prop-1--1';
export const ENTRY_BUFFERS=['access-prop--1--1','access-prop--1-1','access-prop-1-1'];
export function pinkEntryPlan(g){
 return {clearance:3.71,fasciaZ:g.z+.574,canopyZ:g.z+1.79,wetZ:[g.z+2.10,g.z+20.0],axis:g.x,openWidth:g.width,leaf:gateMotionEnvelope(g)};
}
function texture(T,textures,w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');paint(c,w,h);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);return tex;
}
function hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
export function mountPinkFront(T,g,{box,mesh,beam,light,inst,mats,textures,compact=false}){
 const {x,y,z}=g,p=pinkEntryPlan(g);
 // The spine and fascia stand in front of the lift pocket. None of their
 // thickness enters the leaf's full travel, and the underside is above it.
 mats.entryConcrete=mats.concrete.clone();mats.entryConcrete.color.setHex(0xb9bdc2);
 mats.entryConcrete.emissive.setHex(0x5c636f);mats.entryConcrete.emissiveIntensity=.20;
 for(const side of [-1,1]){
  const u=x+side*(g.width*.5+.24);
  box(u,y+2.85,z+.063,.44,5.67,.77,'entryConcrete');
  box(u,y+3.89,z+.38,.58,.77,.44,'dark');
  const foot=[u,y+3.76,z+.43],end=[u,y+3.93,z+1.93];
  beam(foot,end,.13,'steel');
  box(u,y+2.28,z+.54,.265,.48,.21,'steel');
  box(u,y+2.28,z+.676,.141,.32,.068,'warm');
  light(u,y+2.25,z+.91,side<0?0xffbe86:0xffd0a6,side<0?79:62,10.5);
 }
 box(x,y+4.90,p.fasciaZ,8.67,2.38,.54,'entryConcrete');
 box(x,y+6.41,p.fasciaZ-.015,8.70,.57,.53,'entryConcrete');
 box(x,y+6.74,p.fasciaZ-.016,8.91,.126,.68,'steel');
 box(x,y+3.853,p.canopyZ,7.46,.262,2.14,'dark');
 box(x,y+3.74,p.canopyZ+.71,7.25,.04,.32,'concrete');
 const map=texture(T,textures,1024,280,(c,w,h)=>{
  c.save();
  c.fillStyle='rgba(151,39,73,.77)';c.beginPath();c.moveTo(w*.72,0);c.lineTo(w*.885,0);c.lineTo(w*.98,h);c.lineTo(w*.83,h);c.fill();
  c.fillStyle='rgba(205,200,197,.92)';c.textAlign='center';c.textBaseline='middle';c.font='900 169px sans-serif';c.fillText('PINK',w*.46,h*.47);
  for(let i=0;i<1900;i++){const a=hash(i+1),b=hash(i+9336);c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,'+(.055+hash(i+784)*.46)+')';c.fillRect(a*w,b*h,.6+hash(i+91)*6,.4+hash(i+413)*3);}
  c.restore();
  for(let i=0;i<66;i++){
   const a=hash(i+8)*w, l=h*(.12+hash(i+31)*.84),b=.25+hash(i+678)*3;
   const q=c.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(18,20,20,.36)');q.addColorStop(1,'rgba(30,26,28,0)');c.fillStyle=q;c.fillRect(a,0,b,l);
  }
 });
 const skin=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.92,metalness:0,polygonOffset:true,polygonOffsetFactor:-1});
 const stencil=mesh(new T.PlaneGeometry(8.65,2.34),skin,x,y+4.90,p.fasciaZ+.276);
 stencil.name='PINK / marquage patiné sur béton';
 for(const side of [-1,1]){
  const u=x+side*(g.width*.5+.24);
  for(const a of [-1,1]){
   const k=u+a*.144;
   box(k,y+.12,z+.063,.072,.16,.12,'steel');
  }
  for(const [a,k] of [[.28,'dark'],[.46,'steel'],[.63,'dark']]){
   const q=u+side*a;
   beam([q,y+4.10,z+.861],[q+side*.36,y+6.44,z+.873],.029,k);
  }
 }
 // Trees and pavilion at the edges are part of the existing site. Vines tie
 // into the two fascia returns instead of hanging in the walking corridor.
 for(const [s,n] of [[-1,compact?3:5],[1,compact?2:4]]){
  for(let j=0;j<n;j++){
   const cx=x+s*(3.46+.31*j),len=.72+hash(12+j+s*43)*2.11;let a=[cx,y+6.74,z+.887];
   const count=compact?5:8;
   for(let i=1;i<=count;i++){
    const f=i/count,b=[cx+Math.sin(j*.7+i*.89)*(.12+f*.23),y+6.73-len*f,z+.889+.067*Math.sin(i*1.72)];
    beam(a,b,.017+(1-f)*.023,'rust');
    for(let k=0;k<(compact?2:3);k++){
     const a0=(k-1)*.142, col=(i+j+k)%4?'leaf':'leaf2';
     inst('leaf',col,b[0]+a0,b[1]+(k%2)*.091,b[2]+.051,.105+hash(i*15+j)*.11,.105,.054,.4,i*.77,k*1.7);
    }
    a=b;
   }
  }
 }
 const wet=texture(T,textures,224,512,(c,w,h)=>{
  for(let i=0;i<144;i++){
   const xx=hash(i+116)*w, yy=hash(i+393)*h, sx=2+hash(i+583)*24,sy=1+hash(i+863)*39;
   c.save();c.translate(xx,yy);c.scale(sx,sy);
   const v=c.createRadialGradient(0,0,0,0,0,1);
   const t=i%9===0?'115,68,88':i%7===0?'159,134,115':'25,37,48';
   v.addColorStop(0,'rgba('+t+','+(i%9===0?.37:.25)+')');v.addColorStop(.51,'rgba('+t+',.15)');v.addColorStop(1,'rgba('+t+',0)');
   c.fillStyle=v;c.fillRect(-1,-1,2,2);c.restore();
  }
 });
 const damp=new T.MeshPhysicalMaterial({color:0xb4abb5,map:wet,transparent:true,depthWrite:false,roughness:.30,metalness:.065,clearcoat:compact?0:.32,polygonOffset:true,polygonOffsetFactor:-2});
 const o=mesh(new T.PlaneGeometry(7.7,p.wetZ[1]-p.wetZ[0]),damp,x,y+.062,(p.wetZ[1]+p.wetZ[0])*.5);
 o.rotation.x=-Math.PI*.5;o.name='PINK / ruissellement du parvis';o.receiveShadow=true;
 return {canopyClearance:p.clearance,booth:ENTRY_BOOTH,bufferCount:ENTRY_BUFFERS.length,vines:compact?5:9,wetApproach:true,dispose(){skin.dispose();damp.dispose();}};
}

export function detailPinkEntryProp(T,p,{box,mesh,beam,light,mats,glass,textures,compact=false}){
 const {x,y,z,w,d,h}=p;if(p.id===ENTRY_BOOTH){
  const face=z+d/2-.078,near=x-w/2+.088,back=z-d/2+.071;
  // Only the inside surfaces catch warm bounce; the glass remains neutral.
  mats.entryBoothBounce=new T.MeshStandardMaterial({color:0xb8a285,roughness:.79,emissive:0xa07a54,emissiveIntensity:.39});
  mats.entryBoothWood=new T.MeshStandardMaterial({color:0x947761,roughness:.64,emissive:0xa96d3a,emissiveIntensity:.21});
  const clear=glass.clone();
  clear.color.setHex(0xb9c0bd);clear.opacity=.18;clear.roughness=.18;
  box(x,y+.35,z,w,.70,d,'concrete');
  box(x,y+h-.108,z,w,.216,d,'concrete');
  box(x,y+1.58,back,w-.18,1.90,.17,'concrete');
  box(x,y+1.65,back+.118,w-.30,1.69,.048,'entryBoothBounce');
  box(x+w/2-.09,y+1.62,z,.174,1.92,d-.13,'dark');
  box(x+w/2-.189,y+1.67,z,.037,1.68,d-.35,'entryBoothBounce');
  // Front and route-facing side windows have distinct jambs and roof support.
  for(const s of [-1,1]){
   box(near,y+1.67,z+s*(d/2-.12),.173,1.87,.20,'dark');
   box(x+s*.80,y+1.68,face,.073,1.86,.13,'steel');
  }
  box(near,y+1.67,z,.14,1.83,.083,'steel');
  for(const h0 of [.85,2.52])box(near,y+h0,z,.21,.128,d-.14,'dark');
  const corner=mesh(new T.PlaneGeometry(d-.27,1.63),clear,near+.025,y+1.68,z);corner.rotation.y=Math.PI/2;corner.name='PINK / guérite, vitrage latéral';
  const screen=mesh(new T.PlaneGeometry(w-.35,1.68),clear,x,y+1.67,face-.034);
  screen.name='PINK / vitrage du contrôle';
  box(x,y+.84,face,w-.16,.118,.24,'dark');box(x,y+2.51,face,w-.16,.16,.25,'dark');
  box(x-.46,y+1.05,z+.36,1.84,.13,.86,'entryBoothWood');box(x-.46,y+.89,z+.37,1.77,.25,.71,'steel');
  for(const [i,s] of [-1,1].entries()){
   const u=x-.60+s*.40;
   box(u,y+1.325,z+.18,.66,.42,.13,'dark');
   box(u,y+1.344,z+.263,.55,.31,.043,i?'pink':'blue');
   for(let q=0;q<3;q++)box(u,y+1.293+q*.054,z+.288,.43-q*.08,.017,.007,'dark');
   beam([u,y+1.12,z+.163],[u,y+.83,z-.23],.021,'rubber');
   box(u,y+1.12,z+.54,.31,.038,.16,'paperFixture');
  }
  box(x+.81,y+1.36,z-.56,.61,1.23,.54,'dark');
  for(const h0 of [1.01,1.31,1.59])box(x+.81,y+h0,z-.270,.53,.069,.061,'steel');
  box(x,y+2.573,z,2.82,.122,.251,'dark');
  box(x,y+2.492,z,2.54,.063,.151,'warm');
  const boothLight=light(x,y+2.36,z+.54,0xffcb99,132,11.0);
  boothLight.localPriority=9;
  for(const s of [-1,1])box(x+s*1.24,y+2.62,z,.17,.078,.28,'steel');
  beam([x+1.37,y+2.608,z],[x+1.37,y+2.514,back+.16],.037,'dark');
  box(x+.51,y+1.59,back-.042,.89,2.04,.115,'dark');
  box(x+.82,y+1.36,back-.105,.13,.056,.075,'steel');
  return true;
 }
 if(!ENTRY_BUFFERS.includes(p.id))return false;
 // Render the same closed, collision-bearing volume as the existing props.
 box(x,y+h*.5,z,w,h,d,'concrete');
 box(x,y+h-.09,z,w-.19,.18,d-.11,'dark');
 for(const s of [-1,1])box(x+s*(w*.5-.18),y+.15,z,.30,.30,d,'dark');
 const face=z+d/2+.011;
 const t=texture(T,textures,compact?128:256,compact?128:256,(c,W,H)=>{
  c.fillStyle='rgba(177,38,77,.76)';
  for(const u of [.04,.45]){c.beginPath();c.moveTo(W*u,H);c.lineTo(W*(u+.19),H);c.lineTo(W*(u+.48),0);c.lineTo(W*(u+.29),0);c.fill();}
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<280;i++){c.fillStyle='rgba(0,0,0,'+(.12+hash(i+81)*.7)+')';c.fillRect(hash(i+21)*W,hash(i+411)*H,1+hash(i+46)*7,1+hash(i+59)*3);}
 });
 const paint=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.92});
 mesh(new T.PlaneGeometry(w-.23,h-.23),paint,x,y+h*.48,face).name='PINK / protection zébrée du parvis';
 return true;
}
