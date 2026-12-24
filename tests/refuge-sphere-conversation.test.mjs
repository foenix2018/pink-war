import test from 'node:test';import assert from 'node:assert/strict';import {createRefugeSphereConversation,sphereRestHours} from '../dist/refuge-sphere-conversation.js';
const day=new Date(2026,11,24,16),night=new Date(2026,11,24,23),nap=new Date(2026,11,24,13,30);
test('Repos et sieste sur le socle selon heure locale',()=>{assert(!sphereRestHours(day));assert(sphereRestHours(night));assert(sphereRestHours(nap))});
test('Rencontre naturelle, quatre échanges, retour sécurisé demandé et temporisation',()=>{
 const a=createRefugeSphereConversation(),calls=[];let charge=0,stops=0;
 const opt={now:day,active:true,ready:true,player:{x:0,z:6,elevation:0},leo:{x:0.6,z:7.3,loaded:true,visible:true,phase:'patrol'},say:(id,mood)=>calls.push([id,mood]),clear:()=>stops++,requestCharge:()=>charge++};
 for(let i=0;i<200;i++)a.step(.05,{...opt,time:i*.05});
 assert.deepEqual(calls.map(x=>x[0]),['gaby','leo','cara','gaby']);assert.equal(charge,1);assert.equal(stops,1);assert(a.isResting(9,day));assert.equal(a.snapshot().complete,1);
 for(let i=201;i<600;i++)a.step(.05,{...opt,time:i*.05});assert.equal(charge,1);assert.equal(calls.length,4);
});
test('Ne déclenche pas si LÉO absente, endormie ou joueur trop loin',()=>{const a=createRefugeSphereConversation();let n=0;for(let i=0;i<200;i++)a.step(.05,{time:i*.05,now:day,active:true,ready:true,player:{x:9,z:0,elevation:0},leo:{x:0,z:7.3,loaded:true,visible:true,phase:'sleep'},say:()=>n++});assert.equal(n,0);assert(!a.snapshot().running)});
