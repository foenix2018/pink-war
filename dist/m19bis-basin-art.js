import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {buildBasinRockFaces} from './m19bis-basin-rock-faces.js?v=eboulis-1';
import {height} from './m19bis-layout.js?v=cretes-1';
import {paintSpillFilm,detailSpillMouth} from './m19bis-basin-spill-finish.js';
import {buildBasinGateFrame,drawBasinGateLeaf,trimBasinTunnelTail,drawBasinTunnelSill} from './m19bis-basin-gate-art.js';
import {detailBasinTurbine,attachBasinRotors} from './m19bis-basin-turbines.js';
import {installBasinValve} from './m19bis-basin-valve-art.js';
import {basinWaterGeometry,forgeBasinFoam} from './m19bis-basin-water.js';
import {buildBasinLanding,trimBasinEntry} from './m19bis-basin-landing.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {BASIN_DECK_Y,BASIN_DECKS,BASIN_RAILS,BASIN_VALVE,BASIN_OUT,BASIN_GATE,WATER_Y,TURBINES,SPILLS} from './m19bis-basin-plan.js';

const tau=Math.PI*2;
const rand=i=>{const n=Math.sin(293.734+i*46.81)*38651.63;return n-Math.floor(n);};
function maps(T){
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=128;return c;};
 const n=make(),ctx=n.getContext('2d'),im=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const u=x*tau/128,v=y*tau/128,k=(x+y*128)*4;
  im.data[k]=128+26*Math.cos(u*3+v*5)+18*Math.cos(u*5-v*3)+8*Math.sin(v*9-u*7);
  im.data[k+1]=128+28*Math.sin(v*4+2*u)+17*Math.cos(v*7-u*3)+11*Math.cos(u*7-v*2);
  im.data[k+2]=239;im.data[k+3]=255;
 }
 ctx.putImageData(im,0,0);
 const streak=make();paintSpillFilm(streak);
 const spray=make(),b=spray.getContext('2d');
 for(let i=0;i<22;i++){const x=28+rand(i*4)*72,y=31+rand(i*4+2)*58,r=10+rand(i)*23,g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=g;b.fillRect(x-r,y-r,r*2,r*2);}
 const refl=make(),r=refl.getContext('2d');
 for(let i=0;i<65;i++){const y=rand(i*7)*126,x=61+(rand(i*7+1)-.5)*43,w=8+rand(i*7+2)*42;const g=r.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,230,254,${.15+rand(i)*.62})`);g.addColorStop(1,'rgba(255,255,255,0)');r.fillStyle=g;r.fillRect(x-w,y,w*2,1.3+rand(i*7+6)*3);}
 const surface=make(),w=surface.getContext('2d');w.fillStyle='#455366';w.fillRect(0,0,128,128);
 for(let i=0;i<111;i++){
  const x=rand(i*4+300)*130,y=rand(i*4+301)*128,L=4+rand(i*4+302)*31,a=.078+rand(i*4+303)*.19;
  const g=w.createLinearGradient(x-L,0,x+L,0);
  g.addColorStop(0,'rgba(122,161,191,0)');g.addColorStop(.5,`rgba(155,190,224,${a})`);g.addColorStop(1,'rgba(122,161,191,0)');
  w.fillStyle=g;w.fillRect(x-L,y,L*2,.68+rand(i)*1.01);
 }
 const tex=(canvas,linear=false)=>{const a=new T.CanvasTexture(canvas);if(!linear)a.colorSpace=T.SRGBColorSpace;a.wrapS=a.wrapT=T.RepeatWrapping;return a;};
 return {normal:tex(n,true),streak:tex(streak),spray:tex(spray),reflection:tex(refl),surface:tex(surface)};
}
function display(T,top,bottom){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const c=cv.getContext('2d');c.fillStyle='#192330';c.fillRect(0,0,256,128);c.strokeStyle='#629ab8';c.strokeRect(4,4,248,120);
 c.fillStyle='#afdfe9';c.font='bold 22px monospace';c.fillText(top,13,35);c.fillStyle='#e99fd6';c.font='16px monospace';c.fillText(bottom,13,66);c.fillText('F  /  ACTION',13,95);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,toneMapped:false});
}
export function buildBasin(T,scene,M,surfaces,{low=false,webgpu=false}={}){
 const group=new T.Group();group.name='19 bis / 05 Bassin de refroidissement';scene.add(group);
 const frost=new T.MeshStandardMaterial({color:0x233d48,metalness:.40,roughness:.48,emissive:0x0c2432,emissiveIntensity:.20});
 const luminous=new T.MeshBasicMaterial({color:0xff7ac9,toneMapped:false});
 const tread=surfaces.treads.wet;
 const mats={...M,tread,bankRock:M.outcrop,wetSteel:surfaces.plate,coal:surfaces.burnt,wetConcrete:surfaces.castDamp,wetRubble:surfaces.rubble,frost,luminous};
 const sizes={tread:1.04,bankRock:2.55,wetSteel:2.9,coal:2.2,wetConcrete:5.25,wetRubble:2.0};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(sizes[key]){const u=metricUvs(g,t,sizes[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,dim,r=0,c=.12)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[0,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?26:40),key,matrix([x,y,z],rot));
 const y=BASIN_DECK_Y,waterMaps=maps(T),mist=[];
 // Segmented peer-level walkways, trusses and intermittent edge signals.
 const bank=buildBasinRockFaces(T,height,{low});add(bank.geo,'bankRock');
 const landing=buildBasinLanding(T,{box,rod,ring,add});
 for(const [j,base] of BASIN_DECKS.entries()){
  const p=j===0?trimBasinEntry(base):j===2?trimBasinTunnelTail(base):base;
  box('coal',[p.x,y-.166,p.z],[p.hx*2-.034,.31,p.hz*2-.035],0,.092);
  const xAxis=p.hx>p.hz,length=2*(xAxis?p.hx:p.hz),wide=2*(xAxis?p.hz:p.hx);
  for(let i=0;i<Math.floor(length/.98);i++){
   const off=-length/2+i*.98+.49,x=p.x+(xAxis?off:0),z=p.z+(xAxis?0:off);
   box('tread',[x,y-.012,z],[xAxis?.94:wide-.16,.045,xAxis?wide-.16:.94],0,0);
   if(i%3===0)box('iron',[x,y+.015,z],[xAxis?.069:wide-.22,.026,xAxis?wide-.22:.069],0,0);
  }
  for(const s of [-1,1]){
   const at=(u,h)=>[p.x+(xAxis?u:s*(p.hx-.24)),y+h,p.z+(xAxis?s*(p.hz-.24):u)];
   rod('wetSteel',at(-length/2,-.55),at(length/2,-.55),.14);
   for(let i=0;i<Math.floor(length/3.3);i++){
    const u=-length/2+i*3.3+.14;
    rod('wetSteel',at(u,-.58),at(u+2.9,-1.55),.084);
    if(i%3===1&&j!==3)rod('coal',at(u,-.39),at(u,-10.85),.25,.36);
   }
  }
 }
 for(const [i,{a,b}] of BASIN_RAILS.entries()){
  const l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(l/2.1);
  const at=(k,dy)=>[a[0]+(b[0]-a[0])*k,y+dy,a[1]+(b[1]-a[1])*k];
  for(const h of [.46,1.08])rod('wetSteel',at(0,h),at(1,h),h>.8?.055:.035);
  for(let k=0;k<=n;k++){rod('iron',at(k/n,.025),at(k/n,1.14),.049);if((k+i)%3===1&&k<n)rod('luminous',at(k/n,1.08),at((k+.22)/n,1.08),.033);}
 }
 // River intake walls: worn concrete faces, true rims and pipe supports.
 for(let i=0;i<11;i++){
  const z=-250.5-i*5.25,x=-20.8+1.30*Math.sin(i*.39);
  box('wetConcrete',[x,-4.65,z],[3.6,18.85,5.17],-.04,.28);
  box('wetSteel',[x+.63,4.87,z],[4.09,.53,5.27],0,.16);
  rod('wetSteel',[x+1.89,-11.4,z-.96],[x+2.61,4.35,z-.78],.32,.19);
  rod('iron',[x+2.33,5.73,z-2.60],[x+2.33,5.73,z+2.60],.045);
  for(let j=0;j<4;j++)rod('iron',[x+2.33,5.06,z+(j-1.5)*1.34],[x+2.33,5.76,z+(j-1.5)*1.34],.047);
 }
 for(let i=0;i<8;i++){
  const x=-19+i*5.70,z=-306.40+.48*Math.sin(i*.5);
  box('wetConcrete',[x,-4.0,z],[5.68,21.5,4.15],.024,.28);
  box('wetSteel',[x,6.32,z+.33],[5.81,.58,4.2],.02,.16);
  rod('wetSteel',[x,-11.44,z+2.19],[x-.4,6.03,z+2.19],.30,.18);
  if(i%3===0)box('rose',[x+1.56,2.1,z+2.29],[.14,3.8,.086],0,0);
 }
 // Large overhead pipe nearest the observer, with joints and bent return.
 const pipe=[[-17.9,6.9,-248],[-12.6,7.88,-248],[-7.6,7.90,-250.35],[-5.7,7.81,-254.1],[-5.8,7.82,-260.75],[-9.65,7.14,-264.4],[-14.3,6.72,-264.5]];
 for(let i=1;i<pipe.length;i++){
  const a=pipe[i-1],b=pipe[i],r=.76-i*.032;
  rod('coal',a,b,r);
  rod('rose',[a[0],a[1]-.65,a[2]+.22],[b[0],b[1]-.65,b[2]+.22],.074);
  const u=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),u);
  const e=new T.Euler().setFromQuaternion(q);
  for(const p of [a,b])ring('wetSteel',r+.057,.10,...p,[e.x,e.y,e.z]);
 }
 for(const [i,s] of SPILLS.entries()){
  const near=i===3;
  detailSpillMouth(s,near,{box,rod});
  box('wetSteel',[s.x,s.top-.78,s.z],[near?s.w+.65:3.73,1.45,near?2.16:s.w+1.1],0,.23);
  box('iron',[s.x+(near?0:1.75),s.top-.22,s.z+(near?.97:0)],[near?s.w+.72:.42,.47,near?.42:s.w+1.34],0,.13);
  for(let j=0;j<5;j++){
   const u=(j-2)*s.w*.177;const x=s.x+(near?u:1.85),z=s.z+(near?1.00:u);
   rod('coal',[x,s.top-.06,z],[x+(near?.05:.70),s.top-1.46,z+(near?.66:.04)],.12);
   box(j%3?'blue':'rose',[x+(near?0:1.25),s.top+.13,z+(near?1.27:0)],[near?.43:.07,.075,near?.07:.50],0,0);
  }
 }
 // Two visible turbine assemblies with independently turning metal impellers.
 const rotors=[];
 for(const [j,p] of TURBINES.entries()){
  const {x,y:cy,z,r}=p;
  detailBasinTurbine(T,p,j,{rod,box,ring});
  rod('coal',[x,cy,z-2.2],[x,cy,z+.26],r,r*.96);ring('wetSteel',r*.96,.22,x,cy,z+.55);
  ring('coal',r*.87,.17,x,cy,z+.73);ring('frost',r*.91,.091,x,cy,z+.69);
  rod('wetSteel',[x,cy,z-1.5],[x,cy,z+.93],r*.25,r*.19);
  for(let i=0;i<22;i++){
   const a=i/22*tau,c=Math.cos(a),s=Math.sin(a);
   rod('iron',[x+c*r*.92,cy+s*r*.92,z+.44],[x+c*r*1.04,cy+s*r*1.04,z+.45],.070);
   if(i%4===0)box('luminous',[x+c*r*.97,cy+s*r*.97,z+.53],[.19,.17,.082],a,0);
  }
  const rotor=new T.Group();rotor.position.set(x,cy,z+.94);group.add(rotor);
  const part=new Assembly();
  for(let i=0;i<14;i++){
   const a=i*tau/14,g=new T.BufferGeometry(),pts=[],idx=[0,1,2,0,2,3,3,2,4,3,4,5];
   for(const [rr,t,w] of [[.19,-.16,.19],[.32,.24,.25],[.79,.26,-.1],[.84,.02,-.17],[.68,-.11,-.11],[.47,-.25,.03]])pts.push(r*rr*Math.cos(a+t),r*rr*Math.sin(a+t),w);
   g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,1,0,.7,0,.4,0],2));g.computeVertexNormals();part.add(g,mats.wetSteel,null,false);g.dispose();
  }
  part.build(rotor);for(const q of part.items)q.geometry.dispose();part.items.length=0;rotors.push(rotor);
 }
 const rotorModels=attachBasinRotors(rotors,TURBINES);
 // Short damaged stairs and isolated half-submerged fragments show the older water line.
 for(let i=0;i<(low?46:72);i++){
  const x=-16+rand(i*3)*49,z=-246-rand(i*3+1)*57;if(BASIN_DECKS.some(p=>Math.abs(p.x-x)<p.hx+1&&Math.abs(p.z-z)<p.hz+1))continue;
  const k=.48+rand(i*7)*1.50;
  if(i%5===0)rod('coal',[x,WATER_Y-.64,z],[x+.25,WATER_Y+.21+rand(i)*.25,z+.61],k*.12,k*.11);
  else box(i%2?'wetRubble':'coal',[x,WATER_Y-(i%4)*.20,z],[k*1.28,k*.55,k*1.1],rand(i*3+2)*tau,.24);
 }
 const valve=installBasinValve(T,group,y,BASIN_VALVE.z,mats,{box,rod});
 {
  const x=29.6,z=BASIN_OUT.z;
  box('coal',[x,y+.56,z],[.68,1.18,.69],0,.14);box('wetSteel',[x,y+1.21,z],[.92,.22,.71],0,.095);
  const face=new T.Mesh(new T.PlaneGeometry(.72,.37),display(T,'BASSIN 05','POSTE DE SORTIE'));
  face.position.set(x,y+1.34,z+.23);face.rotation.x=-.48;group.add(face);
 }
 const gate=BASIN_GATE;
 const gateFrame=buildBasinGateFrame(T,group,mats,gate,{box,rod});
 drawBasinTunnelSill(BASIN_OUT.x,y,{box,rod});
 const staticBatches=(batch.build(group),batch.meshes.length);
 for(const q of batch.items)q.geometry.dispose();batch.items.length=0;

 // The pressure lock on the walkway moves as a single piece with its collider.
 const lock=new T.Group();lock.position.set(gate.x,y,gate.z);group.add(lock);batch=new Assembly();
 drawBasinGateLeaf(gate,{box,rod});
 batch.build(lock);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;

 waterMaps.normal.repeat.set(13,17);waterMaps.surface.repeat.set(4.5,6.3);
 const neritic=createNeriticSurface(T,{webgpu,low,profile:'cooling',color:0x24414b,shallowColor:0x50737d,skyColor:0x989dba,light:[.34,.59,.63],lightColor:0xeeaccf,flow:1.18,opacity:1,refraction:false,side:T.DoubleSide,foam:{x:SPILLS[0].tx,z:SPILLS[0].tz,radius:7.8}});
 const water=new T.Mesh(basinWaterGeometry(T,SPILLS,low),neritic.material);water.name='N19 / surface du bassin de refroidissement';
 water.rotation.x=-Math.PI/2;water.position.set(8.7,WATER_Y,-277.95);group.add(water);
 const foam=forgeBasinFoam(T,group,SPILLS);
 const reflection=[];
 for(const [i,[x,z,w,l]] of [[-8,-259,5.7,14],[-9,-277,5.1,14],[1,-295,8.0,12],[23,-284,5.9,18],[13,-269,5.4,14],[31,-276,8.4,18],[8,-291,6.1,10],[14,-251,3.8,10]].entries()){
  const m=new T.Mesh(new T.PlaneGeometry(w,l),new T.MeshBasicMaterial({map:waterMaps.reflection,color:i%3===0?0xc1def6:0xff57c3,transparent:true,opacity:.66,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  m.position.set(x,WATER_Y+.025+i*.001,z);m.rotation.x=-Math.PI/2;group.add(m);reflection.push(m);
 }
 const sheets=[];
 for(const [i,s] of SPILLS.entries()){
  const near=i===3,vertices=[],uv=[],ix=[],cols=9,rows=12;
  for(let j=0;j<=rows;j++){
   const v=j/rows;
   for(let k=0;k<=cols;k++){
    const u=k/cols-.5,spread=s.w*(1+.19*v),fl=spread*u;
    vertices.push(s.x+(s.tx-s.x)*v+(near?fl:0),s.top+(WATER_Y-s.top-.18)*v,s.z+(s.tz-s.z)*v+(near?0:fl));
    uv.push(u+.5,v*1.85+i*.217);
    const q=j*(cols+1)+k;if(j<rows&&k<cols)ix.push(q,q+1,q+cols+1,q+1,q+cols+2,q+cols+1);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const flow=new T.Mesh(g,new T.MeshBasicMaterial({map:waterMaps.streak,color:i===1?0xeed4df:0xd9e8ef,side:T.DoubleSide,transparent:true,opacity:.82,depthWrite:false,toneMapped:false}));group.add(flow);sheets.push({flow,base:vertices});
  for(let j=0;j<(low?3:6);j++){
   const p=new T.Sprite(new T.SpriteMaterial({map:waterMaps.spray,color:i===1?0xe5a9c5:0xbac8db,transparent:true,opacity:.56,depthWrite:false}));group.add(p);
   mist.push({p,x:s.tx+(near?(j-1)*1.63:0),z:s.tz+(near?0:(j-1)*1.62),f:rand(i*9+j)});
  }
 }
 for(const p of TURBINES){
  for(let i=0;i<2;i++){const v=new T.Sprite(new T.SpriteMaterial({map:waterMaps.spray,color:0xdfa6ce,transparent:true,depthWrite:false,opacity:.5}));group.add(v);mist.push({p:v,x:p.x+(i-.5)*3.2,z:p.z+1.44,f:rand(p.x+i)});}
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {ready:rotorModels.ready,stats:()=>({sourceConcept:5,rockShelves:bank.sites,rockTriangles:bank.triangles,treadMaps:surfaces.treads.stats(),gateFrame:gateFrame.stats(),blenderRotors:rotorModels.count(),landing,valve:valve.stats(),foamPatches:foam.count,decks:BASIN_DECKS.length,turbines:rotors.length,waterfalls:sheets.length,spillMounts:SPILLS.length*2,batches:staticBatches}),
  update(time,state,cameraNear=true){
   group.visible=cameraNear;
   if(!cameraNear)return;
   const t=reduced?.matches?1:time,k=state.position;
   lock.position.y=y+k*4.32;gateFrame.update(k);valve.update(state);water.position.y=WATER_Y-k*.26;
   neritic.update(t);waterMaps.streak.offset.set(0,-t*.53);
   waterMaps.reflection.offset.y=t*.074;foam.update(t,water.position.y,k);
   for(const [i,m] of reflection.entries()){m.position.y=water.position.y+.018+i*.0006;m.material.opacity=.32+.10*Math.sin(t*(.7+i*.035)+i*2.7);}
   for(const [i,r] of rotors.entries())r.rotation.z=(i?-1:1)*(.46*t+k*.65);
   for(const [i,s] of sheets.entries()){
    if(!low){
     const g=s.flow.geometry.attributes.position;
     for(let q=0;q<g.count;q++){const p=q*3;g.array[p]=s.base[p]+.14*Math.sin(t*5+q*.53+i);g.array[p+2]=s.base[p+2]+.16*Math.sin(t*4+q*.39);}
     g.needsUpdate=true;
    }
    s.flow.material.opacity=.84-.22*k+(i%2)*.042;
   }
   for(const s of mist){
    const a=(t*.24+s.f)%1,sz=3.0+a*10.4;s.p.position.set(s.x+a*1.86,water.position.y+.65+a*2.48,s.z+a*2.8);
    s.p.scale.set(sz,sz*.68,1);s.p.material.opacity=Math.sin(a*Math.PI)*.77;
   }
  }};
}
