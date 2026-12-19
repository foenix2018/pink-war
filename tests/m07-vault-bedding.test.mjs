import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vaultRockProfile,vaultTint} from '../dist/m07-vault-bedding.js';
test('the rock bed preserves the floor and reduces headroom only above 2.42 m',()=>{
 for(let a=0;a<6.4;a+=.29){
  const x=6*Math.cos(a),z=6*Math.sin(a);
  for(const noise of [0,.5,1]){
   const surface=vaultRockProfile(x,0,z,noise);
   assert.equal(surface.wall,0);assert.equal(surface.down,0);assert.equal(surface.seam,0);
   for(let h=.1;h<=5.4;h+=.1){
    const p=vaultRockProfile(x,h,z,noise);
    assert.ok(p.wall>=-.07&&p.wall<=.46&&p.down>=0&&p.down<=.38);
    if(h<=2.42) assert.equal(p.down,0);
    if(h>=2.42) assert.ok(h-p.down>=2.42);
   }
  }
 }
});
test('fractures and damp gradients vary, and use existing light and texture',()=>{
 const seen=new Set(),base={r:.55,g:.61,b:.58};
 for(let a=0;a<6.28;a+=.075){
  const p=vaultRockProfile(6*Math.cos(a),1.85+Math.sin(a),6*Math.sin(a),.8);
  const c=vaultTint(base,p);
  for(const k of ['r','g','b']) assert.ok(c[k]>.28&&c[k]<=base[k]);
  seen.add(c.r.toFixed(3));
 }
 assert.ok(seen.size>25);
});
test('chamber shell owns all new relief; original tunnel inserts remain',()=>{
 const rocks=readFileSync(new URL('../dist/m07-cave-rocks.js',import.meta.url),'utf8');
 const forest=readFileSync(new URL('../dist/foret.js',import.meta.url),'utf8');
 assert.match(rocks,/GALLERY\.forEach/);assert.doesNotMatch(rocks,/VAULT\.forEach/);
 assert.match(forest,/q\.setXYZ\(i,w\.x\*stretch,/);
 assert.match(forest,/buildM07RelayRun\(T,scene,vault,CHAMBER,CAVE_FLOOR/);
});
