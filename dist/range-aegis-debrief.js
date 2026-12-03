import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';

export const RANGE_DEBRIEF=Object.freeze({x:0,y:3.98,z:18.86,w:4.15,h:.92,minY:3.50,maxY:4.44});
const count=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;
export function rangeDebriefState(sim={}){
 const elapsed=count(sim.trainingElapsed),hits=count(sim.trainingHits),shots=count(sim.trainingShots),score=count(sim.score);
 return {phase:sim.trainingActive?'active':elapsed||hits||shots?'result':'ready',elapsed,hits,score};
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
 // Existing overhead volume, with bolted brackets and chamfered access cover.
 part(dark,S.x,S.y,S.z,S.w,S.h,.294);
 part(cover,S.x,S.y,S.z,S.w+.065,S.h-.067,.237,bevel,undefined);
 for(const x of [-1.88,1.88]){
  part(steel,x,4.52,S.z,.21,.23,.39,bevel);
  bar(steel,[x,4.29,S.z],[x,4.55,S.z],.067,.106);
  bar(dark,[x,4.34,S.z-.101],[x,4.56,S.z+.15],.056);
  for(const z of [S.z+.137,S.z-.137]){
   part(light,x,S.y,z,.070,.69,.038);
   for(const y of [S.y-.31,S.y+.31])part(steel,x,y,z,.041,.046,.039,cyl);
  }
 }
 for(const s of [-1,1]){
  const z=S.z+s*.155;
  part(steel,0,S.y+.419,z,S.w-.095,.062,.032);
  part(steel,0,S.y-.419,z,S.w-.095,.062,.032);
  for(const x of [-2,2])part(steel,x,S.y,z,.049,.794,.037);
  part(colored,1.50,S.y-.324,z+s*.021,.25,.029,.013);
 }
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
 for(const side of [-1,1]){
  const o=new T.Mesh(screen,material);o.name='AEGIS / panneau de session';o.position.set(S.x,S.y,S.z+side*.183);o.rotation.y=side>0?0:Math.PI;group.add(o);
 }
 let stamp='',state=rangeDebriefState(),draws=0;
 function update(sim){
  state=rangeDebriefState(sim||{});
  const key=JSON.stringify(state);if(stamp===key)return;stamp=key;draws++;
  const paint=state.phase==='active'?'#ffcd8e':state.phase==='result'?'#96dfbd':'#a0d4db';
  colored.color.set(paint);
  ctx.fillStyle='#122029';ctx.fillRect(0,0,640,171);
  ctx.strokeStyle=paint;ctx.lineWidth=2;ctx.strokeRect(7,7,626,156);
  ctx.fillStyle=paint;ctx.font='700 18px system-ui';ctx.fillText('AEGIS  /  MODULE D’EXERCICE',25,40);
  ctx.fillStyle='#f2f1e4';ctx.font='850 32px system-ui';
  ctx.fillText(state.phase==='ready'?'STAND EN ATTENTE':state.phase==='active'?'EXERCICE EN COURS':'BILAN DE LA SESSION',25,84);
  ctx.fillStyle=paint;ctx.font='700 21px monospace';
  ctx.fillText(state.phase==='ready'?'DÉMARRER DEPUIS UNE COMMANDE':time(state.elapsed)+'   /   '+state.hits+' CIBLES   /   '+state.score+' PTS',25,133,588);
  tex.needsUpdate=true;
 }
 update();
 return{update,snapshot:()=>({...state,draws,display:true,frames:3}),
  dispose(){group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m.dispose();}};
}
