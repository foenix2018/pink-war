import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {showMissionFailure} from '../dist/mission-failure.js';

function documentFixture(){
 const make=tag=>({
  tag,id:'',children:[],textContent:'',open:false,events:{},attributes:{},
  setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,v){this.events[k]=v;},
  append(...children){for(const c of children){this.children.push(c);c.parent=this;}},
  showModal(){this.open=true;},close(){this.open=false;},
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);},
 });
 const head=make('head'),body=make('body');
 const find=(nodes,id)=>{for(const n of nodes){if(n.id===id)return n;const child=find(n.children,id);if(child)return child;}return null;};
 return {head,body,createElement:make,getElementById:id=>find([head,body],id)};
}

test('defeat exposes only the requested title and actions, no replays or overlapping dialogs',()=>{
 const doc=documentFixture();let resumed=0,home=0;
 const options={doc,onResume:()=>resumed++,onHome:()=>home++};
 const dialog=showMissionFailure(options);
 assert.deepEqual(dialog.children.map(e=>[e.tag,e.textContent]),[
  ['h2','Hors de combat'],['button','Reprendre au checkpoint'],['button','Retour à l’accueil']
 ]);
 assert.equal(dialog.attributes['aria-labelledby'],dialog.children[0].id);
 assert.equal(showMissionFailure(options),dialog);
 assert.equal(doc.body.children.length,1);
 let intercepted=false;dialog.events.cancel({preventDefault:()=>intercepted=true});
 assert.ok(intercepted);assert.equal(dialog.open,true);
 dialog.children[1].events.click();dialog.children[1].events.click();
 assert.deepEqual([resumed,home,dialog.open,doc.body.children.length],[1,0,false,0]);
 showMissionFailure(options).children[2].events.click();
 assert.deepEqual([resumed,home,doc.body.children.length,doc.head.children.length],[1,1,0,1]);
});

test('each of the 20 live chapters uses the common screen with its own checkpoint handler',()=>{
 const files=['vesper-combat','level2-test','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6))];
 assert.equal(files.length,20);
 for(const name of files){
  const src=readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8');
  assert.match(src,/import \{showMissionFailure\} from '\.\/mission-failure\.js'/,name);
  assert.match(src,/showMissionFailure\(\{onResume:/,name);
 }
});
