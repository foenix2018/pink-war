import test from 'node:test';
import assert from 'node:assert/strict';
import {creerConduite,T01} from '../dist/t01-conduite.js';
import * as T from '../dist/t01-terrain.js?v=2';
import '../dist/t01-plan.js?v=2';
import {ILE_SOLIDES,praticable} from '../dist/ile-solides.js';

test('T01 : les petits volumes Blender portent la roue, mais les murs et limites restent solides',()=>{
 let n=0,haut=0,murs=0;
 for(const o of ILE_SOLIDES){
  const g=T.solTerrain(o.x,o.z),h=T.solRoulant(o.x,o.z)-g;
  assert.ok(h>=-1e-6&&h<=.60001);
  if(T.classeObstacle(o)==='roulable'&&!T.bloque(o.x,o.z)){n++;haut=Math.max(haut,h);}
  if(T.classeObstacle(o)==='mur'){assert.ok(T.bloque(o.x,o.z));murs++;}
 }
 assert.ok(n>100&&haut>.45&&murs>100,{n,haut,murs});
 for(const [x,z] of [[-32.01,8],[32,8],[0,-124.01],[0,44]])assert.ok(T.bloque(x,z));
 for(let x=-32+.125;x<32;x+=.5)for(let z=-124+.125;z<44;z+=.5)if(!praticable(x,z))assert.ok(T.bloque(x,z));
});
test('T01 : franchissement effectif de trois passages de la vraie île, roue au-dessus du débris, sans choc',()=>{
 const passages=[[-1.515,-55.2,0,-2.4,-59.7],[6.157770016689558,-85.09380898601064,Math.PI/4,2.35,-87.65],[23.5,-56.685,Math.PI/2,19,-55.8]];
 for(const [x,z,yaw,ox,oz] of passages){
  const o=ILE_SOLIDES.find(o=>o.x===ox&&o.z===oz);assert.ok(o);assert.equal(T.classeObstacle(o),'roulable');
  const v=creerConduite({sol:T.solRoulant,adherence:T.adherence,bloque:T.bloque});
  v.poser(x,z,yaw);assert.equal(v.contact(x,z,yaw),null);
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),lx=-Math.cos(yaw),lz=Math.sin(yaw);
  let haut=0,choc=0,dist=0;
  for(let i=0;i<420;i++){
   choc=Math.max(choc,v.avancer(1/60,{gaz:.8,vmax:3.6}));dist=(v.etat.x-x)*fx+(v.etat.z-z)*fz;
   const dx=v.etat.x+fx*T01.avant+lx*T01.voie/2,dz=v.etat.z+fz*T01.avant+lz*T01.voie/2;
   haut=Math.max(haut,v.etat.roueY[0]-T.solTerrain(dx,dz));if(dist>7.5)break;
  }
  console.info({obstacle:[ox,oz],distance:dist,haut,choc});
  assert.ok(dist>7.5&&haut>.15&&choc<.5);
 }
});
