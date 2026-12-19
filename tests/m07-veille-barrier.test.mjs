import test from 'node:test';
import assert from 'node:assert/strict';
import {VEILLE_PANEL_ID,m07VeilleDoorBodies,m07VeilleStrike,m07VeilleBlast,veilleCanBreak} from '../dist/m07-veille-barrier-plan.js';
import {VEILLE_TABLET} from '../dist/m07-veille-letter.js';
import {buildCollisions,INTERACTIONS} from '../dist/m07-layout.js';
import {CHAMBER} from '../dist/foret.js';
test('The door is physically framed and full-height; its threshold does not move',()=>{
 const all=buildCollisions();const panel=all.find(p=>p.id===VEILLE_PANEL_ID);
 assert.equal(panel.x,CHAMBER.x+24.35);
 for(const id of ['veille-dormant-nord','veille-dormant-sud','veille-linteau'])assert(all.some(x=>x.id===id));
 assert(panel.height>2.7&&panel.hz>2.3);
 const letter=INTERACTIONS.find(x=>x.log==='lettre-veille');
 assert.equal(letter.x,CHAMBER.x+VEILLE_TABLET.approach);
 assert(VEILLE_TABLET.approachZ>2.5);
});
test('Only the directed close-range game strikes and explosions qualify',()=>{
 const [panel]=m07VeilleDoorBodies({x:55.5},-88.92,2.858);
 const p={x:78.5,z:-88.92,elevation:2.858};
 assert(m07VeilleStrike(panel,p,{x:1,z:0}));
 assert(m07VeilleStrike(panel,{...p,crouched:true},{x:1,z:0}));
 assert(!m07VeilleStrike(panel,p,{x:-1,z:0}));
 assert(!m07VeilleStrike(panel,{...p,x:75},{x:1,z:0}));
 assert(!m07VeilleStrike(panel,{...p,z:-85.9},{x:1,z:0}));
 assert(m07VeilleBlast(panel,{x:78.5,y:2.9,z:-88.9,type:'charge-blast',radius:2}));
 assert(!m07VeilleBlast(panel,{x:78.5,y:2.9,z:-88.9,type:'shot',radius:20}));
 assert(!m07VeilleBlast(panel,{x:68,y:2.9,z:-88.9,type:'charge-blast',radius:5}));
 for(const kind of ['kick','punch','explosion'])assert(veilleCanBreak(kind));
 for(const kind of ['shot','butt','interact','jump'])assert(!veilleCanBreak(kind));
});
