import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import test from 'node:test';
import assert from 'node:assert/strict';
import {helmetButtonPlacement,createHelmetVisor} from '../dist/helmet-visor.js';
import {helmetHudPresentation,mountHudHelmet,calmMoment} from '../dist/helmet-hud.js';
import {helmetRemoved} from '../dist/helmet-state.js';
const rect=(left,top,width,height)=>({left,right:left+width,top,bottom:top+height,width,height});
class Element{
 constructor(doc,r=rect(0,0,0,0)){this.ownerDocument=doc;this.rect=r;this.dataset={};this.hidden=false;this.isConnected=true;this.attrs=new Map();this.children=new Map();this.events=new Map();this.props=new Map();this.style={setProperty:(k,v)=>this.props.set(k,v),getPropertyValue:k=>this.props.get(k)||'',removeProperty:k=>this.props.delete(k)};this.classList={toggle(){},add(){},remove(){}};}
 getBoundingClientRect(){return this.hidden?rect(0,0,0,0):this.rect;}
 addEventListener(n,fn){this.events.set(n,fn);}removeEventListener(n){this.events.delete(n);}setAttribute(k,v){this.attrs.set(k,v);}getAttribute(k){return this.attrs.get(k)??null;}hasAttribute(k){return k==='data-pw-helmet-stack'?'pwHelmetStack' in this.dataset:this.attrs.has(k);}
 querySelector(s){return this.children.get(s)||null;}querySelectorAll(s){return s==='.pw-visor-impact i'?[new Element(this.ownerDocument),new Element(this.ownerDocument),new Element(this.ownerDocument),new Element(this.ownerDocument)]:[];}
 append(){}closest(){return null;}remove(){this.isConnected=false;}blur(){}
}
function fixture(w,h,{health=rect(13,40,57,57),ammo=rect(w-69,40,57,57),pause=rect(w-56,111,44,44)}={}){
 let now=0,id=0,frames=new Map(),resizes=new Set(),doc;
 const win={innerWidth:w,innerHeight:h,requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:i=>frames.delete(i),addEventListener:(n,fn)=>{if(n==='resize')resizes.add(fn);},removeEventListener:(n,fn)=>resizes.delete(fn),matchMedia:()=>({matches:true}),setTimeout:()=>++id,clearTimeout:()=>{},visualViewport:{addEventListener(){},removeEventListener(){}}};
 doc={defaultView:win,hidden:false,dialogOpen:false,created:[],addEventListener(){},removeEventListener(){},querySelector(s){return s==='dialog[open]'&&this.dialogOpen?{}:null;},querySelectorAll(s){return s.includes('data-session')?[q]:[];},createElement(tag){const e=new Element(doc);if(tag==='div'){e.children.set('.pw-visor-sheen',new Element(doc));e.children.set('.pw-visor-shell',new Element(doc));}this.created.push(e);return e;}};
 doc.body=new Element(doc);doc.head=new Element(doc);
 const root=new Element(doc),v=new Element(doc,health),a=new Element(doc,ammo),q=new Element(doc,pause);
 root.children.set('.pw-hud-vitals',v);root.children.set('.pw-hud-vitals,#vitals',v);root.children.set('.pw-hud-arms',a);
 const pump=(seconds=.016)=>{now+=seconds*1000;const due=[...frames];frames.clear();for(const [,fn]of due)fn(now);};
 const resize=()=>{for(const f of resizes)f();pump();};
 return {win,doc,root,v,a,q,pump,resize};
}
const game=(level=6)=>({state:'playing',mode:'campaign',time:100,suitStats:{level},player:{hp:64,x:0,z:0},enemies:[],toSpawn:0});
for(const [w,h] of [[390,844],[393,852],[430,932],[844,390],[667,375],[1440,900]]){
 test('position exacte sous santé / pause '+w+'×'+h,()=>{
  const f=fixture(w,h),p=helmetButtonPlacement(f.v.rect,f.a.rect,f.q.rect);
  assert.equal(p.width,f.q.rect.width);assert.equal(p.height,f.q.rect.height);
  assert.equal(p.left+p.width/2,f.v.rect.left+f.v.rect.width/2);
  assert.equal(p.top-f.v.rect.bottom,f.q.rect.top-f.a.rect.bottom);
  const visor=createHelmetVisor({doc:f.doc,dockRoot:f.root});
  visor.setAvailable(false,{visible:true,reason:'Attends un moment calme'});f.pump();
  assert.equal(visor.button.hidden,false);assert.equal(visor.button.getAttribute('aria-disabled'),'true');
  assert.equal(visor.button.props.get('--pw-helmet-top'),p.top+'px');
  assert.equal(visor.button.props.get('--pw-helmet-width'),p.width+'px');
  f.q.rect=rect(w-60,120,48,48);f.resize();assert.equal(visor.button.props.get('--pw-helmet-width'),'48px');
  assert.equal(visor.button.props.get('--pw-helmet-top'),'120px');visor.dispose();
 });
}
for(const hero of ['ghju','lylu']){
 test(hero+' : visible au combat avec six armures, retrait en sécurité et remise immédiate',()=>{
  const f=fixture(390,844);let g=game(),v={view:'third',active:true},overlay=false;
  g.enemies=[{x:3,z:0,hp:100,awareness:'engaged'}];
  const h=mountHudHelmet({root:f.root,hero,getGame:()=>g,getView:()=>v,overlayOpen:()=>overlay});
  for(let n=1;n<=6;n++){g.suitStats.level=n;f.pump(.25);assert.equal(h.visor.button.hidden,false);assert.equal(h.visor.available,false);}
  assert.equal(h.visor.toggle(),false);assert.equal(h.visor.worn,true);
  g.enemies=[];for(let i=0;i<15;i++)f.pump(.2);
  assert.equal(h.visor.available,true);assert.equal(h.visor.toggle(),true);assert.equal(helmetRemoved(),true);
  g.enemies=[{x:1,z:0,hp:100,awareness:'engaged'}];f.pump(.25);assert.equal(h.visor.available,true);assert.equal(h.visor.toggle(),true);assert.equal(helmetRemoved(),false);
  f.pump(.25);assert.equal(h.visor.button.hidden,false);assert.equal(h.visor.available,false);
  // New stage checkpoint, inventory, dialog, and armor-free state.
  g=game(2);f.pump(.25);assert.equal(h.visor.button.hidden,false);
  overlay=true;f.pump(.25);assert.equal(h.visor.button.hidden,true);
  overlay=false;f.doc.dialogOpen=true;f.pump(.25);assert.equal(h.visor.button.hidden,true);
  f.doc.dialogOpen=false;f.pump(.25);assert.equal(h.visor.button.hidden,false);
  g.suitStats.level=0;f.pump(.25);assert.equal(h.visor.button.hidden,true);
  g.suitStats.level=1;v={view:'fps',active:true};f.pump(.25);assert.equal(h.visor.shown,true);
  // no helmet UI in unrelated modes, VR or paused page.
  v={view:'xr',active:true};f.pump(.25);assert.equal(h.visor.button.hidden,true);
  h.dispose();assert.equal(helmetRemoved(),false);
 });
}
test('interlude calme/infiltration, état de jeu, absence de casque pour NOX',()=>{
 const g=game(1);const v={view:'third',active:false,live:true};assert.deepEqual(helmetHudPresentation(g,v),{present:true,inside:false,live:true});
 v.live=false;assert.equal(helmetHudPresentation(g,v).present,true);assert.equal(helmetHudPresentation(g,v).live,false);
 assert.equal(helmetHudPresentation(g,v,{rootHidden:true}).present,false);
 g.civilMode=true;assert.equal(helmetHudPresentation(g,v).present,false);
 const f=fixture(390,844);assert.equal(mountHudHelmet({root:f.root,hero:'nox',getGame:()=>g,getView:()=>v}),null);
});

test('route officielle : vingt chapitres, Creuset, interludes, stand/arène et planque',()=>{
 const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
 for(let n=1;n<20;n++){
  const name={1:'m01bis-play',2:'m02bis-play',5:'ligne9'}[n]||'niveau'+n;
  const js=read(name+'.js');assert.match(js,/mountCombatHud\(/,name);assert.match(js,/aimView:\(\)=>\(\{camera/,name);
 }
 for(const name of ['niveau21','m01-creuset-play','i2-play','i3-play','game'])assert.match(read(name+'.js'),/mountCombatHud\(/,name);
 assert.match(read('planque.js'),/dockRoot:\$\('refuge-hud'\)/);
 const html=read('niveau20.html'),j=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">(.*?)<\/script>/s)[1]),modules=JSON.parse(gunzipSync(Buffer.from(j.__gzip__,'base64')));
 assert.match(modules['v32-campaign-entry.mjs'],/mountHudHelmet\(\{root:hud.root/);
 assert.match(modules['v32-campaign-entry.mjs'],/playerControl\?\.view/);
 assert.match(modules['v32-campaign-entry.mjs'],/loadCombatSamples/);
 assert.ok(modules['combat-hud.js']);
});
