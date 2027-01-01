import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('Shaheen et T-01 : cartes des sphères totalement retirées du HUD, sans retirer les sphères du jeu',()=>{
 for(const n of ['t01-hud.js','shaheen-essai-hud.js']){
  const s=src(n);assert.doesNotMatch(s,/class="t01-spheres"|data-a="(?:gaby|cara)"|data-h="(?:gaby|cara)"/);
  assert.doesNotMatch(s,/h\.(?:gaby|cara)|querySelector\('\[data-a=\+?['"]\+k/);
  assert.match(s,/data-a="vue"/);assert.match(s,/data-a="pause"/);
 }
 assert.match(src('shaheen-essai-play.js'),/controller\.sph\(k\)/);
 assert.match(src('t01-essai-play.js'),/implanter\(k\)/);
});
test('Vue et antipatinage sont uniquement des pictogrammes accessibles et gardent leurs actions',()=>{
 const t=src('t01-hud.js'),s=src('shaheen-essai-hud.js'),css=src('t01-essai.css');
 for(const [text,keys] of [[t,['vue','esp']],[s,['vue']]])for(const key of keys){
  const button=text.match(new RegExp('<button[^>]*data-a="'+key+'"[^>]*>(.*?)</button>'))?.[0];assert.ok(button);
  assert.match(button,/t01-icone/);assert.match(button,/aria-label=/);assert.match(button,/aria-pressed=/);assert.doesNotMatch(button,/<em|<small|ANTIPATINAGE|VUE 3P/);
  assert.match(text,new RegExp("querySelector\\('\\[data-a="+key+"\\]'\\)"));
 }
 assert.match(css,/\.t01-icone\{width:48px;height:48px;min-width:44px;min-height:44px/);assert.match(css,/\.t01-icone\[aria-pressed=true\]/);
 assert.match(t,/activate:\(\)=>action\(b\.dataset\.a\)/);assert.match(s,/activate:\(\)=>action\(b\.dataset\.a\)/);
});
test('les versions de ressources sont renouvelées dans les deux points d’entrée et la planque',()=>{
 for(const n of ['t01-essai.html','shaheen-essai.html'])assert.match(src(n),/t01-essai\.css\?v=6-hud-compact/);
 for(const n of ['t01-essai.html','shaheen-essai.html'])assert.match(src(n),/essai-play\.js\?v=[\w.-]+/);
 for(const n of ['sortie-monde.js','planque.js','planque.html','shaheen-essai-play.js','t01-essai-play.js'])assert.match(src(n),/hud-compact-1/);
});

// Exercise the real HUD factories and dynamic updates on a minimal DOM event
// fixture, independent of GPU/browser availability. It does not claim Safari rendering.
import {monterHudT01} from '../dist/t01-hud.js';
import {monterHudShaheen} from '../dist/shaheen-essai-hud.js';
class Element{
 constructor(){this.listeners={};this.dataset={};this.style={};this.attrs={};this.nodes={};this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){for(const m of v.matchAll(/data-(h|a|t|hold|door|c)="([^"]+)"/g)){const e=new Element();e.dataset[m[1]]=m[2];this.nodes[`[data-${m[1]}=${m[2]}]`]=e;}const s=new Element(),a=new Element(),b=new Element();s.firstElementChild=a;a.firstElementChild=b;this.nodes['.t01-stick']=s;this.nodes['.shaheen-drawer']=new Element();}
 querySelectorAll(q){return Object.entries(this.nodes).filter(([k])=>k.startsWith(q.slice(0,-1)+'=')).map(([,v])=>v);}
 querySelector(q){return this.nodes[q.replace(/"/g,'')];}
 append(){} contains(v){return v===this;} addEventListener(n,f){(this.listeners[n]??=[]).push(f);}
 emit(n,args={}){for(const f of this.listeners[n]??[])f({pointerType:'mouse',detail:0,button:0,preventDefault(){},stopPropagation(){},...args});}
 getBoundingClientRect(){return{left:0,top:0,right:100,bottom:100,width:100,height:100};}
 setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return this.attrs[k];}blur(){}
}
test('les icônes réelles changent d’état et déclenchent toujours les commandes',()=>{
 const win=new Element(),doc=new Element();doc.body=new Element();doc.createElement=()=>new Element();
 globalThis.document=doc;globalThis.matchMedia=()=>({matches:true});globalThis.addEventListener=win.addEventListener.bind(win);
 const events=[],t=monterHudT01({hero:'ghju',action:k=>events.push(k)}),v=t.racine.querySelector('[data-a=vue]'),esp=t.racine.querySelector('[data-a=esp]');
 const state={kmh:45,rapport:'D',kw:20,charge:.85,caisse:1,bouclier:1,gaby:true,cara:true,poste:'pilote',vue:'third',esp:true,but:'Exploration libre'};
 t.maj(state);assert.match(v.getAttribute('aria-label'),/Vue 3P/);assert.equal(esp.getAttribute('aria-pressed'),'true');
 v.emit('click');esp.emit('click');assert.deepEqual(events,['vue','esp']);t.maj({...state,vue:'fps',esp:false});assert.equal(v.getAttribute('aria-pressed'),'true');assert.equal(esp.getAttribute('aria-pressed'),'false');assert.match(esp.getAttribute('aria-label'),/désactivé/);
 const s=monterHudShaheen({hero:'lylu',action:k=>events.push(k)}),sv=s.racine.querySelector('[data-a=vue]'),e={phase:'vol',mode:'pilote',pied:{},spheres:{gaby:1,cara:1},y:8,sol:0,vx:0,vz:0,ouvrants:{rampe:0,cabine:0,latG:0,latD:0,trappeG:0,trappeD:0}};
 s.maj(e,'third');assert.match(sv.getAttribute('aria-label'),/extérieure/);sv.emit('click');assert.deepEqual(events,['vue','esp','vue']);s.maj(e,'fps');assert.equal(sv.getAttribute('aria-pressed'),'true');assert.match(sv.getAttribute('aria-label'),/Cockpit/);assert.equal(s.racine.querySelector('[data-a=gaby]'),undefined);
});
