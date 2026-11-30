import test from 'node:test';
import assert from 'node:assert/strict';
import {groundSample} from '../dist/m15-layout.js';
import {M15_WATER,cascadeRibbon} from '../dist/m15-cascade.js';
import {extractionDetailPlan} from '../dist/m15-extraction-detail.js';
test('Water follows terrain, descends toward actual basin',()=>{for(const compact of [false,true])for(const lane of [-1,0,1]){const p=cascadeRibbon({compact,lane});for(let i=0;i<p.positions.length;i+=3){const [x,y,z]=p.positions.slice(i,i+3);assert.ok(y>groundSample(x,z)&&y-groundSample(x,z)<.14);}assert.ok(p.positions[1]>p.positions.at(-2));}assert.ok(groundSample(M15_WATER.x,M15_WATER.z)<M15_WATER.poolY);});
test('Aircraft hardware fits existing solid',()=>{for(const p of extractionDetailPlan())if(p.kind==='box'){assert.ok(Math.abs(p.x)+p.w/2<=7.5&&Math.abs(p.z)+p.d/2<=5&&p.y-p.h/2>=0&&p.y+p.h/2<=4);}else for(const v of [p.a,p.b])assert.ok(Math.abs(v[0])<=7.5&&Math.abs(v[2])<=5&&v[1]>=0&&v[1]<=4);});
