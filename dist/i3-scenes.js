// Interlude III : ce qui se joue autour de l'assaut. Roche au sommet, le treuil, puis la table de garde et Mara, en bas.
import {creerGestes} from './i3-gestes.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {hauteurAssaut,itineraire,passable,TREUIL} from './i3-assaut.js';
import {SOLIDES_COEUR} from './i3-terrain.js';
import {Y0,TRAPPE} from './i3-plan.js';
/** Cotes de tools/blender/vallee/zones/rideau.py. */
export const RIDEAU=Object.freeze({z:-9.05,x:1.2,haut:3.55}),TABLE_GARDE=Object.freeze({x:-4.35,z:4.55,portee:1.9});
const VOLANT=Object.freeze({x:TREUIL.x-.59,z:TREUIL.z,h:.62,r:.27}),MARA={x:-3.2,z:4.72},BOUTON={x:-3.88,h:.60,z:4.67};
export const ARRIVEE_BAS=Object.freeze({x:-1.4,z:10.2,yaw:.42});
/** Volumes de la vallée pour le joueur, avec les pièces ajoutées pour cet interlude. */
export function volumesBas(){
 const y=(x,z)=>hauteurAssaut(x,z),b=(x,z,hx,hz,height,surface='wood')=>({x,z,hx,hz,y:y(x,z)-.05,height,surface,kind:'poste',mantle:false});
 return [...SOLIDES_COEUR.filter(o=>Math.abs(o.x)<18&&o.z<24).map(o=>({...o,mantle:false})),b(TABLE_GARDE.x,TABLE_GARDE.z,.75,.29,.52),b(-6.2,6.3,.52,.48,1.0,'metal'),b(-6.15,7.02,.76,.10,.88,'metal'),
  b(17.2,-1,8.5,.25,5,'metal'),b(8.6,2.2,.26,.22,.46),b(9.7,1.2,.26,.22,.46),b(9.9,3,.26,.22,.46)];
}
export const marcheBas=(x,z)=>x>-10.5&&x<12.5&&z>-7.4&&z<13.5&&passable(x,z);
export function creerScenes(T,{scene,rendu,acteurs,assaut,sons,fx}){
 const gestes=creerGestes(T);
 const pieces=rendu.zones.get('rideau').pieces,rideau=pieces.get('rideau'),volant=pieces.get('volant'),tasse=pieces.get('tasse'),voyant=pieces.get('voyant'),sol=hauteurAssaut(-6.2,6.3);
 // Le rideau descend de son caisson : ce qui dépasse au-dessus du linteau est coupé.
 const coupe=new T.Plane(new T.Vector3(0,-1,0),RIDEAU.haut+.02);rideau.traverse(o=>{if(o.isMesh){const m=o.material;o.material=Object.assign(m.clone(),{onBeforeCompile:m.onBeforeCompile,customProgramCacheKey:m.customProgramCacheKey,clippingPlanes:[coupe]});o.castShadow=true;}});
 let k=0,tour=0,mara=null,fumee=0,fumeeT=0;const fumees=[];
 const poserRideau=v=>{k=v;rideau.position.y=RIDEAU.haut*(1-v);rideau.visible=v>.015;};
 const poserVolant=()=>{const c=Math.cos(tour),s=Math.sin(tour),y=sol+VOLANT.h,z=VOLANT.z;volant.rotation.x=tour;volant.position.set(0,y-(y*c-z*s),z-(y*s+z*c));acteurs.poignee={x:VOLANT.x+.12,y:y+VOLANT.r*c,z:z+VOLANT.r*s};};
 poserRideau(0);poserVolant();
 const roche=acteurs.defense.find(f=>f.d.id==='roche'),bastien=acteurs.defense.find(f=>f.d.id==='bastien'),regard=new T.Vector3();
 const tourne=(a,b,q)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*q;
 /** marche d'un personnage le long de points donnés, à hauteur constante ou sur le terrain */
 const avancerSur=(f,chemin,v,dt,haut)=>{const c=chemin[0];if(!c)return false;const p=f.a.root.position,dx=c.x-p.x,dz=c.z-p.z,n=Math.hypot(dx,dz),s=Math.min(n,v*dt);if(n<.06){chemin.shift();return chemin.length>0;}p.x+=dx/n*s;p.z+=dz/n*s;p.y=haut(p.x,p.z);f.cap=tourne(f.cap,Math.atan2(dx,dz)+Math.PI,Math.min(1,dt*7));f.a.root.rotation.y=f.cap;f.a.setIntent({vx:dx/n*v,vz:dz/n*v,armed:true,aiming:false,crouch:false,look:null});return true;};
 const api={
  poserRideau,get mara(){return mara;},
  /** Roche veille près du registre, parle, puis redescend par la trappe rejoindre les siens. */
  releve(joueur){
   const f=roche;f.a.root.position.set(-3.55,Y0,-12.75);f.cap=Math.PI;let t=0,chemin=null,descend=0;api.descendre=()=>{chemin??=[{x:-5.5,z:-13.1},{x:-5.5,z:-15.2},{x:-4.9,z:-16.9},{x:TRAPPE.x,z:TRAPPE.z+.55}];};
   f.a.root.visible=true;
   f.tenu=(q,dt)=>{t+=dt;const p=joueur();
    if(chemin?.length)avancerSur(f,chemin,1.9,dt,()=>Y0);
    else if(chemin){descend+=dt;f.a.root.position.y=Y0-descend*1.5;f.a.setIntent({vx:0,vz:0,armed:true,aiming:false,look:null});if(descend>1.3){f.tenu=null;f.cap=Math.PI;api.descendre=null;return;}}
    else{const versToi=t>.8,cap=versToi?Math.atan2(-(p.x-f.a.root.position.x),-(p.z-f.a.root.position.z)):Math.PI;f.cap=tourne(f.cap,cap,Math.min(1,dt*3));f.a.root.rotation.y=f.cap;f.a.setIntent({vx:0,vz:0,armed:true,aiming:false,look:regard.set(p.x,p.elevation+1.6,p.z)});}
    f.a.update(dt);};
  },
  finReleve(){roche.tenu=null;api.descendre=null;},
  /** L'obus tombe au treuil. On ne voit que la fumée. */
  obusTreuil(e){fumee=26;fx.explosion(e.x,e.y,e.z,1.7);},
  /** En bas, après : chacun à sa place, le rideau relevé, le treuil arrêté. */
  async bas(){
   poserRideau(0);api.finReleve();for(const f of acteurs.defense)f.tenu=null;
   const fige=(f,x,z,vise,plus={})=>{f.d.bas=0;f.tenu=(q,dt)=>{const p=f.a.root.position;p.set(x,hauteurAssaut(x,z),z);f.cap=tourne(f.cap,Math.atan2(-(vise().x-x),-(vise().z-z)),Math.min(1,dt*2.4));f.a.root.rotation.y=f.cap;f.a.root.visible=true;f.a.setIntent({vx:0,vz:0,armed:true,aiming:false,crouch:false,look:regard.set(vise().x,hauteurAssaut(x,z)+(vise().h??.6),vise().z),...plus});f.a.update(dt);};};
   const par=id=>acteurs.defense.find(f=>f.d.id===id),T_={x:TABLE_GARDE.x,z:TABLE_GARDE.z,h:.5};
   fige(bastien,-2.35,6.15,()=>T_);fige(par('sol'),7.6,.7,()=>({x:9.4,z:2.1,h:.9}));fige(par('ines'),1.9,-4.4,()=>({x:1.2,z:30,h:1.5}));fige(par('marek'),4.3,7.4,()=>({x:4,z:40,h:1.5}));roche.tenu=f=>{f.a.root.visible=false;};
   if(!mara)await api.chargerMara();
  },
  async chargerMara(){
   const [{GLTFLoader},b]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(new URL('./assets/aegis-cast/mara-voss.glb.gz',import.meta.url),{expectedBytes:1143752,valid:u=>u[0]===103&&u[1]===108&&u[2]===84&&u[3]===70})]);
   const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),''),pivot=new T.Group();pivot.name='Mara Voss';const boite=new T.Box3().setFromObject(g.scene);g.scene.position.y-=boite.min.y;pivot.add(g.scene);pivot.visible=false;
   g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;for(const m of [].concat(o.material))if(m.isMeshStandardMaterial){m.envMap=scene.environment;m.envMapIntensity=scene.environmentIntensity*2.1;}}});
   const mixer=new T.AnimationMixer(g.scene);mixer.clipAction(g.animations.find(a=>a.name==='Idle')).play();const os={};for(const n of ['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftArm','RightArm','Head','Neck','Spine','Spine1','RightForeArm'])os[n]=g.scene.getObjectByName(n);
   scene.add(pivot);mara={pivot,bras:{root:pivot,bones:{upperL:os.LeftArm,upperR:os.RightArm}},mixer,os,pose:{},pas:0,allure:0,cap:0,chemin:[],x:0,z:0,geste:0,veut:0};return mara;
  },
  /** Mara sort de la galerie et vient jusqu'à la table. */
  entrerMara(){const m=mara;Object.assign(m,{x:1.2,z:-6.9,cap:0,chemin:itineraire({x:1.2,z:-6.4},MARA)});m.pivot.visible=true;},
  maraArrivee:()=>!!mara&&mara.pivot.visible&&!mara.chemin.length,
  couperCanal(){if(mara)mara.veut=1;},
  prendreTasse(){tasse.visible=false;},
  avancer(dt,temps,joueur,bas){
   const r=assaut.rideau;if(!bas){if(r.k!==k)poserRideau(r.k);if(r.etat==='tourne'){tour+=dt*(r.gene?1.7:3.6);if(Math.floor(tour/Math.PI)!==Math.floor((tour-dt*3)/Math.PI))sons.coup('culasse',.10,.6);}poserVolant();}
   if(fumee>0){fumee-=dt;fumeeT-=dt;if(fumeeT<=0){fumeeT=.16;fx.bouffee(-5.8+Math.random()*1.4,sol+.4,6.2+Math.random()*1.2,{n:2,taille:1.5,couleur:0x4a4340,vy:2.1,duree:3.2,etale:1.5});}}
   const m=mara;if(m?.pivot.visible){
    const c=m.chemin[0];let v=0;if(c){const dx=c.x-m.x,dz=c.z-m.z,n=Math.hypot(dx,dz);if(n<.08)m.chemin.shift();else{v=1.25;const s=Math.min(n,v*dt);m.x+=dx/n*s;m.z+=dz/n*s;m.cap=tourne(m.cap,Math.atan2(dx,dz),Math.min(1,dt*6));}}
    else{const vers=m.veut?BOUTON:joueur;m.cap=tourne(m.cap,Math.atan2(vers.x-m.x,vers.z-m.z),Math.min(1,dt*2.6));}
    m.allure+=((v?1:0)-m.allure)*Math.min(1,dt*6);m.pas+=dt*v*Math.PI*2/1.38;for(const n in m.pose)m.os[n].quaternion.copy(m.pose[n]);m.mixer.update(dt);for(const n in m.os)(m.pose[n]??=new T.Quaternion()).copy(m.os[n].quaternion);m.pivot.position.set(m.x,hauteurAssaut(m.x,m.z)+Math.abs(Math.cos(m.pas))*.022*m.allure,m.z);m.pivot.rotation.y=m.cap;
    // démarche : la bibliothèque de ce modèle n'a qu'une attente
    const O=m.os,a=m.allure,s=Math.sin(m.pas),plie=x=>Math.max(0,x);O.LeftUpLeg.rotateX(-s*.42*a);O.RightUpLeg.rotateX(s*.42*a);O.LeftLeg.rotateX(plie(Math.cos(m.pas))*.85*a);O.RightLeg.rotateX(plie(-Math.cos(m.pas))*.85*a);O.LeftArm.rotateX(s*.20*a);O.RightArm.rotateX(-s*.20*a);
    if(m.veut===1){m.geste=Math.min(1,m.geste+dt*.8);if(m.geste>=1){m.veut=2;voyant.visible=false;sons.coup('levier',.5,1.5);}}else if(m.veut===2){m.geste=Math.max(0,m.geste-dt*.55);if(m.geste<=0)m.veut=0;}
    if(m.geste>0){const g=m.geste*m.geste*(3-2*m.geste);O.Spine.rotateX(.42*g);O.Spine1.rotateX(.42*g);O.Head.rotateX(-.10*g);gestes.saisir(m.bras,BOUTON.x,hauteurAssaut(TABLE_GARDE.x,TABLE_GARDE.z)+BOUTON.h,BOUTON.z,g,['R']);}
   }
  },
  remettre(){fumee=0;tour=0;poserRideau(0);poserVolant();tasse.visible=voyant.visible=true;if(mara)mara.pivot.visible=false;for(const f of acteurs.defense)f.tenu=null;api.descendre=null;},
 };
 return api;
}
