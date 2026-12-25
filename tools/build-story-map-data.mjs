#!/usr/bin/env node
// Génère dist/story-map-data.js : les plans tactiques du menu Histoire.
// Chaque chapitre est dessiné à partir de ses propres données de niveau (zones, salles, passerelles,
// liaisons, étapes) : rien n'est saisi à la main, sauf les chapitres 1 et 2 dont les plans viennent
// de modules plus anciens, et les titres / actes (copie du menu historique).
// Usage : node tools/build-story-map-data.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,join} from 'node:path';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const OUT=join(ROOT,'dist','story-map-data.js');
const dist=name=>pathToFileURL(join(ROOT,'dist',name)).href;

export const ACTS=[
 {n:1,title:'ACTE I — LES CENDRES DE VESPER',chapters:[1,2,3,4]},
 {n:2,title:'ACTE II — LES ORIGINES DU SOULÈVEMENT',chapters:[5,6,7,8]},
 {n:3,title:'ACTE III — LA GUERRE DES SURVIVANTS',chapters:[9,10,11,12]},
 {n:4,title:'ACTE IV — LES ENFANTS DE LA TRANSCENDANCE',chapters:[13,14,15,16]},
 {n:5,title:'ACTE V — LE DERNIER ORDRE',chapters:[17,18,19,20]}
];
// Copie des titres du menu historique (index.html avant la carte) : le mode du lobby est `mode`.
const META={
 1:['campaign','LE DERNIER SIGNAL','GHJU · la transmission VEILLE-4'],
 2:['campaign2','LES PROFONDEURS','LYLU · les Bas-Niveaux du Directoire'],
 3:['campaign3','LE CONVOI DES OUBLIÉS','AEGIS · l’Anneau logistique'],
 4:['campaign4','LE PROTOCOLE INTERDIT','GHJU · la station Est et l’archive PINK'],
 5:['ligne9','LA LIGNE NOYÉE','LYLU · sous les Halles-Basses'],
 6:['campaign6','LE CŒUR D’ACIER','GHJU · la fonderie de Vesper-Nord'],
 7:['foret','MÉMOIRES LOCALES','GHJU · la forêt des Sources'],
 8:['campaign8','LES ORDRES DE JANUS','LYLU · le complexe JANUS / HELIX de Vesper'],
 9:['campaign9','LES JARDINS SUSPENDUS','Complexe Biotech · GHJU et LYLU · JANUS'],
 10:['campaign10','LA COURONNE HELIX','Siège HELIX · Kessler · laboratoires et archives'],
 11:['campaign11','LA TRAVERSÉE','Vesper Ouest · barrage ORDRE'],
 12:['campaign12','LA NUIT D’ORDRE','Refuge AEGIS · Résonance'],
 13:['campaign13','LES VIES SOUS CONTRÔLE','BIO-LAB · Archives PINK'],
 14:['campaign14','LA TOUR DE CONVERGENCE','ORDRE · Noyau CONVERGENCE'],
 15:['campaign15','LES QUATRE ENFANTS','Laboratoire PINK · Massif enneigé'],
 16:['campaign16','CE QUI RESTE DE NOUS','Refuge · Mémoires · Extraction'],
 17:['campaign17','LE SOULÈVEMENT DES HOMMES','Vesper · quartiers libérés'],
 18:['campaign18','LE PRIX DE LA LIBERTÉ','HELIX · centre JANUS'],
 19:['campaign19','DÉBRANCHER UN DIEU','ORDRE · cœur de contrôle'],
 20:['campaign20','LA DERNIÈRE VEILLE','AEGIS · corridor de séparation']
};
// Chapitres dont le moteur sait reprendre à une étape choisie (point de contrôle par étape) : 9 à 20.
const CITADELLE=[[0,'L’île d’ORDRE · largage','Atterrir et ouvrir la porte de la citadelle'],[3,'Forge','Franchir la forge'],[4,'Bassin','Sécuriser le bassin'],[5,'Galeries techniques','Purger la ventilation'],[6,'L’Ascension','Atteindre le palier haut'],[7,'Cathédrale numérique','Consulter le nœud de données'],[8,'Chaîne d’assemblage','Arrêter la production'],[9,'Dernier sas et hall des sentinelles','Isoler la défense'],[11,'Salle d’ORDRE','Consigner la rencontre']];
export const START_CHAPTERS=[9,10,11,12,13,14,15,16,17,18,19,20];

const r1=v=>Math.round(v*10)/10;
const clean=s=>String(s||'').replace(/^[\d\s/]+[·.\-–]\s*/,'').trim();
const rectOf=o=>{
 if(Number.isFinite(o.x1)&&Number.isFinite(o.x2)&&Number.isFinite(o.z1)&&Number.isFinite(o.z2))return [Math.min(o.x1,o.x2),Math.min(o.z1,o.z2),Math.max(o.x1,o.x2),Math.max(o.z1,o.z2)];
 if(Number.isFinite(o.x)&&Number.isFinite(o.z)&&Number.isFinite(o.w)&&Number.isFinite(o.d))return [o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2];
 return null;
};
const area=r=>(r[2]-r[0])*(r[3]-r[1]);
const inside=(r,x,z)=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3];
const distTo=(r,x,z)=>Math.hypot(Math.max(r[0]-x,0,x-r[2]),Math.max(r[1]-z,0,z-r[3]));
const posOf=s=>{const c=s.checkpoint||s;return Number.isFinite(c.x)&&Number.isFinite(c.z)?[c.x,c.z]:null;};

/** Découpe la liste d'étapes en « dots » : une suite d'étapes consécutives dans la même zone = un point. */
function runs(stages,zones){
 const out=[];
 stages.forEach((s,i)=>{
  const p=posOf(s);if(!p)return;
  let best=null;
  for(const z of zones)if(inside(z.r,p[0],p[1])&&(!best||area(z.r)<area(best.r)))best=z;
  if(!best)for(const z of zones)if(!best||distTo(z.r,p[0],p[1])<distTo(best.r,p[0],p[1]))best=z;
  const zone=best?best.label:null,last=out[out.length-1];
  if(last&&zone&&last.zone===zone){last.count++;last.last=i;last.ids.push(s.id);return;}
  out.push({stage:i,id:s.id,x:r1(p[0]),z:r1(p[1]),zone,stageLabel:s.label||'',hint:s.hint||'',count:1,last:i,ids:[s.id]});
 });
 return out;
}
function finishDots(list,withIds){
 const seen=new Map();
 return list.map(d=>{
  const base=d.zone||clean(d.stageLabel)||d.id,k=(seen.get(base)||0)+1;seen.set(base,k);
  return {s:d.stage,e:d.last,id:d.id,n:k>1?base+' ('+k+')':base,g:d.stageLabel,h:d.hint,x:d.x,z:d.z,c:d.count,...(withIds?{q:d.ids}:{})};
 });
}

async function chapter(n){
 const [mode,title,sub]=META[n];
 const rects=[],paths=[],labelled=[],extent=[];let stages=[],ids=null,notes='';
 const add=(o,kind,label)=>{const r=rectOf(o);if(!r)return null;if(!rects.some(q=>q[4]===kind&&q[0]===r[0]&&q[1]===r[1]&&q[2]===r[2]&&q[3]===r[3]))rects.push([r1(r[0]),r1(r[1]),r1(r[2]),r1(r[3]),kind]);return r;};
 const zoneOf=(o,kind)=>{const r=add(o,kind);const label=clean(o.label);if(r&&label&&label!==o.id)labelled.push({r,label});};
 if(n===1){
  const L1=(await import(dist('level1-layout.js'))).LEVEL1_MAP,C=(await import(dist('campaign-level1.js'))).LEVEL1;
  for(const [x,z,w,d] of L1.buildings)add({x,z,w,d},'b');
  extent.push([L1.bounds.minX,L1.bounds.minZ,L1.bounds.maxX,L1.bounds.maxZ]);
  paths.push(L1.route.map(p=>[r1(p[0]),r1(p[1])]).flat());
  const sites=[['start','Cour d’approche','REJOINDRE LA STATION DES SECOURS'],['power','Annexe technique','RÉTABLIR LE COURANT'],['archive','Archive des secours','LIRE L’ARCHIVE'],['workshop','Atelier des réparateurs','RÉTABLIR LA LIAISON LOCALE'],['investigation','Journal humain','CONSULTER LE JOURNAL HUMAIN'],['sabotage','Balise ORDRE','DÉSACTIVER LA BALISE ORDRE'],['exit','Relais en hauteur','CONSULTER LE RELAIS']];
  stages=sites.map(([id,zone,label])=>({id,label,zoneName:zone,x:C[id].x,z:C[id].z}));
  notes='sites principaux du niveau';
 }else if(n===2){
  const E=await import(dist('m02-extension-layout.js'));
  for(const o of E.ROOMS)zoneOf(o,'r');
  {const M=await import(dist('m02-physical-layout.js'));extent.push([M.M02_BOUNDS.minX,M.M02_BOUNDS.minZ,M.M02_BOUNDS.maxX,M.M02_BOUNDS.maxZ]);}
  stages=Object.values(E.STAGE);
  const rue=stages.findIndex(s=>s.id==='x-grille');stages.splice(rue+1,0,E.STREET);
  notes='prologue de l’enclave, rue, tour de transit';
 }else if(n===5){
  const L=await import(dist('ligne9-layout.js'));
  for(const o of L.ROOMS)zoneOf(o,'r');
  for(const o of L.FLOORS||[])add(o,'f');
  stages=L.STAGES;
 }else if(n===7){
  const L=await import(dist('m07-layout.js'));
  stages=L.STAGES.map(s=>{const a=L.AREAS.find(q=>q.id===s.id);return a?{...s,zoneName:clean(a.label)}:s;});
 }else{
  const f=String(n).padStart(2,'0'),L=await import(dist(`m${f}-layout.js`));
  for(const o of L.AREAS||[])zoneOf(o,'a');
  for(const o of L.ROOMS||[])zoneOf(o,'r');
  for(const o of L.FLOORS||[])if(!(L.AREAS||[]).some(a=>a.id===o.id))zoneOf(o,'f');
  for(const o of L.BRIDGES||[])add(o,'l');
  for(const e of L.EXPLORATION||[])paths.push(e.points.map(p=>[r1(p[0]),r1(p[1])]).flat());
  stages=L.STAGES;
  if(START_CHAPTERS.includes(n)){
   ids=L.INTERACTIONS.map(i=>i.id);
   for(let i=0;i<ids.length;i++)if(stages[i].id!==ids[i])throw new Error(`chapitre ${n} : étape ${i} (${stages[i].id}) ≠ interaction (${ids[i]})`);
  }
 }
 // Étapes jouables : pour la reprise, seules celles qui ont une interaction associée (< ids.length).
 const usable=ids?stages.slice(0,ids.length):stages;
 const named=usable.map(s=>s.zoneName?{...s,checkpoint:s.checkpoint||{x:s.x,z:s.z}}:s);
 const zones=labelled.length?labelled:[];
 let list=runs(named,zones);
 if(!zones.length||n===1||n===7)list=list.map((d,i)=>({...d,zone:named[d.stage].zoneName||d.zone||clean(named[d.stage].label)}));
 const dots=finishDots(list,n<=2);
 if(n===19){ // Le chapitre joué est l'île puis la citadelle (m19-checkpoint-index.js) : mêmes points sur le plan, vraies étapes.
  const {M19_STAGES}=await import(dist('m19-checkpoint-index.js'));
  if(dots.length!==CITADELLE.length)throw new Error('chapitre 19 : '+dots.length+' points pour '+CITADELLE.length+' zones');
  ids=[...M19_STAGES];CITADELLE.forEach(([s,name,goal],i)=>{const e=(CITADELLE[i+1]?.[0]??ids.length)-1;dots[i]={...dots[i],s,e,id:ids[s],n:name,g:goal,h:goal,c:e-s+1};});
 }
 // Bornes : tous les rectangles, tracés et points (plus l'emprise déclarée du niveau quand elle existe).
 const xs=[],zs=[];
 for(const q of extent){xs.push(q[0],q[2]);zs.push(q[1],q[3]);}
 for(const r of rects){xs.push(r[0],r[2]);zs.push(r[1],r[3]);}
 for(const p of paths)for(let i=0;i<p.length;i+=2){xs.push(p[i]);zs.push(p[i+1]);}
 for(const d of dots){xs.push(d.x);zs.push(d.z);}
 const b=[r1(Math.min(...xs)),r1(Math.min(...zs)),r1(Math.max(...xs)),r1(Math.max(...zs))];
 const act=ACTS.find(a=>a.chapters.includes(n));
 return {n,mode,t:title,u:sub,a:act.n,b,r:rects,p:paths,d:dots,...(ids?{ids}:{}),...(notes?{note:notes}:{})};
}

export async function buildMaps(){
 const maps=[];
 for(let n=1;n<=20;n++)maps.push(await chapter(n));
 return maps;
}
export function render(maps){
 return `// GÉNÉRÉ par tools/build-story-map-data.mjs — ne pas modifier à la main (node tools/build-story-map-data.mjs).
// Plans tactiques du menu Histoire : un plan par chapitre, un point par zone traversée.
// b = [xMin,zMin,xMax,zMax] ; r = [x1,z1,x2,z2,type] (a zone, r salle, f plateforme, l liaison, b bâtiment) ;
// p = tracés [x,z,x,z…] ; d = points {s étape de départ, e dernière étape de la zone, n zone, g objectif, h indice, x, z, c nombre d’étapes} ;
// ids = interactions du chapitre (reprise par point de contrôle, chapitres 9 à 20).
export const STORY_ACTS=Object.freeze(${JSON.stringify(ACTS)});
export const STORY_MAPS=Object.freeze(${JSON.stringify(maps)});
export const STORY_START_CHAPTERS=Object.freeze(${JSON.stringify(START_CHAPTERS)});
`;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const text=render(await buildMaps());
 if(process.argv.includes('--check')){
  let current='';try{current=readFileSync(OUT,'utf8');}catch{}
  if(current!==text){console.error('dist/story-map-data.js est périmé : relancer node tools/build-story-map-data.mjs');process.exit(1);}
  console.log('story-map-data.js à jour');
 }else{writeFileSync(OUT,text);console.log('écrit',OUT,text.length,'octets');}
}
