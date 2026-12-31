import {test} from 'node:test';import assert from 'node:assert/strict';
import {createHangarInterlock,createHangarTerrain,PARK,limitHangarShaheen,mapTransfer,parked,valleeAvecSas,VALLEY_GATE} from '../dist/hangar-drive-physics.js';
import {createHangarTrip,readHangarTrip,finishHangarTrip,crossVehicleScene,hangarArrival,HANGAR_ACCESS} from '../dist/aegis-hangar-passage.js';
import {creerConduite} from '../dist/t01-conduite.js';
import {creerShaheenArcade,gardeSol,valleySurface,supportSol} from '../dist/shaheen-arcade.js';
import * as valley from '../dist/t01-vallee-terrain.js';
const storage=()=>{const m=new Map;return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};},params=u=>new URL(u,'https://pink-war.vercel.app/').searchParams;
const gate={open:0,requested:0,outerOpen:0,sas:true};
for(const kind of ['t01','shaheen'])test(kind+': boarding starts at the physical parked access; vehicle may enter while either gate is closed; crossing alone transfers position, velocity and seat',()=>{let s=storage(),player=HANGAR_ACCESS.find(s=>s.hangarVehicle===kind),t=createHangarTrip(s,{kind,hero:'lylu',suit:'7',quality:'high',renderer:'webgl',gate,player,token:'qa',spheres:{gaby:false,cara:true}});assert.ok(t);assert.equal(params(t.url).get('terrain'),'hangar');assert.equal(t.segment,'hangar');assert.ok(readHangarTrip(s,params(t.url),'lylu',kind));assert.ok(!createHangarTrip(s,{kind,gate,player:{...player,x:player.x+6}}));const l=createHangarInterlock(kind),m={x:-5.4,z:73.83,y:.85,yaw:Math.PI,vz:3,u:3};assert.ok(!l.crossing({...m,z:73.79},m));let act=mapTransfer(kind,m,'vallee');assert.ok(Math.abs(act.z-(VALLEY_GATE.z+.03))<1e-8);assert.equal(act.vz,m.vz);assert.equal(act.u,m.u);let u=crossVehicleScene(s,t,'vallee',act,{gaby:false,cara:true});assert.ok(u);assert.equal(params(u.url).get('terrain'),null);assert.equal(u.suit,'7');assert.equal(u.cara,true);let v=crossVehicleScene(s,u,'hangar',mapTransfer(kind,act,'hangar'));assert.equal(params(v.url).get('terrain'),'hangar');assert.ok(finishHangarTrip(s,v,{}, {...PARK[kind],y:0}));assert.equal(v.hero,'lylu');});
test('T-01, page de secours : la porte attend la vallée, s’ouvre seule devant l’engin, et seul le franchissement change de scène',()=>{
 const l=createHangarInterlock('t01'),t=createHangarTerrain('t01',l),c=creerConduite({sol:t.solRoulant,adherence:t.adherence,bloque:t.bloque,transmission4x4:true}),e=c.etat;c.poser(PARK.t01.x,PARK.t01.z,PARK.t01.yaw);
 assert.equal(c.contact(e.x,e.z,e.yaw),null);assert.ok(parked('t01',e));c.poser(-5.4,64,Math.PI);
 let motion=null;const step=(s,k)=>{for(let i=0;i<60*s&&!motion;i++){l.step(1/60,e);const bef={...e};c.avancer(1/60,{vmax:4,...k});if(l.crossing(bef,e))motion=mapTransfer('t01',e,'vallee');}};
 step(4,{gaz:.6});assert.ok(e.z<72,'arrêté par la porte close');assert.equal(l.state.outer.open,0);assert.equal(motion,null);
 l.autoriser();step(2,{stop:true});assert.equal(l.state.outer.open,1);step(5,{gaz:.6});assert.ok(motion&&motion.z>=VALLEY_GATE.z&&motion.u>0);
 const dehors=createHangarInterlock('t01',{entry:'outbound',interior:false}),passage=valleeAvecSas(valley,dehors),ext=creerConduite({sol:passage.solRoulant,adherence:passage.adherence,bloque:passage.bloque,transmission4x4:true});ext.poser(motion.x,motion.z,motion.yaw);assert.equal(ext.contact(motion.x,motion.z,motion.yaw),null);
});
test('Shaheen, page de secours : un seul appui mène de la coque au poste pilote, ouvrants refermés, puis vol jusqu’à la vallée',()=>{
 const l=createHangarInterlock('shaheen'),t=createHangarTerrain('shaheen',l),c=creerShaheenArcade(t,PARK.shaheen),e=c.e;l.autoriser();let motion=null;
 const step=(s,k={})=>{for(let i=0;i<60*s&&!motion;i++){l.step(1/60,e,e.mode==='pied'?e.pied:null);const bef={...e};c.avancer(1/60,k);limitHangarShaheen(bef,e,t);if(l.crossing(bef,e))motion=mapTransfer('shaheen',e,'vallee');}};
 assert.ok(c.action());step(14);assert.equal(e.mode,'pilote');assert.ok(Object.values(e.ouvrants).every(v=>v<.02));
 step(3,{climb:.5});assert.equal(e.phase,'vol');step(3,{climb:-.2});for(let i=0;i<60*20&&!motion;i++)step(1/60,{x:Math.max(-.6,Math.min(.6,-(PARK.shaheen.x+3.65-e.x)*.4*-1*-1)),z:.6,climb:Math.max(-1,Math.min(1,(.9-(e.y-0))*1.5))});
 assert.ok(motion,JSON.stringify({x:e.x,y:e.y,z:e.z,m:e.message}));
 const ext=valleeAvecSas(valley,createHangarInterlock('shaheen',{entry:'outbound',interior:false}),(x,z)=>valleySurface(x,z,valley.solTerrain)),g=gardeSol(motion,ext),r=supportSol(motion,ext);assert.ok(r.ok&&g-r.y<.85);
});
test('retour, page de secours : même seuil en sens inverse, la porte se referme derrière l’engin',()=>{for(const kind of ['t01','shaheen']){
 const a=createHangarInterlock(kind,{entry:'outbound',interior:false}),m={x:VALLEY_GATE.x,z:VALLEY_GATE.z+.02,y:.8,yaw:0};assert.ok(a.crossing(m,{...m,z:VALLEY_GATE.z-.02}));const n=mapTransfer(kind,{...m,z:VALLEY_GATE.z-.02},'hangar');assert.ok(n.z<73.8);
 const b=createHangarInterlock(kind,{entry:'return',interior:true});for(let i=0;i<60;i++)b.step(1/60,n);assert.equal(b.state.outer.open,1,'jamais sur l’engin');for(let i=0;i<120;i++)b.step(1/60,{...n,z:50});assert.equal(b.state.outer.open,0);}});
