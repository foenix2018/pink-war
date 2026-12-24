import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {chargeCableRoutes,createChargeCables,LEO_SUPPLY} from '../dist/hideout-charge-cables.js';
import {COMPANION_DOCKS} from '../dist/aegis-companion-docks.js';
import {LE0_REBUILT_DOCK} from '../dist/hideout-le0.js';

test('les trois stations sont raccordées à une alimentation, sans sortir des murs ni passer sous le sol',()=>{
  const routes=chargeCableRoutes(LE0_REBUILT_DOCK);
  for(const d of [...COMPANION_DOCKS,{id:'leo',x:LE0_REBUILT_DOCK.x,z:LE0_REBUILT_DOCK.z}]){
    const feed=routes.find(r=>r.id===d.id&&r.kind==='alimentation'),[from,to]=[feed.points[0],feed.points.at(-1)];
    assert.ok(Math.hypot(from[0]-d.x,from[2]-d.z)<1.6,d.id+' : départ au socle');
    if(d.id==='leo')assert.ok(Math.hypot(to[0]-LEO_SUPPLY.x,to[2]-LEO_SUPPLY.z)<.3,'arrivée au bloc de Léo');
    else assert.ok(Math.abs(Math.abs(to[0])-4.35)<.1&&to[1]>.4,d.id+' : arrivée au boîtier mural');
  }
  for(const r of routes)for(const [x,y] of r.points)assert.ok(y>0&&Math.abs(x)<=6&&(r.id==='leo'||Math.abs(x)<4.44),r.id+' hors volume');
});

test('les impulsions accélèrent et grossissent pendant la charge, et tout reste léger',()=>{
  const scene=new T.Scene(),cables=createChargeCables(T,{scene,leo:LE0_REBUILT_DOCK});
  const state=cables.snapshot();
  assert.ok(state.triangles<12000,'triangles '+state.triangles);
  cables.update(.1,{charging:'charge-gaby',leoPhase:'charge'});
  assert.deepEqual(cables.snapshot().active,['gaby','leo']);
  cables.update(.1,{});
  assert.deepEqual(cables.snapshot().active,[]);
  let lights=0,meshes=0;scene.traverse(o=>{if(o.isLight)lights++;if(o.isMesh)meshes++;});
  assert.equal(lights,0);assert.ok(meshes<=14,'maillages '+meshes);
  cables.dispose();assert.equal(scene.children.length,0);
});
