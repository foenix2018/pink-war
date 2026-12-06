import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m19-layout.js';
import {addM19Industry,industryColliders} from '../dist/m19-industry-rebuild.js';
const materials=['steel','dark','concrete','rust','yellowPaint','blue','pink','warm'];
function harness(compact=true){
 const root=new T.Group(),mats=Object.fromEntries(materials.map(n=>[n,new T.MeshStandardMaterial()]));
 const counts={box:0,beam:0,inst:0,light:0};
 const art=addM19Industry({T,root,L,mats,compact,...Object.fromEntries(Object.keys(counts).map(n=>[n,(...args)=>{counts[n]++;assert.ok(!args.some(a=>typeof a==='number'&&!Number.isFinite(a)));}]))});
 return {root,art,counts};
}
test('forge and cooling machinery move with their own mission power switches',()=>{
 const {root,art,counts}=harness();
 assert.equal(art.stats.sections,3);assert.ok(counts.box+counts.beam+counts.inst<500);assert.ok(counts.light<=10);
 const platen=root.getObjectByName('Forge / presse à quatre vérins'),falls=root.getObjectByName('Bassin / retour liquide depuis la conduite');
 const y=platen.position.y;art.update(2,.016);assert.notEqual(platen.position.y,y);
 assert.ok(art.setPowered('s4-1',false));assert.equal(falls.visible,false);
 const y1=platen.position.y;art.update(3,.016);assert.notEqual(platen.position.y,y1);
 art.setPowered('s4-1',true);art.update(4,.016);assert.equal(falls.visible,true);
 art.setPowered('s3-1',false);const y2=platen.position.y;art.update(11,.016);assert.equal(platen.position.y,y2);
 art.dispose();assert.equal(root.children.length,0);
});
test('new collisions leave the established objectives, doorway axes and tunnel lane passable',()=>{
 const hazards=industryColliders();
 const hits=(x,z,y=12)=>hazards.some(c=>Math.abs(c.x-x)<c.hx+.42&&Math.abs(c.z-z)<c.hz+.42&&y+1.85>c.y&&y<c.y+c.height);
 for(const p of L.INTERACTIONS)assert.equal(hits(p.x,p.z,p.y),false,p.id);
 for(const p of L.objectiveStations())assert.equal(hits(p.face.x,p.face.z,p.y),false,p.id+' face');
 for(let x=34;x<=86;x+=.5)for(const z of [101.4,105,108.6])assert.equal(hits(x,z),false,'link-4 '+x+','+z);
 for(const [x,z]of [[15,0],[-2,15],[32,15],[15,32],[15,88],[-2,105],[32,105],[15,122]])assert.ok(!hits(x,z),x+','+z);
 for(const c of hazards)assert.ok(c.height>0&&c.hx>0&&c.hz>0);
});
