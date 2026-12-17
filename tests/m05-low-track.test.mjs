import test from 'node:test';
import assert from 'node:assert/strict';
import {M05_LOW_TRACK,M05_SEEPAGE,m05SeepageOutline,finishM05LowTrack} from '../dist/m05-low-track.js';
import {m05GroundSurface} from '../dist/m05-floor-finish.js';
import {WATER,ROOMS} from '../dist/ligne9-layout.js';

test('La voie conserve ses bornes et son chemin, sans plaques ni équipement trop hauts au centre',()=>{
 const r=ROOMS.find(r=>r.id==='voie');
 for(const k of ['x1','x2','z1','z2'])assert.equal(r[k],M05_LOW_TRACK[k]);
 const water=WATER.find(w=>w.id==='voie');
 assert.equal(water.drainTo,-.25);
 for(const low of [false,true]){
  const M=new Proxy({},{get:(_,key)=>key});
  const all=[];
  const keep=(m,x1,x2,y1,y2,z1,z2)=>all.push({m,x1,x2,y1,y2,z1,z2});
  const stat=finishM05LowTrack(M,{box:keep,piece:(m,x,y,z,w,h,d)=>keep(m,x-w/2,x+w/2,y,y+h,z-d/2,z+d/2),floorRect:(m,x1,x2,z1,z2,y)=>keep(m,x1,x2,y,y,z1,z2)},{low});
  assert.equal(stat.features.length,10);
  assert.equal(stat.sleepers,30);
  assert(all.every(p=>p.x1>=r.x1&&p.x2<=r.x2&&p.z1>=r.z1&&p.z2<=r.z2));
  assert(all.filter(p=>p.z1<73.6&&p.z2>70.5).every(p=>p.y2<.20));
 }
 assert.equal(m05GroundSurface({x:-52,z:72}),'gravel');
 assert.equal(m05GroundSurface({x:-52,z:74.7}),'concrete');
});
test('Les flaques ont cinq contours arrondis qui laissent libre le centre des rails',()=>{
 for(const low of [false,true])M05_SEEPAGE.forEach(([x,z,sx,sz],k)=>{
  const ring=m05SeepageOutline(k*.79,low);
  assert.equal(ring.length,low?24:40);
  ring.forEach(([u,v],i)=>{
   const wx=x+u*sx,wz=z+v*sz;
   assert(wx>-62&&wx< -40&&wz>68&&wz<76);
   assert(wz<70.45||wz>73.55);
   const other=ring[(i+1)%ring.length];assert(Math.hypot(u-other[0],v-other[1])<.4);
  });
 });
});
