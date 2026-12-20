import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeRefugeBriefingDisplay,REFUGE_BRIEFING_MAPS,briefingUnderlayFits} from '../dist/aegis-refuge-briefing-map.js';
import {finishRefugeMetal} from '../dist/aegis-refuge-metal.js';
import {OPENING} from '../dist/m01bis-world.js';
import {m02GuideGoal} from '../dist/m02bis-guide.js';
const get=n=>REFUGE_BRIEFING_MAPS.find(m=>m.id===n);
test('table maps cover every level and the first three use current geometry, not an old image',()=>{
 assert.deepEqual(REFUGE_BRIEFING_MAPS.map(s=>s.id),Array.from({length:20},(_,i)=>i+1));
 assert.ok(REFUGE_BRIEFING_MAPS.every(m=>m.d.length>=3&&m.b[2]>m.b[0]&&m.b[3]>m.b[1]));
 assert.ok([1,2,3].every(n=>!get(n).url&&get(n).r.length>5));
 assert.deepEqual(get(1).d.find(d=>d.n==='Cabine A3')&&[get(1).d.find(d=>d.n==='Cabine A3').x,get(1).d.find(d=>d.n==='Cabine A3').z],OPENING[17].at);
 const high=m02GuideGoal(12,{x:0,z:0,y:12},{flags:Array(11).fill(true)});
 assert.ok(get(2).d.some(d=>d.n.includes('+12 m')&&high.x===d.x&&high.z===d.z));
 assert.ok(get(2).r.some(d=>d[4]==='l'));
 assert.ok(get(3).d.some(d=>d.n==='Gare de fret et registre'));
 assert.equal(briefingUnderlayFits(get(10),{width:1198,height:1710}),false,'reject a stale perspective underlay');
 for(const m of REFUGE_BRIEFING_MAPS.slice(3))assert.ok(existsSync(new URL(m.url)));
});
test('on-demand table textures do not repaint a static map or accept a stale image response',async()=>{
 const original=globalThis.document,ctx={
  fillRect(){},strokeRect(){},fillText(){},drawImage(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){}
 };
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 const inflight=[];
 const atlas=makeRefugeBriefingDisplay(T,new T.Group(),{x:0,y:0,z:0,
  loadImage:()=>new Promise(resolve=>inflight.push(resolve))});
 try {
  await atlas.select(1);const initial=atlas.snapshot();assert.equal(initial.loads,0);
  await atlas.select(1);assert.deepEqual(atlas.snapshot(),initial);
  const old=atlas.select(7),next=atlas.select(10);
  inflight[0]({width:512,height:512});assert.equal(await old,false);
  inflight[1]({width:512,height:512});assert.equal(await next,true);
  assert.equal(atlas.snapshot().id,10);assert.equal(atlas.snapshot().loads,2);assert.equal(atlas.snapshot().cached,1);
  await atlas.select(2);await atlas.select(10);assert.equal(atlas.snapshot().loads,2);
 }finally{atlas.dispose();globalThis.document=original;}
});
test('only named exposed metals reflect the shared map; concrete and paint remain unchanged',()=>{
 const mats=new Map(['Métal brossé','Acier patiné','Cadres anthracite','Béton sombre'].map(k=>[k,new T.MeshStandardMaterial({roughness:.7,metalness:.1})]));
 const result=finishRefugeMetal(T,mats,{low:true});
 assert.equal(result.map.image.width,128);
 assert.equal(mats.get('Métal brossé').envMap,mats.get('Acier patiné').envMap);
 assert.ok(mats.get('Métal brossé').roughness<.4);
 assert.equal(mats.get('Cadres anthracite').envMap,null);
 assert.equal(mats.get('Béton sombre').roughness,.7);
 result.dispose();
});
