import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {i2MaraInteriors} from '../dist/i2-mara-kit.js';
import {zones} from '../dist/signature-story.js';
const get=(bay)=>{const a=[];i2MaraInteriors((...p)=>a.push(p),bay);return a;};
test('cabine : trois baies différentes (archives, bureau, radio)',()=>{
 const [files,desk,radio]=[-1,0,1].map(get);
 assert.ok(files.some(p=>p[0]==='redbook'));
 assert.ok(desk.some(p=>p[0]==='view')&&desk.some(p=>p[0]==='red'));
 assert.equal(radio.filter(p=>p[0]==='glass').length,3);
 assert.equal(new Set([...files,...desk,...radio].map(p=>p[0]+'/'+(p[7]??'box'))).size<=28,true);
});
test('cabine : équipements derrière la vitre, hors du parcours et sans chevauchement avec le mur',()=>{
 for(const bay of [-1,0,1]){
  const i=7+bay,g=zones[3][3],actual=[];
  assert.equal(g[0][i],'#');
  decorateTile((...p)=>actual.push(p),g,3,i,0);
  for(const [k,x,y,z,w,h,d,shape] of get(bay)){
   assert.ok(I2_MATERIALS[k]);
   assert.ok(Math.abs(x)+w/2<=1.5&&z+d/2<1.4&&z-d/2>-1.24&&y>=0&&y+h/2<3.48,JSON.stringify([k,x,y,z,w,h,d,shape]));
   assert.ok(actual.some(p=>p[0]===k&&p[1]===i*3+x&&p[2]===y&&p[3]===z&&p[4]===w&&p[5]===h&&p[6]===d));
  }
  assert.equal(actual.filter(p=>p[0]==='glassClear').length,2);
 }
});
test('cabine : éclairage alloué dans le budget existant, éteint en coupure',async()=>{
 const {readFile}=await import('node:fs/promises');
 const world=await readFile(new URL('../dist/i2-world.js',import.meta.url),'utf8');
 assert.match(world,/if\(sector===3\)lamps\.push\(\[20\.24,1\.78,-\.16,0xffb978,1\.84,3\.8,.47\]\)/);
 assert.match(world,/length:3\},\(\)=>\{const l=new T\.PointLight/);
 assert.match(world,/l\.intensity=a&&!off\?\(a\[5\]\?\?/);
});
