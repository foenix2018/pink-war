import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resonanceReadout,SYNC_SCREEN} from '../dist/m12-equipement-v236.js';
import {walkSurfaces} from '../dist/m12-layout.js';
import {REFUGEE_PLAN} from '../dist/m12-refuge-civilians.js';
import {RESONANCE_BAYS,bayPoint,bayCollisionSpec} from '../dist/m12-resonance-bays.js';
function model(suffix){
 const gz=readFileSync(new URL('../dist/assets/m12/refit236/equipement-resonance-v236'+suffix+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 const points=ps.flatMap(p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];return Array.from({length:a.count},(_,i)=>{const o=28+n+(v.byteOffset??0)+(a.byteOffset??0)+i*(v.byteStride??12);return [0,4,8].map(t=>b.readFloatLE(o+t));});});
 return {ps,points,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
test('mission readout follows real synchronization, assault and transfer states',()=>{
 assert.equal(resonanceReadout(false,'noyau'),'veille');
 assert.equal(resonanceReadout(false,'resonance'),'veille');
 assert.equal(resonanceReadout(true,'resonance'),'sync');
 assert.equal(resonanceReadout(true,'assaut'),'assaut');
 assert.equal(resonanceReadout(false,'relais'),'transfert');
 assert.equal(resonanceReadout(false,'evacuation'),'transfert');
});
test('new objects touch operating bay walls, not the existing optics, cots or civilian escape path',()=>{
 const full=model(''),lite=model('-compact');
 assert.equal(full.ps.length,4);assert.equal(lite.ps.length,1);assert.ok(lite.ps[0].attributes.COLOR_0>=0);
 assert.equal(full.tri-lite.tri,160);assert.ok(lite.bytes<.75*full.bytes);
 for(const a of [full,lite]){
  let optical=0,triage=0,deck=0;
  for(const [x,y,z] of a.points){
   assert.ok(walkSurfaces(x,z).some(s=>s.id==='resonance'&&s.height===16));
   if(y<16.038){assert.ok(y>=16.008&&z>-47&&z<-44);deck++;continue;}
   if(x>0){assert.ok(x>=16.219&&x<16.59&&y>17.31&&y<18.01&&Math.abs(z-SYNC_SCREEN.z)<.84);optical++;}
   else{
    assert.ok(x>=-6.84&&x< -6.50&&y>16.71&&y<17.62&&Math.abs(z+46.8)<.72);
    assert.ok(REFUGEE_PLAN.flatMap(s=>s.escape).every(([u,v])=>Math.hypot(u-x,v-z)>2));
    triage++;
   }
  }
  assert.ok(optical>25&&triage>50&&deck>25);
 }
});
test('legacy V236 panel fits the original optical rear partition',()=>{
 const b=RESONANCE_BAYS[1];
 const c=bayCollisionSpec(b).find(r=>r.id==='paroi arrière');const [x,y,z]=bayPoint(b,c.u,c.bottom,c.v);const rear={x,y,z,hx:c.d/2,height:c.h};
 assert.ok(rear&&Math.abs(rear.x-16.59)<.01&&Math.abs(rear.z-SYNC_SCREEN.z)<.01);
 assert.ok(SYNC_SCREEN.x<rear.x-rear.hx&&rear.x-SYNC_SCREEN.x<.4);
 assert.ok(SYNC_SCREEN.y+SYNC_SCREEN.h*.5<rear.y+rear.height);
});
