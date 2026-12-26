import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {createRempartGalleryDemo} from '../dist/gallery-rempart.js';
import {canonicalRempartGalleryName,GALLERY_ENCOUNTERS} from '../dist/gallery-collection.js';

test('B-11 is the gallery dossier name, with old R-11 links and the elite encounter retained',()=>{
 assert.equal(canonicalRempartGalleryName('R-11'),'B-11');assert.equal(canonicalRempartGalleryName('REMPART B-11'),'B-11');assert.equal(canonicalRempartGalleryName('BR-11'),'BR-11');
 assert.ok(GALLERY_ENCOUNTERS.some(e=>e.form==='bulwark'&&e.model.includes('B-11')));
 const html=readFileSync(new URL('../dist/galerie.html',import.meta.url),'utf8'),js=readFileSync(new URL('../dist/gallery-3d.js',import.meta.url),'utf8');
 assert.match(html,/\["B-11","REMPART"/);assert.match(html,/'B-11':400/);assert.match(html,/id="rempart-fire"/);assert.match(js,/'B-11':'bulwark'/);assert.match(js,/!actor\.rempart/);assert.match(js,/if\(showRempartFallback\(name\)\)return/);assert.match(js,/rempart\.html\?gallery=1/);assert.match(js,/clearRempartFallback\(\);questAR/);
});
test('normal and elite gallery entries use the game factory, accelerate, flash on a tube, and stop',()=>{
 const factory=createEnemyFactory({monster:{envMap:null}},{detail:'low'});
 for(const elite of [false,true]){
  const root=factory.create(elite,true,'bulwark'),demo=createRempartGalleryDemo(root,{elite});
  const scene=new T.Group();scene.scale.setScalar(.78);scene.rotation.y=.4;scene.position.set(.1,.22,-.3);scene.add(root);scene.updateMatrixWorld(true);
  assert.ok(root.userData.designRevision.includes('V3'));assert.equal(root.userData.modelStats.mechanicalBones,1);assert.equal(root.userData.skeleton.bones.length,42);
  const flash=root.getObjectByName('B-11 / éclat de démonstration');demo.animate(100,.016);assert.equal(root.userData.rotorSpeed,0);assert.equal(flash.visible,false);
  demo.setFiring(true);let flashes=0,distinct=0,lastFlash=false,rotated=false;
  for(let i=0;i<120;i++){
   demo.animate(100+i/60,1/60);scene.updateMatrixWorld(true);
   if(root.userData.rotorSpeed>20)rotated=true;
   if(flash.visible){flashes++;if(!lastFlash)distinct++;const origin=flash.getWorldPosition(new T.Vector3());const best=Math.min(...Array.from({length:8},(_,b)=>origin.distanceTo(root.userData.muzzle(b).origin)));assert.ok(best<.0005,`flash offset ${best}`);}
   lastFlash=flash.visible;
  }
  assert.ok(rotated&&flashes>=3&&distinct>=3);demo.setFiring(false);assert.equal(flash.visible,false);
  for(let i=0;i<120;i++)demo.animate(103+i/60,1/60);assert.equal(root.userData.rotorSpeed,0);assert.equal(demo.isFiring(),false);
  demo.dispose();assert.equal(root.getObjectByName('B-11 / éclat de démonstration'),undefined);
 }
});
