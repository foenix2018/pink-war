import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {midChapterSpaces,M12_RAIN_ROOFS} from '../dist/m12-layout.js';
import {rainCoverHeight} from '../dist/weather-world-audio.js';
import {createDefenceYard,YARD_MODEL,withoutDefencePost} from '../dist/m12-defence-yard.js';
test('the authored Blender booth and barriers have a clear entrance, walls and distinct hits through the covers',async()=>{
 const root=new T.Group(),plan=midChapterSpaces(),mats={concrete:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const buffer=await readFile(YARD_MODEL);
 const yard=createDefenceYard(T,root,plan,mats,{fetchImpl:async()=>new Response(buffer)});
 await yard.ready;
 assert.equal(yard.stats().mode,'blender');
 assert.equal(yard.stats().batches,5);
 assert.ok(yard.stats().triangles<4200&&yard.stats().bytes<41000);
 assert.equal(plan.walls.filter(w=>w.room==='assaut').length,7);
 assert.equal(withoutDefencePost(plan).walls.filter(w=>w.room==='assaut').length,0);
 root.updateMatrixWorld(true);
 const hits=(x,y,z,dx,dz,max)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,max).intersectObject(root,true).length;
 for(const z of [-1,0,1])assert.equal(hits(34.15,17.4,-29.996+z,-1,0,1.5),0);
 for(const z of [-2,2])assert.ok(hits(34.15,17.4,-29.996+z,-1,0,1.5)>0);
 for(const [x,z] of [[35,-32],[48,-48],[54,-32]]){
  assert.ok(hits(x,16.67,z+1,0,-1,1.5)>0);
  assert.equal(hits(x,17.14,z+1,0,-1,1.5),0);
 }
 yard.dispose();assert.equal(root.children.length,0);
 Object.values(mats).forEach(m=>m.dispose());
});

test('all four already-roofed service rooms shelter the player from the rain',()=>{
 const ceilings=midChapterSpaces().walls.filter(w=>w.kind==='ceiling');
 assert.equal(ceilings.length,4);
 for(const w of ceilings)assert.ok(rainCoverHeight(w.x,w.z,w.y-1.6,M12_RAIN_ROOFS)>=w.y);
});
