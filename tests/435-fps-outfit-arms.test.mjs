import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun,WEAPON_FRAME,SUPPORT_GRIP} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {HERO_LIGHT} from '../dist/hero-lights.js';
import {dressFPSArms,pieceName,MANCHE,AVANT_BRAS,FLEXION} from '../dist/fps-outfit-arms.js';
import {createRLHGlove} from '../dist/rlh-gloves.js';

// Demande du 23 décembre 2026 : « les avant-bras à refaire, bien alignés et ajustés parfaitement aux armes, incluant le
// modèle d'armure ». Manche et armures modelées dans Blender (tools/blender/fps_bras.py) à l'échelle 1 du personnage.
const url=f=>new URL('../dist/'+f,import.meta.url),file=f=>{const b=readFileSync(url(f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
const modele=stage=>'assets/heroes/'+(stage?pieceName(stage):MANCHE)+'.pwm';
const load=async stage=>({piece:parsePWM(T,file(modele(stage))),maps:{normalMap:map(),roughnessMap:map(),map:map()}});
function hero(profile){
  const kit=createCharacterKit(new T.Texture());
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(key=>[key,new T.MeshStandardMaterial({color:0x728499})]));
  const createGun=o=>buildGun({mats,gloves:kit.gloves,sleeve:o?.sleeve!==false,arm:true,makeFlash:parent=>{const x=new T.Object3D();parent.add(x);return x;}});
  const model=createSoldier(kit,createGun,profile),gun=createGun();
  return {kit,model,gun,arms:dressFPSArms(T,gun,model,profile,{load})};
}
const pose=gun=>{for(let i=0;i<4;i++)gun.userData.animateHands(0,.18,0,.05);gun.updateMatrixWorld(true);};
const tenue=(arms,s)=>arms.sets.get(s).meshes.filter(m=>m.visible),manche=arms=>arms.manche.meshes.filter(m=>m.visible);
const ghju=CHARACTERS.find(c=>c.id==='ghju'),lylu=CHARACTERS.find(c=>c.id==='lylu');
const nuage=(meshes,h)=>{const out=[],v=new T.Vector3();for(const m of meshes)if(m.userData.cote===h){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)out.push(v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).clone());}return out;};

test('chaque tenue 1 à 6 a sa propre armure sur les deux bras, au-dessus de la manche ; la longue manche du gant disparaît',async()=>{
  const {gun,arms}=hero(ghju),vus=new Set();assert.ok(arms);
  for(const stage of [1,2,3,4,5,6]){
    assert.equal(await arms.setStage(stage),true);gun.userData.setVariant(1);arms.fit();pose(gun);
    const meshes=tenue(arms,stage);
    for(const side of ['R','L']){assert.ok(meshes.some(m=>m.name.startsWith('Tenue '+stage+' / avant-bras '+side)));assert.ok(manche(arms).some(m=>m.name.includes('avant-bras '+side)));}
    for(const [s,set] of arms.sets)if(s!==stage)assert.ok(set.meshes.every(m=>!m.visible),'tenue '+s+' masquée');
    vus.add(meshes.map(m=>m.geometry.attributes.position.count).join());
    for(const glove of [gun.userData.hand,gun.userData.support]){
      assert.equal(glove.userData.vambrace,false);
      for(const {mesh} of glove.userData.parts){const p=mesh.geometry.attributes.position,ix=mesh.geometry.index;assert.ok(ix,'manchette courte : '+mesh.name);for(let i=0;i<ix.count;i+=3)assert.ok(Math.max(p.getY(ix.getX(i)),p.getY(ix.getX(i+1)),p.getY(ix.getX(i+2)))>-.0361);}
    }
  }
  assert.equal(vus.size,6,'six armures différentes');
  arms.dispose();
  for(const glove of [gun.userData.hand,gun.userData.support]){assert.equal(glove.userData.vambrace,true);for(const {mesh,part} of glove.userData.parts)assert.equal(mesh.geometry,part.geometry,'gant rendu entier');}
});

test('échelle 1 : un avant-bras de 27 cm, de 7 à 13 cm de large armure comprise, qui part du poignet du gant',async()=>{
  const {gun,arms}=hero(ghju);
  for(const stage of [1,5,6]){
    await arms.setStage(stage);gun.userData.setVariant(1);arms.fit();pose(gun);
    for(const h of arms.holders){
      const rig=h.glove.userData.rig,w=rig.poignet.getWorldPosition(new T.Vector3()),axe=new T.Vector3().setFromMatrixColumn(rig.forearm.matrixWorld,1).negate().normalize();
      const M=nuage(manche(arms),h).map(p=>p.sub(w)),A=nuage(tenue(arms,stage),h).map(p=>p.sub(w)),large=(P,a,b)=>{let m=0;for(const p of P){const x=p.dot(axe);if(x>a&&x<b)m=Math.max(m,p.clone().addScaledVector(axe,-x).length());}return m;};
      assert.ok(Math.min(...M.map(p=>p.dot(axe)))<.004,'la manche commence au poignet');
      assert.ok(large(M,.06,.2)>.035&&large(M,.06,.2)<.064,'manche : rayon '+large(M,.06,.2).toFixed(3));
      assert.ok(large(A,.06,.2)>.045&&large(A,.06,.2)<.082,'tenue '+stage+' : rayon '+large(A,.06,.2).toFixed(3));
      assert.ok(large(M,-.01,.02)<.050,'poignet ajusté au gant : '+large(M,-.01,.02).toFixed(3));
    }
  }
});

test('toutes les armes : poignets dans leur débattement, bras qui descend et sort vers le joueur, sans remonter dans la visée',async()=>{
  const {gun,arms}=hero(lylu);await arms.setStage(3);
  for(let i=0;i<WEAPON_FRAME.length;i++){
    gun.userData.setVariant(i);arms.fit();pose(gun);
    for(const h of arms.holders){
      if(h.side==='L'&&!gun.userData.supportPoint)continue;
      const rig=h.glove.userData.rig,w=rig.poignet.getWorldPosition(new T.Vector3()),axe=new T.Vector3().setFromMatrixColumn(rig.forearm.matrixWorld,1).negate().normalize(),nom=WEAPON_FRAME[i].id+' '+h.side;
      assert.ok(h.flexion<=FLEXION[h.side]+1e-6,nom+' : flexion '+h.flexion);
      assert.ok(axe.z>.25,nom+' : vers le joueur '+axe.z.toFixed(2));assert.ok(axe.y<.06,nom+' : vers le bas '+axe.y.toFixed(2));
      const coude=w.clone().addScaledVector(axe,AVANT_BRAS);assert.ok(h.side==='R'||i===7?true:coude.x<w.x+.02,nom+' : coude gauche à gauche');
      for(const p of nuage([...manche(arms),...tenue(arms,3)],h))assert.ok(Number.isFinite(p.x+p.y+p.z));
    }
  }
});

// 24 décembre 2026 : « Le bras gauche a vraiment un problème sous l'arme. Il est comme cassé ». La main tenait l'arme en
// travers, à 40° de l'avant-bras. Elle est posée en biais, dans l'axe du bras, et ses doigts se ferment sur le garde-main.
test('main gauche sous le garde-main : dans l\'axe de l\'avant-bras, jamais pliée comme cassée',async()=>{
  const {gun,arms}=hero(ghju);await arms.setStage(3);const L=arms.holders.find(h=>h.side==='L');
  for(let i=0;i<WEAPON_FRAME.length;i++){
    const prise=SUPPORT_GRIP[WEAPON_FRAME[i].id];if(!prise||prise.vertical)continue;
    gun.userData.setVariant(i);arms.fit();pose(gun);
    assert.ok(prise.biais>=.8,WEAPON_FRAME[i].id+' : main en biais');assert.equal(prise.prise.length,6,'fermeture doigt par doigt');
    assert.ok(L.flexion*180/Math.PI<27,WEAPON_FRAME[i].id+' : poignet plié de '+(L.flexion*180/Math.PI).toFixed(0)+'°');
  }
  arms.dispose();
});

test('liserés : rose pâle pour GHJU en tenues 1 à 5, bleu pour LYLU',async()=>{
  for(const [profile,colour] of [[ghju,HERO_LIGHT.ghju],[lylu,0x3fa8ff]]){
    const {gun,arms}=hero(profile);
    for(const stage of [1,2,3,4,5]){
      await arms.setStage(stage);pose(gun);const glow=tenue(arms,stage).filter(m=>m.name.endsWith('/ glow'));
      assert.ok(glow.length,'liserés présents, tenue '+stage);for(const m of glow)assert.equal(m.material.color.getHex(),new T.Color(colour).getHex(),profile.id+' tenue '+stage);
    }
  }
});

test('modèles légers, faces tournées vers l\'extérieur',()=>{
  for(const s of [0,1,2,3,4,5,6]){
    assert.ok(statSync(url(modele(s))).size<560*1024,'poids '+modele(s));
    const piece=parsePWM(T,file(modele(s)));let ok=0,n=0;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),m=new T.Vector3();
    for(const prim of piece.primitives){const g=prim.geometry,p=g.attributes.position,N=g.attributes.normal,ix=g.index;assert.ok(g.attributes.color,'ombre par sommet');for(let i=0;i<ix.count;i+=3){const [i0,i1,i2]=[0,1,2].map(k=>ix.getX(i+k));a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1).sub(a);c.fromBufferAttribute(p,i2).sub(a);b.cross(c).normalize();m.fromBufferAttribute(N,i0);n++;if(b.dot(m)>0)ok++;}}
    assert.ok(ok/n>.985,modele(s)+' : '+(100*ok/n).toFixed(1)+' % de faces cohérentes');
    if(!s){const p=piece.primitives.find(x=>x.material==='manche').geometry;let dehors=0;for(let i=0;i<p.attributes.position.count;i++)if(p.attributes.position.getY(i)*p.attributes.normal.getY(i)+p.attributes.position.getZ(i)*p.attributes.normal.getZ(i)>0)dehors++;assert.ok(dehors/p.attributes.position.count>.98,'manche tournée vers l\'extérieur');}
  }
});

test('le gant long garde ses protections quand aucune tenue ne l\'habille',()=>{
  const gloves={fabric:new T.MeshStandardMaterial(),plate:new T.MeshStandardMaterial(),trim:new T.MeshStandardMaterial(),glow:new T.MeshStandardMaterial(),accent:new T.MeshStandardMaterial(),metal:new T.MeshStandardMaterial()};
  const long=createRLHGlove(gloves,{sleeve:true,arm:true}),short=createRLHGlove(gloves,{sleeve:false});
  assert.ok(long.userData.parts.some(({part})=>part.vambrace));assert.ok(!short.userData.parts.some(({part})=>part.vambrace));
  long.userData.setVambrace(false);assert.equal(long.userData.parts.filter(({mesh,part})=>part.vambrace&&mesh.visible).length,0);
  long.userData.setManche(false);long.userData.setManche(true);for(const {mesh,part} of long.userData.parts)assert.equal(mesh.geometry,part.geometry);
});

test('les niveaux suivent la tenue : level2-player relie le fusil FPS à model.setLevel',()=>{
  const src=readFileSync(url('level2-player.js'),'utf8');
  assert.match(src,/dressFPSArms\(T,gun,model,character/);
  assert.match(src,/model\.setLevel=n=>\{const out=stageLevel\(n\);for\(const arms of fpsArms\)\{arms\.gun\.userData\.setLevel\?\.\(n\);arms\.setStage\(n\);\}/);
});

test('bras gauche libre (poing, grappin, bouclier, canon à énergie) : même manche et même armure que le bras armé',async()=>{
  const {gun,kit,arms}=hero(ghju),camera=new T.PerspectiveCamera(70,1.6,.05,50);camera.add(gun);await arms.setStage(4);
  const {createGlove}=await import('../dist/hands.js'),glove=createGlove(kit.gloves,{mirror:true,sleeve:true,arm:true});camera.add(glove);
  glove.userData.setBasePosition([-.30,-.26,-.57]);glove.userData.setForearm([-.15,-.3,.36]);glove.userData.animate({grip:.75},.016,-1);
  assert.equal(gun.userData.brasFPS,arms);assert.equal(arms.suivre(glove),true);camera.updateMatrixWorld(true);
  const h=arms.libres.get(glove),M=manche(arms).filter(m=>m.userData.cote===h),A=tenue(arms,4).filter(m=>m.userData.cote===h);assert.ok(M.length&&A.length);assert.equal(glove.userData.vambrace,false);
  const n=M[0].geometry.attributes.position.version;arms.suivre(glove);assert.equal(M[0].geometry.attributes.position.version,n,'rien n\'est recalculé quand la pose ne change pas');
  for(const f of ['melee-limb-fx.js','grapple-fx.js','projected-shield-arm.js','arc-fx.js'])assert.match(readFileSync(url(f),'utf8'),/brasFPS\?\.suivre\(glove\)/,f);
});
