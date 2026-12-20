import {ArenaGame} from '../dist/game-logic.js';
import * as L4 from '../dist/m04-layout.js';
import * as L7 from '../dist/m07-layout.js';
import * as L10 from '../dist/m10-layout.js';
import * as L17 from '../dist/m17-layout.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
export function benchmarkCombatIndex({samples=3,frames=96,chapters=[4,7,10,17]}={}){
 const run=(level,L,disabled)=>{
  const g=new ArenaGame(L.buildCollisions(),rng(126),L.createTraversal(),'ghju');
  g.combatIndexDisabled=disabled;g.combatIndexProfile=!disabled;
  g.configureWeaponAccess({mode:'campaign',level});
  const p=g.player,r=L.START||{x:0,z:80};Object.assign(p,r,{elevation:g.surfaceHeight(r.x,r.z,g.time,99),grounded:true});
  g.nextWave=Infinity;g.invulnerable=1e9;g.spawned=0;
  for(let i=0;i<8;i++){
   const x=p.x+(i-3)*2.1,z=p.z-9-i%3;
   g.wave=5;g.toSpawn=1;g.activePortals=[{id:i+1,x,z,yaw:0,openedAt:0}];g.spawnEnemy();
   const e=g.enemies.at(-1);e.attackTimer=.2+i*.05;e.awareness='engaged';e.lastSeenAt=0;e.lastKnownX=p.x;e.lastKnownZ=p.z;
  }
  g.drainEvents();
  let shots=0,impacts=0,framesMs=0;
  for(let i=0;i<frames;i++){
   const a={x:p.x,y:p.elevation+1.55,z:p.z};
   g.trigger(i%10<7,1/60,a,{x:Math.sin(i*.1)*.39,y:0,z:-1});
   const t=performance.now();
   g.step(1/60,{x:i%20<10?.24:-.24,z:0,yaw:0});
   framesMs+=performance.now()-t;
   for(const event of g.drainEvents()){if(event.type==='enemy-shot'||event.type==='shot')shots++;if(event.type==='impact')impacts++;}
  }
  return {framesMs,shots,impacts,index:g._combatIndex?.stats()??null};
 };
 const output=[];
 for(const [chapter,L] of [[4,L4],[7,L7],[10,L10],[17,L17]].filter(([n])=>chapters.includes(n))){
  run(chapter,L,true);run(chapter,L,false);
  const old=[],next=[];let audited;
  for(let j=0;j<samples;j++){
   const runOld=()=>old.push(run(chapter,L,true));
   const runNew=()=>next.push(run(chapter,L,false));
   if(j%2){runNew();runOld();}else{runOld();runNew();}
  }
  audited=next.at(-1).index;
  const before=old.map(v=>v.framesMs),after=next.map(v=>v.framesMs);
  output.push({chapter,frames,before,after,beforeMedian:median(before),afterMedian:median(after),checks:audited,
   sameEvents:old.every((a,i)=>a.shots===next[i].shots&&a.impacts===next[i].impacts),shots:old[0].shots,impacts:old[0].impacts});
 }
 return output;
}
if(typeof process!=='undefined'&&process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])
 console.log(JSON.stringify(benchmarkCombatIndex(),null,2));
