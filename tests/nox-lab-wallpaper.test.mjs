import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {SCENARIO_LOADING_ART,syncNoxLabPortrait,beginScenarioLoading} from '../dist/scenario-loading.js';
const dist=path=>new URL('../dist/'+path,import.meta.url);
function fixture(){
 const map=new Map([['srcset','art/chapters/chapter-01-portrait.webp']]);
 const portrait={getAttribute:k=>map.get(k)??null,setAttribute:(k,v)=>map.set(k,v),removeAttribute:k=>map.delete(k)};
 const img={src:'',closest:()=>({querySelector:()=>portrait}),getAttribute:k=>k==='src'?img.src:null,dataset:{ghjuSrc:'campaign.webp'}};
 const attrs={},root={dataset:{},hidden:true,querySelector:sel=>sel.startsWith('img')?img:attrs, classList:{toggle(){}}};
 const nodes={'loading-screen':root,'loading-title':{},'loading-description':{},'loading-status':{}};
 return {portrait,img,root,attrs,nodes};
}
test('NOX desktop & portrait assets are compact valid WebP files',()=>{
 const nox=SCENARIO_LOADING_ART.noxlab;
 for(const file of [nox.src,nox.portrait]){
  const data=readFileSync(dist(file));
  assert.equal(data.toString('ascii',8,12),'WEBP');assert.ok(statSync(dist(file)).size<180_000);
 }
});
test('NOX artwork covers the first frame, restores the old source and does not alter the story',()=>{
 const old=globalThis.document,f=fixture();
 globalThis.document={getElementById:id=>f.nodes[id]};
 try{
  syncNoxLabPortrait(f.img,true);
  syncNoxLabPortrait(f.img,true);
  beginScenarioLoading('noxlab','nox','Ouverture');
  assert.equal(f.root.hidden,false);
  assert.equal(f.nodes['loading-title'].textContent,'Laboratoire NOX-1');
  assert.equal(f.img.src,SCENARIO_LOADING_ART.noxlab.src);
  assert.equal(f.portrait.getAttribute('srcset'),SCENARIO_LOADING_ART.noxlab.portrait);
  assert.equal(f.nodes['loading-status'].textContent,'Ouverture');
  beginScenarioLoading('arena','ghju');
  assert.equal(f.img.src,SCENARIO_LOADING_ART.arena.src);
  assert.equal(f.portrait.getAttribute('srcset'),SCENARIO_LOADING_ART.arena.portrait);
  beginScenarioLoading('campaign','ghju');
  assert.equal(f.portrait.getAttribute('srcset'),'art/chapters/chapter-01-portrait.webp');
  assert.notEqual(SCENARIO_LOADING_ART.training.src,SCENARIO_LOADING_ART.noxlab.src);
 }finally{globalThis.document=old;}
});
