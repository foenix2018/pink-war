import {createPanelFeedback} from './interaction-motion.js';
export function forgeControlState(cycle){
 return cycle.safe?'stable':cycle.started?'redirecting':'ready';
}
const LABEL=Object.freeze({
 ready:['COULÉE DIRECTE','#f7a35e'],
 redirecting:['DÉRIVATION EN COURS','#ffc77b'],
 stable:['COULÉE DÉVIÉE','#a5ebdc'],
});

export function buildForgeControl(T,root,site,y,{box,rod,buttonMaterial=null}){
 const x=site.x+1.50,z=site.z;
 const B=(m,xx,yy,zz,w,h,d,r=.043)=>box(m,[x+xx,y+yy,z+zz],[w,h,d],0,r);
 const R=(m,a,b,r)=>rod(m,[x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],r);
 // Side-facing operator pulpit. The player approaches from the deck centre.
 for(const dz of [-.31,.31]){
  B('iron',0,.06,dz,.80,.11,.20,.037);
  B('gold',-.38,.081,dz,.07,.02,.14,.008);
 }
 B('coal',.02,.55,0,.67,.99,.76,.102);
 B('skin',-.345,.55,0,.071,.82,.60,.027);
 for(let j=0;j<5;j++)B('iron',-.389,.31+j*.076,-.12,.036,.028,.30,.008);
 B('skin',-.014,1.026,0,.96,.13,.93,.045);
 B('coal',.025,1.355,0,.49,.60,.90,.078);
 for(const dz of [-.40,.40])B('iron',-.210,1.35,dz,.094,.43,.095,.028);
 B('iron',-.306,1.097,0,.23,.073,.70,.024);
 // Existing authored switch cap, separated from the static batch so the accepted command can depress it.
 let button=null;
 if(buttonMaterial){button=new T.Mesh(new T.BoxGeometry(.080,.035,.077),buttonMaterial);button.position.set(x-.325,y+1.15,z+.20);button.name='FORGE / commande mobile';button.userData.keepDynamic=true;root.add(button);}
 else B('signal',-.325,1.15,.20,.080,.035,.077,.015);
 B('gold',-.325,1.15,-.17,.105,.043,.107,.025);
 for(const dz of [-.055,.048])B('blue',-.34,1.142,dz,.044,.019,.038,.008);

 // Recessed service enclosure, on the side away from circulation.
 B('skin',.75,.64,-.68,.42,1.11,.73,.069);
 B('coal',.534,.69,-.68,.054,.86,.60,.035);
 B('blue',.496,.81,-.54,.029,.134,.079,.016);
 for(let j=0;j<4;j++)B('iron',.493,.37+j*.062,-.69,.027,.028,.287,.006);
 R('coal',[.28,.28,-.30],[.61,.19,-.45],.053);
 R('coal',[.61,.19,-.45],[.61,.37,-.60],.053);
 R('iron',[.80,.20,-.72],[1.19,.065,-.78],.059);
 R('iron',[1.19,.065,-.78],[1.19,.065,-1.37],.059);
 R('iron',[1.19,.065,-1.37],[1.28,-.34,-1.37],.059);
 B('gold',1.18,.04,-1.26,.23,.072,.36,.021);

 const cv=document.createElement('canvas');cv.width=352;cv.height=208;
 const c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(.72,.48),new T.MeshBasicMaterial({map,toneMapped:false}));
 face.position.set(x-.233,y+1.38,z);face.rotation.y=-Math.PI/2;root.add(face);
 let state='',previous=-1;const motion=createPanelFeedback({isolates:true});
 function update(cycle){
  const current=forgeControlState(cycle),pct=Math.round(cycle.position*20);
  const pose=motion.update(cycle.safe?'done':cycle.started?'working':'ready');
  face.material.color.setScalar(pose.brightness);if(button)button.position.y=y+1.15-.012*pose.press;
  if(current===state&&pct===previous)return;
  state=current;previous=pct;
  const [title,tint]=LABEL[current];
  c.fillStyle='#171e26';c.fillRect(0,0,352,208);
  c.fillStyle='#262f39';c.fillRect(10,10,332,47);
  c.fillStyle='#e4ebec';c.font='bold 22px monospace';c.fillText('FORGE 04 / COULÉE',21,40);
  c.strokeStyle='#607787';c.lineWidth=4;c.beginPath();
  c.moveTo(25,119);c.lineTo(118,119);c.lineTo(190,86);c.lineTo(314,86);
  c.moveTo(118,119);c.lineTo(194,145);c.lineTo(314,145);c.stroke();
  c.strokeStyle=tint;c.lineWidth=6;c.beginPath();c.moveTo(25,119);c.lineTo(118,119);
  if(current==='stable'){c.lineTo(194,145);c.lineTo(314,145);}
  else if(current==='ready'){c.lineTo(190,86);c.lineTo(314,86);}
  else{const p=pct/20;c.lineTo(118+p*76,119+p*26);if(p>.90)c.lineTo(194,145);}
  c.stroke();c.fillStyle=tint;c.font='bold 20px monospace';c.fillText(title,21,184);
  map.needsUpdate=true;
 }
 update({position:0,started:false,safe:false});
 return {update,stats:()=>({state,orientation:'deck',serviceCable:true})};
}
