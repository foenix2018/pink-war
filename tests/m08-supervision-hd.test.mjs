import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CHAMBER,INTERACTIONS} from '../dist/m08-layout.js';
import {commandShelterAt} from '../dist/m08-command-chamber.js';
import {SUP_HD_TASK_LIGHTS,attachSupervisionMap,planSupervisionWallBays,renderSupervisionHD} from '../dist/m08-supervision-hd.js';

test('supervision lamps hang from the real round ceiling, and the south entrance stays uncovered',()=>{
 const bays=planSupervisionWallBays();
 assert.ok(bays.length>=18&&bays.every(p=>Math.sin(p.angle)<.77));
 const lamps=SUP_HD_TASK_LIGHTS;
 assert.equal(lamps.length,4);assert.ok(lamps.every(p=>commandShelterAt(p.x,p.z)>p.y));
 const parts=[],outlets=[],M=new Proxy({},{get:(_,p)=>p});
 const r=renderSupervisionHD({M,center:CHAMBER,piece:(...a)=>parts.push(a),quad(){},cylinder(){},floorRect:(...a)=>outlets.push(a),low:false});
 assert.ok(r.wallBays===bays.length&&r.taskLamps===4&&r.consoleCassettes>=20);
 assert.ok(outlets.every(([,x1,x2,z1,z2,y])=>y<=.022&&INTERACTIONS.filter(p=>p.id.startsWith('doc-')).every(p=>p.x<x1-.25||p.x>x2+.25||p.z<z1-.25||p.z>z2+.25)));
});
test('the cartographic display stays inside the existing glass and draws once, only inside supervision',()=>{
 for(const low of [false,true]){
  const root=new T.Group(),map=attachSupervisionMap(T,root,CHAMBER,low),o=root.children[0];
  assert.ok(o.isLineSegments&&map.segments>70&&map.segments<200);
  assert.equal(o.visible,false);assert.equal(root.children.length,1);
  const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++)assert.ok(Math.hypot(a.getX(i),a.getZ(i))<.84&&a.getY(i)<.57);
  map.update(2,'supervision');assert.equal(o.visible,true);assert.ok(o.rotation.y>0);
  map.update(3,'galerie');assert.equal(o.visible,false);
  map.dispose();assert.equal(root.children.length,0);
 }
});
