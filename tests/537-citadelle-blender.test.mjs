import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CITADELLE_ZONES,CITADELLE_SAS,citadelleZoneAt,citadelleVoit} from '../dist/m19-citadelle-decor.js';
import {readZone} from '../dist/m18-rendu.js';
import {PILES,fusionnable} from '../dist/decor-fusion.js';
import {FORGE_PATH,FORGE_CONSOLE,FORGE_EXIT} from '../dist/m19bis-forge-plan.js';
import {BASIN_ROUTE,BASIN_VALVE,BASIN_OUT} from '../dist/m19bis-basin-plan.js';
import {TUNNEL_ROUTE,TUNNEL_PANEL} from '../dist/m19bis-tunnel-plan.js';
import {LIFT_CONTROL,LIFT_END} from '../dist/m19bis-lift-plan.js';
import {DATA_ROUTE,DATA_CONTROL} from '../dist/m19bis-data-plan.js';
import {FACTORY_ROUTE,FACTORY_CONSOLE,FACTORY_EXIT} from '../dist/m19bis-factory-plan.js';
import {THRESHOLD} from '../dist/m19bis-threshold-plan.js';
import {SENTINEL_HALL,HALL_ACTORS} from '../dist/m19bis-sentinel-plan.js';
import {ORDRE_ROOM} from '../dist/m19bis-ordre-plan.js';
import {RAIL_END} from '../dist/m19bis-rail-plan.js';
const D=new URL('../dist/assets/m19-citadelle/',import.meta.url),lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const IDS=[...CITADELLE_ZONES.map(z=>z.id),'sas'],cache=new Map();
const zone=id=>{if(!cache.has(id)){const b=gunzipSync(readFileSync(new URL(id+'.bin.gz',D)));cache.set(id,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}return cache.get(id);};

test('citadelle : les neuf salles et le sas ont leur modèle, leur lumière et leurs textures de téléphone',()=>{
 for(const id of IDS)for(const s of ['.bin.gz','-lm.webp','-lm-m.webp','-env.webp','-lm-m.pwt.gz','-env-m.pwt.gz'])assert.ok(existsSync(new URL(id+s,D)),id+s);
 for(const id of IDS){const h=zone(id);assert.ok(!h.KV,id+' : une seule carte de lumière');for(const g of h.groups)if(g.img)assert.ok(existsSync(new URL(`img-${g.img}.webp`,D))&&existsSync(new URL(`img-${g.img}.pwt.gz`,D)),id+' / image '+g.img);}
});
test('citadelle : toutes les pièces mobiles attendues par la partie existent',()=>{
 const P={forge:['navette',...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>`robot${i}${j}`))],bassin:['herse'],galeries:['vantail','helice0','helice1','helice2','extracteur0','extracteur1'],ascension:['cabine','portillonO','portillonE'],
  cathedrale:[0,1,2,3,4].map(i=>'cristal'+i),usine:['herse',...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>`soudeur${i}${j}`))],seuil:['herse'],hall:['herse'],ordre:['herse']};
 for(const [id,L] of Object.entries(P)){const vus=new Set(zone(id).groups.map(g=>g.part).filter(Boolean));for(const n of L)assert.ok(vus.has(n),id+' / '+n);}
});
test('citadelle : chaque point du parcours appartient à la bonne salle, et sa salle est toujours dessinée',()=>{
 const V=[['forge',[...FORGE_PATH,[RAIL_END.x,RAIL_END.z],[FORGE_CONSOLE.x,FORGE_CONSOLE.z]]],['bassin',[...BASIN_ROUTE.slice(1),[BASIN_VALVE.x,BASIN_VALVE.z],[BASIN_OUT.x,BASIN_OUT.z]]],['galeries',[...TUNNEL_ROUTE.slice(1),[TUNNEL_PANEL.x,TUNNEL_PANEL.z]]],['ascension',[[LIFT_CONTROL.x,LIFT_CONTROL.z],[LIFT_END.x,LIFT_END.z]]],
  ['cathedrale',[...DATA_ROUTE.slice(1),[DATA_CONTROL.x,DATA_CONTROL.z]]],['usine',[...FACTORY_ROUTE.slice(1),[FACTORY_CONSOLE.x,FACTORY_CONSOLE.z],[FACTORY_EXIT.x,FACTORY_EXIT.z]]],['seuil',[[THRESHOLD.start+1,THRESHOLD.z],[THRESHOLD.control.x,THRESHOLD.control.z],[THRESHOLD.landing.x,THRESHOLD.landing.z]]],
  ['hall',[[SENTINEL_HALL.reveal,SENTINEL_HALL.z],...HALL_ACTORS.map(a=>[a.x,a.z]),[SENTINEL_HALL.landing.x,SENTINEL_HALL.landing.z]]],['ordre',[[ORDRE_ROOM.relay.x,ORDRE_ROOM.relay.z],[ORDRE_ROOM.journal.x,ORDRE_ROOM.journal.z]]]];
 for(const [id,L] of V)for(const [x,z] of L)assert.equal(citadelleZoneAt(x,z),id,x+','+z);
 for(const {id} of CITADELLE_ZONES){assert.ok(citadelleVoit(id).includes(id));assert.ok(citadelleVoit(id,{bassin:1,galeries:1,usine:1,seuil:1,hall:1}).length<=4);}
});
test('citadelle : ce qui est derrière une porte fermée n’est pas dessiné, puis apparaît dès qu’elle bouge',()=>{
 assert.ok(!citadelleVoit('bassin').includes('galeries')&&citadelleVoit('bassin',{bassin:.01}).includes('galeries'));
 assert.ok(!citadelleVoit('usine').includes('seuil')&&citadelleVoit('usine',{usine:.01}).includes('seuil'));
 assert.ok(!citadelleVoit('seuil').includes('hall')&&citadelleVoit('seuil',{seuil:.01}).includes('hall'));
 assert.ok(!citadelleVoit('hall').includes('ordre')&&citadelleVoit('hall',{hall:.01}).includes('ordre'));
});
test('citadelle : téléphone, chaque matière photographiée a sa place dans la pile',()=>{
 const photos=/TILE\s*=\s*(?:Object\.freeze\()?\{([^}]*)\}/.exec(lire('m18-rendu.js'))[1],connue=r=>new RegExp(`(^|[,\\s])${r}\\s*:`).test(photos);
 for(const id of IDS)for(const g of zone(id).groups)if(fusionnable(g)){const r=g.role==='peint'?'metal':g.role;if(connue(r))assert.ok(PILES['m19-citadelle'].includes(r),id+' : matière oubliée '+r);}
});
test('citadelle : le départ est derrière une porte fermée, sur un sol libre',()=>{
 const x=RAIL_END.x,z=RAIL_END.z+1.35;for(const o of CITADELLE_SAS)assert.ok(Math.abs(x-o.x)>o.hx+.5||Math.abs(z-o.z)>o.hz+.5,o.id);
 assert.ok(CITADELLE_SAS.some(o=>o.id==='sas-porte'&&o.z>z&&o.z-o.hz-z<4));
});
test('niveau 19 : l’ancien intérieur n’est plus construit, l’extérieur seulement au casque, au studio ou avant la porte',()=>{
 const n=lire('niveau19.js'),a=lire('m19bis-approach.js');
 assert.match(n,/exterieur\?createApproach\(T,scene,\{low:leger,interieur:citadelle\}\):citadelleSeule\(citadelle\)/);assert.match(n,/createLevelFluidity\(/);assert.match(n,/preferWebGL:true/);
 for(const k of ['forge','basin','tunnel','ascent','cathedral','factory','sentinel','threshold'])assert.ok(a.includes(`const ${k}=interieur?.${k}??`),k);
});
