import {isDormAnnexId} from './aegis-resident-annex-layout.js?v=1';
import {bathTileAtlas,BATH_TILE_METRES} from './aegis-bath-tile.js';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {bakeDecks,deckUV} from './aegis-bounce.js?v=vie-3';
import {APARTMENT_V3_FLOORS} from './aegis-apartment-v3.js?v=carrelage-1';
import {REFUGE_DECKS,REFUGE_ROOMS} from './aegis-refuge-layout.js?v=refuge-salle-repos-1-rd3-b03';

// Physical floor finish and the recorded footstep family are defined together.
const finishes=Object.freeze({
 operations:'concrete',clinical:'concrete',catwalk:'metal',pavers:'concrete',concrete:'concrete',tile:'concrete',bathTile:'concrete',oak:'wood',rubber:'carpet',steel:'metal'
});
const roomFinish=Object.freeze({
 'rd-passerelle':'catwalk','rd-grotte':'steel','rd-hall':'concrete','rd-b03':'concrete','rd-labo':'steel',
 'resident-dorm':'rubber','resident-annex-west':'rubber','resident-annex-east':'rubber','resident-annex-link':'concrete','resident-annex-vestibule':'concrete','resident-sanitary':'bathTile','resident-hall':'concrete','resident-lockers':'steel',
 'resistance-school':'oak','resistance-office':'operations','resistance-archives':'rubber','resistance-maintenance':'steel',
 bibliotheque:'oak',briefing:'concrete',cour:'pavers',lounge:'oak',canteen:'tile',
 'stand-access':'rubber',arsenal:'steel',equipement:'steel',logistique:'steel',depart:'steel'
});
const deckFinish=Object.freeze({'passerelle-haute':'catwalk',bibliotheque:'catwalk',forum:'concrete','resident-refuge':'concrete','versant-resistance':'catwalk',services:'steel','palier-bas':'catwalk'});
const apartmentFinishes=[
 ['dortoir','oak',-10.74,-11.34,-4.55,-5.02],['salon','oak',-2.94,-4.98,2.94,3.18],
 ['aegis-command','operations',-26.83,-11.38,-11.08,-2.36],['aegis-medical','clinical',11.08,-11.38,26.83,-2.36],
 ['bain','bathTile',4.55,-11.34,10.74,-5.02],['gym','rubber',4.56,3.23,10.74,11.36],
].map(([id,finish,x1,z1,x2,z2])=>({id,finish,x1,z1,x2,z2,y:.022}));
export function apartmentFloorType(room){return finishes[(APARTMENT_V3_FLOORS.find(r=>r.id===room)??apartmentFinishes.find(r=>r.id===room))?.finish];}
export function refugeFloorType(room){return finishes[roomFinish[room]];}

// Partition each walkable slab on room boundaries. A material transition never
// stacks coplanar faces or affects the navigation mesh.
export function refugeFloorCells(){
 const cells=[];
 for(const d of REFUGE_DECKS.slice(1)){
  if(d.id.startsWith('rd-')||isDormAnnexId(d.id))continue;
  const r=REFUGE_ROOMS.filter(r=>r.y===d.y&&r.bounds[0]<d.x2&&r.bounds[2]>d.x1&&r.bounds[1]<d.z2&&r.bounds[3]>d.z1);
  const x=[...new Set([d.x1,d.x2,...r.flatMap(r=>[r.bounds[0],r.bounds[2]]).filter(x=>x>d.x1&&x<d.x2)])].sort((a,b)=>a-b);
  const z=[...new Set([d.z1,d.z2,...r.flatMap(r=>[r.bounds[1],r.bounds[3]]).filter(z=>z>d.z1&&z<d.z2)])].sort((a,b)=>a-b);
  for(let i=1;i<x.length;i++)for(let j=1;j<z.length;j++){
   const mx=(x[i-1]+x[i])/2,mz=(z[j-1]+z[j])/2;
   const area=r.find(({bounds:[a,b,c,e]})=>mx>a&&mx<c&&mz>b&&mz<e);
   // The briefing and courtyard bounds overlap slightly. The forum retains
   // precedence, matching refugeRoom rather than painting two faces there.
   cells.push({id:d.id,y:d.y,x1:x[i-1],z1:z[j-1],x2:x[i],z2:z[j],finish:roomFinish[area?.id]??deckFinish[d.id]});
  }
 }
 return cells;
}
export function floorMetricUV(x,z,metresU,metresV){return [x/metresU,-z/metresV];}

function woodMap(T,veneer){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');
 if(veneer?.image){
  const image=veneer.image;
  for(let row=0;row<8;row++){
   c.save();c.beginPath();c.rect(0,row*32,256,32);c.clip();
   const stagger=64*(row%4),light=[1.11,1.00,1.06,1.15,.94,1.04,.98,1.09][row];
   for(let b=-2;b<3;b++){
    const x=b*128+stagger;
    c.filter='brightness('+light+') saturate(.80)';
    c.drawImage(image,0,row*image.height/8,image.width,image.height/8,x,row*32,128,32);
    c.filter='none';
    c.fillStyle='rgba(55,40,31,.38)';c.fillRect(x,row*32,1,32);c.fillRect(x,row*32,128,1);
    c.fillStyle='rgba(248,226,194,.13)';c.fillRect(x+1,row*32+1,127,1);
   }
   c.restore();
  }
 }else{
  const img=c.createImageData(256,256);
  const hash=(a,b)=>{const n=Math.sin(a*121.17+b*317.33)*43758.5453;return n-Math.floor(n);};
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const row=y>>5,ry=y%32,sx=(x+64*(row%4))%256,board=sx>>7,bx=sx%128;
   const seam=ry===0||bx===0,edge=ry===1||bx===1;
   const base=(hash(row,board)-.5)*43;
   const grain=4.5*Math.sin(ry*2.6+Math.sin(bx*.045+row)*1.3)+6*Math.sin(ry*.78+bx*.045)+3*Math.sin(ry*5.7+bx*.095);
   const v=base+grain+(hash(x,y)-.5)*6+(seam?-27:edge?-12:0),i=(y*256+x)*4;
   img.data[i]=140+v;img.data[i+1]=101+v*.83;img.data[i+2]=72+v*.69;img.data[i+3]=255;
  }
  c.putImageData(img,0,0);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
function rubberMap(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),img=c.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=(y*128+x)*4,n=(((x*13+y*71)^(x*y*17))&63),seam=x===0||y===0;
  const speck=n>59?18:n>53?9:0,v=seam?24:48+((n%7)-3)+speck;
  img.data[i]=v;img.data[i+1]=v+3;img.data[i+2]=v+7;img.data[i+3]=255;
 }
 c.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2;return map;
}
export async function makeRefugeFloors(T,materials,{low=false,finishes,apartmentV3=false,objects=[]}={}){
 const root=new T.Group(),apartment=new T.Group();root.name='AEGIS / surfaces adaptées par pièce';apartment.name='Appartement / parquet et sols spécialisés';
 const tex=[],loader=new T.TextureLoader();
 const scans=async(stem,defaults,normalFile='nor')=>{
  const fetchMap=async(kind,color)=>{
   const t=await loader.loadAsync(new URL('./assets/'+stem.replace('{map}',kind),import.meta.url).href).catch(()=>null);
   if(!t)return null;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:4;tex.push(t);return t;
  };
  const [map,normalMap,roughnessMap]=await Promise.all([fetchMap('diff',true),low?null:fetchMap(normalFile,false),low?null:fetchMap('rough',false)]);
  return {...defaults,map:map||defaults.map,normalMap:normalMap||defaults.normalMap,roughnessMap:roughnessMap||defaults.roughnessMap};
 };
 const existing=(name,{normal=true}={})=>{const m=materials.get(name);return {map:m?.map,normalMap:normal?m?.normalMap:null,roughnessMap:m?.roughnessMap};};
 const concrete=existing('Béton sombre',{normal:!low}),deck=existing('Sol graphite');
 const [pavers,tile,operations]=await Promise.all([
  scans('ligne9/l9-worn_tile_floor_{map}_512.jpg',concrete),
  finishes?.get('tile')?{map:finishes.get('tile')}:scans('ligne9/l9-anti_skid_tiles_{map}_512.jpg',concrete),
  scans('cc0/concrete_floor_{map}_512.jpg',concrete,'normal'),
 ]);
 const oak=woodMap(T,finishes?.get("walnut")),rubber=rubberMap(T);tex.push(oak,rubber);
 const mk=(name,color,roughness,metalness,maps,u,v)=>({u,v,material:new T.MeshStandardMaterial({name:'AEGIS / '+name,color,roughness,metalness,...maps,normalScale:new T.Vector2(.43,.43)})});
 const styles={
  catwalk:mk('platelage galvanisé',0xa2abb7,.75,.32,deck,2.7,2.7),
  pavers:mk('dalles minérales de cour',0xd1c4bb,.59,.14,pavers,3.2,3.2),
  clinical:mk('sol clinique antidérapant',0x91a6a2,.80,0,tile,1.8,1.8),
  operations:mk('béton de commandement',0x9ca5a8,.88,.015,operations,2.1,2.1),
  concrete:mk('chape de circulation',0xb7afb0,.78,.045,operations,3.5,3.5),
  bathTile:mk('grès cérame sanitaire jointé',0xd1d7da,.67,0,bathTileAtlas(T,low),BATH_TILE_METRES,BATH_TILE_METRES),
  tile:mk('carrelage sanitaire antidérapant',0xb7b5af,.82,0,tile,1.8,1.8),
  oak:mk('parquet chêne huilé',0xffe8da,.77,0,{map:oak},2.52,1.68),
  rubber:mk('dalles caoutchouc',0xaab0b9,.98,0,{map:rubber},.6,.6),
  steel:mk('platelage acier de service',0xa2adb7,.69,.32,deck,2.25,2.25)
 };
 const bounce=bakeDecks(T,low,objects);
 tex.push(bounce.ao,bounce.light);
 for(const {material} of Object.values(styles)){
  material.lightMap=bounce.light;material.lightMapIntensity=4.2;
  material.aoMap=bounce.ao;material.aoMapIntensity=.98;
 }
 const geometry=[],cells=refugeFloorCells();
 function append(parent,rows){
  const groups=new Map();
  for(const r of rows){
   const key=r.y+'/'+r.finish;if(!groups.has(key))groups.set(key,{positions:[],uv:[],uv1:[],indices:[],finish:r.finish});
   const g=groups.get(key),i=g.positions.length/3,style=styles[r.finish];
   for(const [x,z] of [[r.x1,r.z1],[r.x1,r.z2],[r.x2,r.z2],[r.x2,r.z1]]){
    g.positions.push(x,r.y,z);g.uv1.push(...deckUV(x,r.y,z));g.uv.push(...floorMetricUV(x,z,style.u,style.v));
   }
   g.indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const g of groups.values()){
   const geo=new T.BufferGeometry();geo.setIndex(g.indices);geo.setAttribute('position',new T.Float32BufferAttribute(g.positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.setAttribute('uv1',new T.Float32BufferAttribute(g.uv1,2));geo.computeVertexNormals();geo.computeBoundingSphere();geometry.push(geo);
   const mesh=new T.Mesh(geo,styles[g.finish].material);mesh.name=styles[g.finish].material.name;mesh.receiveShadow=!low;parent.add(mesh);
  }
 }
 const upper=apartmentV3?[...apartmentFinishes.filter(r=>r.id.startsWith('aegis-')),...APARTMENT_V3_FLOORS]:apartmentFinishes;
 const technical=createTechnicalFloorKit(T,apartment,{low});
 const technicalUpper=upper.filter(r=>r.id==='atelier'||r.id==='aegis-command');
 for(const r of technicalUpper)technical.add(r.id,r,{y:r.y,approach:r.id==='atelier'?{axis:'z',side:-1,centre:9.10,width:1.88}:false});
 append(root,cells);append(apartment,upper.filter(r=>!technicalUpper.includes(r)));
 return {root,apartment,stats:()=>({finishes:Object.keys(styles).length,textures:tex.length,draws:root.children.length+apartment.children.length,triangles:(cells.length+upper.length)*2}),dispose(){technical.dispose();root.removeFromParent();apartment.removeFromParent();for(const g of geometry)g.dispose();for(const {material} of Object.values(styles))material.dispose();for(const t of tex)t.dispose();}};
}
