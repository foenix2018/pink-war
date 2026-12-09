import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM01bisStation,m01bisStationCameras} from '../dist/m01bis-station.js';
import {m01bisStorage} from '../dist/m01bis-save.js';

test('opening edition has its own three concept sectors and bounded lighting',()=>{
  const scene=new T.Scene(),art=createM01bisStation(T,scene);
  assert.deepEqual(art.stats().concepts,[1,2,3]);
  assert.ok(art.stats().objects<35);
  art.root.updateMatrixWorld(true);
  // Service opening x[-83.5,-80.5], z=44. No new solid intercept on approach.
  const ray=new T.Raycaster(new T.Vector3(-82,1.63,39),new T.Vector3(0,0,1),0,8);
  assert.equal(ray.intersectObject(art.root,true).length,0);
  const lamp=scene.children.find(o=>o.isPointLight);
  for(const cam of Object.values(m01bisStationCameras)){
    art.update(new T.Vector3(...cam));
    assert.ok(art.root.visible&&lamp.intensity>0);
  }
  art.update({x:29,y:2,z:-83});assert.equal(art.root.visible,false);assert.equal(lamp.intensity,0);
});
test('1 bis checkpoint writes and deletion cannot touch the shipped campaign',()=>{
  const data=new Map([['mission-ghju','production']]);
  const s=m01bisStorage({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)});
  assert.equal(s.getItem('mission-ghju'),undefined);
  s.setItem('mission-ghju','preview');assert.equal(s.getItem('mission-ghju'),'preview');
  s.removeItem('mission-ghju');assert.equal(data.get('mission-ghju'),'production');
});
