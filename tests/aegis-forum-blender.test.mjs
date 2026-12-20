import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FORUM_WELCOME,FORUM_BYTES,loadAegisForumKit,createForumWelcome,mergeForumStatic} from '../dist/aegis-forum-welcome.js';
import {AEGIS_LIFE} from '../dist/aegis-refuge-life.js';

test('Blender counter and stores fit the two original furniture anchors',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/forum.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,FORUM_BYTES);assert.ok(packed.length<90_000);
 const kit=await loadAegisForumKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,2);
 const root=new T.Group(),poses=[];
 for(const [name,a] of [['forum-desk',FORUM_WELCOME.desk],['forum-storage',FORUM_WELCOME.locker]]){
  const n=new T.Group();n.position.set(a.x,0,a.z);root.add(n);poses.push([name,n]);
 }
 const m=new T.MeshStandardMaterial(),keys=['Graphite','Steel','Blanket','Linen','Walnut','DarkWalnut'];
 const result=kit.mount(T,root,poses,Object.fromEntries(keys.map(k=>[k,m])),{low:true});
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.x>-18.646&&b.max.x< -12.049&&b.min.y>=0&&b.max.y<2.17&&b.min.z>13.19&&b.max.z<16.23,JSON.stringify(b));
 kit.dispose();for(const g of result.geometries)g.dispose();m.dispose();
});
test('both forum layouts retain the live bulletin and four destinations',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/forum.glb.gz',import.meta.url)));
 const kit=await loadAegisForumKit(async()=>new Uint8Array(raw));
 const prior=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  const fallback=createForumWelcome(T,new Map(),-4.6,{low:true,forumKit:{mount(){throw Error('offline');}}});
  const real=createForumWelcome(T,new Map(),-4.6,{low:true,forumKit:kit});
  const a=real.snapshot(),b=fallback.snapshot();
  assert.equal(a.blender.assemblies,2);assert.equal(b.blender,null);
  assert.equal(a.guideLinks,b.guideLinks);assert.equal(a.receptionStock,b.receptionStock);
  assert.ok(a.draws<=b.draws);assert.ok(a.triangles<9000,JSON.stringify(a));
  for (const art of [fallback,real]){
   for(const info of Object.values(AEGIS_LIFE)){art.update(info);assert.equal(art.snapshot().headline,info.headline);}
   art.dispose();
  }
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;kit.dispose();}
});

test('indexed forum geometry preserves each drawn corner and uses fewer bytes',()=>{
 const source=[new T.BoxGeometry(1,2,3).translate(-1,2,3),new T.CylinderGeometry(.3,.4,.7,9),new T.PlaneGeometry(2,1).toNonIndexed()];
 const geometry=mergeForumStatic(T,source);
 const old=source.map(p=>p.index?p.toNonIndexed():p);
 const now=geometry.toNonIndexed();
 for(const attribute of ['position','normal','uv'])
  assert.deepEqual(Array.from(now.attributes[attribute].array),old.flatMap(g=>Array.from(g.attributes[attribute].array)));
 assert.ok(geometry.index.array.byteLength+geometry.attributes.position.count*32<now.attributes.position.count*32);
 for(const g of new Set([...old,...source,geometry,now]))g.dispose();
});
