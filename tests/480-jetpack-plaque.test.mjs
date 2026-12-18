// Le jetpack NPS-03 est posé sur le dos réel de la tenue portée (relevé en pose de liaison), plus à distance fixe.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {applyShadowMaterials,installShadowUnit} from '../dist/shadow-unit-game.js';
function hero(profile=CHARACTERS[1]){const k=createCharacterKit(new T.Texture());applyShadowMaterials(k,profile);const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);installShadowUnit(m,profile);return m;}

test('le jetpack se pose sur le dos mesuré, à chaque changement de tenue',()=>{
 const m=hero();
 for(const level of [4,6,8,10]){
  m.setLevel(level);
  const fit=m.jetpackFit;assert.ok(fit,'ajustement calculé (niveau '+level+')');
  assert.equal(fit.fallback,false,'dos réellement mesuré');
  assert.ok(fit.back>.1&&fit.back<.32,'profondeur plausible ('+fit.back.toFixed(3)+')');
  // Le module est déplacé là où le dos a été mesuré (repère du personnage).
  const jet=m.jetpackFX.root;m.root.updateMatrixWorld(true);
  assert.equal(jet.userData.fit,fit);
 }
 m.dispose();
});

test('le 85e centile du dos et la compensation du coussin sont dans le code',()=>{
 const src=readFileSync(new URL('../dist/shadow-unit-game.js',import.meta.url),'utf8');
 assert.match(src,/values\.length\*\.85/);assert.match(src,/JET_FRONT_OFFSET=\.004/);
 // Plus de distance fixe de 27 cm pour la tenue 6 sauf en repli.
 assert.match(src,/jet\.setBackSurface\(z\?\?jetFallback\(\)\)/);
});
