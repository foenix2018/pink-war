import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {createCivilHero,GHJU_CIVIL_ASSET} from '../dist/lylu-civil-hideout.js';

test('GHJU can be revealed after drone flight without a loaded armour skeleton',async()=>{
 const data=readFileSync(new URL(GHJU_CIVIL_ASSET));
 // Exercise the real skin, bones and animation tracks. No image decoder in Node.
 const loader=new GLTFLoader().register(()=>({
  name:'skipImageDecode',loadTexture:async()=>new T.Texture()
 }));
 const hero=await createCivilHero(new T.Scene(),{characterId:'ghju',
  load:()=>loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')});
 hero.setMotionSource(null);
 const position={x:0,z:8.9,elevation:0,grounded:true};
 for(const visible of [false,true,true]){
  hero.update(1,.016,{position,visible});
  assert.equal(hero.root.visible,visible);
  assert.ok(Number.isFinite(hero.portraitHeight()));
 }
 hero.releaseRenderResources();
});
