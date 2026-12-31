import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createRDHangar} from '../dist/aegis-rd-hangar.js';
import {RD_HANGAR,RD_HALL,RD_COLLIDERS,rdPoint,RD_ORIGIN} from '../dist/aegis-rd-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const land=(x,z)=>({...rdPoint(x,z),grounded:true,verticalSpeed:0,worldCanWalk:createRefugeTraversal().canWalk,worldBounds:createRefugeTraversal().bounds});
test('grand hall : une seule salle du banc à la porte de la vallée, établis et machines pleins',()=>{
 const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),nav=createHideoutNavigation(l);
 assert.ok(nav.clear(land(0,20.6),land(-5.4,72)));
 for(const c of RD_COLLIDERS.filter(b=>/rd-equipment|rd-workbench|rd-power-rail/.test(b.kind+' '+b.id)))assert.equal(nav.free(c.x,c.z,c.y),false,c.id);
 for(const [x,z] of [[-12,63],[0,66],[14.6,66.9],[21,68]])assert.ok(nav.free(land(x,z).x,land(x,z).z,RD_ORIGIN.y),x+','+z);
 assert.ok(RD_HALL.x1-RD_HALL.x0>35&&RD_HALL.z1-RD_HALL.z0>12);
});
test('la porte de la vallée arrête la marche et le double saut des deux personnages',()=>{
 const door=createRDHangar({position:{y:.23}}),tr=createRefugeTraversal(),butee=rdPoint(0,RD_HANGAR.z).x;
 const game=new ArenaGame([...RD_COLLIDERS,...door.colliders],()=>.5,tr,'ghju'),p=game.player;
 Object.assign(p,land(-5.4,52));for(let i=0;i<400;i++)moveInArena(p,.09,0,.55,game.obstacles);assert.ok(p.x<butee-.5&&p.x>butee-1.2,p.x);
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame([...RD_COLLIDERS,...door.colliders],()=>.5,tr,hero);g.inHideout=true;g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,land(-5.4,70),{doubleJumpEnabled:true,jetpackEnabled:false});
  for(let i=0;i<180;i++){const jump=i===0||i===8||i===40||i===48||i===80||i===88;g.step(.025,{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2,sprint:true,jump,jumpPressed:jump});assert.ok(g.player.x<butee-.2,hero+' '+i);}
 }
});
test('modèles : la fermeture provisoire se retire d’un bloc, le hall apporte la porte à sa place',()=>{
 const lire=f=>{const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/'+f,import.meta.url)));return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));};
 const aile=lire('aile-rd.glb.gz'),hall=lire('grand-hall.glb.gz');assert.ok(aile.nodes.some(n=>n.name==='RD_Fermeture'&&n.children.length));
 const tri=hall.meshes.flatMap(m=>m.primitives).reduce((a,p)=>a+hall.accessors[p.indices].count/3,0);assert.ok(tri<65000,tri);
 const boite=n=>{const P=[];(function va(i,o){const x=hall.nodes[i],t=x.translation||[0,0,0],s=x.scale||[1,1,1],q=o.map((v,k)=>v+t[k]);if(x.mesh!==undefined)for(const p of hall.meshes[x.mesh].primitives){const a=hall.accessors[p.attributes.POSITION];for(const m of [a.min,a.max])P.push(m.map((v,k)=>v*s[k]+q[k]));}for(const c of x.children||[])va(c,q);})(hall.nodes.indexOf(n),[0,0,0]);return [0,1,2].map(k=>[Math.min(...P.map(p=>p[k])),Math.max(...P.map(p=>p[k]))]);};
 const b=boite(hall.nodes.find(n=>n.name==='RD_Hangar_Outer'));
 assert.ok(Math.abs((b[0][0]+b[0][1])/2-RD_HANGAR.x)<.1&&b[0][1]-b[0][0]>=RD_HANGAR.width-.2,JSON.stringify(b));assert.ok(Math.abs((b[2][0]+b[2][1])/2-RD_HANGAR.z)<.4,JSON.stringify(b));
 assert.ok(!existsSync(new URL('../dist/assets/aegis-rd/hangar-sas.glb.gz',import.meta.url)));
});
test('Goeland original geometry is fully seated in the extended bay, out of the corridor and server rack',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url))),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12))),A=j.accessors;
 const ns=j.nodes.filter(n=>n.name?.includes('GOÉLAND')&&n.mesh!==undefined);assert.equal(ns.length,11);
 const p=ns.flatMap(n=>j.meshes[n.mesh].primitives.map(p=>A[p.attributes.POSITION]));
 const lo=[0,1,2].map(k=>Math.min(...p.map(v=>v.min[k]))),hi=[0,1,2].map(k=>Math.max(...p.map(v=>v.max[k])));
 assert.ok(Math.abs((lo[0]+hi[0])/2+9.05)<.02 && Math.abs((lo[2]+hi[2])/2-48.4)<.02,JSON.stringify({lo,hi}));
 assert.ok(hi[0]<-4.28&&lo[2]>43.8&&hi[2]<53.05&&lo[1]>.34&&hi[1]<2.7);
 assert.ok(Math.abs(hi[0]-lo[0]-9.52)<.02&&Math.abs(hi[2]-lo[2]-9.09)<.02&&Math.abs(hi[1]-lo[1]-2.34)<.02);
});

// The two actual parked vehicles are collidable: their physical access points
// are beside their true meshes, not inside a static vehicle or its bench.
import {hangarColliders} from '../dist/goeland-hangar.js';
import {installT01} from '../dist/aegis-t01.js';
import {HANGAR_ACCESS,HANGAR_OUTER_ACCESS,HANGAR_FOOT} from '../dist/aegis-hangar-passage.js';
test('new sas deck and actual vehicle access points remain reachable with installed vehicle colliders',()=>{const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),tr=createRefugeTraversal();l.colliders=l.colliders.filter(c=>c.id!=='rd-hangar-cradle').concat(hangarColliders());installT01(l);const nav=createHideoutNavigation(l);for(const s of [...HANGAR_ACCESS,HANGAR_OUTER_ACCESS,HANGAR_FOOT]){assert.ok(nav.free(s.x,s.z,s.y??s.elevation),s.id||'foot return');assert.ok(tr.canWalk(s.x,s.z,.27,s),s.id||'foot return');}const b=rdPoint(-.35,75.3);assert.equal(tr.canWalk(b.x,b.z,.27,b),false);});
