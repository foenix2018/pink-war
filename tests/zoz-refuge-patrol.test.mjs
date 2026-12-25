import test from 'node:test';import assert from 'node:assert/strict';
import {createZozRefugePatrol} from '../dist/zoz-refuge-patrol.js';import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';import {planqueSolides} from '../dist/planque-solides.js';import {installZozDock,ZOZ_DOCK} from '../dist/zoz-cour.js';
function layout(){let l=extendRefugeLayout({stations:[],rooms:[],colliders:[],doors:[],floor:[]});l.colliders.push(...planqueSolides(['cour','terrasse','coursives','services']));installZozDock(l);return l;}
const residents=[{x:-6.55,y:-4.6,z:25.89},{x:-4.9,y:-4.6,z:27.07},{x:-9.33,y:-4.6,z:35}];
test('Public refuge route coverage across all connected tiers and protected apartments',()=>{let p=createZozRefugePatrol(layout(),{residents});let routes=p.testRoutes();for(const id of ['cour','briefing','canteen','lounge','bibliotheque','arsenal','logistique','resident-dorm','resistance-school','resistance-office','resistance-archives','resistance-maintenance','archives-etage-un','archives-etage-deux','forum-bar'])assert.ok(routes.some(r=>r.id===id&&r.ok),id);assert.ok(routes.every(r=>r.ok));assert.equal(routes.some(r=>r.id==='appartement'),false);});
test('Simulation follows support, never enters apartment, scans intermittently and reports real visits; recall from lower/upper floors',()=>{
 const p=createZozRefugePatrol(layout(),{residents,random:()=>.4}),tr=createRefugeTraversal(),person={x:100,z:100,elevation:0};let recalled=new Set(),recent='',scanOn=0,scanOff=0,levels=new Set();let recallPending=false,homeReached=0;
 for(let i=0;i<62000;i++){p.update(.1,person);const s=p.state;assert.ok(!(Math.abs(s.elevation)<.55&&s.z<11.95));assert.ok(tr.surfaces(s.x,s.z).some(v=>Math.abs(v.height-s.elevation)<.45));if(s.scan>0)scanOn++;else scanOff++;
  if(Math.abs(s.elevation+9.2)<.18)levels.add(-9.2);if(Math.abs(s.elevation-6.95)<.18)levels.add(6.95);
  if(!recallPending){let h=Math.abs(s.elevation+9.2)<.1?-9.2:Math.abs(s.elevation-4.15)<.1?4.15:null;if(h!==null&&!recalled.has(h)){p.requestRecall();recalled.add(h);recallPending=true;}}
  else if(p.report().home){assert.ok(Math.hypot(s.x-ZOZ_DOCK.x,s.z-ZOZ_DOCK.z)<.001);homeReached++;recallPending=false;}
  if(homeReached>=2&&levels.size>=2&&p.report().visits.length>=12)break;
 }assert.equal(homeReached,2);assert.ok(scanOn>0&&scanOff>scanOn);assert.ok(p.report().visits.length>=12);assert.ok(levels.size>=2);assert.ok(p.report().scans>0);
});
