import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {ZONES} from '../dist/m17-zones-data.js';
import {STREET_PAVE_CHARTS,streetPaveUV} from '../dist/m17-street-surfaces.js';

const asset=name=>readFileSync(new URL('../dist/assets/m17/'+name,import.meta.url));
function readGlb(z){
 const b=gunzipSync(asset('zone-'+z+'.glb.gz'));
 assert.equal(b.length,ZONES[z-1].bytes);
 const n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n)),base=28+n;
 function arr(id){
  const a=j.accessors[id],v=j.bufferViews[a.bufferView],pos=base+(v.byteOffset??0)+(a.byteOffset??0);
  const bytes=a.componentType===5125?4:a.componentType===5123?2:a.componentType===5121?1:4;
  const count=a.type==='VEC3'?3:1;
  return Array.from({length:a.count},(_,i)=>Array.from({length:count},(_,k)=>{
   const loc=pos+i*(v.byteStride??bytes*count)+k*bytes;
   return a.componentType===5126?b.readFloatLE(loc):a.componentType===5125?b.readUInt32LE(loc):bytes===2?b.readUInt16LE(loc):b.readUInt8(loc);
  }));
 }
 return j.meshes.flatMap(m=>m.primitives).flatMap(p=>{
  const name=j.materials[p.material].name;
  if(!/^(Pavés continus Vesper|Trottoir|Bordure granit|Mortier de rive)/.test(name))return [];
  const xyz=arr(p.attributes.POSITION);
  const idx=p.indices===undefined?xyz.map((_,i)=>[i]):arr(p.indices);
  const triangles=[];
  for(let i=0;i<idx.length;i+=3)triangles.push({name,tri:[xyz[idx[i][0]],xyz[idx[i+1][0]],xyz[idx[i+2][0]]]});
  return triangles;
 });
}
function hit(o,x,z){
 const [a,b,c]=o.tri;
 const den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
 if(Math.abs(den)<1e-8)return;
 const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den;
 const v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,w=1-u-v;
 if(Math.min(u,v,w)<-1e-7)return;
 return a[1]*u+b[1]*v+c[1]*w;
}
test('échantillons des trois débouchés : les pavés restent au même niveau et rien ne les recouvre',()=>{
 const faces=[1,2,3].flatMap(readGlb);
 const lanes=[[-145,67,0,1],[-136.5,45,1,0],[-92,45,1,0]];
 for(const [x,z,dx,dz] of lanes)for(const along of [-3.45,-1.34,-.03,.03,1.52,3.54])for(const offset of [-3.2,-1.59,0,1.59,3.2]){
  const X=x+dx*along-dz*offset, Z=z+dz*along+dx*offset;
  const h=faces.flatMap(o=>{const y=hit(o,X,Z);return y===undefined?[]:[{y,name:o.name}];}).sort((a,b)=>b.y-a.y);
  assert.match(h[0]?.name??'',/^Pavés continus Vesper/, X+','+Z+' '+JSON.stringify(h[0]));
  assert.ok(Math.abs(h[0].y-.046)<.0001);
 }
});
test('bâtiments, objets, stations, collisions et éclairages restent en place',()=>{
 const before=['1c88617ff1b1c698ae95406cbb9ba16caa80b2d4966db71946d7e04658e74dee','c8e2747eb7e2d502158d1b50cb57590c25932aac9a8f3530d707c0854a30699c','9d7c490c11e13aee8f25f126c9a50c44a2f2709d4d4631976500e834a66a8d76'];
 for(const [i,z] of ZONES.slice(0,3).entries())assert.equal(createHash('sha256').update(JSON.stringify([z.colliders,z.lights])).digest('hex'),before[i]);
});
test('les deux textures de pavés se joignent en coordonnées métriques et ne bouclent pas',()=>{
 const samples=[[-140.7,44.9],[-136.51,45]];
 for(const c of Object.values(STREET_PAVE_CHARTS))for(const [x,z] of samples) {
  const [u,v]=streetPaveUV(c,x,z); assert.ok(u>0&&u<1&&v>0&&v<1);
  assert.ok(Math.abs(c.x1+u*(c.x2-c.x1)-x)<1e-8&&Math.abs(c.z1+v*(c.z2-c.z1)-z)<1e-8);
 }
 const files=['nord','est'].flatMap(s=>['couleur','relief'].map(k=>asset('vesper-paves-'+s+'-'+k+'-compact.webp')));
 assert.ok(files.reduce((a,b)=>a+b.length,0)<590*1024);
 const loader=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(loader,/t.wrapS=t.wrapT=T.ClampToEdgeWrapping/);
});
