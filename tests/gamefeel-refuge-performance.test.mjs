import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
import {residentIdleOffset,residentBodyActivity,residentLook,residentSeatBlend,residentVisualYaw} from '../dist/aegis-resident-performance.js';
import {createHumanActor} from '../dist/human-actor.js';
import {AEGIS_EXTRA_SEATS,AEGIS_ROUTINE_RESIDENTS,REFUGE_CROWD_STAFF,refugeResidentBodyId} from '../dist/aegis-refuge-life.js';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {planRefugeResidents} from '../dist/aegis-resident-clock.js';
const p=(id,x,role='meal')=>({id,x,y:-4.6,z:0,yaw:0,role,slot:id+'-'+x});
const schedule=(...ps)=>new Map(ps.map(p=>[p.id,p]));
test('duty/meal gestures use a resident-specific phase, with no extra motion for walking, sleep or accessibility',()=>{assert.notEqual(residentIdleOffset(0,2.1),residentIdleOffset(1,2.1));assert.notDeepEqual(residentBodyActivity('meal',1,12),residentBodyActivity('meal',2,12));assert.notDeepEqual(residentBodyActivity('meal',1,12),residentBodyActivity('staff-canteen-a',1,12));for(const role of ['walk','rise','arrive','sleep'])assert.ok(Object.values(residentBodyActivity(role,1,6)).every(x=>x===0));assert.ok(Object.values(residentBodyActivity('chat',1,6,true)).every(x=>x===0));});
test('a resident only notices a nearby visible-direction player on the same floor; reduced motion avoids the glance',()=>{const r=p('a',0,'lounge');assert.ok(residentLook(r,{x:.1,z:1.75,elevation:-4.6}));for(const x of [{x:0,z:-1.5,elevation:-4.6},{x:0,z:1.5,elevation:0},{x:0,z:3,elevation:-4.6}])assert.equal(residentLook(r,x),null);assert.equal(residentLook(r,{x:0,z:1,elevation:-4.6},{reduced:true}),null);});
test('seat pose fades at 30,60,120 Hz; turn takes the shortest arc and does not jump',()=>{for(const hz of [30,60,120]){let s=1;for(let i=0;i<Math.round(.72*hz);i++)s=residentSeatBlend(s,false,1/hz);assert.ok(s<.015);let start=3.1,end=-3.1,k=residentVisualYaw(start,end,1/hz);assert.ok(k>start&&k<3.19);assert.equal(residentSeatBlend(s,true,0,true),1);}});
test('meal resident rises in place before walking, pauses at chair before seating, and keeps route exact',()=>{const a=p('a',0),b=p('a',3,'lounge'),t=createResidentTravel();let routes=0;t.setNavigation({path(from,to){routes++;return [from,to]}});t.assign(schedule(a),0);t.advance(0);t.assign(schedule(b),1);t.advance(1);const initial=t.pose('a');assert.equal(initial.role,'rise');assert.equal(initial.x,0);for(let i=1;i<=38;i++){t.advance(1+i/60);assert.equal(t.pose('a').x,0);assert.equal(t.pose('a').vx,0);}let arrival=false;for(let i=39;i<400;i++){t.advance(1+i/60);const v=t.pose('a');if(v.role==='arrive'){arrival=true;assert.equal(v.x,3);assert.equal(v.vx,0);}if(v.role==='lounge')break;}assert.ok(arrival);assert.deepEqual(t.pose('a'),b);assert.equal(routes,1);});
test('second schedule change uses the actual old seat for a queued resident, never an unreached destination',()=>{const t=createResidentTravel(),starts=[];t.setNavigation({path(a,b){starts.push(a.x);return [a,b]}});t.assign(schedule(p('a',0),p('b',1)),0);t.advance(0);t.assign(schedule(p('a',4),p('b',8)),1);t.advance(1);assert.equal(t.pose('b').x,1);t.assign(schedule(p('a',5),p('b',6)),1.1);for(let i=0;i<120;i++)t.advance(1.1+i/60);assert.ok(starts.includes(1));assert.ok(!starts.includes(8));});
test('initial game arrival uses the correct saved schedule immediately, not unnecessary walks from a preview roster',()=>{const t=createResidentTravel();let routes=0;t.setNavigation({path(a,b){routes++;return[a,b]}});t.assign(schedule(p('a',0)),0);t.assign(schedule(p('a',4)),1,{snap:true});t.advance(1);assert.equal(t.pose('a').x,4);assert.equal(routes,0);assert.deepEqual(t.stats(),{walking:0,waiting:0,blocked:0});});
test('nearby residents retain distinct existing faces across every real-hour and story-phase schedule',()=>{const people=REFUGE_STAFF.filter(p=>Object.hasOwn(REFUGE_CROWD_STAFF,p.id)).concat(AEGIS_EXTRA_SEATS),ids=new Map(people.map((p,i)=>[p.id,refugeResidentBodyId(p,i)]));for(const phase of ['quotidien','accueil','reparation','veille'])for(const period of ['matin','apres-midi','nuit','sieste','petit-dejeuner','dejeuner','diner','soiree']){const all=[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,period).values(),...people.filter(p=>!AEGIS_ROUTINE_RESIDENTS.some(q=>q.id===p.id))];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(Math.abs(a.y-b.y)<1.9&&Math.hypot(a.x-b.x,a.z-b.z)<4)assert.notEqual(ids.get(a.id),ids.get(b.id),`${phase}/${period}: ${a.id} ${b.id}`);}}});
function humanFixture(){const s=new T.Group();const names=['Pelvis','Spine','Spine1','Spine2','Neck','Head','R Hand','L Hand','R Forearm','L Forearm','L Thigh','R Thigh','L Calf','R Calf','R UpperArm','L UpperArm'];for(const [i,n]of names.entries()){const b=new T.Bone();b.name='Bip01_'+n.replace(/ /g,'_');b.position.set(0,i===0?.89:1.25,0);s.add(b);}const tracks=names.map(n=>new T.QuaternionKeyframeTrack('Bip01_'+n.replace(/ /g,'_')+'.quaternion',[0,1],[0,0,0,1,0,0,0,1]));return{body:{scene:s},clips:new Map([['idle',new T.AnimationClip('idle',1,tracks)]])};}
test('native humanoid mixer consumes refuge-only gestures without cumulative bone drift or changes to armed actors',()=>{const f=humanFixture();const h=createHumanActor('civ_m01',f.body,f.clips);const neutral=h.bones.upperR.quaternion.clone();h.setIntent({armed:false,refugeActivity:{upperR:.3,foreR:.4}});for(let i=0;i<120;i++)h.update(1/60);const posed=h.bones.upperR.quaternion.clone();assert.ok(posed.angleTo(neutral)>.25);for(let i=0;i<600;i++)h.update(1/60);assert.ok(h.bones.upperR.quaternion.angleTo(posed)<.0001);h.setIntent({refugeActivity:null});h.update(1/60);assert.ok(h.bones.upperR.quaternion.angleTo(neutral)<.0001);h.dispose();});

import {residentConversationPairs,residentSocialCue,residentTableContact,residentSurface,residentNaturalActivity} from '../dist/aegis-resident-performance.js';
import {REFUGE_BAR_SLOTS} from '../dist/aegis-resident-clock.js';
import {REFUGE_DINING_CHAIRS} from '../dist/aegis-refuge-layout.js';
const meal=(id,chair)=>({...chair,id,slot:chair.id,role:'meal',yaw:chair.side>0?Math.PI:0});
test('table neighbours alternate speaking, listening and silence; never pair residents across rooms or floors',()=>{
 const cs=REFUGE_DINING_CHAIRS.slice(0,4),a=meal('a',cs[0]),b=meal('b',cs[1]),remote={...meal('remote',cs[2]),y:a.y+4},walking={...meal('walking',cs[3]),role:'walk'};
 const pairs=residentConversationPairs([b,remote,walking,a]);assert.equal(pairs.size,2);assert.equal(pairs.get('a').partner.id,'b');assert.equal(pairs.get('b').partner.id,'a');
 let speakers=[0,0],silence=0;for(let i=0;i<240;i++){const t=i/20,x=residentSocialCue(a,pairs.get('a'),t),y=residentSocialCue(b,pairs.get('b'),t);assert.ok(x.speaking*y.speaking<.00001);assert.ok(Math.abs(x.speaking-y.listening)<1e-10);if(x.speaking>.6)speakers[0]++;if(y.speaking>.6)speakers[1]++;if(x.speaking+y.speaking<.01)silence++;}
 assert.ok(speakers.every(n=>n>20)&&silence>15);assert.equal(residentSocialCue(a,pairs.get('a'),3,true).look,null);
});
test('resting wrists target the correct real furniture plane and stay away from its outer edge',()=>{
 const seats=REFUGE_DINING_CHAIRS.map((c,i)=>meal('r'+i,c)).concat(REFUGE_BAR_SLOTS.map((c,i)=>({...c,id:'b'+i})));
 let dining=0,bar=0;
 for(const p of seats)for(const side of [-1,1]){const s=residentSurface(p),q=residentTableContact(p,side);if(!q)continue;
  assert.ok(Math.abs(q.y-(s.y+s.h+.035))<1e-9);assert.ok(Math.abs(q.x-s.x)<=s.w/2-.044&&Math.abs(q.z-s.z)<=s.d/2-.044);
  if(s.round)assert.ok(Math.hypot(q.x-s.x,q.z-s.z)<s.w/2-.044);
  if(p.role==='meal')dining++;else bar++;
 }
 assert.equal(dining,REFUGE_DINING_CHAIRS.length*2);assert.ok(bar>=9);
});
test('lounging residents look at the real television during pauses and relax differently; a speaker alone articulates',()=>{
 const a={id:'a',role:'lounge',x:-23.78,z:34.60,y:-4.6,yaw:Math.PI},b={...a,id:'b',x:-22.22},pairs=residentConversationPairs([a,b]);
 let tvSeen=false,spoken=false;
 for(let i=0;i<240;i++){
  const t=i/20,c=residentSocialCue(a,pairs.get('a'),t),d=residentSocialCue(b,pairs.get('b'),t),x=residentNaturalActivity(a,1,t,c),y=residentNaturalActivity(b,2,t,d);
  if(c.speaking>0.4){spoken=true;assert.ok(x.jaw<0);assert.equal(y.jaw,0);assert.ok(Math.min(x.lapL,x.lapR)<.7);assert.equal(Math.max(x.lapL,x.lapR),1);}
  if(c.speaking+c.listening<.02){tvSeen=true;assert.equal(c.look.x,-22.85);assert.equal(c.look.z,28.81);}
  assert.notDeepEqual(x,y);
 }
 assert.ok(tvSeen&&spoken);assert.equal(residentNaturalActivity({...a,role:'walk'},0,1,{},false).lapL,undefined);
});
test('refuge meal schedules place real residents in at least two conversation pairs while preserving all valid slots',()=>{
 for(const phase of ['quotidien','accueil','reparation','veille'])for(const period of ['petit-dejeuner','dejeuner','diner']){
  const roster=[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,period).values()],pairs=residentConversationPairs(roster);
  assert.ok(pairs.size>=4,phase+'/'+period);assert.equal(new Set(roster.map(p=>p.slot)).size,roster.length);
 }
});
import {residentLoungeFit} from '../dist/aegis-resident-performance.js';
test('the baked low sofa and its higher fallback have distinct calibrated seated positions',()=>{
 const baked=residentLoungeFit(true),fallback=residentLoungeFit(false);assert.ok(baked.drop>fallback.drop);assert.ok(baked.depth>0);assert.ok(fallback.depth<0);
});
