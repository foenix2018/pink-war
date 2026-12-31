// À pied hors d'un engin : sol, marches, obstacles et engin garé vus par le moteur commun.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {creerMarche,corpsEngin,BORNES,MARCHE} from '../dist/sortie-marche.js';
const terrain=(o={})=>({solRoulant:(x)=>x>5?1:0,matiere:()=>'grass',bloque:(x)=>x<-5,impactSol:()=>null,impactVolume:()=>null,...o});
test('une marche haute arrête, un saut la passe, un trou sans sol est interdit',()=>{
 const m=creerMarche(terrain(),x=>x>-5);
 assert.ok(m.canWalk(0,0,.3,{x:0,z:0,elevation:0,grounded:true}));
 assert.ok(!m.canWalk(6,0,.3,{x:4.9,z:0,elevation:0,grounded:true}));assert.ok(MARCHE<1);
 assert.ok(m.canWalk(6,0,.3,{x:4.9,z:0,elevation:.95,grounded:false}));
 assert.ok(!creerMarche(terrain({solRoulant:()=>NaN}),()=>true).canWalk(0,0,.3,{x:0,z:0,elevation:0}));
});
test('descendu au ras d’un obstacle, on en ressort ; un mur du terrain reste un mur',()=>{
 const m=creerMarche(terrain(),x=>x>1);
 assert.ok(m.canWalk(.9,0,.3,{x:.8,z:0,elevation:0,grounded:true}));
 assert.ok(!m.canWalk(.9,0,.3,{x:1.2,z:0,elevation:0,grounded:true}));
 assert.ok(!m.canWalk(-6,0,.3,{x:-4.9,z:0,elevation:0,grounded:true}));
});
test('les tirs s’arrêtent au plus proche, sol ou volume ; l’engin garé est plein et suit son cap',()=>{
 const t=(a,b)=>creerMarche(terrain({impactSol:()=>a,impactVolume:()=>b}),()=>true).traceGround();
 assert.equal(t(.5,.2),.2);assert.equal(t(null,.2),.2);assert.equal(t(.5,null),.5);assert.equal(t(null,null),null);
 for(const k of ['t01','shaheen']){const c=corpsEngin(k,{x:3,z:4,y:1,yaw:.7});assert.equal(c.kind,'vehicle');assert.equal(c.collisionYaw,.7);assert.ok(c.hx>1&&c.hz>2&&c.height>1.5);}
 assert.ok(BORNES.maxX>600&&BORNES.minZ<-700);
});
