import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M03_LOADING_RAMP as R,M03_STRETCHER_LIFT as D} from '../dist/m03-loading-ramp.js';
import {extraObstacles,VAN_PATH,VAN} from '../dist/m03-layout.js';
import {sectorTraversal} from '../dist/m03-sector.js';
import {createMedicalRailcar,createStretcherLift} from '../dist/m03-industrial-models.js';
import {ArenaGame} from '../dist/game-logic.js';

const M=Object.fromEntries(['dark','galva','yellow','white','paint','red','glass','rubber','neonAmber'].map(key=>[key,new T.MeshStandardMaterial()]));
const near=(a,b)=>Math.abs(a-b)<.016;
const lift=extraObstacles().find(o=>o.kind==='stretcher-lift');
test('the dock lift is aligned to the medical carriage and physically supported by the fixed plate',()=>{
 assert.ok(D.x-D.coachX+.92<(8.4-.15)/2);
 assert.ok(D.x1>R.x1&&D.x2<R.x2-1.6);
 assert.equal(D.base,R.head);
 assert.ok(D.z1<=R.trainZ&&D.z2<R.footZ);
 const station=VAN_PATH.at(-1);
 assert.ok(station.z-VAN.halfLength-D.z2>4);
 for(const low of [true,false]){
  const mesh=createStretcherLift(T,M,{low});
  const coach=createMedicalRailcar(T,{M,stretcherDoor:D.x-D.coachX,low});
  coach.position.set(D.coachX,0,-96);
  const clip=new T.Box3().setFromObject(mesh);
  for(const [a,b] of [[clip.min.y,D.base],[clip.max.y,D.hullTop],[clip.min.z,D.z1],[clip.max.z,D.z2]]) assert.ok(near(a,b),[a,b]);
  assert.ok(clip.min.x>=D.x1-.025&&clip.max.x<=D.x2+.025);
  const ray=new T.Raycaster(new T.Vector3(D.x+.42,1.96,-93.8),new T.Vector3(0,0,-1));
  coach.updateMatrixWorld(true);
  assert.ok(ray.intersectObject(coach,true)[0].point.z>-94.45,'door has a physical relief rather than a flush graphic');
  let n=0;
  mesh.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
  assert.ok(n<(low?3600:4600),n);
 }
});
test('a player is stopped by the gate while the side lane stays walkable',()=>{
 const t=sectorTraversal({stairs:[],decks:[]});
 assert.ok(near(lift.y,D.base)&&near(lift.y+lift.height,D.hullTop));
 const run=x=>{
  const game=new ArenaGame(extraObstacles(),Math.random,t,'ghju');game.reset('ghju');
  Object.assign(game.player,{x,z:-91.0,elevation:0,grounded:true,verticalSpeed:0});
  game.state='playing';
  for(let i=0;i<120;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  return game.player;
 };
 const stopped=run(D.x),pass=run(81.25);
 assert.ok(stopped.z>D.z2&&stopped.z<D.z2+.65,stopped.z);
 assert.ok(pass.z<stopped.z-.7,pass.z);
 assert.ok(near(pass.elevation,R.head),pass.elevation);
});
