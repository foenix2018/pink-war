import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {resonanceVisualState,createResonanceVisual} from '../dist/m12-resonance-visual.js';

test('pink defence grows before blue, with no reset during the playable assault',()=>{
 const first=resonanceVisualState({mode:'sync',age:1.75});
 assert.ok(first.rose>.4);assert.equal(first.blue,0);
 const peak=resonanceVisualState({mode:'sync',age:7});
 assert.equal(peak.rose,1);assert.equal(peak.blue,1);
 assert.equal(peak.domeRadius,6);
 const duration=resonanceVisualState({mode:'assault',age:0});
 assert.equal(duration.rose,1);assert.equal(duration.blue,1);
});
test('reduced motion keeps local posture and pulses stable, and memory is quiet',()=>{
 const a=resonanceVisualState({mode:'assault',age:1,reduced:true}),b=resonanceVisualState({mode:'assault',age:13,reduced:true});
 assert.equal(a.turn,b.turn);assert.equal(a.pulse,b.pulse);
 const m=resonanceVisualState({mode:'memory',age:1});assert.equal(m.visible,true);assert.equal(m.rose,0);assert.equal(m.blue,0);
});
test('the local membrane and two modeled spheres initialize and dispose without a renderer',()=>{
 const stage=new T.Group(),fx=createResonanceVisual(T,stage,{low:true});
 assert.equal(fx.stats().visible,false);
 fx.update(.017,{mode:'sync',age:5});assert.equal(fx.stats().blue,1);
 fx.update(.017,{mode:'memory',age:4});assert.equal(fx.stats().power,0);
 fx.dispose();assert.equal(stage.children.length,0);
});

test('after the assault only GHJU hears her own recognition; there is no premature family reveal',async()=>{
 const {linesFor}=await import('../dist/m12-story.js');
 const ghju=linesFor('memory','ghju'),lylu=linesFor('memory','lylu');
 assert.deepEqual(lylu.map(l=>l.who),['gaby','cara']);
 assert.deepEqual(ghju.map(l=>l.who),['gaby','cara','ghju']);
 assert.equal(ghju.at(-1).speaker.name,'GHJU · souvenir');
 assert.ok(linesFor('fin','lylu').every(l=>!l.text.includes('Gabrielle')));
});
