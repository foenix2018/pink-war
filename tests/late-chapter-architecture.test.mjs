import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {coverGeometry,coverDetail,facadeTrim} from '../dist/late-chapter-architecture.js';
import {createObjectiveStation,objectiveKind} from '../dist/physical-objectives.js';
test('cover is a true sloping extruded section, not a primitive box',()=>{
 const g=coverGeometry(T);g.computeBoundingBox();
 assert.ok(Math.abs(g.boundingBox.min.y)<.00001);
 assert.ok(g.boundingBox.max.y<=1);
 assert.ok(g.boundingBox.max.x<=.50001);
 const p=g.attributes.position;const depths=new Set();
 for(let i=0;i<p.count;i++)if(p.getY(i)>.5)depths.add(Math.abs(p.getZ(i)).toFixed(2));
 assert.ok([...depths].every(z=>Number(z)<.5));g.dispose();
});
test('wall trim never crosses a door gap and has compact variant',()=>{
 const wall={x:0,z:0,y:12,w:9,d:.4,h:6},pieces=[];
 facadeTrim((...p)=>pieces.push(p),wall);
 assert.ok(pieces.length>0);
 for(const [x,y,z,w,h,d] of pieces){assert.ok(Math.abs(x)+w/2<4.501);assert.ok(y-h/2>=12);assert.ok(y+h/2<=18);assert.ok(Math.abs(z)+d/2<.30);}
 const compact=[];facadeTrim((...p)=>compact.push(p),wall,{compact:true});assert.ok(compact.length<pieces.length);
});
test('physical objective stations have finite geometry and functional status lamps',()=>{
 for(const [id,label,kind] of [['badge','Ouvrir le sas','access'],['gen-a','Rétablir le courant','breaker'],['vanne-1','Vanne','valve'],['doc-1','Lire le journal','data'],['signal','Signal AEGIS','radio'],['pink','Synchroniser les IA','resonance']]){
 const it={id,label,x:10,y:12,z:20};assert.equal(objectiveKind(it),kind);
 const root=new T.Group(),s=createObjectiveStation(T,root,it,{low:true});
 assert.equal(s.root.position.y,12);assert.equal(s.root.userData.objectiveId,id);
 assert.ok(s.root.children.length>=3);
 s.setState(false,true);assert.equal(s.lamp.material.color.getHex(),0xffc65b);
 s.setState(true,false);assert.equal(s.lamp.material.color.getHex(),0x65e9a1);
 const b=new T.Box3().setFromObject(s.root);assert.ok(!b.isEmpty()&&b.max.y<=14.1);
 }
});
