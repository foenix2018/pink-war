import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {installPWColorGrade,finalDisplay} from '../dist/pw-color-grade.js';
import {PW_GRADE_RGBA8,gradeSRGB} from '../dist/pw-color-grade-profile.js';
const source=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('reference LUT has 256 ordered sampled channels; dark detail remains monotonic',()=>{
 assert.equal(PW_GRADE_RGBA8.length,1024);
 for(let i=1;i<256;i++)for(let c=0;c<3;c++)assert.ok(PW_GRADE_RGBA8[i*4+c]>=PW_GRADE_RGBA8[(i-1)*4+c]);
 assert.deepEqual(gradeSRGB([125/255,153/255,180/255]).map(x=>Math.round(x*255)),[90,153,185]);
 assert.deepEqual(gradeSRGB([0,.42,1],0),[0,.42,1]);
 assert.ok(gradeSRGB([.08,.08,.08]).reduce((a,v)=>a+v,0)>gradeSRGB([.04,.04,.04]).reduce((a,v)=>a+v,0));
});
function legacy(){let world=0,quad=0,copies=0,target=null,scissor=false,w=64,h=48;const hooks=new Map();
 const renderer={isWebGLRenderer:true,outputColorSpace:T.SRGBColorSpace,domElement:{dataset:{},addEventListener:(k,f)=>hooks.set(k,f),removeEventListener:k=>hooks.delete(k)},xr:{isPresenting:false},autoClear:true,info:{autoReset:true,render:{calls:0}},
 render(s){if(s.userData?.pwDisplayPass)quad++;else world++;renderer.info.render.calls++;},
 copyFramebufferToTexture(t){copies++;assert.equal(t.image.width,w);assert.equal(t.image.height,h);},
 getDrawingBufferSize(v){return v.set(w,h);},getSize(v){return v.set(w,h);},getViewport(v){return v.set(0,0,w,h);},
 getRenderTarget:()=>target,getScissorTest:()=>scissor,getContext:()=>({getContextAttributes:()=>({alpha:false}),isContextLost:()=>false}),dispose(){renderer.disposed=true;}};
 return {renderer,setTarget:t=>target=t,setScissor:s=>scissor=s,resize:(a,b)=>{w=a;h=b;},hooks,counts:()=>({world,quad,copies})};
}
const scene={isScene:true,userData:{}},camera={isPerspectiveCamera:true};
test('direct GL performs one world draw and one cheap output draw, no target mutation, and cleans on resize and dispose',()=>{
 const f=legacy(),r=f.renderer,g=installPWColorGrade(r);assert.equal(installPWColorGrade(r),g);
 r.render(scene,camera);
 assert.deepEqual(f.counts(),{world:1,quad:1,copies:1});assert.equal(g.stats().copyBytes,64*48*4);
 f.resize(32,16);r.render(scene,camera);assert.equal(g.stats().copyBytes,32*16*4);
 g.recordFused();assert.equal(g.stats().copyBytes,0);
 r.dispose();assert.equal(r.disposed,true);assert.equal(g.stats().copyBytes,0);assert.equal(f.hooks.size,0);
});
test('bypass protects all offscreen targets, XR, scissored views, and existing final-pass fusion',()=>{
 const f=legacy(),r=f.renderer,g=installPWColorGrade(r);
 f.setTarget({});assert.equal(finalDisplay(r),false);r.render(scene,camera);f.setTarget(null);
 r.xr.isPresenting=true;r.render(scene,camera);r.xr.isPresenting=false;
 f.setScissor(true);r.render(scene,camera);f.setScissor(false);
 g.bypass(()=>r.render(scene,camera));assert.deepEqual(f.counts(),{world:4,quad:0,copies:0});
 g.setEnabled(false);r.render(scene,camera);assert.equal(g.stats().copies,0);
 g.setEnabled(true);r.render(scene,camera);assert.equal(g.stats().copies,1);g.setEnabled(false);assert.equal(g.stats().copyBytes,0);
});
test('one grade for a composited two-layer or stereo display, then recover with same LUT',()=>{
 const f=legacy(),r=f.renderer,g=installPWColorGrade(r);
 g.composite(()=>{r.render(scene,camera);r.render(scene,camera);});
 assert.deepEqual(f.counts(),{world:2,quad:1,copies:1});
 g.composite(()=>{f.setScissor(true);r.render(scene,camera);r.render(scene,camera);f.setScissor(false);},{scissor:true});
 assert.deepEqual(f.counts(),{world:4,quad:2,copies:2});
 f.hooks.get('webglcontextrestored')();assert.equal(g.stats().copyBytes,0);r.render(scene,camera);
 assert.equal(g.stats().copies,3);
});
test('native output node decorates the existing transform only for final output',()=>{
 let target=null,changes=0,draws=0,nodes=0;
 const originalGet=()=>{nodes++;return T.TSL.vec4(.5,.4,.3,1);},originalChange=()=>{changes++;return false;};
 const r={isWebGLRenderer:false,outputColorSpace:T.SRGBColorSpace,domElement:{dataset:{}},xr:{isPresenting:false},getRenderTarget:()=>target,getOutputRenderTarget:()=>null,getScissorTest:()=>false,
 _nodes:{hasOutputChange:originalChange,getOutputNode:originalGet},
 _renderOutput(){draws++;if(this._nodes.hasOutputChange({}))this._gradeTest=this._nodes.getOutputNode({});},dispose(){}};
 const g=installPWColorGrade(r);r._renderOutput({});
 assert.equal(g.stats().nativeOutputs,1);assert.equal(nodes,1);assert.ok(r._gradeTest.isNode);
 assert.equal(r._nodes.getOutputNode,originalGet);assert.equal(r._nodes.hasOutputChange,originalChange);
 target={};r._renderOutput({});assert.equal(g.stats().nativeOutputs,1);assert.equal(nodes,2);
 target=null;r._renderOutput({});assert.equal(g.stats().nativeOutputs,2);assert.equal(draws,3);
});
test('shared final passes fuse the same LUT, optical/texture renderToTarget stays ungraded, stereo composites once',()=>{
 assert.match(source('renderer-policy.js'),/installPWColorGrade\(r\)/);
 assert.match(source('cel-renderer.js'),/pwGradeSRGB\(mix\(stepped/);
 assert.match(source('cel-renderer.js'),/grade\.bypass\(\(\)=>original\(scene,view/);
 assert.match(source('cel-renderer.js'),/grade\.nativePost\(post,linearOutput,true\)/);
 assert.match(source('fps-grade.js'),/#include <colorspace_fragment>\s+gl_FragColor.rgb=pwGradeSRGB/);
 assert.match(source('fps-grade.js'),/const previous=renderer.getRenderTarget\(\);busy=true;finalStrength.value=0/);
 assert.match(source('scene.js'),/pwColorGrade\.composite\(drawEyes,\{scissor:true\}\)/);
 assert.doesNotMatch(source('pw-color-grade.js'),/document\.body\.style|\.style\.filter/);
});
