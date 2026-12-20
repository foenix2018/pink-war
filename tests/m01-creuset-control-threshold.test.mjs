import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {fitControlThreshold} from '../dist/m01-creuset-control-threshold.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
test('the control surround leaves the moving gate and player throat clear',()=>{
 const w=buildCreusetWorld(T,new T.Scene(),{low:true}),gate=w.gateBoxes[3];
 const frame=w.rooms[3].getObjectByName('Fonderie · huisserie et retour du sas de contrôle');
 assert.ok(frame);assert.equal(gate.height,4.7);
 const model=fitControlThreshold(T,new T.Group(),{x:0,y:0,z:0,material:new T.MeshStandardMaterial()});
 assert.ok(model.triangles<=850);
 model.mesh.updateWorldMatrix(true,false);
 const ray=new T.Raycaster(),direction=new T.Vector3(1,0,0);
 for(const z of [-3.45,-1.7,-.85,0,1.7,3.45])for(const y of [.10,.40,1.35,2.4,3.35,4.63]){
  ray.set(new T.Vector3(-3.65,y,z),direction);
  assert.equal(ray.intersectObject(model.mesh).filter(h=>h.distance<7.38).length,0);
 }
 frame.updateWorldMatrix(true,false);
 const bb=new T.Box3().setFromObject(frame);
 assert.ok(gate.x-bb.min.x>2.9&&gate.x-bb.min.x<3.1);
 assert.ok(bb.min.y>=gate.y-.02);
 for(let i=0;i<80;i++)w.update(i/60,3);
 assert.equal(w.gatePassable(3),false);
 w.setGates(4);
 for(let i=80;i<180;i++)w.update(i/60,4);
 assert.equal(w.gatePassable(3),true);
 assert.equal(w.gatePassable(4),false);
});
