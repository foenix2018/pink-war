// Interlude III : ce que l'on voit de l'assaut. Robots et soldats d'ORDRE, défenseurs d'AEGIS, ZOZ-0. La partie reste dans i3-assaut.js.
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js?v=melee-1';
import {makeJanusEquipment} from './m08-guard-equipment.js';
import {tenueAegis} from './aegis-tenue.js';
import {hauteurAssaut,ZOZ,TREUIL} from './i3-assaut.js';
import {creerGestes} from './i3-gestes.js';
import {trackArmorTarget} from './armor-contact.js';
import {describeEnemyImpact} from './enemy-body-response.js';
const CORPS=['ordre_m1','ordre_f1','ordre_m3'],tourne=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
export async function creerActeurs(T,scene,{usine,assaut,ruines,compact=false,onProgress=()=>{}}={}){
 const clips=await loadHumanClips(),equipement=makeJanusEquipment(T),corps={};await Promise.all(CORPS.map(async id=>{corps[id]=await loadHumanBody(id);}));onProgress(.4);
 const gestes=creerGestes(T),robots=new Map(),reserve=[],soldats=new Map(),morts=[],regard=new T.Vector3(),bouche=new T.Vector3();let rang=0,image=0;
 const ombre=(r,v)=>r.traverse(o=>{if(o.isMesh)o.castShadow=v;});
 function soldat(){let a=reserve.pop();if(a){a.revive();a.setIntent({armed:true,sit:false,crouch:false});arme(a,true);a.root.visible=true;return a;}const id=CORPS[rang++%CORPS.length];a=createHumanActor(id,corps[id],clips,{seed:rang*7+3});a.fitWeapon(equipement.carbine());a.setIntent({armed:true});ombre(a.root,!compact);scene.add(a.root);return a;}
 // Six soldats prêts d'avance : aucune création au milieu d'une vague ordinaire.
 for(const a of Array.from({length:compact?4:6},soldat)){a.root.visible=false;reserve.push(a);}onProgress(.6);
 const defense=await Promise.all(assaut.defenseurs.map(async(d,i)=>{const a=createHumanActor(d.corps,corps[d.corps]??await loadHumanBody(d.corps),clips,{seed:i*11+5});tenueAegis(T,a);a.fitWeapon(equipement.carbine());a.setIntent({armed:true});a.root.position.set(d.x,d.y,d.z);a.root.rotation.y=Math.PI;ombre(a.root,true);scene.add(a.root);return {d,a,cap:Math.PI,bas:false};}));
 onProgress(.8);
 const sphere=new T.Group();sphere.name='ZOZ-0 / rempart';scene.add(sphere);let turbine=null,cible=null,capZoz=0;
 void chargerSphere().then(g=>{g.scale.setScalar(.42);sphere.add(g);turbine=g.getObjectByName('ZOZ_Turbine');}).catch(e=>console.warn('ZOZ-0',e));
 sphere.position.set(ZOZ.x,ZOZ.y,ZOZ.z);
 for(const f of ['synth','stalker','scuttler','brute','bulwark','probe']){const o=usine.create(false,f==='stalker'||f==='synth',f);o.visible=false;scene.add(o);robots.set('modele-'+f,{o,neuf:true});} // compilés au préchauffage, réemployés ensuite
 const pris=forme=>{const k='modele-'+forme,m=robots.get(k);if(m){robots.delete(k);return m.o;}const o=usine.create(false,forme==='stalker'||forme==='synth',forme);scene.add(o);return o;};
 const arme=(a,v)=>{const w=a.root.userData.weapon;if(w)w.visible=v;};
 const api={
  soldats,robots,defense,sphere,gestes,poignee:null,
  /** bouche de l'arme d'un combattant, pour la trace de son tir */
  bouche(id,out=bouche){const e=assaut.ennemis.find(q=>q.id===id);if(e){const c=Math.sin(e.yaw),s=Math.cos(e.yaw);return out.set(e.x+c*.7,e.y+(e.forme==='scuttler'?.5:e.T.haut*.74),e.z+s*.7);}const d=assaut.defenseurs.find(q=>q.id===id);if(d){const f=defense.find(q=>q.d===d);return out.set(d.x-Math.sin(f.cap)*.7,d.y+1.42,d.z-Math.cos(f.cap)*.7);}return out.copy(sphere.position);},
  tir(id){soldats.get(id)?.a.fire();const r=robots.get(id);if(r)r.etat.lastShotAt=api.temps;defense.find(q=>q.d.id===id)?.a.fire();},
  touche(id,at){const r=robots.get(id),s=soldats.get(id);if(r)r.etat.hitAt=api.temps;else if(s&&api.temps-(s.choc??-9)>.5){s.choc=api.temps;s.a.hit(false);}},
  impactLaser(enemy,at,source,damage,zone){
   const state=robots.get(enemy.id)?.etat;
   if(state)state.hitImpulse=describeEnemyImpact(state,at,source,damage,api.temps,zone);
  },
  abattre(e){const s=soldats.get(e.id);if(s){soldats.delete(e.id);s.a.die(rang++%3);morts.push({a:s.a,t:0});return;}const r=robots.get(e.id);if(!r)return;robots.delete(e.id);ruines.kill(r.o,{id:e.id,form:e.forme,x:e.x,y:e.y,z:e.z,groundY:hauteurAssaut(e.x,e.z)});},
  vider(){for(const [k,r] of [...robots])if(typeof k==='number'){r.o.removeFromParent();robots.delete(k);}for(const s of soldats.values()){s.a.root.visible=false;reserve.push(s.a);}soldats.clear();for(const m of morts.splice(0)){m.a.root.visible=false;m.a.revive();reserve.push(m.a);}},
  temps:0,zozTire(at){cible=at;},
  avancer(dt,temps,camera){
   api.temps=temps;image++;
   for(const e of assaut.ennemis){
    if(e.T.humain){
     let s=soldats.get(e.id);
     if(!s){
      s={a:soldat(),x:e.x,z:e.z,dt:0};
      soldats.set(e.id,s);
      trackArmorTarget(scene,e,s.a.root);
     }
     const g=s.a.root;g.position.set(e.x,e.y,e.z);g.rotation.y=e.yaw+Math.PI;s.dt+=dt;
     // Loin de la caméra, le squelette est recalculé une image sur deux : le mouvement reste continu à cette distance.
     if(Math.hypot(e.x-camera.position.x,e.z-camera.position.z)>38&&(image+e.id)%2)continue;
     const vx=(e.x-s.x)/s.dt,vz=(e.z-s.z)/s.dt;s.x=e.x;s.z=e.z;const v=Math.hypot(vx,vz)||1,k=Math.min(1,5/v);if(e.rendu){s.mains=Math.min(1,(s.mains||0)+s.dt*2.2);arme(s.a,s.mains<.12);s.a.setIntent({vx:vx*k,vz:vz*k,aiming:false,armed:false,sit:!!e.assis,sitDrop:.72,aimPitch:0});s.a.update(Math.min(.1,s.dt));if(e.assis)s.pose=Math.min(1,(s.pose||0)+s.dt*.5);gestes.rendre(s.a,s.mains*(1-(s.pose||0)),temps);s.dt=0;continue;}
     s.a.setIntent({vx:vx*k,vz:vz*k,aiming:!e.marche,armed:true,aimPitch:0});s.a.update(Math.min(.1,s.dt));s.dt=0;continue;
    }
    let r=robots.get(e.id);if(!r){r={o:pris(e.forme),etat:{id:e.id,form:e.forme,awareness:'engaged',grounded:!e.T.vole,ranged:e.forme==='stalker'||e.forme==='synth',motionX:0,motionZ:0},x:e.x,z:e.z};ombre(r.o,!compact);robots.set(e.id,r);}
    r.o.visible=true;r.o.position.set(e.x,e.y,e.z);r.o.rotation.y=e.yaw+Math.PI;Object.assign(r.etat,{x:e.x,z:e.z,elevation:e.y,hp:e.pv,maxHp:e.pvMax,yaw:e.yaw,motionX:(e.x-r.x)/Math.max(dt,.001),motionZ:(e.z-r.z)/Math.max(dt,.001)});r.x=e.x;r.z=e.z;
    r.o.userData.animate?.(temps,e.phase,e.marche,r.etat,temps);ruines.mark?.(r.etat,r.o,dt);
   }
   for(const m of morts)m.a.update(dt);for(let i=morts.length-1;i>=0;i--){const m=morts[i];m.t+=dt;if(m.t>9||morts.length>7&&i===0){m.a.root.visible=false;m.a.revive();reserve.push(m.a);morts.splice(i,1);}}
   for(const f of defense){const d=f.d;if(f.tenu){f.tenu(f,dt);continue;}f.a.root.visible=!d.absent;if(d.absent)continue;if(!d.route)arme(f.a,true);f.a.root.position.set(d.x,d.y,d.z);
    if(d.cap!==null&&d.route){ // Roche court au treuil, puis le tourne
     const va=d.route.length>0;f.cap=tourne(f.cap,d.cap+Math.PI,Math.min(1,dt*8));f.a.root.rotation.y=f.cap;f.a.setIntent({vx:va?Math.sin(d.cap)*4.2:0,vz:va?Math.cos(d.cap)*4.2:0,armed:va,aiming:false,crouch:!va,look:null});f.a.update(dt);
     arme(f.a,va);if(!va&&api.poignee)gestes.saisir(f.a,api.poignee.x,api.poignee.y,api.poignee.z,1);continue;}
    if(d.bas>0!==f.bas){f.bas=d.bas>0;if(f.bas)f.a.die(1);else f.a.revive();}
    const e=d.cible!=null&&assaut.ennemis.find(q=>q.id===d.cible);if(e){f.cap=tourne(f.cap,Math.atan2(-(e.x-d.x),-(e.z-d.z)),Math.min(1,dt*6));regard.set(e.x,e.y+1.2,e.z);}else{f.cap=tourne(f.cap,Math.PI,Math.min(1,dt*2));regard.set(d.x+Math.sin(temps*.3+d.x)*8,d.y+1.6,d.z+20);}
    f.a.root.rotation.y=f.cap;if(!f.bas)f.a.setIntent({vx:0,vz:0,armed:true,aiming:!!e,crouch:d.pv<45,look:regard});f.a.update(dt);}
   sphere.position.set(ZOZ.x+Math.sin(temps*.7)*1.1,ZOZ.y+Math.sin(temps*1.9)*.14,ZOZ.z+Math.cos(temps*.5)*.5);if(cible)capZoz=tourne(capZoz,Math.atan2(cible.x-sphere.position.x,cible.z-sphere.position.z),Math.min(1,dt*7));sphere.rotation.y=capZoz;if(turbine)turbine.rotation.y=(turbine.rotation.y+dt*17)%6.2832;
  }};
 return api;
}
async function chargerSphere(){
 const r=await fetch(new URL('./assets/hideout/zoz-planque.glb.gz',import.meta.url));if(!r.ok)throw Error('Modèle ZOZ-0 indisponible');let u=new Uint8Array(await r.arrayBuffer());
 if(u[0]===31&&u[1]===139){if(globalThis.DecompressionStream)u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());else u=(await import('./vendor/fflate.module.js')).gunzipSync(u);}
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');return (await new GLTFLoader().parseAsync(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength),'')).scene;
}
