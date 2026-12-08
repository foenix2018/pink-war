import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {attachArmModule,armAccent,ARM_MODULE_BONE} from '../dist/hero-arm-module.js';
import {ARM_MODULE_ANCHORS} from '../dist/arm-module-anchors.js';
import {createArmCannonFX,createEnergyBall,ENERGY_BALL} from '../dist/energy-ball-fx.js';

const file=f=>readFileSync(new URL('../dist/'+f,import.meta.url));
const buffer=f=>{const b=file(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const createHero=profile=>{
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  return createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:parent=>{const o=new T.Object3D();parent.add(o);return o;}}),profile);
};
const moduleLoad=async()=>parsePWM(T,buffer('assets/heroes/arm_module_L.pwm'));
const bindPosition=(model,name)=>{const i=model.actor.bones.indexOf(model.actor.bone(name));return new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(model.actor.data.bones[i].inverse).invert());};

test('the left forearm module carries a grapple, an energy cannon and the shield emitter, in a budget',()=>{
  const pwm=parsePWM(T,buffer('assets/heroes/arm_module_L.pwm')),by=Object.fromEntries(pwm.primitives.map(p=>[p.material,p]));
  for(const m of ['uc_carbon','uc_edge','uc_glow','uc_metal','am_copper','am_charge','am_lens','am_cable','am_anchor'])assert.ok(by[m],'matière '+m);
  assert.ok(pwm.triangles>3000&&pwm.triangles<9500,pwm.triangles+' triangles');
  // Bind-pose model space: on the left forearm (x < 0), between elbow and wrist height.
  assert.ok(pwm.max[0]<-.2&&pwm.min[0]>-.45,'côté gauche');assert.ok(pwm.min[1]>.98&&pwm.max[1]<1.27,'hauteur de l’avant-bras');
  const script=readFileSync(new URL('../tools/blender/arm_module.py',import.meta.url),'utf8');
  assert.match(script,/am_anchor/);assert.match(script,/arm-module-anchors\.js/);
});

test('cannon and grapple muzzles sit at the wrist end, parallel to the real forearm, on two different sides',()=>{
  const model=createHero(CHARACTERS[0]),elbow=bindPosition(model,'LeftForeArm'),wrist=bindPosition(model,'LeftHand'),axis=wrist.clone().sub(elbow),length=axis.length();axis.normalize();
  for(const id of ['cannon','grapple']){
    const a=ARM_MODULE_ANCHORS[id],muzzle=new T.Vector3(...a.muzzle),dir=new T.Vector3(...a.direction);
    assert.ok(dir.dot(axis)>.99,id+' parallèle à l’avant-bras ('+dir.dot(axis).toFixed(3)+')');
    const along=muzzle.clone().sub(elbow).dot(axis)/length;assert.ok(along>.9&&along<1.08,id+' au poignet ('+along.toFixed(2)+')');
    const radial=muzzle.clone().sub(elbow).addScaledVector(axis,-muzzle.clone().sub(elbow).dot(axis)).length();assert.ok(radial>.04&&radial<.1,id+' au-dessus des plaques ('+radial.toFixed(3)+')');
  }
  const c=new T.Vector3(...ARM_MODULE_ANCHORS.cannon.muzzle),g=new T.Vector3(...ARM_MODULE_ANCHORS.grapple.muzzle);
  assert.ok(c.distanceTo(g)>.05,'deux bouches distinctes');
  // Cannon on the thumb side (front, -z in bind pose), grapple on the little-finger side (back).
  assert.ok(c.z<g.z,'canon devant le grappin');
  model.dispose();
});

for(const profile of CHARACTERS){
  test(profile.id+' wears the module on the real LeftForeArm bone, with the Ultimate Carbon finishes',async()=>{
    const model=createHero(profile),su=installShadowUnit(model,profile,{ultimateLoad:async()=>({pieces:[],maps:{}})});model.setLevel(6);await su.ultimate.ready;
    const arm=attachArmModule(model,profile,{load:moduleLoad});assert.equal(await arm.ready,true);
    assert.equal(arm.root.parent,model.actor.bone(ARM_MODULE_BONE));
    assert.equal(arm.materials.uc_carbon,su.ultimate.materials.uc_carbon,'même carbone que la tenue 6');
    assert.equal(arm.accent,armAccent(profile));assert.equal(arm.accent,profile.id==='lylu'?0x3fa8ff:0xff1f8f);
    const meshes=arm.root.children.filter(c=>c.isMesh);assert.equal(meshes.length,9);
    for(const m of meshes)if(m.material.normalMap||m.material.map)assert.ok(m.geometry.attributes.uv,m.name+' : UV pour la trame');
    // The muzzle follows the animated forearm.
    model.root.updateMatrixWorld(true);const before=arm.aim('cannon').origin.clone();
    const fore=model.actor.bone('LeftForeArm');fore.rotateX(.6);model.root.updateMatrixWorld(true);const {origin,direction}=arm.aim('cannon');
    assert.ok(origin.distanceTo(before)>.05,'la bouche suit l’os');assert.ok(Math.abs(direction.length()-1)<1e-6);
    // Stowed anchor hides when it flies; charge brightens the vials.
    const anchor=meshes.find(m=>m.name==='Module bras / am_anchor');arm.setAnchor(false);assert.equal(anchor.visible,false);arm.setAnchor(true);assert.equal(anchor.visible,true);
    const rest=arm.materials.am_charge.color.clone();arm.setCharge(1);assert.ok(arm.materials.am_charge.color.r+arm.materials.am_charge.color.g+arm.materials.am_charge.color.b>rest.r+rest.g+rest.b);arm.setCharge(0);
    // Shared suit materials survive the module's disposal.
    let disposed=false;su.ultimate.materials.uc_carbon.addEventListener('dispose',()=>disposed=true);arm.dispose();assert.equal(disposed,false);assert.equal(arm.root.parent,null);
    model.dispose();
  });
}

test('energy balls: charge, flight, hit and burst from fixed pools, no light and no object created while firing',()=>{
  const scene=new T.Scene(),fx=createArmCannonFX(T,{scene,accent:0xff1f8f}),count=()=>{let n=0;scene.traverse(()=>n++);return n;},start=count();
  let lights=0;scene.traverse(o=>{if(o.isLight)lights++;});assert.equal(lights,0,'aucune lumière dynamique');
  const origin=new T.Vector3(0,1.4,0),dir=new T.Vector3(0,0,-1),hits=[];
  for(let k=0;k<=10;k++){fx.setCharge(k/10,origin,dir);fx.update(ENERGY_BALL.chargeSeconds/10);}
  assert.equal(fx.charge.root.visible,true);
  for(let shot=0;shot<5;shot++){
    fx.fire(origin,dir);assert.equal(fx.charge.root.visible,false);
    for(let i=0;i<60;i++)fx.update(1/60,(a,b)=>b.z<=-6?(hits.push(b.z),{point:new T.Vector3(b.x,b.y,-6),normal:new T.Vector3(0,0,1)}):null);
  }
  assert.equal(hits.length,5,'chaque boule touche la paroi');assert.equal(fx.active,0);
  assert.equal(count(),start,'pools fixes : aucun objet ajouté');
  // A shot without obstacle expires at its range.
  fx.fire(origin,dir,{range:3});for(let i=0;i<30;i++)fx.update(1/60);assert.equal(fx.active,0);
  fx.setAccent(0x3fa8ff);fx.dispose();assert.equal(scene.children.length,0);
});

test('one shared set of generated textures, sprite halos and instanced arcs per ball',()=>{
  const a=createEnergyBall(T,{seed:1}),b=createEnergyBall(T,{seed:2,trail:4});
  const maps=o=>{const s=new Set();o.root.traverse(n=>{const m=n.material;if(m?.map)s.add(m.map.image);});return s;};
  const shared=[...maps(a)].filter(i=>maps(b).has(i));assert.ok(shared.length>=2,'textures partagées');
  let instanced=0,sprites=0;a.root.traverse(n=>{if(n.isInstancedMesh)instanced++;if(n.isSprite)sprites++;});assert.equal(instanced,2);assert.equal(sprites,2);assert.equal(b.trail.length,4);
  for(let i=0;i<20;i++)a.update(1/60);a.setOpacity(.5);a.dispose();b.dispose();
});

test('integrated at outfit 6: only the shared arc effect and the Shadow Unit installer load the module and the balls',()=>{
  const dist=new URL('../dist/',import.meta.url),users=[];
  for(const f of readdirSync(dist))if(/\.(js|html)$/.test(f)){const s=readFileSync(new URL(f,dist),'utf8');if(/hero-arm-module\.js|energy-ball-fx\.js|apercu-bras-gauche/.test(s))users.push(f);}
  // The preview pages stay unlisted (left arm, workshop terminal); the game reaches the module through shadow-unit-game.js
  // and the balls through arc-fx.js. The terminal’s live-rig loader serves only its preview and the offline bake.
  assert.deepEqual(users.sort(),['apercu-bras-gauche.html','apercu-bras-gauche.js','arc-fx.js','shadow-unit-game.js','workshop-terminal-hero-live.js']);
  for(const page of ['apercu-bras-gauche.html','apercu-terminal-atelier.html'])assert.match(readFileSync(new URL(page,dist),'utf8'),/noindex/);
});


test('pooled arm-cannon trails are not submitted before a shot and retire again',()=>{
 const scene=new T.Scene(),fx=createArmCannonFX(T,{scene});
 assert.equal(scene.children.filter(o=>o.name==='traînée'&&o.visible).length,0);
 const shot=fx.fire(new T.Vector3(),new T.Vector3(1,0,0));
 fx.update(.025);
 assert.ok(shot.ball.trail.some(o=>o.visible));
 fx.retire(shot);
 assert.ok(shot.ball.trail.every(o=>!o.visible));
 fx.dispose();
});
