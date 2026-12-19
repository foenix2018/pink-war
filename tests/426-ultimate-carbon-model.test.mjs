import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {ULTIMATE_PIECES,ULTIMATE_STAGE} from '../dist/hero-ultimate-carbon.js';
import {HELMET_STAGES,ULTIMATE_HELMET_STAGE} from '../dist/hero-helmets.js';
import {createRLHGlove,GLOVE_FINISHES} from '../dist/rlh-gloves.js';

const file=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const buffer=f=>{const b=file(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const createHero=profile=>{
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  return createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const o=new T.Object3D();parent.add(o);return o;}}),profile);
};
// The real Blender pieces from disk; the carbon maps are stood in by tiny data textures (no image decoder in Node).
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
let loads=0;
const ultimateLoad=async()=>(loads++,{pieces:ULTIMATE_PIECES.map(([name])=>parsePWM(T,buffer('assets/heroes/'+name+'.pwm'))),maps:{map:map(),normalMap:map(),roughnessMap:map()}});
const indexed=(binding)=>[...binding.batch.geometry.index.array].includes(binding.first);

test('the ten Ultimate Carbon pieces are real Blender meshes, light enough for the mobile budget',()=>{
  assert.equal(ULTIMATE_STAGE,6);assert.deepEqual([...HELMET_STAGES],[4,5,6]);assert.equal(ULTIMATE_HELMET_STAGE,6);
  let total=0;const materials=new Set();
  for(const [name] of ULTIMATE_PIECES){
    const piece=parsePWM(T,buffer('assets/heroes/'+name+'.pwm'));
    const triangles=piece.primitives.reduce((n,p)=>n+p.triangles,0);total+=triangles;
    for(const p of piece.primitives)materials.add(p.material);
    assert.ok(triangles>500&&triangles<8000,name+' : '+triangles+' triangles');
  }
  assert.ok(total>15000&&total<32000,'total '+total);
  for(const m of ['uc_carbon','uc_edge','uc_glow','uc_emblem','uc_strap','uc_pouch','uc_metal'])assert.ok(materials.has(m),'matière '+m);
});

for(const profile of CHARACTERS){
  test(profile.id+' wears Ultimate Carbon on outfit 6 only: segmented plates on the bones, Shadow pauldrons removed, carbon helmet',async()=>{
    const previous=globalThis.fetch;
    globalThis.fetch=async url=>{const name=new URL(url).pathname.split('/dist/').pop();return {ok:true,arrayBuffer:async()=>buffer(name)};};
    try{
      const model=createHero(profile),before=loads,unit=installShadowUnit(model,profile,{ultimateLoad}),{ultimate,helmet,armour}=unit;
      assert.ok(await helmet.ready);
      // Downloaded on demand: nothing is fetched while the hero wears outfits 1 to 5.
      for(const level of [1,3,5])model.setLevel(level);
      assert.equal(loads,before,'aucun téléchargement avant la tenue 6');assert.equal(await ultimate.ready,false);assert.equal(ultimate.visible,false);
      model.setLevel(6);assert.equal(await ultimate.ready,true);assert.equal(loads,before+1);
      const blue=profile.id==='lylu';
      // Few draw calls: one skinned batch per shared material, bound to the hero's own skeleton.
      assert.ok(ultimate.batches.length>=5&&ultimate.batches.length<=8,'lots : '+ultimate.batches.length);
      // LED : les liserés sont des rangées de cellules (paires / impaires, deux matières jumelles), pas des rubans pleins.
      assert.ok(ultimate.ledCells>40,'cellules LED : '+ultimate.ledCells);
      const ledBatches=ultimate.batches.filter(b=>b.material===ultimate.materials.uc_glow||b.material===ultimate.materials.uc_glow2);
      assert.equal(ledBatches.length,2,'deux lots LED (cellules paires et impaires)');
      for(const b of ledBatches){assert.equal(b.castShadow,false);assert.equal(typeof b.onBeforeRender,'function');b.onBeforeRender();}
      const c1=ultimate.materials.uc_glow.color,c2=ultimate.materials.uc_glow2.color;assert.ok(blue?c1.b>c1.r&&c2.b>c2.r:c1.r>c1.b&&c2.r>c2.b,'la teinte reste celle du héros pendant le clignotement');
      for(const b of ultimate.batches){assert.ok(b.isSkinnedMesh);assert.equal(b.skeleton,model.nativeSkeleton);assert.equal(b.userData.ultimateCarbon,true);}
      const glow=ultimate.materials.uc_glow.color;assert.ok(blue?glow.b>glow.r:glow.r>glow.b,'liserés '+(blue?'bleus':'roses'));
      assert.ok(ultimate.materials.uc_carbon.normalMap,'carbone texturé');
      const pauldrons=armour.bindings.filter(b=>/épaule/.test(b.source.parent.name));assert.ok(pauldrons.length>0);

      model.setLevel(5);
      assert.equal(ultimate.visible,false);assert.ok(ultimate.batches.every(b=>!b.visible),'Bastion : pas de plaques Ultimate');
      assert.ok(pauldrons.every(indexed),'Bastion garde ses épaulières');
      assert.equal(helmet.visible,true);assert.equal(helmet.ultimate,false);
      if(helmet.ponytail)assert.equal(helmet.ponytail.visible,false);

      model.setLevel(6);
      assert.equal(ultimate.visible,true);assert.ok(ultimate.batches.every(b=>b.visible));
      assert.equal(ultimate.snapshot().pieces,ULTIMATE_PIECES.length);
      assert.ok(pauldrons.every(b=>!indexed(b)),'épaulières Shadow retirées sous les épaulières Ultimate');
      assert.equal(helmet.visible,true);assert.equal(helmet.ultimate,true,'finition carbone du casque');
      if(blue)assert.equal(helmet.ponytail,null,'pas de queue de cheval pour LYLU');
      else{assert.equal(helmet.ponytail.visible,true,'queue de cheval de GHJU');assert.ok(helmet.ponytail.userData.triangles<2500);}

      // In bind pose the plates dress the whole body: shins to pauldrons, wider than the shoulder joints.
      model.root.updateMatrixWorld(true);
      const box=new T.Box3();for(const b of ultimate.batches){b.geometry.computeBoundingBox();box.union(b.geometry.boundingBox.clone().applyMatrix4(b.matrixWorld));}
      const shoulders=model.actor.bone('LeftArm').getWorldPosition(new T.Vector3()).distanceTo(model.actor.bone('RightArm').getWorldPosition(new T.Vector3()));
      assert.ok(box.min.y<.45&&box.max.y>1.5&&box.max.y<1.75,'des tibias aux épaules : '+box.min.y.toFixed(2)+' → '+box.max.y.toFixed(2));
      assert.ok(box.max.x-box.min.x>shoulders,'épaulières hors des articulations');

      // The rigid plates follow the animated bones (no plate left at the bind pose while running).
      const forearm=model.actor.bone('RightForeArm');forearm.quaternion.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.9));model.root.updateMatrixWorld(true);model.nativeSkeleton.update();
      const glowBatch=ultimate.batches.find(b=>b.material===ultimate.materials.uc_carbon);
      const p=glowBatch.geometry.attributes.position,s=glowBatch.geometry.attributes.skinIndex,bi=model.actor.bones.indexOf(forearm),v=new T.Vector3();
      let moved=0;for(let i=0;i<p.count;i++){if(s.getX(i)!==bi)continue;v.fromBufferAttribute(p,i);const before=v.clone();glowBatch.applyBoneTransform(i,v);if(v.distanceTo(before)>.01)moved++;}
      assert.ok(moved>50,'plaques d’avant-bras animées : '+moved);

      model.setLevel(5);
      assert.equal(ultimate.visible,false);assert.ok(pauldrons.every(indexed),'retour à Bastion');assert.equal(helmet.ultimate,false);
      model.setLevel(1);assert.equal(ultimate.visible,false);assert.equal(helmet.visible,false);
      model.dispose();
    }finally{globalThis.fetch=previous;}
  });
}

test('outfit 6 gloves: dark segmented carbon finish, beyond the Heavy gloves of Bastion',()=>{
  assert.equal(GLOVE_FINISHES.length,6);
  const lum=hex=>{const c=new T.Color(hex);return .2126*c.r+.7152*c.g+.0722*c.b;};
  const uc=GLOVE_FINISHES[5];assert.ok(lum(uc.plate)<.2&&uc.metalness>.4&&uc.accent>1,'carbone sombre, liseré vif');
  const mat=color=>new T.MeshStandardMaterial({color});
  const g=createRLHGlove({plate:mat(0x232630),trim:mat(0x616773),fabric:mat(0x101218),glow:mat(0x45a5ff)},{sleeve:false}),plate=g.userData.parts.find(p=>p.part.key==='hardPlate').mesh;
  g.userData.setLevel(4);const stealth=plate.material.normalMap;
  g.userData.setLevel(6);assert.equal(plate.material.color.getHex(),uc.plate);assert.equal(plate.material.normalMap,stealth,'micro-tissage carbone');
  g.userData.setLevel(9);assert.equal(plate.material.color.getHex(),uc.plate,'au-delà : finition 6');
  g.userData.dispose();
});
