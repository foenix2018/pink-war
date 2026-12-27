// Chapitre 3, « Le Convoi des Absents » : assemble les zones calculées dans Blender (m18-rendu.js), la nuit de Vesper,
// les portes, le barrage, la bretelle qui tombe, le train sanitaire, les bras de l'usine et la lumière qui suit les personnages.
import {createM18Rendu} from './m18-rendu.js';
import {createM03FactoryMotion} from './m03-factory-motion.js';
import {WINCH_ORIGIN,TRAILER_SOCKET,TRAILER_DRAG} from './m03-winch-line.js?v=2';
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages ; `voit` : zones visibles d'ici ;
// `ciel` : à l'air libre ; `courant` : réseau électrique dont dépend la lumière vive de la zone.
export const M03_ZONES=Object.freeze([
 {id:'aveN',nom:'Avenue des Secours',sol:[-.4,1,.35,0xc9d2f2,.95],ciel:true,voit:['aveN','aveS','annexe','atelier','voie','ville']},
 {id:'annexe',nom:'Annexe médicale',sol:[.25,1,.3,0xeaf4ee,1.0],courant:'annexe',voit:['annexe','aveN','aveS','ville']},
 {id:'atelier',nom:'Atelier technique',sol:[-.25,1,.35,0xffe2bd,1.0],voit:['atelier','aveN','cour','ville']},
 {id:'depot',nom:'Dépôt logistique',sol:[.3,1,-.25,0xffe0ba,.9],voit:['depot','aveN','aveS','cour','ville']},
 {id:'cour',nom:'Cour de rétention',sol:[.3,1,.4,0xf2d9c4,.95],ciel:true,voit:['cour','atelier','depot','ville']},
 {id:'aveS',nom:'Viaduc et barrage 03',sol:[-.35,1,.4,0xd6d0ee,.95],ciel:true,voit:['aveS','aveN','annexe','depot','poste','usine','voie','echangeur','ville']},
 {id:'poste',nom:'Poste de transformation',sol:[.35,1,.25,0xffdcae,.95],voit:['poste','aveS','aveN','voie','ville']},
 {id:'usine',nom:'Usine du Directoire',sol:[.2,1,.35,0xe6eefc,1.0],courant:'usine',voit:['usine','aveS','voie','ville']},
 {id:'voie',nom:'Voie des évacués',sol:[.35,1,.3,0xd2d4ea,.95],ciel:true,voit:['voie','aveS','aveN','usine','echangeur','gare','ville']},
 {id:'echangeur',nom:'Échangeur effondré',sol:[.3,1,-.35,0xe4d2dc,.95],ciel:true,voit:['echangeur','voie','aveS','gare','ville']},
 {id:'gare',nom:'Gare du train sanitaire',sol:[-.2,1,.3,0xf2efe2,1.05],voit:['gare','echangeur','voie','ville']},
]);
const RANG=new Map(M03_ZONES.map((z,i)=>[z.id,i]));
// Zone où se trouve un point du parcours. Les seuils sont ceux des portes et des passages visibles.
export function m03ZoneAt(x,z){
 if(z>-26.05&&z<-13.2){
  if(x<-11)return 'annexe';
  if(x>31.35)return 'cour';
  if(x>11.05)return 'atelier';
 }
 if(x>11.05&&z<=-26.05&&z>-38.2)return x<39.4?'depot':'cour';
 if(z>-39)return 'aveN';
 if(x<-12.2&&z>-77&&z<-65.4)return 'poste';
 if(x<-11.05&&z<-80.9&&z>-93.3)return 'usine';
 if(z>-88)return 'aveS';
 if(z>-122.6)return 'voie';
 return z>-165?'echangeur':'gare';
}
// Pièces mobiles, cuites avec leur zone.
export const M03_PIECES=Object.freeze({
 cellule:[['cour','porteR1'],['cour','porteR2']],barriere:[['aveS','brasG'],['aveS','brasD']],
 bretelle:[['echangeur','bretelle']],gravats:[['echangeur','gravats']],remorque:[['echangeur','remorque']],
 train:[['gare','train']],rampe:[['gare','rampe']]});
// Objets emportés par le joueur.
export const M03_OBJETS=Object.freeze({kit:['annexe','kit'],verin:['atelier','verin'],cellules:['depot','cellules']});
export const PORTE=2.08,BRAS=1.466,CHUTE=-1.326,GRAVATS=.82;
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),vers=(a,b,k,dt)=>{const v=a+(b-a)*(1-Math.exp(-k*dt));return Math.abs(v-b)<.0004?b:v;};
// Bruine : traits fins tirés dans une boîte qui accompagne la caméra ; aucun dans les salles.
function bruine(T,compact){
 const n=compact?260:560,p=new Float32Array(n*6),q=new Float32Array(n*2);
 let s=11;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<n;i++){const x=r(),y=r(),z=r();p.set([x,y,z,x,y,z],i*6);q.set([0,1],i*2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('bout',new T.BufferAttribute(q,1));
 const u={t:{value:0},oeil:{value:new T.Vector3()}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute float bout;uniform float t;uniform vec3 oeil;varying float vA;
void main(){vec3 b=vec3(18.0,11.0,18.0);vec3 q=position*b;q.y-=t*(11.0+position.x*4.0);q.x+=t*.7;vec3 o=oeil-b*.5;q=mod(q-o,b)+o;
float h=.10+position.z*.16;q.y+=bout*h;q.x-=bout*h*.06;vec4 v=viewMatrix*vec4(q,1.0);float d=-v.z;vA=smoothstep(.6,2.0,d)*(1.0-smoothstep(5.5,9.0,d))*step(.02,q.y)*(.35+.65*position.x);gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying float vA;void main(){gl_FragColor=vec4(.70,.74,.88,vA*.22);}`});
 const o=new T.LineSegments(g,m);o.name='Chapitre 3 / bruine';o.frustumCulled=false;o.visible=false;o.raycast=()=>{};Object.assign(o.userData,{noWorldShadow:true,noCeilingCollision:true,noProjectileContact:true});
 return {objet:o,suivre(oeil,temps){u.t.value=temps%600;u.oeil.value.copy(oeil);}};
}
// Même interface que l'ancien décor du chapitre (m03-reconstruction-art.js) : la page et la mission n'ont pas à connaître Blender.
export function createM03Decor(T,scene,{compact=false,renderer=null,economie=false,ambulance}={}){
 const root=new T.Group();root.name='Chapitre 3 / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'m03',renderer,economie,fusion:compact}),pluie=bruine(T,compact);scene.add(pluie.objet);
 const rig=new T.Group();rig.name='Ambulance d’Inès';if(ambulance)rig.add(ambulance);scene.add(rig);
 // La lumière du décor est calculée dans Blender ; ces deux lampes n'éclairent que les personnages, les armes, l'ambulance et les objets mobiles.
 const ambiance=new T.HemisphereLight(0xdfe4f4,0x474049,.58);scene.add(ambiance);
 const sun=new T.DirectionalLight(0xc9d2f2,.95);sun.position.set(-24,60,21);scene.add(sun);
 scene.background=new T.Color(0x10131f);scene.fog=new T.FogExp2(0x1d2133,.0050);
 const travaux=[{id:'ville',nom:'Vesper sous couvre-feu'},...M03_ZONES],pretes=new Set(),pieces=new Map(),pris=new Set();
 const power={annexe:false,viaduc:false,usine:true},movable={cellule:false,barriere:false,remorque:false},niveau={annexe:0,usine:1};
 const etat={porte:0,bras:0,hale:0,chute:0,depart:0,final:false};
 let courante=null,images=0,chaud=false,usine=null,cable=null,zoneSuivie=null,teinteAt=0,triangles=0;
 async function charger(id){
  if(pretes.has(id))return;
  // Un premier essai interrompu ne doit pas laisser un décor à moitié monté.
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  triangles+=(await rendu.zone(id)).triangles;pretes.add(id);
 }
 const trouver=(zone,piece)=>{const g=rendu.zones.get(zone)?.pieces.get(piece);if(!g)throw Error(`Pièce mobile absente : ${zone} / ${piece}`);return g;};
 // Pièce qui tourne autour d'un axe réel : ses sommets, cuits en coordonnées du monde, sont ramenés à ce pivot.
 const pivoter=(g,x,y,z)=>{g.position.set(x,y,z);for(const m of g.children){m.position.x-=x;m.position.y-=y;m.position.z-=z;}g.updateMatrixWorld(true);return g;};
 // À appeler quand toutes les zones sont là : ciel, portes, machines, câble du treuil.
 async function finir(){
  await rendu.poserCiel(scene,{fichier:compact?'ciel-m':'ciel',intensite:.62,dossier:'m02'});
  for(const [nom,liste] of [...Object.entries(M03_PIECES),...Object.entries(M03_OBJETS).map(([n,p])=>[n,[p]])])pieces.set(nom,liste.map(([z,p])=>trouver(z,p)));
  pieces.get('barriere').forEach((g,i)=>pivoter(g,(i?1:-1)*7.26,1.16,-77.32));
  pivoter(pieces.get('bretelle')[0],-7.1,10.89,-137.83);pivoter(pieces.get('rampe')[0],-5.35,1.135,-172.89);
  pieces.get('gravats')[0].visible=false;
  // Usine : les bras, la navette et l'étincelle gardent leur cinématique d'origine.
  for(const [nom,g] of rendu.zones.get('usine').pieces)if(nom.startsWith('PW_Factory'))g.userData.name=nom;
  usine=createM03FactoryMotion(T,rendu.zones.get('usine').group);
  for(const n of ['ferme','ouvert'])pieces.set(n,[trouver('cour',n)]);
 // Câble du treuil, tendu entre le tambour et l'anneau de la remorque.
  const m=new T.MeshStandardMaterial({color:0x3a3d42,roughness:.5,metalness:.8});cable=new T.Mesh(new T.CylinderGeometry(.014,.014,1,7,1),m);
  cable.name='Échangeur / câble du treuil';cable.raycast=()=>{};cable.userData.noProjectileContact=cable.userData.noWorldShadow=true;rendu.zones.get('echangeur').group.add(cable);tendre(0,false);
  for(const [id,n] of Object.entries(niveau))rendu.zones.get(id).force.value=n;
 }
 const A=new T.Vector3(...WINCH_ORIGIN),B=new T.Vector3(),D=new T.Vector3(),HAUT=new T.Vector3(0,1,0);
 function tendre(t,attache=true){if(attache){B.set(...TRAILER_SOCKET);B.x-=TRAILER_DRAG*t;}else B.set(WINCH_ORIGIN[0]+.65,WINCH_ORIGIN[1],WINCH_ORIGIN[2]);D.subVectors(B,A);const l=Math.max(.01,D.length());cable.scale.set(1,l,1);cable.position.lerpVectors(A,B,.5);cable.quaternion.setFromUnitVectors(HAUT,D.divideScalar(l));cable.updateMatrixWorld(true);}
 const placer=(g,axe,v)=>{if(g.position[axe]===v)return;g.position[axe]=v;g.updateMatrixWorld(true);},tourner=(g,axe,v)=>{if(g.rotation[axe]===v)return;g.rotation[axe]=v;g.updateMatrixWorld(true);};
 const prechauffer=async options=>{chaud=await rendu.prechauffer({scene,...options});courante=null;return chaud;};
 const DIR=new T.Vector3(),VISE=new T.Vector3(),TEINTE=new T.Color();DIR.copy(sun.position);
 const eclairage=c=>c.courant?.22+.78*niveau[c.courant]:1;
 // Le décor suit le joueur de zone en zone ; la lampe des personnages passe d'un éclairage à l'autre en douceur.
 function suivre(x,z,now){
  const id=m03ZoneAt(x,z),tout=!chaud&&images++<2,c=M03_ZONES[RANG.get(id)],zone=rendu.zones.get(id);
  if(id!==courante||!chaud&&images<=3){
   courante=id;for(const [n,q] of rendu.zones)q.group.visible=tout||c.voit.includes(n);
   scene.environment=zone.env;rendu.reste.setRGB(...(c.ciel?[.42,.42,.50]:[.55,.55,.57]));pluie.objet.visible=!!c.ciel;
  }
  const part=eclairage(c),[sx,sy,sz,tint,force]=c.sol,pas=zoneSuivie?borne((now-teinteAt)/420):1,l=66/Math.hypot(sx,sy,sz);teinteAt=now;zoneSuivie=id;
  scene.environmentIntensity=zone.KE*(c.ciel?1.2:1)*(.3+.7*part);
  DIR.lerp(VISE.set(sx*l,sy*l,sz*l),pas);sun.position.copy(DIR);sun.color.lerp(TEINTE.setHex(tint),pas);sun.intensity+=(force*part-sun.intensity)*pas;
  ambiance.intensity+=((c.ciel?.55:.62)*(.35+.65*part)-ambiance.intensity)*pas;
  return c;
 }
 // Voyant du pupitre de chaîne : rose en marche, orange à l'arrêt.
 function setPower(zone,on){
  if(zone in power)power[zone]=!!on;if(zone!=='usine')return;usine?.setPower(!!on);
  for(const o of rendu.zones.get('usine')?.pieces.get('PW_FactoryStopLens')?.children||[])o.material.color.setRGB(...(on?[1,1,1]:[1.1,.9,.05]));
 }
 const setMovable=(id,on)=>{if(id in movable)movable[id]=!!on;};
 function markDone(id,on=true){if(!M03_OBJETS[id])return;if(on)pris.add(id);else pris.delete(id);for(const g of pieces.get(id)||[])g.visible=!on;}
 function update(temps,dt,oeil,joueur,{van,hold,attached=false,winchAttached=false,departure=false}={}){
  const vue=joueur||oeil.position;suivre(vue.x,vue.z,performance.now());pluie.suivre(oeil.position,temps);
  // Le courant : les néons montent en une demi-seconde, l'usine s'éteint plus vite qu'elle ne démarre.
  for(const id of ['annexe','usine']){const v=vers(niveau[id],+power[id],power[id]?5:9,dt);if(v!==niveau[id]){niveau[id]=v;rendu.zones.get(id).force.value=v;}}
  if(rendu.zones.get('usine').group.visible)usine?.update(dt,vue.x,vue.z);
  etat.porte=vers(etat.porte,+movable.cellule,8,dt);pieces.get('cellule').forEach((g,i)=>placer(g,'z',(i?1:-1)*PORTE*etat.porte));
  const libre=etat.porte>.95;pieces.get('ferme')[0].visible=!libre;pieces.get('ouvert')[0].visible=libre;
  etat.bras=vers(etat.bras,+movable.barriere,5,dt);pieces.get('barriere').forEach((g,i)=>tourner(g,'z',(i?-1:1)*BRAS*etat.bras));
  const charge=hold?.name==='arrimage'?borne(1-hold.remaining/hold.total):attached?1:0;
  if(departure){etat.depart=Math.min(1,etat.depart+dt*.11);etat.final=true;}else if(etat.final){etat.final=false;etat.depart=0;}
  const hale=vers(etat.hale,hold?.name==='treuil'?borne(1-hold.remaining/hold.total):+movable.remorque,7,dt);
  const attache=winchAttached||movable.remorque;
  if(hale!==etat.hale||attache!==etat.attache){etat.hale=hale;etat.attache=attache;placer(pieces.get('remorque')[0],'x',-TRAILER_DRAG*hale);tendre(hale,attache);}
  // La bretelle cède : elle part lentement, accélère, puis se pose sur ses gravats.
  etat.chute=movable.remorque?Math.min(1,etat.chute+dt/GRAVATS*.55):0;const f=etat.chute*etat.chute*etat.chute;
  tourner(pieces.get('bretelle')[0],'z',CHUTE*f);const g=pieces.get('gravats')[0],tombe=etat.chute>.93;if(g.visible!==tombe)g.visible=tombe;
  const recul=24*etat.depart*etat.depart;placer(pieces.get('train')[0],'z',-recul);tourner(pieces.get('rampe')[0],'x',-.314*Math.min(1,etat.depart*3));
  if(van){
   if(charge>0){
    const y=159.14+19.91*charge,haut=v=>.016+1.119*borne((v-164)/8.89),avant=haut(y+1.8),arriere=haut(y-1.8);
    rig.position.set(-5.35,(avant+arriere)*.5+.008,-y-recul);rig.rotation.set(Math.atan2(avant-arriere,3.6),0,0);
   }else{rig.position.set(van.x,0,van.z);rig.rotation.set(0,van.yaw,0);}
  }
 }
 return {root,sun,travaux,charger,pret:id=>pretes.has(id),finir,prechauffer,zones:rendu.zones,update,setPower,markDone,setMovable,setAvailable(){},openPortal(){},applyDeferredSurfaces(){},build(){},
  // Reprise après la chute : la bretelle est déjà au sol.
  collapse:{trigger(){},restore(tombee){movable.remorque=!!tombee;etat.chute=etat.hale=+!!tombee;if(pieces.size){placer(pieces.get('remorque')[0],'x',-TRAILER_DRAG*etat.hale);tendre(etat.hale,!!tombee);}},dispose(){rendu.dispose();}},
  dispose:rendu.dispose,get zone(){return courante;},
  stats:()=>({blender:1,zone:courante,zones:pretes.size,triangles,power:{...power},movable:{...movable},niveau:{...niveau},...etat,factory:usine?.stats?.(),pris:[...pris]})};
}
