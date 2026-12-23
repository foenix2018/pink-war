import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildGun,WEAPON_FRAME,SUPPORT_GRIP,supportGripQuaternion} from '../dist/weapons.js';
import {createCharacterKit} from '../dist/soldier.js';

// 12 décembre 2026 : la main gauche des armes à deux mains tient le garde-main par-dessous (paume dessous, index vers la
// bouche, doigts refermés sur le flanc droit) au lieu d'un poing vertical qui traversait l'arme.
const make=sleeve=>buildGun({mats:Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()])),
  gloves:createCharacterKit(new T.Texture()).gloves,sleeve,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}});
const TWO_HANDED=WEAPON_FRAME.map((f,i)=>[f.id,i]).filter(([id,i])=>i!==0&&i!==5&&i!==7);

function weaponMeshes(gun){
  const u=gun.userData,skip=new Set([u.hand,u.support,u.flash]),out=[];
  u.actionRoot.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;for(let p=o;p;p=p.parent){if(skip.has(p)||!p.visible)return;if(p===u.actionRoot)break;}
    if(/Guide laser|réticule|reticle/i.test(o.name))return;out.push(o);});
  return out;
}
// Section of the weapon in actionRoot space: for each 1 cm slice along the barrel and 2.5 mm row, the [first, last] x hit.
function slices(gun,z0,z1){
  const root=gun.userData.actionRoot,meshes=weaponMeshes(gun);for(const m of meshes)for(const mat of [].concat(m.material))mat.side=T.DoubleSide;
  const rc=new T.Raycaster(),o=new T.Vector3(),d=new T.Vector3(),S=new Map();
  for(let z=z0;z<=z1+1e-6;z+=.01){const rows=new Map();
    for(let y=-.26;y<=.2;y+=.0025){o.set(-.5,y,z);d.set(1,0,0);root.localToWorld(o);d.transformDirection(root.matrixWorld);rc.set(o,d);rc.far=1;
      const h=rc.intersectObjects(meshes,false);if(h.length)rows.set(Math.round(y/.0025),[root.worldToLocal(h[0].point.clone()).x,root.worldToLocal(h.at(-1).point.clone()).x]);}
    S.set(Math.round(z/.01),rows);}
  return S;
}
function penetration(gun,shoulderSide=1){
  const u=gun.userData,s=u.support,grip=u.supportGrip;
  for(let k=0;k<2;k++){
    if(shoulderSide===-1)u.animateHands(0,.18,0,1,-1);
    else s.userData.animate({grip:.18,wrap:true,relax:grip?.relax||0},1);
  }
  gun.updateMatrixWorld(true);
  const S=slices(gun,s.position.z-.08,s.position.z+.08),root=u.actionRoot,inv=new T.Matrix4().copy(root.matrixWorld).invert(),
    sInv=new T.Matrix4().copy(s.matrixWorld).invert(),v=new T.Vector3(),loc=new T.Vector3();
  let pen=0,deep=0,n=0;
  s.traverse(o=>{if(!o.isSkinnedMesh||!o.visible)return;const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i+=5){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);loc.copy(v).applyMatrix4(sInv);
      if(loc.length()>=.10||loc.y<=-.03)continue;n++;v.applyMatrix4(inv);
      const iv=S.get(Math.round(v.z/.01))?.get(Math.round(v.y/.0025));
      if(iv&&v.x>iv[0]&&v.x<iv[1]){pen++;deep=Math.max(deep,Math.min(v.x-iv[0],iv[1]-v.x));}}});
  return {pen,deep,n};
}

test('every two-handed weapon has an underhand support grip; the DUO pistols and one-handed weapons do not',()=>{
  for(const [id] of TWO_HANDED)assert.ok(SUPPORT_GRIP[id],id+' support grip');
  assert.equal(SUPPORT_GRIP[WEAPON_FRAME[7].id],undefined);
  // Underhand: the glove index (+y in the glove) points to the muzzle (−z), its palm side (+x of the mirrored glove) up.
  const q=supportGripQuaternion({roll:0});
  const index=new T.Vector3(0,1,0).applyQuaternion(q),palm=new T.Vector3(1,0,0).applyQuaternion(q);
  assert.ok(index.z<-.99,'index along the barrel');assert.ok(palm.y>.99,'palm up under the handguard');
  assert.equal(supportGripQuaternion({vertical:true}).w,1,'a vertical foregrip keeps the pistol-grip fist');
});

test('the orientation survives the per-frame hand animation',()=>{
  const gun=make(false),u=gun.userData;u.setVariant(1);
  const q=supportGripQuaternion(SUPPORT_GRIP.bloom),s=u.support;
  for(let k=0;k<5;k++)s.userData.animate({grip:.18,wrap:true,relax:0},1/60);
  assert.ok(s.quaternion.angleTo(q)<1e-6,'support keeps its grip orientation');
  assert.deepEqual(u.supportPoint.map(v=>+v.toFixed(4)),SUPPORT_GRIP.bloom.at,'VR left hand target = grip point');
  u.setVariant(7);assert.equal(u.supportGrip,null,'DUO pistols: no support grip');
});

test('the support hand rests on the weapon without passing through it (at most a few vertices, under 5 mm)',()=>{
  for(const sleeve of [false,true]){
    const gun=make(sleeve);
    for(const [id,i] of TWO_HANDED){
      gun.userData.setVariant(i);gun.updateMatrixWorld(true);
      const {pen,deep,n}=penetration(gun);
      assert.ok(n>500,`${id}: glove sampled (${n})`);
      assert.ok(pen<=12&&deep<.005,`${id} (${sleeve?'arm':'cuff'}): ${pen} glove vertices inside the weapon, ${(deep*1000).toFixed(1)} mm deep`);
    }
  }
});

test('épaule gauche : le gant droit suit le garde-main asymétrique de la Lance et de la pompe M12',()=>{
  const gun=make(false),u=gun.userData;
  for(const id of ['lance','m12']){
    u.setVariant(WEAPON_FRAME.findIndex(f=>f.id===id));
    const {pen,deep,n}=penetration(gun,-1);
    assert.ok(n>500, `${id} : ${n} sommets échantillonnés`);
    assert.ok(pen<=12&&deep<.005,`${id} : ${pen} sommets, ${(deep*1000).toFixed(1)} mm`);
  }
});
