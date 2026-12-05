import test from 'node:test';
import assert from 'node:assert/strict';
import {BRIDGES} from '../dist/m15-layout.js';
import {galleryPlan,galleryRoofProfile,renderGallery} from '../dist/m15-gallery.js';

test('each gallery profile stays between the original deck edges and above its old light boxes',()=>{
 const plans=galleryPlan(),expected=['steel','ceramic','dark'];
 for(const [i,p] of plans.entries()){
  const b=BRIDGES.find(r=>r.id===p.id),{profile,metal,height}=galleryRoofProfile(p);
  assert.equal(metal,expected[i]);
  assert.ok(p.a>b.x1&&p.c<b.x2);
  assert.equal(profile[0][0],p.z-p.side);
  assert.equal(profile.at(-1)[0],p.z+p.side);
  assert.ok(profile.every(([z,y])=>z>b.z1&&z<b.z2&&y>p.y+5.73&&y<p.y+7.20));
  assert.ok(height(p.z)>p.y+6.37);
  for(const [,value] of profile)assert.ok(Number.isFinite(value));
 }
});

test('one continuous sheet per plane; fewer panels and no extra fixtures',()=>{
 for(const p of galleryPlan()){
  const sheets=[],fixtures=[],rods=[];
  const stats=renderGallery(p,{box(...a){fixtures.push(a)},beam(...a){rods.push(a)},
   rail(){},pipe(){},sign(){},light(){},roofPanel(...a){sheets.push(a)},compact:true});
  assert.equal(sheets.length,stats.facets);
  assert.ok(sheets.length<=p.frames.length*2-2);
  assert.ok(sheets.every(s=>s[0]-s[3]/2===p.a||Math.abs(s[0]-s[3]/2-p.a)<1e-8));
  assert.equal(fixtures.filter(a=>a[6]===p.color).length,p.frames.length-1);
  assert.ok(rods.flat(2).filter(n=>typeof n==='number').every(Number.isFinite));
 }
});
