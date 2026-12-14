import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {CHAMBRE as H, BUNKER, chamberPanes, separationEntryWalls} from './m18bis-layout.js';

export async function buildChambre18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / chambre et annexes du chercheur';root.add(group);
 const kit=new Assembly(),{x,z,zBack,zFront,xLeft,xRight,h}=H;
 const m=(color,roughness=.76,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mats={
  wall:m(0xb9b6aa,.86,.025),floor:m(0x747775,.50,.05),
  slate:m(0x656963,.64,.41),edge:m(0x69787b,.49,.5),body:m(0x4e5758,.68,.26),
  gasket:m(0x2d3536,.83,.15),steel:m(0x8e9794,.45,.56),wood:m(0x927c62,.73,.02),
  copper:m(0x8b6250,.65,.38),fabric:m(0x5d5a50,.91,.008),linen:m(0xafa998,.88,.015),
  prep:m(0xbcc5c3,.64,.23),glass:new T.MeshStandardMaterial({color:0xb4ccd6,side:T.DoubleSide,transparent:true,opacity:.18,depthWrite:false,roughness:.27,metalness:.18}),
  cold:new T.MeshBasicMaterial({color:0xe9f4f4,toneMapped:false}),warm:new T.MeshBasicMaterial({color:0xffe6c6,toneMapped:false}),
  cyan:new T.MeshBasicMaterial({color:0xa8d7e8,toneMapped:false}),
 };
 const textured=new Set(['wall','floor']);
 const add=(k,g,tr)=>{const a=textured.has(k)?metricUvs(g,tr,k==='floor'?3.19:3.0):null;kit.add(a??g,mats[k],a?null:tr,!compact&&!mats[k].isMeshBasicMaterial&&!mats[k].transparent);a?.dispose();g.dispose();};
 const b=(k,x,y,z,w,h,d,r=.02,rx=0,ry=0,rz=0)=>add(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,rz]));
 const bar=(k,a,c,r,r2=r,n=8)=>add(k,limb(a,c,r,r2,n));
 const lamp=(x,y,z,color,intensity,length)=>{const l=new T.PointLight(color,intensity,length,2);l.position.set(x,y,z);group.add(l);};
 for(const k of ['wall','floor'])new T.TextureLoader().load('./assets/urban/concrete-neutral.webp',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mats[k].map=t;mats[k].needsUpdate=true;});
 // Continuous stone shell with lower wood wainscot on the rest side.
 const w=xRight-xLeft,d=zFront-zBack;
 b('floor',x,-.052,z,w,.101,d,.026);
 const technical=createTechnicalFloorKit(T,group,{low:compact});
 for(const p of H.annexes)technical.add(p.id,{x1:p.frontX+.08,x2:H.xRight-.15,z1:p.z1+.09,z2:p.z2-.09},{y:.012,approach:{axis:'z',side:-1,centre:p.doorZ,width:p.doorW}});
 b('wall',x,h+.07,z,w+.14,.26,d,.027);
 for(const p of separationEntryWalls)b('wall',p.x,h*.5,p.z,p.w,h,p.d,.036);
 b('wall',6.03,(h+2.77)/2,zBack,2.20,h-2.77,.29,.025);
 b('wall',(BUNKER.xRight+xRight)/2,h*.50,zFront,xRight-BUNKER.xRight,h,.29,.031);
 for(const xx of [xLeft,xRight]){
  b('wall',xx,h*.5,z,.24,h,d,.029);
  b('gasket',xx+(xx===xLeft?.16:-.16),.15,z,.067,.30,d-.27,.012);
 }
 for(let i=0;i<9;i++){
  const zz=zFront-(i+.55)*1.78;
  b(i%3===0?'wood':'slate',xLeft+.175,.671,zz,.07,.922,1.766,.022);
  b('edge',xLeft+.226,1.151,zz,.091,.073,1.76,.013);
 }
 for(const zz of [-106.46,-111.36,-116.27]){
  const xx=10.05;
  b('gasket',xx,h-.127,zz,2.33,.249,.343,.023);
  b('cold',xx,h-.277,zz,2.08,.054,.270,.015);
  lamp(xx,h-.39,zz,0xe6e1d6,58,8.0);
 }
 for(const yy of [3.80,3.94]){
  bar('gasket',[xLeft+.205,yy,zFront-.19],[xLeft+.205,yy,zBack+.32],.055);
  for(let i=0;i<7;i++)b('edge',xLeft+.234,yy,zFront-.54-i*2.45,.132,.115,.14,.012);
 }
 const bed=H.bed;
 b('body',xLeft+.213,1.667,bed.z,.16,.231,.75,.029);
 b('gasket',xLeft+.368,1.72,bed.z,.237,.147,.531,.023);
 b('warm',xLeft+.412,1.622,bed.z,.291,.045,.457,.011);
 lamp(xLeft+.568,1.58,bed.z,0xffd0a1,36,5.6);
 const B=H.bedside;
 b('body',B.x,.391,B.z,B.w,.782,B.d,.039);
 b('gasket',B.x,.069,B.z,B.w+.04,.139,B.d+.03,.02);
 b('wood',B.x,.818,B.z,B.w+.051,.073,B.d+.055,.014);
 for(const yy of [.27,.49,.65]){
  b('slate',B.x+B.w/2+.011,yy,B.z,.025,.166,B.d-.059,.011);
  b('steel',B.x+B.w/2+.040,yy+.018,B.z,.041,.045,.217,.008);
 }
 b('wood',B.x,.865,B.z+.087,.324,.032,.221,.012);
 b('linen',B.x,.897,B.z+.088,.289,.039,.190,.010);
 // Pin board and clipboard adjacent to the task light; no people depicted.
 b('body',xLeft+.161,2.36,bed.z+.13,.088,.515,1.04,.025);
 for(let i=0;i<3;i++)b('linen',xLeft+.216,2.36+(i%2)*.07,bed.z-.176+i*.297,.018,.288,.207,.007,0,0,(i-1)*.063);
 const D=H.desk;
 b('wood',D.x,.878,D.z,D.w,.093,D.d,.028);
 for(const d of [-.92,.91])for(const s of [-1,1])b('edge',D.x+d,.43,D.z+s*.314,.101,.86,.092,.012);
 b('gasket',D.x,.135,D.z-.315,2.07,.123,.119,.022);
 b('body',D.x+.75,.447,D.z-.05,.517,.784,.644,.036);
 for(const yy of [.263,.469,.674]){
  b('gasket',D.x+.75,yy,D.z+.283,.445,.152,.045,.013);
  b('edge',D.x+.75,yy+.005,D.z+.318,.193,.038,.033,.008);
 }
 const monX=D.x-.29;
 b('body',monX,.937,D.z-.218,.241,.084,.269,.018);
 b('edge',monX,1.104,D.z-.218,.077,.279,.113,.015);
 b('gasket',monX,1.383,D.z-.239,.691,.421,.123,.031);
 b('cyan',monX,1.387,D.z-.174,.583,.318,.017,.009);
 b('gasket',monX,.948,D.z+.265,.611,.041,.134,.015);
 for(let i=0;i<10;i++)b('slate',monX-.267+i*.059,.971,D.z+.266,.045,.010,.082,.005);
 const C=H.chair;
 b('fabric',C.x,.478,C.z,C.w,.133,.448,.060);
 b('fabric',C.x,.796,C.z+.233,.479,.389,.122,.052);
 bar('steel',[C.x,.423,C.z+.172],[C.x,.791,C.z+.233],.044);
 bar('steel',[C.x,.105,C.z],[C.x,.42,C.z],.053);
 for(let i=0;i<5;i++){
  const r=i*Math.PI*2/5,ex=C.x+Math.cos(r)*.231,ez=C.z+Math.sin(r)*.231;
  bar('gasket',[C.x,.103,C.z],[ex,.073,ez],.028);b('gasket',ex,.057,ez,.088,.093,.069,.016);
 }
 // One fixed schematic, drawn as native interface texture. It depicts fictional
 // local services without changing campaign facts or triggering a new action.
 const sx=9.81,sy=2.84,sz=zBack+.187;
 b('gasket',sx,sy,sz-.008,4.84,2.25,.126,.040);
 b('edge',sx,sy,sz+.062,4.72,2.138,.052,.025);
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=438;
 const ctx=canvas.getContext('2d');const fill=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 fill('#142936',0,0,960,438);fill('#38515b',15,15,930,63);
 ctx.fillStyle='#d5ecf2';ctx.font='700 36px monospace';ctx.fillText('SERVICES CIVILS  /  SYNOPTIQUE',36,58);
 for(const [i,t] of ['SOINS','LOGISTIQUE','SUPPORT'].entries()){
  const x=28+i*308,y=114;
  fill('#1b3440',x,y,287,278);ctx.strokeStyle='#6b8491';ctx.lineWidth=2;ctx.strokeRect(x,y,287,278);
  ctx.fillStyle='#cee2e8';ctx.font='bold 34px monospace';ctx.fillText('S'+(i+1),x+20,y+48);
  ctx.fillStyle='#a1bec7';ctx.font='600 25px monospace';ctx.fillText(t,x+20,y+83);
  ctx.strokeStyle='#93b8c5';ctx.lineWidth=4;
  for(let n=0;n<3;n++)ctx.strokeRect(x+32+n*75,y+124,58,47);
  for(let n=0;n<2;n++){ctx.beginPath();ctx.moveTo(x+89+n*75,y+146);ctx.lineTo(x+107+n*75,y+146);ctx.stroke();}
  for(let n=0;n<4;n++)fill(n<2?'#799d9f':'#465964',x+25+n*56,y+218,49,9);
  fill('#52656e',x+25,y+253,177,6);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
 const syn=new T.Mesh(new T.PlaneGeometry(4.565,2.006),new T.MeshBasicMaterial({map:t,toneMapped:true}));
 syn.position.set(sx,sy,sz+.094);group.add(syn);
 for(const xx of [sx-1.6,sx+1.6]){
  bar('gasket',[xx,sy-1.044,sz],[xx,1.66,sz-.03],.035);
  b('edge',xx,1.641,sz-.019,.125,.088,.125,.011);
 }
 // Closed door will connect to the separation laboratory only when its module is built.
 b('body',7.23,1.384,zBack-.157,.20,2.77,.16,.022);
 for(const s of [-1,1]){
  b('edge',6.03+s*1.10,1.39,zBack+.273,.122,2.79,.138,.019);
  b('steel',6.03+s*1.10,1.11,zBack+.342,.058,.202,.048,.009);
 }
 b('edge',6.03,2.77,zBack+.271,2.30,.128,.147,.019);
 const textPanel=(title,u,y,z,signWidth)=>{
  const c=document.createElement('canvas');c.width=552;c.height=124;const d=c.getContext('2d');
  d.fillStyle='#253034';d.fillRect(0,0,c.width,c.height);d.fillStyle='#dce7e6';d.textAlign='center';d.font='700 52px sans-serif';
  d.fillText(title,276,82,526);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const n=new T.Mesh(new T.PlaneGeometry(signWidth,.43),new T.MeshBasicMaterial({map:t,toneMapped:false}));
  n.rotation.y=-Math.PI*.5;n.position.set(u,y,z);group.add(n);
 };
 for(const [i,p] of H.annexes.entries()){
  const len=p.z2-p.z1,center=(p.z1+p.z2)*.5;
  b('prep',15.62,3.54,center,6.42,.155,len+.05,.027);
  b('wall',15.62,1.711,p.z1,6.42,3.42,.13,.025);
  b('edge',p.frontX,3.385,center,.219,.27,len,.022);
  for(const a of chamberPanes(p)){
   b('body',a.x,.184,a.z,.16,.367,a.d,.025);
   b('glass',a.x,1.837,a.z,.023,2.82,a.d-.07,.008);
   for(const zc of [a.z-a.d*.48,a.z,a.z+a.d*.48])b('edge',a.x,1.831,zc,.144,2.89,.063,.012);
   for(const y of [.394,1.464,3.252])b('edge',a.x,y,a.z,.155,.052,a.d-.012,.009);
  }
  for(const zc of [p.doorZ-p.doorW*.5,p.doorZ+p.doorW*.5])
   b('gasket',p.frontX-.014,1.629,zc,.219,3.27,.102,.018);
  b('cold',p.frontX-.117,3.286,p.doorZ,.043,.049,p.doorW*.68,.007);
  textPanel(i?'PRÉPARATION':'ANALYSE OPTIQUE',p.frontX-.128,3.59,p.doorZ,2.72);
  for(const dz of [-1.20,1.20]){
   b('edge',15.73,3.424,p.doorZ+dz,2.5,.090,.238,.015);
   b('cold',15.73,3.354,p.doorZ+dz,2.31,.048,.171,.010);
   lamp(15.73,3.19,p.doorZ+dz,0xc3e6ee,39,6.6);
  }
  const P=p.table;
  b('prep',P.x,.917,P.z,P.w,.121,P.d,.040);
  for(const dz of [-.80,.82]){
   b('slate',P.x,.431,P.z+dz,.746,.854,.679,.035);
   for(const yy of [.27,.52,.70]){
    b('body',P.x-.394,yy,P.z+dz,.083,.167,.61,.013);
    b('edge',P.x-.464,yy+.01,P.z+dz,.050,.037,.234,.008);
   }
  }
  for(const dz of [-.78,.78]){
   const zz=P.z+dz;
   b('gasket',P.x,.994,zz,.42,.053,.411,.020);
   if(i===0){
    bar('steel',[P.x+.12,1.018,zz+.14],[P.x+.12,1.417,zz+.14],.053);
    bar('edge',[P.x+.12,1.417,zz+.14],[P.x-.088,1.382,zz+.015],.051);
    bar('gasket',[P.x-.088,1.382,zz+.015],[P.x-.138,1.445,zz-.034],.049);
    b('prep',P.x-.064,1.095,zz,.172,.028,.225,.011);
    bar('steel',[P.x-.104,1.38,zz-.004],[P.x-.104,1.265,zz-.004],.058);
    bar('gasket',[P.x-.104,1.275,zz-.004],[P.x-.104,1.237,zz-.004],.044);
    bar('cyan',[P.x-.104,1.244,zz-.004],[P.x-.104,1.232,zz-.004],.029);
    b('body',P.x-.071,1.131,zz,.17,.020,.203,.005);
    for(const s of [-1,1])b('steel',P.x-.071,1.148,zz+s*.074,.128,.018,.024,.004);
    b('steel',P.x+.086,1.226,zz-.037,.08,.14,.08,.012);
    bar('gasket',[P.x+.07,1.295,zz-.037],[P.x-.029,1.295,zz-.037],.035);
    bar('gasket',[P.x+.255,1.09,zz],[P.x+.31,1.426,zz-.076],.014);
   }else{
    b('steel',P.x,1.026,zz,.355,.069,.334,.021);
    for(let n=0;n<3;n++)bar('copper',[P.x-.084,1.063,zz+(n-1)*.095],[P.x-.084,1.185,zz+(n-1)*.095],.024);
   }
  }
  // Working storage and a technical display mounted behind the instruments,
  // not in the access aisle; boxes and cable exit are inside the existing table.
  b('edge',xRight-.255,1.80,P.z,.20,.743,1.005,.020);
  b('gasket',xRight-.363,1.80,P.z,.042,.641,.914,.013);
  const c=document.createElement('canvas');c.width=480;c.height=306;const ctx=c.getContext('2d');
  ctx.fillStyle='#182a32';ctx.fillRect(0,0,480,306);ctx.fillStyle='#425f66';ctx.fillRect(18,18,444,40);
  ctx.fillStyle='#c2dae1';ctx.font='700 20px monospace';ctx.fillText(i?'REGISTRE ÉCHANTILLONS':'BANC OPTIQUE / HELIX',34,45);
  ctx.strokeStyle='#628892';ctx.lineWidth=2;
  for(let n=0;n<6;n++){ctx.beginPath();ctx.moveTo(24,92+n*34);ctx.lineTo(454,92+n*34);ctx.stroke();}
  if(i){
   ctx.font='600 17px monospace';
   for(let j=0;j<4;j++)ctx.fillText('LOT 0'+(j+1)+'   /   EN ATTENTE',36,118+j*37);
  }else{
   ctx.lineWidth=4;ctx.strokeStyle='#bbe8de';ctx.beginPath();
   for(let n=0;n<144;n++){const x=28+2.9*n,y=181+Math.sin(n*.18)*(25+14*Math.sin(n*.43))-Math.cos(n*.074)*20;n?ctx.lineTo(x,y):ctx.moveTo(x,y);}
   ctx.stroke();
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const display=new T.Mesh(new T.PlaneGeometry(.831,.530),new T.MeshBasicMaterial({map:tex,toneMapped:true}));
  display.rotation.y=-Math.PI*.5;display.position.set(xRight-.388,1.80,P.z);group.add(display);
  bar('gasket',[xRight-.35,1.44,P.z],[xRight-.20,1.17,P.z-.04],.019);
  bar('gasket',[xRight-.20,1.17,P.z-.04],[P.x+.29,1.01,P.z-.11],.019);
  for(const d of [-1,1]){
   const zz=p.doorZ+d*1.79;
   bar('gasket',[xRight-.22,2.8,zz],[P.x+.14,2.8,zz],.034);
   b('body',P.x+.148,2.79,zz,.161,.207,.158,.018);
  }
 }
 const mesh=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const url=new URL('./assets/m18bis/chambre-lit.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(url,{expectedBytes:178124,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'})]);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.position.set(bed.x,0,bed.z);scene.rotation.y=Math.PI/2;scene.name='18 bis / lit et linge Blender';group.add(scene);
 scene.traverse(o=>{if(o.isMesh){o.castShadow=!compact;o.receiveShadow=true;}});
 return {blender:1,synoptic:1,annexes:H.annexes.length,panes:H.annexes.flatMap(chamberPanes).length,batches:mesh.length};
}
