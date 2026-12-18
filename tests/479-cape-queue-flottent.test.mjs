// Tenue 6 : la cape flotte vraiment (corde simulée : vent relatif, gravité, inertie) et la queue de cheval de GHJU
// est une chaîne souple qui traîne derrière la tête au lieu d'un bloc rigide.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {applyShadowMaterials,installShadowUnit} from '../dist/shadow-unit-game.js';
import {createPonytail} from '../dist/hero-helmets.js';
function hero(profile=CHARACTERS[1]){const k=createCharacterKit(new T.Texture());applyShadowMaterials(k,profile);const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));const m=createSoldier(k,()=>buildGun({mats,gloves:k.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);installShadowUnit(m,profile);return m;}
const HEM=40*25+12;
const P=c=>c.anchor.children[0].geometry.attributes.position;
function run(m,cloth,speed,frames,t0,given){let t=t0;for(let i=0;i<frames;i++){t+=1/60;m.root.position.z-=speed/60;m.root.updateMatrixWorld(true);cloth.update(t,speed>3?'run':speed>.1?'walk':'idle',.63,given?{velocity:speed}:{});}return t;}

test('en course la cape se soulève et part loin derrière ; au repos elle retombe',()=>{
 const m=hero(),c=m.shadowUnit.cape;
 let t=run(m,c,0,90,0);const restZ=P(c).getZ(HEM),restY=P(c).getY(HEM);
 t=run(m,c,5.5,120,t);
 const z=P(c).getZ(HEM),y=P(c).getY(HEM);
 assert.ok(z-restZ>.45,'ourlet loin derrière ('+(z-restZ).toFixed(3)+' m)');
 assert.ok(y-restY>.2,'ourlet soulevé ('+(y-restY).toFixed(3)+' m)');
 t=run(m,c,0,150,t);
 assert.ok(Math.abs(P(c).getZ(HEM)-restZ)<.08&&Math.abs(P(c).getY(HEM)-restY)<.08,'retombe au repos');
 for(const v of P(c).array)assert.ok(Number.isFinite(v));
 m.dispose();
});

test('racine fixe (aperçus, tenues) : la vitesse de locomotion annoncée suffit à faire flotter la cape',()=>{
 const m=hero(),c=m.shadowUnit.cape;let t=0,restZ;
 for(let i=0;i<90;i++){t+=1/60;c.update(t,'idle',.63,{velocity:0});}restZ=P(c).getZ(HEM);
 for(let i=0;i<120;i++){t+=1/60;c.update(t,'run',.63,{velocity:5.5});}
 assert.ok(P(c).getZ(HEM)-restZ>.4,'cape soulevée sans déplacement réel ('+(P(c).getZ(HEM)-restZ).toFixed(3)+')');
 m.dispose();
});

test('chute : le tissu remonte ; pas de côté : il part du côté opposé',()=>{
 const m=hero(),c=m.shadowUnit.cape;let t=0;
 for(let i=0;i<90;i++){t+=1/60;c.update(t,'idle',.63,{});}const y0=P(c).getY(HEM),x0=P(c).getX(HEM);
 let vy=0;for(let i=0;i<40;i++){t+=1/60;vy-=9.81/60;m.root.position.y+=vy/60;m.root.updateMatrixWorld(true);c.update(t,'jump',.63,{vertical:vy});}
 assert.ok(P(c).getY(HEM)-y0>.12,'remonte en chute');
 m.root.position.y=0;m.root.updateMatrixWorld(true);for(let i=0;i<120;i++){t+=1/60;c.update(t,'idle',.63,{});}
 for(let i=0;i<90;i++){t+=1/60;c.update(t,'walk',.63,{lateral:3});}
 const flow=c.flow();assert.ok(flow.x<-.15,'part du côté opposé au déplacement ('+flow.x.toFixed(3)+')');
 m.dispose();
});

test('queue de cheval : chaîne souple qui traîne derrière la tête et revient au repos',()=>{
 const scene=new T.Scene(),head=new T.Group();scene.add(head);const tail=createPonytail();head.add(tail);
 const pos=()=>tail.children[0].children.find(o=>o.isMesh).geometry.attributes.position.array.slice();
 for(let i=0;i<60;i++)tail.userData.settle(1/60);
 const rest=tail.userData.nodes(),restGeo=pos();
 for(let i=0;i<60;i++){head.position.z+=5/60;scene.updateMatrixWorld(true);tail.userData.settle(1/60);}
 const moving=tail.userData.nodes();head.updateMatrixWorld(true);
 const tipLag=moving[7].z-head.position.z-(rest[7].z);
 assert.ok(tipLag<-.05,'le bout traîne derrière le mouvement ('+tipLag.toFixed(3)+' m)');
 let changed=0;const g=pos();for(let i=0;i<g.length;i++)changed=Math.max(changed,Math.abs(g[i]-restGeo[i]));
 assert.ok(changed>.05,'la géométrie se déforme ('+changed.toFixed(3)+')');
 // Le bout ne rentre jamais dans le casque (sphère de 0,125 m autour du centre de la tête).
 for(const n of moving){const q=n.clone().sub(head.position);assert.ok(q.sub(new T.Vector3(0,.13,0)).length()>=.124);}
 for(let i=0;i<240;i++)tail.userData.settle(1/60);
 const back=tail.userData.nodes();
 assert.ok(Math.abs(back[7].z-head.position.z-rest[7].z)<.02,'revient au repos');
 for(const v of pos())assert.ok(Number.isFinite(v));
 tail.userData.dispose();
});
