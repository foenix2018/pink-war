import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {SHAFT,LIFT_DECKS,LIFT_CAR,LIFT_CONTROL,LIFT_END,LIFT_LOW,LIFT_HIGH,liftCollisionParts} from './m19bis-lift-plan.js';

const tau=Math.PI*2;
const rand=i=>{const n=Math.sin(198.63+i*73.481)*43155.773;return n-Math.floor(n);};
function label(T,title,sub){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const c=cv.getContext('2d');c.fillStyle='#192136';c.fillRect(0,0,256,128);c.strokeStyle='#7faed7';c.strokeRect(4,4,248,120);
 c.fillStyle='#e7d8f6';c.font='bold 22px monospace';c.fillText(title,13,35);
 c.fillStyle='#f39ccc';c.font='16px monospace';c.fillText(sub,13,66);c.fillText('F  /  ACTION',13,95);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,toneMapped:false});
}
function hazeTexture(T){
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.globalCompositeOperation='lighter';
 for(let i=0;i<30;i++){
  const x=26+rand(i*3)*75,y=31+rand(i*3+1)*68,r=11+rand(i*3+2)*26,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.086)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 return new T.CanvasTexture(cv);
}
export function buildAscent(T,scene,M,surfaces,{low=false}={}){
 const root=new T.Group();root.name='19 bis / 07 Ascension';root.visible=false;scene.add(root);
 const rose=new T.MeshBasicMaterial({color:0xf564bb,toneMapped:false});
 const energy=new T.MeshBasicMaterial({color:0xff9edb,toneMapped:false});
 const internal=new T.MeshBasicMaterial({color:0xffccfa,toneMapped:false,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const cloth=new T.MeshStandardMaterial({color:0x672e56,roughness:.89,side:T.DoubleSide});
 const mats={...M,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,rose,energy,internal,cloth};
 const scales={steel:4.15,coal:3.34,concrete:6.25};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(scales[key]){const u=metricUvs(g,t,scales[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,d,r=0,c=.08)=>add(Math.min(...d)<.12?new T.BoxGeometry(...d):bevelBox(...d,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[-Math.PI/2,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?27:40),key,matrix([x,y,z],rot));
 const {x:cx,z:cz,r:radius,floor,top}=SHAFT,c=LIFT_CAR;
 const at=(a,r,y)=>[cx+r*Math.cos(a),y,cz+r*Math.sin(a)];
 function sector(key,a,b,r0,r1,y,t){
  const n=1,pts=[],idx=[];for(let i=0;i<=n;i++){
   const k=a+(b-a)*i/n;
   pts.push(...at(k,r0,y),...at(k,r1,y),...at(k,r0,y+t),...at(k,r1,y+t));
   if(i){const q=(i-1)*4;idx.push(q+2,q+6,q+3,q+3,q+6,q+7,q,q+4,q+6,q,q+6,q+2,q+1,q+3,q+7,q+1,q+7,q+5,q,q+1,q+5,q,q+5,q+4);}
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(Array(pts.length/3*2).fill(0),2));geo.computeVertexNormals();add(geo,key);
 }
 // Tall segmented concrete shaft, with staggered bracing and five ring galleries.
 const n=low?20:28;
 for(let j=0;j<n;j++){
  const a=j*tau/n,b=(j+1)*tau/n,k=(a+b)*.5,portal=Math.abs(Math.atan2(Math.sin(k+.13),Math.cos(k+.13)))<.31;
  for(let i=0;i<6;i++){
   const lowY=floor+i*12.01;
   if(i===0&&Math.abs(k-Math.PI-.14)<.31)continue;
   if(portal&&i===4)sector('concrete',a+.007,b-.007,radius-.16,radius+1.23,lowY,LIFT_HIGH-.47-lowY);
   else if(portal&&i===5)sector('coal',a+.007,b-.007,radius-.16,radius+1.23,LIFT_HIGH+5.33,Math.max(1,lowY+11.93-LIFT_HIGH-5.33));
   else sector(i%2?'coal':'concrete',a+.007,b-.007,radius-.16,radius+1.23,lowY,11.93);
   if(!(portal&&i===4))sector('steel',a+.016,b-.016,radius-.44,radius+.18,lowY+10.20,1.21);
  }
  if(!portal&&Math.abs(k-Math.PI-.14)>.27)rod('steel',at(b,radius-.61,floor+.12),at(b,radius-.61,top-.10),.178,.122);
  for(const [i,y] of [1.50,13.50,26.50,39.50,53.35].entries()){
   const omit=(Math.abs(k-Math.PI-.14)<.28&&i===0)||(portal&&i===4);
   if(omit)continue;
   sector('steel',a,b,radius-3.1,radius-.05,y-.22,.39);
   rod('iron',at(a,radius-3.08,y+.95),at(b,radius-3.08,y+.95),.051);
   rod('iron',at(a,radius-3.04,y+.15),at(a,radius-3.04,y+.95),.047);
   rod('steel',at(a+.017,radius-.18,y-2.85),at(k,radius-2.86,y-.36),.184,.121);
   if(j%2===1)rod(i%3?'rose':'blue',at(a+.09,radius-3.16,y-.09),at(Math.min(b-.022,a+.18),radius-3.16,y-.09),.047);
  }
  if(j%4===0){
   const b0=at(k,radius-.71,52.4),ps=[],ix=[];
   for(let u=0;u<8;u++)for(let v=0;v<8;v++){
    const s=(v/7-.5)*2,w=u/7,alpha=k+s*.071*(1-.18*w);
    ps.push(...at(alpha,radius-.83-.13*Math.sin(s*9+.27*w),52.3-7.7*w+.44*(1-Math.abs(s))*w));
    if(u<7&&v<7){const q=u*8+v;ix.push(q,q+1,q+8,q+1,q+9,q+8);}
   }
   const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(Array(128).fill(0),2));g.computeVertexNormals();add(g,'cloth');
   rod('iron',[b0[0]-.21,52.42,b0[2]-.26],[b0[0]+.21,52.33,b0[2]+.26],.091);
  }
 }
 for(const y of [floor+.71,8.35,20.7,33.6,46.6,59.75]){
  if(y===46.6){
   for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n,k=(a+b)*.5;
    if(Math.abs(Math.atan2(Math.sin(k+.13),Math.cos(k+.13)))<.31)continue;
    rod('steel',at(a,radius-.62,y),at(b,radius-.62,y),.230);
    rod('dark',at(a,radius-.25,y+.72),at(b,radius-.25,y+.72),.148);
   }
  }else{ring('steel',radius-.62,.243,cx,y,cz);ring('dark',radius-.25,.150,cx,y+.72,cz);}
 }
 for(const y of [floor+1.88,59.8])ring('coal',radius-1.42,.421,cx,y,cz);
 // Central energy column: nested rings, segmented longitudinal supports,
 // layered energy ribbons and mechanical core independent of the platform.
 const px=cx+1.80,pz=cz+2.75;
 rod('coal',[px,floor,pz],[px,top,pz],1.61,1.23);
 rod('energy',[px-.24,floor+.31,pz+.31],[px-.24,top-.9,pz+.31],.34,.30);
 rod('rose',[px+.32,floor+.33,pz-.26],[px+.32,top-.78,pz-.26],.44,.37);
 for(let i=0;i<10;i++){
  const a=i/10*tau,cx0=Math.cos(a),sz=Math.sin(a);
  rod(i%2?'steel':'dark',[px+cx0*2.85,floor,pz+sz*2.85],[px+cx0*2.75,top,pz+sz*2.75],.219,.138);
  if(i%3===0)rod('rose',[px+cx0*2.25,floor+.60,pz+sz*2.25],[px+cx0*2.29,top-1.14,pz+sz*2.29],.057);
 }
 for(let i=0;i<7;i++){
  const y=floor+4.4+i*8.83;
  ring('steel',3.3,.28,px,y,pz);ring('rose',3.04,.087,px,y-.19,pz);ring('iron',3.37,.110,px,y+.61,pz);
  for(let j=0;j<10;j++){
   const a=j/10*tau;
   rod('steel',[px+Math.cos(a)*2.12,y-.89,pz+Math.sin(a)*2.12],[px+Math.cos(a)*3.27,y+.49,pz+Math.sin(a)*3.27],.099);
  }
 }
 for(const [i,s] of [-1,1].entries()){
  const x=c.x-.16+i*.18,z=c.z+s*(c.hz+.59);
  rod('steel',[x,floor+1.79,z],[x,top-3.3,z],.18);
  rod('iron',[x+.63,floor+1.79,z],[x+.63,top-3.3,z],.14);
  rod('rose',[x+.40,floor+2.4,z+.18],[x+.40,top-3.80,z+.18],.040);
  for(let j=0;j<11;j++){
   const y=floor+2+j*5.61;
   box('coal',[x+.29,y,z+s*.038],[1.13,.53,.78],0,.102);
   rod('steel',[x+.47,y-.11,z],[x+2.45,y+.85,z+s*1.65],.133);
  }
  for(const k of [-.22,.0,.22])rod('dark',[x+k,floor+1.15,z+s*.43],[x+k,top-2.09,z+s*.43],.040);
 }
 // Lower boarding deck and the upper exit have resolved end landings.
 for(const p of LIFT_DECKS){
  box('coal',[p.x,p.y-.19,p.z],[p.hx*2-.031,.40,p.hz*2-.03],0,.13);
  for(let i=0;i<Math.floor(p.hx*2/.81);i++){
   const x=p.x-p.hx+.42+i*.81;
   box('steel',[x,p.y-.009,p.z],[.765,.042,p.hz*2-.16],0,0);
   if(i%5===1)for(const s of [-1,1])box('blue',[x,p.y+.011,p.z+s*(p.hz-.24)],[.31,.026,.076],0,0);
  }
  for(const s of [-1,1]){
   const z=p.z+s*(p.hz-.33);
   rod('steel',[p.x-p.hx,p.y-.60,z],[p.x+p.hx,p.y-.60,z],.146);
   for(let i=0;i<Math.floor(p.hx*2/2.1);i++){
    const x=p.x-p.hx+.32+2.1*i;
    rod('steel',[x,p.y-.46,z],[x+1.61,p.y-2.19,z],.100);
   }
  }
 }
 for(const p of liftCollisionParts().filter(z=>z.id.includes('garde-corps'))){
  const w=p.hx;
  for(const h of [.48,1.14])rod('steel',[p.x-w,p.y+h,p.z],[p.x+w,p.y+h,p.z],h>.7?.053:.039);
  for(let k=0,n=Math.ceil(2*w/1.94);k<=n;k++){const x=p.x-w+2*w*k/n;rod('iron',[x,p.y+.09,p.z],[x,p.y+1.15,p.z],.053);}
 }
 const sx=LIFT_END.x+1.41,sz=LIFT_END.z+1.49;
 box('coal',[sx,LIFT_HIGH+.54,sz],[.70,1.14,.65],0,.14);
 const screen=new T.Mesh(new T.PlaneGeometry(.76,.38),label(T,'QUAI 50 M','VALIDER L’ARRIVÉE'));screen.position.set(sx,LIFT_HIGH+1.28,sz+.24);screen.rotation.x=-.48;root.add(screen);
 for(const s of [-1,1])box('steel',[65.69,LIFT_HIGH+2.52,c.z+s*2.85],[.63,5.1,.55],0,.16);
 box('steel',[65.69,LIFT_HIGH+5.08,c.z],[.63,.43,6.32],0,.16);
 const plinth=new T.Mesh(new T.CircleGeometry(radius-.08,low?32:48),mats.coal);plinth.position.set(cx,floor+.01,cz);plinth.rotation.x=-Math.PI/2;root.add(plinth);
 const archBatches=(batch.build(root),batch.meshes.length);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 // The actual open lift cabin. Portillons are independent render parts kept
 // with the sim collider and slide up only on their docked side.
 const cabin=new T.Group();cabin.name='07 / Plateforme de levage';cabin.position.set(c.x,LIFT_LOW,c.z);root.add(cabin);
 batch=new Assembly();
 box('coal',[0,-.28,0],[c.hx*2,.55,c.hz*2],0,.18);
 for(let i=0;i<8;i++){
  const x=(i-3.5)*c.hx*.24;box('steel',[x,-.013,0],[c.hx*.23,.045,c.hz*2-.16],0,0);
  if(i%3===0)for(const s of [-1,1])box('rose',[x,-.27,s*c.hz+.062],[.43,.10,.040],0,0);
 }
 for(const s of [-1,1]){
  const z=s*(c.hz-.07);
  for(const h of [.46,1.12])rod('steel',[-c.hx,h,z],[c.hx,h,z],.052);
  for(let j=0;j<5;j++){const x=(j-2)*c.hx*.48;rod('iron',[x,.025,z],[x,1.16,z],.053);}
  box('steel',[0,-.66,z],[c.hx*1.82,.38,.38],0,.09);
  for(let i=0;i<5;i++)rod('iron',[-2.25+i*.99,-.75,z],[-1.60+i*.99,-.22,z],.082);
 }
 box('coal',[.22,.53,1.48],[.72,1.07,.58],0,.13);
 const consoleFace=new T.Mesh(new T.PlaneGeometry(.68,.35),label(T,'NAVETTE 07','MONTER DE 50 M'));consoleFace.position.set(.22,1.17,1.28);consoleFace.rotation.set(.48,Math.PI,0);cabin.add(consoleFace);
 batch.build(cabin);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const shutters=[];
 for(const side of [-1,1]){
  const r=new T.Group();r.position.x=side*(c.hx-.086);cabin.add(r);batch=new Assembly();
  for(const h of [.37,.76,1.12])rod('steel',[0,h,-c.hz+.21],[0,h,c.hz-.20],.053);
  for(const z of [-1.6,-.62,.62,1.6])rod('iron',[0,.12,z],[0,1.15,z],.048);
  box('rose',[.037,1.10,0],[.043,.061,.55],0,0);
  batch.build(r);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;shutters.push(r);
 }
 const arcGeom=new T.BufferGeometry();
 const arc=new Float32Array((low?72:120)*6);arcGeom.setAttribute('position',new T.BufferAttribute(arc,3));
 const spark=new T.LineSegments(arcGeom,new T.LineBasicMaterial({color:0xffa4de,transparent:true,opacity:.71,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
 spark.frustumCulled=false;root.add(spark);
 const plume=hazeTexture(T),mist=[];
 for(let i=0;i<(low?13:25);i++){
  const a=rand(i*3)*tau,yy=floor+rand(i*3+2)*70,r=5.1+rand(i*3+1)*9.4;
  const s=new T.Sprite(new T.SpriteMaterial({map:plume,transparent:true,opacity:.59,depthWrite:false,color:i%3===0?0xda95bd:0xc2aac9}));
  root.add(s);mist.push({s,a,r,y:yy,phase:rand(i)*tau});
 }
 const topGlow=new T.PointLight(0xff58a4,84,38,1.7);topGlow.position.set(px,32,pz+.4);root.add(topGlow);
 const baseGlow=new T.PointLight(0xef66b7,64,28,1.63);baseGlow.position.set(px,5.2,pz+1.7);root.add(baseGlow);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:7,ringLevels:5,travelMetres:50,shaftHeight:top-floor,mechanicalGuides:2,batches:archBatches}),update(time,state,near=true){
  root.visible=near;if(!near)return;
  cabin.position.y=state.y;shutters[0].position.y=state.started?0:3.0;shutters[1].position.y=state.complete?3.0:0;
  const t=reduced?.matches?1:time;
  for(let k=0;k<arc.length/6;k++){
   const seq=Math.floor(k/12),j=k%12,a=seq*.71+t*.29,y=floor+3+seq*5.15+j*1.76+Math.sin(t*1.45+seq)*.48;
   const f=(i,u)=>[px+Math.cos(a+i*.41)*(1.6+rand(i+seq*13)*1.48),y+u,pz+Math.sin(a+i*.41)*(1.6+rand(i+seq*13)*1.48)];
   arc.set([...f(j,0),...f(j+1,1.76)],k*6);
  }
  arcGeom.attributes.position.needsUpdate=true;spark.material.opacity=.53+.13*Math.sin(t*1.7);
  for(const q of mist){
   const u=.5+.5*Math.sin(t*.30+q.phase),pos=at(q.a+t*.019,q.r+u*.88,q.y+u*1.27);
   q.s.position.fromArray(pos);q.s.scale.set(6.6+u*5.1,3.8+u*3.1,1);q.s.material.opacity=.69*u;
  }
 }};
}
