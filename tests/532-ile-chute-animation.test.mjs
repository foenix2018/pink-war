import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {creerCorps,ecartArrivee,ARRIVEE,RECEPTION} from '../dist/ile-corps.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const dominante=c=>Object.entries(c.poids).sort((a,b)=>b[1]-a[1])[0][0];

for(const ips of [15,30,60])test(`attitude du corps à ${ips} images par seconde`,()=>{
  const c=creerCorps(),dt=1/ips;let avant=0;
  const suivre=(s,e)=>{for(let t=0;t<s;t+=dt){c.avancer(dt,{...e,t:(e.t||0)+t});assert.ok(Math.abs(c.pitch)<2.1&&Math.abs(c.roll)<1.1,'tangage '+c.pitch);assert.ok(Math.abs(c.pitch-avant)<8*dt+.05,'pas d’à-coup');avant=c.pitch;}};
  suivre(1.5,{phase:'drone'});assert.equal(dominante(c),'suspendu');
  suivre(4,{phase:'chute',vy:-55});assert.equal(dominante(c),'plat');assert.ok(c.pitch<-1.2,'à plat ventre');
  suivre(1.5,{phase:'reacteurs',hauteur:35,vy:-20});assert.equal(dominante(c),'retabli');assert.ok(c.pitch>0,'pieds devant pour freiner');
  suivre(1.5,{phase:'reacteurs',hauteur:4,vy:-4});assert.equal(dominante(c),'approche');assert.ok(Math.abs(c.pitch)<.15,'redressé avant le sol');
  suivre(.35,{phase:'pose'});assert.equal(dominante(c),'reception');assert.ok(c.w>.95,'genou à terre');
  suivre(RECEPTION.tenue+RECEPTION.lever,{phase:'pose'});assert.ok(c.w<.01,'l’animation normale reprend');
});
test('Cara / Gaby est absente pendant la chute, puis descend et se cale à sa place sans saut',()=>{
  assert.equal(ecartArrivee(null),null);assert.equal(ecartArrivee(undefined),null);assert.equal(ecartArrivee(ARRIVEE.attente-.01),null);
  let y=ecartArrivee(ARRIVEE.attente).y;assert.equal(y,ARRIVEE.haut);
  for(let t=ARRIVEE.attente;t<6;t+=1/30){const e=ecartArrivee(t,1);assert.ok(e.y<=y&&y-e.y<1.2);y=e.y;}
  assert.deepEqual(ecartArrivee(9,1),{x:0,y:0,z:0});
});
test('les flammes partent des vraies tuyères du module de vol',()=>{
  assert.match(lire('ile-play.js'),/tuyeres:view==='third'\?rig\?\.model\.jetpackFX\?\.sorties/);
  assert.match(lire('jetpack-fx.js'),/f\.exit\.getWorldQuaternion/);
  assert.match(lire('rlh-firefighter.js'),/setStage\(flight\.fall\?Math\.max\(3,equippedStage\)/);
});
