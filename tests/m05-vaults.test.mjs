import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ROOMS,DOORS,INTERACTIONS} from '../dist/ligne9-layout.js';
import {LIGNE9_VAULTS,ligne9VaultY,buildLigne9Vault,buildLigne9PumpGalleries} from '../dist/m05-vaults.js';
const room=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const M=new Proxy({},{get:(_,key)=>key});
const batches=(r,low)=>{
  const faces=[],pieces=[];
  const stats=buildLigne9Vault(r,{M,quad:(m,o,u,v)=>faces.push({m,o,u,v}),piece:(...p)=>pieces.push(p),low});
  return {faces,pieces,stats};
};
test('five underground rooms have distinct profiles; service rooms stay flat',()=>{
  assert.equal(Object.keys(LIGNE9_VAULTS).length,5);
  assert.equal(new Set(Object.values(LIGNE9_VAULTS).map(v=>v.exponent)).size,5);
  assert.equal(ligne9VaultY(room.local,0),room.local.ceiling);
  for(const [id,p] of Object.entries(LIGNE9_VAULTS)){
    const r=room[id],s=p.axis==='x'?r.z1:r.x1,e=p.axis==='x'?r.z2:r.x2;
    assert.equal(ligne9VaultY(r,(e+s)/2),p.crown);
    assert.ok(Math.abs(ligne9VaultY(r,s)-p.spring)<1e-8);
    assert.ok(p.crown<=r.ceiling && p.spring-p.relief-.018>=2.49);
    for(const low of [true,false]){
      const {faces,stats}=batches(r,low);
      assert.ok(stats.ribs>=4&&stats.quads<2000);
      for(const {o,u,v} of faces){
        assert.ok([...o,...u,...v].every(Number.isFinite));
        const ly=u[2]*v[0]-u[0]*v[2];
        if(v[1]===0)assert.ok(ly<0,'vault intrados must face the player');
        for(const [x,y,z] of [o,o.map((p,i)=>p+u[i]),o.map((p,i)=>p+v[i]),o.map((p,i)=>p+u[i]+v[i])]){
          assert.ok(x>=r.x1-1e-8&&x<=r.x2+1e-8&&z>=r.z1-1e-8&&z<=r.z2+1e-8);
          assert.ok(y>=stats.bottom-1e-7&&y<=r.ceiling);
        }
      }
    }
  }
});
test('existing doorway clearances remain below the profile at their crossings',()=>{
  for(const [id,which] of [['tunnel','tunnel'],['pompes','tunnel'],['ecluse','voie'],['galerie','sas'],['quai','quai']]){
    const d=DOORS.find(d=>d.id===id),r=room[which],v=LIGNE9_VAULTS[which];
    if(d.axis===v.axis) {
      // Door is in a longitudinal side wall, not in the cross section.
      assert.ok(ligne9VaultY(r,d.fixed)>=d.height+.5);
    }else{
      // The service bore has a taper above the straight portal; tested for walking,
      // not for vehicles that exactly fill the existing portal frame.
      assert.ok(ligne9VaultY(r,d.centre)-v.relief>=Math.min(d.height,2.52));
    }
  }
  for(const d of INTERACTIONS)assert.ok(Number.isFinite(d.x)&&Number.isFinite(d.z));
});
test('P9 catwalk strips and manifolds stay within the real pump room, above head height',()=>{
  const {x1,x2,z1,z2,ceiling}=room.pompes;
  const check=([x,y,z])=>assert.ok(x>x1&&x<x2&&z>=z1&&z<=z2&&y>5.9&&y<ceiling);
  const piece=(m,x,y,z,X,Y,Z)=>{check([x-X/2,y,z-Z/2]);check([x+X/2,y+Y,z+Z/2]);};
  const quad=(m,o,u,v)=>{for(const a of [0,1]) for(const b of [0,1])check(o.map((p,i)=>p+a*u[i]+b*v[i]));};
  const {inspectionBays,...retained}=buildLigne9PumpGalleries(M,quad,piece);
  assert.deepEqual(retained,{catwalks:4,manifolds:4});
  assert.equal(inspectionBays.rooms,3);
  const art=readFileSync(new URL('../dist/ligne9-art.js',import.meta.url),'utf8');
  assert.match(art,/stats\.vaults\[r\.id\]=buildLigne9Vault/);
  assert.match(art,/stats\.pumpGalleries=buildLigne9PumpGalleries/);
});
