// Champ de tir du jeu, indépendant de la sauvegarde et des objectifs de la campagne.
import {readBlenderAsset} from './goeland.js?v=1';
import {idle,instruments} from './shaheen-c-instruments.js?v=3';
import {trajet} from './shaheen-c-guidage.js?v=1';

const cibles=[['air',17,42,6.2],['air',6,54,10],['sol',17,32,1.3],['sol',21,44,1.3]];
const borne=(n,min,max)=>Math.max(min,Math.min(max,n));
const obstacle=(terrain,a,b)=>Math.min(terrain.impactVolume(a,b)??1,terrain.impactSol(a,b)??1);

export async function combatChasseur(T,scene,model,terrain,place,interieur){
 const vec=()=>new T.Vector3(),s=idle(),panels=instruments(),get=id=>model.getObjectByName(id);
 const ray=new T.Raycaster(),displays=[],centre=vec(),avant=vec(),visee=vec(),pt=vec();
 const modeNom=()=>mode==='air'?'Air-air':'Air-sol';
 let mode='air',securite=false,temps=0,prochaine=0,afficher=0,ui,maintien=null,mouse=null,lock=null,pression=false;
 const scores={air:0,sol:0};
 for(const [nom,panel]of Object.entries(panels)){
  const obj=get('Ecran_'+nom),map=panel.map=new T.CanvasTexture(panel.canvas);
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  obj.material=new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide});
  panel.draw(s);displays.push(obj);
 }
 const contacts=new T.Group();scene.add(contacts);
 const catalogue={};
 if(!interieur)await Promise.all(['air','sol'].map(async type=>{
  const {root}=await readBlenderAsset(new URL('./assets/aegis-rd/cible-'+type+'.glb.gz?v=1',import.meta.url));
  catalogue[type]=root;
 }));
 const ennemis=interieur?[]:cibles.map(([type,x,z,h],i)=>{
  const o=catalogue[type].clone(true),sol=terrain.solRoulant(x,z);
  contacts.add(o);o.position.set(x,sol,z);
  return {type,x,z,h,o,i,sol,centre:vec(),vie:3,retour:0};
 });
 // Chaque canon a son propre repère dans le GLB. Les deux traits et leurs
 // impacts sont réutilisés pour toutes les salves, sans lumière dynamique.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const g=canvas.getContext('2d'),gradient=g.createRadialGradient(32,32,0,32,32,32);
 for(const [p,c]of [[0,'#ffffff'],[.11,'#ffd7fa'],[.3,'#ff2899ba'],[1,'#ff006600']])gradient.addColorStop(p,c);
 g.fillStyle=gradient;g.fillRect(0,0,64,64);const halo=new T.CanvasTexture(canvas);
 const eclat=()=>{const o=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));scene.add(o);o.visible=false;return o;};
 const canons=['G','D'].map(side=>{
  const canon=get('Canon_'+side),bouche=get('Emetteur_'+side);canon.attach(bouche);
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));geom.setIndex([0,1,2,2,1,3]);
  const trait=new T.Mesh(geom,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xff6abb,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
  trait.frustumCulled=false;trait.visible=false;scene.add(trait);
  return {canon,bouche,x:canon.position.x,depart:vec(),fin:vec(),flash:eclat(),impact:eclat(),trait};
 });
 // Les socles restent solides quand on passe en rase-mottes ou à pied.
 // Le relief reste partagé avec les autres engins. Seul le C reçoit ces obstacles.
 function ajouterObstacles(sol){
  const bases=ennemis.filter(a=>a.type==='sol'),surface=sol.surface,bloque=sol.bloque;
  const socle=(x,z)=>z>30&&z<46&&bases.find(a=>a.vie>0&&(x-a.x)**2+(z-a.z)**2<1.3**2);
  sol.surface=(x,z)=>{const a=socle(x,z),y=surface(x,z);return a?Math.max(y,a.sol+1.83):y;};
  sol.bloque=(x,z)=>!!socle(x,z)||bloque(x,z);
 }
 function rearmer(){
  scores.air=scores.sol=0;temps=prochaine=afficher=0;securite=false;mode='air';
  Object.assign(s,idle());lock=null;pression=false;maintien=mouse=null;
  for(const a of ennemis){a.vie=3;a.retour=0;a.o.visible=true;}
 }
 const son=new Audio(new URL('./audio/kenney/lance.wav',import.meta.url));son.volume=.22;
 function salve(cible){
  prochaine=temps+.17;s.power=Math.max(0,s.power-.12);if(s.power<.1)s.overheated=true;
  let touches=0;
  for(const a of canons){
   const {depart,fin,flash,impact,trait}=a;
   a.bouche.getWorldPosition(depart);fin.copy(cible?.centre??visee);
   const k=obstacle(terrain,depart,fin);
   if(k<1)fin.lerpVectors(depart,fin,k);else if(cible)touches++;
   impact.visible=k<1||!!cible;impact.position.copy(fin);flash.position.copy(depart);
   const buf=trait.geometry.attributes.position;
   pt.subVectors(fin,depart).cross(cameraDir).normalize().multiplyScalar(.032);
   for(const [i,p]of [depart,fin].entries())for(const j of [0,1]){
    const f=j?1:-1;buf.setXYZ(2*i+j,p.x+pt.x*f,p.y+pt.y*f,p.z+pt.z*f);
   }
   buf.needsUpdate=true;
  }
  if(touches){
   s.hits+=touches;cible.vie--;
   if(cible.vie<=0){scores[mode]++;cible.o.visible=false;cible.retour=temps+14;lock=null;}
  }
  try{if(JSON.parse(localStorage.getItem('rosee-settings')||'{}')?.sound===false)return;}catch{}
  son.currentTime=0;son.play().catch(()=>{});
 }
 function bind(r,action){
  r.dataset.chasse='1';r.querySelector('.t01-haut b').textContent='SHAHEEN C';
  const box=document.createElement('div');box.className='sc-combat';box.hidden=true;
  box.innerHTML='<div class="sc-bar"><button type="button" class="sc-guide"></button><button type="button" class="sc-mode" title="Changer de mode (R)"></button><span class="sc-compte"></span></div><div class="sc-lock"></div><button type="button" class="sc-tir" aria-label="Tirer avec les deux canons"><span>FEU</span></button>';
  r.append(box);const q=n=>box.querySelector('.sc-'+n);
  ui={box,guide:q('guide'),mode:q('mode'),score:q('compte'),tir:q('tir'),lock:q('lock')};
  ui.guide.onclick=()=>action('lancer');ui.mode.onclick=()=>action('cible');
  // Une pression tactile peut commencer et finir entre deux images sur iPhone.
  // La traiter une seule fois à l'image suivante, puis maintenir si le doigt reste posé.
  ui.tir.onpointerdown=ev=>{if(ui.tir.disabled||maintien!==null||ev.button>0)return;ev.preventDefault();pression=true;maintien=ev.pointerId;try{ui.tir.setPointerCapture(ev.pointerId);}catch{}};
  ui.tir.onclick=ev=>{if(ev.detail===0&&!ui.tir.disabled)pression=true;};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])ui.tir.addEventListener(type,ev=>{if(maintien===ev.pointerId){maintien=null;if(type==='pointercancel')pression=false;}});
 }
 function changer(){mode=mode==='air'?'sol':'air';lock=null;}
 function tap(camera,ev,cockpit){
  if(cockpit){
   ray.setFromCamera({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2},camera);
   const hit=ray.intersectObjects(displays,false)[0]?.object;
   if(hit){
    if(hit.name==='Ecran_Armes')securite=!securite;
    if(hit.name==='Ecran_Radar')s.range=s.range===120?60:120;
    if(hit.name==='Ecran_Vol')s.knots=!s.knots;
    return true;
   }
  }
  if(ev.pointerType==='mouse'&&ev.button===0){mouse=ev.pointerId;pression=true;}
  return false;
 }
 const cameraDir=vec();
 function update(e,dt,input,view,camera,pitch){
  temps+=dt;const pilote=e.mode==='pilote',actif=pilote&&!interieur&&e.phase==='vol'&&e.z>5;
  contacts.visible=!interieur;ui.box.hidden=!pilote;
  const h=-e.yaw,cs=Math.cos(h),sn=Math.sin(h),angle=pitch-(mode==='sol'?.12:0);
  avant.set(sn*Math.cos(angle),Math.sin(angle),-cs*Math.cos(angle));
  centre.set(e.x,e.y+1.15,e.z);visee.copy(centre).addScaledVector(avant,105);
  // Aucune salve vers le sas, même depuis l'extérieur.
  s.armed=actif&&!securite&&!e.guideC&&!(avant.z<0&&e.z<115&&Math.abs(e.x-e.z*avant.x/avant.z-17.2)<13);
  lock=null;s.echoes.length=0;let meilleur=.962;
  if(contacts.visible)for(const a of ennemis){
   if(a.retour>temps)continue;
   // Attendre que le pilote se soit éloigné avant de replacer une cible.
   if(!a.vie){
    const q=e.mode==='pied'?e.pied:e;
    if(Math.hypot(a.x-q.x,a.z-q.z)<7||Math.hypot(a.x-e.x,a.z-e.z)<7)continue;
    a.vie=3;
   }
   const {x,z,sol,h,i,o,type}=a;o.visible=true;
   if(type==='air'){
    // Les drones d'exercice s'écartent verticalement si le chasseur approche.
    const distance=Math.hypot(x-e.x,z-e.z),eviter=borne((14-distance)/7,0,1)*Math.max(0,e.y+4-sol-h);
    o.position.set(x+Math.sin(temps*.55+i)*2.65,sol+h+eviter+Math.sin(temps+i)*.82,z+Math.cos(temps*.46+i)*2.3);
    o.rotation.z=.12*Math.sin(temps*.55+i);
   }
   a.centre.copy(o.position);if(type==='sol')a.centre.y+=h;
   pt.subVectors(a.centre,centre);const d=pt.length();o.visible=d<175;if(d>120||d<1)continue;
   o.rotation.y=Math.atan2(pt.x,pt.z);
   if(!actif||type!==mode)continue;
   const cos=pt.dot(avant)/d;
   a.echo={lateral:pt.x*cs+pt.z*sn,forward:pt.x*sn-pt.z*cs,locked:false};s.echoes.push(a.echo);
   if(cos>meilleur&&obstacle(terrain,centre,a.centre)===1){meilleur=cos;lock=a;}
  }
  if(lock)lock.echo.locked=true;
  const feu=s.armed&&(input.fire||mouse!==null||maintien!==null||pression);
  if(!feu||s.overheated)s.power=Math.min(1,s.power+dt*.43);
  if(s.overheated&&s.power>.84)s.overheated=false;
  if(feu&&!s.overheated&&temps>=prochaine){pression=false;cameraDir.set(0,1,0).transformDirection(camera.matrixWorld);salve(lock);}
  // Aucun tir en différé après le sas, l'activation d'une sécurité ou une surchauffe.
  if(!s.armed||s.overheated)pression=false;
  const f=borne((prochaine-temps)/.17,0,1);
  for(const a of canons){
   a.canon.position.x=a.x+f*.072;a.trait.visible=a.flash.visible=f>.32;a.flash.scale.setScalar(f*1.35);
   a.trait.material.opacity=f;a.impact.scale.setScalar(1.7+(1-f)*2);a.impact.material.opacity=f;if(!f)a.impact.visible=false;
  }
  if(!pilote)return;
  const dir=trajet(e,place);
  ui.guide.hidden=!dir&&!e.guideC;ui.lock.hidden=!s.armed;
  const marquer=(o,v)=>{if(o.textContent!==v)o.textContent=v;};
  marquer(ui.guide,e.guideC?'Manuel':dir||'');marquer(ui.mode,modeNom());marquer(ui.score,String(scores[mode]).padStart(2,'0'));
  ui.tir.disabled=!s.armed;
  const charge=Math.round(s.power*360);
  if(charge!==ui.charge){ui.charge=charge;ui.tir.style.setProperty('--charge',charge+'deg');}
  marquer(ui.tir.firstChild,!s.armed?'SÛR':s.overheated?'REF.':'FEU');
  const raison=securite?'Sécurité cockpit activée':e.guideC?'Guidage actif':!actif?'Décoller et rejoindre la vallée':'Direction du refuge protégée';
  ui.tir.title=s.armed?'Tirer sur les cibles du jeu':raison;ui.tir.setAttribute('aria-label',ui.tir.title);
  if(s.armed){
  pt.copy(lock?.centre??visee).project(camera);
  ui.lock.classList.toggle('acquis',!!lock);ui.lock.hidden=!s.armed||Math.abs(pt.z)>1;
  ui.lock.style.left=(50+pt.x*50)+'%';ui.lock.style.top=(50-pt.y*50)+'%';
  ui.lock.dataset.portee=lock?Math.round(centre.distanceTo(lock.centre))+' m':'';
  }
  if(view==='fps'&&temps>=afficher){
   afficher=temps+1/15;
   Object.assign(s,{speed:Math.hypot(e.vx,e.vz),heading:e.yaw,altitude:Math.max(0,e.y-e.sol),climb:e.vy,bank:-model.parent.rotation.z,elevation:model.parent.rotation.x,sweep:temps*1.6,rpm:e.moteurs.filter(Boolean).length*(e.phase==='vol'?.24:.12)});
   for(const panel of Object.values(panels)){panel.draw(s);panel.map.needsUpdate=true;}
  }
 }
 return {bind,changer,tap,update,ajouterObstacles,rearmer,relacher(id){if(id===mouse)mouse=null;},reset(){maintien=mouse=null;pression=false;son.pause();},
  combat:()=>({mode,pret:s.armed,cible:lock?.type??null,impacts:s.hits,scores:{...scores},charge:s.power})};
}
