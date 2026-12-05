import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {Assembly,bevelBox,matrix} from './geo.js';
import {GYM_ACTIVITY_WALL} from './hideout-district-layout.js?v=access-v2';
import {FITNESS_PROGRAMS,FITNESS_TARGET,TREADMILL_SIZE,TREADMILL_SPEED,fitnessBonuses,fitnessTime} from './hideout-fitness.js';

export const GYM_BOARD=Object.freeze({
 width:1.846,height:.956,screenW:1.586,screenH:.793,screenY:.029,screenZ:.102,
 wallFace:4.56
});
export function drawGymActivity(canvas,hero,fitness,session=null){
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const accent=hero==='lylu'?'#81d8ff':'#ffb0ca',ink='#e7f2ef',muted='#a9bec6';
 const plan=FITNESS_PROGRAMS[session?.id],live=!!plan;
 const progress=live?session.elapsed/(plan.reps*plan.duration):fitness.sessions/FITNESS_TARGET;
 const ratio=Math.max(0,Math.min(1,progress||0));
 const {melee,movement,resistance}=fitnessBonuses(fitness);
 const clock=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds)%60).padStart(2,'0');
 ctx.save();ctx.scale(canvas.width/640,canvas.height/320);
 const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const text=(message,x,y,px,color=ink,weight=700,align='left',max)=>{
  ctx.font=weight+' '+px+'px '+(px>=50?DOTO_CANVAS:'system-ui, sans-serif');ctx.fillStyle=color;ctx.textAlign=align;
  if(max)ctx.fillText(message,x,y,max);else ctx.fillText(message,x,y);
 };
 rect('#0b161a',0,0,640,320);
 rect('#182b32',0,0,640,48);
 rect(accent,17,14,4,20);
 text('AEGIS  /  ENTRAÎNEMENT',31,31,20);
 text(hero.toUpperCase(),618,31,20,accent,800,'right');
 rect('#111f24',16,61,608,148);
 text(live?plan.label.toUpperCase():'SÉANCES VALIDÉES',30,86,20,muted,760,'left',410);
 text(live?clock(session.elapsed):String(fitness.sessions).padStart(2,'0'),30,150,55,ink,800,'left',358);
 if(live){
  text(plan.timed?'OBJECTIF TEMPS':'RÉPÉTITIONS',603,119,15,muted,700,'right');
  text(plan.timed?fitnessTime(plan.reps*plan.duration):session.reps+' / '+plan.reps,603,150,26,accent,800,'right');
 }else{
  text('OBJECTIF  '+FITNESS_TARGET,603,115,16,muted,700,'right');
  text('CUMUL  '+fitnessTime(fitness.seconds),603,149,22,accent,800,'right');
 }
 for(let i=0;i<24;i++)rect('#2e4149',30+i*24,174,21,12);
 for(let i=0;i<24;i++){
  const fill=Math.min(1,Math.max(0,ratio*24-i));
  if(fill)rect(accent,30+i*24,174,21*fill,12);
 }
 const stats=[['FORCE',melee-1],['AGILITÉ',movement-1],['RÉSISTANCE',1-resistance]];
 for(const [i,[name,value]] of stats.entries()){
  const x=16+i*205;
  rect('#19292e',x,221,198,82);rect('#344651',x,221,198,2);
  text(name,x+13,246,16,muted);
  text('+'+(Math.round(value*1000)/10).toLocaleString('fr-FR')+' %',x+13,282,27,ink,800);
 }
 ctx.restore();
}

export function buildGymBoard(T,monitor,materials,{apartment=false}={}){
 const steel=materials.get('Métal brossé'),rubber=materials.get('Cuir et joints');
 const charcoal=new T.MeshStandardMaterial({name:'AEGIS / coque du tableau',color:0x394b52,metalness:.40,roughness:.65});
 const ceramic=new T.MeshStandardMaterial({name:'AEGIS / flasques du tableau',color:0x998e69,metalness:.36,roughness:.69});
 const status=new T.MeshBasicMaterial({name:'AEGIS / témoin de séance',color:0x586365,toneMapped:false});
 const a=new Assembly(),at=(m,d,p,r=.008)=>{
  const geometry=r&&Math.min(...d)>=.026?bevelBox(...d,r,1):new T.BoxGeometry(...d);
  a.add(geometry,m,matrix(p,[0,0,0]),false);geometry.dispose();
 };
 const peg=(x,y,z,material=steel)=>a.limb(material,[x,y,z-.013],[x,y,z+.004],.015,.013,false);
 const rear=apartment?-.014:-.111;
 // Two load-bearing wall cleats and visible lower captive screws.
 for(const side of [-1,1]){
  const x=side*.70;
  at(steel,[.129,.496,.031],[x,0,rear],.010);
  at(charcoal,[.074,.34,.044],[x,0,(rear+.014)/2],.013);
  for(const yy of [-.202,.202])peg(x,yy,rear+.022);
 }
 at(charcoal,[1.846,.956,.118],[0,0,.026],.043);
 at(steel,[1.711,.868,.040],[0,.020,.071],.023);
 at(rubber,[1.616,.821,.016],[0,.029,.092],.012);
 for(const side of [-1,1]){
  const x=side*.872;
  for(const yy of [-.404,.404]){
   at(ceramic,[.096,.125,.047],[x,yy,.078],.014);peg(x,yy,.109,rubber);
  }
  for(let i=0;i<8;i++)at(rubber,[.034,.012,.014],[x,-.185+i*.049,.087],0);
 }
 at(steel,[.48,.016,.026],[0,-.418,.095],.003);
 at(rubber,[.094,.029,.024],[.634,-.426,.087],.005);
 at(status,[.062,.013,.012],[.634,-.426,.103],.002);
 // Cable leaves the underside, then runs against the plaster in a closed raceway.
 if(apartment){
  const u=-.538;
  at(charcoal,[.054,.598,.034],[u,-.745,.012],.006);
  for(const yy of [-.593,-.803,-.994])at(steel,[.076,.023,.042],[u,yy,.014],.004);
  at(ceramic,[.129,.075,.038],[u,-1.025,.016],.009);
  for(let i=0;i<3;i++)at(rubber,[.034,.008,.015],[u,-.477-i*.016,.032],.002);
 }
 a.build(monitor);for(const q of a.items)q.geometry.dispose();a.items.length=0;
 return status;
}

export function createGymEquipment(T,root,materials,{matPose,monitorPose}={}){
 const steel=materials.get('Métal brossé'),frame=materials.get('Cadres anthracite'),rubber=materials.get('Cuir et joints');
 const red=materials.get('Tissu rose'),body=new Assembly();
 const treadmill=new T.Group();treadmill.name='Gym / tapis de course';root.add(treadmill);
 const {x,z}=FITNESS_PROGRAMS.treadmill.anchor;
 treadmill.position.set(x,0,z);
 const {w,d,h}=TREADMILL_SIZE;
 const box=(assembly,material,dimensions,position,round=.018,rotation=[0,0,0])=>assembly.box(material,dimensions,position,rotation,round,false);
 box(body,frame,[w,.12,d],[0,.075,0],.035);
 box(body,steel,[w-.045,.06,.24],[0,.108,-d/2+.13],.026);
 box(body,frame,[w-.07,.043,.15],[0,.124,d/2-.078],.017);
 for(const side of [-1,1]){
  const rail=side*(w/2-.048);
  box(body,steel,[.074,.039,d-.07],[rail,h-.025,.01],.011);
  box(body,rubber,[.05,.014,d-.24],[rail,h-.009,.025],.006);
  for(const z of [-.61,.62]){
   box(body,rubber,[.13,.052,.17],[rail,.035,z],.013);
   body.limb(steel,[rail,.120,z],[rail,.136,z],.016,.016,false);
  }
  body.limb(frame,[rail,.12,-.64],[rail*.90,.91,-.50],.036,.030,false);
  body.limb(steel,[rail*.90,.84,-.50],[rail*.83,.84,-.15],.027,.023,false);
  body.limb(rubber,[rail*.83,.84,-.29],[rail*.83,.84,-.02],.031,.026,false);
 }
 body.limb(steel,[-.343,.895,-.50],[.343,.895,-.50],.025,.025,false);
 box(body,frame,[.43,.071,.27],[0,.924,-.47],.025,[.21,0,0]);
 box(body,steel,[.351,.013,.141],[0,.964,-.486],.012,[.21,0,0]);
 box(body,red,[.065,.024,.024],[0,.963,-.374],.007);
 body.build(treadmill);
 const beltCanvas=document.createElement('canvas');beltCanvas.width=64;beltCanvas.height=128;
 const beltDraw=beltCanvas.getContext('2d');beltDraw.fillStyle='#20262b';beltDraw.fillRect(0,0,64,128);
 for(let y=3;y<128;y+=4){beltDraw.fillStyle=y%16===3?'#3c434b':'#30363b';beltDraw.fillRect(0,y,64,1);}
 const beltTexture=new T.CanvasTexture(beltCanvas);beltTexture.colorSpace=T.SRGBColorSpace;beltTexture.wrapT=T.RepeatWrapping;beltTexture.repeat.y=11;
 const belt=new T.Mesh(new T.PlaneGeometry(w-.174,d-.29),new T.MeshStandardMaterial({map:beltTexture,roughness:.94}));
 belt.name='Bande antidérapante';belt.rotation.x=-Math.PI/2;belt.position.set(0,h,.019);treadmill.add(belt);

 const mat=new T.Group();mat.name='Gym / tapis d’exercices';root.add(mat);
 const anchor={...FITNESS_PROGRAMS.mat.anchor,...matPose};mat.position.set(anchor.x,anchor.elevation-.019,anchor.z);
 const pad=new Assembly(),foam=new T.MeshStandardMaterial({color:0x284651,roughness:.93});
 box(pad,rubber,[.77,.013,1.94],[0,.0065,0],.006);
 box(pad,foam,[.73,.012,1.90],[0,.012,0],.005);
 for(const sign of [-1,1]){
  box(pad,frame,[.019,.005,1.84],[sign*.345,.016,0],.002);
  for(let i=0;i<11;i++)box(pad,rubber,[.63,.002,.006],[0,.018,sign*(.09+i*.075)],.0007);
 }
 pad.build(mat);

 const monitor=new T.Group();monitor.name='Gym / écran d’activité mural';root.add(monitor);
 const mountPose=monitorPose??GYM_ACTIVITY_WALL.mount;
 monitor.position.set(mountPose.x,mountPose.y,mountPose.z);monitor.rotation.y=mountPose.yaw;
 const lamp=buildGymBoard(T,monitor,materials,{apartment:!!monitorPose});
 const display=document.createElement('canvas');display.width=640;display.height=320;
 const displayTexture=new T.CanvasTexture(display);displayTexture.colorSpace=T.SRGBColorSpace;
 displayTexture.generateMipmaps=false;displayTexture.minFilter=T.LinearFilter;
 const screen=new T.Mesh(new T.PlaneGeometry(GYM_BOARD.screenW,GYM_BOARD.screenH),new T.MeshBasicMaterial({map:displayTexture,toneMapped:false}));
 screen.name='Gym / dalle du tableau d’entraînement';screen.position.set(0,GYM_BOARD.screenY,GYM_BOARD.screenZ);monitor.add(screen);
 let key='',beltPhase=0;
 refreshDoto(()=>{key='';});
 function update(hero,fitness,session,dt){
  if(session?.id==='treadmill'){
   beltPhase=(beltPhase+11*TREADMILL_SPEED*dt/(d-.29))%1;
   beltTexture.offset.y=beltPhase;
  }
  const clock=session?Math.floor(session.elapsed):0,state=[hero,fitness.sessions,fitness.seconds,session?.id,session?.reps,clock].join('/');
  if(state!==key){key=state;lamp.color.setHex(session?(hero==='lylu'?0x81d8ff:0xffb0ca):0x586365);drawGymActivity(display,hero,fitness,session);displayTexture.needsUpdate=true;}
 }
 return {update,screen:display,snapshot:()=>({treadmill:treadmill.position.toArray(),mat:mat.position.toArray(),monitor:monitor.position.toArray(),belt:beltPhase})};
}
