import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {configureNanoForge,readNanoProfile} from '../dist/nano-forge.js';
import {mountWorkshopEclipse,workshopEclipseOffer} from '../dist/workshop-eclipse.js';
function setup(balance,fail=false){
 let raw=JSON.stringify({version:1,balance,eclipseCore:false}),writes=0;
 const storage={getItem(){return raw;},setItem(k,v){if(fail)throw Error('offline');raw=v;writes++;}};
 const game=new ArenaGame([],()=>.4);
 game.mode='campaign';game.missionLevel=6;game.inHideout=true;configureNanoForge(game,{storage,allowCreator:false});
 const doc={createElement(tag){return {tag,ownerDocument:doc,dataset:{},children:[],setAttribute(){},append(...nodes){this.children.push(...nodes);},remove(){}};}};
 const ui=doc.createElement('div'),action={count:0};
 const view=mountWorkshopEclipse(ui,()=>game,()=>action.count++),button=view.root.children.find(n=>n.tag==='button');
 return {view,button,game,action,saved:()=>readNanoProfile('ghju',storage),writes:()=>writes};
}
test('computer click spends exactly 100 nanos, saves the new phase core and cannot double-debit',()=>{
 const t=setup(126);
 assert.match(t.button.textContent,/100 nanos/);assert.equal(t.button.disabled,false);
 assert.equal(t.writes(),0);
 t.button.onclick();t.button.onclick();
 assert.equal(t.game.hasEclipseCore(),true);assert.equal(t.saved().balance,26);
 assert.equal(t.button.disabled,true);assert.equal(t.writes(),1);assert.equal(t.action.count,1);
});
test('computer handle guards an insufficient budget, failed save and remote use',()=>{
 const poor=setup(99);assert.equal(poor.button.disabled,true);poor.button.onclick();assert.equal(poor.saved().balance,99);
 const failed=setup(110,true);failed.button.onclick();assert.equal(failed.game.nano.profile.balance,110);assert.equal(failed.game.hasEclipseCore(),false);
 const remote=setup(116);remote.game.inHideout=false;remote.button.onclick();assert.equal(remote.game.nano.profile.balance,116);
 assert.equal(workshopEclipseOffer(remote.game).enabled,false);
});
test('Forge tab mounts the new control; NOX bench no longer duplicates it',()=>{
 const text=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 const start=text.indexOf("extraFamilies:[{id:'forge'");const end=text.indexOf('view:{show:',start);
 assert.ok(start>=0&&end>start);assert.match(text.slice(start,end),/mountWorkshopEclipse\(parent/);
 assert.doesNotMatch(text,/nox-eclipse/);
});
