import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createLevelFluidity,writeAttr,writeText,writeHidden} from '../dist/level-fluidity.js';

const dist=new URL('../dist/',import.meta.url);
const read=f=>readFileSync(new URL(f,dist),'utf8');
// Pages antérieures à la règle (docs/FLUIDITE_NIVEAUX.md). Liste figée : on n'y ajoute pas un niveau.
const ANCIENNES=new Set(["apercu-bras-gauche.html", "apercu-terminal-atelier.html", "armes.html", "armurerie-stand-36316.html", "at-home.html", "atelier-et-sons-36310.html", "compagnons.html", "convergence-prime.html", "convergence-v32.html", "couronne-helix.html", "creuset-des-cendres.html", "dialogue-essai.html", "enemy-destruction-lab.html", "ennemis.html", "epilogue.html", "evolutions.html", "export-rempart-blender.html", "foret-exploration.html", "foret.html", "fracture-arcade-v2.html", "fracture-arcade.html", "galerie.html", "helix.html", "hud-essai.html", "hud-liquid-glass.html", "humains.html", "index.html", "interlude2.html", "jardins.html", "ligne9.html", "m01-atelier-3639.html", "m01-cour-annexe.html", "mains.html", "materiaux-3635.html", "menus-concepts.html", "niveau1-direction.html", "niveau10.html", "niveau11.html", "niveau12.html", "niveau13-drone-autonome.html", "niveau13-drone.html", "niveau13-preview.html", "niveau13.html", "niveau14-drone-autonome.html", "niveau14-drone.html", "niveau14-preview.html", "niveau14.html", "niveau15-drone-autonome.html", "niveau15-drone.html", "niveau15-preview.html", "niveau15.html", "niveau16-drone-autonome.html", "niveau16-drone.html", "niveau16-preview.html", "niveau16.html", "niveau17-drone.html", "niveau17.html", "niveau18-drone.html", "niveau18.html", "niveau18bis.html", "niveau19-drone.html", "niveau19.html", "niveau19bis.html", "niveau1bis.html", "niveau2.html", "niveau20-drone.html", "niveau20.html", "niveau21.html", "niveau2bis.html", "niveau3-reconstruction.html", "niveau3.html", "niveau3bis.html", "niveau4.html", "niveau6.html", "niveau8.html", "niveau9.html", "nyx-9.html", "ombres-36311.html", "ombres-stand-36314.html", "ordre-defense-lab.html", "ot01.html", "p07.html", "personnage-cape.html", "personnage.html", "planque.html", "prologue.html", "propositions.html", "rempart-preview.html", "rlh-vesper-3636.html", "stand-de-tir-36313.html", "tenues.html", "tr15.html", "vortex-ar7-preview.html"]);

test('tout nouveau niveau passe par le module de fluidité',()=>{
  for(const page of readdirSync(dist).filter(f=>f.endsWith('.html')&&!f.startsWith('_tmp')&&!ANCIENNES.has(f))){
    const html=read(page);
    const modules=[...html.matchAll(/(?:src=|import\()\s*["'](?:\.\/)?([\w./-]+\.m?js)/g)].map(m=>m[1]).filter(m=>existsSync(new URL(m,dist)));
    const code=[html,...modules.map(read)].join('\n');
    assert.match(code,/level-fluidity\.js/,page+' : importer level-fluidity.js (voir docs/FLUIDITE_NIVEAUX.md)');
    assert.doesNotMatch(code,/new\s+[\w.]*WebG(L|PU)Renderer\s*\(/,page+' : créer le moteur de rendu avec createLevelFluidity');
    assert.doesNotMatch(code,/checkShaderErrors\s*=\s*true/,page+' : vérification des shaders à laisser coupée');
  }
});

test('le temps d’image est réel, borné et découpé ; les shaders se préparent à la demande',async()=>{
  const calls=[];
  const level=await createLevelFluidity({createRenderer:async()=>({renderer:{compileAsync:async(...a)=>calls.push(a)}})});
  assert.equal(level.tick(1000),0);
  assert.equal(level.tick(1100),.1);
  assert.equal(level.tick(9000),.125);
  assert.equal(level.slices(.1).count,2);
  await level.prewarm('salle','camera','scene');
  assert.deepEqual(calls,[['salle','camera','scene']]);
});

test('le HUD n’est réécrit que s’il change',()=>{
  let writes=0;const attrs=new Map();let text='',hidden=false;
  const el={getAttribute:n=>attrs.get(n)??null,setAttribute:(n,v)=>{attrs.set(n,v);writes++;},
    get textContent(){return text;},set textContent(v){text=v;writes++;},get hidden(){return hidden;},set hidden(v){hidden=v;writes++;}};
  for(let i=0;i<3;i++){writeAttr(el,'aria-pressed',true);writeText(el,4);writeHidden(el,true);}
  assert.equal(writes,3);
});
