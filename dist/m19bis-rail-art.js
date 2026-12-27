import {dressRailHeader} from './m19bis-rail-header.js';
import {fitRailWagon} from './m19bis-rail-wagons.js';
import {buildRailControl} from './m19bis-rail-control-art.js?v=blender-console-1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {RAIL_GATE,RAIL_PANEL,RAIL_END,RAIL_PIERS,RAIL_WAGONS,RAIL_TOWERS,makeRailGate,railCollisionParts} from './m19bis-rail-plan.js';
import {metricUvs} from './m19bis-front-materials.js';
import {height} from './m19bis-layout.js?v=cretes-1';

const phase=n=>{const f=Math.sin(47.223+n*19.883)*16433.711;return f-Math.floor(f);};
const lerp=(a,b,t)=>a+(b-a)*t;
const outline=[[-.36,-.5],[.36,-.5],[.5,-.32],[.5,.32],[.35,.5],[-.35,.5],[-.5,.30],[-.5,-.30]];
function shell(T,x,z,rings,seed=0){
 const p=[],ix=[],uv=[];
 for(const [j,[y,w,d,dx=0,dz=0,wreck=0]] of rings.entries())for(const [i,[u,v]] of outline.entries()){
  const jit=wreck*(phase(i+j*11+seed)-.5);
  p.push(x+u*w+dx+jit,y+jit*.69,z+v*d+dz+jit*.71);uv.push(i/8,j/3);
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8;ix.push(a,a+8,b,b,a+8,b+8);}
 for(let i=1;i<7;i++){const k=(rings.length-1)*8;ix.push(k,k+i+1,k+i);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
function cablePoints(a,b,slack,count){
 return Array.from({length:count+1},(_,i)=>{const u=i/count;return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)-4*slack*u*(1-u),lerp(a[2],b[2],u)];});
}
function screen(T,tag,messages){
 const cv=document.createElement('canvas');cv.width=256;cv.height=128;
 const c=cv.getContext('2d');c.fillStyle='#102029';c.fillRect(0,0,256,128);
 c.strokeStyle='#4b9db6';c.strokeRect(5,5,246,118);c.fillStyle='#97ddf3';
 c.font='bold 21px monospace';c.fillText(tag,15,34);c.fillStyle='#78adbf';c.font='15px monospace';
 messages.forEach((s,i)=>c.fillText(s,15,62+i*24));
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:tex,toneMapped:false});
}
export function buildRail(T,root,M,surfaces,{low=false,consoles=null}={}){
 const group=new T.Group();group.name='19 bis / 03 Checkpoint ferroviaire';root.add(group);
 const ash=surfaces.burnt,railConcrete=surfaces.bunker,railPlate=surfaces.plate;
 const optics=new T.MeshPhysicalMaterial({color:0x273242,metalness:.20,roughness:.27,emissive:0x6a284e,emissiveIntensity:.42});
 const fabric=new T.MeshStandardMaterial({color:0x662840,roughness:.89,side:T.DoubleSide});
 const mats={...M,ash,railConcrete,railRubble:surfaces.rubble,railPlate,optics,fabric};
 const scales={ash:2.5,railConcrete:2.65,railRubble:1.75,railPlate:3.1};
 let batch=new Assembly();
 const add=(g,key,t=null)=>{
  if(scales[key]){
   const w=metricUvs(g,t,scales[key]);batch.add(w,mats[key],null,false);w.dispose();
  } else batch.add(g,mats[key],t,false);
  g.dispose();
 };
 const box=(key,p,d,r=0,c=.095)=>add(Math.min(...d)<.15?new T.BoxGeometry(...d):bevelBox(...d,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?5:7),key);
 const mesh=(key,x,z,rows,seed)=>add(shell(T,x,z,rows,seed),key);
 const cable=(key,a,b,slack,r,segments=6)=>{
  const p=cablePoints(a,b,slack,segments);for(let i=1;i<p.length;i++)rod(key,p[i-1],p[i],r);
 };
 const archZ=RAIL_GATE.z,gateY=height(RAIL_GATE.x,archZ);
 // Twin watch towers: tapered concrete cores, framed recessed glazing and
 // armoured watch decks. Bottom volumes are solid, not pretend doors.
 for(const [i,b] of RAIL_TOWERS.entries()){
  const {x,z,width:w,depth:d,h}=b,y=height(x,z)-.39;
  mesh('railConcrete',x,z,[[y,w,d],[y+h*.64,w*.78,d*.73,.20,.05],[y+h*.81,w*.73,d*.71,.15,-.12],[y+h*.85,w*.99,d*.95,0,-.17],[y+h*.94,w*1.03,d*.99,0,-.22],[y+h,w*1.12,d*1.08,-.10,-.18]],i+90);
  mesh('ash',x,z,[[y+h*.857,w*1.03,d*.99,.03,-.05],[y+h*.93,w*1.09,d*1.04,.04,-.16]],i+93);
  const brow=y+h*.88,face=z+d*.49;
  for(let n=0;n<5;n++){
   const k=x+(n-2)*w*.15;
   box('optics',[k,brow,face+.075],[w*.14,h*.048,.075],0,.027);
   box('iron',[k-w*.075,brow,face+.14],[.09,h*.059,.17],0,.033);
   if(n%2===0)box('rose',[k,brow-.23,face+.135],[w*.08,.080,.035],0,0);
  }
  for(const s of [-1,1]){
   rod('iron',[x+s*w*.41,y+h*.81,z+d*.38],[x+s*w*.52,y+h*.94,z+d*.50],.19,.12);
   rod('railPlate',[x+s*w*.41,y+h*.08,z+d*.39],[x+s*w*.37,y+h*.79,z+d*.39],.29,.17);
   rod('dark',[x+s*w*.38,y+h+.13,z-d*.28],[x+s*w*.42,y+h+2.35,z-d*.30],.09,.025);
   rod('iron',[x+s*w*.52,y+h+.56,z-d*.43],[x+s*w*.52,y+h+.56,z+d*.43],.049);
   for(let j=0;j<5;j++)rod('iron',[x+s*w*.52,y+h+.02,z+d*(j-2)*.214],[x+s*w*.52,y+h+.56,z+d*(j-2)*.214],.047);
  }
  box('dark',[x,y+h*.66,face-1.11],[.74,2.4,.33],0,.07);
  box('rose',[x,y+h*.65,face-.93],[.14,1.37,.095],0,0);
  const lamp=[x+(i?-.75:.85),y+h*.805,face+.52];
  rod('iron',[lamp[0],lamp[1]+.20,lamp[2]-1.12],lamp,.32,.32);
  add(new T.SphereGeometry(.31,8,6),'blue',matrix(lamp));
 }
 // Defensive wall caps and ribbing sit on the same offsets as their solid hulls.
 for(const b of railCollisionParts(height).filter(p=>p.id.startsWith('mur-'))){
  const width=2*b.hx;
  mesh('railConcrete',b.x,b.z,[[b.y,width+.14,2*b.hz],[b.y+b.height*.82,width,2*b.hz*.81],[b.y+b.height,width+.45,2*b.hz*.86]],b.x);
  box('railPlate',[b.x,b.y+b.height-.11,b.z],[width+.48,.24,2.14],0,.13);
  for(let i=0;i<Math.floor(width/3.2);i++){
   const x=b.x-width/2+(i+.5)*3.2;
   rod('railPlate',[x,b.y+.3,b.z+b.hz],[x-.17,b.y+b.height-.27,b.z+b.hz*.78],.155,.10);
  }
 }
 for(const s of [-1,1]){
  const x=RAIL_GATE.x+s*6.08;
  mesh('railConcrete',x,archZ,[[gateY-.27,2.93,2.92],[gateY+6.90,2.18,2.38],[gateY+9.94,2.72,2.78]],2+s);
  rod('railPlate',[x-s*.79,gateY+.16,archZ+1.31],[x-s*.79,gateY+8.22,archZ+1.31],.17);
  rod('rose',[x-s*.64,gateY+4.22,archZ+1.38],[x-s*.64,gateY+7.61,archZ+1.38],.054);
  const fx=x+s*1.12,p=[];
  for(let j=0;j<10;j++){const v=j/9;for(let i=0;i<8;i++){
   const u=i/7-.5;p.push(fx+u*1.84*(1-.18*v),gateY+8.63-5.65*v+.29*(1-2*Math.abs(u))*v,archZ+1.48+(.07+.13*v)*Math.sin(u*19+.27*v));
  }}
  const g=new T.BufferGeometry(),idx=[];
  for(let j=0;j<9;j++)for(let i=0;i<7;i++){const q=j*8+i;idx.push(q,q+1,q+8,q+1,q+9,q+8);}
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(Array(160).fill(0),2));g.computeVertexNormals();add(g,'fabric');
 }
 const gx=RAIL_GATE.x;
 box('railConcrete',[gx,gateY+8.63,archZ],[10.22,1.64,2.55],0,.23);
 box('ash',[gx,gateY+7.78,archZ+.13],[10.62,.31,2.88],0,.10);
 const header=dressRailHeader(T,group,{x:gx,y:gateY,z:archZ,half:RAIL_GATE.half},{box,rod});
 // Elevated broken track on the left. Concrete webs, offset ends and cables
 // sag below the fractured spans, rather than a floating filled deck.
 for(const [i,p] of RAIL_PIERS.entries()){
  const y=height(p.x,p.z)-.37,top=y+p.top;
  mesh('railConcrete',p.x,p.z,[[y,p.sx,p.sz,0,0,.28],[y+(p.top*.58),p.sx*.70,p.sz*.76,-.38,-.1,.35],[top,p.sx*.84,p.sz*.89,.13,-.30,1.13]],i+95);
  for(let j=0;j<5;j++){
   const x=p.x+(j-2)*p.sx*.15;
   rod('railPlate',[x,top-1.05,p.z+.05],[x+phase(j+i)*.44,top+.57+phase(j+13)*.83,p.z+.40],.048,.030);
  }
  if(i<RAIL_PIERS.length-1){
   const q=RAIL_PIERS[i+1],qt=height(q.x,q.z)+q.top-.37,L=(i===2?.37:i===1?.71:.97);
   const from=[p.x,top+.2,p.z+1.78],to=[lerp(p.x,q.x,L),lerp(top,qt,L)+.25,lerp(p.z,q.z,L)+1.78];
   const sy=(from[1]+to[1])*.5,sz=(from[2]+to[2])*.5,sx=(from[0]+to[0])*.5,span=Math.hypot(to[0]-from[0],to[2]-from[2]),rot=Math.atan2(to[0]-from[0],to[2]-from[2]);
   rod('railPlate',from,to,.38,.29);
   mesh('railConcrete',sx,sz,[[sy-.44,5.6,span,0,0,.74],[sy+.76,5.44,span,.17,0,.92]],i+48);
   for(const s of [-1,1]){
    rod('railPlate',[from[0]+s*1.83,sy-.33,from[2]],[to[0]+s*1.83,sy-.33,to[2]],.145);
    box('dark',[sx+s*2.35,sy+.80,sz],[.29,.40,span*.96],rot,.08);
    for(let k=0;k<4;k++){
     const a=[from[0]+s*(2.03+k*.09),sy-.42,lerp(from[2],to[2],.22)],b=[to[0]+s*(1.71+k*.16),sy-.48+(k%2)*.3,lerp(from[2],to[2],.94)];
     cable('ash',a,b,1.06+k*.38,.026+(k%2)*.014,low?5:8);
    }
    for(let j=0;j<4;j++)box('blue',[sx+s*2.76,sy-.27,sz+(j-1.5)*span*.18],[.073,.089,span*.123],0,0);
   }
  }
 }
 // Keep the walk-through ends and park each broken side door clear of the opening.
 const wagonFits=[];
 for(const [i,w] of RAIL_WAGONS.entries()){
  const {x,z,width,length,slant}=w,y=height(x,z),half=length/2;
  for(let j=0;j<6;j++){
   const pz=z+((j+.5)/6-.5)*length;
   box(j%4===0?'railPlate':'ash',[x,y+.040,pz],[width-.03,.15,length/6-.045],0,.030);
   for(const s of [-1,1])box('iron',[x+s*width*.38,y+.13,pz],[.078,.025,length/6-.055],0,0);
  }
  for(const s of [-1,1]){
   const vx=x+s*width*.49;
   for(let j=0;j<7;j++){
    const zz=z+(j-3)*length*.139;
    if(s===-1&&j===3)continue;
    box('rust',[vx,y+.39,zz],[.22,.63,length*.13],0,.067);
    rod('ash',[vx,y+.51,zz-.31],[vx-s*.21,y+2.50,zz-.18],.119,.10);
    if((j+2*i)%3===0)box('rose',[vx+s*.13,y+1.70,zz-.15],[.046,.072,.46],0,0);
    if(s===1||j<2)box('railPlate',[vx-s*.067,y+1.34,zz+.31],[.128,.76,length*.072],0,.043);
   }
   box('railPlate',[vx-s*.19,y+2.41,z],[.36,.18,length*.98],0,.075);
  }
  for(let j=0;j<5;j++){
   const zz=z+(j-2)*length*.183;
   mesh(j%2?'ash':'railPlate',x,zz,[[y+2.46,width*.95,length*.187,0,0,.27],[y+2.70,width*.77,length*.173,slant*.19,0,.32]],j+i*8);
   rod('iron',[x-width*.44,y+2.35,zz],[x+width*.44,y+2.43,zz],.051);
  }
  rod('iron',[x-width*.5,y+.28,z+half],[x-width*.5,y+2.35,z+half],.12);
  rod('iron',[x+width*.5,y+.26,z+half],[x+width*.48,y+2.33,z+half],.12);
  wagonFits.push(fitRailWagon(w,y,{box,rod}));
 }
 // Rail cut, wire fence and braided cable troughs along the shoulders.
 for(const side of [-1,1]){
  const x=side<0?-14.7:29.1,z0=side<0?-151.8:-151.0;
  for(let i=0;i<6;i++){
   const z=z0-i*4.85,y=height(x,z);
   rod('railPlate',[x,y-.3,z],[x+side*.35,y+2.40,z],.086,.060);
   rod('iron',[x+side*.35,y+2.36,z],[x+side*.61,y+2.72,z],.053,.040);
   if(i<5){
    const zz=z-4.85,y2=height(x,zz),a=[x,y+.38,z],b=[x+side*.35,y2+2.36,zz];
    for(let k=0;k<4;k++){
     const v=k/4;
     cable('ash',[x+side*v*.32,y+.35+v*1.93,z],[x+side*v*.32,y2+.35+v*1.93,zz],.10,.020,4);
    }
    for(let n=0;n<6;n++){
     const d=n/6;
     rod('iron',[x+side*.10,lerp(a[1],y2+.38,d),lerp(z,zz,d)],[x+side*.30,lerp(y+2.20,b[1],Math.min(1,d+.32)),lerp(z,zz,Math.min(1,d+.32))],.012);
    }
   }
  }
 }
 for(const [x,z,z1] of [[-5.3,-151,-169],[18.8,-153,-174]]){
  for(let j=0;j<4;j++){
   let last=null;
   for(let i=0;i<9;i++){
    const zz=lerp(z,z1,i/8),xx=x+j*.18+Math.sin(zz*.36+j*.47)*.44;
    const q=[xx,height(xx,zz)+.09+(j%2)*.034,zz];
    if(last){rod('ash',last,q,.072-j*.009);if(i%3===0&&j===0)rod('blue',[last[0],last[1]+.063,last[2]],[q[0],q[1]+.063,q[2]],.022);}
    last=q;
   }
  }
 }
 // Clutter is limited to the shoulders and matched to the palette from zone 02.
 for(let i=0;i<(low?105:158);i++){
  const z=-149-phase(i*7+1)*42,x=-36+phase(i*7+2)*72;
  if((x>1&&x<17)||RAIL_WAGONS.some(w=>Math.abs(x-w.x)<w.width+1&&Math.abs(z-w.z)<w.length*.66))continue;
  const y=height(x,z),k=.16+phase(i*7+3)*1.16;
  mesh(i%5?'railRubble':'ash',x,z,[[y-.21,k*(1.35+phase(i)*1.2),k*1.66,0,0,.22],[y+k*.31,k*1.19,k*.64,-.10,.14,.35]],i+37);
 }
 const control=buildRailControl(T,group,RAIL_PANEL,height,{box,rod,cable,model:consoles?.rail});
 {
  const x=RAIL_END.x+1.85,z=RAIL_END.z,y=height(x,z);
  box('ash',[x,y+.58,z],[.64,1.18,.72],0,.14);
  box('railPlate',[x,y+1.23,z],[1.02,.27,.87],0,.09);
  box('rose',[x,y+.64,z+.39],[.085,.27,.022],0,0);
  const monitor=new T.Mesh(new T.PlaneGeometry(.76,.38),screen(T,'ATELIER 04',['SORTIE CITADELLE','PASSAGE AUTORISÉ']));
  monitor.position.set(x,y+1.38,z+.23);monitor.rotation.x=-.48;group.add(monitor);
  cable('ash',[x+.24,y+.28,z-.3],[x+1.73,y+.17,z-1.98],.22,.041);
 }
 batch.build(group);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const modelBatches=batch.meshes.length;
 const doors=[];
 for(const side of [-1,1]){
  batch=new Assembly();const leaf=new T.Group();leaf.name='03 / vantail motorisé';group.add(leaf);
  const w=RAIL_GATE.half,H=RAIL_GATE.height;
  box('ash',[0,H*.5,0],[w-.06,H,.56],0,.16);
  for(let i=0;i<5;i++){
   const x=(i-2)*w*.19;
   box(i%2?'railPlate':'iron',[x,H*.5,.34],[.23,H-.17,.17],0,.057);
   box('railPlate',[x-.14,H*.21,.38],[.55,.19,.16],0,.047);
  }
  rod('railPlate',[-side*(w*.48),H*.2,.36],[side*(w*.44),H*.77,.39],.17);
  for(const y of [H*.14,H*.88])box('railPlate',[0,y,.31],[w-.09,.29,.145],0,.067);
  box('rose',[-side*w*.43,H*.48,.509],[.09,2.6,.062],0,0);
  batch.build(leaf);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
  doors.push(leaf);
 }
 // Starts at its authored position even before the first campaign update.
 const sync=gate=>{for(const [i,v] of gate.leaves.entries())doors[i].position.set(v.x,v.y,v.z);control.update(gate);header.sync(gate.snapshot());};
 sync(makeRailGate(height));
 const beamCanvas=document.createElement('canvas');beamCanvas.width=64;beamCanvas.height=128;const c=beamCanvas.getContext('2d');
 for(let y=0;y<128;y++){const r=4+y*.21,g=c.createLinearGradient(32-r,0,32+r,0);g.addColorStop(0,'rgba(140,193,245,0)');g.addColorStop(.5,`rgba(182,222,255,${.62*(1-y/128)})`);g.addColorStop(1,'rgba(140,193,245,0)');c.fillStyle=g;c.fillRect(32-r,y,2*r,1);}
 const beamTex=new T.CanvasTexture(beamCanvas);
 for(const [i,b] of RAIL_TOWERS.entries()){
  const src=new T.Vector3(b.x+(i?-.75:.85),height(b.x,b.z)-.39+b.h*.805,b.z+b.depth*.49+.52);
  const to=new T.Vector3(b.x+(i?-9:9),gateY+.25,b.z+16);
  const delta=src.clone().sub(to);
  const beam=new T.Mesh(new T.PlaneGeometry(7.5,delta.length()),new T.MeshBasicMaterial({map:beamTex,transparent:true,opacity:.76,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  beam.position.copy(src).lerp(to,.5);beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());group.add(beam);
 }
 return {sync,
  stats:()=>({sourceConcept:3,header:header.stats(),control:control.stats(),towers:RAIL_TOWERS.length,accessibleWagons:RAIL_WAGONS.length,wagonFits,piers:RAIL_PIERS.length,batches:modelBatches})};
}
