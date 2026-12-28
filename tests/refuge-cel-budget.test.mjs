import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installCelRenderer} from '../dist/cel-renderer.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('optimization is opted in by the mobile refuge only',()=>{
 assert.match(source('planque.js'),/celRefuge:true/);
 assert.match(source('renderer-policy.js'),/refugeMobile:!!\(profile.celRefuge&&profile.phone\)/);
 assert.match(source('planque.js'),/prepareMaterials\?\.\(scene\)/);
 assert.match(source('planque.js'),/await renderer\.pwCelRenderer\.warmScene\(scene,camera\)/);
});
test('direct render preserves the original 5-tap contour and checks display framebuffer compatibility',()=>{
 const s=source('cel-renderer.js');
 assert.match(s,/UnsignedByteType/);assert.match(s,/checkFramebufferStatus/);
 assert.match(s,/target.isXRRenderTarget=true;target.texture.internalFormat='RGBA8'/);
 assert.match(s,/String\(T.REVISION\)==='180'/);
 assert.equal((s.match(/pwRead\(coord/g)||[]).length,5);
 assert.match(s,/colorSpace:renderer.outputColorSpace/,'display-space color matches original screen');
 assert.match(s,/copyFallback=true;glPasses.get\(true\)\?\.dispose\(\)/);
 assert.match(s,/target.scissor.set\(0,0,2,2\)/,'warm draw is only two pixels wide/high');
 assert.match(s,/for\(const p of glPasses.values\(\)\)p.dispose\(\)/,'both temporary targets get disposed');
});
test('the original renderer and all non-refuge paths remain unmodified until chosen',()=>{
 let called=0;
 const r={isWebGLRenderer:true,domElement:{ownerDocument:{}},render(){called++;},getRenderTarget:()=>null,getScissorTest:()=>false,dispose(){}};
 const api=installCelRenderer(r);
 assert.equal(api.stats().directAvailable,false);
 assert.equal(api.prepareMaterials({}),false);
 r.render({isScene:true},{isPerspectiveCamera:true});assert.equal(called,1);
});
test('a newly attached room model binds its cel uniform before the first normal draw and unregisters on removal',async()=>{
 const T=await import('../dist/vendor/three.module.min.js');
 const stub={isWebGLRenderer:true,domElement:{ownerDocument:{}},render(){},setRenderTarget(){},compile(){},dispose(){}};
 const api=installCelRenderer(stub,{three:T,refugeMobile:true});
 const scene=new T.Scene();api.prepareMaterials(scene);
 const root=new T.Group();scene.add(root);
 const m=new T.MeshStandardMaterial(),o=new T.Mesh(new T.BoxGeometry(1,1,1),m);const prior=m.version;root.add(o);
 assert.ok(m.version>prior);assert.match(m.customProgramCacheKey(),/pw-cel-v2/);
 scene.remove(root);const detached=new T.MeshStandardMaterial(),v=detached.version;root.add(new T.Mesh(new T.BoxGeometry(1,1,1),detached));assert.equal(detached.version,v);
 stub.dispose();
});
