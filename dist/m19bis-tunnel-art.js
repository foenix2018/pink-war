import {addTunnelExtraction,extractionSpeed} from './m19bis-tunnel-vent.js';
import {staggeredDeckPanels} from './m19bis-deck-layout-art.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {addTunnelCells} from './m19bis-tunnel-cells-art.js';
import {LIFT_DECKS} from './m19bis-lift-plan.js';
import {metricUvs} from './m19bis-front-materials.js';
import {approvedRec04Vertices} from './rec04-approved-mesh.js';
import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {TUNNEL_DECKS,TUNNEL_SHELL,TUNNEL_Y,TUNNEL_CEILING,TUNNEL_GATE,TUNNEL_PANEL,TUNNEL_END,FAN_SITES} from './m19bis-tunnel-plan.js';

const tau=Math.PI*2;
export function tunnelPanelSignal({open,started}){
 return open?'PASSAGE LIBRE':started?'PURGE EN COURS':'VEILLE / PORTE FERMÉE';
}

const rand=i=>{const n=Math.sin(38.33+i*73.26)*64933.32;return n-Math.floor(n);};
const lerp=(a,b,t)=>a+(b-a)*t;
function mistMap(T){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d');c.globalCompositeOperation='lighter';
 for(let i=0;i<34;i++){
  const x=27+rand(i*4)*74,y=38+rand(i*4+1)*52,r=8+rand(i*4+3)*21,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.09)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 return new T.CanvasTexture(cv);
}
function monitor(T,title){
 const cv=document.createElement('canvas');cv.width=384;cv.height=192;const c=cv.getContext('2d');
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:t,toneMapped:false});
 let previous='';
 return {mat,set(label,hint,active=false){
  if(label===previous)return;
  previous=label;
  c.fillStyle='#102029';c.fillRect(0,0,384,192);
  c.strokeStyle='#48616c';c.strokeRect(7,7,370,178);
  c.fillStyle='#b9defa';c.font='bold 24px monospace';c.fillText(title,22,48);
  c.fillStyle=active?'#a4f0d7':'#ffbd82';c.fillRect(23,71,6,32);
  c.font='bold 21px monospace';c.fillText(label,43,95);
  c.fillStyle='#aac7cf';c.font='16px monospace';c.fillText(hint,22,147);
  t.needsUpdate=true;
 }};
}
export function buildTunnel(T,scene,M,surfaces,{low=false}={}){
 const root=new T.Group();root.name='19 bis / 06 Les Entrailles';root.visible=false;scene.add(root);
 const roof=new T.Group();roof.name='06 / voûte démontable en coupe';root.add(roof);
 const dark=new T.MeshStandardMaterial({color:0x202731,metalness:.20,roughness:.80});
 const damp=new T.MeshPhysicalMaterial({color:0x394251,metalness:.42,roughness:.32,clearcoat:.65,clearcoatRoughness:.29});
 const red=new T.MeshBasicMaterial({color:0xf954a4,toneMapped:false});
 const dimBlue=new T.MeshBasicMaterial({color:0x8dd5fe,toneMapped:false});
 const pumpPaint=new T.MeshStandardMaterial({color:0x426e69,roughness:.65,metalness:.43});
 const cellFloor=new T.MeshStandardMaterial({color:0x37434a,metalness:.25,roughness:.71});
 const benchSteel=new T.MeshStandardMaterial({color:0x778389,metalness:.46,roughness:.48});
 const workWhite=new T.MeshBasicMaterial({color:0xdef2f2,toneMapped:false});
 const jacket=new T.MeshStandardMaterial({color:0x555d64,metalness:.59,roughness:.55});
 const jacketDark=new T.MeshStandardMaterial({color:0x454c54,metalness:.57,roughness:.61});
 const mats={...M,jacket,jacketDark,pumpPaint,workWhite,cellFloor,benchSteel,dark,tread:surfaces.treads.service,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,castShadow:surfaces.castShadow,damp,red,dimBlue};
 const scales={tread:1.18,steel:3.64,coal:3.0,concrete:3.76,castShadow:3.0};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(scales[key]){const u=metricUvs(g,t,scales[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,dim,r=0,c=.08)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[0,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?19:28),key,matrix([x,y,z],rot));
 const y=TUNNEL_Y,h=TUNNEL_CEILING;
 // Dense load-bearing shell with actual cutouts at its two maintenance cells.
 for(const [di,p] of TUNNEL_DECKS.entries()){
  box(di>1?'cellFloor':'coal',[p.x,y-.18,p.z],[p.hx*2-.026,.36,p.hz*2-.025],0,.092);
  const sheets=staggeredDeckPanels(p.hx*2-.037,p.hz*2-.031,{laneWidth:di>1?1.32:1.55,span:di>1?2.45:3.26,phase:di*13+1});
  for(const q of sheets){
   const x=p.x+q.x,z=p.z+q.z,joint=di>1?.018:.023;
   box(di>1?'cellFloor':'tread',[x,y-.014,z],[q.w-joint,.050,q.d-joint],0,0);
   if(di<2&&Math.abs(q.x)>p.hx-1.6&&q.k%3===0)box('iron',[x,y+.018,z],[q.w-.14,.027,.41],0,0);
  }
  for(const s of di>1?[]:[-1,1]){
   const x=p.x+s*(p.hx-.46);
   rod('dark',[x,y+.039,p.z-p.hz+.13],[x,y+.039,p.z+p.hz-.12],.049);
   for(let z=p.z-p.hz+.51;z<p.z+p.hz;z+=.42)box('iron',[x,y+.032,z],[.55,.026,.067],0,0);
  }
 }
 for(const [i,p] of TUNNEL_SHELL.entries()){
  box(i%2?'concrete':'castShadow',[p.x,(y+h)*.5,p.z],[p.w,h-y,p.d],0,.16);
  const long=p.d>p.w,steps=Math.max(1,Math.floor((long?p.d:p.w)/2.45));
  for(let k=0;k<steps;k++){
   const u=(k+.5)/steps-.5, x=p.x+(long?0:u*p.w),z=p.z+(long?u*p.d:0);
   box('steel',[x,y+1.01,z],[long?p.w+.26:Math.min(2.24,p.w),1.89,long?Math.min(2.15,p.d):p.d+.25],0,.13);
   if(long&&k%2===0)for(const d of [-1,1])box('coal',[x+d*(p.w*.55+.08),y+3.68,z],[.15,3.8,1.39],0,.054);
  }
 }
 // Repeated octagonal portals cast strong silhouettes. Each bearing face leaves a genuine walkable opening.
 const oct=[[-5.66,0],[-5.66,4.85],[-4.53,7.99],[4.51,7.99],[5.68,4.85],[5.68,0]];
 for(const [j,z] of [-305.65,-309.27,-313.55,-319.24,-325.92,-329.96,-334.66,-341.44,-347.15].entries()){
  const x=j<6?27.61:28.27;
  for(let i=1;i<oct.length;i++){
   const a=[x+oct[i-1][0],y+oct[i-1][1],z],b=[x+oct[i][0],y+oct[i][1],z];
   rod('steel',a,b,.205);
   rod('dark',[a[0],a[1],z-.43],[b[0],b[1],z-.43],.184);
   if(i===2||i===4){
    const t=.43,xx=lerp(a[0],b[0],t),yy=lerp(a[1],b[1],t);
    rod(j%3?'red':'dimBlue',[xx-.12,yy-.30,z+.04],[xx+.12,yy+.31,z+.04],.045);
   }
  }
  for(const s of [-1,1]){
   const xx=x+s*5.56;
   box('steel',[xx,y+.28,z],[.96,.55,.88],0,.11);
   box('dark',[xx,y+4.43,z],[.62,1.65,.79],0,.095);
   for(let k=0;k<3;k++)rod('iron',[xx,y+.62+k*.22,z+.28],[xx,y+.62+k*.22,z+.53],.047);
  }
 }
 // Long insulated pipe, elbows and flanges. The lower support cables stop
 // before each cell entrance, so the detours aren't blocked by decorator props.
 const pipe=(chain,r,key,phase=0)=>{
  for(let i=1;i<chain.length;i++){
   const a=chain[i-1],b=chain[i],s=r*(1-(i%3)*.035);
   rod(key==='jacket'&&[3,6].includes(i)?'jacketDark':key,a,b,s);
   const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis),o=new T.Euler().setFromQuaternion(q);
   const p=(u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
   for(const t of [.09,.78]){const at=p(t);ring(key==='jacket'?'jacketDark':i%3?'iron':'steel',s+.039,.080,...at,[o.x,o.y,o.z]);}
   if(key==='jacket'){
    const seam=p(.42);ring('jacketDark',s+.009,.016,...seam,[o.x,o.y,o.z]);
    rod('jacketDark',[a[0]+s*.91,a[1]+s*.31,a[2]],[b[0]+s*.91,b[1]+s*.31,b[2]],.025);
   }
   if(phase===1&&i%2===0)rod('red',[a[0]+s*.68,a[1]-s*.61,a[2]],[b[0]+s*.68,b[1]-s*.61,b[2]],.025);
  }
 };
 pipe([[22.88,.18,-305],[22.87,.18,-310.6],[22.79,.21,-316.0],[23.10,1.15,-318.60],[23.46,2.38,-322.7],[23.52,2.39,-329],[23.64,2.33,-335.7],[23.64,2.29,-343.9],[21.5,2.44,-346.1]],1.18,'jacket',1);
 pipe([[31.87,3.57,-305],[31.87,3.68,-312.5],[32.15,3.7,-320],[32.14,3.31,-328.75],[31.97,3.55,-337],[31.97,3.55,-346]],.54,'coal',1);
 for(const [i,[z0,z1]] of [[-305.9,-311.1],[-318.95,-327.19],[-333.0,-341.82]].entries()){
  for(let j=0;j<4;j++){
   const terminal=[32.76+j*.17,y+.68+j*.09,z1];
   const route=[[32.62+j*.17,y+.52+j*.085,z0],[32.59+j*.16,y+.43+j*.085,(z0+z1)/2],terminal];
   // The last bundle feeds the wall north of the lower lift opening.
   if(i===2)route.push([33.75,terminal[1],z1+.19]);
   pipe(route,.075+j*.019,'coal',i%2);
  }
 }
 for(let i=0;i<7;i++){
  const z=-307-i*5.73;
  for(let k=0;k<3;k++){
   const x=23.76+k*.36;
   const a=[x,4.38,z+.77],b=[x-.14,4.0-rand(k*5+i)*.38,z-1.42],c=[x-.52,4.49,z-3.78];
   rod('coal',a,b,.074-k*.012);rod('coal',b,c,.074-k*.012);
  }
  box('dark',[24.1,4.55,z-1.45],[1.68,.22,.38],0,.053);
 }
 addTunnelCells({box,rod,ring,y});
 // Keep just two short-range practicals for the rooms. Neutral light
 // exposes the equipment silhouette against the colder gallery.
 for(const [i,p] of TUNNEL_DECKS.slice(2).entries()){
  const glow=new T.PointLight(i?0xcde6ef:0xddede9,i?24:17,low?5.8:7.5,1.55);
  glow.position.set(p.x,y+3.1,p.z);root.add(glow);

 }
 const displays=[];
 for(const [i,p] of [TUNNEL_PANEL,TUNNEL_END].entries()){
  const x=p.x+(i?.93:1.23),z=p.z+(i?1.6:0);
  box('coal',[x,y+.10,z],[.70,.20,.66],0,.055);
  box('steel',[x,y+.61,z],[.63,1.02,.58],0,.095);
  box('dark',[x-.33,y+.62,z],[.045,.68,.41],0,0);
  for(let row=0;row<5;row++)box('iron',[x-.359,y+.41+row*.082,z],[.028,.034,.32],0,0);
  box('iron',[x,y+1.16,z],[.91,.22,.69],0,.075);
  const screen=new T.Group();screen.position.set(x,y+1.33,z+.275);screen.rotation.x=-.48;root.add(screen);
  const bezel=new T.Mesh(bevelBox(.81,.43,.076,.028,1),mats.dark);screen.add(bezel);
  const display=monitor(T,i?'QUAI INFÉRIEUR':'VENTILATION 06');
  const m=new T.Mesh(new T.PlaneGeometry(.74,.36),display.mat);m.position.z=.041;screen.add(m);
  displays.push(display);
  const cableX=33.69,cableZ=i?-342.20:z-.28;
  if(i){
   rod('dark',[x+.25,y+.45,z+.28],[x+.25,y+.45,cableZ],.041);
  }
  rod('dark',[x+.25,y+.45,i?cableZ:z-.28],[cableX,y+.45,cableZ],.045);
  rod('dark',[cableX,y+.45,cableZ],[cableX,y+3.11,cableZ],.045);
  for(const sh of [.84,1.64,2.50])box('iron',[cableX,y+sh,cableZ],[.115,.11,.13],0,0);
 }
 displays[1].set('ASCENSEUR','ACCÈS AU QUAI BAS',true);
 displays[0].set(tunnelPanelSignal({}),'F / LANCER LA PURGE');
 // A flush steel sill spans the overlap between the real tunnel and lift decks.
 const bottomDeck=LIFT_DECKS[0],walkEdge=TUNNEL_DECKS[1].x+TUNNEL_DECKS[1].hx;
 const joint=(walkEdge+bottomDeck.x-bottomDeck.hx)/2;
 box('benchSteel',[joint,y+.023,bottomDeck.z],[.49,.019,4.00],0,0);
 for(const s of [-1,1])for(let j=0;j<5;j++)
  box('dark',[joint+s*.187,y+.035,bottomDeck.z+(j-2)*.85],[.049,.009,.054],0,0);
 // Overhead fan wells are visible from the floor. The loft roof has a cutaway-only control.
 const fanRoot=[];
 for(const p of FAN_SITES){
  const {x,z,r}=p;
  ring('steel',r,.17,x,h-.18,z,[-Math.PI/2,0,0]);ring('dimBlue',r*.89,.058,x,h-.18,z,[-Math.PI/2,0,0]);
  ring('iron',r*.34,.090,x,h-.25,z,[-Math.PI/2,0,0]);
  const rotor=new T.Group();rotor.position.set(x,h-.16,z);roof.add(rotor);
  const a=new Assembly();
  for(let j=0;j<8;j++){
   const theta=j/8*tau,c=Math.cos(theta),s=Math.sin(theta);
   a.add(bevelBox(r*.84,.092,r*.31,.039,1),mats.steel,matrix([r*.55*c,-.048,r*.55*s],[0,-theta-.22,0]),false);
  }
  a.build(rotor);for(const q of a.items)q.geometry.dispose();a.items.length=0;fanRoot.push(rotor);
 }
 const extraction=addTunnelExtraction(T,root,{add,box,rod,ring,mats,low});
 // Reuse the gallery lighting budget: the first practical now illuminates the extraction bank.
 const gate=TUNNEL_GATE;
 // The moving door disappears inside a real pocket instead of the visible header.
 for(const s of [-1,1]){
  const x=gate.x+s*(gate.half+.28);
  box('coal',[x,y+3.08,gate.z],[1.13,6.16,1.30],0,.11);
  for(const face of [-1,1]){
   box('benchSteel',[x-s*.23,y+2.71,gate.z+face*.45],[.16,5.38,.19],0,.024);
   box('dark',[x+s*.19,y+2.85,gate.z+face*.66],[.36,5.44,.11],0,.035);
   for(const v of [.32,1.23,4.14,5.19])
    rod('iron',[x+s*.19,y+v,gate.z+face*.70],[x+s*.19,y+v,gate.z+face*.79],.063);
  }
 }
 for(const face of [-1,1]){
  box('coal',[gate.x,y+(gate.height+gate.travel+gate.height)/2+.035,gate.z+face*.49],
   [gate.half*2+1.62,gate.travel+.03,.22],0,.12);
  box('benchSteel',[gate.x,y+gate.height+.20,gate.z+face*.65],[gate.half*2+1.13,.32,.19],0,.07);
 }
 const lamp=new T.MeshStandardMaterial({color:0xd6d6d6,emissive:0xffae65,emissiveIntensity:.85,roughness:.43});
 const indicator=new T.Mesh(bevelBox(1.48,.125,.071,.024,1),lamp);
 indicator.position.set(gate.x,y+gate.height+.31,gate.z+.765);root.add(indicator);
 batch.build(root);const count=batch.meshes.length;for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const leaf=new T.Group();leaf.name='06 / porte blindée mobile';leaf.position.set(gate.x,y,gate.z);root.add(leaf);
 batch=new Assembly();
 box('coal',[0,gate.height*.5,0],[gate.half*2-.05,gate.height,.57],0,.20);
 for(const s of [-1,1]){
  box('steel',[s*gate.half*.44,gate.height*.5,.34],[gate.half*.87,gate.height-.39,.20],0,.22);
  rod('iron',[s*.49,.28,.46],[s*1.14,gate.height-.29,.46],.15);
  box('red',[s*2.39,gate.height*.51,.46],[1.04,.092,.062],s*.06,0);
 }
 batch.build(leaf);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;

 batch=new Assembly();
 for(const p of TUNNEL_DECKS){
  box('coal',[p.x,h+.25,p.z],[p.hx*2+.28,.62,p.hz*2+.20],0,.17);
  for(let z=p.z-p.hz+1.05;z<p.z+p.hz;z+=3.20)rod('steel',[p.x-p.hx,h-.10,z],[p.x+p.hx,h-.10,z],.086);
 }
 batch.build(roof);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const mood=mistMap(T),fog=[];
 for(let i=0;i<(low?9:17);i++){
  const x=22.0+rand(i*6)*10.77,z=-307-rand(i*6+2)*37.5;
  const item=new T.Sprite(new T.SpriteMaterial({map:mood,color:i%3===0?0xc287a7:0x8ea1bd,transparent:true,opacity:.48,depthWrite:false}));
  root.add(item);fog.push({x,z,item,phase:rand(i)*tau});
 }
 const puddles=[];
 const moisture=document.createElement('canvas');moisture.width=moisture.height=64;
 const wet=moisture.getContext('2d'),pixels=wet.createImageData(64,64);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const u=(i-31.5)/31.5,v=(j-31.5)/31.5,r=Math.hypot(u,v),a=Math.atan2(v,u);
  const contour=.78+.10*Math.sin(3*a+.8)+.065*Math.cos(5*a+.23)+.041*Math.sin(8*a);
  const fade=Math.max(0,Math.min(1,(contour-r)/.19));
  const k=4*(i+j*64),f=Math.round(249*fade*fade*(3-2*fade));
  pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=f;pixels.data[k+3]=255;
 }
 wet.putImageData(pixels,0,0);
 const feather=new T.CanvasTexture(moisture);
 for(let i=0;i<16;i++){
  const x=23.0+rand(i*4+13)*8.9,z=-308-rand(i*4+14)*37,r=.54+rand(i*7)*.98;
  const m=new T.Mesh(new T.PlaneGeometry(2*r,1.9*r),new T.MeshPhysicalMaterial({
   color:0x333e4b,metalness:.27,roughness:.37,clearcoat:.70,emissive:i%4===0?0x562b50:0x293f4d,
   emissiveIntensity:.13,transparent:true,opacity:.43,alphaMap:feather,depthWrite:false
  }));
  m.position.set(x,y+.037+i*.0005,z);m.rotation.set(-Math.PI/2,0,i*1.63);m.scale.y=.39+rand(i)*.56;root.add(m);puddles.push(m);
 }
 const scout=buildCampaignRecMesh(T,root,{x:26.3,y:.1,z:-318.3,scale:.98},approvedRec04Vertices(),{name:'ORDRE / REC-04 de maintenance',skin:0x515466,accent:0xff609d,spinPivot:[0,1.40,-.34],headPivot:[0,1.43,.31],independentHead:true});
 for(const [i,z] of [-309.4,-321.7,-335.2].entries()){
  if(low&&i===1)continue;
  const lamp=new T.PointLight(i===0?0xd4e7fd:i===1?0x608ed6:0xb53f79,i===0?22:14.4,i===0?10.2:11.8,1.6);
  lamp.position.set(i===0?24.75:i===1?31.2:23.9,i===0?2.45:y+3.3,z);root.add(lamp);
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:6,accessibleCells:2,ventilators:FAN_SITES.length,wallExtraction:extraction.length,patrols:1,batches:count}),
  update(time,state,{near=true,cutaway=false}={}){
   root.visible=near;roof.visible=!cutaway;if(!near)return;
   const t=reduced?.matches?1:time,k=state.position;
   leaf.position.y=y+k*gate.travel;
   const label=tunnelPanelSignal(state);
   displays[0].set(label,state.open?'REJOINDRE LE QUAI':state.started?'CYCLE AUTOMATIQUE':'F / LANCER LA PURGE',state.open);
   lamp.emissive.setHex(state.open?0x84e9cb:0xffae65);
   lamp.emissiveIntensity=state.started&&!state.open?.62+.23*Math.sin(t*7):.8;
   for(const [i,o] of fanRoot.entries())o.rotation.y=(i%2?-1:1)*(.77*t+1.29*k);
   for(const [i,rotor] of extraction.entries())rotor.rotation.x=extractionSpeed(t,k,i);
   scout.root.position.set(26.8+1.7*Math.sin(t*.40),-.05+.15*Math.sin(t*1.9),-319.2+Math.cos(t*.32)*3.25);
   scout.root.rotation.y=Math.PI+Math.sin(t*.38)*.81;scout.rotate.rotation.y=t*1.26;
   for(const p of fog){
    const u=.5+.5*Math.sin(t*.56+p.phase);p.item.position.set(p.x+1.12*u,y+.37+.31*u,p.z+.78*u);
    p.item.scale.set(3.9+u*3.1,1.40+u*.48,1);p.item.material.opacity=(.54-k*.18)*u;
   }
   for(const [i,o] of puddles.entries())o.material.emissiveIntensity=.20+.22*Math.max(0,Math.sin(t*.70+i*.53));
  }};
}
