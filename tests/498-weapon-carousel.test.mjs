import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const carousel=read('weapon-carousel.js'),css=read('weapon-carousel.css'),hud=read('combat-hud.js'),journal=read('controller-journal.js');

test('les onze armes approuvées ont leur propre rendu Blender WebP léger',()=>{
 for(const id of ['vx9','nexus-v9','ares-x9','thorn','nova','eclipse-01','m12','vx9-duo','vortex-ar7','voltis-iem','silex-40']){
  const file=new URL(`../dist/assets/armory-gold/${id}.webp`,import.meta.url);
  assert.ok(existsSync(file),'silhouette '+id);assert.ok(statSync(file).size<48_000,'silhouette légère '+id);
 }
 assert.match(carousel,/return armoryArt\(index\)/);
});
test('le carrousel se commande au doigt, à la molette, au clavier, aux flèches et à la manette',()=>{
 assert.match(carousel,/SWIPE_PX = 30/);assert.match(carousel,/Math\.abs\(dy\) > Math\.abs\(dx\)/,'seul un geste vertical compte');
 assert.match(carousel,/dy < 0 \? 1 : -1/,'glisser vers le haut = arme suivante');
 assert.match(carousel,/'wheel', wheel, \{ capture: true, passive: false \}/);assert.match(carousel,/ArrowDown/);
 assert.match(carousel,/touchmove/);assert.match(carousel,/pw-wc-arrow/);
 assert.match(carousel,/edges\.has\('down'\)[^]*edges\.has\('up'\)[^]*edges\.has\('jump'\)/,'croix, ✕ et ○ à la manette');
 assert.match(carousel,/prefers-reduced-motion/);
});

test('le choix n\'est appliqué qu\'après le défilement et à la fermeture',()=>{
 assert.match(carousel,/SETTLE_MS = 240/);assert.match(carousel,/function applyPending/);
 assert.match(carousel,/else \{[^]*applyPending\(\);\s*\}\s*\}/,'fermer applique le choix en attente');
});

test('le HUD remplace la liste d\'armes par le carrousel et garde les NP',()=>{
 assert.match(hud,/createWeaponCarousel\(doc/);assert.match(hud,/\.pw-hud-weapon-list'\)\.replaceWith\(carousel\.el\)/);
 assert.match(hud,/carousel\.setWeapons\(s\.weapons,s\.weaponIndex\)/);assert.match(hud,/pw-hud-gear-np/);
 assert.match(hud,/portrait\.onclick=[^]*?setGearOpen\(!gearOpen\)/,'le bouton Gaby / Cara ouvre et ferme');
 assert.match(hud,/carousel\.setVisible\(true\)[^]*carousel\.setVisible\(false\)/);
 assert.match(hud,/setWeaponMenuRoute\(null\);carousel\.dispose\(\)/,'rien ne reste branché après dispose');
});

test('la manette : « arme suivante » ouvre le carrousel, ouvert il consomme les commandes',()=>{
 assert.match(journal,/export function setWeaponMenuRoute/);assert.match(journal,/if\(weaponMenuRoute\?\.\(edges\)\)return true;/);
 assert.match(hud,/if\(gearOpen\)return carousel\.pad\(edges\);[^]*edges\.has\('next'\)/);
});

test('Liquid Glass : verre translucide, reflet spéculaire, pas d\'encadré ni de titre',()=>{
 assert.match(css,/backdrop-filter:var\(--wc-filter\)/);assert.match(css,/--wc-filter:blur\(26px\) saturate\(190%\)/);
 assert.match(css,/radial-gradient\(120% 90% at 6% -18%/,'reflet spéculaire');
 assert.match(css,/--wc-accent/);assert.match(css,/\[data-hero=lylu\][^{]*\{--wc-accent:#80baff\}/,'bleu LYLU, rose GHJU');
 assert.match(css,/\.pw-hud-gear\.pw-hud-gear::before\{content:none!important/,'plus de liseré autour du panneau');
 assert.match(css,/>header\{display:none!important\}/,'ni titre ni croix');
 assert.match(css,/prefers-reduced-transparency/);assert.match(css,/@supports not/);
 assert.match(css,/\.pw-wc-card\{[^}]*height:46px/,'cartes voisines plus petites');assert.match(css,/\[data-role=active\]\{\s*height:74px/);
});
