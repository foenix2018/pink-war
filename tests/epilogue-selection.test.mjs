import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STORY_MAPS} from '../dist/story-map-data.js';
import {buildCards,actOf,step,cardIndexForMode,storyStatus,replayStatus,nextStoryChapter,summary} from '../dist/story-map-model.js';
import {createStoryMap} from '../dist/story-map.js';

test('épilogue replaces precisely the old bonus slot, without adding/changing a chapter',()=>{
  const cards=buildCards(STORY_MAPS,{interlude:true}),epilogue=cards.at(-1),i=cards.length-1;
  assert.equal(cards[0].kind,'prequel');
  assert.equal(epilogue.key,'epilogue');
  assert.equal(epilogue.title,'ÉPILOGUE — LE PREMIER MATIN');
  assert.equal(cards[i-1].map.n,20);
  assert.deepEqual(cards.filter(x=>x.kind==='map').map(x=>x.map.n),Array.from({length:20},(_,j)=>j+1));
  assert.equal(cardIndexForMode(cards,'breach'),-1);
  assert.equal(actOf(epilogue),null);
  assert.equal(step(cards,{card:i,zone:0},'zone-next').moved,false);
  assert.equal(step(cards,{card:i-1,zone:0},'chapter-next').card,i);
  assert.equal(step(cards,{card:i,zone:0},'chapter-next').moved,false);
  assert.equal(storyStatus(epilogue,{},STORY_MAPS),'free');
  assert.equal(replayStatus(epilogue,{}),'ok');
  assert.match(summary(epilogue,0),/PREMIER MATIN/);
  assert.equal(nextStoryChapter({},STORY_MAPS),1);
});

function dom(){
 class Node{
  constructor(tag){this.tagName=tag;this.children=[];this.parentNode=null;this.dataset={};this.attributes={};this.textContent='';this.className='';this.hidden=false;this.disabled=false;this.events=new Map();const cl=new Set();this.classList={toggle:(n,on)=>{if(on)cl.add(n);else cl.delete(n)},add:n=>cl.add(n),remove:n=>cl.delete(n)};}
  setAttribute(k,v){this.attributes[k]=String(v)}
  removeAttribute(k){delete this.attributes[k]}
  toggleAttribute(k,v){if(v)this.setAttribute(k,'');else this.removeAttribute(k);}
  append(...nodes){for(const n of nodes){n.parentNode=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes)}
  after(node){const p=this.parentNode,old=p.children.indexOf(node);if(old>=0)p.children.splice(old,1);p.children.splice(p.children.indexOf(this)+1,0,node);node.parentNode=p}
  addEventListener(k,f){this.events.set(k,f)}
  get previousElementSibling(){const p=this.parentNode;return p?.children[p.children.indexOf(this)-1]||null;}
  querySelector(q){return this.all().find(n=>q.startsWith('.')?n.className.split(' ').includes(q.slice(1)):n.tagName===q)||null}
  all(){return [this,...this.children.flatMap(n=>n.all())]}
 }
 globalThis.document={createElement:n=>new Node(n),createElementNS:(_ns,n)=>new Node(n)};
 globalThis.matchMedia=()=>({matches:true});globalThis.cancelAnimationFrame=()=>{};
 Object.defineProperty(globalThis,'location',{value:{search:''},configurable:true});
 return new Node('section');
}
test('real map renders the new final selection and calls the film callback in both story and replay, never launching a level',()=>{
 const root=dom(),writes=[],storage={getItem:()=>null,setItem:(...args)=>writes.push(args)};
 let played=0,levels=0;
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
 const map=createStoryMap(root,{maps:STORY_MAPS,progress:()=>({}),save:()=>null,onBack(){},onPrequel(){},onEpilogue:()=>played++,onPlay:()=>levels++,storage});
 map.jump(map.cards.length-1,0);
 assert.equal(root.dataset.kind,'epilogue');
 assert.equal(root.querySelector('.sm-title').textContent,'ÉPILOGUE — LE PREMIER MATIN');
 assert.equal(root.querySelector('.sm-play').disabled,false);
 assert.equal(root.querySelector('.sm-play').textContent,'VOIR L’ÉPILOGUE');
 root.querySelector('.sm-play').events.get('click')();
 assert.equal(played,1);
 map.setMode('replay');assert.equal(root.querySelector('.sm-play').disabled,false);map.confirm();
 assert.equal(played,2);assert.equal(levels,0);
 assert.ok(writes.every(([k])=>['pink-wars-story-map-v1','pink-wars-story-mode-v1'].includes(k)), 'no campaign/checkpoint mutations');
});

test('both menu routes open the actual Level 20 film page, and the page instantiates the native controller',()=>{
 const file=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
 for(const n of ['entry.js','planque.js']){
  const code=file(n);assert.match(code,/onEpilogue:openEpilogue/);assert.match(code,/epilogue\.html\?/);
  assert.doesNotMatch(code,/mode:'breach'|mode==='breach'/);
 }
 assert.match(file('entry.js'),/get\('mode'\)==='breach'\?'epilogue'/);
 const html=file('epilogue.html'),script=file('epilogue-film.js');
 assert.match(html,/id="m20-film"/);assert.match(html,/epilogue-film\.js/);
 assert.match(script,/import\('\.\/m20-film-controller\.js\?v=vesper-ordre-dialogue-1'\)/);
 assert.match(script,/createM20Film\(T,/);assert.match(script,/film\.tick\(/);
 assert.match(script,/renderer\.render\(f\.scene,f\.camera\)/);
 assert.match(script,/film\?\.close/);
 assert.doesNotMatch(script,/completeCampaign|completeMission|stageCheckpoint|setItem\(|markDone|prepareZoneStart/);
});
