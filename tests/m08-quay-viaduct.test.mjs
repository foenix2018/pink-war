import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planQuayViaduct,renderQuayViaduct} from '../dist/m08-quay-viaduct.js';
import {SERVICE_SHEDS} from '../dist/m08-janus-depth.js';
const get=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('the viaduct is a continuous series of landed spans behind the hangar',()=>{
 const {columns,spans}=planQuayViaduct();
 assert.equal(spans.length,8);assert.equal(columns.length,9);
 assert(columns.every(p=>p.z-p.d/2>100));
 for(const p of columns)
  assert(!SERVICE_SHEDS.some(s=>Math.abs(p.x-s.x)<s.halfX+p.w&&Math.abs(p.z-s.z)<s.halfZ+p.d));
 for(const [i,p] of spans.entries()){
  assert(p.b-p.a<31&&p.a<p.b&&p.z-p.width/2>100);
  if(i)assert.equal(spans[i-1].b,p.a);
  assert(columns.filter(q=>q.x>=p.a&&q.x<=p.b).length>=2);
 }
});
test('magenta trims are protected and intermittent, skyline colours are specific to JANUS',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),strips=[];
 const r=renderQuayViaduct(M,{low:false,box(){},quad(){},piece:(...p)=>{if(p[0]==='viaductNeon')strips.push(p)}});
 assert.equal(r.neonSpans,strips.length);assert(r.neonSpans>2&&r.neonSpans<r.spans);
 assert(strips.every(([,x,y,z,w,h,d])=>y>18&&h<.10&&d<.03&&z>100&&w<23));
 assert.match(get('m08-art.js'),/cityPalette:\{[^}]*neonAccents:true/);
 assert.match(get('vesper-altitude.js'),/if\(config.neonAccents&&band<2\)/);
 assert.match(get('m08-janus-depth.js'),/FREIGHT_FRAMES\.filter\(f=>f.z<0\)/);
});
