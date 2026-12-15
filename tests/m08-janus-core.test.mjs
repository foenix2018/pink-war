import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {JANUS_CORE_ASSET_BYTES} from '../dist/m08-core.js';
import {AREAS,INTERACTIONS,buildCollisions} from '../dist/m08-layout.js';
const get=(p)=>readFileSync(new URL('../dist/'+p,import.meta.url));
test('le cœur Blender tient dans le gabarit jouable, sous la toiture',()=>{
 const packed=get('assets/m08/models/janus-interconnection.glb.gz'),b=gunzipSync(packed);
 assert(packed.length<260*1024);
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.length,JANUS_CORE_ASSET_BYTES);
 const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),p=g.meshes.flatMap(m=>m.primitives);
 const core=buildCollisions().find(o=>o.kind==='core');
 const floor=core.y??0,roof=AREAS.find(a=>a.id==='centre').roof;
 let minY=Infinity,maxY=-Infinity,count=0;
 for(const p0 of p){
  const pos=g.accessors[p0.attributes.POSITION],n=g.accessors[p0.indices];
  assert(pos.min[0]>=-core.hx&&pos.max[0]<=core.hx);
  assert(pos.min[2]>=-core.hz&&pos.max[2]<=core.hz);
  minY=Math.min(minY,pos.min[1]);maxY=Math.max(maxY,pos.max[1]);count+=n.count/3;
 }
 assert(minY>=-.015&&minY<=.025);
 assert(maxY>=14.5&&maxY+floor<roof-.60,maxY);
 assert(count<24000,count);assert(p.length<=10);
 assert(g.materials.some(m=>m.name==='JANUS Pulse'&&m.emissiveFactor?.[0]>0));
 assert(g.materials.some(m=>m.name==='JANUS Status'));
 assert(g.materials.some(m=>m.name.includes('Inox')));
 const node=INTERACTIONS.find(i=>i.id==='noeud');
 assert.deepEqual([node.x,node.z],[14,-6]);assert(Math.abs(node.x-core.x)>core.hx+1);
});
test('le décor remplace le tube par un modèle fixe et ne double pas les sources',()=>{
 const a=get('m08-art.js').toString(),k=get('m08-core.js').toString();
 assert(!a.includes('rotating data rings'));
 assert(a.includes('effects.core?.update(t,eye)'));
 assert(a.includes('skyReady,effects.core?.ready'));
 assert.equal((k.match(/new T\.PointLight/g)||[]).length,1);
 assert(k.includes('dropFallback();group.add(scene)'));
});
