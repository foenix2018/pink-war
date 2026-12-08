import {pathToFileURL} from 'node:url';

// Read the current maps, not a copied list of rooms. An inventory entry means
// there is a source to inspect; it does not mark the scene as remodeled.
const dist=new URL('../dist/',import.meta.url);
const read=name=>import(new URL(name,dist));
const key=v=>typeof v==='string'?v:String(v.id??v.name);
const unique=items=>[...new Set(items.filter(v=>v!=null).map(key))];
const maybe=(fn)=>typeof fn==='function'?fn():null;
const kinds=plan=>[...(plan?.rooms??[]),...(plan?.shelters??[])];

export async function collectDensityInventory(){
 const result=[];
 const m00=await read('m00-vesper-rooms.js');
 result.push({id:'m00',source:'m00-vesper-rooms.js',zones:Object.keys(m00.VESPER_ROOM_CATALOG),include:'Décors jouables existants seulement. Les dix archives illustrées restent fixes.'});
 for(let n=1;n<=20;n++){
  const id='m'+String(n).padStart(2,'0');
  const source=n<3?id+'-extension-layout.js':n===5?'ligne9-layout.js':n===19?'m19bis-layout.js':id+'-layout.js';
  const map=await read(source);
  const plans=n===15?kinds((await read('m15-spaces.js')).spacePlan())
    :kinds(maybe(map.midChapterSpaces)??maybe(map.chapterSpaces));
  const zones=unique([...(map.ROOMS??[]),...(map.AREAS??[]),...(map.SEQUENCE??[]),...plans]);
  if(!zones.length||zones.includes('undefined'))throw Error('Périmètre incomplet : '+id);
  result.push({id,source,zones});
 }
 const refuge=await read('aegis-refuge-layout.js'),apartment=await read('aegis-apartment-v3.js');
 result.push({id:'aegis',source:'aegis-refuge-layout.js + aegis-apartment-v3.js',zones:unique([...refuge.REFUGE_ROOMS,...apartment.APARTMENT_V3_ROOMS])});
 const range=await read('range-terminal-layout.js');
 result.push({id:'stand',source:'range-terminal-layout.js',zones:range.RANGE_TERMINALS.map((_,i)=>'Poste '+(i+1)),include:'Ajouter aussi réserve, accueil et circulation à la revue visuelle. Ne rien placer dans la ligne de tir.'});
 const arena=await read('arena-combat-layout.js');
 result.push({id:'arene',source:'arena-combat-layout.js',zones:unique(arena.ARENA_COMBAT_ZONES),include:'Préserver le point de départ, les escaliers et les voies des ascenseurs.'});
 result.push({id:'galerie',source:'galerie.html',zones:['Vitrine 3D / AR'],include:'Espace de présentation, pas un décor de jeu à remplir. Préserver la lecture isolée des pièces.'});
 const end=await read('m20-layout.js');
 result.push({id:'epilogue',source:'m20-layout.js',zones:end.FLOORS.filter(f=>f.id==='sector-8').map(f=>f.label)});
 return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(await collectDensityInventory(),null,2));
