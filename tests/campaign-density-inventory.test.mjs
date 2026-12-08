import test from 'node:test';
import assert from 'node:assert/strict';
import {collectDensityInventory} from '../tools/campaign-density-inventory.mjs';

test('the density inventory reads the 20 campaign levels and the other canonical destinations', async()=>{
 const rows=await collectDensityInventory();
 assert.deepEqual(rows.map(x=>x.id),[
  'm00',...Array.from({length:20},(_,i)=>'m'+String(i+1).padStart(2,'0')),'aegis','stand','arene','galerie','epilogue'
 ]);
 assert.ok(rows.every(x=>x.zones.length>0&&new Set(x.zones).size===x.zones.length));
 const find=id=>rows.find(x=>x.id===id);
 assert.equal(find('m19').source,'m19bis-layout.js');
 assert.equal(find('stand').zones.length,5);
 assert.ok(find('m01').zones.includes('herbiers'));
 assert.ok(find('aegis').zones.includes('arsenal'));
 assert.deepEqual(find('epilogue').zones,['Aube nouvelle']);
 assert.match(find('m00').include,/restent fixes/);
});
