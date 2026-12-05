import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {Assembly} from './geo.js';
import {GYM_ACTIVITY_WALL} from './hideout-district-layout.js?v=access-v2';
import {FITNESS_PROGRAMS,FITNESS_TARGET,TREADMILL_SIZE,TREADMILL_SPEED,fitnessBonuses,fitnessTime} from './hideout-fitness.js';

const TAU=Math.PI*2;

export function drawGymActivity(canvas,hero,fitness,session=null){
 const ctx=canvas.getContext('2d'),accent=hero==='lylu'?'#65caff':'#ff73aa',w=canvas.width,h=canvas.height;
 ctx.save();ctx.scale(w/640,h/320);
 ctx.fillStyle='#0a1721';ctx.fillRect(0,0,640,320);
 ctx.fillStyle='#101f2c';ctx.fillRect(0,0,640,64);
 ctx.fillStyle=accent;ctx.fillRect(29,25,4,22);
 ctx.font='700 25px '+DOTO_CANVAS;ctx.fillStyle='#e6f4fa';ctx.fillText('ACTIVITÉ AEGIS',45,43);
 ctx.font='600 15px '+DOTO_CANVAS;ctx.fillStyle=accent;ctx.textAlign='right';ctx.fillText(hero.toUpperCase(),610,42);
 ctx.lineWidth=12;ctx.lineCap='round';
 const ring=(radius,progress,track,color)=>{
  ctx.strokeStyle=track;ctx.beginPath();ctx.arc(139,181,radius,0,TAU);ctx.stroke();
  if(progress>0){ctx.strokeStyle=color;ctx.beginPath();ctx.arc(139,181,radius,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,progress));ctx.stroke();}
 };
 ring(88,fitness.sessions/FITNESS_TARGET,'#273b48',accent);
 if(session)ring(67,session.elapsed/(FITNESS_PROGRAMS[session.id].reps*FITNESS_PROGRAMS[session.id].duration),'#25313d','#83ebdb');
 ctx.textAlign='center';ctx.fillStyle='#eff7fb';ctx.font='750 45px '+DOTO_CANVAS;
 ctx.fillText(Math.min(FITNESS_TARGET,fitness.sessions)+'/100',139,189);
 ctx.fillStyle='#b8cbd7';ctx.font='600 15px '+DOTO_CANVAS;ctx.fillText(fitness.sessions>FITNESS_TARGET?fitness.sessions+' AU TOTAL':'SÉANCES',139,215);
 ctx.textAlign='left';ctx.fillStyle='#eaf3f9';ctx.font='700 20px '+DOTO_CANVAS;
 ctx.fillText(session?FITNESS_PROGRAMS[session.id].label:'Dossier '+hero.toUpperCase(),267,109);
 ctx.fillStyle='#b8cbd7';ctx.font='17px '+DOTO_CANVAS;
 ctx.fillText('Temps cumulé   '+fitnessTime(fitness.seconds),267,144);
 if(session){ctx.fillStyle='#83ebdb';ctx.fillText('En séance        '+fitnessTime(session.elapsed),267,172);}
 const {melee,movement,resistance}=fitnessBonuses(fitness);
 ctx.fillStyle='#7593a1';ctx.fillRect(267,194,336,1);
 for(const [i,[name,value]] of [['Force',melee-1],['Agilité',movement-1],['Résistance',1-resistance]].entries()){
  const y=224+i*30;ctx.fillStyle='#d5e5ee';ctx.fillText(name,267,y);
  ctx.textAlign='right';ctx.fillStyle=accent;ctx.fillText('+'+(Math.round(value*1000)/10).toLocaleString('fr-FR')+' %',602,y);ctx.textAlign='left';
 }
 ctx.restore();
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
 const mount=new Assembly();
 if(monitorPose){
  // Screw-fixed trunking and strain relief on the new north partition.
  box(mount,frame,[.051,.91,.042],[-.44,-.68,.016],.009);
  for(const yy of [-1.03,-.74,-.45])box(mount,steel,[.071,.029,.044],[-.44,yy,.027],.004);
  box(mount,rubber,[.143,.101,.027],[-.44,-1.16,.025],.010);
  mount.limb(steel,[-.44,-.24,.032],[-.28,-.35,.067],.012,.012,false);
 }
 box(mount,steel,[.91,.56,.14],[0,0,-.077],.031);
 box(mount,frame,[1.52,.83,.094],[0,0,.014],.037);
 box(mount,rubber,[1.42,.73,.027],[0,0,.065],.029);
 for(const side of [-1,1])for(const y of [-.349,.349])mount.limb(steel,[side*.672,y,.080],[side*.672,y,.089],.014,.014,false);
 for(let i=0;i<6;i++)box(mount,steel,[.044,.009,.005],[.30+i*.052,-.382,.061],.002);
 mount.build(monitor);
 const display=document.createElement('canvas');display.width=640;display.height=320;
 const displayTexture=new T.CanvasTexture(display);displayTexture.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(1.34,.67),new T.MeshBasicMaterial({map:displayTexture,toneMapped:false}));
 screen.position.z=.081;monitor.add(screen);
 let key='',beltPhase=0;
 refreshDoto(()=>{key='';});
 function update(hero,fitness,session,dt){
  if(session?.id==='treadmill'){
   beltPhase=(beltPhase+11*TREADMILL_SPEED*dt/(d-.29))%1;
   beltTexture.offset.y=beltPhase;
  }
  const clock=session?Math.floor(session.elapsed):0,state=[hero,fitness.sessions,fitness.seconds,session?.id,clock].join('/');
  if(state!==key){key=state;drawGymActivity(display,hero,fitness,session);displayTexture.needsUpdate=true;}
 }
 return {update,screen:display,snapshot:()=>({treadmill:treadmill.position.toArray(),mat:mat.position.toArray(),monitor:monitor.position.toArray(),belt:beltPhase})};
}
