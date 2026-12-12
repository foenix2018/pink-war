import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildGun,WEAPON_FRAME,WEAPON_SOURCE_FRAME,WEAPON_FIT,OPTICS,GRIP_SHAPE,gripReshape} from '../dist/weapons.js';
import {createCharacterKit} from '../dist/soldier.js';
import {GRIP} from '../dist/hands.js';

// Sonde du 12 décembre 2026 : les armes sont mises à l'échelle de la main gantée du jeu (poignée de 3,6 × 4,7 cm).
const make=()=>buildGun({mats:Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()])),
  gloves:createCharacterKit(new T.Texture()).gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}});
const gun=make();
function solid(i){
  gun.userData.setVariant(i);gun.updateMatrixWorld(true);
  const model=gun.userData.weaponModels[i],meshes=[];
  model.traverse(o=>{if(!o.isMesh||!o.visible)return;for(let p=o.parent;p&&p!==model;p=p.parent)if(!p.visible)return;meshes.push(o);});
  for(const m of meshes)for(const mat of [].concat(m.material))mat.side=T.DoubleSide;
  const rc=new T.Raycaster();
  return {model,meshes,cast(o,d){rc.set(new T.Vector3(...o),new T.Vector3(...d));rc.far=.6;return rc.intersectObjects(meshes,false)[0]?.point||null;}};
}
const AUTHORED=[0,1,2,3,5,6,8,9,10];

test('every grip held by the glove is at most 4.7 cm wide (the fist closes on 3.6 cm)',()=>{
  assert.equal(GRIP.halfWidth*2,.036);
  for(const i of AUTHORED){
    const {cast}=solid(i),palm=gun.userData.palm;let widest=0;
    for(const dy of [-.005,-.02,-.035])for(let dz=-.02;dz<=.0201;dz+=.01){
      const y=palm.y+dy,z=palm.z+dz,r=cast([palm.x+.3,y,z],[-1,0,0]),l=cast([palm.x-.3,y,z],[1,0,0]);
      if(r&&l&&r.x-l.x<.2)widest=Math.max(widest,r.x-l.x);
    }
    assert.ok(widest>.02&&widest<=.047,`${WEAPON_FRAME[i].id}: grip ${(widest*100).toFixed(1)} cm wide`);
  }
});

test('reshaped grips end about 3 cm under the little finger instead of 6 to 12 cm',()=>{
  const byId=Object.fromEntries(WEAPON_FRAME.map((f,i)=>[f.id,i]));
  for(const [id,shape] of Object.entries(GRIP_SHAPE)){
    const i=byId[id],{cast}=solid(i);let low=0;
    for(let dz=shape.z[0]+.008;dz<=shape.z[1]-.008;dz+=.008){const hit=cast([0,-.4,dz],[0,1,0]);if(hit&&hit.y<.0)low=Math.min(low,hit.y);}
    assert.ok(low<-.03&&low>-.066,`${id}: grip bottom at ${(low*100).toFixed(1)} cm`);
    // The deformation leaves everything above the frame underside, and outside the grip span, untouched.
    assert.deepEqual(gripReshape(shape,.02,shape.top+.001,0).slice(0,3),[.02,shape.top+.001,0]);
    assert.deepEqual(gripReshape(shape,.02,-.05,shape.z[1]+.01).slice(0,3),[.02,-.05,shape.z[1]+.01]);
  }
});

test('muzzle, sight and free hand follow each model scale, so aim and flashes stay on the model',()=>{
  for(let i=0;i<WEAPON_FRAME.length;i++){
    const f=WEAPON_FRAME[i],src=WEAPON_SOURCE_FRAME[i],s=WEAPON_FIT[f.id]??1;
    f.muzzle.forEach((v,k)=>assert.ok(Math.abs(v-src.muzzle[k]*s)<1e-9,f.id+' muzzle'));
    if(src.support&&!f.dual)f.support.forEach((v,k)=>assert.ok(Math.abs(v-src.support[k]*s)<1e-9,f.id+' support'));
    if(f.dual)assert.deepEqual([...f.support],[-.44,0,0],'the DUO pistols keep their separation');
    const {model}=solid(i),u=model.userData;
    if(u.muzzle&&i!==7)u.muzzle.forEach((v,k)=>assert.ok(Math.abs(v-f.muzzle[k])<.004,`${f.id}: model muzzle ${u.muzzle} vs frame ${f.muzzle}`));
    if(u.optic&&OPTICS[f.id]){assert.ok(Math.abs(u.optic.y-OPTICS[f.id].y)<.01&&Math.abs(u.optic.z-OPTICS[f.id].z)<.02,`${f.id}: sight centre on the model`);}
    const box=new T.Box3().setFromObject(model);
    if(i!==5&&i!==7)assert.ok(Math.abs(box.min.z-f.muzzle[2])<.06,`${f.id}: muzzle at the front of the scaled model (${box.min.z.toFixed(3)} / ${f.muzzle[2].toFixed(3)})`);
  }
});

test('overall lengths are those of real hand-held weapons for this hand',()=>{
  const want={r9:[.19,.27],bloom:[.48,.66],lance:[.85,1.1],thorn:[.6,.85],m12:[.7,.95],vortex:[.7,.95],iem:[.85,1.1],groza40:[.6,.8]};
  for(const [id,[a,b]] of Object.entries(want)){
    const i=WEAPON_FRAME.findIndex(f=>f.id===id),{model}=solid(i),size=new T.Box3().setFromObject(model).getSize(new T.Vector3());
    assert.ok(size.z>=a&&size.z<=b,`${id}: ${(size.z*100).toFixed(0)} cm long`);
  }
});
