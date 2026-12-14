import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {ARCHIVES,BUNKER,archiveBackWalls} from './m18bis-layout.js';

export function buildArchives18Bis(T,root,{compact}){
 const owner=new T.Group();owner.name='18 bis / Archives d’autorité';root.add(owner);
 const a=new Assembly(),A=ARCHIVES,{x,z,zBack,zFront,xLeft,xRight,h}=A;
 const mat=(color,r=.7,m=.19)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m});
 const materials={
  base:mat(0x9c9b96,.85,.02),deck:mat(0x71706b,.54,.06),paint:mat(0x35434a,.64,.33),
  edge:mat(0x647074,.55,.44),dark:mat(0x2d3030,.66,.30),gray:mat(0x747573,.67,.29),
  ivory:mat(0xbab5a6,.84,.04),oxide:mat(0x9c8b74,.83,.06),
  gouge:mat(0x3f4544,.74,.03),
  pane:new T.MeshStandardMaterial({color:0xb1c8d6,roughness:.27,metalness:.18,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}),
  light:new T.MeshBasicMaterial({color:0xffe6c6,toneMapped:false})
 };
 const uv=new Set(['base','deck']);
 const technical=createTechnicalFloorKit(T,owner,{low:compact});
 technical.add('archives',{x1:xLeft+.16,x2:xRight-.16,z1:zBack+.14,z2:zFront-.13},{y:.012,approach:{axis:'x',side:1,centre:A.portal.x,width:A.portal.w}});
 const g=(k,s,t)=>{const aUV=uv.has(k)?metricUvs(s,t,3.2):null;a.add(aUV??s,materials[k],aUV?null:t,!compact&&k!=='light'&&k!=='pane');aUV?.dispose();s.dispose();};
 const b=(k,x,y,z,w,h,d,r=.018,rx=0,ry=0,rz=0)=>g(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,rz]));
 const line=(k,p,q,r)=>g(k,limb(p,q,r,r,compact?6:9));
 const lamp=(x,y,z,p,d,c=0xffd9b2)=>{const o=new T.PointLight(c,p,d,2);o.position.set(x,y,z);owner.add(o);};
 for(const [k,path] of [['base','concrete-neutral.webp'],['deck','concrete-neutral.webp']]){
  new T.TextureLoader().load('./assets/urban/'+path,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;materials[k].map=t;materials[k].needsUpdate=true;});
 }
 // Long stone gallery. Large glazed bays stay well above floor-level furniture.
 b('deck',x,-.06,z,15.2,.11,25.32,.019);
 b('base',x,h-.02,z,15.31,.27,25.38,.027);
 for(const wall of archiveBackWalls)b('base',wall.x,h*.5,zBack,wall.w,h,.31,.046);
 b('base',BUNKER.portal.x,(h+3.46)/2,zBack,BUNKER.portal.w,h-3.46,.31,.038);
 b('base',xRight,h*.5,z,.31,h,25.45,.040);
 b('base',xLeft,2.44,z,.31,4.88,25.45,.041);
 b('base',xLeft,7.88,z,.31,.84,25.45,.025);
 for(let i=0;i<7;i++){
  const zz=zFront-(i+.55)*3.54;
  b('paint',xLeft,6.18,zz,.19,2.65,3.31,.026);
  b('pane',xLeft+.11,6.19,zz,.032,2.46,3.11,.011);
  for(const u of [-1.52,-.51,.51,1.52])b('edge',xLeft+.16,6.20,zz+u,.088,2.53,.072,.009);
  for(const y of [5.06,5.86,6.66,7.36])b('edge',xLeft+.153,y,zz,.088,.073,3.12,.009);
  b('base',xLeft,6.18,zz-1.752,.29,2.64,.27,.018);
  b('gray',xRight-.37,2.52,zz,.405,5.04,.34,.026);
  b('dark',xRight-.39,.492,zz,.53,.98,.44,.037);
  b('edge',x,h-.31,zz,15.04,.274,.25,.029);
  b('dark',x+.27,h-1.64,zz,3.28,.12,.348,.026);
  for(const dx of [-1.29,1.29])line('dark',[x+.27+dx,h-1.61,zz],[x+.27+dx,h-.37,zz],.025);
  b('light',x+.27,h-1.71,zz,3.09,.043,.251,.012);
  if(i%2===0)lamp(x,h-2.0,zz,143,12,i===2?0xffdab2:0xe6ecff);
 }
 for(const s of [-1,1]){
  const xx=s>0?xRight-.245:xLeft+.234;
  line('paint',[xx,2.45,zFront-.3],[xx,2.45,zBack+.31],.053);
  for(let i=1;i<10;i++)b('edge',xx,2.45,zFront-.45-i*2.35,.124,.124,.14,.012);
 }
 // Archive boxes organized on real industrial shelves; shelves and crates share
 // native material batches and use fewer compartments over the top tier.
 for(const [s,p] of A.stacks.entries()){
  const n=s<2?5:4,dt=p.d/n;
  for(let bay=0;bay<n;bay++){
   const zz=p.z+(bay+.5-n*.5)*dt;
   for(const u of [-.472,.472])b('paint',p.x+u,2.30,zz-dt*.496,.099,4.6,.089,.009);
   for(let lev=0;lev<6;lev++){
    const y=.238+lev*.705;
    b('dark',p.x,y,zz,.994,.096,dt-.031,.021);
    b('edge',p.x+.503,y+.021,zz,.054,.105,dt-.028,.013);
    for(let n=0;n<3;n++){
     const v=zz+(n-1)*dt*.305;
     const c=(n+lev+bay)%6===1?'oxide':(n+lev+bay)%4===0?'gray':'ivory';
     b(c,p.x,y+.30,v,.813,.484,dt*.265,compact?0:.025);
     b('paint',p.x+.413,y+.315,v,.025,.048,.155,.007);
     b('gouge',p.x+.408,y+.441,v,.020,.082,.211,.008);
     if(!compact){
      b('gray',p.x+.420,y+.454,v,.006,.011,.147,0);
      b('gray',p.x+.420,y+.428,v,.006,.011,.109,0);
     }
    }
   }
  }
  for(const u of [-.472,.472])b('paint',p.x+u,2.26,p.z+p.d*.492,.103,4.52,.092,.01);
 }
 // Signature desk faces the aisle: two cabinet supports, two distinct
 // displays, floor drop, stacked files and a properly mounted lamp.
 const D=A.desk;
 b('dark',D.x,.95,D.z,D.w,.116,D.d,.037);
 for(const dx of [-.97,.97]){
  b('edge',D.x+dx,.454,D.z,.59,.907,.873,.034);
  for(const yy of [.27,.48,.692]){
   b('paint',D.x+dx,yy,D.z+.457,.51,.163,.051,.011);
   b('edge',D.x+dx,yy+.012,D.z+.498,.242,.029,.045,.009);
  }
  b('dark',D.x+dx,.092,D.z,.611,.172,.89,.021);
 }
 for(const v of [-.58,.40]){
  const xx=D.x+v,zz=D.z-.301;
  b('edge',xx,1.04,zz,.294,.084,.272,.016);
  b('dark',xx,1.235,zz,.092,.331,.074,.013);
  b('dark',xx,1.61,zz,.826,.571,.093,.027);
  b('edge',xx,1.60,zz+.051,.795,.546,.034,.013);
  const c=document.createElement('canvas');c.width=480;c.height=329;const ctx=c.getContext('2d');
  ctx.fillStyle='#192e3c';ctx.fillRect(0,0,480,329);ctx.fillStyle='#426071';ctx.fillRect(16,18,448,53);
  ctx.fillStyle='#d5ecf4';ctx.font='700 23px monospace';ctx.fillText(v<0?'DOSSIER / HELIX':'EXTRACTION DE',32,51);
  if(v<0){
   ctx.fillStyle='#ced6d6';ctx.fillRect(37,95,249,199);
   for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#7e9198':'#536970';ctx.fillRect(56,112+17*i,117+(i%3)*31,4);}
   ctx.fillStyle='#91b6bf';ctx.fillRect(312,103,113,22);ctx.fillRect(312,145,77,14);ctx.fillRect(312,182,98,15);
  }else{
   ctx.font='700 28px monospace';ctx.fillText('SIGNATURE',32,132);ctx.fillText('OFFICIELLE',32,168);
   ctx.font='600 15px monospace';ctx.fillStyle='#9fbac8';ctx.fillText('AUTORITÉ HELIX • CANAL LOCAL',32,228);
   ctx.strokeStyle='#7faeb3';ctx.strokeRect(32,249,205,31);
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const screen=new T.Mesh(new T.PlaneGeometry(.716,.493),new T.MeshBasicMaterial({map:t,toneMapped:true}));
  screen.position.set(xx,1.61,zz+.072);owner.add(screen);
  line('dark',[xx,1.30,zz-.054],[xx+.05,1.106,zz-.11],.018);
  line('dark',[xx+.05,1.106,zz-.11],[xx+.05,.862,zz-.11],.017);
 }
 b('dark',D.x-.27,1.03,D.z+.337,.711,.034,.164,.015);
 for(let i=0;i<10;i++)b('gray',D.x-.56+i*.064,1.053,D.z+.342,.043,.018,.104,.007);
 for(let i=0;i<3;i++)b(i%2?'oxide':'ivory',D.x+.955,1.048+i*.063,D.z+.15,.459,.048,.274,.009,0,i*.05);
 const lx=D.x+1.12,lz=D.z-.24;
 b('edge',lx,1.038,lz,.219,.073,.245,.023);
 line('dark',[lx,1.081,lz],[lx,1.57,lz-.07],.038);
 line('dark',[lx,1.57,lz-.07],[lx-.16,1.77,lz+.054],.035);
 b('paint',lx-.14,1.781,lz+.10,.371,.095,.193,.025);
 b('light',lx-.14,1.719,lz+.10,.306,.031,.13,.010);lamp(lx-.14,1.695,lz+.14,17,3.8);
 b('paint',13.98,.49,-66.97,.478,.139,.471,.069);
 b('paint',13.98,.758,-66.76,.454,.366,.090,.037);
 line('edge',[13.98,.44,-66.82],[13.98,.69,-66.76],.036);
 line('edge',[13.98,.13,-66.97],[13.98,.452,-66.97],.045);
 for(let i=0;i<5;i++){
  const t=i*Math.PI*2/5,ex=13.98+Math.cos(t)*.20,ez=-66.97+Math.sin(t)*.20;
  line('edge',[13.98,.12,-66.97],[ex,.073,ez],.024);b('dark',ex,.052,ez,.073,.087,.058,.012);
 }
 for(let i=0;i<3;i++){
  const z=-70.04+i*1.14;
  b('paint',16.55,1.18,z,.66,2.31,1.10,.038);
  b('gray',16.199,1.19,z,.064,2.17,1.02,.024);
  for(const y of [.5,1.26,1.99])b('dark',16.155,y,z,.04,.027,.75,.008);
  b('edge',16.134,1.19,z+.34,.053,.271,.063,.010);
 }
 // The registry door opens into the next sector. Both leaves sit in the side pockets.
 const c=document.createElement('canvas');c.width=620;c.height=226;const ctx=c.getContext('2d');
 ctx.fillStyle='#243137';ctx.textAlign='center';ctx.font='bold 69px sans-serif';ctx.fillText('ARCHIVES',310,86);ctx.fillText('D’AUTORITÉ',310,165);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const pla=new T.Mesh(new T.PlaneGeometry(5.43,1.98),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.14,depthWrite:false,toneMapped:false}));
 pla.position.set(x,5.27,zBack+.169);owner.add(pla);
 for(const s of [-1,1]){
  b('paint',x+s*1.72,1.71,zBack+.206,.18,3.43,.34,.029);
  b('gray',x+s*2.489,1.71,zBack+.241,1.42,3.41,.138,.027);
  b('edge',x+s*1.97,1.67,zBack+.319,.078,.304,.062,.010);
 }
 b('dark',x,3.68,zBack+.395,3.71,.211,.49,.032);
 b('light',x,3.60,zBack+.608,2.47,.051,.123,.014);lamp(x,3.36,zBack+.59,52,7);
 const batch=a.build(owner);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 return {stacks:A.stacks.length,glazedBays:7,displays:2,batches:batch.length};
}
