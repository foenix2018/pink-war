import test from 'node:test';import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {trooperInit} from '../dist/human-combat-ai.js';
import {SQUAD_MIND,hostileGrenadeDamage,throwHostileGrenade} from '../dist/enemy-squad-mind.js';
import {createGuardSquad,GUARD_SOLDIER,guardSoldierProfile} from '../dist/campaign-guard-mind.js';
import {guardPlacementOpen} from '../dist/campaign-human-guards.js';
import {hostileGrenadeNear,alertBearing,enemyCaption} from '../dist/enemy-alerts-hud.js';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';

const alea=a=>()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const B=(x,z,hx,hz,height)=>({x,z,y:0,hx,hz,height,surface:'concrete'});
const enceinte=[B(0,-31,31,1,5),B(0,31,31,1,5),B(-31,0,1,31,5),B(31,0,1,31,5)];
// Salle ouverte par une porte de 2,4 m, puis une cour avec des abris.
const salle=()=>[...enceinte,B(-7,-20,.3,8,4),B(7,-20,.3,8,4),B(-4.1,-12,2.9,.3,4),B(4.1,-12,2.9,.3,4),B(-3,-20,.8,.8,1.5),B(-9,-2,3,.6,2.2),B(9,-1,3,.6,2.2),B(-16,8,1,3,2.4),B(16,9,1,3,2.4),B(-4,17,2,.7,1.6)];
const cour=()=>[...enceinte,B(-8,6,1.6,.6,1.5),B(8,4,1.6,.6,1.5),B(0,-4,2.2,.7,1.6),B(-15,-3,.8,2,2.4),B(15,-6,.8,2,2.4),B(0,14,2.4,.7,1.3)];
function partie(obs,graine=1){const g=new ArenaGame(obs,alea(graine));g.reset?.('ghju');g.nextWave=Infinity;g.toSpawn=0;g.enemies=[];g.turrets=[];g.pickups=[];g.drawsCharges=true;return g;}
function ennemi(g,form,x,z){const h=form==='trooper',e={id:g.nextId++,x,z,elevation:0,grounded:true,verticalSpeed:0,homeHeight:0,homeX:x,homeZ:z,hp:150,maxHp:150,elite:false,ranged:form!=='scuttler',form,aimHeight:1.32,radius:h?.45:.8,hitRadius:h?.42:.95,speed:2.5,tier:1,limpUntil:0,stunnedUntil:0,attackTimer:.8,phase:0,awareness:'patrol',lastSeenAt:-999,lastKnownX:x,lastKnownZ:z,patrolAngle:0,patrolTimer:9,yaw:Math.PI};if(h)trooperInit(e,()=>g.random());g.enemies.push(e);return e;}
const joueur=(g,x,z,c)=>Object.assign(g.player,{x,z,elevation:0,grounded:true,crouched:c,hp:1e6,shield:0});
const voit=(g,e)=>!g.blockedByShot({x:e.x,y:(e.elevation||0)+1.5,z:e.z},{x:g.player.x,y:g.player.crouched?.83:1.25,z:g.player.z});

test('une escouade déloge un joueur caché, en arrivant par un autre côté',()=>{
 const g=partie(cour());ennemi(g,'trooper',-10,-9);ennemi(g,'trooper',11,-9);ennemi(g,'stalker',3,-11);ennemi(g,'synth',-3,-10);
 const cotes=new Set();let trouve=null;
 for(let i=0;i<40*60;i++){const t=i/60,c=t>2.5,z=c?15.6:11;joueur(g,0,z,c);g.step(1/60,{});joueur(g,0,z,c);
  if(c&&t>3)for(const e of g.enemies)if(voit(g,e)){trouve??=t;cotes.add(Math.floor((Math.atan2(e.x,e.z-z)+Math.PI)/(Math.PI/3)));}}
 assert.ok(trouve!==null&&trouve<30,'jamais délogé');assert.ok(cotes.size>=2,'un seul côté');const s=g.squadMind.stats();assert.ok(s.flanks>=1);assert.ok(s.maxStep<=SQUAD_MIND.budget+40,'calcul par pas '+s.maxStep);
});
test('le contact ne suit pas un joueur que personne ne voit',()=>{
 const g=partie(salle());ennemi(g,'trooper',-3,-15);ennemi(g,'synth',3,-15);
 for(let i=0;i<120;i++){joueur(g,0,-7,false);g.step(1/60,{});}
 const vu=g.squadMind.state().contact;assert.ok(vu,'contact pris');
 for(let i=0;i<60;i++){joueur(g,-25,26,true);g.step(1/60,{});}
 const c=g.squadMind.state().contact;assert.ok(Math.hypot(c.x+25,c.z-26)>15,'position devinée sans être vue');
});
test('un soldat de la campagne quitte sa salle, fouille dehors, puis revient à son poste',()=>{
 const g=partie(salle()),sq=createGuardSquad(g,{profile:GUARD_SOLDIER.janus,seed:3,open:v=>guardPlacementOpen(g,v)}),mur=(a,b)=>g.blockedByShot(a,b);
 const s=sq.soldier({kind:'impulsion',route:[{x:1,z:-15},{x:0,z:-15}],wait:2,initialDelay:1},{id:'a',x:0,y:0,z:-15,yaw:0},0),t2=sq.soldier({kind:'impulsion',route:[],wait:2},{id:'b',x:3,y:0,z:-16,yaw:0},1);
 let loin=0,tirs=0;
 for(let i=0;i<95*60;i++){const t=i/60,c=t>3.5,[x,z]=c?[-4,19]:[0,-6];joueur(g,x,z,c);
  for(const q of [s,t2]){const o=q.snapshot(),r=q.step(1/60,{active:true,player:g.player,visible:sq.sight({...o,crouchBlend:o.crouch},g.player,mur,q.alerted())});
   assert.ok(guardPlacementOpen(g,{x:r.x,y:r.y,z:r.z},.27),'soldat dans un mur');if(r.pulse){const m={x:r.x,y:r.y+1.4,z:r.z},ok=!mur(m,r.aimAt)&&sq.shoot(m,r.aimAt,r);q.fired(ok);if(ok)tirs++;}
   if(r.z>-11.5)loin=Math.max(loin,r.z+12);}
  g.step(1/60,{});}
 assert.ok(tirs>=2,'aucun tir');assert.ok(loin>5,'il n’est pas sorti : '+loin);
 for(const [q,x,z] of [[s,0,-15],[t2,3,-16]]){const o=q.snapshot();assert.ok(Math.hypot(o.x-x,o.z-z)<2,'pas revenu au poste : '+o.x.toFixed(1)+','+o.z.toFixed(1));}
});
test('touché au corps il encaisse et décroche ; à la tête il tombe',()=>{
 const g=partie(salle()),sq=createGuardSquad(g,{profile:guardSoldierProfile(10),open:()=>true}),s=sq.soldier({kind:'impulsion',route:[]},{id:'a',x:0,y:0,z:-15,yaw:0},0);
 assert.equal(s.wound('torse',{damage:24},{x:0,z:5}),true);assert.equal(s.alerted(),true,'il sait d’où vient le tir');assert.equal(s.entity.lastKnownZ,5);
 s.reset();assert.equal(s.wound('haut',{damage:24}),false);
 assert.equal(guardSoldierProfile(3).burst,2);assert.ok(guardSoldierProfile(18).sight>guardSoldierProfile(3).sight);
});
test('la grenade d’ORDRE se voit, se fuit et ne tue pas d’un coup',()=>{
 assert.equal(hostileGrenadeDamage(9),0);assert.ok(hostileGrenadeDamage(0)<=50);assert.ok(hostileGrenadeDamage(4)<hostileGrenadeDamage(2));
 const g=partie(cour()),e=ennemi(g,'trooper',0,-14);joueur(g,0,0,false);const c=throwHostileGrenade(g,e,{x:3,y:0,z:0});c.x=3;c.y=0;c.z=0;
 const n=hostileGrenadeNear(g);assert.ok(n.inside&&n.left>.5);assert.ok(Math.abs(alertBearing(g,n,0)-Math.PI/2)<1e-6,'à droite quand on regarde −Z');assert.ok(Math.abs(Math.abs(alertBearing(g,{x:0,z:5},0))-Math.PI)<1e-6,'derrière');
 g.enemyBark={text:'Je contourne !',at:g.time};assert.equal(enemyCaption(g),'Je contourne !');g.time+=5;assert.equal(enemyCaption(g),'');
});
test('Convergence (niveau 20) embarque la même escouade que les autres niveaux',()=>{
 // niveau20.html contient sa propre copie des modules : après une modification, lancer tools/convergence_modules.py --ecrire.
 const page=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8'),pack=JSON.parse(page.match(/id="pw-modules">(.*?)<\/script>/s)[1]);
 const m=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')).toString('utf8'));
 const local=s=>s.replace(/(from\s*|import\s*)(['"])\.\/([^'"?]+)(\?[^'"]*)?\2/g,'$1$2pw/$3$2');
 for(const f of ['enemy-squad-mind.js','enemy-alerts-hud.js','enemy-squads.js','tactical-enemies.js','armor-combat.js'])assert.equal(m[f],local(readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')),f+' en retard dans niveau20.html');
 assert.match(m['game-logic.js'],/squadMind/);assert.match(m['combat-hud.js'],/enemyAlerts\.update/);
});

test('Convergence : tout ce que ses modules importent entre eux existe (sinon la page ne démarre pas)',()=>{
  const page=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8'),pack=JSON.parse(page.match(/id="pw-modules">(.*?)<\/script>/s)[1]);
  const m=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')).toString('utf8')),manque=[];
  for(const [n,code] of Object.entries(m)){if(n.startsWith('vendor/'))continue;
    for(const i of code.matchAll(/^import\s*\{([^}]*)\}\s*from\s*['"]pw\/([^'"]+)['"]/gm)){const c=m[i[2]];if(i[2].startsWith('vendor/'))continue;if(!c){manque.push(n+' → '+i[2]);continue;}
      if(/export\s*\*/.test(c))continue;
      for(const x of i[1].split(',').map(x=>x.trim().split(/\s+as\s+/)[0]).filter(Boolean))
        if(!new RegExp('export\\s+(?:async\\s+)?(?:const|let|var|function\\*?|class)\\s+'+x.replace(/\$/g,'\\$')+'\\b').test(c)&&![...c.matchAll(/export\s*\{([^}]*)\}/g)].some(e=>e[1].split(',').some(y=>y.trim().split(/\s+as\s+/).pop()===x))&&!new RegExp('export\\s+(?:const|let)[^;]*\\b'+x+'\\s*=').test(c))manque.push(`${n} → ${i[2]} : ${x}`);}}
  assert.deepEqual(manque,[]);
});
