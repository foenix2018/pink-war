import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {REFINEMENT} from '../dist/m17-refinement-data.js';
import {ZONES} from '../dist/m17-zones-data.js';

test('les neuf finitions Blender sont valides et légères',()=>{
 assert.deepEqual(REFINEMENT.map(z=>z.zone),ZONES.map(z=>z.zone));
 for(const part of REFINEMENT){
  const gz=readFileSync(new URL('../dist/assets/m17/finition-'+part.zone+'.glb.gz',import.meta.url));
  const glb=gunzipSync(gz);
  assert.equal(glb.readUInt32LE(0),0x46546c67);
  assert.equal(glb.byteLength,part.bytes);
  assert.equal(glb.readUInt32LE(8),part.bytes);
  assert.ok(part.triangles<14500);
  assert.ok(gz.length<160000);
  assert.ok(part.lights.every(l=>[l.x,l.y,l.z,l.color,l.power,l.distance].every(Number.isFinite)));
  assert.equal(part.colliders?.length??0,part.zone===6?6:0,'seules les palettes du quai ajoutent une collision');
  for(const c of part.colliders??[])assert.equal(c.y,.9,'la palette repose sur le quai');
 }
});

test('la campagne et les deux accès de contrôle utilisent les finitions et le streaming',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('niveau17.js'),/import \{attachM17Zones\} from/);
 assert.match(read('niveau17.js'),/startCreatorInspection\([^\n]+zones\?\.update\(p\.x,p\.z,dt\)/);
 assert.match(read('m17-drone.js'),/zones\.update\(camera\.position\.x,camera\.position\.z,dt,\{all:overviewMode\}\)/);
 assert.match(read('m17-drone.js'),/floorY:L\.Y/);
});

test('les lueurs du Barrage restent bornées et suivent les sources devant la caméra',async()=>{
 const {BARRAGE_GLINTS,barrageGlintPlacement}=await import('../dist/m17-wet-street.js');
 assert.equal(BARRAGE_GLINTS.length,8);
 for(const l of BARRAGE_GLINTS){
  const origin={x:-147,z:133};const p=barrageGlintPlacement(l,origin.x,origin.z);
  assert.ok(p.x>=Math.min(l.x,origin.x)&&p.x<=Math.max(l.x,origin.x));
  assert.ok(p.z>=Math.min(l.z,origin.z)&&p.z<=Math.max(l.z,origin.z));
  assert.ok(Number.isFinite(p.angle)&&p.y<.10);
  assert.notEqual(p.x,barrageGlintPlacement(l,origin.x+1,origin.z).x);
 }
});

test('le reflet de chaussée du Barrage est limité et n’inclut ni plan d’eau ni sol',async()=>{
 const m=await import('../dist/m17-wet-mirror.js');
 assert.equal(m.REFLECT_SIZE,256);
 assert.ok(m.REFLECT_MAX_TRIANGLES<=32000);
 assert.ok(m.REFLECT_INTERVAL>=.08);
 for(const name of ['Pierre Épars','Enseignes','Acier échafaudage'])assert.ok(m.isEparsMirrorSource(name));
 for(const name of ['Filigrane de pluie','Pavés Épars','Flaque'])assert.ok(!m.isEparsMirrorSource(name));
 assert.equal(m.createEparsMirror({}, {isWebGLRenderer:false},null,12),null,'pas de rendu miroir sur WebGPU');
});

test('les jambages du nouveau Barrage encadrent la chicane sans interrompre son axe',()=>{
 const gate=ZONES[0].colliders.filter(c=>c.kind==='Châssis du barrage').sort((a,b)=>a.x-b.x);
 assert.equal(gate.length,2);
 assert.ok(gate[0].x+gate[0].w/2<-149.4);
 assert.ok(gate[1].x-gate[1].w/2>-139.8);
 assert.ok(gate[1].x-gate[1].w/2-(gate[0].x+gate[0].w/2)>9.7);
 for(const x of [-146,-145,-144])for(const c of ZONES[0].colliders)if(c.z>=116&&c.z<=122&&c.y<2){
  assert.ok(Math.abs(x-c.x)>c.w*.5+.35,c.kind);
 }
 assert.ok(ZONES[0].triangles<75000);
});

test('le voile de perspective des Épars décroît aux limites et ne suit pas dans le reste du niveau',async()=>{
 const {eparsHazeWeight}=await import('../dist/m17-zones.js');
 assert.equal(eparsHazeWeight(-145,126),1);
 assert.ok(eparsHazeWeight(-145,147)>0&&eparsHazeWeight(-145,147)<1);
 assert.ok(eparsHazeWeight(-145,106)>0&&eparsHazeWeight(-145,106)<1);
 for(const [x,z] of [[-145,45],[-145,98],[-145,156],[-121,126]])assert.equal(eparsHazeWeight(x,z),0);
});

test('les ombres de contact sont confinées aux bords et n’ajoutent aucune autorité physique',async()=>{
 const {EPARS_CONTACTS,createEparsContacts}=await import('../dist/m17-epars-contact.js');
 assert.equal(EPARS_CONTACTS.length,10);
 for(const [x,z,w,d,a] of EPARS_CONTACTS){
  assert.ok([x,z,w,d,a].every(Number.isFinite));
  assert.ok(z>116&&z<141&&Math.abs(x+145)>=3&&w>0&&d>0&&w<4&&d<5);
 }
 assert.equal(createEparsContacts({},null),null);
});

test('la loge et les murets des Épars restent en dehors du couloir de progression',()=>{
 const zone=ZONES[0];
 const newPieces=zone.colliders.filter(c=>/Loge de contrôle|Muret de protection/.test(c.kind));
 assert.equal(newPieces.length,3);
 assert.ok(newPieces.every(c=>c.x-c.w/2>=-139&&c.z>120&&c.z<138));
 assert.ok(zone.lights.some(l=>l.x>-136&&l.z>121&&l.z<125&&l.y<2.6));
 for(const x of [-146,-145,-144])for(let z=114;z<=140;z+=.5){
  assert.ok(!zone.colliders.some(c=>Math.abs(c.x-x)<c.w/2+.35&&Math.abs(c.z-z)<c.d/2+.35&&c.y<1.9), x+':'+z);
 }
});

test('la Rue des ateliers garde ses traversées entre huit postes de métier et cinq candélabres',async()=>{
 const district=ZONES[1],{ATELIER_GLINTS}=await import('../dist/m17-wet-street.js');
 const benches=district.colliders.filter(c=>c.kind==='établi');
 assert.equal(benches.length,8);
 for(const c of benches)assert.ok(Math.abs(c.x+145)-c.w*.5>6);
 const lamps=district.colliders.filter(c=>c.kind==='candélabre');
 assert.equal(lamps.length,5);
 for(const c of lamps)assert.ok(district.lights.some(l=>l.x===c.x&&l.z===c.z&&l.y>3.5));
 assert.equal(ATELIER_GLINTS.length,8);
 for(const it of ATELIER_GLINTS)assert.ok(district.lights.some(l=>Math.hypot(l.x-it.x,l.z-it.z,l.y-it.y)<.021));
 assert.ok(district.triangles<70000);
 const glb=readFileSync(new URL('../dist/assets/m17/zone-2.glb.gz',import.meta.url));
 assert.ok(glb.length<945000);
});

test('les lanternes et les textiles ont des cartes distinctes et un budget fixe',()=>{
 const js=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(js,/m\.map=tex\('\.\/assets\/m17\/atelier-lanterne-albedo\.webp'/);
 assert.match(js,/m\.emissiveMap=tex\('\.\/assets\/m17\/atelier-lanterne-emission\.webp'/);
 const assets=['atelier-lanterne-albedo.webp','atelier-lanterne-emission.webp',
  'atelier-garance_diff_512.jpg','atelier-garance_rough_512.jpg',
  'atelier-chanvre_diff_512.jpg','atelier-chanvre_rough_512.jpg'].map(n=>readFileSync(new URL('../dist/assets/m17/'+n,import.meta.url)));
 assert.notDeepEqual(assets[0],assets[1]);
 assert.notDeepEqual(assets[2],assets[4]);
 assert.ok(assets.reduce((n,b)=>n+b.length,0)<110000);
 const lights=ZONES[1].lights.filter(l=>l.y===3.72);
 assert.ok(new Set(lights.map(l=>l.color)).size>=2);
 assert.match(js,/length:low\?0:compact\?2:4/);
});

test('la percée d’horizon des ateliers conserve une limite hors du parcours',()=>{
 const district=ZONES[1];
 const gate=district.colliders.find(c=>c.kind==='Grille de fond des ateliers');
 assert.ok(gate&&gate.z<-6&&gate.w>14&&gate.h<4);
 const depth=district.colliders.filter(c=>c.kind==='Façade lointaine des ateliers');
 assert.equal(depth.length,4);
 assert.ok(depth.every(c=>c.z<8&&Math.abs(c.x+145)-c.w/2>7));
 assert.ok(district.triangles<70000);
});

test('les équipements et le lierre des ateliers ne bouchent pas la voie',()=>{
 const district=ZONES[1];
 const extra=district.colliders.filter(c=>/Bac de trottoir|Râtelier incliné/.test(c.kind));
 assert.equal(extra.length,4);
 for(const c of extra)assert.ok(Math.abs(c.x+145)-c.w/2>5.7);
 const ivy=readFileSync(new URL('../dist/assets/m17/atelier-lierre.webp',import.meta.url));
 assert.ok(ivy.length<40000);
 const js=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(js,/atelier-lierre\.webp',cutoff:\.35/);
});

test('la Place AEGIS garde ses reflets légers et ses tours hors de la trajectoire',async()=>{
 const {AEGIS_GLINTS}=await import('../dist/m17-wet-street.js');
 const sq=ZONES[2];
 assert.equal(AEGIS_GLINTS.length,8);
 assert.ok(AEGIS_GLINTS.slice(0,7).every(a=>sq.lights.some(l=>Math.hypot(a.x-l.x,a.y-l.y,a.z-l.z)<.06)));
 assert.ok(sq.triangles<61000);
 const poles=sq.colliders.filter(c=>c.kind==='échafaudage');
 assert.equal(poles.length,2);
 assert.ok(poles.every(p=>p.x>-60.1));
});

test('la silhouette de la Place AEGIS conserve ses matières et son budget à l’export',()=>{
 const zone=ZONES[2];
 const gz=readFileSync(new URL('../dist/assets/m17/zone-3.glb.gz',import.meta.url));
 const glb=gunzipSync(gz);
 const exported=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const names=new Set(exported.materials.map(m=>m.name));
 for(const name of ['Zinc patiné AEGIS','Parabole aluminium AEGIS','Fresnel ambre AEGIS','Fresnel ivoire AEGIS']){
  assert.ok(names.has(name),name);
 }
 assert.ok(names.size<=47);
 assert.ok(gz.length<850000);
 assert.ok(zone.triangles<61000);
 assert.equal(zone.lights.length,13);
 for(const obstacle of zone.colliders.filter(c=>c.kind==='Ravitaillement de l’entrée de la place')){
  assert.ok(Math.abs(obstacle.z-45)-obstacle.d/2>4);
 }
});

test('les marquises du marché ont leurs appuis propres, hors du carrefour AEGIS',()=>{
 const sq=ZONES[2];
 const posts=sq.colliders.filter(c=>c.kind==='Pied de marquise AEGIS');
 assert.equal(posts.length,8);
 assert.ok(posts.every(c=>c.z+c.d/2<28&&Math.abs(c.x+70)>7.5&&c.w<.30&&c.d<.30&&c.y===0));
 const stalls=sq.colliders.filter(c=>c.kind==='étal');
 assert.equal(stalls.length,2);
 assert.ok(stalls.every(c=>c.z+c.d/2<25.5));
});

test('les ombres de la Place AEGIS suivent l’option et n’utilisent qu’un appel de dessin', async()=>{
 const {AEGIS_SHADOW_FOOTPRINT,createAegisShadows}=await import('../dist/m17-epars-contact.js');
 const {shadowsEnabled,setShadowsEnabled}=await import('../dist/shadow-options.js');
 const T=await import('../dist/vendor/three.module.min.js');
 const texture=new T.Texture();
 let disposed=0,loads=0;
 texture.addEventListener('dispose',()=>disposed++);
 const root=new T.Group();
 const ch=createAegisShadows({...T,TextureLoader:class{
  async loadAsync(path){assert.match(path,/aegis-shadows\.png/);loads++;return texture;}
 }},root,{compact:true});
 const was=shadowsEnabled();
 try{
  setShadowsEnabled(true);
  assert.deepEqual(ch.stats(),{ready:false,active:false,draws:0});
  assert.equal(loads,0);
  ch.show(true);await ch.ready();
  assert.deepEqual(ch.stats(),{ready:true,active:true,draws:1});
  assert.equal(root.children.length,1);
  assert.equal(root.children[0].position.y,AEGIS_SHADOW_FOOTPRINT.y);
  assert.equal(root.children[0].castShadow,false);
  setShadowsEnabled(false);
  assert.equal(ch.stats().draws,0);
  setShadowsEnabled(true);
  assert.equal(ch.stats().draws,1);
  ch.show(false);
  assert.equal(ch.stats().draws,0);
  ch.show(true);
  assert.equal(loads,1);
 }finally{
  ch.dispose();setShadowsEnabled(was);
 }
 assert.equal(root.children.length,0);assert.equal(disposed,1);
 const png=readFileSync(new URL('../dist/assets/m17/aegis-shadows.png',import.meta.url));
 assert.equal(png.readUInt32BE(16),384);
 assert.equal(png.readUInt32BE(20),384);
 assert.ok(png.length<48000);
});

test('l’abri conserve un seul miroir et des éclairages ancrés, avec des matières distinctes',async()=>{
 const sq=ZONES[3];
 const gz=readFileSync(new URL('../dist/assets/m17/zone-4.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),gltf=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.equal(raw.length,sq.bytes);
 assert.ok(gz.length<730000&&sq.triangles<53000);
 for(const name of ['Ardoise nef','Verrière travaillée refuge','Pierre patinée nef','Drap refuge','Linge épais refuge','Filigrane de pluie']){
  assert.ok(gltf.materials.some(m=>m.name===name),name);
 }
 const {ABRI_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.equal(ABRI_GLINTS.length,8);
 assert.ok(ABRI_GLINTS.every(a=>sq.lights.some(l=>Math.hypot(a.x-l.x,a.y-l.y,a.z-l.z)<.06)));
 assert.ok(sq.colliders.some(o=>o.kind==='poste médical')&&sq.colliders.some(o=>o.kind==='Accueil des civils'));
 const mask=readFileSync(new URL('../dist/assets/m17/abri-shadows.png',import.meta.url));
 assert.equal(mask.readUInt32BE(16),384);
 assert.ok(mask.length<=55000);
});

test('les finitions de l’abri n’affichent pas l’ancienne tente et conservent les cartes de matière légères',()=>{
 const part=REFINEMENT.find(p=>p.zone===4);
 const read=p=>readFileSync(new URL('../dist/assets/m17/'+p,import.meta.url));
 const raw=gunzipSync(read('finition-4.glb.gz'));
 const gltf=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.equal(raw.length,part.bytes);
 assert.ok(!gltf.materials.some(m=>['Toile blanche','Toile écrue','Enseignes'].includes(m.name)));
 const paths=['abri-pierre_diff_512.jpg','abri-pierre_nor_512.jpg','abri-pierre_rough_512.jpg','abri-verriere.jpg','abri-jour.png'];
 assert.ok(paths.reduce((total,x)=>total+read(x).length,0)<220000);
});

test('les trois lanternes de l’allée et les chariots gardent l’axe de l’abri libre',()=>{
 const abri=ZONES[3];
 const lanterns=abri.lights.filter(l=>l.y>=4.37&&l.y<=5.25&&l.power>=2.1&&Math.abs(l.x+70)<2.5);
 assert.equal(lanterns.length,3);
 assert.equal(new Set(lanterns.map(l=>l.color)).size,3);
 assert.deepEqual(lanterns.map(l=>l.z),[-22.9,-31.85,-41.3]);
 const carts=abri.colliders.filter(c=>c.kind==='Chariot de la nef');
 assert.equal(carts.length,2);
 assert.ok(carts.every(c=>Math.abs(c.x+70)-c.w/2>2));
 const fabric=readFileSync(new URL('../dist/assets/m17/abri-linge_diff_512.jpg',import.meta.url));
 const rough=readFileSync(new URL('../dist/assets/m17/abri-linge_rough_512.jpg',import.meta.url));
 assert.ok(fabric.length+rough.length<48000);
});

test('les caisses d’accueil de la nef restent à côté des lits, pas dans leur emprise',()=>{
 const abri=ZONES[3];
 const items=abri.colliders.filter(c=>c.kind==='Ravitaillement de la première travée');
 assert.equal(items.length,2);
 const nonsolids=new Set(['toiture']);
 for(const a of items){
  assert.ok(Math.abs(a.x+70)-a.w/2>2);
  assert.ok(abri.colliders.filter(b=>b!==a&&!nonsolids.has(b.kind)).every(b=>
   Math.abs(a.x-b.x)>=(a.w+b.w)/2-.006 || Math.abs(a.z-b.z)>=(a.d+b.d)/2-.006));
 }
});

test('le Relais a ses écrans contextualisés et ses lueurs reliées aux sources existantes',async()=>{
 const sector=ZONES[4];
 const png=readFileSync(new URL('../dist/assets/m17/relais-shadows.png',import.meta.url));
 const gz=readFileSync(new URL('../dist/assets/m17/zone-5.glb.gz',import.meta.url));
 const glb=gunzipSync(gz),gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 assert.equal(glb.length,sector.bytes);
 assert.ok(gz.length<500000&&sector.triangles<40000);
 assert.equal(png.readUInt32BE(16),384);
 assert.ok(png.length<30000);
 for(const name of ['Plan imprimé du relais','Écrans du relais','Brique du relais','Beton du relais','Filigrane de pluie']){
  assert.ok(gltf.materials.some(m=>m.name===name),name);
 }
 const {RELAIS_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.equal(RELAIS_GLINTS.length,8);
 assert.ok(RELAIS_GLINTS.every(a=>sector.lights.some(l=>Math.hypot(a.x-l.x,a.y-l.y,a.z-l.z)<.06)));
});

test('les équipements extérieurs du Relais ne ferment ni la cour ni le chemin vers la gare',()=>{
 const sector=ZONES[4];
 const zone=JSON.parse(readFileSync(new URL('../art/m17/data/zone-5.json',import.meta.url)));
 const fixture=JSON.stringify(zone.colliders);
 for(const label of ['Rangement radio','Socle du récepteur extérieur','Baie du récepteur extérieur']){
  assert.ok(fixture.includes(label),label);
 }
 assert.equal(zone.triangles,sector.triangles);
 const main=zone.colliders.filter(c=>c.kind==='Rangement radio'||String(c.kind??c.type??c.name??'').includes('extérieur'));
 assert.ok(main.length===5&&main.every(c=>c.z>-30));
});

test('les cinq faces du mur radio sont dégagées dans le GLB, de face et de biais',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/m17/zone-5.glb.gz',import.meta.url)));
 const size=glb.readUInt32LE(12),doc=JSON.parse(glb.toString('utf8',20,20+size)),bin=28+size;
 const getter=i=>{
  const a=doc.accessors[i], v=doc.bufferViews[a.bufferView],offset=bin+(v.byteOffset??0)+(a.byteOffset??0);
  if(a.type==='VEC3')return j=>[0,4,8].map(k=>glb.readFloatLE(offset+12*j+k));
  const types={5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE']};
  const [step,method]=types[a.componentType];return j=>glb[method](offset+step*j);
 };
 const diff=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0);
 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
 const tris=[];
 for(const m of doc.meshes)for(const p of m.primitives){
  const pos=doc.accessors[p.attributes.POSITION];
  if(pos.max[2]<-46.5||pos.min[2]>-42||pos.max[1]<2.0||pos.min[1]>5.2||
     ['Écrans du relais','Plan imprimé du relais','Enseignes','Pochoir rose'].includes(doc.materials[p.material].name))continue;
  const get=getter(p.attributes.POSITION),index=getter(p.indices);
  for(let k=0;k<doc.accessors[p.indices].count;k+=3){
   const a=get(index(k)),b=get(index(k+1)),c=get(index(k+2));
   if(Math.max(a[2],b[2],c[2])<-46.52||Math.min(a[2],b[2],c[2])>-42||
      Math.max(a[1],b[1],c[1])<2.1||Math.min(a[1],b[1],c[1])>5.04)continue;
   tris.push([a,diff(b,a),diff(c,a),doc.materials[p.material].name]);
  }
 }
 const hit=(eye,dir,[a,b,c])=>{
  const p=cross(dir,c),d=dot(b,p);
  if(Math.abs(d)<1e-8)return false;
  const delta=diff(eye,a),u=dot(delta,p)/d;if(u<0||u>1)return false;
  const q=cross(delta,b),v=dot(dir,q)/d;if(v<0||v+u>1)return false;
  const t=dot(c,q)/d;return t>1e-5&&t<.999;
 };
 for(const [x,y,z,w,h] of [[-6.64,3.58,-46.509,4.52,2.82],
     [-3.15,4.31,-46.499,2.22,1.28],[-.72,4.31,-46.499,2.22,1.28],
     [-3.15,2.82,-46.499,2.22,1.28],[-.72,2.82,-46.499,2.22,1.28]]){
  for(const rx of [-.42,0,.42])for(const ry of [-.42,0,.42])for(const ox of [-2.4,0,2.4]){
   const eye=[x+ox,2.19,-42.25],aim=[x+w*rx,y+h*ry,z];
   const block=tris.find(t=>hit(eye,diff(aim,eye),t));
   assert.ok(!block,`écran ${x}/${y}, échantillon ${rx}/${ry}, visée ${ox}: ${block?.[3]}`);
  }
 }
});

test('la Gare garde son parc ferroviaire et son export reste dans le budget',()=>{
 const sector=ZONES[5],raw=readFileSync(new URL('../dist/assets/m17/zone-6.glb.gz',import.meta.url));
 const glb=gunzipSync(raw),gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 assert.equal(glb.length,sector.bytes);
 assert.ok(raw.length<610000&&sector.triangles<47000);
 for(const name of ['Pavés du fret','Ballast','Filigrane de pluie','Fonte de la halle','Verre de la halle','Acier jaune','Wagon rouge']){
  assert.ok(gltf.materials.some(m=>m.name===name),name);
 }
 assert.equal(sector.colliders.filter(c=>c.kind==='wagon').length,5);
 assert.equal(sector.colliders.filter(c=>c.kind==='Caisse de manutention du fret').length,3);
 const png=readFileSync(new URL('../dist/assets/m17/fret-shadows.png',import.meta.url));
 assert.equal(png.readUInt32BE(16),384);
 assert.ok(png.length<40000);
});

test('la halle retrouve une verrière haute, sans paroi dans son allée, et les reflets suivent les sources',async()=>{
 const sector=ZONES[5],raw=readFileSync(new URL('../dist/assets/m17/zone-6.glb.gz',import.meta.url));
 const glb=gunzipSync(raw),gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const roof=gltf.meshes.find(m=>m.name.includes('Verre de la halle'));
 const extent=gltf.accessors[roof.primitives[0].attributes.POSITION];
 assert.ok(extent.max[1]>=15&&extent.min[2]<=-135&&extent.max[2]>=-94);
 assert.ok(sector.colliders.filter(c=>c.kind==='colonne').every(c=>c.x+c.w/2<6.8));
 const {FRET_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.equal(FRET_GLINTS.length,8);
 assert.ok(FRET_GLINTS.every(g=>sector.lights.some(l=>Math.hypot(l.x-g.x,l.y-g.y,l.z-g.z)<.03)));
});

test('le portique détaillé se compose autour des voies, sans collision ajoutée à l’horizon',()=>{
 const sector=ZONES[5];
 const gz=readFileSync(new URL('../dist/assets/m17/zone-6.glb.gz',import.meta.url));
 const glb=gunzipSync(gz),gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const extent=name=>gltf.accessors[gltf.meshes.find(m=>m.name.includes(name)).primitives[0].attributes.POSITION];
 assert.ok(extent('Acier jaune').max[1]>=14.44);
 assert.ok(extent('Pignon du fret').max[2]<-188,'la silhouette doit rester derrière le rempart');
 assert.equal(sector.colliders.filter(c=>c.kind==='portique').length,4);
 assert.ok(sector.colliders.filter(c=>c.kind==='portique').every(c=>c.x-c.w*.5>=13.1&&c.z>-160));
 assert.ok(sector.lights.filter(l=>l.y>14&&l.power>1).length>=2);
});

test('la verrière maillée et le matériel du quai préservent les 6,4 m de passage',()=>{
 const sector=ZONES[5],gz=readFileSync(new URL('../dist/assets/m17/zone-6.glb.gz',import.meta.url));
 const glb=gunzipSync(gz),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const roof=j.meshes.find(m=>m.name.includes('Verre de la halle')).primitives[0];
 assert.ok(j.accessors[roof.indices].count>630,'le quadrillage couvre la majorité de la halle');
 const gear=sector.colliders.filter(c=>c.kind==='Chariot de quai du fret'||c.kind==='bobine');
 assert.equal(gear.length,2);
 assert.ok(gear.every(c=>c.x-c.w*.5>=13.2&&c.x+c.w*.5<15.78));
 assert.equal(sector.lights.filter(l=>Math.abs(l.y-3.76)<.002&&Math.abs(l.x-6.12)<.002).length,4);
});

test('le Carrefour relie ses projecteurs aux reflets et tient dans son budget Blender',async()=>{
 const z=ZONES[6],gz=readFileSync(new URL('../dist/assets/m17/zone-7.glb.gz',import.meta.url));
 const glb=gunzipSync(gz),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 assert.equal(glb.length,z.bytes);
 assert.ok(gz.length<680000&&z.triangles<49000);
 for(const name of ['Calcaire du carrefour','Zinc de Vesper','Filigrane de pluie','Enseignes']){
  assert.ok(j.materials.some(m=>m.name===name),name);
 }
 const {ORDRE_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.ok(ORDRE_GLINTS.every(g=>z.lights.some(l=>Math.hypot(l.x-g.x,l.y-g.y,l.z-g.z)<.03)),JSON.stringify(z.lights));
 const b=readFileSync(new URL('../dist/assets/m17/carrefour-shadows.png',import.meta.url));
 assert.equal(b.readUInt32BE(16),384);
 assert.ok(b.length<45000);
});

test('les abords du Carrefour restent hors de l’axe et l’épave CC0 dans sa collision',async()=>{
 const z=ZONES[6];
 const {CARREFOUR_WRECK}=await import('../dist/m17-carrefour-wreck.js');
 const props=z.colliders.filter(c=>/^(Chicane|Caisse) latérale du Carrefour$/.test(c.kind));
 assert.equal(props.length,6);
 assert.ok(props.every(c=>Math.abs(c.z+115)-c.w/2>5));
 const car=z.colliders.find(c=>c.kind==='voiture brûlée'),[x,q,hx,hz]=CARREFOUR_WRECK.footprint;
 assert.deepEqual([x,q,2*hx,2*hz],[car.x,car.z,car.w,car.d]);
 assert.equal(CARREFOUR_WRECK.license,'CC0-1.0');
});

test('le passage du Carrefour garde son gabarit sous la passerelle et la patine reste légère',()=>{
 const z=ZONES[6];
 const path=z.colliders.filter(c=>c.z>-93&&c.z<-62);
 assert.ok(path.filter(c=>c.kind==='façade').every(c=>Math.abs(c.x-105)-c.w/2>=6.8));
 assert.ok(!path.some(c=>Math.abs(c.x-105)-c.w/2<1.6),'aucun appui dans le passage');
 const file=readFileSync(new URL('../dist/assets/m17/carrefour-calcaire-diff_512.jpg',import.meta.url));
 assert.equal(file.readUInt16BE(0),0xffd8);
 assert.ok(file.length<55000);
 const lamps=z.lights.filter(l=>l.z>-90&&l.z<-75&&Math.abs(l.y-4.54)<.002);
 assert.equal(lamps.length,2);
 assert.notEqual(lamps[0].color,lamps[1].color);
});

test('les deux projecteurs bas du Carrefour partagent le sol avec les ombres sans ajouter de collision',async()=>{
 const zone=ZONES[6],pts=zone.lights.filter(l=>l.y===3.22&&l.power>1.6);
 assert.equal(pts.length,2);
 assert.notEqual(pts[0].color,pts[1].color);
 assert.ok(pts.every(p=>Math.abs(p.x-113.081)<.025&&Math.abs(Math.abs(p.z+115)-11.65)<.025));
 assert.equal(zone.colliders.filter(c=>c.kind==='Portique du Carrefour').length,2);
 assert.ok(!zone.colliders.some(c=>c.kind.includes('projecteur')));
 const png=readFileSync(new URL('../dist/assets/m17/carrefour-shadows.png',import.meta.url));
 assert.ok(png.length<45000&&png.readUInt32BE(16)===384);
});

test('les deux ailes prolongent la rotonde sans fermer la sortie de l’arène',()=>{
 const z=ZONES[6],wings=z.colliders.filter(c=>c.kind==='Aile de la préfecture');
 assert.equal(wings.length,4);
 assert.ok(wings.every(c=>c.x-c.w*.5>=124&&c.h>=19));
 assert.ok(wings.some(c=>c.z<-126)&&wings.some(c=>c.z>-104));
 assert.equal(z.colliders.filter(c=>c.kind==='Portique du Carrefour').length,2);
 const file=readFileSync(new URL('../dist/assets/m17/carrefour-pochoir.webp',import.meta.url));
 assert.equal(file.toString('ascii',8,12),'WEBP');assert.ok(file.length<22000);
});

test('le ruissellement du Carrefour remplace les flaques opaques par un seul plan léger',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/m17/zone-7.glb.gz',import.meta.url)));
 const j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const water=j.meshes.flatMap(m=>m.primitives).filter(m=>j.materials[m.material]?.name==='Filigrane de pluie');
 assert.equal(water.length,1);
 assert.equal(j.accessors[water[0].indices].count,6);
 const uv=j.accessors[water[0].attributes.TEXCOORD_0];
 assert.equal(uv.count,4);
 const mask=readFileSync(new URL('../dist/assets/m17/carrefour-ruissellement.webp',import.meta.url));
 assert.equal(mask.toString('ascii',8,12),'WEBP');assert.ok(mask.length<26000);
 const rubble=ZONES[6].colliders.filter(c=>c.kind==='gravats');
 assert.equal(rubble.length,2);
 assert.ok(rubble.every(c=>Math.abs(c.z+115)-c.w/2>5));
});

test('les miradors du Carrefour se détachent au-dessus du contrôle sans rétrécir le portique',()=>{
 const z=ZONES[6],towers=z.colliders.filter(c=>c.kind==='Mirador du Carrefour').sort((a,b)=>a.z-b.z);
 assert.equal(towers.length,2);
 assert.ok(towers[1].h-towers[0].h>1);
 assert.ok(towers.every(t=>Math.abs(t.z+115)-t.d/2>10));
 const gate=z.colliders.filter(c=>c.kind==='Portique du Carrefour').sort((a,b)=>a.x-b.x);
 assert.equal(gate.length,2);
 assert.ok(gate[1].x-gate[1].w/2-(gate[0].x+gate[0].w/2)>=14);
 const fixtures=z.lights.filter(l=>l.y>8.5&&l.power>2);
 assert.equal(fixtures.length,2);
 assert.notEqual(fixtures[0].color,fixtures[1].color);
 assert.ok(fixtures.every(l=>towers.some(t=>t.z===l.z&&Math.abs(t.x-l.x)<1.55&&l.y>t.h)));
});

test('la préfecture du Carrefour partage son verre texturé et garde son emprise',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/m17/zone-7.glb.gz',import.meta.url)));
 const j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const prim=name=>j.meshes.flatMap(m=>m.primitives).find(p=>j.materials[p.material]?.name===name);
 assert.ok(j.accessors[prim('Verre Épars froid').indices].count>=240);
 assert.ok(j.accessors[prim('Calcaire ombré ORDRE').indices].count>=320);
 const rot=ZONES[6].colliders.find(c=>c.kind==='rotonde');
 assert.deepEqual([rot.x,rot.z,rot.w,rot.d,rot.h],[123.796,-115.5,9.185,16.7,19.25]);
});

test('la Place de la résistance utilise des feuillages détourés et un sol humide légers',async()=>{
 const z=ZONES[7],payload=readFileSync(new URL('../dist/assets/m17/zone-8.glb.gz',import.meta.url));
 assert.ok(payload.length<930000&&z.triangles<58000);
 const glb=gunzipSync(payload),j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 assert.equal(glb.length,z.bytes);
 for(const name of ['Feuillage Résistance','Bronze patiné Résistance','Filigrane de pluie']){
  assert.ok(j.materials.some(m=>m.name===name),name);
 }
 const {RESISTANCE_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.ok(RESISTANCE_GLINTS.every(g=>z.lights.some(l=>Math.hypot(l.x-g.x,l.y-g.y,l.z-g.z)<.03)));
 assert.ok(readFileSync(new URL('../dist/assets/m17/resistance-feuillage.webp',import.meta.url)).length<41000);
 const shadow=readFileSync(new URL('../dist/assets/m17/resistance-shadows.png',import.meta.url));
 assert.equal(shadow.readUInt32BE(16),384);
 assert.ok(shadow.length<55000);
});

test('les postes de la Résistance restent sur les bords et les lampes suivent leurs marquises',async()=>{
 const z=ZONES[7],inCamp=k=>/^(Pied de marquise|Panneau de liaison|Table de camp|Tabouret de camp|Réserve vivres|Palette de réserve) Résistance$/.test(k);
 const props=z.colliders.filter(c=>inCamp(c.kind));
 assert.equal(props.filter(c=>c.kind==='Pied de marquise Résistance').length,12);
 assert.ok(props.every(c=>Math.abs(c.x-105)-c.w/2>=9.3));
 assert.ok(props.some(c=>c.x<95)&&props.some(c=>c.x>115));
 assert.equal(props.filter(c=>c.kind==='Table de camp Résistance').length,2);
 const {RESISTANCE_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.equal(RESISTANCE_GLINTS.filter(l=>l.y===2.41).length,2);
 assert.ok(RESISTANCE_GLINTS.every(g=>z.lights.some(l=>Math.hypot(l.x-g.x,l.y-g.y,l.z-g.z)<.03)));
 assert.ok(readFileSync(new URL('../dist/assets/m17/resistance-canevas.webp',import.meta.url)).length<8000);
});

test('la sortie HELIX tire ses reflets des vraies sources et garde sous la passerelle 6 m de hauteur',async()=>{
 const z=ZONES[8],t=z.colliders.filter(c=>c.kind==='Tour de sortie HELIX'),beam=z.colliders.find(c=>c.kind==='Poutre haute HELIX');
 assert.equal(t.length,2);
 assert.ok(t.every(c=>Math.abs(c.x-105)-c.w/2>7.5));
 assert.ok(beam.y>=6.16&&Math.abs(beam.x-105)<.02);
 const {HELIX_GLINTS}=await import('../dist/m17-wet-street.js');
 assert.ok(HELIX_GLINTS.every(g=>z.lights.some(l=>Math.hypot(l.x-g.x,l.y-g.y,l.z-g.z)<.03)));
 assert.ok(readFileSync(new URL('../dist/assets/m17/zone-9.glb.gz',import.meta.url)).length<375000&&z.triangles<21500);
 assert.ok(readFileSync(new URL('../dist/assets/m17/helix-shadows.png',import.meta.url)).length<45000);
 assert.ok(readFileSync(new URL('../dist/assets/m17/helix-portique.webp',import.meta.url)).length<30000);
});

test('la perspective de HELIX prolonge réellement l’asphalte sans ajouter de collision à l’horizon',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/m17/zone-9.glb.gz',import.meta.url)));
 const j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const prim=name=>j.meshes.flatMap(m=>m.primitives).find(p=>j.materials[p.material]?.name===name);
 const road=j.accessors[prim('Asphalte HELIX').attributes.POSITION];
 assert.ok(road.max[2]>=177&&road.min[2]<=43.1);
 assert.ok(road.min[1]<-.23&&road.max[1]<.06);
 assert.ok(ZONES[8].colliders.every(c=>c.z<92),'aucune nouvelle collision sur les décors lointains');
});

test('les traitements de bord HELIX n’ajoutent aucun obstacle au passage de la campagne',()=>{
 const z=ZONES[8],props=z.colliders.filter(c=>/^(Chicane de bord HELIX|Sacs de bord HELIX)$/.test(c.kind));
 assert.equal(props.length,3);
 assert.ok(props.every(c=>Math.abs(c.x-105)-c.w/2>=7&&c.z<55));
 const maps=['diff','nor','rough'].map(name=>readFileSync(new URL('../dist/assets/m17/helix-asphalte_'+name+'_512.jpg',import.meta.url)));
 assert.ok(maps.every(m=>m.readUInt16BE(0)===0xffd8));
 assert.ok(maps.reduce((n,m)=>n+m.length,0)<125000);
});

test('le dépôt HELIX reste derrière la bordure et ses ouvertures restent visibles',()=>{
 const z=ZONES[8],c=z.colliders.find(p=>p.kind==='Poste de service HELIX');
 const rails=z.colliders.filter(p=>p.kind==='Clôture du dépôt HELIX');
 assert.equal(rails.length,3);assert.ok(c&&c.x+c.w/2<90);
 assert.ok(rails.every(p=>p.x+p.w/2<92));
 const ordered=rails.sort((a,b)=>a.z-b.z);
 assert.ok(ordered.every((p,i)=>!i||p.z-p.d/2-(ordered[i-1].z+ordered[i-1].d/2)>=2.4));
 const canopies=z.colliders.filter(p=>p.kind==='Pied d’auvent HELIX');
 assert.equal(canopies.length,2);
 assert.ok(canopies.every(p=>p.x-p.w/2>114));
});

test('HELIX distingue le panneau du portique, la coupole et le halo lointain en trois matières légères',()=>{
 const glb=gunzipSync(readFileSync(new URL('../dist/assets/m17/zone-9.glb.gz',import.meta.url)));
 const j=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 const prim=name=>j.meshes.flatMap(m=>m.primitives).find(p=>j.materials[p.material]?.name===name);
 assert.ok(prim('Plaque horizon HELIX')&&prim('Plaque portique HELIX'));
 assert.ok(j.accessors[prim('Coupole HELIX').indices].count>=250);
 assert.equal(j.accessors[prim('Halo horizon HELIX').indices].count,12);
 assert.ok(['signal','brume'].reduce((n,k)=>n+readFileSync(new URL('../dist/assets/m17/helix-horizon-'+k+'.webp',import.meta.url)).length,0)<21000);
});
