import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';
import {ARCHIVE as A,ARCHIVE_DECKS,ARCHIVE_SOLIDS} from './m20r-archive-plan.js';

export function buildArchives(T,scene,{low=false}={}){
 const root=new T.Group(),roof=new T.Group(),gate=new T.Group();
 scene.add(root);root.name='CONVERGENCE / Corridor des mémoires';root.add(roof,gate);
 const std=(color,roughness,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...more});
 const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const M={
  dark:std(0x26303b,.76,.17),wall:std(0x687485,.84,.05),
  floor:std(0x627181,.41,.30),steel:std(0x87919b,.59,.37),grey:std(0x4a5564,.65,.25),
  black:std(0x141b24,.86,.12),pewter:std(0xa6b1b8,.48,.44),bronze:std(0x766c57,.76,.21),
  yellow:std(0x9b733b,.82,.07),rubber:std(0x29303c,.9),redline:std(0x4a242c,.62,.18),
  glass:std(0xa9d2dc,.17,.14,{transparent:true,opacity:.135,depthWrite:false}),
  screen:std(0x0b2637,.25,.24,{emissive:0x104a70,emissiveIntensity:.39}),
  data:lit(0x5d9bb5),rose:lit(0xe568a2),blue:lit(0x40a0e7),ice:lit(0xbde2ff),task:lit(0xffe6c6),green:lit(0x79c4a0)
 };
 for(const k of ['wall','floor','grey','steel','black','dark']){
  M[k].emissive.setHex(0x263346);M[k].emissiveIntensity=k==='floor'?.095:.15;
 }
 const uvScale={wall:3.85,floor:3.2,steel:2.9};
 const loader=new T.TextureLoader(),jobs=[];
 for(const [k,path,tags] of [
  ['floor','cc0/concrete_floor',['diff','normal','rough']],
  ['wall','ligne9/l9-concrete_wall_006',['diff','nor','rough']],
  ['steel','ligne9/l9-metal_plate',['diff','nor','rough']]
 ])tags.forEach((v,i)=>jobs.push(loader.loadAsync(new URL('./assets/'+path+'_'+v+'_512.jpg',import.meta.url).href).then(m=>{
  if(i===0)m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;
  M[k][['map','normalMap','roughnessMap'][i]]=m;M[k].normalScale.setScalar(low?.27:.49);M[k].needsUpdate=true;
 },()=>{})));
 const stat=new Assembly(),ceiling=new Assembly(),leaf=new Assembly(),clear=new Assembly();let a=stat;
 function add(k,g,xf){
  const scale=uvScale[k];
  if(scale){
   const b=g.index?g.toNonIndexed():g.clone();if(xf)b.applyMatrix4(xf);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    uv[2*i]=(nx>ny&&nx>nz?z:x)/scale;uv[2*i+1]=(ny>nx&&ny>nz?z:y)/scale;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,M[k],null,false);b.dispose();
  }else (k==='glass'?clear:a).add(g,M[k],xf,false);
  g.dispose();
 }
 // Flat indicator dies, stencil marks and stamping details below 3 cm do not need a bevel ring.
 const box=(k,x,y,z,w,h,d,r=.055,rot=[0,0,0])=>add(k,
  r<=.009||(low&&Math.min(w,h,d)<.031)?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,Math.min(r,w/3,h/3,d/3),1),
  matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?6:9)=>add(k,limb(s,t,r,r1,n),null);
 const tube=(k,pts,r)=>add(k,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),18,r,low?6:8,false),null);
 function sign(text,x,y,z,w,h,angle){
  const c=document.createElement('canvas');c.width=512;c.height=96;
  const g=c.getContext('2d');g.fillStyle='#24282c';g.fillRect(0,0,512,96);
  g.strokeStyle='#525757';g.lineWidth=4;g.strokeRect(4,4,504,88);
  g.fillStyle='#c9d2d7';g.font='600 35px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,color:0xb4bdc4}));
  m.position.set(x,y,z);m.rotation.y=angle;root.add(m);
 }
 const cut=(k,pts,x,y,z,w)=>add(k,profile(pts,w,.02),matrix([x,y,z]));
 const sources=[];
 function light(c,l,x,y,z,d){sources.push({c,l,x,y,z,d});}
 for(const d of ARCHIVE_DECKS){
  const w=d.x1-d.x0,l=d.z1-d.z0,x=(d.x0+d.x1)*.5,z=(d.z0+d.z1)*.5;
  box('floor',x,-.28,z,w,.56,l,.13);
  const c=Math.ceil(w/2.5),r=Math.ceil(l/2.5);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)
   box('floor',d.x0+(i+.5)*w/c,-.05,d.z0+(j+.5)*l/r,w/c-.037,.104,l/r-.04,.019);
 }
 // Recessed drain grates, with a second channel for the equipment feeds.
 for(let j=0;j<11;j++){
  const z=-172.25-j*3.1;
  box('steel',1.50,.017,z,2.38,.037,2.29,.029);
  box('black',1.50,.040,z,2.22,.012,2.13,.006);
  for(let i=0;i<(low?18:27);i++)box('dark',.440+i*(low?.123:.081),.049,z,low?.042:.032,.025,2.055,.006);
  for(const s of [-1,1])box('grey',1.50,.055,z+s*.58,2.23,.019,.048,.006);
  for(const x of [-3.03,5.1])for(let n=0;n<3;n++)box('yellow',x,.014,z+(n-1)*.48,.22,.014,.26,.004,[0,.30,0]);
 }
 for(const s of ARCHIVE_SOLIDS){
  const throat=s.id.startsWith('liaison')||s.id.startsWith('sas')||s.id.startsWith('butée');
  const h=throat?4.7:s.id.startsWith('annexe')?4.83:A.roof;
  const n=Math.ceil(Math.max(s.hx,s.hz)*2/3.6),longX=s.hx>s.hz;
  for(let j=0;j<n;j++){
   const k=(j+.5)/n*2-1;
   box('wall',s.x+(longX?k*s.hx:0),h*.5,s.z+(longX?0:k*s.hz),
       s.hx*2/(longX?n:1)+.004,h,s.hz*2/(longX?1:n)+.004,.095);
  }
 }
 for(let i=0;i<8;i++){
  const z=-171.70-i*4.68;
  for(const x of [-4.94,8.29]){
   if(x>0&&z<-194&&z>-203.5)continue;
   box('grey',x,2.88,z,.48,5.74,.44,.087);box('pewter',x,.24,z,.6,.43,.61,.065);
  }
  a=ceiling;
  box('steel',1.7,A.roof-.62,z,13.42,.27,.87,.115);
  for(const d of [-1,1]){
   const x=d<0?-4.94:8.29;
   if(d>0&&z<-194&&z>-203.5)continue;
   cut('grey',[[0,0],[d*1.72,1.42],[0,1.42]],x,A.roof-2.09,z,.34);
  }
  box('black',1.5,5.38,z,2.54,.29,.64,.098);box('ice',1.5,5.215,z,2.32,.031,.45,.013);
  for(const x of [.41,2.59])bar('steel',[x,5.38,z],[x,5.95,z],.081);
  a=stat;
  if(i%2===0)light(0xcbe4ff,148,1.5,5.02,z-1.6,14);
 }
 a=ceiling;
 box('dark',1.7,6.45,-188.8,14.18,.27,37.73,.11);
 box('grey',11.1,4.93,-198.66,5.3,.24,8.9,.075);
 for(const x of [-3.3,6.96]){
  const ink=x<0?'redline':'rubber';
  for(let j=0;j<3;j++){
   const y=5.28+j*.21;
   bar(ink,[x,y,-171.3],[x,y,-205.9],.072+j*.011);
   for(let i=0;i<8;i++){const z=-172.6-i*4.3;bar('steel',[x,y,z-.09],[x,y,z+.09],.103+j*.011);}
  }
 }
 a=stat;light(0xa6c9e6,66,1.55,3.8,-168.7,9);light(0xeecf9e,69,10.6,3.66,-198.8,10);
 box('task',11.15,4.51,-198.2,1.76,.04,.27);
  for(let i=0;i<A.racks;i++){
  const x=A.rackX,z=A.rackStart-i*A.rackPitch,mode=i%5===1||i%5===4?'blue':'rose';
  box('black',x,1.54,z,1.38,3.07,1.4,.109);box('grey',x,.132,z,1.43,.245,1.43,.064);
  box('dark',x+.696,1.62,z,.046,2.74,1.26,.020);
  for(const s of [-1,1]){
   box('steel',x+.726,1.60,z+s*.614,.102,2.89,.099,.034);
   for(const y of [.5,2.47]){
    box('pewter',x+.749,y,z+s*.66,.22,.16,.09,.028);
    bar('black',[x+.858,y,z+s*.654],[x+.877,y,z+s*.654],.025);
   }
  }
  box('steel',x+.635,3.051,z,.25,.095,1.36,.017);
  box('dark',x+.757,2.935,z,.11,.14,1.02,.022);
  for(const d of [-1,1])box('black',x+.758,1.6,z+d*.551,.088,2.64,.046,.017);
  box('dark',x,3.187,z,1.36,.282,1.37,.06);
  for(let k=0;k<8;k++)box('black',x+.688,3.195,z-.483+k*.139,.02,.094,.069,.004);
  for(let j=0;j<13;j++){
   const y=.38+j*.191;
   box(j%4===0?'steel':'grey',x+.724,y,z,.11,.15,1.03,.026);
   for(let k=0;k<4;k++){
    box('black',x+.784,y,z-.423+k*.114,.015,.063,.071,.007);
    if((i+j+k)%5!==0)box(j%5===3?'blue':mode,x+.795,y-.017,z-.42+k*.114,.013,.017,.027,.005);
   }
   box('pewter',x+.788,y,z+.35,.022,.03,.106,.007);
   if(j%3===0)box('green',x+.799,y+.035,z+.18,.014,.015,.034,.004);
  }
  for(const y of [1.32,1.70])bar('pewter',[x+.771,y,z+.47],[x+.885,y,z+.47],.032);
  bar('grey',[x+.88,1.32,z+.47],[x+.88,1.70,z+.47],.031);
  const pts=[[x,3.05,z],[x,3.42,z],[x+.21,3.78,z-.15],[-3.30,4.11,z-.25],[-3.30,5.35,z-.25]];
  tube('rubber',pts,.051);
  if(i===2||i===6||i===10||i===14)light(mode==='rose'?0xe35199:0x53a9fb,12,x+1.40,1.65,z,6);
 }
 function keyboard(x,y,z,sign){
  box('black',x,y,z,.33,.06,.52,.034);
  for(let a=0;a<3;a++)for(let b=0;b<8;b++)
   box('pewter',x+(a-1)*.066*sign,y+.038,z+(b-3.5)*.043,.043,.018,.026,.004);
 }
 function computer(x,z,sign,y=1.09){
  box('black',x,y+.051,z,.50,.092,.52,.038);
  bar('steel',[x,y+.08,z],[x+sign*.057,y+.36,z],.086);
  const angle=[0,0,sign*-.21],xx=x+sign*.076;
  box('grey',xx,y+.47,z,.127,.53,.73,.079,angle);
  box('pewter',xx-sign*.067,y+.47,z,.045,.468,.665,.038,angle);
  box('screen',xx-sign*.091,y+.47,z,.022,.406,.598,.033,angle);
  for(let n=0;n<6;n++){
   const sy=y+.34+n*.047;
   box(n===0?'ice':'data',xx-sign*(.113+(sy-y-.47)*.207),sy,z-.10+(n%2)*.056,.012,.008,.332-(n%3)*.06,.002,angle);
  }
  keyboard(x-sign*.55,y+.038,z,sign);
 }
 for(const {x,z} of A.desks){
  for(const s of [-1,1]){
   box('grey',x,.49,z+s*1.07,1.37,.96,.53,.079);
   for(let i=0;i<3;i++){
    box('steel',x-.665,.32+i*.217,z+s*1.07,.06,.166,.44,.023);
    box('pewter',x-.72,.345+i*.217,z+s*1.07,.064,.03,.21,.012);
   }
  }
  box('steel',x,1.05,z,1.45,.14,2.78,.068);
  for(const s of [-1,1])computer(x+.26,z+s*.54,1);
  box('black',x+.59,2.18,z,.34,.19,2.64,.073);box('task',x+.58,2.066,z,.21,.04,2.45,.012);
  light(0xffd5a5,21,x+.36,2.02,z,5);
  // Tucked beside the console so the approach remains accessible.
  const chairX=x-.96,chairZ=z+1.83;
  bar('rubber',[chairX,.65,chairZ],[chairX,.79,chairZ],.326,.31,18);
  bar('pewter',[chairX,.25,chairZ],[chairX,.65,chairZ],.066,.049,10);
  box('grey',chairX+.141,.624,chairZ,.33,.041,.045,.014);
  for(let j=0;j<5;j++){
   const a=j*2*Math.PI/5,dx=Math.sin(a)*.35,dz=Math.cos(a)*.35;
   bar('pewter',[chairX,.26,chairZ],[chairX+dx,.135,chairZ+dz],.041,.033);
   bar('rubber',[chairX+dx-.034,.083,chairZ+dz],[chairX+dx+.034,.083,chairZ+dz],.077,.077,10);
  }
  tube('rubber',[[x+.5,1.11,z],[x+.86,1.02,z],[x+1.15,.59,z+.11],[x+1.46,.46,z+.21],[x+1.55,1.06,z+.29]],.036);
 }
 for(const {x,z} of A.glass){
  box('grey',x,.421,z,1.34,.83,2.44,.073);box('steel',x,.858,z,1.36,.086,2.46,.04);
  const sign=x<0?1:-1;
  for(const side of [-1,1]){
   const zz=z+1.11*side;
   box('pewter',x-sign*.655,1.29,zz,.049,.85,.047,.013);
   box('pewter',x+sign*.655,1.29,zz,.049,.85,.047,.013);
   box('glass',x,1.295,zz,1.30,.84,.018,.006);
   box('grey',x+sign*.657,.51,z+.57*side,.066,.57,1.04,.034);
   box('pewter',x+sign*.695,.68,z+.57*side,.069,.046,.33,.011);
  }
  box('glass',x+sign*.653,1.293,z,.017,.84,2.22,.005);
  box('glass',x,1.718,z,1.32,.018,2.23,.005);
  box('steel',x,1.737,z,1.37,.056,2.32,.017);
  box('task',x-sign*.22,1.699,z,.079,.016,2.14,.005);
  for(let i=0;i<2;i++){
   const zz=z-.53+i*1.13;
   bar('bronze',[x,1.18,zz-.315],[x,1.18,zz+.315],.221,.218,10);
   for(const s of [-1,1])bar('pewter',[x,1.18,zz+s*.246],[x,1.18,zz+s*.315],.235,.219,12);
   box('dark',x,.98,zz,.69,.19,.70,.043);
   for(const s of [-1,1])box('steel',x+s*.22,1.19,zz,.081,.075,.36,.027);
  }
  light(0xffdcaf,3.3,x-sign*.28,1.655,z,3.8);
 }
 sign('01  ·  CONSULTATION',6.083,2.14,A.read.z,1.23,.23,-Math.PI/2);
 sign('02  ·  SAUVEGARDE',6.083,2.14,A.copy.z,1.23,.23,-Math.PI/2);
 sign('ARCHIVES SECONDAIRES',8.235,4.23,-198.67,1.88,.35,-Math.PI/2);
 const {x:sx,z:sz}=A.side;
 box('steel',sx,.60,sz,1.74,1.14,1.14,.117);
 box('grey',sx,.63,sz+.563,1.43,.72,.125,.061);
 computer(sx+.24,sz+.01,-1,1.16);
 for(const z of [-194.38,-202.96]){
  box('pewter',8.62,2.17,z,.47,4.32,.42,.089);box('yellow',8.57,.82,z,.54,1.34,.48,.063);
 }
 box('steel',8.6,4.42,-198.67,.67,.67,8.85,.106);
 box('ice',8.31,4.018,-198.67,.05,.058,3.21,.018);
 const G=A.gate;
 for(const d of [-1,1]){
  const x=G.x+d*2.35;
  box('steel',x,2.45,G.z,.42,4.9,.93,.114);box('yellow',x,1.17,G.z+.44,.27,1.62,.12,.038);
  box('ice',x,3.54,G.z+.49,.18,.22,.08,.034);
 }
 box('grey',G.x,4.65,G.z,4.67,.82,1.02,.121);box('ice',G.x,4.45,G.z+.56,2.91,.042,.044,.014);
 sign('SALLE DE VEILLE',G.x,4.82,G.z+.528,1.72,.32,0);
 a=leaf;
 box('dark',G.x,2.1,G.z,4.22,4.2,.51,.137);
 for(const d of [-1,1]){
  cut('steel',[[0,.28],[d*1.70,.47],[d*1.96,2.35],[d*1.75,3.66],[0,3.98]],G.x,0,G.z+.25,.13);
  box('grey',G.x+d*1.11,2.00,G.z+.35,.82,2.22,.15,.166,[0,0,d*.17]);
 }
 a=stat;
 box('grey',3.3,.635,A.finish.z,.69,1.26,.86,.095);
 box('steel',3.3,1.24,A.finish.z,.74,.212,.91,.086,[0,0,-.17]);
 box('green',3.23,1.37,A.finish.z,.31,.033,.24,.013,[0,0,-.17]);
 light(0xadc8ec,55,1.55,3.95,-208.7,8);
 const mats=new Map(Object.entries(M).map(([k,v])=>[v,k]));
 const batches=[];
 for(const [assembly,parent] of [[stat,root],[ceiling,roof],[leaf,gate],[clear,root]]){
  batches.push(...assembly.build(parent));
  for(const item of assembly.items)item.geometry.dispose();
  assembly.items.length=0;
 }
 for(const mesh of batches)mesh.name='ARCHIVE / '+(mats.get(mesh.material)||'alloy');
 const lamps=Array.from({length:low?7:10},()=>{const t=new T.PointLight(0xffffff,0,1,2);root.add(t);return t;});
 return {ready:Promise.all(jobs),update(state,visible,cutaway=false,z=0){
  root.visible=visible;roof.visible=!cutaway;if(!visible)return;
  gate.position.y=state.archiveGate*5.31;
  sources.sort((a,b)=>Math.max(0,Math.abs(a.z-z)-a.d*.27)-Math.max(0,Math.abs(b.z-z)-b.d*.27));
  lamps.forEach((lamp,i)=>{const s=sources[i];lamp.color.setHex(s.c);lamp.intensity=s.l;lamp.distance=s.d;lamp.position.set(s.x,s.y,s.z);});
 },stats:()=>({batches:batches.length,racks:A.racks,activeLights:lamps.length,triangles:batches.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)})};
}
