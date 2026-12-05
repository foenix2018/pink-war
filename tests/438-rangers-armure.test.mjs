import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildRangerBoot,rangerAtlas,footTriangleFilter,RANGER,RANGER_ATLAS} from '../dist/hero-ranger-boots.js';

const tris=g=>(g.index?g.index.count:g.attributes.position.count)/3;
const box=g=>{g.computeBoundingBox();return g.boundingBox;};

test('rangers: real combat boot parts, one material for the boot, bounded mobile budget',()=>{
 const boot=buildRangerBoot(),names=boot.parts.map(p=>p.name);
 for(const name of ['semelle et trépointe','crampons','tige','languette','col rembourré','crochets','lacets','tirant','protège-cheville'])assert.ok(names.includes(name),name);
 // Everything but the armour ankle guard and its accent shares the boot atlas (one draw call per hero).
 assert.deepEqual([...new Set(boot.parts.map(p=>p.role))].filter(r=>!['plate','light'].includes(r)).sort(),['lace','leather','metal','rubber']);
 assert.ok(boot.triangles>2500&&boot.triangles<3600,'triangles '+boot.triangles);
 for(const p of boot.parts){const pos=p.geometry.attributes.position.array,uv=p.geometry.attributes.uv?.array;
  assert.ok(pos.every(Number.isFinite),p.name);assert.ok(uv&&uv.every(Number.isFinite),p.name+' uv');}
 // Atlas bands: the v coordinate of every atlas-mapped part stays inside its own band (u may wrap).
 const band={leather:[RANGER_ATLAS.upper[0],RANGER_ATLAS.plain[1]],rubber:RANGER_ATLAS.rubber,lace:RANGER_ATLAS.lace,metal:RANGER_ATLAS.metal};
 for(const p of boot.parts){if(!band[p.role])continue;const uv=p.geometry.attributes.uv,[lo,hi]=band[p.role];
  for(let i=0;i<uv.count;i++){const row=uv.getY(i)*RANGER_ATLAS.size;assert.ok(row>=lo&&row<=hi,`${p.name}: row ${row}`);}}
});

test('rangers: the lug tips stand on the former contact plane and the sole carries a tread',()=>{
 const boot=buildRangerBoot(),lugs=boot.parts.find(p=>p.name==='crampons').geometry,sole=boot.parts.find(p=>p.name==='semelle et trépointe').geometry;
 assert.ok(Math.abs(box(lugs).min.y-RANGER.ground)<1e-4,'lug tips at '+box(lugs).min.y);
 assert.ok(box(sole).min.y>RANGER.ground+.003,'the tread face is recessed between the lugs');
 assert.ok(tris(lugs)>=300,'forefoot chevrons and heel block');
 const min=Math.min(...boot.contact.map(p=>p.y));assert.ok(Math.abs(min-RANGER.ground)<1e-4);
 assert.ok(boot.contact.length>=60&&boot.contact.length<=220,'contact points kept few for the per-frame foot solver: '+boot.contact.length);
 // Sole outline: about 32 cm long, 11 cm wide (rig metres, before the ≈ 0.915 root scale).
 const b=box(sole);assert.ok(b.max.z-b.min.z>.30&&b.max.z-b.min.z<.34);assert.ok(b.max.x-b.min.x>.10&&b.max.x-b.min.x<.13);
 // The upper rises to the padded collar, around the ankle joint.
 const upper=box(boot.parts.find(p=>p.name==='tige').geometry);assert.ok(upper.max.y>RANGER.collar&&upper.max.y<RANGER.collar+.01);
 assert.ok(upper.min.z<RANGER.ankle[2]-.2&&upper.max.z>RANGER.ankle[2]);
});

test('rangers: painted atlas carries leather, stitching, grommets, rubber, laces and black-oxide hooks',()=>{
 const atlas=rangerAtlas(),S=RANGER_ATLAS.size,{color,ormData}=atlas;
 assert.equal(atlas.map.image.width,S);assert.equal(atlas.orm.image.height,S);
 assert.equal(atlas.map.colorSpace,T.SRGBColorSpace);assert.notEqual(atlas.orm.colorSpace,T.SRGBColorSpace);
 assert.equal(atlas.map.wrapS,T.RepeatWrapping);assert.equal(atlas.map.wrapT,T.ClampToEdgeWrapping);assert.ok(atlas.map.generateMipmaps);
 const stats=(r0,r1)=>{let thread=0,metal=0,rough=0,n=0;for(let t=r0;t<r1;t++)for(let s=0;s<S;s++){const i=(t*S+s)*4;
  if(color[i]>60&&Math.abs(color[i]-color[i+2])<14&&ormData[i+2]<128)thread++;if(ormData[i+2]>200)metal++;rough+=ormData[i+1];n++;}return{thread,metal,rough:rough/n/255,n};};
 const upper=stats(...RANGER_ATLAS.upper),rubber=stats(...RANGER_ATLAS.rubber),hooks=stats(...RANGER_ATLAS.metal),lace=stats(...RANGER_ATLAS.lace);
 assert.ok(upper.thread>1000,'stitched edges on the upper: '+upper.thread);
 assert.ok(upper.metal>150&&upper.metal<upper.n*.01,'eyelet grommets only: '+upper.metal);
 assert.ok(upper.rough>.5&&upper.rough<.75,'satin leather, not plastic: '+upper.rough);
 assert.ok(rubber.rough>.82&&rubber.metal===0);assert.equal(hooks.metal,hooks.n);assert.ok(lace.metal===0&&lace.rough>.7);
 assert.equal(rangerAtlas(),atlas,'painted once and shared by both heroes');
});

test('rangers: the undersuit foot is hidden inside the boot, the leg stays',()=>{
 const bones=['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase'].map(name=>Object.assign(new T.Bone(),{name}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Array(9*3).fill(0),3));
 const idx=[[2,1,0,0],[2,0,0,0],[2,3,0,0],[3,2,0,0],[3,0,0,0],[3,4,0,0],[4,3,0,0],[4,0,0,0],[1,2,0,0]].flat();
 const w=[[1,0,0,0],[1,0,0,0],[.7,.3,0,0],[.6,.4,0,0],[1,0,0,0],[.5,.5,0,0],[.8,.2,0,0],[1,0,0,0],[.9,.1,0,0]].flat();
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));
 const foot=footTriangleFilter(g,bones);
 assert.equal(foot(0,1,2),false,'shin triangle (dominant LeftLeg) is kept');
 assert.equal(foot(3,4,5),true,'foot triangle is hidden');assert.equal(foot(6,7,8),true,'a triangle touching the toes is hidden');
 assert.equal(footTriangleFilter(new T.BufferGeometry(),bones),null,'no skinning: nothing to filter');
});
