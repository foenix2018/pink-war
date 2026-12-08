import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {authorizeM03Restart,completeM03Restart,m03RestartIsAuthorized,readM03ReconstructionSave,writeM03ReconstructionSave} from '../dist/m03-reconstruction-save.js';

const file=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const clip=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const seed=stage=>({stage,stageId:stage===3?'kit':'depot',opened:[],done:['alimentation'],reads:['dossier'],said:[]});
function starter(source,hero,saves,reconstruction=true,accept=true){
  const events=[];
  const mission={stage:0,done:[],start(){this.stage=0;events.push('start');},
    loadCheckpoint(save){events.push('load:'+save.stage);if(accept)this.stage=save.stage;return accept;}};
  const context={game:{time:0},subtitles:[],comms:{clear(){}},art:{markDone(){},collapse:{restore(){}}},
    L:{INTERACTIONS:[],START:{id:'start'},STAGES:Array.from({length:10},(_,i)=>({checkpoint:{id:i}}))},
    reconstruction,characterId:hero,mission,lookFrom:cp=>events.push(cp.id),
    readM03ReconstructionSave:id=>readM03ReconstructionSave(id,saves),
    writeM03ReconstructionSave:(id,save)=>writeM03ReconstructionSave(id,save,saves)};
  runInNewContext(clip(source,'function startMission','function clearVisuals'),context);
  return {launch:options=>context.startMission(options),mission,events};
}

test('GHJU et LYLU reprennent automatiquement au rechargement et à chaque nouvel accès',()=>{
  const saves=memory();
  for(const [hero,stage] of [['ghju',3],['lylu',6]])writeM03ReconstructionSave(hero,seed(stage),saves);
  for(const [hero,stage] of [['ghju',3],['lylu',6]]){
    const t=starter(file('niveau3.js'),hero,saves);t.launch();assert.equal(t.mission.stage,stage);
    assert.deepEqual(t.events,['start','load:'+stage,stage]);
    assert.deepEqual(readM03ReconstructionSave(hero,saves),{version:1,...seed(stage)});
    // The automatic WebGL fallback follows the same boot path and must not clear storage.
    t.launch();assert.equal(t.mission.stage,stage);assert.ok(readM03ReconstructionSave(hero,saves));
  }
});
test('recommencer est explicite, isolé au héros et consommé seulement après le premier rendu',()=>{
  const saves=memory(),session=memory();
  for(const [hero,stage] of [['ghju',3],['lylu',6]])writeM03ReconstructionSave(hero,seed(stage),saves);
  const token=authorizeM03Restart('lylu',session);
  assert.ok(m03RestartIsAuthorized('lylu',token,session));
  assert.equal(m03RestartIsAuthorized('ghju',token,session),false);
  assert.equal(completeM03Restart('lylu','1',session,saves),false);
  const t=starter(file('niveau3.js'),'lylu',saves);t.launch({restart:true});assert.equal(t.mission.stage,0);
  assert.equal(readM03ReconstructionSave('lylu',saves).stage,6,'old save preserved while first render is pending');
  assert.equal(completeM03Restart('lylu',token,session,saves),true);
  assert.equal(readM03ReconstructionSave('lylu',saves),null);
  assert.equal(readM03ReconstructionSave('ghju',saves).stage,3);
  assert.equal(m03RestartIsAuthorized('lylu',token,session),false);
  const boot=file('niveau3.js');
  const firstRender=boot.indexOf('if(renderer.renderAsync)await renderer.renderAsync(scene,camera);');
  assert.ok(firstRender>0&&firstRender<boot.indexOf('if(restart)completeM03Restart(characterId,token);'));
});
test('l’ancienne version et une sauvegarde incompatible ne sont pas effacées',()=>{
  const saves=memory();writeM03ReconstructionSave('ghju',seed(3),saves);
  const legacy=starter(file('niveau3.js'),'ghju',saves,false);legacy.launch();
  assert.equal(legacy.mission.stage,0);assert.equal(readM03ReconstructionSave('ghju',saves).stage,3);
  const invalid=starter(file('niveau3.js'),'ghju',saves,true,false);invalid.launch();
  assert.equal(invalid.mission.stage,0);assert.equal(readM03ReconstructionSave('ghju',saves).stage,3);
});
test('le bouton de campagne encode la reprise, jamais pour le chapitre historique',()=>{
  const source=file('entry.js'), saves=memory();
  writeM03ReconstructionSave('ghju',seed(3),saves);
  let launched;
  const context={refresh(){},save(){},document:{querySelectorAll:()=>[]},createMissionLoading:()=>({set(){}}),
    location:{href:'https://example.test/index.html?mode=campaign3',search:'?mode=campaign3',assign:url=>{launched=new URL(url);}},
    GAME_VERSION:'test',character:'ghju',launchParams:new URLSearchParams(),settings:{quality:'auto'},URL,URLSearchParams,
    m03ChapterURL:(_params,variant)=>variant==='legacy'?'./niveau3.html?m03=legacy':'./niveau3-reconstruction.html',
    readM03ReconstructionSave:hero=>readM03ReconstructionSave(hero,saves)};
  runInNewContext(clip(source,'function openMission','restartButton.onclick='),context);
  context.openMission(3);assert.equal(launched.searchParams.get('resume'),'1');
  context.openMission(3,{variant:'legacy'});assert.equal(launched.searchParams.has('resume'),false);
  context.openMission(3,{restart:'proof'});assert.equal(launched.searchParams.get('restart'),'proof');assert.equal(launched.searchParams.has('resume'),false);
});
