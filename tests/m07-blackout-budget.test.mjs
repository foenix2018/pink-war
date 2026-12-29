import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const world=readFileSync(new URL('../dist/foret.js',import.meta.url),'utf8');
const art=readFileSync(new URL('../dist/m07-art.js',import.meta.url),'utf8');
const play=readFileSync(new URL('../dist/niveau7.js',import.meta.url),'utf8');

test('only the invisible visual work is bypassed during full cave blackout; animation clocks resume at real time',()=>{
 const start=world.indexOf('update({ time, dt, camera, player, aspect = 1.6, worldVisible = true }) {');
 const end=world.indexOf('\n    }\n  };',start)+6;assert.ok(start>0&&end>start);
 const updates=[],record=name=>(...args)=>{updates.push({name,args});};
 const oldMill={userData:{wheelPivot:{rotation:{x:0}}}},object=()=>({update:record('generic')});
 const scope={millOn:true,millSpeed:0,oldMill,zoneAt:()=> 'La grotte',
  grotte:{service:{update:record('service')},updateWater:record('cave water')},river:{fx:{update:record('river')}},skyDome:{position:{copy:record('sky')}},
  updateVegetation:record('vegetation'),weeds:{update:record('weeds')},floor:{update:record('floor')},fall:{update:record('fall')},
  drones:{update:record('drones')},dust:{update:record('dust')},relics:{lights:[]},centre:{lights:[]},
  scene:{fog:{color:{copy:record('fog'),setHex:record('fogHex')}}},horizon:{setOutside:record('horizon')},beams:{},exteriorFog:{},
  serverRoomShade:()=>0,hemi:{},sun:{},shadows:false,lerp:(x,y,f)=>x+(y-x)*f,FOG:.012};
 const update=new Function(...Object.keys(scope),'return ({'+world.slice(start,end)+'}).update;')(...Object.values(scope));
 const frame={time:2,dt:.1,camera:{position:{x:1,y:2,z:3}},player:{x:2,z:3}};
 assert.equal(update({...frame,worldVisible:false}),true);assert.deepEqual(updates.map(x=>x.name),['service']);assert(oldMill.userData.wheelPivot.rotation.x>0);
 updates.length=0;assert.equal(update({...frame,time:5,worldVisible:true}),true);
 for(const name of ['river','vegetation','weeds','floor','fall','drones','dust','cave water','service'])assert(updates.some(x=>x.name===name),name);
 assert.equal(updates.find(x=>x.name==='drones').args[0],5);
});
test('blackout policy originates in the actual render scene, and portals still age and close',()=>{
 assert.match(play,/const frameScene=sceneForPlayer\(\),worldVisible=frameScene===scene/);
 assert.match(play,/art\.update\(clock,dt,eye,game\?\.player,\{worldVisible\}\)/);
 assert.match(play,/if\(worldVisible\)sunShadows\?\.update/);
 assert.match(art,/p\.age \+= dt/);assert.match(art,/if\(worldVisible\)p\.effect\.update/);assert.match(art,/p\.effect\.dispose\(\); portals\.splice/);
});
