import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {INTERACTIONS,ordinalPose,sectorPose,buildCollisions,EXPLORATION} from '../dist/m19bis-drone-scene.js';
import {COLLISIONS,ROUTES} from '../dist/m19bis-layout.js?v=socles-1';
import {ORDRE_ROOM} from '../dist/m19bis-ordre-plan.js';

test('standalone drone reads the played citadel and repeats its twelve waypoints',async()=>{
 const script=await readFile(new URL('../dist/m19-drone.js',import.meta.url),'utf8');
 const scene=await readFile(new URL('../dist/m19bis-drone-scene.js',import.meta.url),'utf8');
 assert.match(script,/m19bis-drone-scene/);assert.doesNotMatch(script,/m19-art\.js|m19-layout\.js/);
 assert.match(scene,/import \{createApproach\} from '\.\/m19bis-approach\.js/);
 assert.equal(INTERACTIONS.length,12);
 assert.equal(INTERACTIONS.at(-2).label,'Hall des sentinelles');
 assert.equal(INTERACTIONS.at(-1).x,ORDRE_ROOM.relay.x);
 assert.equal(buildCollisions(),COLLISIONS);assert.equal(EXPLORATION,ROUTES);
 assert.ok(INTERACTIONS.every(p=>sectorPose(p).every(Number.isFinite)));
 const [x,y,z,lookX,lookY,lookZ,fov]=ordinalPose();
 assert.ok(x>370&&x<ORDRE_ROOM.projection.x&&lookX>x);
 assert.ok([y,z,lookY,lookZ,fov].every(Number.isFinite));
});
