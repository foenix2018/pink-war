import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {footprintContains,solidCollider} from '../dist/world-collision.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-reconstruction-sector.js';
import {rasterizeM03Solid} from '../dist/m03-navigation-solid.js';
import {reconstructionOpening as L} from '../dist/m03-reconstruction-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM03Mission} from '../dist/m03-mission.js';
function reference(obstacles,{edge,size}){
 const solid=new Uint8Array(size*size);
 const eligible=obstacles.filter(b=>solidCollider(b)&&!b.passageDoor&&!b.walkableSurface&&(b.slope||(b.y||0)<2));
 for(let z=0;z<size;z++)for(let x=0;x<size;x++)
  solid[z*size+x]=eligible.some(b=>footprintContains(b,edge+x*2,edge+z*2,b.navPad??1.3));
 return solid;
}
const load=f=>JSON.parse(readFileSync(new URL('../dist/assets/m03-reconstruction/'+f+'.json',import.meta.url)));
const [opening,logistics,middle,last]=['ouverture','logistique','relais','terminus'].map(load);
const meta={...opening,bundles:{...opening.bundles,...logistics.bundles,...middle.bundles,...last.bundles}};
const traversal=sectorTraversal(meta),terrain=traversal.navigation,base=sectorObstacles(meta);
const doors=['cellule','barriere','remorque'];
test('exact N3 mask in every door combination; rolling van and strict collider predicates',()=>{
 for(let bits=0;bits<8;bits++){
  const open=doors.filter((_,i)=>bits&(1<<i));
  const yaw=bits*Math.PI/12;
  const van={kind:'van',x:3,z:-35-bits,hx:Math.cos(yaw)*1.15+Math.sin(yaw)*2.9,hz:Math.sin(yaw)*1.15+Math.cos(yaw)*2.9,y:0,height:3};
  const colliders=[...base,...L.extraObstacles({open}),van];
  assert.deepEqual(rasterizeM03Solid(colliders,terrain),reference(colliders,terrain),open.join(','));
 }
});
test('N3 alone opts in; independently refreshed navigation fields survive real cell opening',()=>{
 const game=new ArenaGame(base,()=>.314,traversal);
 const mission=createM03Mission({game,base,layout:L});mission.start();
 const stageId='detenus';
 mission.loadCheckpoint({stage:L.STAGE_INDEX[stageId],stageId,opened:[],done:['alimentation','kit','verin','cellules'],reads:['dossier'],said:[]});
 assert.deepEqual(game.navigation.solid,game.stairNavigation[0].solid);
 assert.notEqual(game.navigation.distance,game.stairNavigation[0].distance);
 const old=game.navigation.solid;
 const cell=L.INTERACTIONS.find(e=>e.id==='cellule');
 Object.assign(game.player,cell,{elevation:cell.y||0});
 assert.equal(mission.interact()?.id,'cellule');assert.equal(mission.stageId,'escorte');
 assert.notEqual(game.navigation.solid,old);
 assert.deepEqual(game.navigation.solid,reference(game.obstacles,terrain));
 assert.deepEqual(game.navigation.solid,game.stairNavigation[0].solid);
 assert.notEqual(game.navigation.distance,game.stairNavigation[0].distance);
 assert.equal(rasterizeM03Solid(game.obstacles,{...terrain,surface:()=>0}),null);
});
