import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {refugeReliefVisible} from '../dist/refuge-valley-view.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {HANGAR_ACCESS,createHangarTrip,readHangarTrip,hangarReturnURL,readHangarReturn} from '../dist/aegis-hangar-passage.js';
import {rdPoint,CHASSE_COLLIDERS,RD_PARK} from '../dist/aegis-rd-layout.js';
import {rdRefugeIsolated} from '../dist/aegis-rd-refuge-links.js';
import {installT01} from '../dist/aegis-t01.js';
import {hangarColliders} from '../dist/goeland-hangar.js';
import {creerTerrainSortie,creerPorte,limiterShaheen,PLACE,gare,PORTE} from '../dist/sortie-terrain.js';
import {creerShaheenArcade,local} from '../dist/shaheen-arcade.js';
import {engager,guiderChasse} from '../dist/shaheen-c-guidage.js';

const postes=HANGAR_ACCESS.filter(s=>s.hangarVehicle==='chasse');
test('B03 · l’ouverture du hall relie le sas aux deux flancs du cockpit avec les trois véhicules garés',()=>{
 const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),tr=createRefugeTraversal();
 l.colliders=l.colliders.filter(c=>c.id!=='rd-hangar-cradle').concat(hangarColliders(),CHASSE_COLLIDERS);installT01(l);
 const nav=createHideoutNavigation(l),centre=rdPoint(RD_PARK.chasse.x,RD_PARK.chasse.z),seuil=rdPoint(-16,65.35);
 assert.equal(postes.length,2);
 assert.ok(nav.free(seuil.x,seuil.z,seuil.y));
 assert.equal(nav.free(centre.x,centre.z,centre.y),false);
 for(const s of postes){
  assert.ok(nav.free(s.x,s.z,s.y));assert.ok(nav.inRoom(s,'rd-b03'));assert.ok(tr.canWalk(s.x,s.z,.27,s));
  assert.ok(nav.path(rdPoint(0,34),s)?.length);assert.ok(nav.path(s,rdPoint(0,34))?.length);
  assert.ok(rdRefugeIsolated(s,rdPoint(-19,66,1.56),false,{a:{open:0}}));
 }
});
test('B03 · le repli en deux pages conserve le chasseur, la tenue et la personne',()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},hero='lylu';
 const depart={kind:'chasse',hero,suit:7,gate:{sas:true},token:'b03-trajet'};
 assert.equal(createHangarTrip(storage,{...depart,player:HANGAR_ACCESS[0]}),null);
 const trajet=createHangarTrip(storage,{...depart,player:postes[1]}),params=url=>new URL(url,'https://pink-war.vercel.app/').searchParams;
 const p=params(trajet.url);assert.equal(p.get('appareil'),'chasse');assert.equal(p.get('suit'),'7');
 assert.equal(readHangarTrip(storage,p,hero,'shaheen'),null);
 assert.equal(readHangarTrip(storage,p,hero,'chasse').kind,'chasse');
 assert.equal(readHangarReturn(storage,params(hangarReturnURL(trajet)),hero).kind,'chasse');
});
function sortie(dt){
 const p=PLACE.chasse,porte=creerPorte('chasse');
 let e;
 const terrain=creerTerrainSortie('chasse',porte,()=>e?.y??0);
 const jeu=creerShaheenArcade(terrain,{...p,chasse:true});e=jeu.e;
 function avancer(inp={}){
  const before={...e};porte.step(dt,e);jeu.avancer(dt,guiderChasse(e,inp,dt));limiterShaheen(before,e,terrain);
  if(Math.abs(e.z-PORTE.z)<3)assert.equal(porte.etat.open,1);
 }
 function attente(test){
  for(let i=0;i<30/dt&&!test();i++)avancer();
  assert.ok(test(),[e.x,e.z,e.message].join(' '));
 }
 assert.ok(jeu.action());attente(()=>e.mode==='pilote');
 assert.ok(e.moteurs.every(Boolean));assert.equal(jeu.ouvrir('rampe'),false);
 engager(e,p);
 return {p,e,jeu,attente,avancer};
}
for(const dt of [1/60,.05,.09])test('B03 · envol, sas, vallée, retour, pose et descente à '+Math.round(1/dt)+' Hz',()=>{
 const {p,e,jeu,attente}=sortie(dt);
 attente(()=>!e.guideC);
 assert.equal(e.phase,'vol');assert.ok(e.z>10&&Math.abs(e.x-PORTE.x)<.3);assert.equal(jeu.action(),false);
 engager(e,p);attente(()=>!e.guideC);
 assert.ok(gare('chasse',e));assert.ok(jeu.action());attente(()=>e.mode==='pied');
 assert.ok(Math.abs(local(e,e.pied).x)>2.7);assert.equal(e.ouvrants.cabine,1);
});
test('B03 · la commande manuelle rend la main sans déplacer artificiellement le chasseur',()=>{
 const {e,attente,avancer}=sortie(.05);attente(()=>e.phase==='vol'&&e.y>1);
 const x=e.x;avancer({x:.9});assert.equal(e.guideC,null);assert.ok(Math.abs(e.x-x)<.4);
});
test('B03 · les exports Blender embarquent l’ombre amovible, les cibles et les deux canons',()=>{
 for(const [f,noms]of [['aile-chasse',['B03_Ombre']],['cible-air',[]],['cible-sol',[]],['shaheen-c',['Canon_G','Canon_D','Emetteur_G','Emetteur_D','Regard','Ecran_Radar','Ecran_Armes','Ecran_Vol']]]){
  const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/'+f+'.glb.gz',import.meta.url)));
  const glb=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  assert.ok(glb.meshes.length>2);for(const n of noms)assert.ok(glb.nodes.some(o=>o.name===n),n);
 }
});
test('B03 · le relief de survol reste hors de la baie fermée et revient au-dessus du toit',()=>{
 const drone={view:'drone',direction:{x:.36,y:-.19,z:.91}};
 for(const x of [-16,-23,-29]){
  assert.equal(refugeReliefVisible({...drone,eye:rdPoint(x,65,2.7)}),false);
  assert.equal(refugeReliefVisible({...drone,eye:rdPoint(x,65,12)}),true);
 }
});
