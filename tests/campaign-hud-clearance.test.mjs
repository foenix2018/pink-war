import test from 'node:test';
import assert from 'node:assert/strict';
import {mountCampaignHudClearance} from '../dist/campaign-hud-clearance.js';
function fake({van=true}={}){
 const changes=[],classes=new Set(),props=new Map(),events=new Map(),frames=new Map();let id=0,resize,mutation;
 const hud={hidden:false},reading={id:'doc-body',scrollTop:99,focus(){doc.activeElement=this},setAttribute(){}},close={id:'doc-close',focus(){doc.activeElement=this}};
 const archive={hidden:true,contains:e=>e===reading||e===close,setAttribute(){},querySelector:k=>k==='#doc-body'?reading:close};
 const panel=(bottom,hidden=false)=>({parentElement:hud,hidden,bottom,getBoundingClientRect(){return this.hidden?{width:0,height:0,bottom:0}:{width:100,height:20,bottom:this.bottom}}});
 const boss=panel(100),timer=panel(200,true),top=panel(140),notice=panel(150,true);
 const win={ResizeObserver:class{constructor(cb){resize=cb}observe(){}disconnect(){changes.push('resize-off')}},MutationObserver:class{constructor(cb){mutation=cb}observe(){}disconnect(){changes.push('mutation-off')}},requestAnimationFrame(cb){frames.set(++id,cb);return id},cancelAnimationFrame(n){frames.delete(n)},addEventListener(){},removeEventListener(){}};
 const body={classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},style:{setProperty(k,v){props.set(k,v);changes.push(v)},removeProperty:k=>props.delete(k)}};
 const nodes={hud,doc:archive,van:van?boss:null,timer,top,notice};
 const doc={body,defaultView:win,activeElement:body,getElementById:k=>nodes[k],addEventListener:(k,cb)=>events.set(k,cb),removeEventListener:k=>events.delete(k)};
 const flush=()=>{for(const [n,cb] of frames){frames.delete(n);cb();}};
 return {doc,archive,reading,close,hud,boss,timer,top,notice,classes,props,changes,events,flush,resize:()=>resize(),mutation:()=>mutation()};
}
test('legacy dock activates only on the matching page and updates its actual bottom on resize',()=>{
 const f=fake(),ctl=mountCampaignHudClearance(f.doc,null);
 assert(f.classes.has('pw-campaign-dock'));f.flush();assert.equal(f.props.get('--pw-dock-bottom'),'140px');
 f.timer.hidden=false;f.resize();f.resize();f.flush();assert.equal(f.props.get('--pw-dock-bottom'),'200px');
 const n=f.changes.length;f.resize();f.flush();assert.equal(f.changes.length,n);
 f.hud.hidden=true;f.resize();f.flush();assert.equal(f.props.get('--pw-dock-bottom'),'0px');
 ctl.dispose();assert(!f.classes.has('pw-campaign-dock'));assert(!f.props.has('--pw-dock-bottom'));assert(f.changes.includes('resize-off'));
});
test('archive receives focus, traps tab on original controls, and restores prior focus',()=>{
 const f=fake();const btn={isConnected:true,focus(){f.doc.activeElement=this}};f.doc.activeElement=btn;
 mountCampaignHudClearance(f.doc,null);f.archive.hidden=false;f.mutation();
 assert.equal(f.doc.activeElement,f.reading);assert.equal(f.reading.scrollTop,0);
 let stopped=false;f.events.get('keydown')({key:'Tab',shiftKey:true,preventDefault(){stopped=true}});assert(stopped);assert.equal(f.doc.activeElement,f.close);
 f.events.get('keydown')({key:'Tab',shiftKey:false,preventDefault(){}});assert.equal(f.doc.activeElement,f.reading);
 f.archive.hidden=true;f.mutation();assert.equal(f.doc.activeElement,btn);
});
test('separate M05 markup without boss panel is untouched',()=>{
 const f=fake({van:false});mountCampaignHudClearance(f.doc,null).dispose();assert.equal(f.classes.size,0);assert.equal(f.events.size,0);
});
