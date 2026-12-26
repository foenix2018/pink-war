import test from 'node:test';import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {PLANS,DUREES,FONDUS,TEXTES,SONS,lampes,tram,camera,champ,planA,noirA,texteA,DISJONCTEUR,ALLUMAGE,ACCEPTE,TRAM_DEPART} from '../dist/epilogue-scenario.js';
import {ROLES,CORPS,SOLEILS} from '../dist/epilogue-actes.js';
import {ACTES,TITRE} from '../dist/m20-film-controller.js';
import {MORNING_LINES,MORNING_DURATION} from '../dist/m20-first-morning.js';
import {scoreFor} from '../dist/score-catalogue.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),la=f=>existsSync(new URL('../dist/'+f,import.meta.url));

test('le film enchaîne rue, refuge, toit, matin, titre, puis la scène après générique',()=>{
 assert.deepEqual(ACTES,['rue','refuge','toit','matin','titre','pixels','chamber']);
 const total=DUREES.rue+DUREES.refuge+MORNING_DURATION+DUREES.matin+TITRE;assert.ok(total>180&&total<260,'durée '+total);
 for(const [acte,plans] of Object.entries(PLANS)){assert.equal(plans[0].at,0);plans.forEach((p,i)=>{assert.ok(p.fin>p.at+4,p.nom+' trop court');if(i)assert.equal(p.at,plans[i-1].fin,acte+' : trou avant '+p.nom);});assert.equal(noirA(acte,0),1);assert.equal(noirA(acte,DUREES[acte]),1);}
});
test('les six répliques de GHJU et LYLU sont intactes',()=>{
 assert.deepEqual(MORNING_LINES.map(l=>l.who+' '+l.text),['LYLU Tu crois qu’elles ont eu peur ?','GHJU Oui.','LYLU Alors pourquoi elles l’ont fait ?','GHJU Parce qu’elles nous aimaient davantage qu’elles n’avaient peur.','LYLU J’aurais juste voulu leur dire merci une dernière fois.','GHJU Peut-être qu’elles nous ont entendus.']);
});
test('chaque texte a le temps d’être lu, hors du noir, jamais deux à la fois',()=>{
 for(const [acte,L] of Object.entries(TEXTES))L.forEach((l,i)=>{assert.ok((l.to-l.at)*17>=l.texte.length,l.texte);assert.ok(l.to<=DUREES[acte]);if(i)assert.ok(l.at>=L[i-1].to);if(!l.carton){assert.ok(noirA(acte,(l.at+l.to)/2)<.05,l.texte);assert.ok(['MARA VOSS · RADIO VESPER','GAB-1 · MESSAGE ENREGISTRÉ'].includes(l.qui),l.qui);}});
 assert.match(texteA('matin',66).texte,/Bonjour, Vesper/);
});
test('la lumière revient après le geste, le bouton avant l’écran, le tram après son départ',()=>{
 assert.ok(ALLUMAGE>DISJONCTEUR);assert.equal(lampes(ALLUMAGE-.01),0);assert.equal(lampes(ALLUMAGE+2),1);assert.ok(ACCEPTE<PLANS.matin[0].fin);
 assert.equal(tram(TRAM_DEPART),0);let z=0;for(let t=TRAM_DEPART;t<40;t+=.1){assert.ok(tram(t)>=z&&tram(t)-z<.56);z=tram(t);}
});
test('chaque son existe dans le jeu et son repère tombe dans l’acte',()=>{
 const code=lire('m20-film-controller.js'),noms=Object.fromEntries([...code.matchAll(/(\w+):\{file:'([^']+)'/g)].map(m=>[m[1],m[2]]));
 for(const f of Object.values(noms))assert.ok(la(f),f);
 for(const [acte,L] of Object.entries(SONS))for(const s of L){assert.ok(noms[s.nom],s.nom);assert.ok(s.at>=0&&s.at<DUREES[acte]);}
 for(const f of JSON.parse(lire('audio/cc0-epilogue/manifest.json'))){assert.match(f.license,/CC0/);assert.ok(la('audio/cc0-epilogue/'+f.file));}
 assert.match(scoreFor(20,{finale:true,mode:'epilogue'}).url,/titanium-hearts-at-dawn/);assert.ok(la(scoreFor(20,{mode:'epilogue'}).url.slice(2)));
});
test('la caméra ne saute pas à l’intérieur d’un plan, en paysage comme en portrait',()=>{
 for(const acte of Object.keys(PLANS))for(const aspect of [2.16,1.78,.46]){let a=null;for(let t=0;t<DUREES[acte];t+=.05){const c=camera(acte,t,aspect);assert.ok([...c.eye,...c.target,c.fov].every(Number.isFinite));assert.ok(c.fov>=20&&c.fov<=82);if(a&&a.plan===c.plan)assert.ok(Math.hypot(...c.eye.map((v,i)=>v-a.eye[i]))<.35,acte+' '+c.plan+' '+t.toFixed(2));a=c;}}
 assert.ok(champ(44,.46)>champ(44,1.78));
});
test('aucun habitant n’en traverse un autre, ni ne passe devant le tram en marche',()=>{
 for(const acte of ['rue','matin'])for(let t=0;t<DUREES[acte];t+=.1){
  const L=Object.entries(ROLES[acte]).map(([id,f])=>[id,f(t)]).filter(([,r])=>r&&!r.hors);
  for(const [id,r] of L)assert.ok([r.x,r.z,r.yaw].every(Number.isFinite),id+' '+t);
  for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const d=Math.hypot(L[i][1].x-L[j][1].x,L[i][1].z-L[j][1].z);assert.ok(d>.42,`${acte} ${t.toFixed(1)} s : ${L[i][0]} / ${L[j][0]} à ${d.toFixed(2)} m`);}
  if(acte==='matin'&&planA(acte,t).nom==='tram')for(const [id,r] of L)if(!r.assis){const z=tram(t);assert.ok(Math.abs(r.x)>1.75||r.z<-20+z||r.z>-5+z+2.5,id+' devant le tram à '+t.toFixed(1));}
 }
});
test('corps, décors, ciels et images sont livrés, en version ordinateur et téléphone',()=>{
 for(const id of CORPS){assert.ok(la(`assets/humans/${id}.glb`),id);assert.ok(la(`assets/humans/lite/${id}.glb`),'lite '+id);}
 for(const z of ['rue','toit','vesper','jour'])for(const f of [`${z}.bin.gz`,`${z}-lm.webp`,`${z}-lv.webp`,`${z}-env.webp`])assert.ok(la('assets/epilogue/'+f),f);
 for(const c of ['ciel','ciel-n','ciel-j'])assert.ok(la(`assets/epilogue/${c}.webp`),c);
 for(const s of Object.values(SOLEILS))assert.ok(s[1]>0&&Math.abs(Math.hypot(...s)-1)<.03,'soleil au-dessus de l’horizon');
});
test('le niveau 20 et la page de l’épilogue donnent leur carte graphique au film',()=>{
 assert.match(lire('epilogue-film.js'),/audioCtx,renderer,element/);
 assert.match(lire('m20-film-controller.js'),/renderer\.shadowMap\.enabled=avant\.ombres/);
});
