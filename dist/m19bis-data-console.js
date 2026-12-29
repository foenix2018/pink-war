import {createPanelFeedback} from './interaction-motion.js';
import {bevelBox} from './geo.js';
import {DATA_CONTROL,DATA_Y,DATA_Z} from './m19bis-data-plan.js';

export function archiveDisplayState({position=0,active=false,readable=false,pweis=false,phase,working,paused}={}){
 if(readable)return {key:'readable',label:'FLUX RECOUPÉS',sub:'ARCHIVES DISPONIBLES',lamp:'#a6e4c9'};
 if(pweis){const pct=Math.floor(position*100);const key='pweis-'+phase+'-'+working+'-'+paused+'-'+Math.floor(pct/10);return {key,label:phase==='gab'?'GAB-1 · LECTURE':'CAR-14 · RECOUPEMENT',sub:paused?'REVENIR AU NŒUD':working?pct+' % / LECTURE':phase==='gab'?'APPROCHER GAB-1':'GAB-1 LU / CAR-14',lamp:phase==='gab'?'#ff8cbe':'#80c9f3'};}
 if(!active)return {key:'ready',label:'LANCER LA LECTURE',sub:'NŒUD D’ARCHIVES 08',lamp:'#80c9f3'};
 const pct=Math.min(100,Math.max(0,Math.floor(position*10)*10));
 return {key:'reading-'+pct,label:'LECTURE EN COURS',sub:pct+' %  /  SYNCHRONISATION',lamp:'#f6c493'};
}

export function buildArchiveConsole(T,root,mats,{box,rod}){
 const x=DATA_CONTROL.x,y=DATA_Y,z=DATA_Z+1.66;
 box('coal',[x,y+.102,z],[.79,.198,.84],0,.067);
 box('thresholdSteel',[x+.08,y+.61,z],[.51,.91,.72],0,.075);
 box('dark',[x-.22,y+.56,z],[.085,.66,.55],0,0);
 for(let i=0;i<5;i++)box('iron',[x-.278,y+.41+i*.071,z],[.039,.030,.40],0,0);
 box('thresholdSteel',[x,y+1.053,z],[.89,.16,.87],0,.057);
 const panel=new T.Group();panel.position.set(x-.12,y+1.277,z);panel.rotation.y=-Math.PI*.5;
 const tilted=new T.Group();tilted.rotation.x=-.25;panel.add(tilted);root.add(panel);
 const frame=new T.Mesh(bevelBox(.835,.423,.095,.037,1),mats.dark);tilted.add(frame);
 const cv=document.createElement('canvas');cv.width=384;cv.height=192;
 const c=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(.733,.325),new T.MeshBasicMaterial({map:t,toneMapped:false}));
 screen.position.z=.050;tilted.add(screen);
 for(const q of [-1,1]){
  rod('iron',[x+.275,y+1.08,z+q*.268],[x+.223,y+1.28,z+q*.268],.035);
  box('blue',[x-.321,y+1.149,z+q*.305],[.041,.033,.062],0,0);
  rod('dark',[x+.279,y+.46,z+q*.117],[x+.371,y+.32,z+q*.117],.039);
  rod('dark',[x+.371,y+.32,z+q*.117],[x+.371,y+.043,z+q*.117],.039);
 }
 box('thresholdSteel',[x+.35,y+.050,z],[.22,.065,.41],0,0);
 let previous='';const motion=createPanelFeedback();
 const update=(state)=>{
  const phase=state.readable?'done':state.active?'working':'ready';
  screen.material.color.setScalar(motion.update(phase).brightness);
  const d=archiveDisplayState(state);
  if(d.key===previous)return;
  previous=d.key;
  c.fillStyle='#122028';c.fillRect(0,0,384,192);
  c.strokeStyle='#54707c';c.strokeRect(7,7,370,178);
  c.fillStyle='#d2e7ec';c.font='19px monospace';c.fillText('ARCHIVES / ORDRE',23,47);
  c.fillStyle=d.lamp;c.fillRect(24,72,8,39);
  c.font='bold 22px monospace';c.fillText(d.label,49,100);
  c.font='17px monospace';c.fillStyle='#a7c7d2';c.fillText(d.sub,23,148);
  t.needsUpdate=true;
 };
 update({});return {update,signal:()=>previous};
}
