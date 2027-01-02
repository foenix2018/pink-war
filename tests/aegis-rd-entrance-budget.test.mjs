import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.core.min.js';
import {partitionRDAirlockVisibility} from '../dist/aegis-rd-entrance-budget.js';
import {createRDAirlock} from '../dist/aegis-rd-airlock.js';
import {mettreAuRepos} from '../dist/sortie-memoire.js';

// Read the actual Blender glTF primitives used by the game. No replacement
// geometry is used in this regression, and no DOM/image stubs are necessary
// for the material-factor-only tunnel and doors.
function originalEntrance(file='../dist/assets/aegis-rd/aile-rd.glb.gz'){
 const raw=gunzipSync(readFileSync(new URL(file,import.meta.url))),length=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+length)),base=28+length;
 const materials=new Map(),types={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array,5122:Int16Array,5120:Int8Array},sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},attrs={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color',TANGENT:'tangent'};
 function access(i){const a=j.accessors[i],v=j.bufferViews[a.bufferView],A=types[a.componentType],n=sizes[a.type],off=base+(v.byteOffset??0)+(a.byteOffset??0),data=new A(a.count*n),src=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);for(let k=0;k<a.count;k++)for(let d=0;d<n;d++){const p=off+k*(v.byteStride??n*A.BYTES_PER_ELEMENT)+d*A.BYTES_PER_ELEMENT;data[k*n+d]=A===Float32Array?src.getFloat32(p,true):A===Uint32Array?src.getUint32(p,true):A===Uint16Array?src.getUint16(p,true):A===Int16Array?src.getInt16(p,true):A===Int8Array?src.getInt8(p):src.getUint8(p);}return new T.BufferAttribute(data,n,!!a.normalized);}
 function material(i){if(!materials.has(i))materials.set(i,new T.MeshStandardMaterial({name:j.materials[i].name}));return materials.get(i);}
 function mesh(p){const g=new T.BufferGeometry();for(const [id,i] of Object.entries(p.attributes))g.setAttribute(attrs[id]??id,access(i));g.setIndex(access(p.indices));return new T.Mesh(g,material(p.material));}
 const root=new T.Group();root.position.set(26.7,-4.6,32.75);root.rotation.y=Math.PI/2;
 for(const n of j.nodes.filter(o=>/^01\s*\||^RD_(?:Door_[AB]_[LR]|Indicator_[AB])$/.test(o.name))){const primes=j.meshes[n.mesh].primitives,o=primes.length===1?mesh(primes[0]):new T.Group();if(primes.length!==1)for(const p of primes)o.add(mesh(p));o.name=n.name;o.userData={...n.extras};o.position.set(...(n.translation??[0,0,0]));o.quaternion.set(...(n.rotation??[0,0,0,1]));o.scale.set(...(n.scale??[1,1,1]));root.add(o);}
 return root;
}
function triangles(root){const rows=[];root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,attributes=Object.entries(g.attributes).sort(([a],[b])=>a.localeCompare(b)),ix=g.index.array;for(let t=0;t<ix.length;t+=3){const h=createHash('sha256');h.update(o.material.name);for(let k=t;k<t+3;k++)for(const [name,a] of attributes){const stride=a.itemSize*a.array.BYTES_PER_ELEMENT;h.update(name);h.update(Buffer.from(a.array.buffer,a.array.byteOffset+ix[k]*stride,stride));}rows.push(h.digest('hex'));}});return rows.sort();}
test('Native Blender sas mesh partition retains every position, normal, UV and material without a duplicate triangle',()=>{
 const root=originalEntrance(),before=triangles(root);const {entry,body,stats}=partitionRDAirlockVisibility(T,root);assert.deepEqual(triangles(root),before);assert.equal(root.visible,true);assert.ok(stats().triangles<8000&&stats().triangles>6000,JSON.stringify(stats()));assert.ok(body.children.length>0);
 body.visible=false;let shown=0;root.traverseVisible(o=>{if(o.isMesh)shown++;});assert.equal(shown,stats().meshes);for(const id of ['A','B'])for(const side of ['L','R'])assert.ok(entry.getObjectByName(`RD_Door_${id}_${side}`));console.log('Native SAS triangles persistent:',stats().triangles,'of',before.length);
});
test('Deep-R&D GPU rest never disposes the retained airlock buffers; opening still moves the original four leaves and colliders',()=>{
 const root=originalEntrance(),{entry,body}=partitionRDAirlockVisibility(T,root),entryBuffers=new Set(),bodyBuffers=new Set();entry.traverse(o=>{if(o.isMesh)entryBuffers.add(o.geometry);});body.traverse(o=>{if(o.isMesh)bodyBuffers.add(o.geometry);});let entryDisposed=0,bodyDisposed=0;for(const g of entryBuffers)g.addEventListener('dispose',()=>entryDisposed++);for(const g of bodyBuffers)g.addEventListener('dispose',()=>bodyDisposed++);body.visible=false;const rest=mettreAuRepos(body.children,null);assert.ok(rest.taille>0);assert.equal(entryDisposed,0);assert.equal(bodyDisposed,bodyBuffers.size);
 const nodes=Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,root.getObjectByName('RD_Door_'+x)])),lock=createRDAirlock(nodes);assert.ok(lock.control('rd-sas-a-avant'));for(let t=0;t<70;t++)lock.tick(.02,null);assert.equal(lock.snapshot().a.open,1);assert.equal(nodes.RD_Door_A_L.position.x,-1.94);assert.equal(nodes.RD_Door_A_R.position.x,1.94);assert.equal(entry.visible,true);assert.ok(lock.control('rd-sas-b-avant'));for(let t=0;t<120;t++)lock.tick(.02,null);assert.equal(lock.snapshot().a.open,0);assert.equal(lock.snapshot().b.open,1);assert.equal(nodes.RD_Door_B_L.position.x,-1.94);
});


test('The real Blender N-07 titanium cut preserves the permanent SAS entry in a nested portal group',()=>{
 const root=originalEntrance(),repl=originalEntrance('../dist/assets/aegis-rd/nano-treatment-portal.glb.gz');
 const old=root.children.find(o=>/^01\s*\|/.test(o.name)),cut=repl.children.find(o=>o.userData?.pwNanoReplaces===old.name);assert.ok(cut,'actual authored titanium replacement');old.removeFromParent();
 const portal=new T.Group();portal.name='N-07 cut portal';cut.name='NANO_Cut_0';portal.add(cut);root.add(portal);
 const before=triangles(root);const {entry,body,stats,nanoEntrance}=partitionRDAirlockVisibility(T,root,{portal});assert.deepEqual(triangles(root),before);assert.ok(nanoEntrance.length===1);assert.ok(stats().triangles>6000,JSON.stringify(stats()));body.visible=false;assert.equal(nanoEntrance[0].parent,entry);assert.ok(entry.visible);assert.ok(entry.getObjectByName('RD_Door_B_L'));
});
