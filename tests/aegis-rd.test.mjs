import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {extendRefugeLayout,createRefugeTraversal,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {RD_STATIONS,RD_DECKS,RD_COLLIDERS,RD_STAFF,rdPoint,rdLabPoint,isRDPortalObstacle} from '../dist/aegis-rd-layout.js';
import {PLANQUE_ZONES} from '../dist/planque-decor.js';
import {planqueSolides} from '../dist/planque-solides.js';
import {lireZone} from '../dist/m18-rendu.js';
const layout=()=>{const l=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]});l.colliders=l.colliders.filter(c=>c.id!=='rd-access-infill').concat(planqueSolides(PLANQUE_ZONES.map(q=>q.id)).filter(q=>!isRDPortalObstacle(q)));return l;};
test('courtyard → R&D, both stations and back, same floor, all collisions and real baked furniture',()=>{
 const l=layout(),nav=createHideoutNavigation(l),from=REFUGE_STATIONS.find(q=>q.id==='cour');
 for(const station of RD_STATIONS){
  assert.ok(nav.inRoom(station,'rd-labo'));assert.ok(nav.free(station.x,station.z,station.y));
  for(const [a,b] of [[from,station],[station,from]]){
   const path=nav.path(a,b);assert.ok(path?.length);assert.ok(path.every(p=>p.elevation===-4.6));
   assert.ok(Math.hypot(path.at(-1).x-b.x,path.at(-1).z-b.z)<.05);
   const p={...a,elevation:-4.6,worldCanWalk:createRefugeTraversal().canWalk,worldBounds:createRefugeTraversal().bounds};
   for(const next of path){const n=Math.ceil(Math.hypot(next.x-p.x,next.z-p.z)/.06);for(let i=0;i<n;i++){const dx=next.x-p.x,dz=next.z-p.z,dist=Math.hypot(dx,dz);if(dist<.01)break;const step=Math.min(.06,dist);moveInArena(p,dx*step/dist,dz*step/dist,.31,l.colliders);}}
   assert.ok(Math.hypot(p.x-b.x,p.z-b.z)<.15,JSON.stringify(p));
  }
 }
 assert.equal(RD_STAFF.length,2);
});
test('bridge remains walkable; outer and jump perimeters, walls, tank and test stand stay solid',()=>{
 const l=layout(),t=createRefugeTraversal(),nav=createHideoutNavigation(l);
 for(let z=0;z<=72;z+=.2){const p=rdPoint(0,z);assert.equal(t.height(p.x,p.z,0,-4),-4.6);assert.ok(nav.free(p.x,p.z,p.y),JSON.stringify(p));}
 for(const [x,z] of [[-2.61,10],[2.61,10],[-15.1,30],[15.1,30],[24.6,66]]){
  const outside=rdPoint(x,z);assert.equal(t.canWalk(outside.x,outside.z,.55,{...rdPoint(x>20?23:0,z),elevation:3}),false);
 }
 for(const c of RD_COLLIDERS.filter(c=>['rd-tank','rd-test-cell','rd-console'].includes(c.kind)))assert.equal(nav.free(c.x,c.z,-4.6),false,c.id);
 // No newly opened passage on the lower or private floor.
 assert.equal(nav.free(36,32.75,-9.2),false);assert.equal(nav.free(36,32.75,0),false);
});
test('right-bank building has a real central access, while its external walls and cavern central avenue stay distinct',()=>{
 const l=layout(),nav=createHideoutNavigation(l);
 for(const old of [[-8,33.23],[8,33.23],[-11.55,37],[11.55,37]]){
  const p=rdLabPoint(...old);assert.equal(nav.free(p.x,p.z,p.y),false,JSON.stringify(p));
 }
 const door=rdLabPoint(0,33.23);assert.ok(nav.free(door.x,door.z,door.y));
 assert.ok(nav.clear(rdPoint(0,20.6),rdPoint(0,59)));
 for(const s of RD_STATIONS){assert.ok(s.z<RD_STAFF[0].z+15);assert.ok(nav.path(rdPoint(0,34),s)?.length);}
});
function h(name,cut){const b=gunzipSync(readFileSync(new URL('../dist/assets/planque/'+name+(cut?'-rd':'')+'.bin.gz',import.meta.url)));return lireZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}
function hits(zone,y,z,x0=25.3,x1=35.79){
 const ray=new T.Ray(new T.Vector3(x0,y,z),new T.Vector3(1,0,0)),p=new T.Vector3(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];let n=0;
 for(const g of zone.groups){const a=g.arrays.position,{lo,pas}=zone.pw;for(const ids of g.morceaux)for(let k=0;k<ids.length;k+=3){for(let j=0;j<3;j++){const i=ids[k+j]*4;v[j].set(lo[0]+a[i]*pas[0],lo[1]+a[i+1]*pas[1],lo[2]+a[i+2]*pas[2]);}if(ray.intersectTriangle(...v,false,p)&&p.x<x1)n++;}}
 return n;
}
test('real baked courtyard + rock are open across the full threshold only, retaining the walls on either side',()=>{
 for(const name of ['cour','grotte']){
  const before=h(name,false),after=h(name,true);
  for(const z of [30.7,31.7,32.75,33.8,34.8])for(const y of [-4.3,-3,-1.2]){assert.ok(hits(before,y,z)>0);assert.equal(hits(after,y,z),0,JSON.stringify({name,y,z}));}
  for(const z of [28.8,36.4])assert.ok(hits(after,-3,z)>0,JSON.stringify({name,z}));
 }
});
test('Blender-authored binary parses, is lightweight and includes physically aligned bridge, cave and equipment',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url)));
 assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.byteLength);
 const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),m=j.meshes;
 assert.ok(m.length<90&&m.length>15);assert.ok(j.materials.length>=10);
 const tris=m.flatMap(q=>q.primitives).reduce((n,p)=>n+j.accessors[p.indices].count/3,0);
 assert.ok(tris<160000);assert.ok(b.byteLength<12e6);console.log('Blender authored meshes:',m.length,'tris:',tris,'raw bytes:',b.byteLength);
 const positions=m.flatMap(q=>q.primitives).map(p=>j.accessors[p.attributes.POSITION]);
 assert.ok(positions.some(p=>p.max[2]>=59.9&&p.min[2]<=20.1));
});

test('actual Blender mesh keeps the central cave route clear at player height, not only its collision data',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/aile-rd.glb.gz',import.meta.url)));
 const jlen=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+jlen)),base=28+jlen;
 const rays=[-1.6,-.8,0,.8,1.6].flatMap(x=>[.5,1.15,1.8].map(y=>new T.Ray(new T.Vector3(x,y,20.65),new T.Vector3(0,0,1)))),hit=new T.Vector3(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 const read=(i,k)=>{const a=j.accessors[i],q=j.bufferViews[a.bufferView],w=a.componentType===5126||a.componentType===5125?4:a.componentType===5123?2:1,stride=a.type==='VEC3'?3*w:w,o=base+(q.byteOffset||0)+(a.byteOffset||0)+k*w;return a.componentType===5126?b.readFloatLE(o):a.componentType===5125?b.readUInt32LE(o):a.componentType===5123?b.readUInt16LE(o):b.readUInt8(o);};
 const doorwayRays=[33,34,35].flatMap(z=>[.5,1.15,1.8].map(y=>new T.Ray(new T.Vector3(1,y,z),new T.Vector3(1,0,0))));
 const wallsRays=[25,29,39,43].map(z=>new T.Ray(new T.Vector3(1,1.2,z),new T.Vector3(1,0,0))),wallHits=new Array(wallsRays.length).fill(0);
 const blocked=[];
 for(const node of j.nodes){
  if(node.mesh===undefined||node.name==='RD_Hangar_Gate')continue;const M=node.matrix?new T.Matrix4().fromArray(node.matrix):new T.Matrix4().compose(new T.Vector3(...(node.translation||[0,0,0])),new T.Quaternion(...(node.rotation||[0,0,0,1])),new T.Vector3(...(node.scale||[1,1,1])));
  for(const p of j.meshes[node.mesh].primitives){
   const ia=p.indices,pa=p.attributes.POSITION,count=j.accessors[ia].count;
   for(let i=0;i<count;i+=3){for(let k=0;k<3;k++){const n=read(ia,i+k)*3;v[k].set(read(pa,n),read(pa,n+1),read(pa,n+2)).applyMatrix4(M);}
    for(const ray of rays)if(ray.intersectTriangle(...v,false,hit)&&hit.z<59.0)blocked.push([node.name,Number(hit.z.toFixed(2))]);
    for(const ray of doorwayRays)if(ray.intersectTriangle(...v,false,hit)&&hit.x<4.2)blocked.push([node.name,'doorway',Number(hit.x.toFixed(2)),ray.origin.z]);
    for(const [k,ray] of wallsRays.entries())if(ray.intersectTriangle(...v,false,hit)&&hit.x>3.1&&hit.x<3.8)wallHits[k]++;

   }
  }
 }
 assert.equal(blocked.length,0,JSON.stringify(blocked.slice(0,8)));assert.ok(wallHits.every(n=>n>0),JSON.stringify(wallHits));
});
