import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS,CORE_ROOF,ROUTE } from '../dist/m12-layout.js';
import { REFUGE_GATE_PLATES,RESONANCE_HEADER,refugeFacadePlates,refugeCoreCeiling } from '../dist/m12-refuge-plates.js';

test('plaques des façades entre les rangées de fenêtres et lisibles à l’approche',()=>{
 const signs=refugeFacadePlates(BUILDINGS);
 assert.equal(signs.length,6);
 for(const p of signs){
  const nx=Math.sin(p.yaw),nz=Math.cos(p.yaw),[ax,az]=p.approach;
  const alignment=(nx*(ax-p.x)+nz*(az-p.z))/Math.hypot(ax-p.x,az-p.z);
  assert.ok(alignment>.55,p.id);
  assert.ok(Math.abs(p.along)+(p.w+.22)/2 < p.span/2-.20,p.id);
  assert.ok(p.y-(p.h+.15)/2>p.baseY+2.96,p.id);
  assert.ok(p.y+(p.h+.15)/2 < p.baseY+4.4,p.id);
  assert.ok(p.y+(p.h+.15)/2<p.baseY+p.wallHeight-.46,p.id);
  const normalDistance=p.face==='south'?p.z-p.wall:p.wall-p.x;
  assert.ok(normalDistance-.105-.07<-.07,p.id+' bracket reaches concrete');
 }
});
test('les faces du portail tiennent sur le linteau et le poteau',()=>{
 const [front,back,post]=REFUGE_GATE_PLATES;
 assert.equal(front.yaw,0);
 assert.equal(back.yaw,Math.PI);
 assert.ok(ROUTE[0][2]>front.z && ROUTE[1][2]<back.z);
 for(const p of [front,back]){
  assert.ok(Math.abs(p.x+103)+p.w/2<8.5);
  assert.ok(Math.abs(p.y-12)+p.h/2<.55);
 }
 assert.equal(post.yaw,Math.PI/2);
 assert.ok(Math.abs(post.z-72)+post.w/2<1.10);
 assert.ok(post.y-post.h/2>4&&post.y+post.h/2<12);
});
test('dôme : l’enseigne tient dans son cadre et garde le dégagement sous la travée',()=>{
 const p=RESONANCE_HEADER;
 assert.ok(p.w<p.backW&&p.h<p.backH);
 assert.ok(p.y-p.backH/2-16>5.5);
 for(const dx of p.hangers){
  assert.ok(Math.abs(dx)+.1<p.backW/2);
  assert.ok(16+Math.sqrt(17**2-dx**2-(p.z+44)**2)>p.y+p.backH/2);
 }
});
test('gaines et luminaires restent sous la dalle et hors du gabarit de circulation',()=>{
 const parts=refugeCoreCeiling(CORE_ROOF);
 assert.ok(parts.length>50);
 for(const p of parts){
  assert.ok(Math.abs(p.x-CORE_ROOF.x)+p.w/2<CORE_ROOF.hx);
  assert.ok(Math.abs(p.z-CORE_ROOF.z)+p.d/2<CORE_ROOF.hz);
  assert.ok(p.y-p.h/2>4);
  assert.ok(p.y+p.h/2<CORE_ROOF.y+CORE_ROOF.height);
 }
 assert.ok(parts.some(p=>p.y+p.h/2>=CORE_ROOF.y&&p.m==='steel'));
 assert.equal(parts.filter(p=>p.m==='warm').length,5);
});
