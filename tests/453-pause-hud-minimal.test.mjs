import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const buttonsOf=html=>[...html.matchAll(/<button[^>]*?(?:id="([^"]+)"|data-pause-action="([^"]+)")[^>]*>/g)].map(m=>m[1]||m[2]);
function pauseBlock(html,id){const a=html.indexOf('<dialog id="'+id+'"');return html.slice(a,html.indexOf('</dialog>',a));}
test('pause du jeu et de la planque : seulement les boutons nécessaires',()=>{
 const idx=pauseBlock(read('index.html'),'pause-dialog');
 assert.deepEqual(buttonsOf(idx),['resume-button','pause-vr','pause-lab-reset','pause-settings','quit-button']);
 for(const gone of ['pause-view','pause-outfit','pause-lore','pause-help','personnage.html','mains.html','fracture-controls'])assert.ok(!idx.includes(gone),gone);
 const pl=pauseBlock(read('planque.html'),'pause-dialog');
 assert.deepEqual(buttonsOf(pl),['resume-button','pause-settings','quit-button']);
 for(const gone of ['pause-view','pause-outfit','pause-lore','pause-help','personnage.html','mains.html','pause-commands'])assert.ok(!pl.includes(gone),gone);
});
test('les commandes restent consultables dans les réglages',()=>{
 assert.match(read('index.html'),/<dialog id="settings-dialog"[\s\S]*Commandes et raccourcis/);
 assert.match(read('planque.html'),/<dialog id="hideout-settings"[\s\S]*Commandes et raccourcis/);
});
test('pause partagée des niveaux 3 à 20 : reprendre, réglages, VR, accueil',()=>{
 const menu=read('fracture-menu.js');
 assert.match(menu,/data-pause-action="resume"[\s\S]*data-pause-action="settings"[\s\S]*data-pause-action="vr"[\s\S]*data-pause-action="home"/);
 assert.doesNotMatch(menu,/\.after\(pauseViewControl\.button\)/);
});
test('sous-menu du compagnon : armes et NP cumulés seulement',()=>{
 const hud=read('combat-hud.js'),xr=read('companion-menu.js');
 for(const gone of ['data-gear-tab','data-gear-pane="tenue"','data-gear-pane="grenades"','data-gear-pane="nano"','data-gear-pane="options"','createNanoForgePanel','pw-hud-open-skills\'))'])assert.ok(!hud.includes(gone),gone);
 assert.match(hud,/pw-hud-gear-np/);assert.match(hud,/data-gear-pane="armes"/);assert.match(hud,/nanoSnapshot\(currentGame\)/);
 assert.match(xr,/NP cumulés/);assert.match(xr,/pw-companion-weapons/);
 assert.doesNotMatch(xr,/hud\?\.throwGrenade|xr\.tab==='skills'|xr\.tab==='nano'/);
});
test('niveaux 1 et 2 : même pause que les autres (reprendre, réglages, VR, accueil)',()=>{
 const mod=read('mission-pause.js');
 assert.match(mod,/main\.append\(resume,settingsButton,vrButton,home\)/);
 assert.match(mod,/settings\.append\(view\)/);
 for(const f of ['m01bis-play.js','m02bis-play.js'])assert.match(read(f),/mountMissionPause\(/,f);
 assert.doesNotMatch(read('m01bis-play.js'),/\$\('m01-pause-panel'\)\.append\(pauseGraphics/);
 assert.match(read('fracture.css'),/\.fracture-pause \.fracture-choices\[hidden\]\{display:none!important\}/);
});
test('même mise en forme partout : une feuille commune pour les pauses',()=>{
 const css=read('pause-uniform.css');
 assert.match(css,/@import url\('\.\/pink-type\.css/);
 assert.match(css,/font-family:var\(--pw-title-font\)/);
 assert.match(read('index.html'),/pause-uniform\.css/);assert.match(read('planque.html'),/pause-uniform\.css/);
 assert.match(read('mission-pause.js'),/pause-uniform\.css/);
 for(const f of ['index.html','planque.html']){const html=read(f);assert.ok(!/>(REPRENDRE|RÉGLAGES|RETOUR À L’ACCUEIL|PASSER EN VR)</.test(pauseBlock(html,'pause-dialog')),f+' : libellés en minuscules/majuscules mixtes comme la pause partagée');}
});
