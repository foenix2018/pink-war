import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readZone} from '../dist/m18-rendu.js';
import {M03_ZONES,M03_PIECES,M03_OBJETS,m03ZoneAt} from '../dist/m03-decor.js';
import {M03_SOLIDES} from '../dist/m03-solides.js';
import {M03_DEFENSES} from '../dist/m03-defense-layout.js';
import {sectorObstacles,sectorTraversal,m03Surfaces,m03SolNuit} from '../dist/m03-nuit-world.js';
import {reconstructionOpening as L} from '../dist/m03-reconstruction-layout.js';
import {bodyOverlapsHeight,footprintContains,segmentBox} from '../dist/world-collision.js';

const D=new URL('../dist/assets/m03-nuit/',import.meta.url),zones=new Map();
for(const nom of ['ville',...M03_ZONES.map(z=>z.id)]){const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D)));zones.set(nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}
const ouvert=['cellule','barriere','remorque'],sol=sectorTraversal(),O=[...sectorObstacles(),...L.extraObstacles({open:ouvert}),...L.CHECKPOINT_POSTS];
const libre=(x,z,r,y=sol.height(x,z))=>!O.some(o=>!o.walkableSurface&&footprintContains(o,x,z,r)&&bodyOverlapsHeight({x,z,elevation:y},o));

test('chaque secteur du chapitre 3 est lisible, borné et livré avec sa lumière et ses reflets, ordinateur et téléphone',()=>{
 let total=0;const compact=JSON.parse(readFileSync(new URL('textures-iphone.json',D),'utf8'));
 for(const [nom,h] of zones){
  for(const f of ['-lm.webp','-env.webp','-lm-m.pwt.gz','-env-m.pwt.gz'])assert.ok(statSync(new URL(nom+f,D)).size>1000,nom+f);
  assert.ok(h.groups.length&&h.groups.length<=110,`${nom} : ${h.groups.length} appels de dessin`);
  for(const g of h.groups){const {position,normal,color}=g.arrays;assert.equal(position.length,g.nv*3);assert.equal(normal.length,g.nv*3);assert.equal(color.length,g.nv*3);assert.ok(g.index.every(i=>i<g.nv)&&position.every(Number.isFinite),nom);total+=g.ni/3;}
 }
 assert.ok(Object.keys(compact).length>20);assert.ok(total<1_300_000,`${total} triangles`);
});
test('les pièces mobiles et les objets du scénario sont tous livrés avec leur secteur',()=>{
 for(const [nom,liste] of Object.entries(M03_PIECES))for(const [zone,piece] of liste)assert.ok(zones.get(zone).groups.some(g=>g.part===piece),`${nom} : ${zone}/${piece}`);
 for(const [nom,[zone,piece]] of Object.entries(M03_OBJETS))assert.ok(zones.get(zone).groups.some(g=>g.part===piece),`${nom} : ${zone}/${piece}`);
});
test('l’ambulance roule de l’annexe au quai sans toucher un seul objet du décor',()=>{
 const P=L.VAN_PATH,{halfWidth:W,halfLength:H,height,speed}=L.VAN,touches=new Set();let {x,z}=P[0],yaw=Math.atan2(-(P[1].x-x),-(P[1].z-z));
 for(const b of P.slice(1))for(let g=0;g<4000;g++){
  const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);if(d<.05)break;const pas=Math.min(d,speed/30),u=Math.atan2(-dx,-dz)-yaw,v=Math.atan2(Math.sin(u),Math.cos(u));
  yaw+=Math.max(-1.4/30,Math.min(1.4/30,v));x+=dx/d*pas;z+=dz/d*pas;const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),hx=c*W+s*H,hz=c*H+s*W;
  for(const o of O)if(!o.walkableSurface&&(o.y||0)<height&&(o.y||0)+o.height>.3&&Math.abs(x-o.x)<o.hx+hx&&Math.abs(z-o.z)<o.hz+hz)touches.add(`${o.kind} vers ${x.toFixed(1)}, ${z.toFixed(1)}`);
 }
 assert.deepEqual([...touches],[]);assert.ok(Math.hypot(x-P.at(-1).x,z-P.at(-1).z)<.1);
});
// Grille des ennemis : ce qui est relié à l'avenue, tous passages ouverts.
const N=sol.navigation,G=N.rasterizeSolid(O,{edge:N.edge,size:N.size}),ix=(x,z)=>Math.round((z-N.edge)/2)*N.size+Math.round((x-N.edge)/2),vu=new Uint8Array(G.length);
{const q=[ix(0,-60)];vu[q[0]]=1;for(let r=0;r<q.length;r++)for(const n of [q[r]-1,q[r]+1,q[r]-N.size,q[r]+N.size])if(!G[n]&&!vu[n]){vu[n]=1;q.push(n);}}
const relie=(x,z)=>{const i=ix(x,z);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(vu[i+a*N.size+b])return true;return false;};
test('les ennemis naissent hors des objets et rejoignent le joueur à pied, quais de la gare compris',()=>{
 const points=v=>Array.isArray(v)?v.flatMap(points):v&&typeof v==='object'?(Number.isFinite(v.x)&&Number.isFinite(v.z)?[v,...points(v.patrolRoute?.points||v.patrolRoute||[])]:Object.values(v).flatMap(points)):[];
 let n=0;for(const [nom,e] of Object.entries(L.ENCOUNTERS))for(const {x,z} of points(e)){n++;assert.ok(libre(x,z,.36),`${nom} : ${x}, ${z} dans un objet`);assert.ok(relie(x,z),`${nom} : ${x}, ${z} isolé`);}
 assert.ok(n>80);
 // Dessus d'un quai, on ne traverse pas le bord vers la voie ; par le plan incliné, on passe.
 assert.ok(!libre(3.2,-180,.3,0)&&!libre(-2,-200,.3,0),'le massif du quai arrête un corps venu de la voie');
 assert.ok(vu[ix(0,-172)]&&G[ix(4,-176)],'accès par la rampe, bord fermé');
});
test('chaque objectif de la mission a un emplacement libre à portée de main et un sol sous les pieds',()=>{
 for(const [nom,p] of Object.entries(L.INTERACTIONS)){
  if(!Number.isFinite(p?.x))continue;let ok=false;const h=p.y||sol.height(p.x,p.z);
  for(let a=0;a<6.3&&!ok;a+=.25)for(const r of [0,.4,.8,1.2,1.6]){const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(Math.abs(sol.height(x,z,0,h+.3)-h)<.35&&libre(x,z,.33,h)){ok=true;break;}}
  assert.ok(ok,`${nom} : aucun appui libre`);
 }
 assert.equal(m03SolNuit({x:0,z:-60}),'tarmac');assert.equal(m03SolNuit({x:0,z:-180,elevation:.96}),'concrete');assert.ok(m03Surfaces(0,-180).some(s=>s.id==='quai-central'));
});
test('les réseaux ORDRE voient leur zone : appareils dégagés, au moins une caméra et une tourelle par réseau',()=>{
 for(const net of M03_DEFENSES){
  assert.ok(net.units.some(u=>u.id==='turret')&&net.units.some(u=>u.id!=='turret'),net.id);
  for(const u of net.units){
   const autres=O.filter(o=>o.kind!=='ordre-defense-base'&&!o.quai&&(o.y||0)<u.y+u.height&&(o.y||0)+o.height>u.y+.12&&Math.abs(o.x-u.x)<o.hx+.42&&Math.abs(o.z-u.z)<o.hz+.42);
   assert.deepEqual(autres.map(o=>o.kind),[],`${u.name} encombré`);
   const oeil={x:u.x+Math.sin(u.yaw)*.8,y:u.y+1.25,z:u.z+Math.cos(u.yaw)*.8},but={x:u.x+Math.sin(u.yaw)*5,y:u.y+1.1,z:u.z+Math.cos(u.yaw)*5};
   assert.ok(!O.some(o=>o.kind!=='ordre-defense-base'&&(o.shotParts||[o]).some(q=>segmentBox(oeil,but,q)!==null)),`${u.name} : vue bouchée`);
  }
 }
});
test('les collisions viennent du décor visible',()=>{
 assert.ok(M03_SOLIDES.length>900);for(const [x,z,w,d,h] of M03_SOLIDES)assert.ok(w>0&&d>0&&h>0&&Number.isFinite(x+z));
 const js=readFileSync(new URL('../dist/niveau3.js',import.meta.url),'utf8');assert.match(js,/createM03Decor/);assert.match(js,/createM18Defenses/);
 for(const q of M03_ZONES)assert.equal(m03ZoneAt((q.x1+q.x2)/2,(q.z1+q.z2)/2)===undefined,false,q.id);
});
