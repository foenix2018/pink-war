import test from 'node:test';
import assert from 'node:assert/strict';
import {localBlackoutZone,wantsLocalLamp,createLocalBlackout} from '../dist/campaign-local-blackout.js';
class Scene{constructor(){this.environmentIntensity=.6;this.background='sky';this.fog='fog';this.children=[];}traverseVisible(f){this.children.filter(o=>o.visible).forEach(f);}}
const T={Scene,Color:class {constructor(color){this.color=color;}},FogExp2:class{constructor(color){this.color=color;}}};
test('blackout volumes spare the entrance, adjacent areas and vertically separate floors',()=>{
 assert.equal(localBlackoutZone(3,{x:16,z:-33,elevation:.134}),null);
 assert.equal(localBlackoutZone(3,{x:22,z:-33,elevation:.134}),'reserve-depot');
 assert.equal(localBlackoutZone(3,{x:22,z:-33,elevation:2.9}),'reserve-depot');
 assert.equal(localBlackoutZone(3,{x:22,z:-33,elevation:7.7}),null);
 const p={x:-48,z:-3,elevation:12};
 assert.equal(localBlackoutZone(11,p),null);assert.equal(localBlackoutZone(11,p,true),'vigie-hors-tension');
 assert.equal(localBlackoutZone(13,p,true),null);
 assert.equal(localBlackoutZone(11,{...p,x:-50.25},true,'vigie-hors-tension'),'vigie-hors-tension');
 assert.equal(localBlackoutZone(11,{...p,x:-50.25},true),null);
});
test('automatic front lamp stays off in an outage and manual toggle still works',()=>{
 assert.equal(wantsLocalLamp('auto',true,true),false);
 assert.equal(wantsLocalLamp('on',false,true),true);
 assert.equal(wantsLocalLamp('off',true,false),false);
 assert.equal(wantsLocalLamp('auto',true,false),true);
});
test('empty black render has no geometry, and temporary powered state is restored after async drawing',async()=>{
 const b=createLocalBlackout(T),s=new Scene(),ambient={isLight:true,visible:true,intensity:2},lamp={isLight:true,visible:true,intensity:55};
 const m={emissive:{r:1,g:.2,b:.3},envMap:{},envMapIntensity:1.6,emissiveIntensity:2};
 s.children=[ambient,lamp,{isMesh:true,visible:true,material:m}];
 b.update(3,{x:24,z:-33,elevation:.134},false);
 b.render({render(black){assert.notEqual(s,black);assert.equal(black.background.color,0);assert.equal(black.children.length,0);}},s,{},lamp,false);
 await b.render({async renderAsync(local){
  assert.equal(local,s);assert.equal(ambient.intensity,0);assert.equal(lamp.intensity,55);
  assert.equal(local.environmentIntensity,0);assert.equal(m.emissiveIntensity,0);assert.equal(m.envMapIntensity,0);
 }},s,{},lamp,true);
 assert.equal(s.environmentIntensity,.6);assert.equal(s.background,'sky');assert.equal(ambient.intensity,2);
 assert.equal(m.emissiveIntensity,2);assert.equal(m.envMapIntensity,1.6);
 assert.throws(()=>b.render({render(){throw Error('test');}},s,{},lamp,true),/test/);
 assert.equal(ambient.intensity,2);
});

test('visual cover matches the live lamp and mission power, only on the intended floors', async()=>{
 const {blackoutConceals}=await import('../dist/campaign-local-blackout.js');
 const p={x:22,z:-33,elevation:.134};
 assert.equal(blackoutConceals(3,p,false,null,'auto'),true);
 assert.equal(blackoutConceals(3,p,false,null,'off'),true);
 assert.equal(blackoutConceals(3,p,false,null,'on'),false);
 assert.equal(blackoutConceals(3,{...p,elevation:9},false,null,'off'),false);
 const v={x:-48,z:-3,elevation:12};
 assert.equal(blackoutConceals(11,v,false,null,'off'),false);
 assert.equal(blackoutConceals(11,v,true,null,'off'),true);
 assert.equal(blackoutConceals(13,v,true,null,'off'),false);
});
