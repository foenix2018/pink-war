import test from 'node:test';
import assert from 'node:assert/strict';
import {loadSectorModels} from '../dist/m03-reconstruction-sector.js';

const names=['avenue','annexe','ambulance','atelier','depot','cour','relais','poste','usine','echangeur','gare','perimetre'];
const mock=(failure=null,brokenDecode=null)=>{
  const trace=[],warnings=[];
  let inflight=0,parsing=0,aborted=false;
  async function fetchFile(url,{signal}){
    signal.addEventListener('abort',()=>{aborted=true;},{once:true});
    const name=url.pathname.split('/').at(-1).replace('.glb','');
    assert.ok(++inflight<=2);
    trace.push('start:'+name);
    await new Promise(resolve=>setImmediate(resolve));
    if(name===failure){inflight--;return {ok:false,status:404};}
    return {ok:true,arrayBuffer:async()=>{inflight--;return name;}};
  }
  async function parseAsync(name,path){
    assert.ok(path.endsWith('/assets/m03-reconstruction/'));
    assert.equal(++parsing,1);
    trace.push('decode:'+name);
    await new Promise(resolve=>setImmediate(resolve));
    parsing--;
    if(name===brokenDecode)throw Error('invalid GLB');
    return {scene:{name}};
  }
  return {run:()=>loadSectorModels({parseAsync},fetchFile,{warn:(...x)=>warnings.push(x)}),
    trace,warnings,aborted:()=>aborted};
};
test('two overlapping downloads, serialized decode, including the wall before ready',async()=>{
  const io=mock(),roots=await io.run();
  assert.deepEqual(io.trace.slice(0,2),['start:avenue','start:annexe']);
  assert.ok(io.trace.indexOf('start:ambulance')<io.trace.indexOf('decode:annexe'));
  assert.deepEqual(io.trace.filter(e=>e.startsWith('decode:')).map(e=>e.slice(7)),names);
  assert.deepEqual(Object.keys(roots),names);
  assert.equal(roots.perimetre.name,'perimetre');
});
test('a failed optional wall does not prevent chapter startup',async()=>{
  for(const [http,parse] of [['perimetre',null],[null,'perimetre']]){
    const io=mock(http,parse),roots=await io.run();
    assert.deepEqual(Object.keys(roots),names.slice(0,-1));
    assert.equal(io.warnings.length,1);
  }
});
test('a failed core asset still aborts startup and the remaining requests',async()=>{
  const io=mock('annexe');
  await assert.rejects(io.run(),/annexe.glb introuvable/);
  assert.ok(io.aborted());
  assert.equal(io.trace.includes('start:depot'),false);
});
