import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CENTRE_JOURNAL_MOUNT as D,createM07CentreJournal} from '../dist/m07-centre-journal.js';
import {centreOpenings} from '../dist/m07-centre-shell.js';
import {m07PlantInPaving,M07_CENTRE_THRESHOLD as apron} from '../dist/m07-masonry.js';
import {INTERACTIONS} from '../dist/m07-layout.js';

test('the journal is anchored on a solid jamb and remains within reach of its original interaction point',()=>{
 const {entry,holes}=centreOpenings({width:32,height:7.8,kind:'main',isFront:true});
 const lo=D.x-50-D.width/2,hi=D.x-50+D.width/2;
 assert.ok(lo>entry.x+entry.w/2+.065);
 assert.ok(!holes.some(p=>lo<p.x+p.w/2&&hi>p.x-p.w/2&&D.y-D.height/2<p.y+p.h&&D.y+D.height/2>p.y));
 const p=INTERACTIONS.find(i=>i.id==='doc-journal');
 assert.deepEqual([p.x,p.z,p.log],[50,-18.5,'journal']);
 assert.ok(Math.hypot(D.x-p.x,D.z+.22-p.z)<p.radius);
 const model=createM07CentreJournal(T,new T.Group(),{ground:3.8,low:true});
 const b=new T.Box3().setFromObject(model.root);
 assert.ok(b.min.z>=D.z&&b.min.z<=D.z+.008);
 assert.ok(b.max.z-D.z<.31);
 assert.ok(b.min.y>3.9);
 model.setState(true);
 assert.equal(model.root.userData.journalRead,true);
});
test('only the paved entrance is cleared of plants, leaving the nearby grass and established route',()=>{
 for(const [x,z] of [[50,-18.5],[apron.x1+.1,apron.z1+.09],[apron.x2-.05,apron.z2-.05]])assert.equal(m07PlantInPaving(x,z),true);
 for(const [x,z] of [[46.4,-16],[54,-17],[50,-13],[45,-21]])assert.equal(m07PlantInPaving(x,z),false);
 assert.equal(m07PlantInPaving(53,-6),true);
 assert.equal(m07PlantInPaving(55,12),true);
});
