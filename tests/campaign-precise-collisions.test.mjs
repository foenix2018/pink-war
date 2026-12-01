import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena,segmentBox} from '../dist/game-logic.js';
import {orientedSolid,footprintContains,nearbyDoorBlocks} from '../dist/world-collision.js';
import {doorCollisionParts,renderedDoorSnapshot,doorwayOccupied,panelSnapshot} from '../dist/rendered-door-collisions.js';
const terrain={routes:[],lifts:[],height:()=>0,surfaces:()=>[]};
const door={id:'test',axis:'x',centre:0,fixed:0,width:3,height:2.6,style:'fire'};
const ray=(parts,a,b)=>parts.some(p=>segmentBox(a,b,p)!==null);
const across=(x=0,y=1.2)=>[{x,y,z:-2},{x,y,z:2}];
test('closed leaves stop movement and fire; the opened doorway is actually empty',()=>{
 const closed=doorCollisionParts(door,0),open=doorCollisionParts(door,1),[a,b]=across();
 assert.ok(ray(closed,a,b));assert.ok(!ray(open,a,b));
 const e={x:0,z:-2,elevation:0};moveInArena(e,0,4,.45,closed);assert.ok(e.z<-.45);
 e.z=-2;moveInArena(e,0,4,.45,open);assert.ok(e.z>1.8);
 assert.ok(nearbyDoorBlocks(closed,a,b,3));assert.ok(!nearbyDoorBlocks(open,a,b,3));
});
test('a grille is made of bars, not a filled wall that blocks empty air',()=>{
 const p=doorCollisionParts({...door,style:'grille'},0);
 const bar=-door.width/2+.06;
 assert.ok(ray(p,...across(bar,1.3)));
 assert.ok(!ray(p,...across(bar+.11,1.3)));
 const e={x:bar+.11,z:-2,elevation:0};moveInArena(e,0,4,.45,p);assert.ok(e.z<0);
});
test('an angled panel uses its actual three dimensional pose',()=>{
 const box=orientedSolid({x:0,y:2,z:0,hx:1,hy:1,hz:.05,pitch:Math.PI/2});
 assert.ok(segmentBox({x:0,y:3,z:0},{x:0,y:1,z:0},box)!==null);
 assert.equal(segmentBox({x:0,y:1.5,z:-2},{x:0,y:1.5,z:2},box),null);
});
test('rounded body clearance does not create square phantom corners',()=>{
 const box={x:0,z:0,hx:1,hz:1,y:0,height:2};
 assert.equal(footprintContains(box,1.4,1.4,.5),false);
 const e={x:-3,z:1.4,elevation:0};moveInArena(e,6,0,.5,[box]);assert.ok(Math.abs(e.x+1.3)<1e-6);
});
test('compound cover preserves the real gap between distinct solids',()=>{
 const parts=[{x:-1.5,z:0,hx:.25,hz:.5,y:0,height:2},{x:1.5,z:0,hx:.25,hz:.5,y:0,height:2}];
 const b={x:0,z:0,hx:2,hz:.5,y:0,height:2,parts};
 assert.equal(segmentBox(...across(),b),null);assert.ok(segmentBox(...across(1.5),b)!==null);
 const e={x:0,z:-2,elevation:0};moveInArena(e,0,4,.5,[b]);assert.equal(e.z,2);
});
test('unlocking a mission door cannot remove its physical leaf before animation',()=>{
 const legacy={kind:'door',door:'test',x:0,z:0,hx:1.5,hz:.2,y:0,height:4.6};
 const g=new ArenaGame([legacy],()=>.5,terrain);g.nextWave=Infinity;g.toSpawn=0;
 const d={d:door,model:{root:{userData:{openAmount:0}}}},doors=new Map([['test',d]]);
 g.setRenderedDoorSource(()=>renderedDoorSnapshot(doors));
 g.replaceObstacles([]);assert.ok(g.blocked(...across()));
 Object.assign(g.player,{x:0,z:2,elevation:0});
 g.bullets.push({id:900,x:0,y:1.25,z:-2,vx:0,vy:0,vz:100,life:2,hostile:true,damage:30,splash:0});
 g.step(.05);assert.equal(g.player.hp,100);assert.equal(g.bullets.length,0);
 d.model.root.userData.openAmount=1;g.syncRenderedDoors();assert.equal(g.blocked(...across()),false);
 assert.ok(doorwayOccupied(door,[{x:0,z:.4,elevation:0,radius:.5,hp:100}]));
 assert.ok(!doorwayOccupied(door,[{x:0,z:4,elevation:0,radius:.5,hp:100}]));
});

test('special mission door replaces its old envelope with its physical sliding leaf',()=>{const g=new ArenaGame([{kind:'sas fermé',doorId:'special',x:0,z:0,y:0,hx:2,hz:.25,height:3}],()=>.5,terrain);let amount=0;g.setRenderedDoorSource(()=>panelSnapshot([{id:'special',amount,closed:{x:0,z:0,y:0,hx:2,hz:.1,height:3},parts:[{x:amount*4,y:1.5,z:0,hx:2,hy:1.5,hz:.1}]}]));assert.ok(g.blocked(...across()));amount=1;g.syncRenderedDoors();assert.equal(g.blocked(...across()),false);assert.equal(g.obstacles.some(b=>b.doorId==='special'),false);});
