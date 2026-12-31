import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {creerConduite,T01} from '../dist/t01-conduite.js';
import {creerPieton,choisirSortie,choisirMontee,choisirPosteProche,trajetAcces,positionAcces,monde,local,dansVehicule} from '../dist/t01-embarquement.js';
import * as T from '../dist/t01-vallee-terrain.js?v=hud-compact-1-pied-1';
const terrain={sol:T.solRoulant,bloque:T.bloque};
const proof=JSON.parse(readFileSync(new URL('./fixtures/t01-vallee-proof.json',import.meta.url)));
const motor=()=>creerConduite({...terrain,adherence:T.adherence,transmission4x4:true,rouesTerrain:true});
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
test('T01 AWD : 4 roues, pente et dévers réels, freinage sans marche arrière automatique',()=>{
 const hill={sol:(x,z)=>.32*x+.48*z,bloque:()=>false,adherence:()=>.84};
 const car=creerConduite({...hill,transmission4x4:true});car.poser(0,0,Math.PI);
 assert.equal(car.transmission,'4×4');const init=car.etat;assert.ok(Math.abs(init.devers)>.25);assert.ok(Math.abs(init.pente)>.38);
 for(let i=0;i<240;i++) car.avancer(1/60,{gaz:1,vmax:3});
 assert.ok(init.z>2.5,{z:init.z,u:init.u});assert.ok(init.roueY[0]!==init.roueY[1]);
 for(let i=0;i<240;i++) car.avancer(1/60,{stop:true});assert.ok(Math.abs(init.u)<.35);assert.notEqual(init.rapport,'R');
 const x=init.x,z=init.z;for(let i=0;i<120;i++)car.avancer(1/60,{park:true});assert.equal(init.x,x);assert.equal(init.z,z);assert.equal(init.u,0);
});
test('T01 : franchissement réel des rochers bas Blender, contact pneu et dévers, sans franchir gros volumes',()=>{
 const résultats=[];
 for(const o of proof.obstacles_low_measured){
  let best=null;
  for(let a=0;a<72&&!best;a++)for(const cote of [-1,1]){
   const yaw=a*Math.PI/36,fx=-Math.sin(yaw),fz=-Math.cos(yaw),lx=-Math.cos(yaw),lz=Math.sin(yaw),sx=o.x-fx*3.4-lx*T01.voie/2*cote,sz=o.z-fz*3.4-lz*T01.voie/2*cote;
   const car=motor();let clear=true;
   for(let d=0;d<6.9;d+=.3)if(car.contact(sx+fx*d,sz+fz*d,yaw)){clear=false;break;}
   if(!clear)continue;
   car.poser(sx,sz,yaw);const e=car.etat;let maxContact=0,roll=0,choc=0,dist=100,pass=0;
   for(let i=0;i<650;i++){
    const av=(e.x-sx)*fx+(e.z-sz)*fz;
    const gx=sx+fx*(av+3),gz=sz+fz*(av+3),steer=Math.max(-.55,Math.min(.55,angle(Math.atan2(-(gx-e.x),-(gz-e.z))-e.yaw)*1.3));
    choc=Math.max(choc,car.avancer(1/120,{gaz:car.kmh<9?.85:0,volant:steer,vmax:2.5}));
    pass=(e.x-sx)*fx+(e.z-sz)*fz;roll=Math.max(roll,Math.abs(e.devers));
    const F=[-Math.sin(e.yaw),-Math.cos(e.yaw)],L=[-Math.cos(e.yaw),Math.sin(e.yaw)];
    for(let n=0;n<4;n++){const q=n<2?T01.avant:-T01.arriere,k=(n%2?-1:1)*T01.voie/2,x=e.x+F[0]*q+L[0]*k,z=e.z+F[1]*q+L[1]*k,d=Math.hypot(x-o.x,z-o.z);dist=Math.min(dist,d);if(d<.7)maxContact=Math.max(maxContact,e.roueY[n]-T.solTerrain(x,z));}
    if(pass>6.4)break;
   }
   if(pass>6.4&&maxContact>.08&&dist<.65&&choc<1.6&&!car.contact(e.x,e.z,e.yaw)){best={x:o.x,z:o.z,hauteur:o.height,yaw,pass,maxContact,rollDeg:roll*180/Math.PI,dist,choc};break;}
  }
  if(best)résultats.push(best);
 }
 console.info('Pierres franchies par les roues',JSON.stringify(résultats));// Une pierre a laissé la place au débouché du hangar B (x 20, z 15).
 assert.ok(résultats.length>=10,résultats);
 assert.ok(résultats.some(r=>r.rollDeg>10),résultats);assert.ok(résultats.some(r=>r.hauteur>.4&&r.maxContact>.20),résultats);
 const v=motor();assert.ok(v.contact(0,65.8,0));assert.ok(v.contact(48.1,10,0));
});
test('Accès réel : sortie avant, marcher autour, montée arrière, retour avant, sans passer à travers le châssis',()=>{
 const v=motor();v.poser(T.DEPART.x,T.DEPART.z,T.DEPART.yaw);const car=v.etat;
 const sortie=choisirSortie(car,'pilote',terrain);assert.ok(sortie);assert.equal(dansVehicule(car,sortie.x,sortie.z),false);
 const p=creerPieton(terrain,car);p.poser(sortie,car.yaw);assert.ok(choisirMontee(car,p.etat,'pilote',terrain));assert.equal(choisirMontee(car,p.etat,'tireur',terrain),null);
 for(let i=0;i<130&&!choisirMontee(car,p.etat,'tireur',terrain);i++)p.avancer(1/60,{z:-.8});
 const r=choisirMontee(car,p.etat,'tireur',terrain);assert.ok(r,p.etat);assert.equal(dansVehicule(car,p.etat.x,p.etat.z),false);
 const l=local(car,r),t=trajetAcces({x:0,y:1.387,z:2.3},{x:l.x,y:r.y-car.y,z:l.z},r.edge);
 const a=positionAcces(t,0),b=positionAcces(t,1),c=positionAcces(t,0,true),d=positionAcces(t,1,true);assert.deepEqual(a,{x:0,y:1.387,z:2.3});assert.ok(Math.hypot(c.x-b.x,c.y-b.y,c.z-b.z)<1e-8);assert.ok(Math.hypot(d.x-a.x,d.y-a.y,d.z-a.z)<1e-8);
 for(let i=0;i<120;i++)p.avancer(1/60,{x:sortie.local.x<0?1:-1,z:0});
 assert.equal(dansVehicule(car,p.etat.x,p.etat.z),false);
 p.poser(monde(car,{x:0,z:10}),car.yaw);assert.equal(choisirPosteProche(car,p.etat,terrain),null);
 const back=choisirSortie(car,'tireur',terrain);assert.ok(back);p.poser(back,car.yaw);
 for(let i=0;i<130&&!choisirMontee(car,p.etat,'pilote',terrain);i++)p.avancer(1/60,{z:.8});
 assert.ok(choisirMontee(car,p.etat,'pilote',terrain),p.etat);
});
test('Accès bloqué : choix de l’autre côté ou refus si aucun accès sûr',()=>{
 const car={x:0,z:0,yaw:0};const left={sol:()=>0,bloque:(x,z)=>x< -1.4};assert.equal(choisirSortie(car,'pilote',left).edge,'right');
 assert.equal(choisirSortie(car,'pilote',{sol:()=>0,bloque:()=>true}),null);
 const p=creerPieton(left,car);p.poser({x:3,z:-.46},0);p.avancer(.15,{jump:true});assert.ok(!p.etat.grounded&&p.etat.elevation>0);
});
