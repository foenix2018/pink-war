import {DOTO_CANVAS} from './doto-canvas.js';
import {bevelBox,limb,merge} from './geo.js';

export const LOUNGE_TV_STATION=Object.freeze({
 id:'lounge-tv',name:'Télévision AEGIS',action:'Utiliser la télévision',room:'lounge',
 x:-22.85,z:30.25,y:-4.6,elevation:-4.6,radius:1.5
});
export const LOUNGE_TV_CHANNELS=Object.freeze([
 Object.freeze({id:'journal',title:'Le journal de Vesper',strap:'BULLETIN DU REFUGE',accent:'#ff8bc4'}),
 Object.freeze({id:'reseau',title:'Réseau AEGIS',strap:'LIAISONS ET REPLIS',accent:'#77e1e1'}),
 Object.freeze({id:'archives',title:'Archives du refuge',strap:'MÉMOIRE DE VESPER',accent:'#e9be87'})
]);
const WALL=Object.freeze({x:-22.85,y:-4.6,z:28.644});
const localDistance=11.4;
const clampChannel=n=>((n%LOUNGE_TV_CHANNELS.length)+LOUNGE_TV_CHANNELS.length)%LOUNGE_TV_CHANNELS.length;
const defaultCanvas=()=>document.createElement('canvas');

function paintBroadcast(ctx,width,height,n,time,bulletin){
 const channel=LOUNGE_TV_CHANNELS[n],acc=channel.accent,scale=width/512;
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
export function createHideoutLoungeMedia(T,{low=false,canvasFactory=defaultCanvas,wall=WALL}={}){
 const root=new T.Group();root.name='Salle de repos / TV AEGIS et support articulé';
 root.position.set(wall.x,wall.y,wall.z);root.rotation.y=wall.yaw||0;
 const material=(name,color,roughness=.65,metalness=.5)=>new T.MeshStandardMaterial({name:'AEGIS TV / '+name,color,roughness,metalness});
 const rear=material('coque composite',0x1e2737,.68,.28),steel=material('bras anodisés',0x758795,.46,.64),gunmetal=material('cadre anthracite',0x333e4b,.60,.48),dark=material('joints d’isolation',0x0b121e,.88,.13),wood=material('tablette',0x604638,.84,.05);
 const channel=material('voyant',0x26433c,.47,.02);const lip=material('étiquettes et boutons',0x829a9e,.64,.34);
 const mats=[rear,steel,gunmetal,dark,wood,channel,lip],staticGeo=new Map(),placed=[];
 const append=(m,g,x=0,y=0,z=0)=>{g.translate(x,y,z);if(!staticGeo.has(m))staticGeo.set(m,[]);staticGeo.get(m).push(g);};
 const block=(m,x,y,z,w,h,d,r=.015)=>append(m,Math.min(w,h,d)<.046?new T.BoxGeometry(w,h,d).toNonIndexed():bevelBox(w,h,d,r,1),x,y,z);
 const bolt=(m,x,y,z,r,h)=>append(m,new T.CylinderGeometry(r,r,h,low?7:10).rotateX(Math.PI/2),x,y,z);
 const rod=(m,a,b,r)=>append(m,limb(a,b,r,r,low?6:8));
 // VESA bracket with two wall plates, bearings and relief behind the display.
 for(const x of [-.61,.61]){
  block(steel,x,1.66,.018,.12,.43,.037,.018);
  for(const y of [1.50,1.82])bolt(lip,x,y,.041,.018,.022);
  rod(steel,[x,1.62,.038],[x*.74,1.59,.152],.032);
  bolt(gunmetal,x*.74,1.59,.118,.049,.043);
 }
 block(rear,0,1.65,.132,1.78,1.047,.17,.050);
 block(gunmetal,0,1.65,.226,1.84,1.082,.041,.033);
 block(dark,0,1.671,.253,1.74,.972,.031,.024);
 for(const side of [-1,1]){
  const x=side*.82;
  for(let i=0;i<5;i++)block(steel,x,1.19+i*.018,.274,.102,.008,.009,.003);
  for(let i=0;i<4;i++)block(dark,side*.894,1.41+i*.09,.194,.013,.047,.030,.004);
 }
 for(let i=0;i<3;i++)bolt(lip,.581+i*.047,1.142,.277,.011,.014);
 block(channel,.765,1.142,.279,.041,.015,.013,.005);
 // Wall-mounted media shelf, receiver vents, serviceable cable channel and remote.
 for(const x of [-.48,.48]){
  block(steel,x,.817,.023,.085,.23,.043,.012);
  rod(steel,[x,.73,.027],[x,.90,.244],.026);
  bolt(lip,x,.744,.047,.016,.018);
 }
 block(wood,0,.914,.163,1.24,.058,.324,.024);
 block(rear,-.29,.993,.172,.51,.097,.238,.024);
 block(gunmetal,-.29,.992,.298,.50,.068,.025,.014);
 for(let j=0;j<7;j++)block(dark,-.477+j*.051,.997,.315,.032,.013,.008,.003);
 block(channel,-.107,.988,.317,.044,.014,.008,.003);
 block(dark,.31,.959,.204,.12,.031,.174,.013);
 block(lip,.31,.980,.153,.045,.009,.027,.005);
 for(let i=0;i<3;i++)block(gunmetal,.31,.979,.195+i*.026,.058,.009,.014,.003);
 rod(dark,[-.17,1.134,.116],[-.17,1.061,.076],.014);
 rod(dark,[-.17,1.061,.076],[-.26,1.030,.084],.014);
 // Dedicated soundbar fastened beneath the case; visible acoustic grille and wall brackets.
 block(rear,0,1.016,.136,1.37,.132,.170,.043);
 block(gunmetal,0,1.017,.226,1.29,.109,.056,.031);
 block(dark,0,1.016,.258,1.20,.072,.022,.010);
 for(let i=0;i<31;i++){
  const x=-.566+i*.0377;
  block(steel,x,1.014,.271,.011,.044,.014,.003);
 }
 for(const s of [-1,1]){
  rod(gunmetal,[s*.46,1.075,.029],[s*.46,1.016,.083],.029);
  bolt(lip,s*.646,1.016,.241,.015,.013);
 }
 block(channel,.548,1.045,.279,.043,.009,.009,.002);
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
 const screen=new T.Mesh(new T.PlaneGeometry(1.686,.948375),off);screen.name='AEGIS TV / dalle LCD';screen.position.set(0,1.668,.271);root.add(screen);
 let powered=true,index=0,updates=0,last=-Infinity,disposed=false,bulletin=null;
 function paint(time){
  if(ctx){paintBroadcast(ctx,canvas.width,canvas.height,index,time,bulletin);texture.needsUpdate=true;}
  updates++;last=time;
 }
 function sync(){
  screen.material=powered?on:off;
  channel.color.setHex(powered?0x76bea1:0x293941);
  channel.emissive.setHex(powered?0x3da684:0x000000);channel.emissiveIntensity=powered?1.57:0;
 }
 const snapshot=()=>({powered,channel:LOUNGE_TV_CHANNELS[index].id,title:LOUNGE_TV_CHANNELS[index].title,updates,bulletin:bulletin?.tag||null});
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
  setBulletin(value){
   if(disposed||bulletin?.tag===value?.tag)return;
   bulletin=value;
   if(powered&&index===0)paint(Number.isFinite(last)?last:0);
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
