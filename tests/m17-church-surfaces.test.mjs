import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {churchStoneChart,churchStoneUV,churchWindowIndex,churchWindowUV,CHURCH_ATLAS_NAMES} from '../dist/m17-church-surfaces.js';

const asset=(name)=>readFileSync(new URL('../dist/assets/m17/'+name,import.meta.url));
test('les murs opposés ont chacun leur carte ; voûte, sol et pierre de taille ont leur propre espace',()=>{
 const W=[-10,4,0,-1,0,0],E=[10,4,0,1,0,0],N=[0,5,-22,0,0,-1],S=[0,5,22,0,0,1],V=[0,14,0,.2,-.8,0],C=[6,4,-5.5,.4,0,.9];
 assert.deepEqual([W,E,N,S,V,C].map(p=>churchStoneChart('Pierre patinée nef',...p)),[0,1,2,3,4,6]);
 assert.equal(churchStoneChart('Ardoise nef',0,0,0,0,1,0),5);
 assert.equal(CHURCH_ATLAS_NAMES.size,6);
 for(let chart=0;chart<8;chart++){
  const coords=churchStoneUV(chart,2,5,-18,.9,.03);
  assert.ok(coords[0]>chart%4/4&&coords[0]<(chart%4+1)/4);
  assert.ok(coords[1]>Math.floor(chart/4)/2&&coords[1]<(Math.floor(chart/4)+1)/2);
  assert.notDeepEqual(coords,churchStoneUV(chart,3.8,6,-14,.9,.03));
 }
});
test('les douze vitraux de la nef ne partagent pas le même dessin',()=>{
 const indexes=[-10,10].flatMap(x=>[-19,-13.7,-8.2,8.2,13.7,19].map(z=>churchWindowIndex(x,z)));
 assert.equal(new Set(indexes).size,12);
 assert.equal(new Set(indexes.map(i=>churchWindowUV(i,.5,.5).join(','))).size,12);
});
test('les cartes sont locales et la variante mobile reste sous 280 Kio au total',()=>{
 const files=['nef-calcaire-compact.webp','nef-relief-compact.webp','nef-vitraux-atlas.webp'];
 const size=files.map(name=>{const b=asset(name);assert.equal(b.toString('ascii',8,12),'WEBP');return b.length;}).reduce((a,b)=>a+b,0);
 assert.ok(size<280*1024);
 const loader=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(loader,/t.wrapS=t.wrapT=T.ClampToEdgeWrapping/);
 assert.doesNotMatch(loader,/'Pierre patinée nef':\{set:'abriPierre'/);
 assert.match(loader,/z.zone===4&&!z.perimeter&&CHURCH_ATLAS_NAMES/);
 assert.equal(createHash('sha256').update(asset('zone-4.glb.gz')).digest('hex'),'42999a446b9b9349559dd2b59e3350215e574c658907ba3a1fcb7996e89a5deb');
});
