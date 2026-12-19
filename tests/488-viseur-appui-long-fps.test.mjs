import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {AIM_HOLD_MS} from '../dist/level2-input.js';

const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const LEVELS=['couronne-helix','ligne9','niveau3','niveau4','niveau6','niveau7','niveau8','niveau9','niveau10','niveau11','niveau12','niveau13','niveau13-preview','niveau14','niveau14-preview','niveau15','niveau15-preview','niveau16','niveau16-preview','niveau17','niveau18','niveau19','niveau20','m01bis-play','m02bis-play'];

test('appui long sur le viseur : délai raisonnable (assez long pour ne pas gêner l\'appui bref)',()=>{
  assert.ok(AIM_HOLD_MS>=300&&AIM_HOLD_MS<=600,String(AIM_HOLD_MS));
});

test('le module tactile partagé : appui long = FPS, nouvel appui = retour à la 3e personne, appui bref inchangé',()=>{
  const s=src('level2-input.js');
  assert.match(s,/onAimView\?\.\('enter'\)/);
  assert.match(s,/onAimView\?\.\('exit'\)/);
  assert.match(s,/aimHold=setTimeout\(/);
  assert.match(s,/clearTimeout\(aimHold\)/);
  assert.match(s,/aimLatched=!aimLatched;setAim\(aimLatched\)/,'l\'appui bref bascule toujours la visée');
  assert.match(s,/savePreferredView\('third'\)/,'la préférence de vue enregistrée reste la 3e personne');
});

test('les 25 niveaux tactiles branchent onAimView sur leur propre changement de vue',()=>{
  for(const f of LEVELS){
    const s=src(f+'.js');
    assert.match(s,/onAimView:a=>a==='enter'\?/,f);
    assert.match(s,/'fps'/,f);
  }
});

test('l\'arène (game.js) : viseur long en 3e personne = FPS sans mémoriser la vue, appui suivant = 3e personne',()=>{
  const s=src('game.js');
  assert.match(s,/aimHoldTimer=setTimeout\(/);
  assert.match(s,/selectView\('fps',false\)/);
  assert.match(s,/selectView\('third',false\)/);
  assert.match(s,/view==='third'&&!vr\?\.active/);
});
