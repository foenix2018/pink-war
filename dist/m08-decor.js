// Chapitre 8, « Les ordres de JANUS » : assemble les niveaux scellés calculés dans Blender (m18-rendu.js), leurs portes, la pluie des puits,
// les gardes, les caméras, les pupitres et la lumière qui suit les personnages.
import {createM18Rendu} from './m18-rendu.js';
import {attachJanusGuards,janusGuardPosts} from './m08-augmented-guards-nano.js?v=nano-v2-1';
import {janusGuardRoster} from './m08-ordre-reinforcements.js?v=1';
import {attachSupervisionMap} from './m08-supervision-hd.js?v=2';
import {attachCoreDischarge} from './m08-core-discharge.js?v=1';
import {QUAY_WATCH_ACCESS} from './m08-quay-enclosure.js?v=5';
import {attachQuayCameras} from './m08-quay-cameras.js?v=2';
import {createObjectiveStation} from './physical-objectives.js';
import {createModernSwitch} from './modern-switch.js';
import {DOORS,INTERACTIONS,OBJECTIVE_STATIONS,CHAMBER,STAGES,janusServiceDoors,JANUS_DOOR_TRAVEL,createTraversal} from './m08-layout.js?v=janus-defenders-2';
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages ; `ciel` : à l'air libre ;
// `voit` : zones visibles d'ici. « zone:porte » n'est dessinée que si la porte est entrouverte.
export const M08_ZONES=Object.freeze([
 {id:'entree',nom:'Fouille d’accès',sol:[-.3,1,.3,0xc4d2f2,1.0],ciel:true,voit:['entree','quaio','quaie']},
 {id:'quaio',nom:'Terminal de fret · ouest',sol:[.5,1,-.2,0xc9d6ee,.95],ciel:true,voit:['quaio','quaie','entree','atele:portique','atelo:portique']},
 {id:'quaie',nom:'Terminal de fret · est',sol:[.3,1,.25,0xccd8ee,.95],ciel:true,voit:['quaie','quaio','entree','atele:portique']},
 {id:'atelo',nom:'Ateliers · lignes',sol:[.25,1,.35,0xe9e4ea,.95],voit:['atelo','atele','quaio:portique','quaie:portique','centre:sas']},
 {id:'atele',nom:'Ateliers · expédition',sol:[-.3,1,.3,0xe9e4ea,.95],voit:['atele','atelo','quaio:portique','quaie:portique','centre:sas']},
 {id:'centre',nom:'Centre d’interconnexion',sol:[0,1,.4,0xf0c4dc,.95],voit:['centre','atele:sas','atelo:sas','couloir:securite','secu:securite']},
 {id:'couloir',nom:'Couloir de sécurité',sol:[.2,1,.3,0xf0d6d6,.9],voit:['couloir','secu','centre:securite']},
 {id:'secu',nom:'Salle de sécurité',sol:[.3,1,.25,0xd2e4ee,.9],voit:['secu','couloir','centre:securite','arch:archives']},
 {id:'arch',nom:'Archives HELIX',sol:[.2,1,.35,0xcfe4f0,.85],voit:['arch','secu:archives','galerie8:galerie']},
 {id:'galerie8',nom:'Galerie nord',sol:[.1,1,-.4,0xe6d6e4,.95],voit:['galerie8','superv','arch:galerie']},
 {id:'superv',nom:'Chambre de supervision',sol:[.2,1,.3,0xdce6f0,1.0],voit:['superv','galerie8','antenne:toit']},
 {id:'antenne',nom:'Puits d’émission',sol:[.3,1,.35,0xc4d2f2,1.0],ciel:true,voit:['antenne','exfil','superv:toit']},
 {id:'exfil',nom:'Ascenseur de service',sol:[-.2,1,-.3,0xf2dcc0,.95],voit:['exfil','antenne']},
]);
const RANG=new Map(M08_ZONES.map((z,i)=>[z.id,i]));
// Zone où se trouve un point du parcours. Les seuils sont ceux des portes et des passages visibles.
export function m08ZoneAt(x,z){
 if(x<-5){
  if(z>70)return 'entree';
  if(z>10)return x<-50?'atelo':'atele';
  if(z>-40&&x<-45)return 'secu';
  if(z>-25)return 'couloir';
  return x<-35?'arch':'galerie8';
 }
 if(x>75&&z<20)return z<-39?'antenne':'exfil';
 if(z>=30||x>45&&z>=20)return x<48?'quaio':'quaie';
 if(z<-40&&x>35)return 'superv';
 return z<-30?'galerie8':'centre';
}
// Rectangles à ciel ouvert, où tombe la pluie : la fouille, les deux puits du terminal, le puits d'émission.
export const M08_PLUIES=Object.freeze([[-44.7,-5.3,70.4,98.6],[26.4,43.6,56.4,85.6],[82.4,95.6,62.4,83.6],[75.4,98.4,-97.9,-39.6]]);
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const muet=o=>{o.raycast=()=>{};Object.assign(o.userData,{noWorldShadow:true,noCeilingCollision:true,noProjectileContact:true});return o;};
// Pluie : traits fins qui ne tombent que dans le rectangle ouvert le plus proche ; ils restent visibles depuis les parties couvertes.
function averse(T,compact){
 const n=compact?700:1700,p=new Float32Array(n*6),q=new Float32Array(n*2);let s=29;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<n;i++){const x=r(),y=r(),z=r();p.set([x,y,z,x,y,z],i*6);q.set([0,1],i*2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('bout',new T.BufferAttribute(q,1));
 const u={t:{value:0},oeil:{value:new T.Vector3()},aire:{value:new T.Vector4()}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute float bout;uniform float t;uniform vec3 oeil;uniform vec4 aire;varying float vA;
void main(){vec3 b=vec3(min(26.0,aire.y-aire.x),17.0,min(26.0,aire.w-aire.z));vec3 c=vec3(clamp(oeil.x,aire.x+b.x*.5,aire.y-b.x*.5),oeil.y+5.0,clamp(oeil.z,aire.z+b.z*.5,aire.w-b.z*.5));vec3 q=position*b;q.y-=t*(12.0+position.x*4.0);vec3 o=c-b*.5;q=mod(q-o,b)+o;
float h=.20+position.z*.26;q.y+=bout*h;q.x-=bout*h*.03;vec4 v=viewMatrix*vec4(q,1.0);float d=-v.z;vA=smoothstep(.5,1.8,d)*(1.0-smoothstep(16.0,34.0,d))*step(.02,q.y)*(.35+.65*position.x);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(.68,.76,.90,vA*.20);}`});
 const o=muet(new T.LineSegments(g,m));o.name='Chapitre 8 / pluie des puits';o.frustumCulled=false;
 return {objet:o,suivre(e,temps){let d=1e9,best=null;for(const a of M08_PLUIES){const x=Math.max(a[0]-e.x,0,e.x-a[1]),z=Math.max(a[2]-e.z,0,e.z-a[3]),v=x*x+z*z;if(v<d){d=v;best=a;}}
  o.visible=d<900;if(o.visible){u.t.value=temps%600;u.oeil.value.copy(e);u.aire.value.set(...best);}},dispose(){g.dispose();m.dispose();}};
}
// Clarté qui descend des deux puits du terminal : un voile additif, plus dense vers l'ouverture.
function clartes(T){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{force:{value:.055}},
  vertexShader:'varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vN=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.0);vV=-v.xyz;gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float force;varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){float a=abs(dot(normalize(vN),normalize(vV)));float h=clamp(vP.y/15.0,0.0,1.0);gl_FragColor=vec4(vec3(.62,.76,1.0)*force*h*h*smoothstep(0.0,.7,a)*smoothstep(1.5,9.0,length(vV)),1.0);}'});
 const g=new T.Group();g.name='Chapitre 8 / clarté des puits';
 for(const [x0,x1,z0,z1] of M08_PLUIES.slice(1,3)){const e=1.6,P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],v=[],n=[];
  P.forEach(([a,b],i)=>{const [c,d]=P[(i+1)%4],k=([u,w])=>[u+(u<(x0+x1)/2?-e:e),w+(w<(z0+z1)/2?-e:e)],[A,B]=[k([a,b]),k([c,d])],nx=d-b,nz=a-c,l=Math.hypot(nx,nz);
   for(const q of [[a,15,b],[c,15,d],[B[0],.05,B[1]],[a,15,b],[B[0],.05,B[1]],[A[0],.05,A[1]]]){v.push(...q);n.push(nx/l,0,nz/l);}});
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));const o=muet(new T.Mesh(q,m));o.renderOrder=4;g.add(o);}
 return {objet:g,dispose(){m.dispose();for(const o of g.children)o.geometry.dispose();}};
}
const ECRANS_COUPES=/^e8-(cam\d|surv|drones)$/;
export function createM08Decor(T,scene,{compact=false,renderer=null,economie=false,low=false}={}){
 const root=new T.Group();root.name='Chapitre 8 / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'m08',renderer,economie,fusion:compact}),pluie=averse(T,compact),voiles=clartes(T);scene.add(pluie.objet,voiles.objet);
 // La lumière du décor est calculée dans Blender ; ces deux lampes n'éclairent que les personnages, les armes, les caméras et les pupitres.
 const ambiance=new T.HemisphereLight(0xdfe6f4,0x3c3a44,.58);scene.add(ambiance);
 const sun=new T.DirectionalLight(0xc4d2f2,1);sun.position.set(-20,60,20);scene.add(sun);
 scene.background=new T.Color(0x0d121c);scene.fog=new T.FogExp2(0x10151f,.0062);
 const std=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
 const M={agedSteel:std(0x6c808b,.56,.47),dockRail:std(0x46525b,.49,.69),dockSeal:std(0x222a31,.86,.27),helixCableArmored:std(0x606e79,.36,.78),helixCableRubber:std(0x333b43,.36,.12),
  cameraLens:std(0x274458,.19,.56),cameraStatus:std(0x243b27,.43,.13,{emissive:0x9ceb65,emissiveIntensity:.93}),dark:std(0x1b2229,.6,.5)};
 const travaux=[{id:'portes',nom:'Portes du complexe'},...M08_ZONES],pretes=new Set(),devices=new Map(),portes=new Map(),ecrans=[];
 const equipement=new T.Group();equipement.name='Chapitre 8 / équipement';root.add(equipement);
 let courante=null,images=0,chaud=false,zoneSuivie=null,teinteAt=0,triangles=0,gardes=null,cameras=null,carte=null,arcs=null,alarme=0,coeur=1,hors=false,cle='';
 async function charger(id){
  if(pretes.has(id))return;
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();      // essai interrompu : rien d'à moitié monté
  triangles+=(await rendu.zone(id)).triangles;pretes.add(id);
 }
 const vantail=(zone,nom)=>{const g=rendu.zones.get(zone)?.pieces.get(nom);if(!g)throw Error(`Porte absente : ${zone} / ${nom}`);return g;};
 const COTES={portique:['quaio','atele'],sas:['centre','atele'],securite:['centre','couloir'],archives:['secu','arch'],galerie:['arch','galerie8'],toit:['superv','antenne'],ascenseur:['exfil']};
 // À appeler quand toutes les zones sont là : vantaux, écrans, gardes, caméras et pupitres.
 function finir(obstacles){
  for(const d of DOORS)portes.set(d.id,{axe:d.axis,course:d.width/2-.02,duree:.75,cotes:COTES[d.id],G:['a','b'].map(k=>vantail('portes',`${d.id}-${k}`)),f:0,cible:0,mis:-1});
  const locaux={'s8-ateliers-0-door':'atelo','s8-archives-0-door':'arch','s8-securite-0-door':'secu'};
  for(const d of janusServiceDoors())portes.set(d.id,{axe:d.axis,course:d.gap/2-.02,duree:JANUS_DOOR_TRAVEL,G:['a','b'].map(k=>vantail(locaux[d.id],`${d.id}-${k}`)),f:0,cible:0,mis:-1});
  root.traverse(o=>{if(o.userData.img&&ECRANS_COUPES.test(o.userData.img))ecrans.push(o);});
  const roster=janusGuardRoster(janusGuardPosts(QUAY_WATCH_ACCESS),QUAY_WATCH_ACCESS,{obstacles,traversal:createTraversal()},STAGES.map(s=>s.id));
  gardes=attachJanusGuards(T,equipement,QUAY_WATCH_ACCESS,{low,...roster});
  cameras=attachQuayCameras(T,M,equipement,{piece(){},low});
  carte=attachSupervisionMap(T,equipement,CHAMBER,low);
  const c=new T.Group();c.name='JANUS / décharges du cœur';c.position.set(20,0,0);equipement.add(c);arcs=attachCoreDischarge(T,c,{compact:low||compact});
  pupitres();
 }
 function pupitres(){
  for(const it of INTERACTIONS){
   const g=new T.Group();g.position.set(it.x,it.y||0,it.z);equipement.add(g);let control=null;const face=OBJECTIVE_STATIONS.find(s=>s.id===it.id);
   if(face){const mount=new T.Group(),surv=it.id==='surveillance';mount.name='Fixation / '+face.support;mount.position.set(face.x-it.x,face.y-(it.y||0),face.z-it.z);mount.rotation.y=face.yaw;g.add(mount);
    control=createModernSwitch(T,mount,{y:surv?.91:1.35,z:.06,scale:surv?.56:.72,variant:surv?'breaker':'access',id:it.id,label:it.id.replaceAll('-',' '),onLabel:surv?'SURVEILLANCE COUPÉE':'VALIDÉ',low});}
   const station=control?null:createObjectiveStation(T,g,it,{chapter:8,low,local:true});
   devices.set(it.id,{it,g,control,station,done:false,available:false,zone:m08ZoneAt(it.x,it.z)});
  }
 }
 const ouverte=id=>{const p=portes.get(id);return !p||p.f>.004||p.cible>0;};
 const voit=c=>c.voit.filter(v=>{const [,porte]=v.split(':');return !porte||ouverte(porte);}).map(v=>v.split(':')[0]);
 const prechauffer=async options=>{chaud=await rendu.prechauffer({scene,...options});courante=null;cle='';return chaud;};
 const DIR=new T.Vector3(),VISE=new T.Vector3(),TEINTE=new T.Color(),ROUGE=new T.Color(0xff3a6a);DIR.copy(sun.position);
 // Le décor suit le joueur de zone en zone ; la lampe des personnages passe d'un éclairage à l'autre en douceur.
 function suivre(x,z,now){
  const id=m08ZoneAt(x,z),tout=!chaud&&images++<2,c=M08_ZONES[RANG.get(id)],zone=rendu.zones.get(id);
  const vus=new Set(voit(c)),k=id+[...vus];
  if(k!==cle||!chaud&&images<=3){
   cle=k;for(const [n,q] of rendu.zones)q.group.visible=tout||n==='portes'||vus.has(n);
   for(const p of portes.values())if(p.cotes)for(const g of p.G)g.visible=p.cotes.some(q=>vus.has(q));
   for(const d of devices.values())d.g.visible=vus.has(d.zone);voiles.objet.visible=vus.has('quaio')||vus.has('quaie');arcs&&(arcs.visible=vus.has('centre'));
  }
  if(id!==courante){courante=id;scene.environment=zone.env;rendu.reste.setRGB(...(c.ciel?[.42,.43,.50]:[.52,.53,.57]));}
  const [sx,sy,sz,tint,force]=c.sol,pas=zoneSuivie?borne((now-teinteAt)/420):1,l=66/Math.hypot(sx,sy,sz);teinteAt=now;zoneSuivie=id;
  scene.environmentIntensity=zone.KE*(c.ciel?1.2:1);
  DIR.lerp(VISE.set(sx*l,sy*l,sz*l),pas);sun.position.copy(DIR);TEINTE.setHex(tint);if(alarme>0)TEINTE.lerp(ROUGE,Math.min(.75,alarme));sun.color.lerp(TEINTE,pas);sun.intensity+=(force-sun.intensity)*pas;
  ambiance.intensity+=((c.ciel?.55:.6)-ambiance.intensity)*pas;
  return id;
 }
 function bouger(dt){
  for(const p of portes.values()){
   if(p.f!==p.cible)p.f=p.cible>p.f?Math.min(1,p.f+dt/p.duree):Math.max(0,p.f-dt/p.duree);
   if(p.f===p.mis)continue;p.mis=p.f;const e=p.f*p.f*(3-2*p.f)*p.course;
   p.G.forEach((g,i)=>{g.position[p.axe]=(i?1:-1)*e;g.updateMatrixWorld(true);});
  }
 }
 function update(t,dt,oeil,joueur){
  const vue=joueur||oeil.position;alarme=Math.max(0,alarme-dt*.22);bouger(dt);const zone=suivre(vue.x,vue.z,performance.now()),zoneNom=zone==='superv'?'supervision':zone;
  pluie.suivre(oeil.position,t);gardes?.update(t,oeil.position);cameras?.update(t,oeil.position);carte?.update(t,zoneNom);arcs?.update?.(t,oeil.position);
  // Le cœur respire ; une fois ses ordres lus, il ne garde qu'une braise.
  const f=rendu.zones.get('centre');if(f?.group.visible)f.force.value=coeur*(.94+.06*Math.sin(t*1.7)+(alarme>0?.18*Math.sin(t*17)*alarme:0));
  for(const d of devices.values()){if(!d.g.visible)continue;d.control?.setState(d.done,{available:d.available,dt});d.station?.setState(d.done,d.available);}
 }
 function markDone(id,on=true){
  const d=devices.get(id);if(d)d.done=!!on;
  if(id==='noeud')coeur=on?.45:1;
  if(id==='surveillance'){hors=!!on;for(const o of ecrans){o.userData.clair??=o.material.color.r;o.material.color.setScalar(on?.03:o.userData.clair);}cameras?.setOffline(hors);gardes?.setOffline(hors);}
 }
 function setDoor(id,on){const p=portes.get(id);if(p)p.cible=on?1:0;}
 // Portillons des tours : leur position vient des collisions (m08-watch-stairs.js).
 function updateWatchAccess(etats){for(const {id,z} of etats){const a=QUAY_WATCH_ACCESS.find(q=>q.door.id===id),g=rendu.zones.get('portes')?.pieces.get(id);if(!g||!a)continue;const v=z-a.door.z;if(g.position.z!==v){g.position.z=v;g.updateMatrixWorld(true);}}}
 return {root,sun,travaux,charger,pret:id=>pretes.has(id),finir,prechauffer,zones:rendu.zones,update,setDoor,markDone,updateWatchAccess,
  adapt(){alarme=1;},setAvailable(liste){const s=new Set(liste);for(const [id,d] of devices)d.available=s.has(id);},
  stepGuardDefense(dt,t,ctx){gardes?.stepDefense(dt,t,ctx);},setGuardView(v){gardes?.setView(v);},guardBodies:()=>gardes?.bodies()??[],guardHitbox:(a,b,max)=>gardes?.hitbox(a,b,max),
  neutralizeGuard:(hit,bullet,time,random)=>gardes?.impact(hit,bullet,time,random),collectNeutralizedGuardParts:parts=>gardes?.collectNeutralized(parts)??0,
  guardLootNear:(p,blocked,parts)=>gardes?.near(p,blocked,parts),collectGuardParts:(id,parts)=>gardes?.collect(id,parts),resetGuards(){gardes?.reset();},
  get zone(){return courante;},
  dispose(){gardes?.dispose();cameras?.dispose();carte?.dispose();arcs?.dispose?.();pluie.dispose();voiles.dispose();for(const m of Object.values(M))m.dispose();rendu.dispose();},
  stats:()=>({blender:1,zone:courante,zones:pretes.size,triangles,visibles:[...rendu.zones].filter(([,q])=>q.group.visible).map(([n])=>n),portes:Object.fromEntries([...portes].map(([id,p])=>[id,+p.f.toFixed(2)])),coeur,horsLigne:hors,gardes:gardes?.stats?.(),cameras:cameras?.stats?.(),astc:rendu.astc})};
}
