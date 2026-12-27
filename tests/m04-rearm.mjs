import assert from 'node:assert/strict';

// Completing nano-repair only restores voltage. The player still has to operate the breaker.
export function rearmRelay(mission,id){
 assert.equal(mission.hold,null);
 assert.equal(mission.stageId,'relais');
 assert.ok(!mission.opened.includes('maintenance'));
 assert.ok(!mission.done.includes(id));
 assert.equal(mission.available(id),true);
 const prompt=mission.nearInteraction();
 assert.equal(prompt?.id,id);
 assert.equal(prompt.label,'Contrôler la tension et réarmer '+id.slice('relais-'.length));
 const last=mission.done.includes(id==='relais-est'?'relais-ouest':'relais-est');
 assert.equal(mission.interact()?.id,id);
 assert.ok(mission.done.includes(id));
 assert.equal(mission.available(id),false);
 assert.equal(mission.hold,null);
 assert.equal(mission.stageId,last?'maintenance':'relais');
 assert.equal(mission.opened.includes('maintenance'),last);
}
