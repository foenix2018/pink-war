import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCharacterKit,createSoldier} from '../dist/soldier.js';
import {CHARACTERS} from '../dist/characters.js';
import {buildGun} from '../dist/weapons.js';
import {installShadowUnit} from '../dist/shadow-unit-game.js';
import {stepsPerMinute,footfallLength} from '../dist/player-footfall-cadence.js';
import {createCivilTravelHeading} from '../dist/civil-directional-motion.js';
import {SURFACE_CLIPS,createSurfaceSteps} from '../dist/surface-steps.js';
import {refugeSurface} from '../dist/aegis-refuge-acoustics.js';
import {SOLS_DU_REFUGE} from '../dist/refuge-sols.js';
import {ZC_ROOMS} from '../dist/aegis-zone-c-layout.js';
import {audioMock} from './audio-mock.mjs';
const dist=f=>new URL('../dist/'+f,import.meta.url);

test('allure humaine : le pas s’allonge avant que la cadence monte',()=>{
 for(const [v,min,max] of [[1.05,95,112],[2.2,122,138],[2.75,138,155],[3.5,148,165],[4.8,160,175],[6,172,188]]){
  const c=stepsPerMinute(v);assert.ok(c>=min&&c<=max,v+' m/s : '+c.toFixed(0)+' pas/min');assert.ok(Math.abs(footfallLength(v)-v*60/c)<1e-9);
 }
 let avant=0,pas=0;for(let v=.8;v<=7;v+=.05){const c=stepsPerMinute(v),l=footfallLength(v);assert.ok(c>=avant&&l>=pas-1e-9,'croissant à '+v);avant=c;pas=l;}
});
test('les jambes des deux héros suivent la même cadence que le son, en marche, au trot et en course',()=>{
 for(const profile of CHARACTERS){
  const kit=createCharacterKit(new T.Texture()),mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(n=>[n,new T.MeshStandardMaterial()]));
  const m=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),profile);installShadowUnit(m,profile);m.root.scale.setScalar(m.heightScale);let t=0;
  for(const v of [2.2,2.75,4.8,6]){
   let bas=9,haut=0,cycles=0;
   for(let i=0;i<150;i++){m.root.position.z-=v/60;m.animate(t+=1/60,true,0,0,0,1/60,{velocity:{x:0,z:-v},ground:()=>0,sprint:v>4});if(i<60)continue;cycles+=m.locomotion.gait.frequency/60;const y=m.jointPositions().pelvis.y;bas=Math.min(bas,y);haut=Math.max(haut,y);}
   const vu=cycles*2/1.5*60;assert.ok(Math.abs(vu/stepsPerMinute(v)-1)<.06,`${profile.id} ${v} m/s : ${vu.toFixed(0)} pas/min vus, ${stepsPerMinute(v).toFixed(0)} entendus`);
   assert.ok(haut-bas<.13,`${profile.id} ${v} m/s : le bassin ne rebondit pas (${(haut-bas).toFixed(3)})`);
  }
  m.dispose();
 }
});
test('héros civils de la planque : foulée ouverte sans dépasser la longueur des jambes, et pas transmis au son',()=>{
 // vitesse et durée des prises embarquées dans ghju-civil et lylu-civil
 for(const [nom,marche,course] of [['ghju',1.316,3.451],['lylu',1.585,4.157]])for(const [v,nominal,duree,max] of [[2.2,marche,1.033,160],[2.75,course,.7,165],[4.8,course,.7,200],[6,course,.7,215]]){
  const h=createCivilTravelHeading();for(let i=0;i<120;i++){h.step(1/60,{x:0,z:-v,speed:v,moving:true,sprint:v>4});h.rate(1/60,v,nominal,duree,1);}
  const c=v/h.stepLength*60;assert.ok(c<max,`${nom} ${v} m/s : ${c.toFixed(0)} pas/min`);assert.ok(h.opening<=1.2501&&h.opening>=.6);
 }
});
test('chaque sol du refuge a le son de ce que l’on voit',()=>{
 const sol=(x,z,elevation)=>refugeSurface({x,z,elevation},{apartmentV3:true});
 const attendu=[['cour pavée',3.65,33,-4.6,'stone'],['forum, béton',-20,20,-4.6,'concrete'],['réfectoire, sol peint',17,22,-4.6,'resin'],['gym, caoutchouc',-7.6,8,0,'rubber'],
  ['tapis du salon',.1,-1.4,0,'carpet'],['salle d’eau de GHJU',-9.5,-8.5,0,'tile'],['douches du dortoir',-10.5,7.8,-4.6,'tile'],['tapis de lit',-8.22,-2.6,-4.6,'rubber'],
  ['vestiaire, tôle larmée',4.2,23,-9.2,'metal'],['armurerie, béton',-7.45,24,-9.2,'concrete'],['caillebotis du couloir bas',23.4,46,-9.2,'grate'],['passerelle du hangar',28,35,-4.6,'grate'],['grand hall',93,30,-4.6,'concrete']];
 for(const [nom,x,z,y,m] of attendu)assert.equal(sol(x,z,y),m,nom);
 // La zone C sonnait entièrement métal : dalle de béton, serres sur tapis, logements sur tôle.
 const zc=id=>{const r=ZC_ROOMS.find(r=>r.id===id),b=r.bounds;return sol((b[0]+b[2])/2,(b[1]+b[3])/2,r.y);};
 assert.equal(zc('zc-cultures'),'concrete');assert.equal(zc('zc-serres'),'rubber');assert.equal(zc('zc-baraque-1-1-room-2'),'metal');
 assert.ok(SOLS_DU_REFUGE.length>=8);for(const s of SOLS_DU_REFUGE)assert.ok(SURFACE_CLIPS[s]?.length,s);
});
// Énergie entre 450 et 5 000 Hz et centre perçu : ce qu'un haut-parleur de téléphone peut rendre.
function bande(f){
 const b=readFileSync(dist(f));let o=12,rate=0,ch=1,d=null;while(o<b.length-8){const id=b.toString('latin1',o,o+4),n=b.readUInt32LE(o+4);if(id==='fmt '){ch=b.readUInt16LE(o+10);rate=b.readUInt32LE(o+12);}if(id==='data'){d=b.subarray(o+8,o+8+n);break;}o+=8+n+(n&1);}
 const a=Float64Array.from({length:Math.floor(d.length/2/ch)},(_,i)=>d.readInt16LE(i*2*ch)/32768);let e=0,c=0;
 for(let q=450;q<5000;q*=1.03){const w=2*Math.PI*q/rate;let re=0,im=0;for(let i=0;i<a.length;i++){re+=a[i]*Math.cos(w*i);im+=a[i]*Math.sin(w*i);}const p=(re*re+im*im)*q;e+=p;c+=p*Math.log2(q);}
 return {niveau:Math.sqrt(e)/rate,centre:2**(c/e)};
}
test('les pas restent audibles au téléphone et les matières ne se confondent pas',()=>{
 const m=Object.fromEntries(['wood','carpet','tile','resin','rubber','grate','concrete'].map(s=>{const l=SURFACE_CLIPS[s].map(f=>bande(f.slice(2)));return [s,{n:l.reduce((a,b)=>a+b.niveau,0)/l.length,c:l.reduce((a,b)=>a+b.centre,0)/l.length}];}));
 for(const s of ['wood','tile','resin','rubber','grate'])assert.ok(m[s].n>m.concrete.n*.6,s+' audible');
 assert.ok(m.tile.c>m.resin.c*1.5&&m.resin.c>m.rubber.c*1.5&&m.grate.c>m.rubber.c*2,JSON.stringify(m));
 for(const e of JSON.parse(readFileSync(dist('audio/cc0-pas/manifest.json')))){
  assert.equal(createHash('sha256').update(readFileSync(dist(e.file))).digest('hex'),e.sha256,e.id);assert.equal(e.license,'CC0-1.0');
  assert.ok(e.recordings.length&&e.recordings.every(r=>r.author&&/^https:\/\//.test(r.source)&&r.sha256.length===64),e.id);
 }
});
test('un niveau qui ne charge que quelques matières joue la plus proche, jamais le silence',async()=>{
 const {ctx}=audioMock();ctx.decodeAudioData=async()=>({duration:.2});
 const bank=createSurfaceSteps(ctx,{surfaces:['stone','metal','concrete'],fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});await bank.load();
 for(const s of ['tile','grate','resin'])assert.equal(bank.play(s,{destination:ctx.destination}),true,s);
 for(const files of Object.values(SURFACE_CLIPS))for(const f of files)assert.ok(existsSync(dist(f)),f);bank.dispose();
});
