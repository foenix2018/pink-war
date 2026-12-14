import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {suitCapabilities} from '../dist/armor-progression.js';
import {configureNanoForge,discoverNanoBlueprint,fabricateNano} from '../dist/nano-forge.js';
import {ARC,arcBusy,arcAimPoint} from '../dist/arc-logic.js';
import {heroFlightFlags,HERO_CAPABILITIES} from '../dist/hero-capabilities.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {buildGun} from '../dist/weapons.js';
import {CHARACTERS} from '../dist/characters.js';
import {parsePWM} from '../dist/blender-models.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {createArcFX} from '../dist/arc-fx.js';
import {ULTIMATE_PIECES} from '../dist/hero-ultimate-carbon.js';

const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const buffer=f=>{const b=readFileSync(new URL('../dist/'+f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
// Vraies pièces Blender de la tenue 6 ; les cartes carbone sont remplacées par de petites textures (pas de décodeur d'image dans Node).
const map=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);t.needsUpdate=true;return t;};
const ultimateLoad=async()=>({pieces:ULTIMATE_PIECES.map(([name])=>parsePWM(T,buffer('assets/heroes/'+name+'.pwm'))),maps:{map:map(),normalMap:map(),roughnessMap:map()}});
const storage=()=>{const m=new Map();return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
function fixture({hero='ghju',stage=6}={}){
  const g=new ArenaGame([],()=>.5,{height:()=>0,surfaces:()=>[],routes:[],lifts:[]},hero);g.configureWeaponAccess({mode:'campaign',level:17});g.nano=null;configureNanoForge(g,{storage:storage()});
  g.enableArmorShield();g.enableProjectedShields();g.nextWave=Infinity;g.toSpawn=0;g.invulnerable=1e9;
  g.inHideout=true;g.nano.profile.balance=20000;for(let i=2;i<=stage;i++){discoverNanoBlueprint(g,'tenue-'+i);assert.ok(fabricateNano(g,'suit:'+i),'tenue '+i);}g.inHideout=false;g.step(.01,{});
  return g;
}
// A robot straight ahead of the hero (player at z=22, facing -z), its bubble down so the hull takes the ball.
function robot(g,x=0,z=12){g.spawnEnemy();const e=g.enemies.at(-1);Object.assign(e,{x,z,elevation:0,arrivalPending:false,shield:0,hp:400,damageScale:1,yaw:0});e.form='stalker';return e;}
const aim={origin:{x:-.3,y:1.38,z:21.45},eye:{x:0,y:1.55,z:22.6},forward:{x:0,y:0,z:-1}};
const run=(g,seconds,input={})=>{for(let t=0;t<seconds;t+=1/60)g.step(1/60,input);};

test('tenue 6 : le canon à énergie est une capacité de la tenue, absente avant et dans la planque',()=>{
  assert.equal(suitCapabilities(6).arc,true);assert.equal(suitCapabilities(5).arc,false);assert.ok(HERO_CAPABILITIES.arc.includes('tenue 6'));
  assert.equal(fixture({stage:5}).arcEnabled,false);
  const g=fixture();assert.equal(g.arcEnabled,true);assert.equal(g.triggerArc(aim),true);
  g.inHideout=true;g.step(.01,{});assert.equal(g.arcEnabled,false,'pas dans la planque');assert.equal(g.arc.phase,'idle','charge annulée');
});

test('charge 0,45 s puis une boule « arc » part de la bouche vers le point visé, fusil baissé pendant le geste',()=>{
  const g=fixture();robot(g);const events=[];g.event=(type,data)=>events.push({type,...data});
  assert.equal(g.triggerArc(aim),true);assert.equal(g.player.arcActive,true);
  assert.deepEqual(heroFlightFlags(g.player).arcArm,true,'le rig reçoit le drapeau de pose');
  assert.equal(g.shoot({x:0,y:1.5,z:21},{x:0,y:0,z:-1}),false,'le fusil est baissé');
  run(g,ARC.charge-.05);assert.equal(g.bullets.filter(b=>b.weapon==='arc').length,0,'encore en charge');
  run(g,.1);const ball=g.bullets.find(b=>b.weapon==='arc');assert.ok(ball,'boule tirée');
  assert.equal(Math.hypot(ball.vx,ball.vy,ball.vz).toFixed(3),ARC.speed.toFixed(3));assert.ok(Math.abs(ball.originX-aim.origin.x)<1e-6,'depuis la bouche');
  // The ball converges on the crosshair (the robot on the eye line), not parallel to it.
  assert.ok(ball.vx>0,'convergence vers l’axe de visée');assert.ok(events.some(e=>e.type==='arc-shot'&&e.bulletId===ball.id));
  assert.equal(events.filter(e=>e.type==='shot').length,0,'pas un tir de fusil');
  assert.equal(g.shoot({x:0,y:1.5,z:21},{x:0,y:0,z:-1}),false,'fusil encore baissé pendant la remontée');
  run(g,ARC.recover+.05);assert.equal(arcBusy(g.arc),false);assert.equal(g.player.arcActive,false);
  assert.equal(g.triggerArc(aim),false,'réarmement');assert.ok(g.arc.readyAt-g.time>2.5);
});

test('contact : 120 de dégâts et paralysie électrique 1,6 s ; autour : dégâts dégressifs et 0,9 s',()=>{
  const g=fixture(),target=robot(g,0,12),near=robot(g,1.4,12.4),far=robot(g,6,12),hp=[target.hp,near.hp,far.hp];
  g.triggerArc(aim);run(g,1.2);
  assert.equal(hp[0]-target.hp,ARC.damage);assert.ok(target.iemUntil-g.time>ARC.stun-1.2-.05,'paralysie au contact');assert.ok(target.stunnedUntil>=target.iemUntil);
  assert.ok(hp[1]-near.hp>ARC.splashDamage*.35&&hp[1]-near.hp<ARC.splashDamage,'éclaboussure '+(hp[1]-near.hp));assert.ok(near.iemUntil>g.time-.5,'paralysie autour');
  assert.equal(far.hp,hp[2],'hors du rayon');
});

test('un seul bras gauche : grappin et canon s’excluent, la mort annule la charge, le casque ne baisse pas le fusil',()=>{
  const g=fixture();g.triggerArc(aim);assert.equal(g.toggleGrapple({direction:{x:0,y:0,z:-1}}),false,'grappin refusé pendant le tir');
  g.player.hp=0;g.invulnerable=0;g.damage(1);run(g,.1);assert.equal(g.arc.phase,'idle');
  const h=fixture();h.grapple.phase='pull';assert.equal(h.triggerArc(aim),false);assert.match(h.arc.lastError,/grappin/);
  const v=fixture();assert.equal(v.triggerArc({...aim,xr:true}),true);assert.equal(v.arc.lowered,false);
  assert.equal(v.shoot({x:0,y:1.5,z:21},{x:0,y:0,z:-1}),true,'en casque la main droite tire toujours');
});

test('point visé : premier mur, sol ou robot sur la ligne de l’œil',()=>{
  const g=fixture();g.obstacles.push({x:0,z:4,hx:3,hz:.3,height:3});const e=robot(g,0,12);
  const p=arcAimPoint(g,{x:0,y:1.5,z:22},{x:0,y:0,z:-1});assert.ok(p.z>12.3&&p.z<12.6,'le robot devant le mur '+p.z.toFixed(2));
  g.enemies=[];assert.ok(Math.abs(arcAimPoint(g,{x:0,y:1.5,z:22},{x:0,y:0,z:-1}).z-4.3)<.05,'puis le mur');
  void e;
});

test('le module apparaît avec la tenue 6 sur le vrai avant-bras et remplace projecteur et lanceur',async()=>{
  for(const profile of CHARACTERS){
    const kit=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial()]));
    const model=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const o=new T.Object3D();p.add(o);return o;}}),profile);
    const su=installShadowUnit(model,profile,{ultimateLoad,armModuleLoad:async()=>parsePWM(T,buffer('assets/heroes/arm_module_L.pwm'))});
    model.setLevel(5);assert.equal(su.arm,null,profile.id+' : rien avant la tenue 6');
    model.setLevel(6);await su.ultimate.ready;assert.ok(su.arm);assert.equal(await su.arm.ready,true);await su.outfits.ready;await new Promise(r=>setTimeout(r,0));
    assert.equal(su.arm.root.parent,model.actor.bone('LeftForeArm'));assert.equal(su.arm.root.visible,true);assert.equal(su.arm.materials.uc_carbon,su.ultimate.materials.uc_carbon);
    const replaced=model.actor.bone('LeftForeArm').children.filter(c=>c.userData.outfitStage===2||c.userData.outfitStage===4);
    for(const g of replaced)assert.equal(g.userData.outfitMax,5);
    model.setLevel(5);assert.equal(su.arm.root.visible,false,'masqué hors tenue 6');model.dispose();
  }
});

test('pose du rig : main gauche libérée, fusil abaissé dans la main droite',()=>{
  const profile=CHARACTERS[0],kit=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial()]));
  const model=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const o=new T.Object3D();p.add(o);return o;}}),profile);model.setWeapon(8);
  for(let i=0;i<30;i++)model.animate(i/60,false,0,0,1,1/60,{aim:true,firing:true});const aimed=model.gun.rotation.x;assert.equal(model.freeHand.visible,false,'deux mains sur le fusil');
  for(let i=0;i<30;i++)model.animate(.5+i/60,false,0,0,1,1/60,{aim:true,firing:true,arcArm:true});
  assert.equal(model.freeHand.visible,true,'main gauche libre');assert.ok(model.gun.rotation.x<aimed-.5,'fusil abaissé ('+aimed.toFixed(2)+' → '+model.gun.rotation.x.toFixed(2)+')');
  model.dispose();
});

test('effet : la boule suit le projectile du moteur et éclate à son impact, sans lumière ni objet créé',()=>{
  // Caméra à l'œil du héros (z=22,6, regard vers −z) : la visée écrite par l'effet passe par le robot.
  const scene=new T.Scene(),camera=new T.PerspectiveCamera();camera.position.set(0,1.55,22.6);scene.add(camera);
  const fx=createArcFX(T,{scene,camera});const count=()=>{let n=0;scene.traverse(()=>n++);return n;},start=count();
  let lights=0;scene.traverse(o=>{if(o.isLight)lights++;});assert.equal(lights,0);
  const g=fixture(),target=robot(g),hp=target.hp;g.event=(type,data)=>fx.handle({type,...data});
  g.triggerArc(aim);for(let i=0;i<40;i++){g.step(1/60,{});fx.update(g,1/60);}
  assert.ok(g.arcAim&&Number.isFinite(g.arcAim.origin.x),'visée écrite par l’effet');
  assert.equal(fx.stats().shots,1,'boule en vol');
  for(let i=0;i<60;i++){g.step(1/60,{});fx.update(g,1/60);}
  assert.equal(hp-target.hp,ARC.damage,'touché');assert.equal(fx.stats().shots,0,'éclatée à l’impact');assert.equal(count(),start,'pools fixes');
  fx.dispose();
});

test('commandes : bouton HUD, Y, clic molette, manette ↑ puis R1 ; casque : bouton ARC du poignet + gâchette gauche',()=>{
  const c=read('arc-controls.js');assert.match(c,/id='pw-arc'/);assert.match(c,/KeyY/);assert.match(c,/Manette : ↑ puis R1/);assert.doesNotMatch(c,/buttons\[1[2-5]\]/);assert.match(read('controller-journal.js'),/up:g\.arcEnabled/);assert.match(c,/button!==1/);
  assert.match(read('armor-feedback.js'),/createArcFX/);
  assert.match(read('xr-shield-button.js'),/kind==='arc'/);
  for(const f of ['vr.js','mission-xr.js']){const s=read(f);assert.match(s,/kind:'arc'/,f);assert.match(s,/arcArmedXR/,f);assert.match(s,/triggerArc\(/,f);}
  assert.match(read('laser-fx.js'),/bullet\.weapon==='arc'/,'pas de traînée laser derrière la boule');
});
