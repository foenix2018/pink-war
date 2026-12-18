// Tenue 6 : cape et tabard à mouvement avant / arrière fluide (inertie du porteur, sous-pas, relâchement des jambes).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {applyShadowMaterials,installShadowUnit} from '../dist/shadow-unit-game.js';
function hero(profile=CHARACTERS[1]){const k=createCharacterKit(new T.Texture());applyShadowMaterials(k,profile);const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);installShadowUnit(m,profile);return m;}
const HEM=40*25+12; // milieu de l'ourlet (rangée 40, colonne 12)
const hemZ=c=>c.anchor.children[0].geometry.attributes.position.getZ(HEM);
// Fait avancer la racine selon un profil de vitesse (m/s, avant = −z) en n'appelant que la cape : seule l'inertie agit.
function drive(m,cloth,speeds,t0){let t=t0,v0=0;for(const v of speeds){t+=1/60;m.root.position.z-=v/60;m.root.updateMatrixWorld(true);cloth.update(t,'idle',.6);v0=v;}return t;}

test('démarrer fait traîner la cape vers l\'arrière, freiner la projette vers l\'avant',()=>{
 const a=hero(),b=hero();const ca=a.shadowUnit.cape,cb=b.shadowUnit.cape;
 let ta=drive(a,ca,Array(60).fill(0),0),tb=drive(b,cb,Array(60).fill(0),0);
 const accel=Array.from({length:18},(_,i)=>(i+1)*0.35); // ≈ 21 m/s²
 ta=drive(a,ca,accel,ta);tb=drive(b,cb,Array(18).fill(0),tb);
 const behind=hemZ(ca)-hemZ(cb);
 assert.ok(behind>.01,'la cape dorsale s\'écarte vers l\'arrière au démarrage ('+behind.toFixed(4)+')');
 const steady=Array(60).fill(6.3);ta=drive(a,ca,steady,ta);tb=drive(b,cb,Array(60).fill(0),tb);
 const cruise=hemZ(ca)-hemZ(cb);
 const brake=Array.from({length:18},(_,i)=>Math.max(0,6.3-(i+1)*0.35));ta=drive(a,ca,brake,ta);tb=drive(b,cb,Array(18).fill(0),tb);
 assert.ok(hemZ(ca)-hemZ(cb)<cruise-.01,'au freinage l\'ourlet revient vers l\'avant');
 for(const v of ca.anchor.children[0].geometry.attributes.position.array)assert.ok(Number.isFinite(v));
 a.dispose();b.dispose();
});

test('le tabard avant se décolle des cuisses vers l\'avant au freinage, sans à-coup',()=>{
 const a=hero(),b=hero();const A=a.shadowUnit.tabard,B=b.shadowUnit.tabard;const P=c=>c.anchor.children[0].geometry.attributes.position;
 const speeds=[...Array(60).fill(0),...Array(30).fill(6.3),...Array.from({length:18},(_,i)=>Math.max(0,6.3-(i+1)*0.35)),...Array(40).fill(0)];
 let t=0,forward=0,previous=null,jump=0;
 for(let i=0;i<speeds.length;i++){t+=1/60;a.root.position.z-=speeds[i]/60;a.root.updateMatrixWorld(true);A.update(t,'idle',.6);b.root.updateMatrixWorld(true);B.update(t,'idle',.6);
  const d=P(A).getZ(HEM)-P(B).getZ(HEM);forward=Math.min(forward,d);if(previous!==null)jump=Math.max(jump,Math.abs(d-previous));previous=d;}
 assert.ok(forward<-.03,'l\'ourlet du tabard part vers l\'avant ('+forward.toFixed(4)+')');
 assert.ok(jump<.04,'pas de saut d\'une image à l\'autre ('+jump.toFixed(4)+')'); // tissu libre (cape-flotte-1) : ourlet ≤ 2,4 m/s au freinage brutal
 a.dispose();b.dispose();
});

test('une téléportation (réapparition) ne secoue pas le tissu',()=>{
 const a=hero(),b=hero();const ca=a.shadowUnit.cape,cb=b.shadowUnit.cape;
 let ta=drive(a,ca,Array(60).fill(0),0),tb=drive(b,cb,Array(60).fill(0),0);
 a.root.position.x+=40;a.root.updateMatrixWorld(true);
 ta=drive(a,ca,Array(10).fill(0),ta);tb=drive(b,cb,Array(10).fill(0),tb);
 assert.ok(Math.abs(hemZ(ca)-hemZ(cb))<1e-6);
 a.dispose();b.dispose();
});

test('une image lente (20 i/s) reste stable grâce aux sous-pas',()=>{
 const a=hero();const c=a.shadowUnit.cape;let t=0;
 for(let i=0;i<120;i++){t+=1/20;a.root.position.z-=(i<60?6:0)/20;a.root.updateMatrixWorld(true);c.update(t,i<60?'run':'idle',.6,{velocity:i<60?6:0});}
 for(const v of c.anchor.children[0].geometry.attributes.position.array)assert.ok(Number.isFinite(v)&&Math.abs(v)<3);
 a.dispose();
});

test('le module et ses imports portent la nouvelle version',()=>{
 const src=readFileSync(new URL('../dist/personnage-cape-addon.js',import.meta.url),'utf8');
 assert.match(src,/trackInertia/);assert.match(src,/Math\.ceil\(dt\*120\)/);assert.match(src,/legPush/);
 assert.match(readFileSync(new URL('../dist/shadow-unit-game.js',import.meta.url),'utf8'),/personnage-cape-addon\.js\?v=cape-flotte-2/);
});
