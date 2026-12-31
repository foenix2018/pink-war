import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {creerTraversee,volumes,ARRIVEE,SORTIE_SAS,PORTE,ENTREE,devantPorte,objectif,dansGalerie} from '../dist/vallee-layout.js';
import {GARDES,phase,halte,conversation} from '../dist/vallee-gardes.js';
import {valleeURL,planqueDepuisVallee,arriveeSurface,apresPrequel,histoireACommencer,noterVallee} from '../dist/vallee-route.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const coffre=(o={})=>{const m=new Map(Object.entries(o));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};
const T=creerTraversee(),V=volumes(),bloque=(x,z,r=.3)=>!T.canWalk(x,z,r)||V.some(o=>{const y=T.height(x,z);return Math.abs(o.x-x)<o.hx+r&&Math.abs(o.z-z)<o.hz+r&&o.y<y+1.6&&o.y+o.height>y+.45;});

test('du chemin à la porte de la planque, le passage est libre à pied',()=>{
  const pas=.25,cle=(x,z)=>Math.round(x/pas)+','+Math.round(z/pas),vus=new Set([cle(ARRIVEE.x,ARRIVEE.z)]),file=[[ARRIVEE.x,ARRIVEE.z]];let arrive=false;
  assert.equal(bloque(ARRIVEE.x,ARRIVEE.z),false);assert.equal(bloque(SORTIE_SAS.x,SORTIE_SAS.z),false);
  while(file.length&&!arrive){const [x,z]=file.shift();if(devantPorte({x,z})&&z<-33.5){arrive=true;break;}
    for(const [a,b] of [[pas,0],[-pas,0],[0,pas],[0,-pas]]){const u=x+a,v=z+b,k=cle(u,v);if(!vus.has(k)&&!bloque(u,v)){vus.add(k);file.push([u,v]);}}}
  assert.ok(arrive,'la porte est atteinte');
});
test('la vallée est fermée : ni montagne, ni ville, ni dos de la falaise accessibles',()=>{
  for(const [x,z] of [[-30,20],[35,20],[0,75],[-15,-20],[20,-20],[1.2,-37],[40,66]])assert.equal(T.canWalk(x,z,.3),false,x+','+z);
  assert.ok(dansGalerie(ENTREE.z-1)&&!dansGalerie(0));assert.equal(objectif(20).label,'Entrée de la grotte');assert.equal(objectif(-20).x,PORTE.x);
});
test('deux gardes d’AEGIS devant la grotte, qui répondent à chaque étape de l’histoire',()=>{
  assert.equal(GARDES.length,2);for(const g of GARDES){assert.equal(bloque(g.x,g.z,.2),false,g.nom);assert.ok(g.z>ENTREE.z&&g.z<2);}
  assert.deepEqual([[],[1],[7],[15],[16],[20]].map(c=>phase(c)),['arrivee','debut','guerre','revelation','mara','apres']);assert.equal(phase([15],true),'mara');
  for(const h of ['ghju','lylu'])for(const p of ['arrivee','debut','guerre','revelation','mara','apres']){
    assert.ok(halte(h,p).includes(h.toUpperCase()));
    for(const g of GARDES){const c=conversation(g.id,h,p),t=[c.accueil,c.adieu,...c.sujets.flat()];assert.ok(t.every(s=>typeof s==='string'&&s.length>3),g.id+p);
      if(['arrivee','debut','guerre'].includes(p))assert.doesNotMatch(t.join(' '),/Mara|Gabrielle|Carla/,'rien n’est révélé trop tôt');}
  }
});
test('parcours : préquel → vallée → planque ; mode Rejouer → carte des chapitres',()=>{
  assert.match(apresPrequel(coffre(),{characterId:'lylu',quality:'high'}),/^\.\/vallee\.html\?character=lylu&depuis=film/);
  assert.equal(apresPrequel(coffre({'pink-wars-story-mode-v1':'replay'})),'./index.html?screen=chapters');
  assert.match(valleeURL({depuis:'planque'}),/depuis=planque/);
  const q=new URL(planqueDepuisVallee({characterId:'ghju'}),'https://x/').searchParams;assert.ok(arriveeSurface(q));
  const s=coffre();assert.equal(histoireACommencer('ghju',s),true);assert.equal(histoireACommencer('nox',s),false);noterVallee('ghju',s);assert.equal(histoireACommencer('ghju',s),false);assert.equal(histoireACommencer('lylu',s),true);
  assert.equal(histoireACommencer('ghju',coffre({'pink-wars-last-cleared':'3'})),false,'une partie commencée ne repart pas du film');
  const p=lire('planque.js');assert.match(p,/SORTIE LIBRE DE LA PLANQUE/);assert.match(p,/PARTIR EN MISSION/);assert.match(p,/arriveeSurface\(params\)/);assert.match(lire('prequel-film-route.js'),/apresPrequel/);
});
test('décor cuit complet : deux zones, vantaux mobiles, ciel, versions téléphone',()=>{
  const D=new URL('../dist/assets/vallee/',import.meta.url);
  for(const f of ['vallee.bin.gz','antre.bin.gz','vallee-lm.webp','antre-lm.webp','vallee-env.webp','antre-env.webp','ciel.webp','ciel-m.webp','ciel-m.pwt.gz','chargement.webp'])assert.ok(existsSync(new URL(f,D)),f);
  const brut=gunzipSync(readFileSync(new URL('antre.bin.gz',D))).toString('latin1');for(const v of ['vantail-g','vantail-d'])assert.ok(brut.includes(v),v);
});
test('la porte du hangar B est la même à pied et en véhicule : tablier plat et libre, porte close, falaise pleine',async()=>{
  const {PORTE:P}=await import('../dist/sortie-terrain.js'),{VALLEY_GATE}=await import('../dist/hangar-drive-physics.js?v=grand-hall-1');
  assert.deepEqual([P.x,P.z],[VALLEY_GATE.x,VALLEY_GATE.z]);
  for(let x=9.5;x<25;x+=1)for(let z=.4;z<7;z+=1){assert.equal(bloque(x,z,.3),false,x+','+z);assert.ok(Math.abs(T.height(x,z))<.02,'plat '+x+','+z);}
  for(const [x,z] of [[17.2,-1.4],[10,-1.4],[24,-2],[17.2,-6]])assert.equal(bloque(x,z,.3),true,x+','+z);
  assert.ok(existsSync(new URL('../dist/assets/vallee/vallee-hangar.bin.gz',import.meta.url)));
});
