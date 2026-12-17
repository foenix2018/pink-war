import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachM01LivedIn} from '../dist/m01bis-lived-in.js';
import {YARD_EVAC,STREET_EVAC,HANGAR_EVAC} from '../dist/m01bis-lived-in-plan.js';
import {canOccupy,FIELD_SECTORS,OPENING} from '../dist/m01bis-world.js';

const flags=[true,true,true,true,true,true,true,true,true,true];
const reach=(start,end)=>{
 const grid=.4, nearest=p=>p.map(c=>Math.round(c/grid)), [x,z]=nearest(start),
 [ex,ez]=nearest(end), queue=[[x,z]], seen=new Set([x+':'+z]);
 for(let k=0;k<queue.length;k++){
  const [a,b]=queue[k];if(a===ex&&b===ez)return true;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const u=a+dx,v=b+dz,key=u+':'+v;
   if(!seen.has(key)&&canOccupy(u*grid,v*grid,.34,...flags)){seen.add(key);queue.push([u,v]);}
  }
 }
 return false;
};

test('AEGIS racks and street stretchers are solid, with open chapter route and interaction access',()=>{
 for(const [x,z] of [...YARD_EVAC,...STREET_EVAC,...HANGAR_EVAC])assert(!canOccupy(x,z,.29,...flags));
 for(const prop of STREET_EVAC)assert(FIELD_SECTORS[8].props.includes(prop));
 for(const [from,to] of [
  [[-2.1,19.1],[0,1.5]], [[0,1.5],OPENING[1].at], [[0,1.5],OPENING[2].at],
  [[0,1.5],OPENING[5].at], [[2,-40.5],[17.4,-41.65]], [[17.4,-41.65],OPENING[8].at],
  [[17.4,-41.65],[61.5,-39.8]], [OPENING[8].at,[28,-53.63]],
 ])assert(reach(from,to),JSON.stringify({from,to}));
});

test('each sector has a bounded, merged geometry pass in both quality profiles',()=>{
 for(const kind of ['station','street','annex','west','viaduct','a3','archives','greenhouse']){
  const count=low=>{
   const scene=new T.Scene(),layer=attachM01LivedIn(T,scene,kind,{low});
   let calls=0,tris=0;
   layer.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;calls++;tris+=(g.index?.count??g.getAttribute('position').count)/3;
    assert.equal(g.getAttribute('color').count,g.getAttribute('position').count);
    assert(Number.isFinite(g.boundingSphere.radius));
    assert(m.receiveShadow);
   });
   assert(calls>0&&calls<=34,kind+': '+calls+' calls');
   if(kind==='station'){
    // The yard and the interior never incur the whole installed budget:
    // each group is bounded independently for the compact renderer.
    for(const group of layer.children){
     const n=group.children.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3,0);
     assert(n<10600,group.name+': '+n+' tris');
    }
   }else assert(tris<12000,kind+': '+tris+' tris');
   return tris;
  };
  assert(count(true)<count(false),kind);
 }
});

test('new solid visual footprints and collision extents agree',()=>{
 for(const [kind,colliders] of [['station',YARD_EVAC],['street',STREET_EVAC]]){
  const scene=new T.Scene(),layer=attachM01LivedIn(T,scene,kind);
  const props=kind==='station'?layer.children[0].children:layer.children;
  for(const [i,[x,z,hx,hz]] of colliders.entries()){
   const bounds=props[i*2].geometry.boundingSphere.center;
   assert(Math.abs(bounds.x-x)<.25&&Math.abs(bounds.z-z)<.25);
   for(const mesh of props.slice(i*2,i*2+2)){
    mesh.geometry.computeBoundingBox();
    const {min,max}=mesh.geometry.boundingBox;
    assert(min.x>=x-hx&&max.x<=x+hx);
    assert(min.z>=z-hz&&max.z<=z+hz);
   }
  }
 }
});
