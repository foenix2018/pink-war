import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEclipseGlow,ECLIPSE_LIGHT_RANGE} from '../dist/eclipse-glow.js';
import {createEclipseSparks} from '../dist/eclipse-sparks.js';
test('the halo is one real short-range emitter rather than a colored card; a retracted blade cannot light its surroundings',()=>{
 const e=createEclipseGlow(T),objects=e.root.children,m=objects[0];
 assert.equal(objects.length,1);assert.equal(m.isPointLight,true);
 assert.equal(m.distance,ECLIPSE_LIGHT_RANGE);assert.equal(m.decay,2);assert.equal(m.castShadow,false);
 e.update(.23,.8,0xff69c8);
 assert.equal(e.root.visible,true);assert.ok(m.intensity>.30&&m.intensity<.88);
 e.update(.24,0);assert.equal(e.root.visible,false);assert.equal(m.intensity,0);e.dispose();
});
test('held, thrown and grounded arcs use the same local light and it goes dark with the arcs',()=>{
 const f=createEclipseSparks(T);
 const visual=f.root.getObjectByName('ÉCLIPSE / halo du noyau');
 assert.ok(visual.getObjectByName('ÉCLIPSE / lumière de proximité').isPointLight);
 f.update(.32,.82);assert.ok(visual.visible);
 f.update(.60,0);assert.equal(visual.visible,false);assert.equal(f.root.visible,false);
 f.dispose();
});
