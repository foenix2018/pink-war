// Le saut a une impulsion (flexion, poussée, réception) et les jambes ne courent plus en l'air, y compris pour
// les héros en tenue civile (planque, vallée). La caméra d'épaule attend le corps.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {createCivilHero,GHJU_CIVIL_ASSET,LYLU_CIVIL_ASSET} from '../dist/lylu-civil-hideout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {visualStance} from '../dist/posture-visual.js';
import {smoothShoulderBoom} from '../dist/shoulder-camera-boom.js';

const V=()=>new T.Vector3(),dt=1/60;
async function civil(id){
 const data=readFileSync(new URL(id==='ghju'?GHJU_CIVIL_ASSET:LYLU_CIVIL_ASSET)),loader=new GLTFLoader().register(()=>({name:'skipImageDecode',loadTexture:async()=>new T.Texture()}));
 return createCivilHero(new T.Scene(),{characterId:id,load:()=>loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')});
}
function arene(){const g=new ArenaGame([]);g.nextWave=999;g.toSpawn=0;g.enemies=[];return g;}
async function saut(id,course,images=75){
 const hero=await civil(id),game=arene(),os={};
 hero.root.traverse(o=>{if(o.isBone)os[o.name]??=o;});
 for(const n of ['Pelvis','Foot_L','Foot_R'])assert.ok(os[n],`os ${n}`);
 const pas=jump=>{game.step(dt,{z:course?-1:0,sprint:course,jump,jumpPressed:jump});const p=game.player,v=game.playerVelocity,s=Math.hypot(v.x,v.z);
  hero.update(game.time,dt,{position:p,yaw:0,speed:s,moving:s>.1,sprint:course&&s>.1,velocity:v,ground:()=>0,visible:true});hero.root.updateMatrixWorld(true);
  const w=n=>os[n].getWorldPosition(V()),g=w('Foot_L'),d=w('Foot_R'),h=w('Pelvis');return {air:!p.grounded,y:p.elevation,h:h.y,bas:Math.min(g.y,d.y),haut:Math.max(g.y,d.y),ecart:g.z-d.z};};
 for(let i=0;i<90;i++)pas(false);
 const avant=pas(false),S=[];for(let i=0;i<images;i++)S.push(pas(i===0));
 hero.releaseRenderResources();return {avant,S};
}
for(const id of ['ghju','lylu']){
 test(`${id} en civil : le saut sur place fléchit, pousse, puis amortit`,async()=>{
  const {avant,S}=await saut(id,false),vol=S.filter(s=>s.air);
  assert.ok(vol.length>40);
  const creux=Math.min(...S.slice(0,12).map(s=>s.h));assert.ok(creux<avant.h-.12,`flexion ${(avant.h-creux).toFixed(3)} m`);
  for(const s of S.slice(0,6))assert.ok(s.bas<avant.bas+.07,'les pieds restent au sol pendant la flexion');
  const sommet=Math.max(...S.map(s=>s.h));assert.ok(sommet>avant.h+1,`sommet ${(sommet-avant.h).toFixed(2)} m`);
  const jambe=s=>s.h-s.bas,pousse=Math.max(...S.slice(9,20).map(jambe));assert.ok(pousse>jambe(S[5])+.15,'les jambes se tendent à la poussée');
  const pose=S.findIndex((s,i)=>i>10&&!s.air);assert.ok(Math.min(...S.slice(pose,pose+12).map(s=>s.h))<avant.h-.06,'réception amortie');
 });
 test(`${id} en civil : en courant, les jambes tiennent la foulée en l'air`,async()=>{
  const {S}=await saut(id,true),vol=S.filter((s,i)=>s.air&&i>6);
  let croisements=0;for(let i=1;i<vol.length;i++)if(Math.abs(vol[i].ecart)>.02&&Math.sign(vol[i].ecart)!==Math.sign(vol[i-1].ecart))croisements++;
  assert.equal(croisements,0,'aucun pas en l’air');
  assert.ok(Math.max(...vol.map(s=>Math.abs(s.ecart)))>.35,'grande foulée');
  const sol=S.slice(S.findIndex((s,i)=>i>10&&!s.air)+8);let pas=0;for(let i=1;i<sol.length;i++)if(Math.sign(sol[i].ecart)!==Math.sign(sol[i-1].ecart))pas++;
  assert.ok(pas>=1,'la course reprend au sol');
 });
}
for(const id of ['ghju','lylu'])test(`${id} en civil : la course reste normale longtemps après le saut`,async()=>{
  const {S}=await saut(id,true,420),sol=S.slice(70);
  for(const s of sol)assert.ok(s.h-s.haut>.2,`jambes renversées : pied à ${(s.haut-s.h).toFixed(2)} m du bassin`);
  let pas=0;for(let i=1;i<sol.length;i++)if(Math.sign(sol[i].ecart)!==Math.sign(sol[i-1].ecart))pas++;
  assert.ok(pas>=12,`${pas} pas en ${(sol.length/60).toFixed(1)} s`);
});
test('la caméra d’épaule attend l’impulsion ; la vue FPS, elle, suit sans délai',()=>{
 const mesure=epaule=>{const g=arene(),cam=new T.PerspectiveCamera(),r=[];
  for(let i=0;i<70;i++){const j=i===20;g.step(dt,{jump:j,jumpPressed:j});const p=g.player,s=visualStance(cam,p,g.time,{standing:1.4,drop:.44});
   if(epaule)smoothShoulderBoom(cam,1,g.time,{x:p.x,y:p.elevation+1.4,z:p.z});r.push({reel:p.elevation,cam:p.elevation-.44*s});}return r;};
 const e=mesure(true),f=mesure(false);
 for(const s of f)assert.ok(Math.abs(s.cam-s.reel)<1e-9);
 assert.ok(e[25].reel-e[25].cam>.3,'retenue au départ');
 for(const s of e)assert.ok(s.cam>-1e-9&&s.cam<=s.reel+1e-9);
 for(let i=1;i<e.length;i++)assert.ok(Math.abs(e[i].cam-e[i-1].cam)/dt<9,'sans à-coup');
 for(const s of e.slice(42))assert.ok(Math.abs(s.cam-s.reel)<1e-9,'hauteur réelle rejointe');
});
test('planque, vallée et sortie à pied laissent le squelette de campagne prendre le saut',()=>{
 for(const f of ['vallee-play','planque','sortie-pied'])assert.doesNotMatch(readFileSync(new URL(`../dist/${f}.js`,import.meta.url),'utf8'),/followCampaign:false/);
 assert.match(readFileSync(new URL('../dist/t01-vehicule.js',import.meta.url),'utf8'),/animerAPied\(.*crouched:p\.crouched,ground,station:null,visible:true\}\)/);
 assert.match(readFileSync(new URL('../dist/shaheen-essai-model.js',import.meta.url),'utf8'),/station:null,followCampaign:true\}\)/);
});
