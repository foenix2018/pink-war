import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {SCENARIO_LOADING_ART,syncLoadingPortrait,beginScenarioLoading} from '../dist/scenario-loading.js';
const dist=path=>new URL('../dist/'+path.split('?')[0],import.meta.url);
function fixture(){
 const map=new Map([['srcset','art/chapters/chapter-01-portrait.webp']]);
 const portrait={getAttribute:k=>map.get(k)??null,setAttribute:(k,v)=>map.set(k,v),removeAttribute:k=>map.delete(k)};
 const img={src:'',closest:()=>({querySelector:()=>portrait}),getAttribute:k=>k==='src'?img.src:null,dataset:{ghjuSrc:'campaign.webp'}};
 const root={dataset:{},hidden:true,querySelector:()=>img,classList:{toggle(){}}};
 return {portrait,img,nodes:{'loading-screen':root,'loading-title':{},'loading-description':{},'loading-status':{}}};
}
test('stand de tir et arène ont un vrai portrait, WebP 9:16 léger',()=>{
 for(const mode of ['training','arena']){
  const file=SCENARIO_LOADING_ART[mode].portrait; assert.ok(file,mode);
  const d=readFileSync(dist(file));
  assert.equal(d.toString('ascii',8,12),'WEBP');
  assert.ok(statSync(dist(file)).size<260_000);
  // VP8 : largeur et hauteur 14 bits aux octets 26-29
  const w=d.readUInt16LE(26)&0x3fff,h=d.readUInt16LE(28)&0x3fff;
  assert.ok(h>w*1.7,mode+' '+w+'x'+h);
 }
});
test('iPhone portrait : le stand n\'affiche plus l\'affiche du chapitre 1',()=>{
 const old=globalThis.document,f=fixture();
 globalThis.document={getElementById:id=>f.nodes[id]};
 try{
  beginScenarioLoading('training','ghju');
  assert.equal(f.portrait.getAttribute('srcset'),SCENARIO_LOADING_ART.training.portrait);
  assert.match(f.portrait.getAttribute('srcset'),/stand-de-tir/);
  beginScenarioLoading('arena','lylu');
  assert.match(f.portrait.getAttribute('srcset'),/arene/);
  syncLoadingPortrait(f.img,'campaign');
  assert.equal(f.portrait.getAttribute('srcset'),'art/chapters/chapter-01-portrait.webp');
 }finally{globalThis.document=old;}
});
