// Interlude I « Les Sables muets » : relief, collisions relevées sur le décor Blender, zones visibles, récit (bible V4).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {decoderRelief,desertSolides,dessousSolides,surSable,SABLES_START,SABLES_SHAFT} from '../dist/m21-monde.js';
import {M21_ZONES,m21ZoneAt,m21Visibles} from '../dist/m21-decor.js';
import {m21UpperCaveSolids,m21UpperCaveFloor,M21_UPPER_CAVE_EXIT} from '../dist/m21-upper-cave.js';
import {SCENE_IDS,scene,sceneMessage,FILE_APPELS,VOIX_ETAGES,NOMBRE,APPELS_RETENUS,etageDe,createSablesRecit} from '../dist/m21-recit.js';
import {moveInArena} from '../dist/game-logic.js';
import {solidCollider,footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const brut=gunzipSync(readFileSync(new URL('../dist/assets/m21/relief.bin.gz',import.meta.url))),relief=decoderRelief(brut.buffer.slice(brut.byteOffset,brut.byteOffset+brut.byteLength));
const sas=[-1,1].map(a=>({x:a*1.76,z:31.52,hx:.38,hz:.29,height:3.2,y:0})),dessous=dessousSolides({sas,hall:[],grotte:m21UpperCaveSolids()});

test('désert : relief continu, praticable en droite ligne du départ au puits, sans butée invisible',()=>{
 const solides=desertSolides(),p={...SABLES_START,elevation:0,worldBounds:{minX:-248,maxX:248,minZ:-248,maxZ:248}};let avant=relief(p.x,p.z),pente=0;
 const n=2000;for(let i=1;i<=n;i++){const x=SABLES_START.x+(SABLES_SHAFT.x-SABLES_START.x)*i/n,z=SABLES_START.z+(SABLES_SHAFT.z-SABLES_START.z)*i/n;if(Math.hypot(x-SABLES_SHAFT.x,z-SABLES_SHAFT.z)<6)break;const y=relief(x,z);assert.ok(Number.isFinite(y));pente=Math.max(pente,Math.abs(y-avant)/(250/n));avant=y;}
 assert.ok(pente<.75,'pente '+pente);
 for(const b of solides){assert.ok(b.height>.2);assert.ok(relief(b.x,b.z)<b.y+b.height+.4,'un obstacle enterré arrêterait le joueur sans raison : '+b.kind);}
 assert.ok(solides.length>40);
});
test('mine et salles : chaque commande de mission est atteignable, à pied, par le vrai intégrateur',()=>{
 const p={x:0,z:0,elevation:0,worldBounds:{minX:-24,maxX:24,minZ:-3,maxZ:89.25}};
 for(const [x,z] of [[0,9.6],[10.1,9.6],[0,9.6],[0,15],[-10.6,15.2],[-10.6,27.6],[0,27.6],[0,30.2]]){
  let pas=0;while(Math.hypot(p.x-x,p.z-z)>.25&&pas++<900){const d=Math.hypot(x-p.x,z-p.z);moveInArena(p,(x-p.x)/d*.07,(z-p.z)/d*.07,.55,dessous);}
  assert.ok(Math.hypot(p.x-x,p.z-z)<.3,`bloqué en ${p.x.toFixed(2)}, ${p.z.toFixed(2)} vers ${x}, ${z}`);
 }
});
test('grotte : le chemin vers le jour reste libre et le sable des pas suit le sable visible',()=>{
 const e=M21_UPPER_CAVE_EXIT;assert.ok(!dessous.some(b=>solidCollider(b)&&footprintContains(b,e.x,e.z,.34)&&bodyOverlapsHeight({x:e.x,z:e.z,elevation:e.y,bodyHeight:1.8},b)));
 let sable=0;for(let z=62;z<89;z+=.25)for(let x=-6;x<7;x+=.25){const y=m21UpperCaveFloor(x,z);if(y!=null&&surSable(x,z,y)){sable++;assert.equal(surSable(x,z,0),false);}}
 assert.ok(sable>60,'sable '+sable);
});
test('décor : toutes les zones sont livrées, avec leur version de téléphone',()=>{
 for(const {id} of M21_ZONES){
  const f=e=>new URL('../dist/assets/m21/'+id+e,import.meta.url);for(const e of ['.bin.gz','-lm.webp','-lm-m.webp','-env.webp'])assert.ok(existsSync(f(e)),id+e);
  assert.ok(statSync(f('.bin.gz')).size<4.2e6,id);
 }
 for(const m of ['sable','gres'])for(const k of 'crn')assert.ok(existsSync(new URL(`../dist/assets/m21/mat-${m}-${k}.webp`,import.meta.url)));
});
test('zones visibles : rien ne disparaît derrière une porte ouverte',()=>{
 const o=L=>id=>L.includes(id)?1:0;
 assert.equal(m21ZoneAt(0,4),'mine');assert.equal(m21ZoneAt(0,40),'coeur');assert.equal(m21ZoneAt(-18,43),'salles');assert.equal(m21ZoneAt(0,66),'salles');assert.equal(m21ZoneAt(1,72,13.6),'grotte');
 assert.ok(!m21Visibles('mine',0,o([])).has('coeur'));assert.ok(m21Visibles('mine',0,o(['gate'])).has('coeur'));
 assert.ok(m21Visibles('coeur',0,o(['archive'])).has('salles'));assert.ok(m21Visibles('coeur',14.6,o(['egress'])).has('aube'));assert.ok(m21Visibles('grotte',14,o([])).has('aube'));
});
test('récit : fidèle à la bible, jamais répété, une voix par étage',()=>{
 const bible=readFileSync(new URL('../docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md',import.meta.url),'utf8');
 const leur=FILE_APPELS.at(-1);assert.ok(leur.leur&&leur.a==='VEILLE-4'&&/05 h 02/.test(leur.recu));assert.ok(bible.includes(leur.texte.replace(/[«»]/g,'').trim()),'le message est celui de la bible');
 assert.equal(FILE_APPELS.filter(a=>a.leur).length,1);assert.equal(+NOMBRE.replace(/\s/g,''),APPELS_RETENUS);
 const tout=hero=>SCENE_IDS.flatMap(id=>scene(id,hero)).map(l=>l.nom+' '+l.texte).join('\n');
 for(const h of ['ghju','lylu']){assert.doesNotMatch(tout(h),/Gabrielle|Carla|Tilleuls|bunker/i);assert.doesNotMatch(tout(h),h==='ghju'?/\bCara\b/:/\bGaby\b/);}
 assert.notEqual(sceneMessage('ghju'),sceneMessage('lylu'));
 assert.match(scene('coupure','ghju')[0].texte,/Fais attention à…$/);assert.match(scene('reponse','ghju').map(l=>l.texte).join(' '),/…à toi\./);
 assert.deepEqual([0,3.4,7.3,11,14.6].map(etageDe),[1,2,3,4,5]);assert.equal(VOIX_ETAGES.length,5);
 for(const f of [...VOIX_ETAGES.map(v=>v.fichier),'serres-1','serres-2'])assert.ok(existsSync(new URL('../dist/audio/m21-voix/'+f+'.mp3',import.meta.url)),f);
 const dits=[],r=createSablesRecit('ghju',{dire:l=>dits.push(l.texte)});assert.ok(r.jouer('mine'));assert.ok(!r.jouer('mine'));
 let t=0;for(;t<8;t+=.1)r.tick(t);assert.ok(!r.occupe);
 for(const y of [0,3.65,7.3,10.95,14.6])for(let i=0;i<220;i++,t+=.1){r.monter(y);r.tick(t);}
 assert.equal(r.etage,5);assert.equal(new Set(dits).size,dits.length);assert.ok(dits.some(d=>/On remonte/.test(d))&&r.vu('passage'));
});
test('page : interlude entre les missions 08 et 09, fluidité commune, sphères bien nommées',()=>{
 const page=lire('niveau21.html'),jeu=lire('niveau21.js');
 assert.match(page,/ENTRE LES MISSIONS 08 ET 09/);assert.doesNotMatch(page,/Carla|02 → 03|niveau3\.html/);
 for(const m of ['createLevelFluidity','createM21Decor','createWorldShadows','createLightBudget','createGraphicsRecovery','installCineGrade'])assert.ok(jeu.includes(m),m);
 assert.doesNotMatch(jeu,/m21-desert|buildM21UpperCave/);
});

test('aucun ennemi ni bouclier ne surgit du vide',()=>{
 const jeu=readFileSync(new URL('../dist/niveau21.js',import.meta.url),'utf8'),champ=readFileSync(new URL('../dist/projected-shield-fx.js',import.meta.url),'utf8');
 assert.match(jeu,/o\.visible=\(!e\.arrivalPending\|\|!!e\.arrivalVisible\);/,'un ennemi présent se voit, courant coupé ou non');
 assert.match(champ,/e\.arrivalPending&&!e\.arrivalVisible\)continue/,'pas de bulle avant l’arrivée de son porteur');
});
