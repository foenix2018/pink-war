import {paintRetroCinema,retroFrame} from './refuge-retro-cinema.js?v=26';
import {DOTO_CANVAS} from './doto-canvas.js';
import {bevelBox,limb,merge} from './geo.js';

export const LOUNGE_TV_STATION=Object.freeze({
 id:'lounge-tv',name:'Télévision AEGIS',action:'Utiliser la télévision',room:'lounge',
 x:-22.85,z:30.25,y:-4.6,elevation:-4.6,radius:1.5
});
export const LOUNGE_TV_CHANNELS=Object.freeze([
 Object.freeze({id:'cinema',title:'Vesper Cinéma · boucle rétro',strap:'ARCHIVES CINÉMATOGRAPHIQUES',accent:'#e9be87'}),
 Object.freeze({id:'journal',title:'Le journal de Vesper',strap:'BULLETIN DU REFUGE',accent:'#ff8bc4'}),
 Object.freeze({id:'reseau',title:'Réseau AEGIS',strap:'LIAISONS ET REPLIS',accent:'#77e1e1'}),
 Object.freeze({id:'archives',title:'Archives du refuge',strap:'MÉMOIRE DE VESPER',accent:'#e9be87'})
]);
export const APARTMENT_TV_WALL=Object.freeze({x:2.741,y:0,z:-1.45,yaw:-Math.PI/2});
const WALL=Object.freeze({x:-22.85,y:-4.6,z:28.644});
export const AEGIS_TV_HARDWARE=Object.freeze({
 apartment:Object.freeze({name:'Salon / Monolithe M‑06',width:1.752,y:1.631,z:.194,button:Object.freeze([.717,1.103,.210])}),
 lounge:Object.freeze({name:'Salle de repos / Récepteur AEGIS R‑12',width:1.625,y:1.655,z:.263,button:Object.freeze([.758,1.112,.295])})
});
export function tvControlPoint(wall=WALL,variant='lounge'){
 const [u,v,w]=AEGIS_TV_HARDWARE[variant==='apartment'?'apartment':'lounge'].button,angle=wall.yaw||0;
 return {x:wall.x+Math.cos(angle)*u+Math.sin(angle)*w,y:wall.y+v,z:wall.z-Math.sin(angle)*u+Math.cos(angle)*w,absoluteAudioY:true};
}
const localDistance=11.4;
const clampChannel=n=>((n%LOUNGE_TV_CHANNELS.length)+LOUNGE_TV_CHANNELS.length)%LOUNGE_TV_CHANNELS.length;
const defaultCanvas=()=>document.createElement('canvas');

function paintBroadcast(ctx,width,height,n,time,bulletin){
 const channel=LOUNGE_TV_CHANNELS[n+1],acc=channel.accent,scale=width/512;
 ctx.setTransform(scale,0,0,scale,0,0);
 const w=512,h=height/scale,frame=Math.floor(time*5);
 ctx.fillStyle='#061322';ctx.fillRect(0,0,w,h);
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1b243b');g.addColorStop(.8,'#09101e');g.addColorStop(1,'#111a30');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 const line=(points,c,thickness=1)=>{ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.lineWidth=thickness;ctx.strokeStyle=c;ctx.stroke();};
 // Original offline visuals. No media request, decoder or audio autoplay.
 for(let y=42;y<218;y+=22)line([[16,y],[496,y]],'#a7b3db19');
 for(let x=24;x<500;x+=28)line([[x,37],[x,225]],'#a7b3db16');
 if(n===0){
  const horizon=161;
  for(let i=0;i<26;i++){
   const x=18+i*19,ht=12+((i*37+9)%68),ww=8+((i*15)%10);
   ctx.fillStyle=i%4===0?'#384668':'#24324c';ctx.fillRect(x,horizon-ht,ww,ht+48);
   for(let j=0;j<ht-6;j+=9){ctx.fillStyle=(i+j+frame)%9===0?acc:'#7092a479';ctx.fillRect(x+2,horizon-ht+4+j,2,2);}
  }
  ctx.fillStyle='#122139c9';ctx.fillRect(22,147,468,68);
  ctx.fillStyle=acc;ctx.font='800 16px '+DOTO_CANVAS;ctx.fillText('VESPER / ÉDITION DU SOIR',35,170);
  ctx.fillStyle='#ecf0fa';ctx.font='600 13px '+DOTO_CANVAS;ctx.fillText(bulletin?.tv||'Bulletin intérieur · diffusion du refuge',35,192,450);
 }else if(n===1){
  const pts=[[60,176],[127,103],[225,143],[310,76],[382,134],[450,98]];
  line(pts,'#99f0f3ae',2.4);line([[127,103],[170,68],[310,76],[331,176],[382,134]],'#657ca5',1.5);
  for(const [i,[x,y]] of pts.entries()){
   ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=acc;ctx.fill();
   ctx.fillStyle='#e2f6f7';ctx.font='700 10px '+DOTO_CANVAS;ctx.fillText(['REFUGE','COUR','FORUM','RELAIS','SORTIE','VESPER'][i],x+9,y-9);
  }
  const moving=frame%50/50;ctx.beginPath();ctx.arc(pts[2][0],pts[2][1],7+moving*14,0,Math.PI*2);ctx.lineWidth=1;ctx.strokeStyle='#77e1e181';ctx.stroke();
 }else{
  const topics=[['01','VESPER','Cartes et quartiers'],['02','AEGIS','Journal de la résistance'],['03','QUARTIERS','Inventaire du refuge']];
  for(const [i,[id,title,label]] of topics.entries()){
   const x=22+i*160,y=73;ctx.fillStyle=i===Math.floor((frame%27)/9)?'#51405a':'#273149';ctx.fillRect(x,y,145,116);
   ctx.fillStyle=acc;ctx.font='800 27px '+DOTO_CANVAS;ctx.fillText(id,x+12,y+38);
   ctx.fillStyle='#eaf0fb';ctx.font='800 13px '+DOTO_CANVAS;ctx.fillText(title,x+12,y+69);
   ctx.fillStyle='#b9c9de';ctx.font='500 10px '+DOTO_CANVAS;ctx.fillText(label,x+12,y+89);
   line([[x+12,y+100],[x+128,y+100]],'#7d93ad79');
  }
 }
 ctx.fillStyle='#0a1322';ctx.fillRect(0,0,w,36);ctx.fillRect(0,h-51,w,51);
 ctx.fillStyle=acc;ctx.fillRect(18,12,10,10);ctx.font='800 12px '+DOTO_CANVAS;ctx.fillText(channel.strap,35,21);
 ctx.fillStyle='#dde9f9';ctx.font='800 11px '+DOTO_CANVAS;ctx.fillText('AEGIS TV / 0'+(n+1),414,21);
 ctx.fillStyle='#ecf2fb';ctx.font='800 22px '+DOTO_CANVAS;ctx.fillText(channel.title,20,h-22);
 ctx.fillStyle=acc;ctx.font='700 11px '+DOTO_CANVAS;ctx.fillText('RÉSEAU INTERNE',399,h-20);
 for(let y=37;y<h-51;y+=3){ctx.fillStyle='#06102019';ctx.fillRect(0,y,w,1);}
}
// Silent scripted attract sequence. It shares the existing TV texture and
// cadence, and doesn't launch another game, decoder, iframe or audio graph.
function paintGabReplay(ctx,width,height,t){
 ctx.setTransform(width/256,0,0,height/144,0,0);
 const box=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x|0,y|0,w,h);};
 box(0,0,256,144,'#19152c');box(0,69,256,55,'#252146');
 box(163,19,21,21,'#ee796f');box(160,27,27,8,'#ee796f');
 for(const [j,g] of ['#302d55','#3d3558','#514263'].entries()){
  for(let i=0;i<15;i++){
   const x=(i*22-Math.floor(t*(4+j*5)))%286-5,y=43+(i*29+j*17)%47;
   box(x,y,12+j*4,111-y,g);
   if(i%3===0){box(x+3,y+5,3,2,'#d58db2');box(x+3,y+12,3,2,'#ece8a3');}
  }
 }
 box(0,111,256,33,'#281d3a');box(0,110,256,3,'#ec76aa');
 for(let i=0;i<20;i++)box((i*16-Math.floor(t*28))%272,120+(i%3)*6,10,1,'#694668');
 const cycle=t%3.8,jump=cycle>.80&&cycle<1.53?Math.sin((cycle-.8)*Math.PI/.73)*22:0;
 const x=45+(Math.sin(t*1.6)+1)*15,y=110-20-jump;
 box(x+3,y,10,6,'#eb497f');box(x+8,y+2,9,3,'#fbedbd');
 box(x+3,y+6,10,8,'#e2dce5');box(x+7,y+6,7,5,'#8e51a6');
 const f=Math.floor(t*9)%2;box(x+2+4*f,y+14,4,6,'#7bd4d2');box(x+8-3*f,y+14,4,6,'#f9a0bb');
 box(x+12,y+7,10,3,'#9ccde2');
 for(const k of [0,1]){const e=174+k*65-((t*22)%124);box(e,98,12,10,'#695681');box(e+2,101,7,2,'#fc5d81');box(e-3,106,18,3,'#ab679b');}
 if(cycle<2.8)box(x+22+(cycle*132)%105,y+8,11,2,'#f9e583');
 ctx.fillStyle='#ffb6ce';ctx.font='bold 11px monospace';ctx.fillText('FRACTURE',8,14);
 ctx.fillStyle='#c2fbf6';ctx.font='bold 8px monospace';ctx.fillText('GAB-1 / '+String(180+Math.floor(t)*20).padStart(4,'0'),163,13);
 ctx.fillStyle='#f8baff';ctx.fillText(cycle>3.64?'OUPS !':'EN PARTIE',185,133);
 for(let y=19;y<143;y+=4)box(0,y,256,1,'#120b2440');
}
export function createHideoutLoungeMedia(T,{low=false,canvasFactory=defaultCanvas,wall=WALL,variant='lounge'}={}){
 const home=variant==='apartment',type=home?'apartment':'lounge',design=AEGIS_TV_HARDWARE[type];
 const root=new T.Group();root.name=design.name;root.userData.tvHardware=type;
 root.position.set(wall.x,wall.y,wall.z);root.rotation.y=wall.yaw||0;
 const material=(name,color,roughness=.65,metalness=.5)=>new T.MeshStandardMaterial({name:'AEGIS TV / '+name,color,roughness,metalness});
 const rear=material(home?'coque graphite':'coque de terrain',home?0x303038:0x303b45,.68,.28),
 steel=material(home?'aluminium champagne':'acier galvanisé',home?0xc0a37a:0x819da9,.46,.54),
 frame=material(home?'cadre céramique noir':'blindage gris pétrole',home?0x24262d:0x465b63,.58,.41),
 dark=material('joints d’isolation',0x10161c,.81,.13),
 trim=material(home?'noyer satiné':'bandeau signalétique AEGIS',home?0x79533c:0xbe8d50,.74,.18),
 lip=material(home?'commandes en céramique':'visserie et molettes',home?0x7d7a70:0x9ca99e,.55,.49),
 channel=material('voyant',0x26433c,.47,.02);
 const mats=[rear,steel,frame,dark,trim,lip,channel],staticGeo=new Map(),placed=[];
 const append=(m,g,x=0,y=0,z=0)=>{g.translate(x,y,z);if(!staticGeo.has(m))staticGeo.set(m,[]);staticGeo.get(m).push(g);};
 const block=(m,x,y,z,w,h,d,r=.015)=>append(m,r>0&&Math.min(w,h,d)>.024?bevelBox(w,h,d,r,1):new T.BoxGeometry(w,h,d),x,y,z);
 const bolt=(m,x,y,z,r,h)=>append(m,new T.CylinderGeometry(r*.94,r,h,low?7:10).rotateX(Math.PI/2),x,y,z);
 const rod=(m,a,b,r)=>append(m,limb(a,b,r,r,low?6:8));
 if(home){
  // Cantilevered brushed frame, flush glass, concealed cable raceway and compact media shelf.
  for(const x of [-.47,.47]){
   block(dark,x,1.635,.041,.092,.35,.094,.018);
   block(steel,x,1.635,.081,.064,.30,.037,.008);
  }
  block(rear,0,1.63,.118,1.68,.945,.118,.049);
  block(steel,0,1.63,.164,1.810,1.041,.051,.021);
  block(frame,0,1.63,.187,1.775,1.008,.013,0);
  block(dark,0,1.100,.158,1.65,.070,.078,.016);
  // A small center speaker grille on the underside, not a second black slab.
  for(let i=0;i<16;i++)block(lip,(i-7.5)*.043,1.101,.201,.026,.008,.009,0);
  bolt(steel,...design.button,.014,.025);
  block(channel,.668,1.103,.200,.025,.009,.012,0);
  block(dark,.14,1.013,.028,.064,.192,.063,.012);
  block(frame,0,.865,.107,1.13,.185,.210,.030);
  block(trim,0,.906,.139,1.24,.058,.277,.023);
  block(frame,-.257,.967,.144,.45,.066,.153,.015);
  block(steel,-.257,.968,.223,.43,.021,.013,0);
  block(channel,-.092,.968,.231,.019,.009,.010,0);
  block(dark,.292,.952,.172,.095,.028,.139,.009);
  for(let i=0;i<4;i++)block(lip,.292,.970,.131+.023*i,.04,.008,.012,0);
 }else{
  // Field replacement module: inset glass inside four thick corner guards and tensioned brackets.
  for(const x of [-.625,.625]){
   block(steel,x,1.624,.022,.15,.44,.037,.010);
   rod(steel,[x,1.50,.035],[x*.84,1.435,.150],.028);
   for(const y of [1.459,1.785])bolt(lip,x,y,.048,.019,.023);
  }
  block(rear,0,1.62,.132,1.75,1.027,.179,.048);
  block(frame,0,1.64,.225,1.828,1.070,.053,.025);
  block(dark,0,1.655,.249,1.656,.947,.014,0);
  for(const sign of [-1,1]){
   for(const y of [1.187,2.104]){
    const x=sign*.853;
    block(steel,x,y,.253,.107,.120,.070,.017);
    bolt(lip,x,y,.289,.019,.016);
   }
   for(let i=0;i<6;i++)block(dark,sign*.877,1.40+i*.070,.264,.039,.021,.056,0);
  }
  block(rear,0,1.093,.165,1.71,.150,.201,.027);
  block(trim,-.611,1.11,.270,.418,.051,.019,0);
  for(let i=0;i<19;i++)block(dark,(i-9)*.037,1.112,.270,.019,.024,.020,0);
  for(const x of [.453,.601])bolt(lip,x,1.112,.275,.025,.045);
  bolt(steel,...design.button,.036,.034);
  for(let i=0;i<3;i++)block(channel,.477+i*.045,1.056,.269,.022,.010,.013,0);
  // Service receiver housed on a steel ledge with one confined return cable.
  for(const x of [-.50,.50]){
   block(frame,x,.798,.023,.10,.197,.041,.012);
   rod(steel,[x,.736,.034],[x,.885,.231],.024);
  }
  block(steel,0,.903,.139,1.24,.060,.278,.017);
  block(rear,-.29,.993,.139,.50,.119,.234,.020);
  block(frame,-.29,.994,.257,.47,.082,.026,.008);
  for(let i=0;i<6;i++)block(dark,-.451+i*.053,.996,.274,.030,.021,.013,0);
  block(channel,-.111,.994,.274,.025,.013,.012,0);
  rod(dark,[-.09,1.05,.043],[.20,1.05,.043],.015);
  rod(dark,[.20,1.05,.043],[.20,1.129,.043],.015);
 }
 for(const [m,source] of staticGeo){
  const geo=merge(source);for(const g of source)g.dispose();
  const mesh=new T.Mesh(geo,m);mesh.name=m.name;mesh.receiveShadow=!low;root.add(mesh);placed.push(mesh);
 }
 staticGeo.clear();
 const canvas=canvasFactory();canvas.width=low?320:512;canvas.height=low?180:288;
 const ctx=canvas.getContext('2d',{alpha:false}),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;
 const off=new T.MeshBasicMaterial({name:'AEGIS TV / LCD éteint',color:0x101a24, toneMapped:false});
 const on=new T.MeshBasicMaterial({name:'AEGIS TV / image LCD',map:texture,color:0xffffff,toneMapped:false});
 const screen=new T.Mesh(new T.PlaneGeometry(design.width,design.width*9/16),off);screen.name='AEGIS TV / dalle LCD';screen.position.set(0,design.y,design.z);root.add(screen);
 let powered=true,index=0,updates=0,last=-Infinity,disposed=false,bulletin=null,gabDemo=false,demoAt=null;
 function paint(time){
  if(ctx){if(home&&gabDemo){demoAt??=time;paintGabReplay(ctx,canvas.width,canvas.height,Math.max(0,time-demoAt));}else if(index===0)paintRetroCinema(ctx,canvas.width,canvas.height,time);else paintBroadcast(ctx,canvas.width,canvas.height,index-1,time,bulletin);texture.needsUpdate=true;}
  updates++;last=time;
 }
 function sync(){
  screen.material=powered?on:off;
  channel.color.setHex(powered?(home?0xeba970:0x76bea1):0x293941);
  channel.emissive.setHex(powered?(home?0xc36636:0x3da684):0x000000);channel.emissiveIntensity=powered?1.57:0;
 }
 const snapshot=()=>({powered,channel:LOUNGE_TV_CHANNELS[index].id,title:LOUNGE_TV_CHANNELS[index].title,film:index===0?retroFrame(Number.isFinite(last)?last:0).title:null,updates,bulletin:bulletin?.tag||null,gabDemo:powered&&gabDemo});
 function setPower(value){
  if(disposed||powered===!!value)return snapshot();
  powered=!!value;sync();if(powered)paint(Number.isFinite(last)?last:0);return snapshot();
 }
 function selectChannel(value){
  if(disposed)return snapshot();
  const choice=typeof value==='string'?LOUNGE_TV_CHANNELS.findIndex(c=>c.id===value):Number.isInteger(value)?clampChannel(value):-1;
  if(choice>=0&&choice!==index){index=choice;if(powered)paint(Number.isFinite(last)?last:0);}
  return snapshot();
 }
 sync();paint(0);
 return {
  root,snapshot,setPower,selectChannel,
  setGabDemo(next){if(!home||disposed||gabDemo===!!next)return;gabDemo=!!next;demoAt=null;last=-Infinity;},
  setBulletin(value){
   if(disposed||bulletin?.tag===value?.tag)return;
   bulletin=value;
   if(powered&&index===1&&!gabDemo)paint(Number.isFinite(last)?last:0);
  },
  togglePower:()=>setPower(!powered),
  nextChannel:()=>selectChannel(index+1),
  update(time,player){
   if(disposed||!powered||!Number.isFinite(time))return;
   const elevation=player?.elevation??player?.y;
   if(!player||!Number.isFinite(elevation)||Math.abs(elevation-wall.y)>.68||Math.hypot(player.x-wall.x,player.z-wall.z)>localDistance)return;
   if(time<last||time-last>=(low?.32:.20))paint(time);
  },
  dispose(){
   if(disposed)return;disposed=true;root.removeFromParent();
   for(const mesh of placed)mesh.geometry.dispose();screen.geometry.dispose();
   for(const m of [...mats,off,on])m.dispose();texture.dispose();
  }
 };
}
