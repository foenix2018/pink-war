import {addThresholdBeaconFinish} from './m19bis-threshold-beacons.js';
import {detailThresholdGate,detailThresholdControl,detailHallJoint} from './m19bis-threshold-control.js';
import {APPROACH_SPANS,SERVICE_SPANS,bridgeBearingSites,detailBridgeApproachSpan,detailBridgePedestal,mountBridgeBearings} from './m19bis-bridge-landing.js?v=m19-modernisation-11';
import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';
import { height } from './m19bis-layout.js?v=cretes-1';
import { THRESHOLD as P } from './m19bis-threshold-plan.js';

export function buildThreshold(T,root,M,surfaces,{low=false}={}) {
 const {y,z,start,end,gate,halfWidth:w}=P;
 const group=new T.Group();group.name='19 bis / Le Dernier seuil';group.visible=false;root.add(group);
 const stat=new Assembly(),leaf=new Assembly(),panel=new T.Group();group.add(panel);
 const brushed=new T.MeshStandardMaterial({color:0x52636c,metalness:.50,roughness:.65});
 const archSteel=new T.MeshStandardMaterial({color:0x414951,roughness:.58,metalness:.43});
 const beaconLens=new T.MeshBasicMaterial({color:0xdf3e50,toneMapped:false});
 const beaconHot=new T.MeshBasicMaterial({color:0xff9a78,toneMapped:false});
 const metal={brushed,archSteel,beaconLens,beaconHot,tread:surfaces.treads.service,concrete:surfaces.thresholdConcrete,asphalt:surfaces.thresholdDeck,plate:surfaces.plate,coal:surfaces.burnt,
    black:M.dark,iron:M.iron,rose:M.rose,hot:M.hot,blue:M.blue};
 const rand=i=>{const f=Math.sin(i*78.233+4.38)*43758.5453;return f-Math.floor(f);};
 const block=(k,p,s,ch=.065,assembly=stat)=>{
  const raw=ch===0?new T.BoxGeometry(...s):bevelBox(...s,ch,1),tf=matrix(p);
  const mapped=['concrete','asphalt','plate','coal','tread'].includes(k)?metricUvs(raw,tf,k==='concrete'?5.8:k==='asphalt'?3.2:k==='tread'?1.16:2.6):null;
  assembly.add(mapped||raw,metal[k],mapped?null:tf,false);if(mapped)mapped.dispose();raw.dispose();
 };
 const bar=(k,a,b,r1,r2=r1,n=7)=>{
   const g=limb(a,b,r1,r2,n);stat.add(g,metal[k],null,false);g.dispose();
 };
 const beaconCount=addThresholdBeaconFinish(T,group,P,{part:(key,g)=>stat.add(g,metal[key],null,false),block,bar,low});
 const face=(k,points,x0,thick)=>{
   const shape=profile(points,thick,.035);
   const mapped=metricUvs(shape,matrix([x0,y,z]),4.1);
   stat.add(mapped,metal[k],null,false);mapped.dispose();shape.dispose();
 };
 const poly=(r,ry,c=5,n=22)=>Array.from({length:n+1},(_,i)=>{
 const a=i*Math.PI/n;return [Math.cos(a)*r,c+Math.sin(a)*ry];});
 const arch=(x,r,ry,r0,ry0,k,dep)=>{
   const a=poly(r,ry,12,16),b=poly(r0,ry0,12,16);
   for(let i=0;i<a.length-1;i++)face(k,[a[i],a[i+1],b[i+1],b[i]],x,dep);
   for(const s of [-1,1])face(k,[[s*r,12],[s*r0,12],[s*4.85,0],[s*(4.85+r-r0),0]],x,dep);
 };
 // The primary deck uses narrow drainage seams, paired edge girders and repeated
 // castellated joints, not a featureless concrete strip.
 for(let i=0;i<19;i++){
   if(i<SERVICE_SPANS){detailBridgeApproachSpan(P,i,{block,bar},low);continue;}
   const x=start+2.49+i*(end-start)/19;
   block('asphalt',[x,y-.21,z],[4.96,.42,8.52],.035);
   for(const s of [-1,1]){
    block('plate',[x,y-.53,z+s*4.35],[4.98,1.32,.68],.083);
    block('black',[x,y+.075,z+s*4.02],[4.95,.15,.23],.017);
    block('plate',[x,y+.27,z+s*w],[4.98,.54,.24],.047);
    for(const k of [-1,0,1]){
     block('iron',[x+k*1.52,y+.86,z+s*w],[.16,1.16,.22],.026);
     bar('plate',[x+k*1.52-.58,y+.51,z+s*w],[x+k*1.52+.58,y+1.23,z+s*w],.047,.047,5);
    }
    block('iron',[x,y+.9,z+s*w],[4.97,.115,.11],.024);
    block('plate',[x+.08,y+1.4,z+s*w],[4.98,.12,.33],.035);
    block('black',[x+1.18,y-1.42,z+s*4.55],[4.75,.48,.52],.055);
    bar('iron',[x-2.2,y-1.46,z+s*4.56],[x+2.36,y-4.8,z+s*4.56],.145);
    bar('iron',[x-2.2,y-4.8,z+s*4.56],[x+2.36,y-1.46,z+s*4.56],.145);
    bar('black',[x-2.3,y-4.83,z+s*4.54],[x+2.45,y-4.83,z+s*4.54],.31);
    if(i%2===0){block('black',[x,y+1.55,z+s*w],[.29,.43,.34],.04);block('rose',[x,y+1.78,z+s*w],[.11,.055,.16],.015);}
   }
 }
 // Split massive tapering pylons, tensioned braces, bolted utility saddles.
 for(const x of [214,236,258,278])for(const s of [-1,1]){
   const zz=z+s*4.4;
   block('concrete',[x,y-35,zz],[4.25,61,3.8],.68);
   block('coal',[x,y-8,zz],[5.3,9.3,4.5],.43);
   block('plate',[x,y-4.6,zz],[6.7,1.1,5.75],.32);
   block('iron',[x+.36,y-24,zz+s*2.08],[.63,31,.49],.087);
   block('rose',[x+.36,y-24,zz+s*2.35],[.075,20,.035],.005);
   bar('plate',[x,y-10.0,zz],[x-8,y-2.7,zz],.57,.29);
   bar('plate',[x,y-10.0,zz],[x+8,y-2.7,zz],.57,.29);
 }
 for(const s of [-1,1]){
  const route=[[205,y-24,z+s*19],[227,y-23,z+s*19],[242,y-19,z+s*22],[264,y-16,z+s*22],[279,y-7,z+s*17],[285,y-3,z+s*10]];
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i];
    bar('plate',a,b,1.19,1.2,low?10:14);
    for(let n=0;n<3;n++){
     const off=[0,Math.sin(n*Math.PI*2/3)*1.23,Math.cos(n*Math.PI*2/3)*1.23];
     bar('rose',a.map((v,k)=>v+off[k]),b.map((v,k)=>v+off[k]),.058);
    }
    const p=b.map((v,k)=>v*.962+a[k]*.038),q=b.map((v,k)=>v*.919+a[k]*.081);
    bar('coal',p,q,1.55,1.55,12);
    block('concrete',[b[0],b[1]-28,b[2]],[3.3,52,5.1],.46);
  }
  for(const x of [226,250,271]){
   const a=[x,y-15,z+s*4.3],b=[x+5,y-15,z+s*21];
   bar('iron',a,b,.5,.5,6);
   bar('black',[a[0],a[1]+1,a[2]],[b[0],b[1]+1,b[2]],.10);
  }
 }
 // Deep stacked arch profiles continue into structural wall ribs and watch galleries.
 arch(gate+1.1,14.4,18.3,10.4,14.5,'concrete',4.6);
 arch(gate-1.57,13.2,17.4,11.8,15.95,'archSteel',.87);
 arch(gate-2.2,12.1,16.3,11.5,15.65,'black',.55);
 arch(gate-2.53,11.64,15.76,11.49,15.58,'beaconLens',.13);
 arch(gate+2.1,10.5,14.4,9.98,13.9,'coal',1.25);
 for(const s of [-1,1]){
  for(let i=0;i<10;i++){
   const zz=z+s*(15.8+i*5.15), h=24-.65*i+rand(i+9)*9+(i%4===0?10:0);
   const shift=i<2?0:(i>5?5.8:1.75)+1.55*Math.sin(i*1.42+s);
   const edge=gate+shift;
   if(i%3===0){
    block('plate',[edge-.7,y+h*.68,zz],[6.7,2.25,4.0],.22);
    block('coal',[edge-3.98,y+h*.68+.27,zz],[.31,.71,2.88],.055);
    for(const q of [-1.12,-.38,.38,1.12])block('blue',[edge-4.17,y+h*.68+.28,zz+q],[.065,.13,.31],.023);
    bar('iron',[edge-2.95,y+h*.68-1.10,zz+1.5],[edge-.4,y+h*.68-4.55,zz+1.5],.15);
   }
   block('concrete',[edge+5.9+s*i*.72,y+h*.34-8,zz],[12.5,h+26,5.5],.48);
   block('plate',[edge-1.5+s*i*.72,y+h*.42-2,zz],[2.5,h+4,2.38],.32);
   for(let j=0;j<3;j++){
    block('black',[edge-.36+s*i*.72,y+4+j*7.2,zz+1.79],[.14,.11,1.52],.016);
    block('iron',[edge-.41+s*i*.72,y+4.18+j*7.2,zz+1.79],[.16,.19,1.39],.035);
   }
   block('coal',[edge-2.58+s*i*.72,y+h*.36,zz],[.87,h*.87,1.28],.165);
   block('plate',[edge-1.25+s*i*.72,y+h*.84+1,zz],[5.25,.78,5.23],.125);
   const xx=edge-.85+s*i*.72;
   block('blue',[xx-1.02,y+18,zz],[.12,.13,1.6],.018);
   bar('coal',[xx,y+h*.85,zz],[xx,y+h+6.6,zz],.48,.06,6);
   if(i%3===0){
    face('coal',[[s*(15+i*5.15),22],[s*(18.5+i*5.15),22],[s*(18+i*5.15),9],[s*(16.7+i*5.15),6]],xx-1.58,.18);
    face('rose',[[s*(16.25+i*5.15),20],[s*(17.15+i*5.15),20],[s*(16.7+i*5.15),8]],xx-1.7,.05);
   }
  }
  // Recessed bays flanking the arch; visible maintenance gantries stay
  // separate from the player bridge and have their own physical supports.
  for(const [x,zz,h] of [[gate-7,z+s*21,y+6],[gate-18,z+s*33,y-4]]){
   block('plate',[x,h,zz],[12.4,.74,7.1],.21);
   for(const k of [-1,1]){
    block('concrete',[x+k*3.4,h-16,zz],[2.3,30,3.8],.44);
    bar('coal',[x+k*4,h-11,zz],[x-k*2,h-.68,zz],.38,.26);
    bar('iron',[x-6,h+1.2,zz+k*3.43],[x+6,h+1.2,zz+k*3.43],.105);
    block('blue',[x-6.25,h+.6,zz+k*2.85],[.16,.26,.28],.036);
   }
  }
  for(let i=0;i<6;i++)block('plate',[gate-1.3,y+1.15+i*1.93,z+s*(5.2+i*.68)],[5.0,1.6,.68],.185);
 }
 block('coal',[gate+1,y+32,z],[5.8,15.3,3.9],.48);
 bar('rose',[gate-2.12,y+30,z],[gate-2.12,y+43,z],.085);
 for(const s of [-1,1])bar('plate',[gate,y+28.6,z+s*4.1],[gate+2,y+41.2,z+s*1.17],.60,.31);
 // A physical track and lift-mounted blind, rather than a wall that vanishes.
 const gateLamp=detailThresholdGate(T,group,{block,bar});
 for(let i=0;i<10;i++){
   block(i%3===0?'brushed':'archSteel',[gate,.51+i*.875,z],[1.10,.86,9.27],.11,leaf);
   block('black',[gate-.59,.56+i*.875,z],[.18,.16,9.10],.042,leaf);
 }
 for(const s of [-1,1]){
  block('brushed',[gate-.70,4.44,z+s*2.2],[.14,8.3,.73],.16,leaf);
  block('beaconLens',[gate-.81,4.44,z+s*2.2],[.055,7.85,.075],.014,leaf);
 }
 const controls=detailThresholdControl(T,group,metal,{block,bar});
 detailHallJoint({block,bar});
 const logX=P.landing.x,logZ=z+1.72;
 block('black',[logX,y+.22,logZ],[.70,.44,.77],.09);
 bar('plate',[logX+.19,y+.22,logZ],[logX+.01,y+1.2,logZ],.145,.123);
 block('plate',[logX-.14,y+1.22,logZ],[.54,.41,.69],.10);
 block('coal',[logX-.41,y+1.24,logZ],[.04,.26,.56],.045);
 for(let i=0;i<3;i++)block('blue',[logX-.44,y+1.26,logZ+(i-1)*.14],[.024,.06,.09],.009);
 bar('iron',[logX+.22,y+.18,logZ],[logX+.64,y+.12,z+w-.26],.052);
 // The portal's light core is held by a crown and feed rails above the
 // playable opening. It goes dark as the lower shutter is released.
 const vein=new T.Group();group.add(vein);
 const power=new T.MeshBasicMaterial({color:0xff6a69,toneMapped:false});
 for(const offset of [-.22,.22]){
   const tube=limb([gate-1.92,y+9.1,z+offset],[gate-1.92,y+37.5,z+offset],.09,.135,7);
   vein.add(new T.Mesh(tube,power));
 }
 const spill=new T.PointLight(0xf03c54,240,32,2);spill.position.set(gate-5,y+15,z);group.add(spill);
 // Floodlights: a pair of small fixtures with distinct pool and haze,
 // never a global cyan fill. Cheap low-opacity beam proxy, no shadow maps.
 const beamMaterial=new T.MeshBasicMaterial({color:0x9acfff,transparent:true,opacity:.085,depthWrite:false,blending:T.AdditiveBlending});
 for(const s of [-1,1]){
   const a=[gate-11,y+9.4,z+s*21],b=[gate-35,y-2.7,z+s*8.4];
   bar('coal',[a[0]+.43,a[1]-.46,a[2]],a,.39,.33,8);
   bar('blue',a,[a[0]-.36,a[1]-.17,a[2]-s*.09],.23,.23,10);
   group.add(new T.Mesh(limb(a,b,.12,3.7,low?7:12),beamMaterial));
 }
 const wash=new T.PointLight(0xf93447,72,35,2);wash.position.set(gate-3.1,y+5.9,z);group.add(wash);
 const fieldCanvas=document.createElement('canvas');fieldCanvas.width=128;fieldCanvas.height=64;
 const fctx=fieldCanvas.getContext('2d'),fg=fctx.createLinearGradient(0,0,0,64);
 fg.addColorStop(0,'rgba(255,255,255,.10)');fg.addColorStop(.37,'rgba(255,255,255,.50)');
 fg.addColorStop(.76,'rgba(255,255,255,.16)');fg.addColorStop(1,'rgba(255,255,255,0)');
 fctx.fillStyle=fg;fctx.fillRect(0,0,128,64);
 const fieldMaterial=new T.MeshBasicMaterial({color:0xfc4260,map:new T.CanvasTexture(fieldCanvas),transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.AdditiveBlending});
 const field=new T.Mesh(new T.PlaneGeometry(9.2,9),fieldMaterial);field.rotation.y=-Math.PI/2;field.position.set(gate-1.12,y+4.5,z);group.add(field);
 const rays=[],lightning=new T.BufferGeometry();
 for(let i=0;i<8;i++){
   const dest=[gate-1+rand(41+i)*7,y+(i>2?42:9)+rand(99+i)*19,z+(rand(294+i)-.5)*(i>2?72:9)];
   let a=[gate-(i>2?2:1.16),y+(i>2?31:.72),z+(i>2?0:(rand(712+i)-.5)*7)];
   for(let j=1;j<=9;j++){
    const t=j/9,k=Math.sin(Math.PI*t),b=[a[0],y+(i>2?31:.72)+(dest[1]-y-(i>2?31:.72))*t,dest[2]*t+(1-t)*(z+(i>2?0:(rand(712+i)-.5)*7))+(rand(i*39+j)-.5)*k*(i>2?11:3.64)];
    if(i<3)b[1]=Math.min(y+8.9,b[1]);rays.push(...a,...b);a=b;
   }
 }
 lightning.setAttribute('position',new T.Float32BufferAttribute(rays,3));
 const lineMat=new T.LineBasicMaterial({color:0xff9fdb,transparent:true,toneMapped:false,opacity:.7,depthWrite:false});
 const lines=new T.LineSegments(lightning,lineMat);group.add(lines);
 // Local terrain continuation: don't increase the shared campaign-size grid
 // for a void that only occupies the last sector.
 const terrain=new T.BufferGeometry(),verts=[],indices=[];
 const columns=25, rows=45;
 for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
   const x=256+i*(64/(columns-1)),zz=-368+j*(124/(rows-1)),k=j*columns+i;
   verts.push(x,height(x,zz),zz);
   if(i<columns-1&&j<rows-1)indices.push(k,k+columns,k+1,k+1,k+columns,k+columns+1);
 }
 terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setIndex(indices);terrain.computeVertexNormals();
 const cliff=metricUvs(terrain,null,7.7);terrain.dispose();group.add(new T.Mesh(cliff,M.rock));
 detailBridgePedestal(P,{block,bar});
 stat.build(group);leaf.build(panel);
 const fallback=new T.Group();group.add(fallback);const fallbackBatch=new Assembly();
 for(const [x,y,z] of bridgeBearingSites(P))
  block('brushed',[x,y+.376,z],[1.28,.738,1.17],.064,fallbackBatch);
 fallbackBatch.build(fallback);
 const bearings=mountBridgeBearings(T,group,P,fallback);
 for(const a of [stat,leaf]){for(const it of a.items)it.geometry.dispose();a.items.length=0;}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const mistCan=document.createElement('canvas');mistCan.width=mistCan.height=64;
 const ctx=mistCan.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'rgba(215,205,224,.8)');g.addColorStop(.42,'rgba(215,205,224,.58)');g.addColorStop(1,'rgba(215,205,224,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(mistCan),mist=[];
 for(let i=0;i<(low?13:24);i++){
   const material=new T.SpriteMaterial({map,color:i%4===0?0xab658e:0x9ca1b4,opacity:.285,transparent:true,depthWrite:false});
   const node=new T.Sprite(material),xx=202+rand(230+i)*82,zz=z+(rand(810+i)-.5)*125,yy=y-17-rand(i+500)*36;
   node.position.set(xx,yy,zz);node.scale.set(30+rand(i+670)*32,10+rand(i+445)*9,1);group.add(node);mist.push([node,xx,yy,zz]);
 }
 return {ready:bearings.ready,update(t,door,near){
    group.visible=near;if(!near)return;
    const p=door.progress;panel.position.y=y+P.travel*p;
    gateLamp(door,t);controls.update(door);
    field.scale.y=Math.max(.001,1-p);field.position.y=y+4.5*(1-p);field.visible=p<.98;
    fieldMaterial.opacity=(1-p)*(door.clear?.065:.25)+ (1-p)*((reduced?.matches?0:.036*Math.sin(t*5)));
    wash.intensity=25+65*(1-p);spill.intensity=50+180*(1-p);vein.visible=p<.94;
    lightning.setDrawRange(p>.10?54:0,Infinity);
    lineMat.opacity=reduced?.matches?.53:.54+.15*Math.sin(t*1.65)+.09*Math.sin(t*4.4);
    if(!reduced?.matches)for(let i=0;i<mist.length;i++){const [node,x,h,zz]=mist[i];node.position.set(x+4*Math.sin(t*.12+i),h,zz+5*Math.sin(t*.17+i));}
   },
   stats:()=>({approachSpans:APPROACH_SPANS,serviceSpans:SERVICE_SPANS,bearings:bearings.count(),sourceConcept:10,beacons:beaconCount,consoleSignal:controls.signal(),guideTravel:P.travel,bridgeMetres:Math.round(end-start),pylons:8,batches:stat.meshes.length+leaf.meshes.length}),
 };
}
