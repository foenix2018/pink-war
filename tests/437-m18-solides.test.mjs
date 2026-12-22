import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {STAGES,buildCollisions,createTraversal,findCampaignRoute} from '../dist/m18bis-campaign-layout.js';
import {M18_SOLIDES} from '../dist/m18-solides.js';

test('chapitre 18 : aucun objet visible ne se traverse, aucune balle ne s’arrête loin d’une matière visible',()=>{
 const out=execFileSync(process.execPath,[new URL('../tools/blender/m18/solides.mjs',import.meta.url).pathname,'vérifie'],{encoding:'utf8'});
 const aire=+out.match(/avant ([\d.]+) m²/)[1],[,tirs,vides]=out.match(/tirs (\d+) arrêtés dans le vide (\d+)/).map(Number);
 assert.ok(aire<=.05,`${aire} m² où la caméra entre dans un objet\n${out}`);
 assert.ok(tirs>5000&&vides/tirs<.03,`${vides} tirs sur ${tirs} arrêtés à plus de 20 cm d’une matière visible\n${out}`);
});

test('les collisions du décor laissent ouverts tous les trajets du chapitre, même pour un grand robot',()=>{
 for(let i=1;i<STAGES.length;i++)assert.ok(findCampaignRoute(STAGES[i-1].checkpoint,STAGES[i].checkpoint).length,`trajet vers ${STAGES[i].id}`);
 const T=createTraversal(),C=buildCollisions();T.setCoreOpen(true);
 for(const s of STAGES){
  const p=s.checkpoint;assert.ok(T.canWalk(p.x,p.z,.3),`reprise ${s.id}`);
  for(const c of C){if(!String(c.kind).startsWith('decor-'))continue;assert.ok(Math.hypot(Math.max(0,Math.abs(p.x-c.x)-c.hx),Math.max(0,Math.abs(p.z-c.z)-c.hz))>.34,`reprise ${s.id} contre ${c.kind}`);}
 }
});

test('un muret ou une main courante garde sa hauteur réelle : on peut sauter ou tirer par-dessus',()=>{
 const T=createTraversal(),bas=M18_SOLIDES.filter(b=>b[4]<1.3);assert.ok(bas.length>10);
 for(const b of buildCollisions().filter(c=>String(c.kind).startsWith('decor-')&&c.height<1.3))assert.ok(b.height<=1.3&&b.height>.3);
 const borne=M18_SOLIDES.find(b=>b[4]<1.25&&b[2]<.2&&b[3]<.2&&T.canWalk(b[0],b[1],.1));
 assert.ok(borne,'une borne ne ferme pas le passage au-dessus d’elle');
});
