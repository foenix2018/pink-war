import test from 'node:test';
import assert from 'node:assert/strict';
import {DOORS,doorsAt} from '../dist/m20-doors-095.js';

test('wide shot, forward tracking, close-up and only then the power-up',()=>{
 assert.equal(doorsAt(1.6).shot,'wide');
 assert.equal(doorsAt(4).shot,'travelling');
 assert.deepEqual([doorsAt(7.7).shot,doorsAt(7.7).phase],['close','off']);
 assert.equal(doorsAt(8.35).phase,'power');
 assert.equal(doorsAt(9.4).phase,'boot');
});
test('pink blinks alone, blue joins, the pair converges without a third pixel',()=>{
 assert.deepEqual(doorsAt(10.65).dots.map(d=>d.color),['#ff75bd']);
 assert.equal(doorsAt(10.98).dots.length,0);
 assert.deepEqual(doorsAt(12.45).dots.map(d=>d.color),['#ff75bd','#74cfff']);
 assert(doorsAt(15).dots[1].x-doorsAt(15).dots[0].x<doorsAt(14).dots[1].x-doorsAt(14).dots[0].x);
});
test('sole violet pixel lasts six frames before a hard blackout',()=>{
 let frames=0;for(let i=0;i<24*DOORS.end;i++)if(doorsAt(i/24).phase==='violet')frames++;
 assert.equal(frames,6);
 assert.deepEqual(doorsAt(15.23).dots,[{x:256,y:144,color:'#c385ff'}]);
 assert.equal(doorsAt(DOORS.black).black,1);
 assert.equal(doorsAt(DOORS.audio).black,1);
 assert(DOORS.end-DOORS.audio>4.98);
});
