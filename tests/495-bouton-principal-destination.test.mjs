import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {playLabel} from '../dist/menu-play-label.js';

test('le bouton principal annonce la destination',()=>{
  assert.equal(playLabel({mode:'campaign'}),'DÉMARRER LE NIVEAU 01');
  assert.equal(playLabel({mode:'campaign6'}),'DÉMARRER LE NIVEAU 06');
  assert.equal(playLabel({mode:'ligne9'}),'DÉMARRER LE NIVEAU 05');
  assert.equal(playLabel({mode:'foret'}),'DÉMARRER LE NIVEAU 07');
  assert.equal(playLabel({mode:'campaign20'}),'DÉMARRER LE NIVEAU 20');
  assert.equal(playLabel({mode:'training'}),'ALLER AU STAND');
  assert.equal(playLabel({mode:'hideout'}),'ALLER À LA PLANQUE');
});
test('une partie en cours se reprend ; chargement et cas particuliers conservés',()=>{
  assert.equal(playLabel({mode:'campaign2',resume:l=>l===2}),'CONTINUER LE NIVEAU 02');
  assert.equal(playLabel({mode:'campaign3',resumeM03:true}),'CONTINUER LE NIVEAU 03');
  assert.equal(playLabel({mode:'campaign4',resumeM04:true}),'CONTINUER LE NIVEAU 04');
  assert.equal(playLabel({mode:'campaign4'}),'DÉMARRER LE NIVEAU 04');
  assert.equal(playLabel({mode:'campaign',loading:true}),'CHARGEMENT…');
  assert.equal(playLabel({mode:'arena'}),'LANCER LA SURVIE');
  assert.equal(playLabel({mode:'noxlab'}),'ENTRER DANS LE LABORATOIRE');
});
test('un mode inconnu ne se fait jamais passer pour le niveau 1',()=>{
  assert.equal(playLabel({mode:'inconnu'}),'ALLER AU STAND');
  assert.notEqual(playLabel({mode:'breach'}),'DÉMARRER LE NIVEAU 01');
});
test('l\u2019accueil : la planque est un choix de destination, plus un lien direct',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),js=readFileSync(new URL('../dist/entry.js',import.meta.url),'utf8');
  assert.match(html,/id="hideout-open"[^>]*data-mode="hideout"/);
  assert.match(js,/e\?\.preventDefault\?\.\(\)/,'le clic sur la tuile ne quitte pas la page');
  assert.match(js,/mode==='hideout'&&\(intent==='play'/,'le bouton principal mène à la planque');
  assert.match(js,/playLabel\(\{loading,mode,character/);
  assert.doesNotMatch(js,/ENTRER AU STAND DE TIR|JOUER LE CHAPITRE/,'les anciens libellés ont disparu');
});
