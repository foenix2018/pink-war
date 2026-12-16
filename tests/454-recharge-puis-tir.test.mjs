import test from 'node:test';import assert from 'node:assert/strict';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
// Un joueur qui presse la gâchette avant la fin de la recharge doit pouvoir tirer dès qu'elle est finie,
// pour chaque arme à feu et chaque façon de presser (rien, tenu, clics, tenu jusqu'au bout, appui juste avant la fin).
const O={x:0,y:1.6,z:0},D={x:0,y:0,z:-1},dt=1/60;
test('toutes les armes tirent après une recharge, quelle que soit la façon de presser la gâchette',()=>{
 const bad=[];
 for(const w of WEAPONS){
  if(w.melee||!w.capacity)continue;const idx=WEAPONS.indexOf(w);
  for(const pattern of ['aucun','tenu','clics','tenu-jusqu-a-la-fin','appui-juste-avant-la-fin'])for(const manuel of [true,false]){
   const g=new ArenaGame([],()=>.5);g.nextWave=999;g.weaponIndex=idx;g.state='playing';g.cooldown=0;
   let shots=0;const frame=h=>{g.step(dt);g.trigger(h,dt,O,D);for(const e of g.drainEvents())if(e.type==='shot')shots++;};
   for(let i=0;i<3;i++)frame(true);for(let i=0;i<70;i++)frame(false);
   if(manuel){g.ammo[idx]=Math.max(1,Math.min(g.ammo[idx],w.capacity-1));if(w.dual)g.dual.ammo={left:5,right:4};g.reload();}
   else{g.ammo[idx]=0;if(w.dual)g.dual.ammo={left:0,right:0};frame(true);}
   if(!(g.reloadRemaining>0)){bad.push([w.id,pattern,manuel,'recharge non lancée']);continue;}
   const total=Math.ceil(g.reloadRemaining/dt)+2;
   for(let i=0;i<total;i++){const left=g.reloadRemaining;frame(pattern==='tenu'||pattern==='tenu-jusqu-a-la-fin'?true:pattern==='clics'?(i%24<8):pattern==='appui-juste-avant-la-fin'?left<.15:false);}
   while(g.reloadRemaining>0)frame(pattern==='tenu-jusqu-a-la-fin');
   for(let i=0;i<12;i++)frame(false);
   shots=0;for(let i=0;i<150;i++)frame(i<100);
   if(!shots)bad.push([w.id,pattern,manuel?'R':'auto','aucun tir après recharge']);
  }
 }
 assert.deepEqual(bad,[]);
});
