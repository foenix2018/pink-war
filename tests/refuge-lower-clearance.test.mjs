import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {REFUGE_STATIONS,REFUGE_ARRIVAL,REFUGE_STRUCTURE,createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
const pieces=['centre','ouest','est','command','clinique','biblio','dortoir','refectoire','repos','rue','coursives','terrasse','cour','grotte','couloir','armes','quai','services'];
function actualLayout(){
 const world=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],world);extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);
 world.colliders=world.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));
 return world;
}
const point=(x,z,y)=>({x,z,elevation:y,y});
const segments=[
 ['cour / pied de l’escalier',point(4.2,29.8,-4.6),point(4.2,32.0,-4.6)],
 ['couloir inférieur / rive du lac',point(-23,38.8,-9.2),point(-23,40.45,-9.2)],
 ['armurerie / passage avant ouest',point(-9.6,30.3,-9.2),point(-9.6,31.95,-9.2)],
 ['armurerie / passage avant est',point(-4.6,30.25,-9.2),point(-4.6,31.95,-9.2)],
 ['sas de départ / côté ouest',point(21.65,23.6,-9.2),point(21.65,21.65,-9.2)]
];
function session(world,hero){
 const doors=createHideoutDoorState(world),game=new ArenaGame([...world.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
 game.inHideout=true;game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=Infinity;return {game,doors};
}
function walkNode(game,doors,node,{flat=false}={}){
 const p=game.player,start=p.elevation;
 for(let f=0;f<2500;f++){
  const dx=node.x-p.x,dz=node.z-p.z,d=Math.hypot(dx,dz);if(d<.19)return f;
  const yaw=-Math.atan2(dx,-dz);doors.update(1/60,p,{moving:true});
  // No jump or mantle input: the path must be usable by ordinary walking.
  game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw,jump:false,jumpPressed:false});
  assert.ok(p.elevation>=-9.2-.04,'fall into lake or void');
  if(flat)assert.ok(Math.abs(start-p.elevation)<.06,`unexpected climb ${p.elevation} from ${start}`);
 }
 assert.fail(`Blocked: ${JSON.stringify(node)} actual ${p.x},${p.z},${p.elevation}`);
}
for(const [label,a,b] of segments)test(label+' : direct, in both directions, for GHJU and LYLU',()=>{
 const world=actualLayout(),nav=createHideoutNavigation(world);
 assert.ok(nav.clear(a,b),'1.1 m wide walkable lane should be continuous');
 for(const hero of ['ghju','lylu']){
  const {game,doors}=session(world,hero);Object.assign(game.player,a,{grounded:true,verticalSpeed:0});
  walkNode(game,doors,b,{flat:true});walkNode(game,doors,a,{flat:true});
 }
});
test('baked lower floor: visit all five stations on foot, then ascend the original stair without changing floors early',()=>{
 const world=actualLayout(),nav=createHideoutNavigation(world);
 for(const hero of ['ghju','lylu']){
  const {game,doors}=session(world,hero),p=game.player;Object.assign(p,REFUGE_ARRIVAL,{grounded:true,verticalSpeed:0});
  const travel=to=>{const route=nav.path(p,to);assert.ok(route?.length,`No path to ${to.id??'landing'}`);for(const node of route)walkNode(game,doors,node);
   assert.ok(Math.abs(p.elevation-(to.elevation??to.y))<.25,'Wrong deck');};
  for(const s of REFUGE_STATIONS.filter(s=>s.y===-9.2)){travel(s);travel(REFUGE_ARRIVAL);}
  travel(point(23.8,49.9,-9.2));travel(point(21.7,36.4,-4.6));travel(point(6.5,29.7,-4.6));
 }
});
test('the west edge collision protects the entire original low landing without blocking its stair midpoint',()=>{
 const rail=REFUGE_STRUCTURE.find(x=>x.id==='palier-west');assert.ok(rail);
 assert.ok(rail.z-rail.d/2<=41.51&&rail.z+rail.d/2>=50.69);assert.equal(rail.y,-9.2);
 const world=actualLayout(),nav=createHideoutNavigation(world);assert.ok(nav.free(21.83,49.86,-9.2));assert.ok(nav.free(23.8,49.9,-9.2));
 assert.equal(nav.free(19.4,48,-9.2),false,'open lake edge');
});
import {decorAssetURL} from '../dist/m18-rendu.js';
test('only the affected rooms refresh their baked geometry and desktop/mobile lightmaps',()=>{
 const root=new URL('https://pink-wars.test/assets/planque/');
 for(const zone of ['cour','couloir','armes','quai','centre','ouest','rue'])for(const ext of ['.bin.gz','-lm.webp','-lm-m.webp','-lm-m.pwt.gz'])assert.equal(decorAssetURL(zone+ext,root).searchParams.get('v'),zone==='cour'?'refuge-repos-3':'refuge-circulation-2');
 assert.equal(decorAssetURL('repos.bin.gz',root).search,'');assert.equal(decorAssetURL('cour-env.webp',root).search,'');assert.equal(decorAssetURL('cour.bin.gz',new URL('https://pink-wars.test/assets/m18/')).search,'');
});
import {gunzipSync} from 'node:zlib';
import {lireVisibilite} from '../dist/decor-visible.js';
import {PLANQUE_ZONES} from '../dist/planque-decor.js';
test('the compact iPhone visibility grid retains the new guard from adjacent low landing viewpoints',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/planque/visible.bin.gz',import.meta.url)));
 const v=lireVisibilite(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),i=PLANQUE_ZONES.findIndex(q=>q.id==='couloir');
 for(let z=45;z<=50.5;z+=.5)for(const x of [20.7,21.7,22.7,23.7,24.7]){
  const view=v.depuis(x,-7.55,z,i);
  assert.ok(view===null||v.vu(view,v.casesBoite({x:19.8,y:-9.2,z:z-.3},{x:19.96,y:-8.05,z:z+.3})),`hidden guard near ${x}/${z}`);
 }
});
import {readZone} from '../dist/m18-rendu.js';
test('the published-format Blender geometry has a continuous real top tube along the entire 5.80 m repaired edge',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/planque/couloir.bin.gz',import.meta.url)));
 const zone=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),intervals=[];
 for(const g of zone.groups){const p=g.arrays.position,i=g.index;
  for(let k=0;k<i.length;k+=3){const v=[i[k]*3,i[k+1]*3,i[k+2]*3];
   if(v.every(a=>Math.abs(p[a]-19.88)<.075&&p[a+1]>-8.166&&p[a+1]<-8.075&&p[a+2]>=44.89&&p[a+2]<=50.71)){
    intervals.push([Math.min(...v.map(a=>p[a+2])),Math.max(...v.map(a=>p[a+2]))]);
   }
  }
 }
 for(let z=44.91;z<50.70;z+=.02)assert.ok(intervals.some(([a,b])=>a<=z&&z<=b),`Missing visual rail at z=${z.toFixed(2)}`);
});


test('salle de repos : les deux côtés du seuil restent libres sans saut pour les deux héros',()=>{
 const world=actualLayout();
 for(const hero of ['ghju','lylu'])for(const x of [-19.25,-17.75]){
  const {game,doors}=session(world,hero),a=point(x,25.65,-4.6),b=point(x,27.4,-4.6);
  Object.assign(game.player,a,{grounded:true,verticalSpeed:0});walkNode(game,doors,b,{flat:true});walkNode(game,doors,a,{flat:true});
 }
});
