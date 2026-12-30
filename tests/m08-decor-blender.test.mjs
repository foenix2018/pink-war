import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readZone} from '../dist/m18-rendu.js';
import {M08_ZONES,M08_PLUIES,m08ZoneAt} from '../dist/m08-decor.js';
import {M08_SOLIDES} from '../dist/m08-solides.js';
import {M08_DEFENSES} from '../dist/m08-defense-layout.js';
import {m08Collisions,m08Sol,m08Navigation} from '../dist/m08-nuit-world.js';
import {createM08Mission} from '../dist/m08-mission.js';
import {ArenaGame} from '../dist/game-logic.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import * as L from '../dist/m08-layout.js';
import {bodyOverlapsHeight,footprintContains,segmentBox} from '../dist/world-collision.js';

const D=new URL('../dist/assets/m08-janus/',import.meta.url),zones=new Map();
for(const nom of ['portes',...M08_ZONES.map(z=>z.id)]){const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D)));zones.set(nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}
const portes=L.DOORS.map(d=>d.id),services=L.janusServiceDoors().map(d=>d.id),sol=L.createTraversal(),O=m08Collisions({open:portes,serviceOpen:services});
const libre=(x,z,r,y=sol.height(x,z))=>!O.some(o=>!o.walkableSurface&&footprintContains(o,x,z,r)&&bodyOverlapsHeight({x,z,elevation:y},o));

test('chaque zone du chapitre 8 est lisible, bornée et livrée avec sa lumière et ses reflets, ordinateur et téléphone',()=>{
 let total=0;const compact=JSON.parse(readFileSync(new URL('textures-iphone.json',D),'utf8'));
 for(const [nom,h] of zones){
  for(const f of ['-lm.webp','-env.webp','-lm-m.pwt.gz','-env-m.pwt.gz'])assert.ok(statSync(new URL(nom+f,D)).size>(f==='-env.webp'?400:1000),nom+f);// reflets presque unis : quelques centaines d’octets suffisent
  assert.ok(h.groups.length&&h.groups.length<=(nom==='portes'?190:150),`${nom} : ${h.groups.length} appels de dessin`);
  for(const g of h.groups){const {position,normal,color}=g.arrays;assert.equal(position.length,g.nv*3);assert.equal(normal.length,g.nv*3);assert.equal(color.length,g.nv*3);assert.ok(g.index.every(i=>i<g.nv)&&position.every(Number.isFinite),nom);total+=g.ni/3;}
 }
 assert.ok(Object.keys(compact).length>20);assert.ok(total<2_200_000,`${total} triangles`);
});
test('toutes les portes du complexe et des tours sont des pièces mobiles livrées',()=>{
 const P=new Set([...zones].flatMap(([,h])=>h.groups.map(g=>g.part).filter(Boolean)));
 for(const id of [...portes,...services])for(const k of ['a','b'])assert.ok(P.has(`${id}-${k}`),`${id}-${k}`);
 for(const a of QUAY_WATCH_ACCESS)assert.ok(P.has(a.door.id),a.door.id);
});
test('chaque point du parcours tombe dans une zone qui se dessine elle-même',()=>{
 const ids=new Set(M08_ZONES.map(z=>z.id)),attendu={entree:'entree',badge:'quaio',noeud:'centre',surveillance:'secu',extraction:'arch','doc-maj':'superv',transmission:'antenne',appel:'exfil'};
 for(const z of M08_ZONES){assert.ok(z.voit.includes(z.id),z.id);for(const v of z.voit){const [q,p]=v.split(':');assert.ok(ids.has(q),v);assert.ok(!p||portes.includes(p),v);}}
 assert.equal(m08ZoneAt(L.START.x,L.START.z),'entree');for(const it of L.INTERACTIONS)if(attendu[it.id])assert.equal(m08ZoneAt(it.x,it.z),attendu[it.id],it.id);
 for(const [a,b,c,d] of M08_PLUIES)assert.ok(M08_ZONES.find(z=>z.id===m08ZoneAt((a+b)/2,(c+d)/2)).ciel);
});
test('les ennemis naissent hors des objets et rejoignent le joueur à pied',()=>{
 const G=m08Navigation(O),n=Math.sqrt(G.length),bord=-(n-1),ix=(x,z)=>Math.round((z-bord)/2)*n+Math.round((x-bord)/2),vu=new Uint8Array(G.length);
 const q=[ix(-25,85)];vu[q[0]]=1;for(let r=0;r<q.length;r++)for(const m of [q[r]-1,q[r]+1,q[r]-n,q[r]+n])if(m>=0&&m<G.length&&!G[m]&&!vu[m]){vu[m]=1;q.push(m);}
 const relie=(x,z)=>{const i=ix(x,z);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(vu[i+a*n+b])return true;return false;};
 const tour=(x,z)=>QUAY_WATCH_ACCESS.some(a=>Math.abs(x-a.p.x)<3&&Math.abs(z-a.p.z)<3);let nb=0;
 for(const [nom,e] of Object.entries(L.ENCOUNTERS))for(const u of e.units)for(const {x,z} of [u,...(u.patrolRoute?.points||u.patrolRoute||[])].filter(p=>Number.isFinite(p?.x))){if(tour(x,z))continue;nb++;assert.ok(libre(x,z,.36),`${nom} : ${x}, ${z} dans un objet`);assert.ok(relie(x,z),`${nom} : ${x}, ${z} isolé`);}
 assert.ok(nb>40);for(const s of L.SUPPLIES)assert.ok(libre(s.x,s.z,.3,s.y),`ravitaillement ${s.x}, ${s.z}`);
 for(const s of L.STAGES)assert.ok(libre(s.checkpoint.x,s.checkpoint.z,.36),'reprise '+s.id);
 for(const r of [...Object.values(L.JANUS_REINFORCEMENT_INGRESS),L.JANUS_DOCK_TRUCK_INGRESS])for(const [x,z] of r.points)assert.ok(libre(x,z,.3),`arrivée ${x}, ${z}`);
});
test('chaque objectif et chaque document a un emplacement libre à portée de main',()=>{
 for(const p of L.INTERACTIONS){let ok=false;const h=p.y||sol.height(p.x,p.z);
  for(let a=0;a<6.3&&!ok;a+=.25)for(const r of [0,.4,.8,1.2,1.6]){const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(Math.abs(sol.height(x,z,0,h+.3)-h)<.35&&libre(x,z,.33,h)){ok=true;break;}}
  assert.ok(ok,`${p.id} : aucun appui libre`);}
 assert.equal(m08Sol({x:-40,z:39,elevation:5}),'metal');assert.equal(m08Sol({x:-40,z:39,elevation:0}),'concrete');
});
test('les réseaux ORDRE voient leur zone : appareils dégagés, au moins une caméra et une tourelle par réseau',()=>{
 assert.equal(M08_DEFENSES.length,8);
 for(const net of M08_DEFENSES){
  assert.ok(net.units.some(u=>u.id==='turret')&&net.units.some(u=>u.id!=='turret'),net.id);
  for(const u of net.units){
   const autres=O.filter(o=>o.kind!=='ordre-defense-base'&&!o.walkableSurface&&(o.y||0)<u.y+u.height&&(o.y||0)+o.height>u.y+.12&&Math.abs(o.x-u.x)<o.hx+.42&&Math.abs(o.z-u.z)<o.hz+.42);
   assert.deepEqual(autres.map(o=>o.kind),[],`${u.name} encombré`);
   const oeil={x:u.x+Math.sin(u.yaw)*.8,y:u.y+1.25,z:u.z+Math.cos(u.yaw)*.8},but={x:u.x+Math.sin(u.yaw)*5,y:u.y+1.1,z:u.z+Math.cos(u.yaw)*5};
   assert.ok(!O.some(o=>o.kind!=='ordre-defense-base'&&(o.shotParts||[o]).some(q=>segmentBox(oeil,but,q)!==null)),`${u.name} : vue bouchée`);
  }
 }
});
test('la mission se joue du début à la fin sur les collisions du décor visible, pour les deux héros',()=>{
 for(const hero of ['ghju','lylu']){
  const base=m08Collisions(),t=L.createTraversal();t.navigation={rasterizeSolid:m08Navigation};
  const game=new ArenaGame(base,()=>.4,t,hero);game.configureWeaponAccess({mode:'campaign',level:8});game.campaignArrivalPolicy=true;const ouvertes=new Set();let fin=false;
  const m=createM08Mission({game,characterId:hero,baseCollisions:base,hooks:{setDoor:(id,on)=>on&&ouvertes.add(id),finish(){fin=true;}}});m.start();
  const va=(x,z,y=t.height(x,z))=>Object.assign(game.player,{x,z,elevation:y,grounded:true,hp:100}),temps=s=>{for(let i=0;i<s*4;i++){game.time+=.25;game.enemies=[];m.update(.25);}};
  const etapes=[()=>va(30,75),'badge',()=>va(-30,50),'atelier',()=>va(14,-4),'noeud','surveillance','extraction',()=>va(30,-48),()=>va(55,-66),'doc-maj','doc-kessler',()=>va(78,-68),'transmission','appel',()=>va(L.LIFT.x,L.LIFT.z)];
  for(const e of etapes){if(typeof e==='string'){const i=L.INTERACTIONS.find(q=>q.id===e);va(i.x,i.z,i.y||undefined);temps(1);m.interact();}else e();temps(/noeud|extraction|transmission|appel/.test(e)?75:4);}
  assert.ok(m.completed||fin,`${hero} : arrêt à l'étape ${m.stageId}`);for(const id of portes)assert.ok(ouvertes.has(id),id);
 }
});
test('la page du chapitre 8 emploie le décor Blender, ses collisions et la règle de fluidité',()=>{
 assert.ok(M08_SOLIDES.length>700);for(const [x,z,w,d,h] of M08_SOLIDES)assert.ok(w>0&&d>0&&h>0&&Number.isFinite(x+z));
 const js=readFileSync(new URL('../dist/niveau8.js',import.meta.url),'utf8');
 for(const n of ['createM08Decor','m08Collisions','createM18Defenses','createLevelFluidity','createGraphicsRecovery','createLightBudget'])assert.match(js,new RegExp(n));assert.doesNotMatch(js,/createM08Art/);
});
