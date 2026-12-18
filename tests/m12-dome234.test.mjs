import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {domeFloorUV,coveredByDome,domeRainCeiling,domeDeckPanel,clipDomeDeck} from '../dist/m12-dome-v234.js';
import {FRAME_GRID,frameNode} from '../dist/m12-dome-frame-plan.js';
import {RESONANCE_DOME} from '../dist/m12-refuge-dome.js';
import {FLOORS,ROAD_DECKS,walkSurfaces,DOME_EMITTERS} from '../dist/m12-layout.js';

test('dome roof suppresses rain only below its actual curved footprint',()=>{
 const {x,z,y}=RESONANCE_DOME;
 assert.ok(domeRainCeiling(x,z,y+1.5)>35);
 assert.ok(domeRainCeiling(x+16,z,y+1.5)>y+4);
 assert.equal(coveredByDome(x+16.9,z),false);
 assert.equal(domeRainCeiling(x+16.9,z,y+1.5),Infinity);
 assert.equal(domeRainCeiling(x,z,38),Infinity);
 assert.equal(domeRainCeiling(x+14,z+14,y+1.5),Infinity);
});
test('authored floor covers exactly the existing slab; only wholly supported road panels are removed',()=>{
 const f=FLOORS.find(f=>f.id==='resonance');
 assert.deepEqual(domeFloorUV(f.x1,f.z1),[0,1]);assert.deepEqual(domeFloorUV(f.x2,f.z2),[1,0]);
 const rows=ROAD_DECKS.flatMap((r,i)=>r.panels.filter(p=>domeDeckPanel(f,p)).map(p=>[i,p]));
 assert.ok(rows.length>=2);
 for(const [i,p] of rows){
   assert.ok(i>=21&&i<=23);
   for(const [u,y,v] of p){
    assert.ok(walkSurfaces(u,v).some(s=>s.id==='resonance'&&s.height===y));
   }
 }
});
const railPoints=[1,5,9,13,17,21].map(i=>[frameNode(i,5),frameNode(i+1,5)]);
const distSegment=(v,[a,b])=>{
 const u=b.map((p,j)=>p-a[j]),q=v.map((p,j)=>p-a[j]),l=Math.min(1,Math.max(0,q.reduce((s,p,j)=>s+p*u[j],0)/u.reduce((s,p)=>s+p*p,0)));
 return Math.hypot(...q.map((p,j)=>p-u[j]*l));
};
function read(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit234/dome-interieur-v234'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 const vertices=ps.flatMap(p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView];return Array.from({length:a.count},(_,i)=>{const o=28+n+(v.byteOffset??0)+(a.byteOffset??0)+i*(v.byteStride??12);return [0,4,8].map(t=>b.readFloatLE(o+t));});});
 return {ps,vertices,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
test('Blender parts are on the deck or fixed to the six existing roof chords',()=>{
 for(const a of [read(''),read('-compact')]){
  assert.equal(a.ps.length,4);let deck=0,roof=0;
  for(const [x,y,z] of a.vertices){
    assert.ok(coveredByDome(x,z),String([x,y,z]));
    if(y<16.04){
      assert.ok(y>=16.005&&walkSurfaces(x,z).some(s=>s.id==='resonance'&&s.height===16));
      assert.ok(DOME_EMITTERS.every(([ex,ez])=>Math.abs(x-ex)>.435||Math.abs(z-ez)>.435));
      deck++;
    }else{
      assert.ok(y>24&&railPoints.some(r=>distSegment([x,y,z],r)<.49));
      roof++;
    }
  }
  assert.ok(deck>60&&roof>50);
 }
 const full=read(''),lite=read('-compact');
 assert.equal(full.tri-lite.tri,544);assert.ok(lite.bytes<.6*full.bytes);
});

test('partial landing panels keep the extension outside without z-fighting inside the dome',()=>{
 const f=FLOORS.find(f=>f.id==='resonance');
 const panel=[[3,16,-61],[3,16,-64],[7,16,-61],[7,16,-64]];
 const polys=clipDomeDeck(f,panel);
 assert.equal(polys.length,1);assert.equal(polys[0].length,4);
 for(const [,y,z] of polys[0])assert.ok(y===16&&z<=-62&&z>=-64);
 assert.deepEqual(clipDomeDeck(f,[[0,16,-56],[0,16,-55],[4,16,-56],[4,16,-55]]),[]);
});
