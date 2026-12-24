import {DOTO_CANVAS} from './doto-canvas.js';

// Point de guidage dans la scène (demande du 24 décembre 2026 : « j'ai pas un point pour me guider où aller »).
// Le HUD publie chaque image l'étape à rejoindre (celle de la flèche de mission) ; un repère lumineux s'y pose : chevron
// flottant, trait de lumière jusqu'au sol, marque au sol, distance. En casque, où le HUD de l'écran n'existe pas, il porte
// aussi le nom de l'objectif et la barre du casque montre la direction. Aucun calcul de chemin ici.
const VEILLE=900,PRES=1.5;
// Teinte de l'interface, plus soutenue : le repère doit se lire sur un ciel clair comme dans un couloir sombre.
const VERT='#46e28a';
const VIF={'#ef91b4':'#ff6fab','#f58cbb':'#ff6fab','#80baff':'#4fa6ff'};
let lireMonde=null,cible=null,publie=-Infinity,repere=null;
const fini=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const maintenant=()=>globalThis.performance?.now?.()??Date.now();

// Point du chemin posé devant le joueur : il glisse le long du trajet au lieu de sauter d'un angle à l'autre.
export function pointSurChemin(joueur,chemin,avance=3.4){
  if(!fini(joueur)||!chemin?.length)return null;
  // Le trajet n'est pas recalculé à chaque image : on repart du tronçon où se trouve le joueur, jamais d'un point déjà passé.
  let debut=0,ecart=Infinity;
  for(let k=0;k+1<chemin.length;k++){
    const u=chemin[k],v=chemin[k+1],dx=v.x-u.x,dz=v.z-u.z,l=dx*dx+dz*dz,f=l?Math.max(0,Math.min(1,((joueur.x-u.x)*dx+(joueur.z-u.z)*dz)/l)):1,e=Math.hypot(u.x+dx*f-joueur.x,u.z+dz*f-joueur.z);
    if(e<=ecart+1e-6){ecart=e;debut=k===0&&f===0&&e>.6?0:k+1;}
  }
  let a=joueur,reste=avance;
  for(let i=debut;i<chemin.length;i++){
    const b=chemin[i],d=Math.hypot(b.x-a.x,b.z-a.z);
    if(i===debut&&d>=reste)return {x:b.x,z:b.z,y:b.y};       // le premier angle est encore loin : le repère y reste
    if(d>=reste){const f=reste/d;return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:b.y};}
    reste-=d;a=b;
  }
  return {x:a.x,z:a.z,y:a.y};
}
export const angleVers=(joueur,point,cap)=>{const v=Math.atan2(-(point.x-joueur.x),-(point.z-joueur.z));return -Math.atan2(Math.sin(v-cap),Math.cos(v-cap));};

// Le niveau donne sa scène, sa caméra et son joueur ; `getWorld` est celui de la mission (mission-xr.js).
// Un niveau qui l'a déjà donnée lui-même (1 et 2 : joueur sans partie en cours) garde la sienne.
export function bindGuideWorld(getWorld,{defaut=false}={}){if(!defaut||!lireMonde)lireMonde=getWorld;}
export function publishGuide(guidance){
  cible=fini(guidance?.at)?{at:guidance.at,chemin:guidance.chemin||null,titre:guidance.title||'',route:guidance.route||''}:null;publie=maintenant();
  poser();
}
export function guideTarget(joueur){
  if(!cible||maintenant()-publie>VEILLE)return null;
  const p=(cible.chemin&&pointSurChemin(joueur,cible.chemin))||cible.at;
  return {x:p.x,z:p.z,y:p.y,titre:cible.titre,distance:/(\d+)\s*m\s*$/.exec(cible.route)?.[1]??''};
}

function dessinChevron(couleur){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  g.translate(128,118);g.lineJoin='round';
  const halo=g.createRadialGradient(0,0,20,0,0,118);halo.addColorStop(0,couleur+'55');halo.addColorStop(1,couleur+'00');g.fillStyle=halo;g.fillRect(-128,-118,256,256);
  const hexa=(r,b)=>{g.beginPath();g.moveTo(0,-r);g.lineTo(r*.78,-r*.42);g.lineTo(r*.78,r*.30);g.lineTo(0,b);g.lineTo(-r*.78,r*.30);g.lineTo(-r*.78,-r*.42);g.closePath();};
  hexa(88,110);g.fillStyle='#070b12e6';g.fill();
  const fond=g.createLinearGradient(0,-78,0,96);fond.addColorStop(0,couleur);fond.addColorStop(1,couleur+'88');hexa(78,98);g.fillStyle=fond;g.fill();
  hexa(78,98);g.lineWidth=6;g.strokeStyle='#ffffff';g.stroke();
  for(const [y,a] of [[-26,'99'],[10,'ff']]){g.beginPath();g.moveTo(-32,y-14);g.lineTo(0,y+18);g.lineTo(32,y-14);g.lineCap='round';g.lineWidth=22;g.strokeStyle='#070b12'+(a==='ff'?'cc':'66');g.stroke();g.lineWidth=13;g.strokeStyle='#ffffff'+a;g.stroke();}
  return c;
}
function dessinSol(couleur){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  const lueur=g.createRadialGradient(0,0,6,0,0,124);lueur.addColorStop(0,couleur+'cc');lueur.addColorStop(.28,couleur+'44');lueur.addColorStop(1,couleur+'00');g.fillStyle=lueur;g.fillRect(-128,-128,256,256);
  g.lineCap='round';
  for(let k=0;k<4;k++){g.save();g.rotate(k*Math.PI/2);g.beginPath();g.arc(0,0,88,-.55,.55);g.lineWidth=7;g.strokeStyle='#ffffffdd';g.stroke();
    g.beginPath();g.moveTo(68,-13);g.lineTo(54,0);g.lineTo(68,13);g.lineWidth=6;g.strokeStyle=couleur;g.stroke();g.restore();}
  return c;
}
function dessinTrait(couleur){
  const c=document.createElement('canvas');c.width=32;c.height=256;const g=c.getContext('2d');
  for(let x=0;x<32;x++){const a=Math.max(0,1-Math.abs(x-15.5)/15.5)**2;const v=g.createLinearGradient(0,0,0,256);v.addColorStop(0,'#ffffff');v.addColorStop(.25,couleur);v.addColorStop(1,couleur);g.globalAlpha=a;g.fillStyle=v;g.fillRect(x,0,1,256);}
  return c;
}
function creer(w){
  const {T,scene}=w,accent=w.accent||'#ef91b4',couleur=VIF[accent]||accent,racine=new T.Group(),jetables=[];racine.name='Point de guidage';racine.userData.guidage=true;
  const texture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;jetables.push(t);return t;};
  const plan=(map,opacite,test,ordre)=>{const geometry=new T.PlaneGeometry(1,1),material=new T.MeshBasicMaterial({map,transparent:true,opacity:opacite,depthTest:test,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide}),m=new T.Mesh(geometry,material);
    m.renderOrder=ordre;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.guidage=true;m.userData.opacite=opacite;jetables.push(geometry,material);racine.add(m);return m;};
  const glyphe=texture(dessinChevron(couleur)),toile=document.createElement('canvas');toile.width=512;toile.height=128;const etiquette=texture(toile);
  // Le chevron reste lisible à travers un mur (plus pâle) ; la marque au sol et le trait, eux, sont dans le décor.
  const r={T,scene,accent,couleur,racine,voile:plan(glyphe,.74,false,70),chevron:plan(glyphe,.96,true,71),texte:plan(etiquette,.95,false,72),trait:plan(texture(dessinTrait(couleur)),.5,true,69),sol:plan(texture(dessinSol(couleur)),.85,true,68),etiquette,toile,ecrit:null,apparu:0,pose:null,
    liberer(){racine.removeFromParent();for(const x of jetables)x.dispose();}};
  r.sol.rotation.x=-Math.PI/2;r.sol.material.polygonOffset=true;r.sol.material.polygonOffsetFactor=-6;r.sol.material.polygonOffsetUnits=-6;
  scene.add(racine);return r;
}
function ecrire(r,titre,distance){
  const cle=titre+'|'+distance;if(r.ecrit===cle)return;r.ecrit=cle;
  const g=r.toile.getContext('2d');g.clearRect(0,0,512,128);g.textAlign='center';g.lineJoin='round';
  const ligne=(texte,y,police,remplissage)=>{g.font=police;g.lineWidth=9;g.strokeStyle='#060b12dd';g.strokeText(texte,256,y,500);g.fillStyle=remplissage;g.fillText(texte,256,y,500);};
  if(distance!=='')ligne(distance+' m',titre?56:92,'bold '+(titre?58:92)+'px '+DOTO_CANVAS,'#ffffff');
  if(titre)ligne(titre,108,'700 38px system-ui',r.couleur);
  r.etiquette.needsUpdate=true;
}
let oeil=null,arrive=false;
function poser(){
  const w=lireMonde?.();if(!w?.T||!w.scene||!w.camera||typeof document==='undefined')return;
  const joueur=w.game?.player,but=joueur&&guideTarget(joueur);
  if(!but){if(repere)repere.racine.visible=false;return;}
  // Arrivé au point : le repère passe au vert (avec une marge pour ne pas clignoter à la limite).
  const ecart=Math.hypot(but.x-joueur.x,but.z-joueur.z);
  arrive=arrive?ecart<=5:ecart<=3;
  const accent=arrive?VERT:w.accent||'#ef91b4';
  if(!repere||repere.scene!==w.scene||repere.accent!==accent){repere?.liberer();repere=creer({...w,T:w.T,scene:w.scene,accent});}
  const r=repere,t=maintenant()/1000,casque=!!w.renderer?.xr?.isPresenting;
  oeil||=new w.T.Vector3();w.camera.getWorldPosition(oeil);
  const base=Number.isFinite(but.y)?but.y:(w.playerElevation?.()??joueur.elevation)||0,d=Math.hypot(but.x-oeil.x,but.z-oeil.z);
  if(!r.pose||Math.hypot(r.pose.x-but.x,r.pose.z-but.z)>1.2)r.apparu=t;
  r.pose={x:but.x,z:but.z};r.racine.visible=true;
  const entree=Math.min(1,(t-r.apparu)/.28),proche=Math.max(0,Math.min(1,(d-PRES)/1.2)),taille=Math.max(.42,Math.min(9,d*.13)),
    // Au pied d'un escalier, le but est dix mètres plus haut : le repère reste dans le champ, à la bonne direction, sous le bandeau du HUD.
    haut=hauteurVisible(base+1.95+taille*.62,oeil.y,d)+Math.sin(t*2.2)*.03*taille,face=Math.atan2(oeil.x-but.x,oeil.z-but.z);
  for(const m of [r.voile,r.chevron]){m.position.set(but.x,haut,but.z);m.rotation.set(0,face,0);m.scale.setScalar(taille);m.material.opacity=m.userData.opacite*entree*proche;}
  const large=taille*(casque?3.2:2.5);r.texte.position.set(but.x,haut+taille*.78,but.z);r.texte.rotation.set(0,face,0);r.texte.scale.set(large,large/4,1);r.texte.material.opacity=.95*entree*proche;
  const bas=haut-taille*.42;r.trait.position.set(but.x,(base+bas)/2,but.z);r.trait.rotation.set(0,face,0);r.trait.scale.set(Math.max(.05,d*.009),Math.max(.1,bas-base),1);r.trait.visible=bas>base+.1;r.trait.material.opacity=.5*entree*proche;
  const souffle=1+Math.sin(t*3)*.05;r.sol.visible=haut>base+.6;r.sol.position.set(but.x,base+.07,but.z);r.sol.scale.setScalar((1.2+Math.min(3,d*.045))*souffle);r.sol.material.opacity=.85*entree;
  ecrire(r,casque?but.titre:'',but.distance);
}
// Hauteur ramenée dans une bande d'environ 9° au-dessus et 15° au-dessous de l'horizon du joueur.
export const hauteurVisible=(haut,oeil,d)=>Math.max(oeil-d*.27,Math.min(oeil+d*.16,haut));
// Un niveau qui cesse de publier (lecture, cinématique, pause) ne garde pas un repère périmé.
export function tickGuide(){if(cible&&maintenant()-publie>VEILLE)cible=null;if(repere&&!cible)repere.racine.visible=false;}
export const guideSnapshot=()=>({cible:cible&&{...cible.at,titre:cible.titre,route:cible.route},visible:!!repere?.racine.visible,pose:repere?.pose||null});
if(typeof document!=='undefined'){globalThis.setInterval?.(tickGuide,400)?.unref?.();if(typeof window!=='undefined')window.__PW_GUIDE=guideSnapshot;}
