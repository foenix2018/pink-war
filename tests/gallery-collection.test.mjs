import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARMOR_STAGES} from '../dist/armor-progression.js';
import {GALLERY_ENCOUNTERS,outfitKey,outfitDetails,parseGalleryOutfit,galleryOutfitTitle} from '../dist/gallery-collection.js';
import {nativeGalleryExtra} from '../dist/gallery-native-models.js';
import {readFileSync} from 'node:fs';
test('the fourteen hero and suit combinations use the campaign values and stable model keys',()=>{
 const keys=new Set();
 for(const hero of ['GHJU','LYLU'])for(const spec of ARMOR_STAGES){
  const key=outfitKey(hero,spec.level);keys.add(key);
  const parsed=parseGalleryOutfit(key.toLowerCase()),view=outfitDetails(spec.level);
  assert.equal(parsed.name,spec.name);
  assert.equal(parsed.key,key);
  assert.equal(view.shield,spec.shield);
  assert.match(galleryOutfitTitle(parsed),new RegExp(hero));
  assert.equal(view.capabilities.includes('NPS-03 · 10 s'),spec.level>=5);
 }
 assert.equal(keys.size,14);
 for(const invalid of ['GHJU:TENUE:0','NOX:TENUE:6','LYLU:TENUE:8','LYLU:TENUE:06'])assert.equal(parseGalleryOutfit(invalid),null);
});
test('new dossiers show real encounter geometry stripped of the room and retain chapter attribution',async()=>{
 const native=GALLERY_ENCOUNTERS.filter(d=>!d.form);
 assert.deepEqual(native.map(d=>d.chapter),[5,10,15,20]);
 for(const dossier of native){
  const entry=await nativeGalleryExtra(T,dossier.name);
  let count=0;entry.root.traverse(o=>{if(o.isMesh)count++;});
  assert.ok(count>14,dossier.name);
  assert.ok(!new T.Box3().setFromObject(entry.root).isEmpty(),dossier.name);
  assert.equal(entry.root.getObjectByName('M15 / NYX-9 et son réseau de camouflage'),undefined);
  entry.animate?.(.21,.016);
  entry.dispose();
 }
});
test('chaque boss nommé de la campagne a sa fiche dans l’onglet Adversaires majeurs',()=>{
 const gallery=new Map(GALLERY_ENCOUNTERS.map(d=>[d.name,d]));
 const found=[];
 for(const f of ['m04','m06','m07','m08','ligne9','m17','m18','m19','m20']){
  const code=readFileSync(new URL('../dist/'+f+'-layout.js',import.meta.url),'utf8');
  for(const m of code.matchAll(/boss\s*:\s*[\d.]+\s*,\s*name\s*:\s*'([^']+)'/g))found.push([f,m[1]]);
  for(const m of code.matchAll(/"boss":[\d.]+,"name":"([^"]+)"/g))found.push([f,m[1]]);
 }
 const names=[...new Set(found.map(([,n])=>n.toUpperCase()))];
 assert.ok(names.length>=9,'boss relevés dans les niveaux : '+names.join(' | '));
 for(const n of names)assert.ok(gallery.has(n),'absent de la galerie : '+n);
 for(const d of GALLERY_ENCOUNTERS){
  assert.equal(d.name,d.name.toUpperCase(),d.name);assert.ok(d.text.length>30,d.name);assert.ok(Number.isInteger(d.chapter),d.name);
  if(d.form)assert.ok(['bulwark','listener','synth','brute'].includes(d.form),d.name);
 }
 const order=GALLERY_ENCOUNTERS.map(d=>d.chapter);assert.deepEqual(order,[...order].sort((x,y)=>x-y),'ordre par chapitre');
});
test('the NOX dossier uses the exact lab GLB and not a substitute portrait',()=>{
 const code=readFileSync(new URL('../dist/gallery-native-models.js',import.meta.url),'utf8');
 assert.match(code,/new GLTFLoader\(\)\.loadAsync\(NOX_GLB\)/);
 assert.match(code,/applyRobotVariant\(\{\},root,body\)/);
 const glb=readFileSync(new URL('../dist/assets/nox/nox-1.glb',import.meta.url));
 assert.equal(glb.subarray(0,4).toString(),'glTF');
});
