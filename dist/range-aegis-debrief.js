import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const RANGE_DEBRIEF=Object.freeze({x:0,y:3.67,z:35.63,w:4.15,h:.92,minY:3.21,maxY:4.13});
const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
export function rangeDebriefState(sim={}){
 const elapsed=count(sim.trainingElapsed),hits=count(sim.trainingHits),shots=count(sim.trainingShots),score=count(sim.score);
 return {...(sim.trainingDrill==='enemies'?{drill:'enemies'}:{}),phase:sim.trainingActive?'active':elapsed||hits||shots?'result':'ready',elapsed,hits,score};
}
const time=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');

export function createRangeDebrief(T,root,{low=false}={}){
 const group=new T.Group();group.name='AEGIS / ponterie et tableau de session';root.add(group);
 const by=new Map(),assets=new Set(),mats=new Set(),tmp=new T.Object3D(),axis=new T.Vector3(0,1,0);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:14);
 const bevel=new T.CylinderGeometry(.76,1,1,8,1,false,Math.PI/8).scale(.5,1,.5);
 const standard=(c,r=.57,m=.45)=>{const a=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});mats.add(a);return a;};
 const colored=new T.MeshBasicMaterial({color:0x84b0be,toneMapped:false});mats.add(colored);
 const band=new T.MeshBasicMaterial({color:0xada482,toneMapped:false});mats.add(band);
 const steel=standard(0x78838b,.41,.69),dark=standard(0x273440,.62,.48),light=standard(0x9ca4a7,.64,.24),cover=standard(0x41494b,.85,.39);
 function part(m,x,y,z,w,h,d,geo=box,q=null){
  if(!by.has(m))by.set(m,[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.quaternion.identity();if(q)tmp.quaternion.copy(q);
  tmp.updateMatrix();by.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 function bar(m,a,b,w,d=w,geo=box){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  part(m,...A.lerp(B,.5).toArray(),w,dir.length(),d,geo,new T.Quaternion().setFromUnitVectors(axis,dir.normalize()));
 }
 const S=RANGE_DEBRIEF;
 // The functional scoreboard hangs against the rear wall, above the rack.
 // The firing line in front is reserved for the five number plates.
 part(dark,S.x,S.y,S.z,S.w,S.h,.294);
 part(cover,S.x,S.y,S.z,S.w+.065,S.h-.067,.237,bevel);
 const faceZ=S.z-.155;
 for(const x of [-1.88,1.88]){
  part(steel,x,S.y,35.81,.16,.74,.18);
  part(light,x,S.y,faceZ,.070,.69,.038);
  for(const y of [S.y-.31,S.y+.31])part(steel,x,y,faceZ-.021,.041,.046,.039,cyl);
 }
 part(steel,0,S.y+.419,faceZ,S.w-.095,.062,.032);
 part(steel,0,S.y-.419,faceZ,S.w-.095,.062,.032);
 for(const x of [-2,2])part(steel,x,S.y,faceZ,.049,.794,.037);
 part(colored,1.50,S.y-.324,faceZ-.021,.25,.029,.013);
 for(let lane=-2;lane<=2;lane++){
  const x=lane*4.6;
  // Lower parts stay above the existing signs and the entrance clearance.
  for(const z of [25.9,14.05,4.05]){
   const y=4.51;
   part(dark,x,y,z,3.98,.224,.68);
   part(steel,x,y+.115,z,3.92,.109,.715);
   part(cover,x,y-.109,z,3.86,.071,.588);
   for(const Q of [-1,1]){
    part(light,x+Q*1.72,y,z,.115,.268,.787);
    bar(steel,[x+Q*1.78,y+.11,z-.23],[x+Q*1.78,4.77,z+.26],.064,.078);
    for(const v of [-1,1])part(steel,x+Q*1.715,y-.124,z+v*.214,.037,.039,.037,cyl);
   }
   for(let j=0;j<4;j++)part(z>14?colored:band,x+(j-1.5)*.8,y-.156,z,.61,.028,.098);
  }
 }
 for(const [m,g] of by){const mesh=mergeGeometries(g);g.forEach(o=>o.dispose());if(mesh){assets.add(mesh);group.add(new T.Mesh(mesh,m));}}
 box.dispose();cyl.dispose();bevel.dispose();
 if(typeof document==='undefined'){
  return{update(){},snapshot:()=>({phase:'ready',display:false}),dispose(){group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m.dispose();}};
 }
 const c=document.createElement('canvas');c.width=640;c.height=171;const ctx=c.getContext('2d');
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;assets.add(tex);
 const material=new T.MeshBasicMaterial({map:tex,toneMapped:false});mats.add(material);
 const screen=new T.PlaneGeometry(S.w-.28,S.h-.122);assets.add(screen);
 const display=new T.Mesh(screen,material);display.name='AEGIS / écran de bilan au mur';
 display.position.set(S.x,S.y,S.z-.183);display.rotation.y=Math.PI;group.add(display);
 let stamp='',state=rangeDebriefState(),draws=0,disposed=false;
 function update(sim){
  state=rangeDebriefState(sim||{});
  paintScreen();
 }
 function paintScreen(){
  const key=JSON.stringify(state);if(stamp===key)return;stamp=key;draws++;
  const paint=state.phase==='active'?'#ffcd8e':state.phase==='result'?'#96dfbd':'#a0d4db';
  colored.color.set(paint);
  ctx.fillStyle='#122029';ctx.fillRect(0,0,640,171);
  ctx.strokeStyle=paint;ctx.lineWidth=2;ctx.strokeRect(7,7,626,156);
  ctx.fillStyle=paint;ctx.font='700 18px '+DOTO_CANVAS;ctx.fillText('AEGIS  /  MODULE D’EXERCICE',25,40);
  ctx.fillStyle='#f2f1e4';ctx.font='850 32px '+DOTO_CANVAS;
  ctx.fillText(state.phase==='ready'?'STAND EN ATTENTE':state.phase==='active'?'EXERCICE EN COURS':'BILAN DE LA SESSION',25,84);
  ctx.fillStyle=paint;ctx.font='700 21px '+DOTO_CANVAS;
  ctx.fillText(state.phase==='ready'?'DÉMARRER DEPUIS UNE COMMANDE':time(state.elapsed)+'   /   '+state.hits+(state.drill==='enemies'?' HOLOGRAMMES':' CIBLES')+'   /   '+state.score+' PTS',25,133,588);
  tex.needsUpdate=true;
 }
 update();
 refreshDoto(()=>{if(!disposed){stamp='';paintScreen();}});
 return{update,ecran:display,snapshot:()=>({...state,draws,display:true,frames:3}),
  dispose(){disposed=true;group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m.dispose();}};
}
