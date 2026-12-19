import test from 'node:test';
import assert from 'node:assert/strict';
import {M07_ENTRY_SENSORS,M07_SENSOR_DELAY,M07_SENSOR_DONE,entrySensorAt} from '../dist/m07-entry-sensor-plan.js';
import {ENTRY_SENSOR_MESH} from '../dist/m07-entry-sensor-mesh.js';

test('the forest sensor triggers only in close grounded range, before a brief response delay',()=>{
 const ground=()=>2;
 assert.equal(entrySensorAt({x:-84,z:93,elevation:2,grounded:true},ground),null);
 assert.equal(entrySensorAt({x:-86,z:76,elevation:2,grounded:true},ground)?.id,'lisiere-nord');
 assert.equal(entrySensorAt({x:-80.7,z:70.3,elevation:2,grounded:true},ground)?.id,'lisiere-est');
 assert.equal(entrySensorAt({x:-81,z:64,elevation:2,grounded:true},ground)?.id,'lisiere-haute');
 assert.equal(entrySensorAt({x:-86,z:76,elevation:5,grounded:false},ground),null);
 assert.equal(entrySensorAt({x:-86,z:76,elevation:6,grounded:true},ground),null);
 assert.equal(new Set(M07_ENTRY_SENSORS.map(s=>M07_SENSOR_DONE+s.id)).size,3);
 assert.ok(M07_SENSOR_DELAY>.8&&M07_SENSOR_DELAY<2);
});
test('the shared floor model is indexed, compact and does not protrude above ankle height',()=>{
 const {position,normal,color,index}=ENTRY_SENSOR_MESH;
 assert.equal(position.length,normal.length);assert.equal(position.length,color.length);
 assert.ok(index.length<1600&&index.length%3===0);
 assert.ok(index.every(i=>i>=0&&i<position.length/3));
 for(let i=1;i<position.length;i+=3)assert.ok(position[i]>=-.04&&position[i]<.21);
});
