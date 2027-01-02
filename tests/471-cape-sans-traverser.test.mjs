// Tenue 6 : la cape et le tabard ne traversent jamais le corps (sonde par cellules de 2 cm, rangée de couture exclue).
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {parsePWM} from '../dist/blender-models.js';
import {ULTIMATE_PIECES} from '../dist/hero-ultimate-carbon.js';
import {applyShadowMaterials,installShadowUnit} from '../dist/shadow-unit-game.js';
const DIST=new URL('../dist/',import.meta.url).pathname;
globalThis.fetch=async url=>{const u=String(url);const p=u.startsWith('file:')?new URL(u).pathname:DIST+u.split('/dist/').pop();try{const b=readFileSync(p);return {ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),json:async()=>JSON.parse(b)};}catch(e){return {ok:false,status:404};}};
const quiet=console.warn;console.warn=()=>{};
const ultimateLoad=async()=>({pieces:ULTIMATE_PIECES.map(([n])=>parsePWM(T,readFileSync(DIST+'assets/heroes/'+n+'.pwm').buffer)),maps:{}});
const loadHeroTexture=async()=>new T.Texture();
async function hero(profile=CHARACTERS[1]){const k=createCharacterKit(new T.Texture());applyShadowMaterials(k,profile);const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);
 installShadowUnit(m,profile,{ultimateLoad,loadHeroTexture,combatLoad:async()=>({pieces:[],maps:{}})});m.setLevel(6);
 await m.shadowUnit.ultimate.ready;await m.shadowUnit.gear.ready;await new Promise(r=>setTimeout(r,50));return m;}
function frames(m,n,flight={},dt=1/60){for(let i=0;i<n;i++){m.root.position.x+=(flight.velocity?.x||0)*dt;m.root.position.z+=(flight.velocity?.z||0)*dt;m.animate((m._testTime=(m._testTime||0)+dt),Math.hypot(flight.velocity?.x||0,flight.velocity?.z||0)>.01,0,0,flight.aim?1:0,dt,flight);}}
const visibleChain=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
const CELL=.02;
// body intervals per bone: Map key cellX,cellY,bone -> [zmin,zmax]
function bodyField(m){
 const cloth=new Set();for(const c of [m.shadowUnit.cape,m.shadowUnit.tabard])c.anchor.traverse(o=>cloth.add(o));
 m.root.updateMatrixWorld(true);const inv=m.root.matrixWorld.clone().invert();
 const field=new Map(),v=new T.Vector3(),boneOf=new Map();
 const bones=m.actor.bones;
 const ancestorBone=o=>{let prev=o;for(let p=o.parent;p;p=p.parent){if(p.isBone)return p.name.replace('mixamorig','')+'>'+(prev.name||'?');prev=p;}return 'root';};
 m.root.traverse(o=>{
  if(!o.isMesh||cloth.has(o)||!visibleChain(o)||o.isInstancedMesh)return;
  if(/flame|smoke|impulsion|Jetpack \/|lens|glow|liser|insigne|ClosedHelmet|Helmet|casque|visi/i.test(o.name+' '+(o.material?.name||'')))return;
  // Jetpack plaqué sur le dos (cape-flotte-1) : la cape passe SOUS le module, cachée par lui ; seul le corps compte.
  {let jet=false;for(let q=o;q&&q!==m.root;q=q.parent)if(/NPS-03/.test(q.name)){jet=true;break;}if(jet)return;}
  const g=o.geometry,p=g.attributes.position;if(!p)return;
  const si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  const M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);
  for(let i=0;i<p.count;i++){
   if(o.isSkinnedMesh){o.getVertexPosition(i,v);}else v.fromBufferAttribute(p,i);
   v.applyMatrix4(M);
   let bone;
   if(o.isSkinnedMesh&&si){let best=0,bi=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k);if(w>best){best=w;bi=si.getComponent(i,k);}}bone=(o.skeleton.bones[bi]?.name||'?').replace('mixamorig','');}
   else bone=ancestorBone(o);
   const key=Math.floor(v.x/CELL)+','+Math.floor(v.y/CELL);
   let cell=field.get(key);if(!cell)field.set(key,cell=new Map());
   const e=cell.get(bone);if(e){if(v.z<e[0])e[0]=v.z;if(v.z>e[1])e[1]=v.z;}else cell.set(bone,[v.z,v.z]);
  }
 });
 return field;
}
const BONES=['Hips','Spine','Spine1','Spine2','Neck','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftShoulder','RightShoulder','root','Head'];
function penetration(m,field,tol=.004){
 const out={};let total=0,worst=0;const v=new T.Vector3();const inv=m.root.matrixWorld.clone().invert();
 for(const [name,c] of [['cape',m.shadowUnit.cape],['tabard',m.shadowUnit.tabard]]){
  const mesh=c.anchor.children[0];const p=mesh.geometry.attributes.position;const M=new T.Matrix4().multiplyMatrices(inv,mesh.matrixWorld);
  for(let i=25;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);const cx=Math.floor(v.x/CELL),cy=Math.floor(v.y/CELL);
   const cell=field.get(cx+','+cy);if(!cell)continue;
   for(const [b,e] of cell){if(e[1]-e[0]<.01)continue;
    if(v.z>e[0]+tol&&v.z<e[1]-tol){const depth=Math.min(v.z-e[0],e[1]-v.z);const k=name+':'+b;out[k]=(out[k]||0)+1;total++;worst=Math.max(worst,depth);}}
  }
 }
 return {total,worst:+worst.toFixed(3),by:out};
}
import {measureBodyProfile} from '../dist/personnage-cape-addon.js';
const POSES=[['repos',{aim:false},90],['visée',{aim:true},60],['marche',{velocity:{x:0,z:-2.2}},60],['course',{velocity:{x:0,z:-7}},70],['recul',{velocity:{x:0,z:2.4},aim:true},60],['accroupi',{crouched:true,aim:true},60],['accroupi marche',{crouched:true,velocity:{x:0,z:-1.5},aim:true},60],['saut',{airborne:true,verticalSpeed:5},14],['chute',{airborne:true,verticalSpeed:-6},14]];
test('cape et tabard de la tenue 6 hors du corps, toutes allures',async()=>{
  const m=await hero();assert.ok(m.shadowUnit.cape.anchor.visible,'cape visible en tenue 6');
  for(const [name,flight,n] of POSES){frames(m,n,flight);let total=0,worst=0;
    // douze images réparties sur tout le cycle de marche, pas seulement trois
    for(let s=0;s<12;s++){frames(m,5,flight);const r=penetration(m,bodyField(m));total+=r.total;worst=Math.max(worst,r.worst);}
    assert.ok(total<=(name==='accroupi'?60:15),`${name} : ${total} sommets dans le corps`);assert.ok(worst<=.04,`${name} : pénétration ${worst} m`);
  }
  const t0=performance.now();frames(m,60,{velocity:{x:0,z:-7}});const ms=(performance.now()-t0)/60;
  console.log('image complète (animation + tissus) ≈',ms.toFixed(2),'ms');m.dispose();
});
test('profil mesuré : capsules ajustées et points de surface',async()=>{
  const m=await hero();const p=measureBodyProfile(m,{exclude:[m.shadowUnit.cape.anchor,m.shadowUnit.tabard.anchor]});
  for(const b of ['LeftUpLeg','RightLeg','LeftForeArm','Head'])assert.ok(p.capsules.some(c=>c.bone.endsWith(b)),'capsule '+b);
  assert.ok(p.surface.back.points.length>300&&p.surface.front.points.length>300);
  assert.ok(p.back.reduce((a,v)=>Math.max(a,v),-1)>.15,'dos des plaques mesuré au-delà de l\'ancien profil');m.dispose();
});
