import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {createM01Defenses} from '../dist/m01-defenses.js';
import {M01_DEFENSES} from '../dist/m01-defense-layout.js';
const tourelle=M01_DEFENSES.find(n=>n.id==='viaduc').units.find(u=>u.id==='turret');
// Le composeur des gardes est repris tel quel du fichier livré, avec une couche de personnages factice (les corps se chargent par le réseau).
for(const fichier of ['campaign-human-guards-nano.js','campaign-human-guards.js']){
 const source=readFileSync(new URL('../dist/'+fichier,import.meta.url),'utf8');
 const composeur=()=>{const debut=source.indexOf(' // Un autre module (caméras, tourelles)'),fin=source.indexOf('  const player=game.player,beat=stage(),t=game.time;');assert.ok(debut>0&&fin>debut,'composeur introuvable');
  return new Function('game','layer','posts','canAct','stage','eligible','guardPlacementOpen','notice',source.slice(debut,fin)+'}\nreturn {beforeStep};');};
 test(fichier+' : gardes et défenses branchés l’un sur l’autre ne s’appellent pas sans fin',()=>{
  const game={time:0,player:{x:62,z:-86,elevation:0},event(){},random:()=>.5},touches=[];
  let corps=null;const layer={hitbox:()=>corps,impact:t=>{touches.push(t.guardId);return {};}};
  const {beforeStep}=composeur()(game,layer,[{id:'g1'}],()=>true,()=>15,()=>true,()=>true,()=>{});
  const defenses=createM01Defenses(T,new T.Scene());
  const joueur={},a={x:62,y:1.2,z:-86},b={x:tourelle.x,y:.6,z:tourelle.z};
  // Ordre réel du niveau 1 : les gardes se branchent, les défenses passent par-dessus, puis les gardes se rebranchent à chaque image.
  for(let i=0;i<4;i++){
   beforeStep(.016);
   assert.doesNotThrow(()=>game.campaignPropTarget(a,b,1,joueur));
   assert.doesNotThrow(()=>game.onCampaignPropImpact({id:'inconnu'},{bullet:joueur}));
   defenses.lier(game);defenses.update(game,{stage:15,fighting:true,secured:()=>false});
  }
  beforeStep(.016);
  const c=game.campaignPropTarget(a,b,1,joueur);assert.equal(c?.net,'viaduc','la tourelle doit rester atteignable');
  corps={t:.01,guardId:'g1'};assert.equal(game.campaignPropTarget(a,b,1,joueur).guardId,'g1');
  game.onCampaignPropImpact({guardId:'g1'},{bullet:{damage:1}});assert.deepEqual(touches,['g1']);
 });
}
