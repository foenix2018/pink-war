import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync,gzipSync} from 'node:zlib';
import {readRefugePWM,createRefugeBootMaps} from '../dist/refuge-boot-assets.js';
const source=p=>{const local=new URL('../dist/'+p,import.meta.url);return existsSync(local)?local:new URL('../../game/dist/'+p,import.meta.url)};
const T=await import(source('vendor/three.core.min.js').href),{parsePWM}=await import(source('blender-models.js').href);
const alpha=Uint8Array.of(80,87,77,49,5,8,7,9),gzip=Uint8Array.from(gzipSync(alpha));
function splitResponse(data,{step=2}={}){
 let cursor=0;return new Response(new ReadableStream({pull(c){if(cursor>=data.length){c.close();return;}const end=Math.min(data.length,cursor+step);c.enqueue(data.slice(cursor,end));cursor=end;}}),{headers:{'content-length':String(data.length)}});
}
test('split gzip body streams once; direct PWM1 even when HTTP already decompressed it',async()=>{
 const reports=[],modes=[];const a=await readRefugePWM(splitResponse(gzip),{onDownload:(...v)=>reports.push(v),onMode:(...v)=>modes.push(v)});
 assert.deepEqual(new Uint8Array(a.buffer),alpha);assert.equal(a.downloadBytes,gzip.length);assert.equal(a.decodedBytes,alpha.length);assert.deepEqual(modes,[['gzip',true]]);assert.deepEqual(reports.at(-1),[gzip.length,gzip.length,true]);
 const b=await readRefugePWM(splitResponse(alpha,{step:1}),{onMode:(...v)=>modes.push(v)});
 assert.deepEqual(new Uint8Array(b.buffer),alpha);assert.equal(b.downloadBytes,alpha.length);assert.deepEqual(modes.at(-1),['pwm',false]);
});
test('fflate fallback consumes same split stream and legacy readers; rejects corrupt/non-PWM payload',async()=>{
 const gunzip=bytes=>gunzipSync(bytes);
 for(const response of [splitResponse(gzip),{ok:true,headers:new Headers(),arrayBuffer:()=>Promise.resolve(gzip.buffer)}]){
  const modes=[];const r=await readRefugePWM(response,{Decoder:null,gunzip,onMode:(...v)=>modes.push(v)});
  assert.deepEqual(new Uint8Array(r.buffer),alpha);assert.equal(r.downloadBytes,gzip.length);assert.deepEqual(modes,[['gzip',false]]);
 }
 const raw=await readRefugePWM({ok:true,arrayBuffer:()=>Promise.resolve(alpha.buffer)},{Decoder:null,gunzip});
 assert.deepEqual(new Uint8Array(raw.buffer),alpha);
 await assert.rejects(readRefugePWM(splitResponse(Uint8Array.of(1,2,3,4))),/PWM1 ou gzip/);
 await assert.rejects(readRefugePWM(splitResponse(Uint8Array.from(gzipSync('not PWM')))),/PWM1 attendu/);
 await assert.rejects(readRefugePWM(new Response(null,{status:404})),/indisponible/);
});
let pwm=source('assets/hideout/planque.pwm.gz');
if(!existsSync(pwm))pwm=new URL('../../qa/blobs/1b0cb87b59b21091fdc01d959fe2a0dd51872d5e',import.meta.url);
test('real HEAD PWM copy ownership, exact original geometry, compressed and raw byte accounting',{skip:!existsSync(pwm)?'requires authored refuge asset':false},async()=>{
 const compressed=readFileSync(pwm);assert.equal(createHash('sha1').update('blob '+compressed.length+'\0').update(compressed).digest('hex'),'1b0cb87b59b21091fdc01d959fe2a0dd51872d5e');
 const mode=[],reports=[];let payload=await readRefugePWM(splitResponse(compressed,{step:65537}),{onMode:(...x)=>mode.push(x),onDownload:(...x)=>reports.push(x)});
 assert.equal(payload.downloadBytes,4553654);assert.equal(payload.decodedBytes,14989856);assert.deepEqual(mode,[['gzip',true]]);assert.ok(reports.length>=10);
 const parsed=parsePWM(T,payload.buffer),input=payload.buffer;
 assert.equal(parsed.primitives.length,26);assert.equal(parsed.triangles,380674);
 assert.equal(parsed.primitives.reduce((n,p)=>n+p.geometry.attributes.position.count,0),509652);
 const before=parsed.primitives.map(p=>{const g=p.geometry;for(const a of Object.values(g.attributes))assert.notEqual(a.array.buffer,input);assert.notEqual(g.index.array.buffer,input);return [g.attributes.position.getX(0),g.attributes.normal.getY(0),g.index.getX(0)]});
 // Overwriting the input proves decode ownership for all copied attributes
 // and indices; release the backing input just as loadHideoutArt now does.
 new Uint8Array(input).fill(0);payload.buffer=null;payload=null;
 assert.deepEqual(parsed.primitives.map(p=>{const g=p.geometry;return [g.attributes.position.getX(0),g.attributes.normal.getY(0),g.index.getX(0)]}),before);
 for(const {geometry} of parsed.primitives)geometry.dispose();
});
function mockLoader(){let active=0,peak=0;const loads=[],draws=[],disposables=[];return {
 loads,draws,disposables,get peak(){return peak;},
 loader:{async loadAsync(url){active++;peak=Math.max(active,peak);loads.push(url);await new Promise(r=>setTimeout(r,1));active--;return new T.Texture({width:1920,height:640,close(){}});}},
 makeCanvas(){return {width:0,height:0,getContext(){return {drawImage(im,x,y,w,h){draws.push([w,h])}}}}},
 onTexture:t=>disposables.push(t)
};}
test('texture sources share decoding across UV repeat views but not colour/clamp, preserving real caps and serial mobile loads',async()=>{
 const m=mockLoader(),settled=[],p=createRefugeBootMaps(T,{...m,compact:true,low:true,onSettled:e=>settled.push(e)});
 const [a,b,c,d,e]=await Promise.all([p.load('wall.jpg',{color:true,scale:1}),p.load('wall.jpg',{color:true,scale:2}),p.load('wall.jpg',{color:true,scale:1}),p.load('wall.jpg',{color:false}),p.load('wall.jpg',{color:true,clamp:true})]);
 assert.strictEqual(a,c);assert.notStrictEqual(a,b);assert.strictEqual(a.source,b.source);assert.notStrictEqual(a.source,d.source);assert.notStrictEqual(a.source,e.source);
 a.repeat.set(3,3);a.offset.set(.2,.8);assert.deepEqual(b.repeat.toArray(),[2,2]);assert.deepEqual(b.offset.toArray(),[0,0]);
 assert.deepEqual([a.image.width,a.image.height],[384,128]);assert.deepEqual([e.image.width,e.image.height],[768,256]);assert.equal(a.colorSpace,T.SRGBColorSpace);assert.equal(d.colorSpace,T.NoColorSpace);assert.equal(e.wrapS,T.ClampToEdgeWrapping);
 assert.equal(m.loads.length,3);assert.equal(m.peak,1);assert.equal(settled.length,3);assert.equal(p.stats().images,3);assert.equal(p.stats().views,4);assert.equal(p.stats().sharedViews,1);
 for(const t of m.disposables)t.dispose();
});
test('failed source cannot deadlock compact loading; desktop dimensions remain original',async()=>{
 const m=mockLoader(),load=m.loader.loadAsync;const failed=[];
 const p=createRefugeBootMaps(T,{...m,compact:true,loader:{loadAsync:u=>u.endsWith('bad.jpg')?Promise.reject(Error('404')):load(u)},onSettled:x=>failed.push(x)});
 const r=await Promise.allSettled([p.load('bad.jpg'),p.load('good.jpg')]);assert.equal(r[0].status,'rejected');assert.equal(r[1].status,'fulfilled');assert.equal(p.stats().failed,1);assert.equal(p.stats().images,1);assert.equal(failed.length,2);
 const d=mockLoader(),desktop=createRefugeBootMaps(T,{...d,compact:false});const t=await desktop.load('big.jpg');assert.equal(t.image.width,1920);assert.equal(t.image.height,640);assert.deepEqual(d.draws,[]);
 for(const q of [...m.disposables,...d.disposables])q.dispose();
});
