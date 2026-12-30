import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import zlib from 'node:zlib';
import * as L from '../dist/m09-layout.js';import {VERRIERES_SOLIDS} from '../dist/m09-verrieres-solids.js';
import {ArenaGame} from '../dist/game-logic.js';import {createM09Mission} from '../dist/m09-mission.js';import {footprintContains,bodyOverlapsHeight,solidCollider} from '../dist/world-collision.js';
for(const tag of ['compact','full'])test('Blender exports '+tag+' — exact 10 sectors and proper finite metric extents',()=>{
 const b=zlib.gunzipSync(fs.readFileSync(new URL('../dist/assets/m09/verrieres/verrieres-'+tag+'.glb.gz',import.meta.url)));assert.equal(b.toString('ascii',0,4),'glTF');const n=b.readUInt32LE(12);const gl=JSON.parse(b.toString('utf8',20,20+n));
 const zones=new Set(gl.nodes.map(v=>v.extras?.N09_zone).filter(Boolean));assert.deepEqual([...zones].sort(),L.DATA.platforms.map(p=>p.id).sort());let triangles=0;
 for(const mesh of gl.meshes)for(const p of mesh.primitives){assert.ok('COLOR_0' in p.attributes);assert.ok('NORMAL' in p.attributes);const a=gl.accessors[p.attributes.POSITION];assert.ok(a.min.every(Number.isFinite)&&a.max.every(Number.isFinite));triangles+=gl.accessors[p.indices].count/3;}
 assert.ok(triangles>16000&&triangles<(tag==='compact'?21000:56000));assert.ok(gl.materials.some(m=>m.normalTexture)&&gl.images.length===1);console.log(tag,zones.size,triangles,gl.meshes.length,'mesh batches');
});
test('Clearance: all architecture is on the outside edge or above player head; all nine interaction radii remain free',()=>{
 for(const b of VERRIERES_SOLIDS){assert.ok(b.height>0&&b.hx>0&&b.hz>0);for(const t of L.INTERACTIONS){const p={x:t.x,z:t.z,elevation:t.y,bodyHeight:1.75};assert.equal(footprintContains(b,p.x,p.z,.4)&&bodyOverlapsHeight(p,b),false,'terminal '+t.id);}}
 for(const l of L.DATA.links)for(let i=0;i<101;i++){const p=L.linkPoint(l,i/100);for(const b of VERRIERES_SOLIDS)assert.equal(footprintContains(b,p.x,p.z,.45)&&bodyOverlapsHeight({...p,elevation:p.height,bodyHeight:1.85},b),false,'route '+l.id);}
});
// Flood each continuous leg on the real surface and collider volumes: no teleport over a hole.
// This is geometric playability, distinct from an on-device playthrough or combat skill simulation.
test('continuous walking path from the landing lock to extraction, all 9 goals',()=>{
 const tr=L.createTraversal(),step=.80,M=370,origin=-148,snap=v=>Math.round((v-origin)/step),xy=n=>[origin+(n%M)*step,origin+Math.floor(n/M)*step];let last={...L.START};
 let distance=0;
 for(const [idx,d] of L.INTERACTIONS.entries()){
  const raw=L.buildCollisions({open:idx?['access']:[],reunionBroken:idx>4}).filter(b=>solidCollider(b)&&!b.walkableSurface&&!b.trigger);
  const grid=new Map(),cell=8;for(const b of raw){const ext=b.hx+b.hz+1;for(let x=Math.floor((b.x-ext)/cell);x<=Math.floor((b.x+ext)/cell);x++)for(let z=Math.floor((b.z-ext)/cell);z<=Math.floor((b.z+ext)/cell);z++){const k=x+':'+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b);}}
  const terrain=new Map();const sample=(x,z)=>{const y=tr.height(x,z);if(y<0)return null;const p={x,z,elevation:y,bodyHeight:1.75};
   for(const b of grid.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[])if(footprintContains(b,x,z,.30)&&bodyOverlapsHeight(p,b))return null;return y;};
  const get=n=>{if(!terrain.has(n)){const [x,z]=xy(n);terrain.set(n,sample(x,z));}return terrain.get(n);};
  const src=snap(last.z)*M+snap(last.x),queue=[src],pred=new Map([[src,-1]]);let end=-1;
  for(let q=0;q<queue.length;q++){let n=queue[q],[x,z]=xy(n),y=get(n);if(y==null)continue;if(Math.hypot(x-d.x,z-d.z)<d.radius-.30&&Math.abs(y-d.y)<.30){end=n;break;}
   for(const nn of [n-1,n+1,n-M,n+M]){if(nn<0||nn>=M*M||pred.has(nn))continue;const h=get(nn);if(h==null||Math.abs(h-y)>.62)continue;const [xx,zz]=xy(nn);if(sample((x+xx)/2,(z+zz)/2)==null)continue;pred.set(nn,n);queue.push(nn);}}
  assert.notEqual(end,-1,'no native walking chain to '+d.id);let steps=0;for(let j=end;pred.get(j)!==-1;j=pred.get(j))steps++;distance+=steps*step;const [x,z]=xy(end);last={x,z};console.log(d.id,steps,'grid steps',distance.toFixed(1),'cumulative metres');
 }assert.ok(distance>300);
});
for(const hero of ['ghju','lylu'])test('Nine mission steps in order, holds & sphere scene intact: '+hero,()=>{
 const tr=L.createTraversal(),g=new ArenaGame(L.buildCollisions(),()=>.4,tr,hero);g.campaignArrivalPolicy=true;const m=createM09Mission({game:g,characterId:hero,storage:{getItem(){return null},setItem(){},removeItem(){}}});m.start();for(const [i,t] of L.INTERACTIONS.entries()){
  assert.equal(m.stage,i);Object.assign(g.player,{x:t.x,z:t.z,elevation:t.y,grounded:true});for(let k=0;k<8&&m.stage===i;k++){g.time+=40;m.update(.02);g.enemies=[];m.update(.02);m.interact();if(m.reunion?.phase==='film')m.update(30);if(m.reunion?.phase==='combat'){g.enemies=[];m.update(.05);}if(m.reunion?.phase==='sphere')m.update(25);}
  assert.equal(m.stage,i+1,t.id);
 }assert.equal(m.completed,true);assert.equal(m.done.length,9);
});
