import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {levelArrow,arrowGuidance} from '../dist/objective-arrow.js';

// Un mur plein entre le joueur et l'objectif, avec une porte (trouée) à l'est : la flèche doit viser la trouée.
const wall=(x,z,hx,hz)=>({x,z,hx,hz,y:0,height:3,kind:'wall'});
const WALLS=[wall(-20,-8,18,.5),wall(30,-8,28,.5)];            // trouée entre x = -2 et x = 2
const interactions=[{id:'terminal',x:0,z:-20,label:'Terminal'}];
const mission={done:[],available:()=>true};
const bearingOf=(player,heading,router)=>levelArrow(interactions,mission,player,heading);

test('sans mur : la flèche vise directement l\u2019objectif',()=>{
  new ArenaGame([],()=>.5);
  const g=levelArrow(interactions,mission,{x:0,z:0,elevation:0},0);
  assert.ok(Math.abs(g.bearing)<1e-6);assert.equal(g.route,'20 m');
});

test('un mur coupe la ligne droite : la flèche contourne par le passage',()=>{
  const game=new ArenaGame(WALLS,()=>.5);
  const player={x:-12,z:0,elevation:0};
  const straight=arrowGuidance(player,{x:0,z:-20},0);
  const guided=levelArrow(interactions,mission,player,0);
  assert.ok(game.navigation.guide(player,{x:0,z:-20}),'un routeur existe');
  // la ligne droite vise plein mur ; la flèche guidée doit pointer plus à droite (vers la trouée à x ≈ 0)
  assert.ok(guided.bearing>straight.bearing+5,'la flèche s\u2019écarte du mur : '+straight.bearing.toFixed(1)+' -> '+guided.bearing.toFixed(1));
  assert.ok(parseInt(guided.route)>=22,'la distance annoncée suit le chemin réel : '+guided.route);
});

test('de l\u2019autre côté du mur, après la trouée : retour à la ligne droite',()=>{
  new ArenaGame(WALLS,()=>.5);
  const g=levelArrow(interactions,mission,{x:0,z:-12,elevation:0},0);
  assert.ok(Math.abs(g.bearing)<1e-6);
});

test('suivre la flèche mène réellement à l\u2019objectif',()=>{
  new ArenaGame(WALLS,()=>.5);
  const p={x:-12,z:0,elevation:0};let heading=0;
  for(let i=0;i<400;i++){
    const g=levelArrow(interactions,mission,p,0);
    const a=-g.bearing*Math.PI/180;                              // cap monde = 0 - (-angle) : direction (-sin a, -cos a)
    p.x+=-Math.sin(a)*.25;p.z+=-Math.cos(a)*.25;
    if(Math.hypot(p.x,p.z+20)<1.2)return;
  }
  assert.fail('objectif non atteint, joueur en '+p.x.toFixed(1)+','+p.z.toFixed(1));
});

test('objectif à une autre altitude : la flèche reste celle d\u2019origine (escaliers et ascenseurs ont leurs guides)',()=>{
  new ArenaGame(WALLS,()=>.5);
  const up=[{id:'u',x:0,z:-20,y:6,label:'Pont'}];
  const g=levelArrow(up,mission,{x:-12,z:0,elevation:0},0);
  assert.equal(g.bearing,arrowGuidance({x:-12,z:0},{x:0,z:-20},0).bearing);
});

// ---- Caméra à couvert : devant le héros, regard vers l'abri --------------------------------------------------
import {createPlayerCover} from '../dist/player-cover.js';
const crate={x:0,z:0,hx:2,hz:.5,y:0,height:1.1,kind:'crate',solid:true};
function enterCover(){
  const cover=createPlayerCover(null);
  const p={x:0,z:1.2,elevation:0,grounded:true};           // héros côté +z de la caisse, dos au mur
  cover.show(true);cover.press();
  const out=cover.step(p,[crate],{dt:.016,x:0,z:0,yaw:0,allow:true});
  return {cover,out,p};
}
test('à couvert la caméra passe devant le héros et regarde vers l\u2019abri',()=>{
  const {cover,out}=enterCover();
  assert.ok(cover.active,'le héros est à couvert');
  assert.ok(out&&out.newYaw!=null,'un nouveau cap de caméra est imposé à l\u2019entrée');
  const look={x:-Math.sin(out.newYaw),z:-Math.cos(out.newYaw)};     // direction du regard de la caméra
  assert.ok(look.z<-.8,'la caméra regarde vers la caisse (z décroissant) : '+look.z.toFixed(2));
  // caméra placée derrière son regard : elle est du côté dégagé, face au héros
  const camera={x:0-look.x*4.2,z:1.2-look.z*4.2};
  assert.ok(camera.z>3,'la caméra est devant le héros, côté dégagé : z='+camera.z.toFixed(2));
});

test('à couvert la caméra n\u2019est jamais ramenée dans l\u2019abri et le héros reste dos au mur',()=>{
  const {cover,out,p}=enterCover();
  const end={x:p.x+Math.sin(out.newYaw)*4.2,z:p.z+Math.cos(out.newYaw)*4.2};
  const before={...end};cover.cameraEnd(end);
  assert.deepEqual(end,before,'rien à ajouter quand la caméra est déjà du côté dégagé');
  const back={x:0,z:1.2};cover.cameraEnd(back);assert.ok(back.z>=1.2,'une caméra trop proche de la face est repoussée vers l\u2019extérieur');
  for(let i=0;i<60;i++)cover.step(p,[crate],{dt:.016,x:0,z:0,yaw:out.newYaw,allow:true});   // le corps pivote en douceur
  const facing=cover.yaw(0);                                       // cap π = regard vers +z (côté dégagé)
  assert.ok(Math.abs(Math.atan2(Math.sin(facing-Math.PI),Math.cos(facing-Math.PI)))<.35,'le corps fait face au côté dégagé : '+facing.toFixed(2));
});

test('détour absurde (passage à 90 m) : on garde la ligne droite plutôt qu\u2019un faux tour',()=>{
  const game=new ArenaGame([wall(-5,-8,85,.5)],()=>.5);     // mur de x = -90 à 80, ouverture seulement au-delà
  assert.equal(game.navigation.guide({x:-12,z:0},{x:0,z:-20}),null);
  const g=levelArrow(interactions,mission,{x:-12,z:0,elevation:0},0);
  assert.equal(g.bearing,arrowGuidance({x:-12,z:0},{x:0,z:-20},0).bearing);
});

// ---- Couvert automatique : collé de face à un abri ---------------------------------------------------------
function pushInto({yaw=0,z=-1,x=0,seconds=1,moving=false}={}){
  const cover=createPlayerCover(null),p={x:0,z:1.2,elevation:0,grounded:true};
  cover.show(true);
  let t=0;
  for(let i=0;i<Math.round(seconds*60);i++){
    if(moving)p.z-=.04;                                              // il avance encore : pas collé
    cover.step(p,[crate],{dt:1/60,x,z,yaw,allow:true});t+=1/60;
    if(cover.active)return {cover,at:t};
  }
  return {cover,at:null};
}
test('collé de face à l\u2019abri, le couvert s\u2019enclenche seul après un court instant',()=>{
  const {cover,at}=pushInto();
  assert.ok(cover.active,'couvert automatique');
  assert.ok(at>.3&&at<.75,'après environ 0,35 s de poussée : '+at?.toFixed(2));
});
test('pas de couvert automatique : de dos, de biais, sans pousser, ou en marche',()=>{
  assert.ok(!pushInto({yaw:Math.PI}).cover.active,'dos à l\u2019abri');
  assert.ok(!pushInto({yaw:1.1}).cover.active,'de biais');
  assert.ok(!pushInto({z:0}).cover.active,'sans pousser');
  assert.ok(!pushInto({z:.8}).cover.active,'en reculant');
  assert.ok(!pushInto({moving:true}).cover.active,'encore en train d\u2019avancer (pas collé)');
  assert.ok(!pushInto({seconds:.2}).cover.active,'trop court');
});

test('un abri bas (0,9 m) garde le héros à couvert au lieu de le faire quitter aussitôt',()=>{
  const low={...crate,height:.9},cover=createPlayerCover(null),p={x:0,z:1.2,elevation:0,grounded:true};
  cover.show(true);cover.press();
  for(let i=0;i<30;i++)cover.step(p,[low],{dt:1/60,x:0,z:0,yaw:0,allow:true});
  assert.ok(cover.active,'toujours à couvert derrière 0,9 m');
  const climbed={...p,elevation:.8};                                 // monté sur l\u2019abri : on le quitte
  cover.step(climbed,[low],{dt:1/60,x:0,z:0,yaw:0,allow:true});
  assert.ok(!cover.active,'il quitte l\u2019abri une fois monté dessus');
});
