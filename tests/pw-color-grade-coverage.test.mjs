import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
// Actual campaign entry modules, not obsolete HTML filenames for the split
// levels. N20 uses its packed V50 route patched at runtime by the CEL install.
const campaign=['m01bis-play.js','m02bis-play.js','niveau3.js','niveau4.js','ligne9.js','niveau6.js','niveau7.js','niveau8.js','niveau9.js','niveau10.js','niveau11.js','niveau12.js','niveau13.js','niveau14.js','niveau15.js','niveau16.js','niveau17.js','niveau18.js','niveau19.js','m20-refuge-cycle-patch.js'];
const common=p=>/createCompatibleRenderer|createLevelFluidity|installCelRenderer/.test(source(p));
test('all twenty campaign stages use the shared renderer or packed N20 CEL setup',()=>{
 assert.equal(campaign.length,20);
 for(const p of campaign)assert.ok(common(p),p);
 assert.match(source('level-fluidity.js'),/createCompatibleRenderer/);
 assert.match(source('m20-refuge-cycle-patch.js'),/installCelRenderer\(renderer,\{three:T\}\)/);
 assert.match(source('cel-renderer.js'),/grade=installPWColorGrade\(renderer/);
});
test('refuge A/B/C, stand/arène, three interludes, forest, vehicles and valley inherit grade',()=>{
 for(const p of ['planque.js','scene.js','prison-play.js','i2-play.js','i3-play.js','vallee-play.js','t01-essai-play.js','shaheen-essai-play.js','foret.js'])assert.ok(common(p),p);
});
test('visible direct Three renderers install output grade without modifying immersive compositing or embedded autonomous views',()=>{
 const direct=['gallery-3d.js','gallery-quest-ar.js','at-home.js','workshop-terminal-view.js','m16-evacuation.js','m18bis.js',...Array.from({length:8},(_,i)=>'m'+(13+i)+'-drone.js'),'personnage-lab.js','personnage-cape.js','mains-lab.js','humains-view.js','enemy-lab.js','weapons-lab.js','ordre-defense-lab.js','rempart.html','p07.html','sy05.html','ot01.html','tr15.html','nyx-9.html','convergence-prime.html','rempart-preview.html','shaheen-c.html'];
 for(const p of direct)assert.match(source(p),/installPWColorGrade/,p);
 assert.match(source('workshop-terminal-view.js'),/grade\.composite\(layers\)/);
 assert.match(source('gallery-3d.js'),/installPWColorGrade\(thumbRenderer/);
 assert.match(source('shaheen-c.html'),/if\(!assets\)await import\('\.\/pw-color-grade.js'\)/);
 for(const p of ['prequel-animatique.js','niveau13-drone-autonome.html','niveau14-drone-autonome.html','niveau15-drone-autonome.html','niveau16-drone-autonome.html'])assert.doesNotMatch(source(p),/installPWColorGrade|pw-color-grade\.js/,p);
});
