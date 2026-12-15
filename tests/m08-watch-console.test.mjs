import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {watchConsoleScreens,mountWatchConsoles,WATCH_CONSOLE_ASSET} from '../dist/m08-watch-console.js';

const asset=new URL('../dist/assets/m08/models/janus_watch_console.pwm.gz',import.meta.url);
const bytes=await readFile(asset);
const fake=(logs)=>()=>({getContext:()=>new Proxy({
 createLinearGradient:()=>({addColorStop(){}}),
 fillText:t=>logs.push(t),
 },{get:(x,k)=>k in x?x[k]:()=>{}})});

test('Blender console mesh stays in the existing floor collider and is small enough to share',()=>{
 const raw=gunzipSync(bytes);
 const model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 assert(bytes.byteLength<240_000);
 assert(model.triangles>2400&&model.triangles<=12_000);
 assert.equal(model.primitives.length,6);
 const [x,y,z]=model.min,[X,Y,Z]=model.max;
 assert(x>=1.13&&X<=2.025&&y>=0&&Y<=1.333&&z>=-.25&&Z<=1.25,JSON.stringify({x,y,z,X,Y,Z}));
 assert(QUAY_WATCH_ACCESS.every(a=>watchConsoleScreens(a).every(s=>s.x>a.hole.x2+.9&&s.x<a.p.x+1.958&&s.y+s.height/2<=a.Y+1.33)));
 for(const p of model.primitives)p.geometry.dispose();
});
test('four displays keep camera state and both posts share the same six Blender batches',async()=>{
 const root=new T.Group(),logs=[],material=new T.MeshStandardMaterial(),M=new Proxy({watchInterior:{liner:material}},{get:(m,k)=>m[k]||material});
 const v=mountWatchConsoles(T,root,M,QUAY_WATCH_ACCESS,{low:true,createCanvas:fake(logs),fetchImpl:async url=>{
  assert.equal(url,WATCH_CONSOLE_ASSET);
  return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};
 }});
 assert(await v.ready);
 assert.equal(v.stats().model,'Blender');
 assert.equal(v.stats().consoles,2);assert.equal(v.stats().displays,4);
 const parts=root.children[0].children.filter(x=>x.isInstancedMesh);
 assert.equal(parts.length,6);assert(parts.every(p=>p.count===2));
 assert(logs.includes('05 POINTS DE SURVEILLANCE'));
 v.setOffline(true);
 assert(logs.includes('LIAISON COUPÉE')&&logs.includes('SIGNAL INTERROMPU'));
 assert.equal(v.stats().offline,true);assert.equal(v.stats().updates,2);
 v.setOffline(true);assert.equal(v.stats().updates,2);
 v.setOffline(false);assert.equal(v.stats().updates,3);
 v.dispose();assert.equal(root.children.length,0);material.dispose();
});
