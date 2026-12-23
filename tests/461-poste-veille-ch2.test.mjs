import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATTERY,RADIO,REGISTER,CUISINE,VEILLE,canOccupy,near} from '../dist/m02bis-world.js';
import {drawSkyline} from '../dist/investigation-ui.js';
import {ENQUETES,MEMORIES} from '../dist/investigation-data.js';
import {LOGS} from '../dist/m02-extension-story.js';

const free=(x,z)=>canOccupy(x,z,false,.27,true);
// Marche à pied (pas de .2 m) depuis un point, dans l'enclave ouverte (porte de la radio levée).
function reach(from,limit=40000){
 const key=(x,z)=>Math.round(x*5)+':'+Math.round(z*5),seen=new Set([key(...from)]),queue=[from];
 while(queue.length&&seen.size<limit){
  const [x,z]=queue.shift();
  for(const [dx,dz] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
   const n=[x+dx,z+dz],k=key(...n);
   if(!seen.has(k)&&free(...n)){seen.add(k);queue.push(n);}
  }
 }
 return p=>seen.has(key(...p));
}

test('le poste de veille et le carnet sont posés dans des endroits praticables, leurs tables sont pleines',()=>{
 assert.equal(free(VEILLE.x,VEILLE.z),false,'la table du poste est un obstacle');
 assert.equal(free(CUISINE.x,CUISINE.z),false,'la table du carnet est un obstacle');
 const standVeille=[VEILLE.x,VEILLE.z+1.1],standCarnet=[CUISINE.x,CUISINE.z+.9];
 assert.ok(free(...standVeille)&&near({x:standVeille[0],z:standVeille[1]},VEILLE),'on peut utiliser le poste debout au sud');
 assert.ok(free(...standCarnet)&&near({x:standCarnet[0],z:standCarnet[1]},CUISINE),'on peut lire le carnet debout au sud');
});

test('aucune étape de l’histoire n’est coupée : registre, batterie, radio, poste et carnet restent atteignables',()=>{
 // Depuis la porte de la radio (couloir sud) : batterie, radio et poste.
 const fromRadioDoor=reach([34,89.5]);
 assert.ok(fromRadioDoor([BATTERY.x+.3,BATTERY.z-.8]),'batterie');
 assert.ok(fromRadioDoor([RADIO.x+.2,RADIO.z+.9]),'radio');
 assert.ok(fromRadioDoor([VEILLE.x,VEILLE.z+1.1]),'poste (côté sud)');
 // Depuis la porte du dispensaire : registre et carnet.
 const fromClinicDoor=reach([20,89.5]);
 assert.ok(fromClinicDoor([REGISTER.x,REGISTER.z+.8]),'registre');
 assert.ok(fromClinicDoor([CUISINE.x,CUISINE.z+.9]),'carnet');
 // Le poste est assez loin de la radio et de la batterie pour ne jamais leur voler l'action (l'étape de l'histoire en dépend).
 for(let x=28.4;x<=39.6;x+=.1)for(let z=80.3;z<=89.7;z+=.1)if(free(x,z)&&near({x,z},VEILLE))assert.ok(!near({x,z},RADIO)&&!near({x,z},BATTERY),`chevauchement en ${x.toFixed(1)},${z.toFixed(1)}`);
});

test('la page branche les lectures et ne laisse jamais le poste prendre la main sur la radio',()=>{
 const src=readFileSync('dist/m02bis-play.js','utf8');
 assert.match(src,/enquete\.read\('registre-soins'\)/);
 assert.match(src,/enquete\.read\('radio'\)/);
 assert.match(src,/enquete\.read\('cuisine'\)/);
 assert.match(src,/const nearPoste=\(\)=>veilleReady\(\)&&stage>=3&&near\(p,VEILLE\)&&!near\(p,RADIO\)/,'le poste exclut la zone de la radio');
 assert.match(src,/defenses\?\.lier\(encounter\.game\);\n  claimVeilleReward\(\);\n \}/,'la charge en attente est donnée à la création du combat');
 assert.match(src,/xr\?\.active\)\{\n\s+const e=ENQUETES/,'en casque, le poste montre un résumé au lieu du clavier DOM');
});

test('les trois documents lus existent et portent bien les chiffres du code (registre, cuisine, radio)',()=>{
 const e=ENQUETES['ch2-enclave'];
 const texte=id=>JSON.stringify(LOGS[id]('ghju'));
 assert.match(texte('registre-soins'),/9 ans/);
 assert.match(texte('cuisine'),/19 bols/);
 assert.match(texte('radio'),/4 h/);
 assert.deepEqual(Object.values(e.clues).flatMap(c=>c.sources).sort(),['cuisine','dessins','radio','registre-soins']);
 assert.ok(MEMORIES[e.keys['memoire-vesper'].memory]);
});

test('l’hologramme se dessine sur un contexte 2D, y compris avec parasites, sans erreur',()=>{
 const calls=[];
 const ctx=new Proxy({canvas:{}, drawImage:(...a)=>calls.push('drawImage')},{
  get:(t,k)=>k in t?t[k]:(k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{calls.push(String(k));}),
  set:()=>true
 });
 for(const [t,g] of [[0,0],[3.1,0],[9,.3],[18,1]])drawSkyline(ctx,480,270,t,g);
 assert.ok(calls.length>200,'la scène dessine bien des bâtiments, des fenêtres et des fougères');
});

test('le mobilier du poste n’ajoute aucune lumière dynamique ni ombre',()=>{
 const src=readFileSync('dist/veille-props.js','utf8');
 assert.doesNotMatch(src,/PointLight|SpotLight|DirectionalLight|RectAreaLight|castShadow\s*=\s*true/);
 const ui=readFileSync('dist/investigation-ui.js','utf8');
 assert.doesNotMatch(ui,/innerHTML/,'aucun HTML injecté : tout est construit par textContent');
});
