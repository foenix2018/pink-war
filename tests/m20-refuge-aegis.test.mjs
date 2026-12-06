import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {renderM20RefugeProp,dressM20RefugeShelter,dressM20RefugeGate} from '../dist/m20-refuge-aegis.js';
const capture=compact=>{
 const rows=[];
 return {rows,compact,...Object.fromEntries(['box','cyl','beam','light'].map(type=>[type,(...args)=>rows.push({type,args})]))};
};
test('refuge replaces only its predefined props and stays within their original collision envelope',()=>{
 const props=[...L.PROPS,...L.FIXTURES,...L.STORY_PROPS];
 for(const low of [false,true]){
   for(const p of props){
    const c=capture(low),selected=/^(prop|detail|story)-0-/.test(p.id);
    assert.equal(renderM20RefugeProp(p,c),selected,p.id);
    if(!selected){assert.equal(c.rows.length,0);continue;}
    assert.ok(c.rows.length>=12);
    for(const {type,args} of c.rows){
     const verify=(x,y,z,dx,dy,dz)=>{
      assert.ok(Math.abs(x-p.x)+dx<=p.w*.5+1e-6,`${p.id} width ${type} ${args}`);
      assert.ok(Math.abs(z-p.z)+dz<=p.d*.5+1e-6,`${p.id} depth ${type} ${args}`);
      assert.ok(y-dy>=p.y-1e-6&&y+dy<=p.y+p.h+1e-6,`${p.id} height ${type} ${args}`);
     };
     if(type==='box')verify(...args.slice(0,3),...args.slice(3,6).map(v=>v*.5));
     if(type==='cyl')verify(...args.slice(0,3),args[3],args[4]*.5,args[3]);
     if(type==='beam')for(const pt of args.slice(0,2))verify(...pt,args[2],args[2],args[2]);
    }
   }
 }
});
test('refuge lights are physical, bounded in number, and leave the existing mission gates and interaction targets intact',()=>{
 const c=capture(true),s=dressM20RefugeShelter(L.chapterSpaces(),c);
 assert.equal(s.id,'s20-sector-0-0');
 for(const p of L.GATES)assert.equal(dressM20RefugeGate(p,c),p.id==='gate-refuge');
 assert.equal(c.rows.filter(q=>q.type==='light').length,4);
 assert.ok(c.rows.filter(q=>q.type==='light').every(q=>q.args[5]<=9));
 assert.deepEqual(L.INTERACTIONS.slice(0,2).map(p=>p.id),['s0-0','s0-1']);
});
