import test from 'node:test';
import assert from 'node:assert/strict';
import {CEL_STYLE_KEY,celEnabled,normalizeRenderStyle,getRenderStyle,setRenderStyle} from '../dist/cel-style.js';
import {installCelRenderer} from '../dist/cel-renderer.js';
import {pauseRank} from '../dist/pause-order.js';
import {patchM20RefugeCycle} from '../dist/m20-refuge-cycle-patch.js';

test('independent rendering preference, default original and safe normalisation',()=>{
 assert.equal(CEL_STYLE_KEY,'pink-wars-render-style');
 assert.equal(normalizeRenderStyle('invalid'),'original');
 assert.equal(normalizeRenderStyle('cel'),'cel');
 setRenderStyle('cel');assert.equal(celEnabled(),true);
 setRenderStyle('original');assert.equal(getRenderStyle(),'original');
});
test('Original, render targets, VR and scissored views bypass the cel pass',()=>{
 let count=0,target=null,scissor=false;
 const renderer={isWebGLRenderer:true,domElement:{ownerDocument:{}},xr:{isPresenting:false},render(){count++;},getRenderTarget:()=>target,getScissorTest:()=>scissor,dispose(){}};
 const scene={isScene:true},camera={isPerspectiveCamera:true};
 const api=installCelRenderer(renderer);
 assert.equal(installCelRenderer(renderer),api);
 renderer.render(scene,camera);setRenderStyle('cel');
 target={};renderer.render(scene,camera);target=null;
 renderer.xr.isPresenting=true;renderer.render(scene,camera);renderer.xr.isPresenting=false;
 scissor=true;renderer.render(scene,camera);
 assert.equal(count,4);assert.equal(api.stats().frames,0);
 setRenderStyle('original');renderer.dispose();
});
test('the rendering toggle belongs between camera and settings',()=>{
 const node={matches:selector=>selector==='[data-pw-cel-toggle]'};
 assert.equal(pauseRank(node),1.5);
});
test('packed Convergence keeps its refuge cycle and installs the shared renderer when available',()=>{
 const sample=[
 'let shutdownAudioModule=null,shutdownAudio=null;',
 'recordHideoutArrival({characterId:selected,level:20,game,completed:true});finalized=true;',
 "$('#home-link').onclick=()=>location.assign(hideoutURL({characterId:selected,level:20}));",
 "renderer=new T.WebGLRenderer({canvas:surface,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});"
 ].join('\n');
 const patched=patchM20RefugeCycle(sample);
 assert.match(patched,/refugeCycleFinalURL/);
 assert.match(patched,/installCelRenderer\(renderer,\{three:T\}\)/);
});
