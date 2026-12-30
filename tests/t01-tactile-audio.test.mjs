import test from 'node:test';
import assert from 'node:assert/strict';
import {monterHudT01} from '../dist/t01-hud.js';
import {creerTourelle} from '../dist/t01-tourelle.js';
import {creerSonsT01} from '../dist/t01-sons.js';

// DOM de test volontairement minimal : événements, identités, captures et hiérarchie. Pas un test de Safari.
class Element{
 constructor(){this.listeners={};this.dataset={};this.style={};this.captures=new Set();this.classes=new Set();this.classList={add:(...a)=>a.forEach(k=>this.classes.add(k)),remove:k=>this.classes.delete(k),toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k)};this.nodes={};}
 set innerHTML(v){for(const m of v.matchAll(/data-([hat])="([^"]+)"/g)){const e=new Element();e.dataset[m[1]]=m[2];this.nodes[`[data-${m[1]}=${m[2]}]`]=e;}const s=new Element(),a=new Element(),b=new Element();s.firstElementChild=a;a.firstElementChild=b;this.nodes['.t01-stick']=s;}
 querySelectorAll(q){return Object.entries(this.nodes).filter(([k])=>k.startsWith(q.slice(0,-1)+'=')).map(([,v])=>v);}
 querySelector(q){return this.nodes[q.replace(/"/g,'')];}
 append(e){this.child=e;}
 contains(v){return v===this;}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f);}
 emit(n,args={}){for(const f of this.listeners[n]??[])f({pointerType:'touch',pointerId:1,button:0,clientX:50,clientY:50,preventDefault(){},stopPropagation(){},...args});}
 getBoundingClientRect(){return {left:0,top:0,right:100,bottom:100,width:100,height:100};}
 setPointerCapture(id){this.captures.add(id);}
 hasPointerCapture(id){return this.captures.has(id);}
 releasePointerCapture(id){this.captures.delete(id);this.emit('lostpointercapture',{pointerId:id});}
 blur(){}
 setAttribute(k,v){(this.attrs??={})[k]=v;}
 getAttribute(k){return this.attrs?.[k];}
}
test('T01 : doigt TIR capturé, mouvement hors du cercle, deuxième doigt et sécurité iOS',()=>{
 const win=new Element(),doc=new Element();doc.body=new Element();doc.createElement=()=>new Element();
 globalThis.document=doc;globalThis.matchMedia=()=>({matches:true});globalThis.addEventListener=win.addEventListener.bind(win);
 const actions=[],hud=monterHudT01({hero:'ghju',action:k=>actions.push(k)}),root=hud.racine;
 const f=root.querySelector('[data-t=feu]'),s=root.querySelector('.t01-stick'),z=root.querySelector('[data-a=zoom]');
 const t=creerTourelle();
 f.emit('pointerdown');doc.emit('touchstart',{changedTouches:[{identifier:17,target:f}],touches:[1]});
 assert.ok(hud.commandes.feu&&f.hasPointerCapture(1));assert.equal(t.avancer(1/60,hud.commandes.feu),1);
 f.emit('pointermove',{clientX:-50,clientY:-20});assert.deepEqual(hud.consommerRegardTir(),{dx:-135,dy:-105});
 f.emit('pointerdown',{pointerId:2});f.emit('pointermove',{pointerId:2,clientX:200});f.emit('pointerup',{pointerId:2});assert.ok(hud.commandes.feu);assert.deepEqual(hud.consommerRegardTir(),{dx:0,dy:0});
 z.emit('pointerdown',{pointerId:3});doc.emit('pointerup',{pointerId:3,target:z});z.emit('click',{pointerType:'touch',pointerId:3,detail:1});assert.deepEqual(actions,['zoom']);assert.ok(hud.commandes.feu);
 s.emit('pointerdown',{pointerId:4,clientY:10});assert.ok(hud.commandes.avance>.2);
 // Le touchend de TIR doit suffire, même sans pointerup (volant encore tenu).
 doc.emit('touchend',{changedTouches:[{identifier:17,target:f}],touches:[4]});assert.equal(hud.commandes.feu,false);assert.ok(hud.commandes.avance>.2);
 const n=t.tires;for(let i=0;i<60;i++)t.avancer(1/60,hud.commandes.feu);assert.equal(t.tires,n);
 doc.emit('pointerup',{pointerId:4,target:s});assert.equal(hud.commandes.avance,0);
 f.emit('pointerdown',{pointerId:5});f.emit('lostpointercapture',{pointerId:1});assert.ok(hud.commandes.feu,'ancienne capture ne coupe pas nouveau doigt');
 f.emit('pointercancel',{pointerId:5});assert.equal(hud.commandes.feu,false);
 f.emit('pointerdown',{pointerId:6});win.emit('blur');assert.equal(hud.commandes.feu,false);
 f.emit('pointerdown',{pointerId:7});hud.visible(false);assert.equal(hud.commandes.feu,false);
 f.emit('pointerdown',{pointerType:'mouse',button:2,pointerId:8});assert.equal(hud.commandes.feu,false);
 z.emit('click',{pointerType:'mouse',detail:0});assert.deepEqual(actions,['zoom','zoom']);
});

test('Safari : touchend avant pointerup valide une fois, touchcancel ne déclenche pas la sortie',()=>{
 const win=new Element(),doc=new Element();doc.body=new Element();doc.createElement=()=>new Element();
 globalThis.document=doc;globalThis.matchMedia=()=>({matches:true});globalThis.addEventListener=win.addEventListener.bind(win);
 const actions=[],hud=monterHudT01({hero:'ghju',action:k=>actions.push(k)}),b=hud.racine.querySelector('[data-a=poste]');
 const t={identifier:8,target:b,clientX:50,clientY:50};
 b.emit('pointerdown');b.emit('touchstart',{changedTouches:[t],touches:[t]});doc.emit('touchend',{changedTouches:[t],touches:[]});doc.emit('pointerup',{target:b});b.emit('click',{pointerType:'touch',detail:1});assert.deepEqual(actions,['poste']);
 b.emit('pointerdown',{pointerId:2});b.emit('touchstart',{changedTouches:[t],touches:[t]});doc.emit('touchcancel',{changedTouches:[t],touches:[]});doc.emit('pointerup',{pointerId:2,target:b});assert.deepEqual(actions,['poste']);
 const t2={identifier:9,target:b,clientX:50,clientY:50};b.emit('touchstart',{changedTouches:[t2],touches:[t2]});doc.emit('touchend',{changedTouches:[t2],touches:[]});assert.deepEqual(actions,['poste','poste']);
});

function audioContext(){
 const c={state:'running',currentTime:0,sampleRate:32000,destination:{},sources:[],panners:[],gains:[],decodeAudioData:async b=>({duration:b.byteLength/64000,length:b.byteLength/2})};
 const param=()=>({value:0,setValueAtTime(v,t){this.value=v;},linearRampToValueAtTime(){},setTargetAtTime(){}});
 const node=props=>({connect(o){this.out=o;return o;},start(){},stop(){},...props});
 c.createGain=()=>{let n=node({gain:param()});c.gains.push(n);return n;};
 c.createBiquadFilter=()=>node({frequency:param(),Q:param()});
 c.createDynamicsCompressor=()=>node({threshold:param(),ratio:param()});
 c.createOscillator=()=>node({frequency:param()});
 c.createBuffer=(channels,length)=>({duration:length/c.sampleRate,getChannelData:()=>new Float32Array(length)});
 c.createBufferSource=()=>{let n=node({playbackRate:param(),start(t){this.startAt=t;},stop(t){this.stopAt=t;}});c.sources.push(n);return n;};
 c.createStereoPanner=()=>{let n=node({pan:param()});c.panners.push(n);return n;};return c;
}
test('T01 : mix à partir des pistes existantes, trois couches bornées + spatialisation + mute',async()=>{
 const c=audioContext(),urls=[],original=globalThis.fetch;
 globalThis.fetch=async url=>{urls.push(url.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(url.pathname.endsWith('nova.wav')?65662:url.pathname.endsWith('shotgun-body.wav')?67244:4700)};};
 try{
  let enable=true;const s=creerSonsT01(()=>enable?c:null);await s.preparer();assert.ok(urls.some(x=>x.endsWith('/audio/combat/shotgun-body.wav')));
  s.canon({x:1,y:0,z:-2},{x:0,y:0,z:0},{x:0,y:0,z:0,w:1},1);
  let layers=c.sources.filter(x=>!x.loop);assert.equal(layers.length,3);assert.ok(layers.every(n=>n.stopAt<=.26&&n.stopAt>=n.startAt));assert.ok(c.panners[0].pan.value>0);
  c.currentTime=.1;for(let i=0;i<5;i++)s.canon({x:1,y:0,z:-2},{x:0,y:0,z:0},{x:0,y:0,z:0,w:1},1);
  layers=c.sources.filter(x=>!x.loop);assert.ok(layers.filter(x=>x.stopAt>c.currentTime).length<=9);
  const n=c.sources.length;enable=false;s.canon({x:1,y:0,z:-2},{x:0,y:0,z:0},{x:0,y:0,z:0,w:1},1);assert.equal(c.sources.length,n);
  s.taire();assert.ok(layers.every(x=>x.stopAt<=.1));
 }finally{globalThis.fetch=original;}
});
