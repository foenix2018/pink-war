import test from 'node:test';
import {HERO_LIGHT} from '../dist/hero-lights.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {COMBAT_STAGES,combatPieces,COMBAT_FINISH} from '../dist/hero-combat-outfits.js';

// Tenues de combat 1 à 5 d'après la planche (tools/blender/combat_outfits.py) : plaques propres à chaque tenue,
// découpées sur la combinaison, qui remplacent les coques partagées une fois chargées.
const file=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const buffer=f=>{const b=file(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const createHero=profile=>{
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  return createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const o=new T.Object3D();parent.add(o);return o;}}),profile);
};
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
const loaded=[];
const combatLoad=async stage=>(loaded.push(stage),{pieces:combatPieces(stage).map(([name])=>parsePWM(T,buffer('assets/heroes/'+name+'.pwm'))),maps:{normalMap:map(),roughnessMap:map(),map:map()}});
const indexed=binding=>[...binding.batch.geometry.index.array].includes(binding.first);
const SHARED=/thorax|épaule|abdomen| ForeArm$| Leg$/;

test('chaque tenue 1 à 5 a ses propres pièces Blender, de plus en plus couvrantes, dans le budget mobile',()=>{
  assert.deepEqual([...COMBAT_STAGES],[1,2,3,4,5]);
  const totals=[];
  for(const stage of COMBAT_STAGES){
    let total=0;const materials=new Set();
    for(const [name] of combatPieces(stage)){
      const piece=parsePWM(T,buffer('assets/heroes/'+name+'.pwm'));
      const triangles=piece.primitives.reduce((n,p)=>n+p.triangles,0);total+=triangles;
      for(const p of piece.primitives)materials.add(p.material);
      assert.ok(triangles>100&&triangles<8000,name+' : '+triangles+' triangles');
    }
    for(const m of materials)assert.ok(['co_plate','co_dark','co_glow','co_edge'].includes(m),'matière inconnue '+m);
    assert.ok(materials.has('co_plate')&&materials.has('co_glow'),'coques et liserés, tenue '+stage);
    assert.ok(total>5000&&total<32000,'tenue '+stage+' : '+total+' triangles');
    totals.push(total);
  }
  assert.ok(totals[1]>totals[0]*2,'la céramique couvre bien plus que le tissu technique');
  assert.equal(combatPieces(1).length,6,'tenue 1 : buste, ventre, avant-bras, jambes');
  assert.equal(combatPieces(2).length,11,'à partir de la tenue 2 : bassin, bras et cuisses en plus');
  assert.deepEqual(combatPieces(6),[],'la tenue 6 reste Ultimate Carbon');
});

for(const profile of CHARACTERS){
  test(profile.id+' : les plaques de la tenue portée remplacent les coques partagées, sur le squelette du héros',async()=>{
    const model=createHero(profile),unit=installShadowUnit(model,profile,{combatLoad}),{combat,armour,helmet}=unit;
    await helmet.ready;
    const shared=armour.bindings.filter(b=>SHARED.test(b.source.parent.name));
    assert.ok(shared.length>4,'coques partagées repérées : '+shared.length);
    const blue=profile.id==='lylu';
    for(const stage of COMBAT_STAGES){
      model.setLevel(stage);
      assert.equal(await combat.ready,true,'tenue '+stage+' chargée');
      assert.equal(combat.visible,true);assert.equal(combat.stage,stage);
      const snap=combat.snapshot();assert.ok(snap.batches>=2&&snap.batches<=4,'lots : '+snap.batches);
      assert.ok(shared.every(b=>!indexed(b)),'tenue '+stage+' : plus de coque partagée sous les nouvelles plaques');
    }
    // Les lots des autres tenues sont masqués, celui de la tenue portée est skinné sur le squelette du héros.
    model.setLevel(3);
    const batches=model.root.getObjectsByProperty('isSkinnedMesh',true).filter(b=>b.userData.combatOutfit);
    assert.ok(batches.length>=10,'lots des cinq tenues : '+batches.length);
    for(const b of batches){assert.equal(b.skeleton,model.nativeSkeleton);assert.equal(b.visible,b.userData.combatOutfit===3,'lot tenue '+b.userData.combatOutfit);}
    const glow=batches.find(b=>b.visible&&b.material.isMeshBasicMaterial).material.color;
    assert.ok(blue?glow.b>glow.r:glow.r>glow.b,'liserés '+(blue?'bleus':'roses'));
    assert.equal(glow.getHex(),blue?0x3fa8ff:HERO_LIGHT.ghju,'lumières : bleu pour LYLU, rose pâle pour GHJU');
    // La tenue 6 rend la main à Ultimate Carbon : aucune plaque de combat visible.
    model.setLevel(6);assert.equal(combat.visible,false);assert.ok(batches.every(b=>!b.visible));
    model.setLevel(2);assert.equal(combat.visible,true);
    // En pose de liaison, les plaques habillent le corps des tibias aux épaules sans dépasser la tête.
    model.root.updateMatrixWorld(true);
    const box=new T.Box3();for(const b of batches.filter(b=>b.visible)){b.geometry.computeBoundingBox();box.union(b.geometry.boundingBox.clone().applyMatrix4(b.matrixWorld));}
    assert.ok(box.min.y<.5&&box.max.y>1.45&&box.max.y<1.7,'des tibias aux épaules : '+box.min.y.toFixed(2)+' → '+box.max.y.toFixed(2));
    model.dispose();
  });
}
