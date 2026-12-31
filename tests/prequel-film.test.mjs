import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {PLANS,DUREE,IMAGES,CHAPITRES,planAt} from '../dist/prequel-animatique-recit.js';
import {filmURL,apresFilm} from '../dist/prequel-film-route.js';
import {createState,saveCheckpoint,readPrequelProgress} from '../dist/m00-playable-state.js';
const lire=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const coffre=(o={})=>{const m=new Map(Object.entries(o));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const Q=u=>new URLSearchParams(u.split('?')[1]);

test('chaque plan du film a son image et sa profondeur, le tout reste léger',()=>{
 let poids=0;for(const id of IMAGES)for(const z of ['','-z']){const u=new URL(`../dist/assets/prequel/animatique/${id}${z}.webp`,import.meta.url);assert.ok(existsSync(u),id+z);poids+=statSync(u).size;}
 assert.equal(IMAGES.length,new Set(IMAGES).size);assert.ok(poids<4e6);assert.ok(DUREE>330&&DUREE<480);
});
test('les textes tiennent dans leur plan et ne se chevauchent pas',()=>{
 for(const p of PLANS){let fin=0;for(const [a,b,,txt] of p.l){assert.ok(a>=fin&&b>a&&b<=p.d,p.id+' '+txt);fin=b;}}
 assert.equal(CHAPITRES.length,7);assert.equal(planAt(DUREE+5).p.fin,1);
});
test('le film ne révèle ni le sort des parents ni l’identité des sphères',()=>{
 const t=PLANS.flatMap(p=>p.l.map(l=>l[2]+' '+l[3])).join('\n');
 assert.doesNotMatch(t,/\bMara\b|traceur|empreinte|morte?s?\b|accident/i);
});
test('préquel joué → film → vallée ; ouvert depuis le préquel → retour au préquel',()=>{
 for(const h of ['ghju','lylu']){
  const s=coffre(),e=createState(h,1e3);
  assert.match(apresFilm(Q(filmURL({characterId:h,retour:'prequel',renderer:'webgl'})),s),new RegExp(`^\\./prequel-jouable\\.html\\?character=${h}&renderer=webgl`));
  e.finished=true;saveCheckpoint(s,e);assert.equal(readPrequelProgress(s,h).finished,true);
  assert.match(apresFilm(Q(filmURL({characterId:h,quality:'high'})),s),new RegExp(`^\\./vallee\\.html\\?character=${h}&depuis=film`));
  s.setItem('pink-wars-story-mode-v1','replay');assert.match(apresFilm(Q(filmURL({characterId:h})),s),/screen=chapters/);
 }
});
test('le film est accessible depuis le préquel jouable et se passe à tout moment',()=>{
 const j=lire('m00-playable.js'),h=lire('prequel-jouable.html'),f=lire('prologue.html');
 assert.match(h,/id="voir-film"/);assert.match(j,/\$\('voir-film'\)\.onclick=.*filmURL/);assert.match(j,/\$\('next-story'\)\.onclick=.*continuePrequel.*filmURL/);
 assert.match(f,/id="skip"/);assert.match(f,/apresFilm/);assert.doesNotMatch(f,/<video|prequel-film\.js/);
});
