import {addShaftCrown} from './m19bis-shaft-crown.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {mountLiftGuideShoes,liftGuideSites} from './m19bis-lift-guides.js';
import {metricUvs} from './m19bis-front-materials.js';
import {SHAFT,LIFT_DECKS,LIFT_CAR,LIFT_CONTROL,LIFT_UPPER_STATION,LIFT_LOW,LIFT_HIGH,liftCollisionParts} from './m19bis-lift-plan.js';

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
 const warn=new T.MeshStandardMaterial({color:0x8c642a,metalness:.32,roughness:.62});
 const railAmber=new T.MeshBasicMaterial({color:0xf9bd79,toneMapped:false});
 const taskLamp=new T.MeshBasicMaterial({color:0xd3f2ff,toneMapped:false});
 const satin=new T.MeshStandardMaterial({color:0x46565d,metalness:.44,roughness:.48});
 const mats={...M,warn,satin,railAmber,taskLamp,tread:surfaces.treads.service,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,castShadow:surfaces.castShadow,rose,energy,internal};
 const scales={tread:1.16,steel:4.15,coal:3.34,concrete:6.25,castShadow:5.7};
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
 const n=low?20:28;let maintenanceBrackets=0,inspectionLamps=0;
 for(let j=0;j<n;j++){
  const a=j*tau/n,b=(j+1)*tau/n,k=(a+b)*.5,portal=Math.abs(Math.atan2(Math.sin(k+.13),Math.cos(k+.13)))<.31;
  for(let i=0;i<6;i++){
   const lowY=floor+i*12.01;
   if(i===0&&Math.abs(k-Math.PI-.14)<.31)continue;
   if(portal&&i===4)sector('concrete',a+.007,b-.007,radius-.16,radius+1.23,lowY,LIFT_HIGH-.47-lowY);
   else if(portal&&i===5)sector('castShadow',a+.007,b-.007,radius-.16,radius+1.23,LIFT_HIGH+5.33,Math.max(1,lowY+11.93-LIFT_HIGH-5.33));
   else sector(i%2?'castShadow':'concrete',a+.007,b-.007,radius-.16,radius+1.23,lowY,11.93);
   if(!(portal&&i===4))sector('steel',a+.016,b-.016,radius-.44,radius+.18,lowY+10.20,1.21);
  }
  if(!portal&&Math.abs(k-Math.PI-.14)>.27)rod('steel',at(b,radius-.61,floor+.12),at(b,radius-.61,top-.10),.178,.122);
  for(const [i,y] of [1.50,13.50,26.50,39.50,53.35].entries()){
   const omit=(Math.abs(k-Math.PI-.14)<.28&&i===0)||(portal&&i===4);
   if(omit)continue;
   sector('tread',a,b,radius-3.1,radius-.05,y-.22,.39);
   // Continuous kick plate, then a doubly braced platform tied into the lining.
   sector('satin',a+.009,b-.009,radius-3.105,radius-3.02,y+.02,.19);
   rod('satin',at(a,radius-3.09,y+.99),at(b,radius-3.09,y+.99),.050);
   rod('iron',at(a,radius-3.04,y+.15),at(a,radius-3.04,y+.99),.045);
   rod('steel',at(k,radius-.14,y-2.64),at(k,radius-2.90,y-.23),.124,.092);
   if(j%2===0){
    const tangent=-k-Math.PI/2;
    box('satin',at(k,radius-.23,y-1.88),[.43,1.96,.18],tangent,.027);
    box('satin',at(k,radius-2.64,y-.22),[.46,.23,.37],tangent,.029);
    rod('iron',at(a+.042,radius-.19,y-2.26),at(k,radius-2.76,y-.25),.083);
    maintenanceBrackets++;
   }
   if((j+i*2)%5===1){
    const tangent=-k-Math.PI/2;
    box('dark',at(k,radius-.08,y+1.87),[.75,.49,.22],tangent,.066);
    box('satin',at(k,radius-.38,y+2.02),[.63,.21,.54],tangent,.042);
    box('taskLamp',at(k,radius-.42,y+1.895),[.49,.033,.29],tangent,0);
    rod('iron',at(k,radius-.21,y+2.12),at(k,radius-.21,y+3.50),.044);
    inspectionLamps++;
   }
  }
  // Replace free hanging flags with sectioned ventilation access covers.
  if(j%4===0&&!portal){
   const y0=50.38,t=-k-Math.PI/2;
   box('satin',at(k,radius-.20,y0),[1.74,2.22,.23],t,.093);
   box('dark',at(k,radius-.347,y0),[1.48,1.93,.12],t,.061);
   for(let k2=0;k2<6;k2++)
    box('satin',at(k,radius-.423,y0-.77+k2*.293),[1.41,.103,.09],t,0);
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
  rod('satin',[x,floor+1.79,z],[x,top-3.3,z],.18);
  rod('iron',[x+.63,floor+1.79,z],[x+.63,top-3.3,z],.14);
  rod('dark',[x+.40,floor+2.4,z-s*.18],[x+.40,top-3.80,z-s*.18],.065);
  for(let j=0;j<11;j++){
   const y=floor+2+j*5.61;
   box('coal',[x+.29,y,z+s*.038],[1.13,.53,.78],0,.102);
   rod('satin',[x+.47,y-.11,z],[x+2.45,y+.85,z+s*1.65],.133);
   if(!low||j%2===0){
    const px=x+.40,pz=z-s*.18;
    rod('railAmber',[px,y+.23,pz-s*.049],[px,y+.97,pz-s*.049],.031);
   }
  }
  for(const k of [-.22,.0,.22])rod('dark',[x+k,floor+1.15,z+s*.43],[x+k,top-2.09,z+s*.43],.040);
 }
 // Segmented walkways are supported by paired triangular brackets;
 // rail posts and plinths line up with the existing physics edges.
 for(const p of LIFT_DECKS){
  box(p===LIFT_DECKS[1]?'satin':'coal',[p.x,p.y-.195,p.z],[p.hx*2-.028,.39,p.hz*2-.035],0,.11);
  if(p===LIFT_DECKS[1]){
   // Readable bridge assembly from directly below, clear of the cabin envelope.
   for(const side of [-1,1]){
    const z=p.z+side*1.52;
    box('dark',[p.x,p.y-.57,z],[p.hx*2-.32,.45,.26],0,.035);
    box('satin',[p.x,p.y-.80,z],[p.hx*2-.31,.091,.35],0,0);
   }
   for(let j=0;j<5;j++){
    const x=p.x+(j-2)*3.11;
    box('iron',[x,p.y-.51,p.z],[.19,.28,3.3],0,.025);
    if(j%2===0){
     box('dark',[x,p.y-.68,p.z+.22],[.17,.094,.71],0,0);
     box('railAmber',[x,p.y-.73,p.z+.22],[.112,.014,.58],0,0);
    }
   }
  }
  const panels=Math.ceil(p.hx*2/.91),w=p.hx*2/panels;
  for(let i=0;i<panels;i++){
   const x=p.x-p.hx+(i+.5)*w;
   box('tread',[x,p.y-.014,p.z],[w-.040,.052,p.hz*2-.20],0,0);
   if(i===0||i===panels-1)box('satin',[x,p.y+.017,p.z],[.28,.023,p.hz*2-.08],0,0);
  }
  for(const side of [-1,1]){
   const z=p.z+side*(p.hz-.15);
   box('satin',[p.x,p.y-.07,z],[p.hx*2-.04,.18,.11],0,0);
   for(let i=0,n=Math.max(2,Math.floor(p.hx*2/2.5));i<n;i++){
    const x=p.x-p.hx+.56+i*(p.hx*2-1.12)/(n-1);
    box('iron',[x,p.y-.27,z-side*.21],[.32,.23,.47],0,.045);
    rod('satin',[x,p.y-.44,z-side*.13],[x,p.y-1.63,z-side*.13],.075);
    rod('steel',[x,p.y-1.63,z-side*.13],[x+1.18,p.y-.45,z-side*.13],.091);
   }
  }
 }
 for(const p of liftCollisionParts().filter(z=>z.id.includes('garde-corps'))){
  const w=p.hx;
  for(const h of [.53,1.18])rod('satin',[p.x-w,p.y+h,p.z],[p.x+w,p.y+h,p.z],h>.7?.053:.039);
  box('satin',[p.x,p.y+.132,p.z],[2*w-.02,.20,.08],0,0);
  for(let k=0,n=Math.ceil(2*w/1.94);k<=n;k++){
   const x=p.x-w+2*w*k/n;
   rod('iron',[x,p.y+.045,p.z],[x,p.y+1.18,p.z],.053);
   box('satin',[x,p.y+.033,p.z],[.18,.067,.19],0,0);
  }
 }
 // Light at each landing is placed on the fixed reveal, away from the car's path.
 for(const [x,y,z] of [[38.08,LIFT_LOW,c.z],[47.12,LIFT_HIGH,c.z]]){
  for(const side of [-1,1]){
   box('dark',[x,y+1.30,z+side*2.13],[.35,.27,.14],0,.05);
   box('taskLamp',[x,y+1.31,z+side*2.047],[.22,.075,.032],0,0);
  }
 }
 const {x:sx,z:sz}=LIFT_UPPER_STATION;
 box('coal',[sx,LIFT_HIGH+.54,sz],[.70,1.14,.65],0,.14);
 const screen=new T.Mesh(new T.PlaneGeometry(.76,.38),label(T,'QUAI 50 M','VALIDER L’ARRIVÉE'));screen.position.set(sx,LIFT_HIGH+1.28,sz+.24);screen.rotation.x=-.48;root.add(screen);
 const plinth=new T.Mesh(new T.CircleGeometry(radius-.08,low?32:48),mats.coal);plinth.position.set(cx,floor+.01,cz);plinth.rotation.x=-Math.PI/2;root.add(plinth);
 const crown=addShaftCrown(T,root,{cx,cz,radius,top,low,add,rod,ring});
 const archBatches=(batch.build(root),batch.meshes.length);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 // The actual open lift cabin. Portillons are independent render parts kept
 // with the sim collider and slide up only on their docked side.
 const cabin=new T.Group();cabin.name='07 / Plateforme de levage';cabin.position.set(c.x,LIFT_LOW,c.z);root.add(cabin);
 batch=new Assembly();
 box('coal',[0,-.28,0],[c.hx*2,.55,c.hz*2],0,.18);
 for(let i=0;i<8;i++){
  const w=c.hx*2/8,x=(i-3.5)*w;box('steel',[x,-.013,0],[w-.024,.045,c.hz*2-.14],0,0);
  if(i%3===0)for(const s of [-1,1])box('rose',[x,-.27,s*c.hz+.062],[.43,.10,.040],0,0);
 }
 for(const s of [-1,1]){
  const z=s*(c.hz-.07);
  for(const h of [.46,1.12])rod('steel',[-c.hx,h,z],[c.hx,h,z],.052);
  for(let j=0;j<5;j++){const x=(j-2)*c.hx*.48;rod('iron',[x,.025,z],[x,1.16,z],.053);}
  box('satin',[0,.142,z],[c.hx*1.97,.224,.085],0,0);
  box('steel',[0,-.66,z],[c.hx*1.82,.38,.38],0,.09);
  for(let i=0;i<5;i++)rod('iron',[-2.25+i*.99,-.75,z],[-1.60+i*.99,-.22,z],.082);
 }
 // Both independent lift gates rise inside continuous guide channels.
 for(const side of [-1,1]){
  const x=side*(c.hx-.086);
  for(const z of [-c.hz+.10,c.hz-.10]){
   box('satin',[x,2.112,z],[.21,4.224,.19],0,.022);
   box('dark',[x,2.037,z-Math.sign(z)*.103],[.105,3.99,.047],0,0);
   box('warn',[x,.24,z],[.23,.37,.22],0,.026);
  }
  box('satin',[x,4.29,0],[.22,.22,c.hz*2-.018],0,.037);
  box('dark',[x,4.05,0],[.26,.27,.57],0,.041);
  box('taskLamp',[x,3.897,0],[.19,.047,.35],0,0);
  box('warn',[x,.023,0],[.182,.022,c.hz*2-.23],0,0);
 }
 for(const s of liftGuideSites(c)){
  rod('satin',[s.x,s.y-.07,s.side*(c.hz-.08)],[s.x,s.y-.07,s.z],.085);
 }
 box('coal',[.22,.53,1.48],[.72,1.07,.58],0,.13);
 const consoleFace=new T.Mesh(new T.PlaneGeometry(.68,.35),label(T,'NAVETTE 07','MONTER DE 50 M'));consoleFace.position.set(.22,1.17,1.28);consoleFace.rotation.set(.48,Math.PI,0);cabin.add(consoleFace);
 batch.build(cabin);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const fallback=new T.Group();cabin.add(fallback);batch=new Assembly();
 for(const s of liftGuideSites(c))box('satin',[s.x,s.y,s.z],[.69,.31,.43],0,.06);
 batch.build(fallback);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const guides=mountLiftGuideShoes(T,cabin,c,fallback);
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
 const topGlow=new T.PointLight(0xb9d8fa,145,54,1.58);topGlow.position.set(cx-2.6,top-5.8,cz-2.7);root.add(topGlow);
 const baseGlow=new T.PointLight(0xc1def3,29,16,1.57);baseGlow.position.set(c.x+2.28,LIFT_LOW+2.8,c.z+1.34);root.add(baseGlow);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:7,roofArches:crown.arches,roofPanes:crown.panes,ringLevels:5,travelMetres:50,shaftHeight:top-floor,mechanicalGuides:2,guideShoes:guides.count(),gateTracks:4,maintenanceBrackets,inspectionLamps,pointLights:2,batches:archBatches}),ready:guides.ready,update(time,state,near=true){
  root.visible=near;if(!near)return;
  baseGlow.position.y=state.y+2.8;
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
