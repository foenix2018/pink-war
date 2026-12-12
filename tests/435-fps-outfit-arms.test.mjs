import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {HERO_LIGHT} from '../dist/hero-lights.js';
import {dressFPSArms,pieceName,FPS_SKIP} from '../dist/fps-outfit-arms.js';
import {createRLHGlove} from '../dist/rlh-gloves.js';

// Demande du 12 décembre 2026 : dans la vue à la première personne, les avant-bras visibles changent avec la tenue.
// Chaque gant FPS porte les vraies protections d'avant-bras de la tenue (cs1…cs5, uc pour la tenue 6), posées sur
// sa manchette ; les protections propres au gant sont masquées tant qu'elles sont là.
const file=f=>{const b=readFileSync(new URL('../dist/'+f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
const load=async stage=>({pieces:['R','L'].map(side=>parsePWM(T,file('assets/heroes/'+pieceName(stage,side)+'.pwm'))),maps:{normalMap:map(),roughnessMap:map(),map:map()}});
function hero(profile){
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  const createGun=o=>buildGun({mats,gloves:kit.gloves,sleeve:o?.sleeve!==false,makeFlash:parent=>{const x=new T.Object3D();parent.add(x);return x;}});
  const model=createSoldier(kit,createGun,profile),gun=createGun();
  return {kit,model,gun,arms:dressFPSArms(T,gun,model,profile,{load})};
}
const pose=gun=>{for(let i=0;i<4;i++)gun.userData.animateHands(0,.18,0,.05);gun.updateMatrixWorld(true);};
const visibleOutfit=arms=>[...arms.sets.values()].flatMap(s=>s.meshes).filter(m=>m.visible);
const ghju=CHARACTERS.find(c=>c.id==='ghju'),lylu=CHARACTERS.find(c=>c.id==='lylu');

test('chaque tenue 1 à 6 pose ses propres avant-bras sur les deux gants FPS',async()=>{
  const {gun,arms}=hero(ghju);
  assert.ok(arms,'avant-bras FPS montés');
  const seen=new Set();
  for(const stage of [1,2,3,4,5,6]){
    await arms.setStage(stage);pose(gun);
    const meshes=visibleOutfit(arms);
    assert.ok(meshes.length>=2,'tenue '+stage+' : '+meshes.length+' pièces');
    assert.ok(meshes.every(m=>m.name.startsWith('Tenue '+stage+' / avant-bras')),'seules les pièces de la tenue '+stage+' sont visibles');
    for(const side of ['R','L'])assert.ok(meshes.some(m=>m.name.includes('avant-bras '+side)),'tenue '+stage+' : gant '+side);
    seen.add(meshes.map(m=>m.geometry.uuid).sort().join());
    // Les protections propres au gant laissent la place à celles de la tenue.
    for(const glove of [gun.userData.hand,gun.userData.support]){
      assert.equal(glove.userData.vambrace,false);
      for(const {mesh,part} of glove.userData.parts)if(part.vambrace)assert.equal(mesh.visible,false,'protection du gant encore visible : '+mesh.name);
    }
    if(stage===6)assert.ok(!meshes.some(m=>[...FPS_SKIP].some(s=>m.name.endsWith(s))),'rebord de poignet de la tenue 6 retiré en FPS');
  }
  assert.equal(seen.size,6,'six avant-bras différents');
  arms.dispose();
  for(const glove of [gun.userData.hand,gun.userData.support])assert.equal(glove.userData.vambrace,true,'protections du gant rendues');
});

test('les pièces épousent la manchette : autour de son axe, du poignet vers le coude, sans la traverser',async()=>{
  const {gun,arms}=hero(ghju),v=new T.Vector3(),w=new T.Vector3();
  for(const stage of [1,4,6]){
    await arms.setStage(stage);pose(gun);
    for(const h of arms.holders){
      assert.ok(h.scale>.6&&h.scale<1.6,'échelle '+h.scale);
      const rig=h.glove.userData.rig;rig.poignet.getWorldPosition(w);
      const axis=new T.Vector3().setFromMatrixColumn(rig.forearm.matrixWorld,1).negate().normalize();
      const along=[],radius=[];
      h.holder.traverse(m=>{if(!m.isMesh||!m.visible)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).sub(w);const a=v.dot(axis);along.push(a);radius.push(v.addScaledVector(axis,-a).length());}});
      along.sort((a,b)=>a-b);radius.sort((a,b)=>a-b);
      assert.ok(along[0]>-.01&&along.at(-1)<.36,'tenue '+stage+' '+h.side+' : de '+along[0].toFixed(3)+' à '+along.at(-1).toFixed(3)+' m du poignet');
      assert.ok(radius[Math.floor(radius.length*.05)]>.035&&radius.at(-1)<.12,'tenue '+stage+' '+h.side+' : rayon '+radius[0].toFixed(3)+'…'+radius.at(-1).toFixed(3));
    }
  }
});

test('liserés : rose pâle pour GHJU en tenues 1 à 5, bleu pour LYLU',async()=>{
  for(const [profile,colour] of [[ghju,HERO_LIGHT.ghju],[lylu,0x3fa8ff]]){
    const {gun,arms}=hero(profile);
    // La tenue 1 (tissu technique) n'a pas de liseré sur l'avant-bras.
    for(const stage of [2,3,5]){
      await arms.setStage(stage);pose(gun);
      const glow=visibleOutfit(arms).filter(m=>m.material.name.endsWith('liserés'));
      assert.ok(glow.length,'liserés présents, tenue '+stage);
      for(const m of glow)assert.equal(m.material.color.getHex(),new T.Color(colour).getHex(),profile.id+' tenue '+stage);
    }
  }
});

test('le gant FPS long marque ses protections d\'avant-bras, les autres gants n\'en ont pas',()=>{
  const gloves={fabric:new T.MeshStandardMaterial(),plate:new T.MeshStandardMaterial(),trim:new T.MeshStandardMaterial(),glow:new T.MeshStandardMaterial(),accent:new T.MeshStandardMaterial(),metal:new T.MeshStandardMaterial()};
  const long=createRLHGlove(gloves,{sleeve:true,arm:true}),short=createRLHGlove(gloves,{sleeve:false});
  assert.ok(long.userData.parts.some(({part})=>part.vambrace));
  assert.ok(!short.userData.parts.some(({part})=>part.vambrace));
  for(const level of [1,3,5]){
    long.userData.setLevel(level);long.userData.setVambrace(true);
    const on=long.userData.parts.filter(({mesh,part})=>part.vambrace&&mesh.visible).length;
    long.userData.setVambrace(false);
    assert.ok(on>0,'protections visibles par défaut, niveau '+level);
    assert.equal(long.userData.parts.filter(({mesh,part})=>part.vambrace&&mesh.visible).length,0);
    assert.ok(long.userData.parts.some(({mesh,part})=>!part.vambrace&&mesh.visible),'le reste du gant reste visible');
  }
});

test('les niveaux suivent la tenue : level2-player relie le fusil FPS à model.setLevel',()=>{
  const src=readFileSync(new URL('../dist/level2-player.js',import.meta.url),'utf8');
  assert.match(src,/dressFPSArms\(T,gun,model,character/);
  assert.match(src,/model\.setLevel=n=>\{const out=stageLevel\(n\);for\(const arms of fpsArms\)\{arms\.gun\.userData\.setLevel\?\.\(n\);arms\.setStage\(n\);\}/);
  assert.match(src,/createGun:fpsGun/);
});
