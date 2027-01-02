import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {GESTES,BUDGET_OCTETS,VOIX_MAX,souffle,sourcesDeVie,foyersDeVoix,ecoute,veilleDArmes,createVieSonore} from '../dist/planque-ambiance.js';
import {allegerVent,sonPartage,VENT_LEGER,NATURE_FILES} from '../dist/nature-audio.js';
import {planRefugeResidents} from '../dist/aegis-resident-clock.js';
import {AEGIS_ROUTINE_RESIDENTS} from '../dist/aegis-refuge-life.js?v=radio-v26';
import {REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {refugeRoom} from '../dist/aegis-refuge-acoustics.js';
const D=new URL('../dist/',import.meta.url),pieceDe=p=>refugeRoom(p,{apartmentV3:true});
const PERIODES=['nuit','petit-dejeuner','matin','dejeuner','sieste','apres-midi','diner','soiree'],PHASES=['quotidien','accueil','reparation','veille'];
const plan=(phase,periode,faits=[])=>sourcesDeVie({phase,periode,faits,pieceDe,habitants:[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,periode).values()]});

test('chaque son existe, est léger et sa licence CC0 est notée',()=>{
 const notes=JSON.parse(readFileSync(new URL('audio/cc0-refuge/manifest.json',D)));let total=0;
 for(const nom of ['murmure','vent',...new Set(Object.values(GESTES).flatMap(g=>g[0]))]){
  const f=new URL('audio/cc0-refuge/'+nom+'.mp3',D);assert.ok(existsSync(f),nom);total+=statSync(f).size;
  const n=notes.find(x=>x.file===nom+'.mp3');assert.match(n?.license||'',/CC0/,nom);assert.match(n.source,/^https:\/\//,nom);
 }
 assert.ok(total<720*1024,'moins de 720 Ko à télécharger en tout : '+total);
});
test('un bruit humain vient toujours d’une personne présente à cet endroit',()=>{
 for(const phase of PHASES)for(const periode of PERIODES){
  const gens=[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,periode).values()];
  for(const s of plan(phase,periode).filter(s=>s.id.startsWith('h-')))assert.ok(gens.some(h=>h.x===s.x&&h.z===s.z),s.id);
 }
 const postes={'cuisine-a':'canteen-operator-a','cuisine-b':'canteen-operator-b',logistique:'logistics-operator',armure:'rd-research-armor',nano:'rd-research-nano',forum:'briefing-officer'};
 const jour=plan('quotidien','matin');
 for(const [id,qui] of Object.entries(postes)){const s=jour.find(s=>s.id===id),p=REFUGE_STAFF.find(p=>p.id===qui);assert.ok(s&&p,id);assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<.1&&Math.abs(s.y-p.y)<.1,id+' à la place de '+qui);assert.equal(s.piece,pieceDe({x:s.x,z:s.z,elevation:s.y}),id);}
});
test('la nuit on dort, aux repas on mange, et la veille de l’île on pose les outils',()=>{
 const de=(l,g)=>l.filter(s=>s.geste===g).length;
 assert.ok(de(plan('quotidien','nuit'),'dort')>=4);assert.equal(de(plan('quotidien','nuit'),'repare')+de(plan('quotidien','nuit'),'soude')+de(plan('quotidien','nuit'),'cuisine'),0);
 assert.ok(de(plan('quotidien','dejeuner'),'repas')>=4);assert.equal(de(plan('quotidien','dejeuner'),'dort'),0);
 assert.equal(foyersDeVoix(plan('quotidien','nuit')).length,0,'aucun murmure dans un refuge endormi');
 assert.ok(foyersDeVoix(plan('quotidien','dejeuner')).some(f=>f.piece==='canteen'&&f.n>=4));
 const faits=Array.from({length:18},(_,i)=>i+1);assert.ok(veilleDArmes(faits)&&!veilleDArmes([...faits,19])&&!veilleDArmes([]));
 const v=plan('reparation','matin',faits);assert.equal(de(v,'repare')-v.filter(s=>s.id.startsWith('h-')&&s.geste==='repare').length+de(v,'soude')+de(v,'reserve'),0);assert.equal(de(v,'guitare'),1);
 assert.equal(de(plan('quotidien','matin'),'classe'),0);assert.equal(de(plan('accueil','matin'),'classe'),1,'les familles accueillies amènent des enfants');
});
test('distance, côté, étage et cloison',()=>{
 const s={x:0,y:-4.6,z:0,piece:'canteen'},p=(x,z,e=-4.6)=>({x,z,elevation:e});
 assert.ok(ecoute(s,p(0,2),0,'canteen',13).niveau>ecoute(s,p(0,8),0,'canteen',13).niveau);assert.equal(ecoute(s,p(0,14),0,'canteen',13),null);
 assert.equal(ecoute(s,p(0,2,0),0,'canteen',13),null,'rien à travers un plancher');
 assert.ok(ecoute(s,p(0,2),0,'cour',13).niveau<ecoute(s,p(0,2),0,'canteen',13).niveau&&ecoute(s,p(0,2),0,'cour',13).filtre<2000);
 assert.ok(ecoute(s,p(-4,0),0,'canteen',13).pan>.5&&ecoute(s,p(4,0),0,'canteen',13).pan<-.5);
});
function banc({secondes={}}={}){
 const vivants=new Set(),demandes=[];let maitre=null;
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;}}),noeud=()=>({connect(){},disconnect(){},gain:param(),pan:param(),frequency:param()});
 const buf=(c,n,r)=>({numberOfChannels:c,length:n,sampleRate:r,duration:n/r,getChannelData:(a=>()=>a)(new Float32Array(n))});
 const ctx={state:'running',currentTime:0,decodeAudioData:async()=>buf(1,24000*13,24000),createGain(){const n=noeud();maitre??=n;return n;},createStereoPanner:noeud,createBiquadFilter:noeud,createBuffer:buf,
  createBufferSource(){const s={...noeud(),playbackRate:param(),start(){vivants.add(s);s.fin=ctx.currentTime+(s.loop?1e9:s.buffer.duration);},stop(){vivants.delete(s);}};return s;}};
 const fetchFile=async u=>{const nom=String(u).match(/([^/]+)\.\w+$/)[1];demandes.push(nom);return {ok:true,arrayBuffer:async()=>nom};};
 const decode=async(_,nom)=>buf(1,24000*(secondes[nom]||(nom==='murmure'?16:nom==='guitare'?11.5:3)),24000);
 let g=7;const hasard=()=>(g=g*16807%2147483647)/2147483647,vie=createVieSonore(ctx,{destination:{},fetchFile,decode,hasard});
 const avance=async(sec,options)=>{let max=0;for(let t=0;t<sec;t+=.1){ctx.currentTime+=.1;for(const s of [...vivants])if(ctx.currentTime>=s.fin){vivants.delete(s);s.onended?.();}vie.update(.1,options);max=Math.max(max,vivants.size);await null;await null;await null;await null;await null;await null;}return max;};
 return {ctx,vie,avance,vivants,demandes,maitre:()=>maitre};
}
test('budget du téléphone : voix, mémoire et rythme',async()=>{
 assert.ok(souffle('rd-grotte')>souffle('canteen',-4.6)&&souffle('canteen',-4.6)>souffle('salon',0)&&souffle('district-street')===0);
 const b=banc();let pic=0,max=0;
 const tour=[[18,22,-4.6,'canteen'],[0,30,-4.6,'cour'],[12,48,-4.6,'resistance-maintenance'],[-9,46,-4.6,'resistance-office'],[72,14,-4.6,'circulation'],[14,26,-9.2,'logistique'],[0,16,0,'district-street'],[-18,33,-4.6,'lounge']];
 for(const periode of ['dejeuner','soiree','nuit','matin']){b.vie.planifier({phase:'reparation',periode,pieceDe,habitants:[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,'reparation',periode).values()]});
  for(const [x,z,elevation,piece] of tour){max=Math.max(max,await b.avance(45,{active:true,player:{x,z,elevation},yaw:0,piece}));pic=Math.max(pic,b.vie.stats().octets);}}
 const s=b.vie.stats();assert.ok(max<=VOIX_MAX,'voix : '+max);assert.ok(pic<=BUDGET_OCTETS&&s.pic<=BUDGET_OCTETS+1.2*1048576,'mémoire : '+pic+' / '+s.pic);
 const duree=4*8*45;assert.ok(s.joues>duree/16&&s.joues<duree/5,'rythme : '+s.joues+' bruits en '+duree+' s');
 b.vie.dispose();assert.equal(b.vivants.size,0);assert.equal(b.vie.stats().octets,0);
});
test('rien pendant l’alerte ou la pause, retrait quand on parle, mémoire rendue dehors',async()=>{
 const b=banc(),ici={active:true,player:{x:18,z:22,elevation:-4.6},yaw:0,piece:'canteen'};
 b.vie.planifier({periode:'dejeuner',pieceDe,habitants:[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,'quotidien','dejeuner').values()]});
 await b.avance(20,ici);const plein=b.maitre().gain.value,n=b.vie.stats().joues;assert.ok(n>0&&plein>0);
 await b.avance(30,{...ici,retrait:.3});assert.ok(b.maitre().gain.value<plein*.4);assert.equal(b.vie.stats().joues,n,'aucun bruit sur une voix');
 await b.avance(20,{...ici,retrait:0});assert.equal(b.maitre().gain.value,0);await b.avance(5,{...ici,active:false});assert.equal(b.maitre().gain.value,0);
 b.vie.vider();assert.equal(b.vie.stats().octets,0);await b.avance(20,ici);assert.ok(b.vie.stats().joues>n,'la vie reprend au retour');b.vie.dispose();
});
test('le vent du refuge est la boucle légère, celui des niveaux ne change pas',async()=>{
 const vus=[],ctx=()=>({decodeAudioData:async()=>({numberOfChannels:1,length:100,sampleRate:20,duration:5,getChannelData:()=>new Float32Array(100)}),createBuffer:(c,l,r)=>({numberOfChannels:c,length:l,sampleRate:r,getChannelData:()=>new Float32Array(l)})}),f=async u=>{vus.push(String(u));return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};};
 const a=ctx(),b=ctx();allegerVent(a);await sonPartage(a,NATURE_FILES.wind,f);await sonPartage(b,NATURE_FILES.wind,f);
 assert.ok(vus[0].endsWith(VENT_LEGER.slice(1)));assert.ok(vus[1].endsWith('amb_wind.ogg'));
 const p=readFileSync(new URL('planque.js',D),'utf8');assert.ok(p.indexOf('allegerVent(refugeContext)')<p.indexOf('refugeAudio=createAmbience('));
 assert.match(p,/updateRefugeAudio\(0,false,cameraYaw,false\);vieSonore\?\.vider\(\)/);assert.match(p,/retrait=alerte\?0:/);
});
