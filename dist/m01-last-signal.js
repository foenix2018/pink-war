import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export function signalState({hold=null,restored=false}={}){
 if(restored)return {phase:'restored',percent:100};
 if(hold?.name!=='copie'||!(hold.total>0))return {phase:'standby',percent:0};
 return {phase:'copy',percent:Math.round(Math.max(0,Math.min(.99,1-hold.remaining/hold.total))*100)};
}

// Local authored exhibit apparatus: geometry shares the existing registry desk collision footprint.
export function createLastSignal(T,group,{top,M,low=false,characterId='ghju'}={}){
 const root=new T.Group();root.name='VEILLE-4 / terminaux de secours';root.position.set(.13,top,-.393);group.add(root);
 const canvas=document.createElement('canvas');canvas.width=448;canvas.height=256;
 const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const screenMaterial=new T.MeshBasicMaterial({map:texture,toneMapped:false});
 const roomTint=characterId==='lylu'?0x88beff:0xff9bc5;
 const warm=new T.MeshBasicMaterial({color:0xe9a75f,toneMapped:false}),signal=new T.MeshBasicMaterial({color:0x84e6ce,toneMapped:false});
 const quiet=new T.MeshBasicMaterial({color:0x364844,toneMapped:false}),keycap=new T.MeshStandardMaterial({color:0x343e3b,roughness:.71,metalness:.1});
 const housing=new T.MeshStandardMaterial({color:0xaba493,roughness:.68,metalness:.25});
 const ox=new T.MeshStandardMaterial({color:0x726550,roughness:.54,metalness:.34});
 const box=new T.BoxGeometry(1,1,1),barrel=new T.CylinderGeometry(1,1,1,low?8:12),bezel=new T.CylinderGeometry(.85,1,1,8,1,false,Math.PI/8);
 const work=new Map(),tmp=new T.Object3D();
 function part(m,px,py,pz,w,h,d,geo=box,rot=0){
  if(!work.has(m))work.set(m,[]);tmp.rotation.set(rot,0,0);tmp.position.set(px,py,pz);tmp.scale.set(w,h,d);tmp.updateMatrix();
  work.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 // Stepped screen housing, recessed glass and key tray.
 part(M.dark,0,.033,-.055,.66,.066,.457);
 part(ox,0,.14,-.07,.59,.25,.50,box,-.11);
 part(housing,0,.43,-.071,.488,.365,.282,bezel,Math.PI/2+.088);
 part(M.dark,0,.435,.115,.85,.572,.085,box,-.088);
 part(M.steel,0,.728,.107,.82,.035,.068,box,-.088);
 part(M.steel,0,.151,.146,.82,.035,.068,box,-.088);
 for(const x of [-.42,.42]){
  part(M.steel,x,.437,.116,.039,.558,.073,box,-.088);
  part(housing,x,.447,-.073,.056,.489,.418,box,-.088);
 }
 part(M.paintedMetal,0,.058,.247,.665,.079,.246,box,-.085);
 for(let row=0;row<4;row++)for(let col=0;col<11;col++){
  const w=row===3&&col===2?.205:.037;
  if(row===3&&col>2&&col<7)continue;
  const x=(col-5)*.047+(w>.09?.094:0);
  part((row===0&&col%4===0)?ox:keycap,x,.107-(row*.003),.162+row*.046,w,.024,.034,box,-.085);
 }
 for(let i=0;i<6;i++)part(M.dark,.44,.295+i*.053,-.135,.018,.021,.18);
 for(const s of [-1,1])for(const y of [.189,.685])part(M.steel,s*.406,y,.164,.015,.017,.024,barrel,Math.PI/2);
 // A removable offline cartridge and its own guide, visibly distinct from the printer.
 part(M.dark,.58,.057,-.039,.241,.114,.388);
 part(M.paintedMetal,.588,.105,-.027,.192,.086,.319,box,-.14);
 part(housing,.583,.147,-.028,.138,.011,.182,box,-.14);
 part(M.dark,.585,.093,.132,.133,.024,.022);
 // Raised rear cable and strain-reduction sheath are small geometry, not game logic.
 const rail=new T.CatmullRomCurve3([[.59,.094,-.17],[.57,.087,-.28],[.39,.071,-.33],[.27,.063,-.265]].map(p=>new T.Vector3(...p)));
 const harness=new T.Mesh(new T.TubeGeometry(rail,low?10:21,.014,low?5:7),M.dark);root.add(harness);
 part(M.steel,.53,.056,-.225,.112,.13,.061,bezel,Math.PI/2);
 part(M.wood,-.54,.014,.017,.18,.025,.32);
 part(M.paper,-.542,.033,.014,.152,.013,.277,box,-.04);
 function finish(parent){
  for(const [m,gs] of work){
   const g=mergeGeometries(gs);gs.forEach(o=>o.dispose());if(g)parent.add(new T.Mesh(g,m));
  }
  work.clear();
 }
 finish(root);
 const backdrop=new T.Group();backdrop.name='VEILLE-4 / distribution de la réserve';
 backdrop.position.set(-14.21,0,-83.55);backdrop.rotation.y=-Math.PI/2;group.parent.add(backdrop);
 // Flush service backing on the unbroken party wall; the outline never reaches the traffic lane.
 const board=new T.MeshStandardMaterial({color:0x4c5753,roughness:.91,metalness:.27});
 const plate=new T.MeshStandardMaterial({color:0x353c3a,roughness:.84,metalness:.34});
 part(M.dark,0,1.10,.014,4.27,1.97,.062);
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.695;
  part(i%2?plate:board,x,1.1,.053,.681,1.92,.025);
  part(M.steel,x,.645,.069,.657,.044,.026);
  for(const k of [-1,1])for(const y of [.218,1.984])part(M.steel,x+k*.315,y,.081,.017,.021,.019,barrel,Math.PI/2);
 }
 for(const y of [.24,.68,2.025]){
  part(M.dark,0,y,.094,4.22,.048,.047);
  for(let i=0;i<8;i++){const x=(i-3.5)*.526;part(M.paintedMetal,x,y,.113,.039,.079,.031);}
 }
 const pipePoint=(ax,ay,az,bx,by,bz,r)=>{
  const va=new T.Vector3(ax,ay,az),vb=new T.Vector3(bx,by,bz),mid=va.clone().lerp(vb,.5),line=vb.sub(va);
  tmp.position.copy(mid);tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),line.clone().normalize());tmp.scale.set(r,line.length(),r);tmp.updateMatrix();
  if(!work.has(ox))work.set(ox,[]);work.get(ox).push(barrel.toNonIndexed().applyMatrix4(tmp.matrix));
 };
 for(const k of [0,.072]){
  pipePoint(-1.88,1.62+k,.117,-.75,1.62+k,.117,.020);
  pipePoint(-1.88,1.62+k,.117,-1.88,2.56+k,.117,.020);
  pipePoint(.68,.72+k,.114,1.87,.72+k,.114,.019);
  pipePoint(1.87,.72+k,.114,1.87,1.29+k,.114,.019);
 }
 part(M.paintedMetal,-.70,1.59,.102,.47,.54,.12);
 part(M.dark,-.70,1.76,.17,.399,.104,.026);
 for(let i=0;i<5;i++)part(M.steel,-.86+i*.077,1.44,.17,.037,.13,.025);
 part(M.paintedMetal,1.86,1.43,.107,.40,.36,.15);
 part(M.dark,1.86,1.46,.188,.31,.14,.026);
 // Lamp housing and a restricted glow contained by frosted glass.
 part(M.dark,.28,2.16,.116,2.13,.14,.20);
 part(M.steel,.28,2.21,.113,2.15,.048,.197);
 part(M.dark,.28,2.095,.133,1.84,.045,.155);
 finish(backdrop);
 const bayLamp=new T.Mesh(new T.BoxGeometry(1.78,.045,.076),quiet);bayLamp.position.set(.28,2.084,.18);backdrop.add(bayLamp);
 const powerLamp=new T.Mesh(new T.BoxGeometry(.20,.025,.02),warm);powerLamp.position.set(-.70,1.77,.188);backdrop.add(powerLamp);
 const label=document.createElement('canvas');label.width=512;label.height=106;
 const e=label.getContext('2d');e.fillStyle='#cec3a4';e.fillRect(0,0,512,106);e.strokeStyle='#4b4e45';e.lineWidth=7;e.strokeRect(4,4,504,98);
 e.font='bold 30px monospace';e.fillStyle='#2e3c36';e.fillText('RÉSERVE / POSTE 04',28,44);e.font='600 19px monospace';e.fillText('ARCHIVES · SECOURS HORS RÉSEAU',26,76);
 const labelTexture=new T.CanvasTexture(label);labelTexture.colorSpace=T.SRGBColorSpace;
 const labelPlate=new T.Mesh(new T.PlaneGeometry(1.24,.257),new T.MeshStandardMaterial({map:labelTexture,roughness:.72}));
 labelPlate.position.set(.29,1.86,.079);backdrop.add(labelPlate);
 box.dispose();barrel.dispose();bezel.dispose();
 const screen=new T.Mesh(new T.PlaneGeometry(.742,.471),screenMaterial);
 screen.rotation.x=-.088;screen.position.set(0,.438,.164);root.add(screen);
 const lamp=new T.Mesh(new T.SphereGeometry(.023,10,7),warm);lamp.position.set(.349,.182,.183);root.add(lamp);
 const cartridge=new T.Mesh(new T.SphereGeometry(.015,8,6),quiet);cartridge.position.set(.595,.133,.139);root.add(cartridge);
 const fill=new T.PointLight(0x86dcc7,0,4.7,1.9);fill.position.set(-.05,.93,.32);root.add(fill);
 let last=null,state=signalState(),count=0;
 function print(text,x,y,size,color='#b3f0d7'){c.font='600 '+size+'px monospace';c.fillStyle=color;c.fillText(text,x,y);}
 function draw(now){
  const {phase,percent}=now,key=phase+':'+Math.floor(percent/2);
  if(last===key)return;last=key;count++;
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0c201e');g.addColorStop(1,'#111c1a');c.fillStyle=g;c.fillRect(0,0,448,256);
  c.fillStyle='#ceddcc0a';for(let k=0;k<256;k+=4)c.fillRect(0,k,448,1);
  c.strokeStyle='#a1ead260';c.lineWidth=1;c.strokeRect(10.5,10.5,427,235);
  print('VESPER / ARCHIVES VÉGÉTALES',22,37,19);
  c.fillStyle='#8fd5ba75';c.fillRect(22,48,403,1);
  if(phase==='standby'){
   print('LECTEUR HORS RÉSEAU',23,92,25);
   print('BATTERIE SECOURS · VEILLE',23,132,17,'#c7ab75');
   print('BANDE LOCALE / EN ATTENTE',23,220,16,'#a5bba7');
  }else if(phase==='copy'){
   print('VEILLE-4 / RESTAURATION',22,85,22);
   print('RECONSTRUCTION DU SIGNAL',22,112,17);
   c.strokeRect(23,148,398,21);c.fillStyle='#79cbb4';c.fillRect(26,151,391*percent/100,15);
   print(String(percent).padStart(2,'0')+' % / LECTURE LOCALE',24,198,18);
   print('CONNEXION RÉSEAU : NON',24,230,15,'#c7ab75');
  }else{
   print('VEILLE-4 / FRAGMENT RESTAURÉ',22,81,20);
   print('17.11.2189  /  05 h 58',23,109,17,'#d3bf91');
   c.beginPath();c.strokeStyle='#82d7b6';c.moveTo(23,149);
   for(let i=1;i<=200;i++){const t=i/200,e=Math.sin(Math.PI*t)*(.32+.68*Math.abs(Math.sin(t*21)));c.lineTo(23+398*t,149+27*e*Math.sin(i*1.05)*Math.cos(i*.47));}c.stroke();
   print('SUITE CHIFFRÉE',23,221,17,'#e1ba7d');
  }
  texture.needsUpdate=true;
 }
 function update(progress,t){
  state=signalState(progress);draw(state);
  lamp.material=state.phase==='standby'?warm:signal;
  cartridge.material=state.phase==='standby'?quiet:signal;
  bayLamp.material=state.phase==='standby'?quiet:signal;powerLamp.material=lamp.material;
  fill.color.setHex(state.phase==='restored'?roomTint:0x86dcc7);
  fill.intensity=state.phase==='standby'?.4:state.phase==='copy'?7+state.percent*.037:11;
 }
 update({},0);
 return{update,stats:()=>({...state,frames:count})};
}
