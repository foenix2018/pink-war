import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');

test('approach slabs, drains and covers stay flush and clear of the breach and gate',()=>{
 const boxes=[],top=[],M=new Proxy({},{get:(_,key)=>key});
 const fn=src.slice(src.indexOf('  function buildArrivalYard(){'),src.indexOf('  let daylight;'));
 const result=Function('M','box','floorRect',fn+'return buildArrivalYard()')(M,(...v)=>boxes.push(v),(...v)=>top.push(v));
 assert.deepEqual(result,{sleepers:56,seats:112,joints:12,drains:7,slots:56,plates:3});
 assert.ok(boxes.every(([,x1,x2,y1,y2,z1,z2])=>x1<x2&&y1<y2&&z1<z2&&z1>96&&y2<.16));
 assert.ok(top.every(([,x1,x2,z1,z2,y])=>x1<x2&&z1<z2&&y<=.022&&x1>-30&&z1>69));
});

test('lighting buffer exactly preserves the previous slot selection and fades in both profiles',()=>{
 const fn=src.slice(src.indexOf('  const lightWanted='),src.indexOf('  // ---------- ORDRE tactical portals'));
 const run=new Function('POOL','pool','sources','stats',fn+'return updatePool');
 const sources=Array.from({length:110},(_,i)=>({x:i%11*17-85,y:i%5+3,z:Math.floor(i/11)*16-70,intensity:(i%4+1)*9,color:i,range:i%10+15}));
 sources.push({...sources[4]},{...sources[4]});
 for(const n of [3,6]){
  const mk=()=>Array.from({length:n},()=>({s:null,level:0,l:{distance:14,intensity:0,position:{value:null,set(...v){this.value=v;}},color:{value:null,copy(v){this.value=v;}}}}));
  const A=mk(),B=mk(),stats={},update=run(n,A,sources,stats);
  for(let i=0;i<870;i++){
   const e={x:Math.cos(i*.021)*86,y:1.75,z:Math.sin(i*.039)*86},dt=(i%3+1)/96;
   const want=sources.map(s=>({s,d:Math.hypot(s.x-e.x,s.y-e.y,s.z-e.z)/Math.sqrt(s.intensity/10)})).filter(o=>o.d<28).sort((a,b)=>a.d-b.d).slice(0,n).map(o=>o.s);
   const set=new Set(want);
   for(const p of B){if(p.s)p.level=set.has(p.s)?Math.min(1,p.level+dt*5):Math.max(0,p.level-dt*6);if(p.level<=0)p.s=null;}
   for(const s of want)if(!B.some(p=>p.s===s)){const p=B.find(p=>!p.s);if(p){p.s=s;p.level=0;}}
   for(const p of B){const s=p.s,l=p.l;l.intensity=s?s.intensity*p.level:0;if(s){l.position.set(s.x,s.y-.4,s.z);l.color.copy(s.color);l.distance=s.range;}}
   update(dt,e);
   assert.deepEqual(A.map(({s,level,l})=>[sources.indexOf(s),level,l.intensity,l.distance,l.position.value,l.color.value]),B.map(({s,level,l})=>[sources.indexOf(s),level,l.intensity,l.distance,l.position.value,l.color.value]));
  }
 }
});
