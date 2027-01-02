import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {shotAt,CUTS,FILES,DURATION,createFamilyFilm} from '../dist/m15-quatre-enfants-film.js';
import {FAMILY_TRUTH_LINES as lines,familyTruthLineAt} from '../dist/m15-story.js';
import {HOLDS,INTERACTIONS,createTraversal} from '../dist/m15-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM15Mission} from '../dist/m15-mission.js';
const source=p=>file(new URL(p,import.meta.url));
test('Complete long archive, continuous cuts and file budget',()=>{
 assert.equal(DURATION,335);assert.equal(HOLDS.truth,DURATION);assert.equal(CUTS.length,32);assert.equal(FILES.length,17);
 assert.equal(CUTS[0][0],0);assert.equal(CUTS.at(-1)[1],DURATION);
 for(const [i,c] of CUTS.entries()){assert.equal(shotAt(c[0]).i,i);assert.equal(shotAt(c[1]-.001).i,i);if(i)assert.equal(c[0],CUTS[i-1][1]);assert.ok(shotAt(c[0]).scale>=1);}
 let weight=0;for(const f of FILES){const b=source('../dist/assets/m15-memoire/animatique-v2/'+f+'.webp');assert.equal(b.toString('ascii',8,12),'WEBP');weight+=b.length;}assert.ok(weight<1600000);
});
test('Authoritative story chronology, comfortable captions, silences, Tony identified not Mara',()=>{
 const text=lines.map(x=>x.text).join(' ');
 for(const s of ['Persistent Identity Neural Key','traceurs implantés','Sujet 4 : fièvre','Elle a peur. Je dors près d’elle.','Plus Carla. Tu avais promis.','Mara','robot de bord','Votre mère est morte sur le coup','05 h 58','GAB-1, c’est Gabrielle','CAR-14, c’est Carla','verrouillé leurs souvenirs','Vos signatures','Archives végétales','VEILLE-4','Ça a marché','J’ai choisi de rester avec vous','sous le tilleul','Je laisse les briefings à Mara','Tu l’as toujours, le bracelet.'])assert.ok(text.includes(s),s);
 for(const line of lines){assert.ok(line.text.length/(line.until-line.at)<16);if(line.who==='voss')assert.equal(line.speaker.name,'AEGIS · TONY');if(line.who==='pere')assert.doesNotMatch(line.text,/traceurs?/i);}
 assert.equal(familyTruthLineAt(179),null);assert.equal(familyTruthLineAt(332),null);
});
test('Entry wiring and no duplicate confession after film',()=>{
 const js=source('../dist/niveau15.js').toString(),html=source('../dist/niveau15.html').toString(),story=source('../dist/m15-story.js').toString();
 assert.match(html,/niveau15\.js\?v=[^']*archive-v2/);
 assert.match(js,/onSkip:\(\)=>mission.finishTruth\(\)/);
 assert.match(js,/familyFilm.sync\(\{time:hold.total-hold.remaining,line/);
 assert.match(js,/if\(familyFilm.active\)return; \/\/ Decoder/);
 assert.equal(story.split('J’ai enterré votre mère').length,2);
});
for(const hero of ['ghju','lylu']){
 test('Actual truth checkpoint: no skip outside hold, long duration, skip preserves progress '+hero,()=>{
  const g=new ArenaGame([],()=>.3,createTraversal(),hero);g.replaceObstacles=colliders=>g.obstacles=colliders;g.damage=()=>{};
  const index=INTERACTIONS.findIndex(i=>i.id==='truth');let checkpoint=JSON.stringify({version:1,stage:index,done:INTERACTIONS.slice(0,index).map(i=>i.id),reads:[]});
  const m=createM15Mission({game:g,characterId:hero,campaign:true,storage:{getItem:()=>checkpoint,setItem:(_,v)=>checkpoint=v,removeItem:()=>{}}});
  m.start({resume:true});assert.equal(m.stageId,'truth');assert.equal(m.finishTruth(),false);
  const target=INTERACTIONS[index];Object.assign(g.player,{x:target.x,z:target.z,elevation:target.y,grounded:true,verticalSpeed:0});
  m.update();assert.equal(m.hold.name,'truth');assert.equal(m.hold.total,DURATION);g.time+=34;m.update();assert.equal(m.stageId,'truth');
  assert.equal(m.finishTruth(),true);assert.equal(m.stageId,'data');assert.equal(m.done.at(-1),'truth');assert.equal(m.finishTruth(),false);assert.equal(JSON.parse(checkpoint).stage,index+1);
 });
}
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.hidden=false;this.isConnected=false;}get activeElement(){return this.focus;}
 append(...els){els.forEach(e=>{e.parentElement=this;e.isConnected=true;this.children.push(e)});}
 prepend(e){this.children.unshift(e);e.parentElement=this;e.isConnected=true;}
 remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.isConnected=false;}
 setAttribute(k,v){this[k]=v;}set innerHTML(_){const scene=new El('scene'),sub=new El('sub'),b=new El('b'),span=new El('span'),nav=new El('nav');sub.append(b,span);scene.append(sub);nav.append(new El('button'),new El('button'));this.append(scene,nav);}
 querySelector(s){return s==='.pw15-scene'||s==='div'?this.children[0]:this.children[s==='b'?0:1];}
 querySelectorAll(){return this.children[1].children;}
}
function ctx(){let img=null;const doc={head:new El('head'),body:new El('body'),createElement(tag){const el=new El(tag);if(tag==='img')img=el;return el;}};let left=0,skips=0;return{doc,film:createFamilyFilm({document:doc,onLeave:()=>left++,onSkip:()=>skips++}),load:()=>img.onload(),error:()=>img.onerror(),left:()=>left,skips:()=>skips};}
test('Image fallback never advances mission, deliberate skip does',()=>{
 const c=ctx();c.film.start();c.film.sync({time:0});c.error();assert.equal(c.left(),1);assert.equal(c.skips(),0);
 c.film.start();c.film.sync({time:0});c.load();assert.equal(c.film.sync({time:1,line:lines[0]}),true);
 assert.equal(c.film.sync({time:1,paused:true}),false);assert.equal(c.film.sync({time:1,line:lines[0]}),true);c.film.skip();assert.equal(c.skips(),1);
});
