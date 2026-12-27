import {campaignArchitecture} from './m19-architecture-v2.js';
// Chapitre 19 : intérieur de la citadelle, neuf salles modelées et éclairées dans Blender (tools/blender/citadelle).
// Même interface que les anciens constructeurs (m19bis-*-art.js) : la page et la mission n'ont pas à connaître Blender.
// Ce module ne garde que ce qui vit : vantaux, bras, cabine, écrans, métal en fusion, eau, étincelles, robots.
import {createM18Rendu} from './m18-rendu.js?v=optique-1';
import {bevelBox} from './geo.js';
import {makeFlowGeometry,forgeSurfaceMaterials} from './m19bis-forge-flow.js';
import {buildForgeCarriers} from './m19bis-forge-carriers.js';
import {forgeControlState} from './m19bis-forge-control-art.js';
import {FORGE_FLOOR,VATS} from './m19bis-forge-plan.js';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {basinWaterGeometry,forgeBasinFoam} from './m19bis-basin-water.js';
import {paintSpillFilm} from './m19bis-basin-spill-finish.js';
import {attachBasinRotors} from './m19bis-basin-turbines.js';
import {installBasinValve} from './m19bis-basin-valve-art.js';
import {BASIN_DECK_Y,BASIN_VALVE,BASIN_GATE,WATER_Y,TURBINES,SPILLS} from './m19bis-basin-plan.js';
import {TUNNEL_GATE,TUNNEL_Y} from './m19bis-tunnel-plan.js';
import {approvedRec04Vertices} from './rec04-approved-mesh.js';
import {buildCampaignRecMesh} from './campaign-rec-mesh.js';
import {LIFT_LOW,SHAFT} from './m19bis-lift-plan.js';
import {archiveDisplayState} from './m19bis-data-console.js';
import {DATA_CONTROL,DATA_CORE,DATA_OUT,DATA_RACKS,DATA_Y,DATA_Z} from './m19bis-data-plan.js';
import {DATA_DISPLAY_BAYS,dataDisplayMount} from './m19bis-cathedral-finish.js';
import {createCompanionModel} from './companion-model.js';
import {factoryConsoleStatus} from './m19bis-factory-controls.js';
import {FACTORY_GATE,SLEEPERS} from './m19bis-factory-plan.js';
import {inspectionTrolleySites} from './m19bis-factory-modern-finish.js?v=m19-modernisation-16';
import {createEnemyFactory} from './enemies.js';
import {thresholdConsoleSignal} from './m19bis-threshold-control.js';
import {THRESHOLD} from './m19bis-threshold-plan.js';
import {hallExitSignal} from './m19bis-hall-exit.js';
import {HALL_ACTORS} from './m19bis-sentinel-plan.js';
import {createOrdreProjection} from './m19-projection.js?v=m19-visage-face';
import {ordreJournalReadout,ordreRelayReadout} from './m19bis-ordre-art.js?v=m19-modernisation-19';
import {ORDRE_ROOM} from './m19bis-ordre-plan.js';

// Pivots relevés sur le modèle (zones/*.py, table « mob »).
const MOB={forge:[{n:'robot0',axe:[0.2085,0.0,0.978],p0:[31.0,-7.89,-204.4],p1:[31.0,-7.07,-204.4],p2:[30.0828,-4.9699,-204.2045],pointe:[27.6686,-5.5807,-203.6899]},{n:'robot1',axe:[0.2085,0.0,0.978],p0:[31.0,-7.89,-213.35],p1:[31.0,-7.07,-213.35],p2:[30.0828,-4.9699,-213.1545],pointe:[27.6686,-5.5807,-212.6399]},{n:'robot2',axe:[0.2085,0.0,0.978],p0:[31.0,-7.89,-222.3],p1:[31.0,-7.07,-222.3],p2:[30.0828,-4.9699,-222.1045],pointe:[27.6686,-5.5807,-221.5899]},{n:'robot3',axe:[0.2085,0.0,0.978],p0:[31.0,-7.89,-231.25],p1:[31.0,-7.07,-231.25],p2:[30.0828,-4.9699,-231.0545],pointe:[27.6686,-5.5807,-230.5399]}],galeries:[{n:'helice0',pivot:[26.8,5.79,-314.9],axe:'y'},{n:'helice1',pivot:[29.2,5.79,-322.8],axe:'y'},{n:'helice2',pivot:[28.4,5.79,-344.2],axe:'y'},{n:'extracteur0',pivot:[23.23,0.2,-336.0],axe:'x'},{n:'extracteur1',pivot:[23.23,0.2,-339.0],axe:'x'}],cathedrale:[{n:'cristal0',pivot:[107.7,60.44,-344.7]},{n:'cristal1',pivot:[102.8,60.09,-350.5]},{n:'cristal2',pivot:[112.3,58.99,-338.8]},{n:'cristal3',pivot:[112.0,60.49,-350.5]},{n:'cristal4',pivot:[103.0,58.49,-338.4]}],usine:[{n:'soudeur0',axe:[1.0,0.0,0.0],p0:[151.4,47.43,-356.6],p1:[151.4,48.291,-356.6],p2:[151.4,50.5596,-355.7719],pointe:[151.4,49.9183,-353.1801]},{n:'soudeur1',axe:[-1.0,0.0,0.0],p0:[160.7,47.43,-333.15],p1:[160.7,48.291,-333.15],p2:[160.7,50.5596,-333.9781],pointe:[160.7,49.9183,-336.5699]},{n:'soudeur2',axe:[-1.0,0.0,0.0],p0:[177.4,47.43,-332.99],p1:[177.4,48.291,-332.99],p2:[177.4,50.5596,-333.8181],pointe:[177.4,49.9183,-336.4099]},{n:'soudeur3',axe:[1.0,0.0,0.0],p0:[173.2,47.43,-356.4],p1:[173.2,48.291,-356.4],p2:[173.2,50.5596,-355.5719],pointe:[173.2,49.9183,-352.9801]}]};
const TAU=Math.PI*2,Y=DATA_Y,Z=DATA_Z,R90=Math.PI/2;
const pr=i=>{const n=Math.sin(263.923+i*76.32)*43758.54;return n-Math.floor(n);};
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// Zones dans l'ordre du parcours. `sol` : direction, couleur et force de la lampe des personnages ; `ciel` : ciel visible.
export const CITADELLE_ZONES=Object.freeze([
 {id:'forge',nom:'La Forge',sol:[-24,30,9,0xffc49a,1.5],voute:[0xb9c2d8,0x6b3a22,.75]},
 {id:'bassin',nom:'Bassin de refroidissement',sol:[16,40,14,0xc4d8f4,1.25],voute:[0xb4c8e0,0x27343c,.70]},
 {id:'galeries',nom:'Les Entrailles',sol:[8,40,10,0xd2dcf0,1.05],voute:[0xb4c0d8,0x2b2a33,.62]},
 {id:'ascension',nom:'Le Puits',sol:[14,44,8,0xc6d8ff,1.25],voute:[0xb8c4e6,0x3a2a3c,.68]},
 {id:'cathedrale',nom:'La Cathédrale numérique',sol:[18,40,8,0xe6c8ee,1.25],voute:[0xc6b8e4,0x3a2436,.72]},
 {id:'usine',nom:'La Naissance des machines',sol:[-12,42,10,0xdfe4f6,1.30],voute:[0xb8c4dc,0x33303a,.68]},
 {id:'seuil',nom:'Le Dernier seuil',ciel:true,sol:[-30,34,-26,0xffb49a,1.7],voute:[0xb09ccc,0x40303a,.90]},
 {id:'hall',nom:'Le Hall des sentinelles',sol:[-10,42,9,0xd8dff6,1.25],voute:[0xb4bedc,0x34303a,.68]},
 {id:'ordre',nom:'La Salle d’ORDRE',sol:[26,34,6,0xffb2b0,1.25],voute:[0xb8bcd8,0x40242c,.66]},
].map(Object.freeze));
// Sas d'entrée : dessiné avec la Forge quand l'île et la gare ne sont pas construites.
const SAS=Object.freeze({id:'sas',nom:'Sas d’entrée'});
export const CITADELLE_SAS=Object.freeze([
 {id:'sas-porte',x:12.5,z:-186.75,hx:5.6,hz:.30},{id:'sas-ouest',x:7.0,z:-190.3,hx:.35,hz:3.9},{id:'sas-est',x:18.0,z:-190.3,hx:.35,hz:3.9},
 {id:'sas-armoire',x:17.38,z:-189.9,hx:.33,hz:.66,height:2},{id:'sas-caisses',x:7.75,z:-188.2,hx:.46,hz:.62,height:1.08},
].map(o=>Object.freeze({y:-3.2,height:4.6,kind:'sas',surface:'metal',...o})));
const RANG=new Map(CITADELLE_ZONES.map((z,i)=>[z.id,i]));
import {citadelleZoneAt} from './m19bis-room-location.js';
export {citadelleZoneAt};
// Une salle n'est dessinée derrière une porte que si cette porte laisse voir quelque chose.
export function citadelleVoit(id,portes={}){
 const i=RANG.get(id),v=[id],ouvert=n=>(portes[n]??0)>.004;
 if(id==='forge')v.push('bassin');
 if(id==='bassin'){v.push('forge');if(ouvert('bassin'))v.push('galeries');}
 if(id==='galeries'){if(ouvert('bassin'))v.push('bassin');if(ouvert('galeries'))v.push('ascension');}
 if(id==='ascension'){if(ouvert('galeries'))v.push('galeries');v.push('cathedrale');}
 if(id==='cathedrale')v.push('ascension','usine');
 if(id==='usine'){v.push('cathedrale');if(ouvert('usine'))v.push('seuil');}
 if(id==='seuil'){if(ouvert('usine'))v.push('usine');if(ouvert('seuil'))v.push('hall');}
 if(id==='hall'){if(ouvert('seuil'))v.push('seuil');if(ouvert('hall'))v.push('ordre');}
 if(id==='ordre'&&ouvert('hall'))v.push('hall');
 return i==null?[]:v;
}
// Écrans des pupitres modelés : position du support, cap de la face.
const PUPITRES=Object.freeze({
 forge:[15.62,-3.03,-213.65,-R90],forgeSortie:[15.05,-3.03,-242,-R90],bassinSortie:[29.75,-3.07,-301.2,-R90],
 galeries:[32.55,-3.11,-328.3,-R90],galeriesSortie:[32.75,-3.11,-343.2,0],ascension:[43.37,0,-343.28,Math.PI],ascensionSortie:[64.0,Y,-342.2,Math.PI],
 cathedrale:[92.05,Y,-343.04,-R90],cathedraleSortie:[131.45,Y,-343.16,-R90],usine:[170.45,Y,-343.05,-R90],usineSortie:[196.75,Y,-343.14,-R90],
 seuil:[274.35,Y,-347.88,-R90],seuilSortie:[288.15,Y,-342.98,-R90],hall:[342.15,Y,-341.25,-R90],hallSortie:[351.35,Y,-346.3,-R90],
 ordre:[373.95,Y,-342.02,-R90],ordreJournal:[389.6,Y,-347.8,-R90]});
const VERT='#a6e8cb',AMBRE='#ffc782',BLEU='#a1d9ff',ROSE='#ff9ec4';
const muet=()=>{};
const libre=o=>{o.raycast=muet;Object.assign(o.userData,{noProjectileContact:true,noCeilingCollision:true,noWorldShadow:true});return o;};

export function createCitadelleDecor(T,scene,{low=false,renderer=null,economie=false,sas=false}={}){
 const root=new T.Group();root.name='Chapitre 19 / citadelle Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact:low,dossier:'m19-citadelle',renderer,economie,fusion:low,niveaux:low});
 const vie=new Map(CITADELLE_ZONES.map(({id})=>{const g=new T.Group();g.name='Citadelle / vie / '+id;g.visible=false;scene.add(g);return [id,g];}));
 // La lumière du décor est cuite ; cette lampe et cette voûte n'éclairent que les personnages, les armes et les machines mobiles.
 const lampe=new T.DirectionalLight(0xffffff,0),voute=new T.HemisphereLight(0xffffff,0x303038,0);lampe.position.set(-24,60,21);scene.add(lampe,voute);
 const reduit=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const portes={bassin:0,galeries:0,usine:0,seuil:0,hall:0},pretes=new Set(),armees=new Set(),mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),lum=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const M={coal:mk(0x23262c,.72,.35),iron:mk(0x3b4048,.55,.62),skin:mk(0x555d68,.52,.55),gold:mk(0x8d6236,.55,.55),hotCore:lum(0xff8a30),rose:lum(0xf63999),blue:lum(0x9bd5f7),white:lum(0xfff0e4),steel:mk(0x5a626d,.46,.62),wetSteel:mk(0x4a5560,.30,.62),frost:mk(0x31474f,.42,.45),peint:mk(0x9a6a2c,.6,.3),
  verre:new T.MeshStandardMaterial({color:0x9fc4e6,transparent:true,opacity:.26,roughness:.08,metalness:.1,depthWrite:false,side:T.DoubleSide})};
 const piece=(z,n)=>rendu.zones.get(z)?.pieces.get(n)??null;
 // Garde-corps du passage cathédrale → atelier : il y a un vide de part et d'autre, la collision a donc son objet visible.
 {
  const g=vie.get('usine'),{railStart:x0,railEnd:x1,railHalf:h}=DATA_OUT,tube=new T.CylinderGeometry(1,1,1,low?8:12),axeX=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),R90),droit=new T.Quaternion();
  const poser=(mat,l)=>{const m=libre(new T.InstancedMesh(tube,mat,l.length));l.forEach(([x,y,z,r,long,q],i)=>m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,Y+y,Z+z),q,new T.Vector3(r,long,r))));m.computeBoundingSphere();g.add(m);};
  const lisses=[],fers=[],mi=(x0+x1)/2,L=x1-x0;
  for(const c of [-h,h]){
   lisses.push([mi,1.12,c,.032,L,axeX]);
   for(const y of [.42,.77])fers.push([mi,y,c,.017,L,axeX]);
   for(let i=0;i<4;i++){const x=x0+.06+i*(L-.12)/3;fers.push([x,.56,c,.026,1.12,droit],[x,.012,c,.075,.024,droit]);}
  }
  poser(M.gold,lisses);poser(M.iron,fers);
 }
 const placer=(g,axe,v)=>{if(!g||g.position[axe]===v)return;g.position[axe]=v;g.updateMatrixWorld(true);};
 // Les sommets sont cuits en coordonnées du monde : on ramène les morceaux au pivot réel.
 const pivoter=(g,[x,y,z])=>{g.position.set(x,y,z);for(const m of g.children){m.position.x-=x;m.position.y-=y;m.position.z-=z;}return g;};
 const relatif=(enfant,parent,p,q)=>{parent.add(enfant);enfant.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);};
 // Bras articulé : socle qui tourne, bras et avant-bras qui plient autour de l'axe relevé dans Blender.
 function bras(zone,{n,p0,p1,p2,axe,pointe}){
  const [a,b,c]=[0,1,2].map(i=>piece(zone,n+i));if(!a||!b||!c)return null;
  pivoter(a,p0);pivoter(b,p1);pivoter(c,p2);relatif(b,a,p1,p0);relatif(c,b,p2,p1);
  const bout=new T.Object3D();bout.position.set(pointe[0]-p2[0],pointe[1]-p2[1],pointe[2]-p2[2]);c.add(bout);
  return {socle:a,bras:b,avant:c,axe:new T.Vector3(...axe).normalize(),bout};
 }
 const plier=(b,cap,u,v)=>{if(!b)return;b.socle.rotation.y=cap;b.bras.quaternion.setFromAxisAngle(b.axe,u);b.avant.quaternion.setFromAxisAngle(b.axe,v);};
 // Écran de pupitre : redessiné seulement quand son texte change.
 function ecran(zone,cle,{titre,l=.78,h=.39,parent=vie.get(zone)}){
  const [x,y,z,cap]=PUPITRES[cle],cv=document.createElement('canvas');cv.width=384;cv.height=192;const c=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;
  const m=libre(new T.Mesh(new T.PlaneGeometry(l,h),new T.MeshBasicMaterial({map:t,toneMapped:false})));m.name='Écran / '+titre;m.rotation.y=cap;m.position.set(x-.094*Math.sin(cap),y+1.25,z-.094*Math.cos(cap));parent.add(m);
  let vu='';
  return {mesh:m,etat:()=>vu,dire(ligne,aide,teinte,part=null){
   const k=ligne+aide+teinte+part;if(k===vu||!c)return;vu=k;
   c.fillStyle='#0c1720';c.fillRect(0,0,384,192);c.strokeStyle='rgba(120,160,178,.18)';c.lineWidth=1;for(let i=1;i<8;i++){c.beginPath();c.moveTo(0,i*24);c.lineTo(384,i*24);c.stroke();}
   c.strokeStyle='#4c6673';c.lineWidth=2;c.strokeRect(6,6,372,180);c.fillStyle='#8fb4c4';c.font='600 19px monospace';c.fillText(titre,22,40);
   c.fillStyle=teinte;c.fillRect(22,64,8,38);let corps=27;c.font=`bold ${corps}px sans-serif`;while(c.measureText(ligne).width>318&&corps>15)c.font=`bold ${--corps}px sans-serif`;c.fillText(ligne,42,93);
   c.fillStyle='#c5d5dc';c.font='17px sans-serif';c.fillText(aide,22,134,340);
   c.fillStyle='#22323b';c.fillRect(22,154,340,10);c.fillStyle=teinte;c.fillRect(22,154,340*(part??1),10);t.needsUpdate=true;
  }};
 }
 function brume(zone,n,teintes,place,{l=6,h=2.6,force=.4}={}){
  const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');if(c){c.globalCompositeOperation='lighter';for(let i=0;i<20;i++){const x=26+pr(i*5)*44,y=27+pr(i*5+4)*42,r=8+pr(i*5+2)*21,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.075)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}}
  const map=new T.CanvasTexture(cv),L=[];
  for(let i=0;i<n;i++){const s=libre(new T.Sprite(new T.SpriteMaterial({map,color:teintes[i%teintes.length],transparent:true,opacity:0,depthWrite:false})));vie.get(zone).add(s);L.push({s,p:place(i),f:pr(i*7)});}
  return {montee(t,{haut=11,cote=3.3,vitesse=.22}={}){for(const e of L){const a=(t*vitesse+e.f)%1,r=3+a*7.7;e.s.position.set(e.p[0]+a*cote,e.p[1]+a*haut,e.p[2]+a*2.2);e.s.scale.set(r,r*.86,1);e.s.material.opacity=Math.sin(a*Math.PI)*force;}},
   nappe(t,k=1){for(const e of L){const v=.5+.5*Math.sin(t*.42+e.f*TAU);e.s.position.set(e.p[0]+v*1.3,e.p[1]+v*.7,e.p[2]+v*1.2);e.s.scale.set(l+v*3,h+v,1);e.s.material.opacity=force*v*k;}}};
 }
 function etincelles(zone,n,matiere,taille){
  const m=libre(new T.InstancedMesh(new T.IcosahedronGeometry(taille,0),matiere,n)),o=new T.Object3D();m.frustumCulled=false;vie.get(zone).add(m);
  return {n,poser(i,x,y,z,s,etire=2){o.position.set(x,y,z);o.scale.set(s,s*etire,s);o.updateMatrix();m.setMatrixAt(i,o.matrix);},envoyer(){m.instanceMatrix.needsUpdate=true;}};
 }

 // ——— 04 · Forge
 const forge=(()=>{
  const g=vie.get('forge'),chaud=forgeSurfaceMaterials(T,low),liquide=new T.MeshBasicMaterial({map:chaud.jet,color:0xffc9a0,toneMapped:false,side:T.DoubleSide}),filets=[];
  for(const [i,v] of VATS.entries()){
   const haut=(i?6.1:8.05)-1.68,bas=FORGE_FLOOR+2.38,flux=makeFlowGeometry(T,low),chute=haut-bas;flux.update(chute,0,0,i);
   const m=libre(new T.Mesh(flux.geometry,liquide));m.name='Forge / coulée '+(i+1);m.position.set(v.x,haut,v.z+.19);g.add(m);filets.push({flux,chute});
  }
  const chariots=buildForgeCarriers(T,g,{...M},FORGE_FLOOR,{low}),poste=ecran('forge','forge',{titre:'FORGE 04 / DÉRIVATION'}),sortie=ecran('forge','forgeSortie',{titre:'FORGE 04 / SORTIE'});
  const fumee=brume('forge',low?4:9,[0xc0a1a1,0x878293],i=>[VATS[i%2].x,FORGE_FLOOR+2.4,VATS[i%2].z],{force:.34}),feu=etincelles('forge',low?24:64,M.hotCore,.04);
  chaud.jet.repeat.set(3,.8);let robots=[],navette=null;
  return {preparer(){robots=MOB.forge.map(m=>bras('forge',m));navette=piece('forge','navette');},
   update(temps,cycle){if(!g.visible)return;const t=reduit?1:temps,k=cycle.position,e=forgeControlState(cycle);
    poste.dire(...(e==='stable'?['COULÉE DÉVIÉE','Passage libre vers le bassin',VERT,1]:e==='redirecting'?['DÉRIVATION EN COURS','Attendre l’arrêt des bras',AMBRE,Math.round(k*20)/20]:['DÉVIER LA COULÉE','Commande de dérivation',ROSE,0]));
    sortie.dire(e==='stable'?'ACCÈS BASSIN LIBRE':'COULÉE ACTIVE',e==='stable'?'Suivre la passerelle':'Dériver la coulée au pupitre',e==='stable'?VERT:AMBRE);
    chaud.jet.offset.y=-t*.73;for(const [i,f] of filets.entries())f.flux.update(f.chute,k,t,i);
    if(!reduit||!armees.has('forge'))chariots.update(t);
    robots.forEach((b,i)=>{const w=t*(.73+i*.028)+i*1.7;plier(b,.10+Math.sin(w*.52)*.22,Math.sin(w)*.16-k*.12,Math.cos(w)*.24-k*.18);});
    placer(navette,'z',Math.sin(t*.30)*6.8);fumee.montee(t);
    for(let i=0;i<feu.n;i++){const v=VATS[i%2],a=(t*(.68+pr(i)*.27)+pr(i*3))%1,w=pr(i*7)*TAU,r=.38+a*(.85+pr(i*9)*3.8);feu.poser(i,v.x+.2+Math.cos(w)*r,FORGE_FLOOR+2.3+a*5.3-a*a*3,v.z+.74+Math.sin(w)*r,(1-a)*(.65+pr(i*4)*1.25));}
    feu.envoyer();armees.add('forge');
   },stats:()=>({coulees:filets.length,bras:robots.filter(Boolean).length,chariots:chariots.count})};
 })();

 // ——— 05 · Bassin
 const bassin=(()=>{
  const g=vie.get('bassin'),toile=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c;},film=toile(128);paintSpillFilm(film);
  const courant=new T.CanvasTexture(film);courant.colorSpace=T.SRGBColorSpace;courant.wrapS=courant.wrapT=T.RepeatWrapping;
  const onde=toile(128),oc=onde.getContext('2d');if(oc){const im=oc.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=x*TAU/128,v=y*TAU/128,k=(x+y*128)*4;im.data[k]=128+26*Math.cos(u*3+v*5)+18*Math.cos(u*5-v*3)+8*Math.sin(v*9-u*7);im.data[k+1]=128+28*Math.sin(v*4+2*u)+17*Math.cos(v*7-u*3)+11*Math.cos(u*7-v*2);im.data[k+2]=239;im.data[k+3]=255;}oc.putImageData(im,0,0);}
  const surface=createNeriticSurface(T,{webgpu:false,low,profile:'cooling',color:0x1d363f,shallowColor:0x3f5f6b,skyColor:0x7a7f9c,light:[.34,.59,.63],lightColor:0xeeaccf,flow:1.18,opacity:1,refraction:false,side:T.DoubleSide,foam:{x:SPILLS[0].tx,z:SPILLS[0].tz}});
  const eau=libre(new T.Mesh(basinWaterGeometry(T,SPILLS,low),surface.material));eau.name='Bassin / eau';eau.rotation.x=-R90;eau.position.set(8.7,WATER_Y,-277.95);g.add(eau);
  const ecume=forgeBasinFoam(T,g,SPILLS),nappes=[];
  for(const [i,s] of SPILLS.entries()){
   const cote=i===3,P=[],uv=[],ix=[],C=9,L=12;
   for(let j=0;j<=L;j++){const v=j/L;for(let k=0;k<=C;k++){const f=s.w*(1+.19*v)*(k/C-.5);P.push(s.x+(s.tx-s.x)*v+(cote?f:0),s.top+(WATER_Y-s.top-.18)*v*v*.35+(WATER_Y-s.top-.18)*v*.65,s.z+(s.tz-s.z)*v+(cote?0:f));uv.push(k/C,v*1.85+i*.217);const q=j*(C+1)+k;if(j<L&&k<C)ix.push(q,q+1,q+C+1,q+1,q+C+2,q+C+1);}}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(ix);
   const m=libre(new T.Mesh(G,new T.MeshBasicMaterial({map:courant,color:0xb8ccd6,side:T.DoubleSide,transparent:true,opacity:.74,depthWrite:false,toneMapped:false})));g.add(m);nappes.push(m);
  }
  const roues=TURBINES.map(p=>{const r=new T.Group();r.position.set(p.x,p.y,p.z+.94);g.add(r);return r;}),modele=attachBasinRotors(roues,TURBINES);
  const vanne=installBasinValve(T,g,BASIN_DECK_Y,BASIN_VALVE.z,{...M},{box:muet,rod:muet}),sortie=ecran('bassin','bassinSortie',{titre:'BASSIN 05 / SORTIE'});
  const embruns=brume('bassin',low?5:14,[0xbac8db,0xe5a9c5,0xbac8db],i=>{const s=SPILLS[i%SPILLS.length];return [s.tx+(pr(i)-.5)*3,WATER_Y+.4,s.tz+(pr(i*3)-.5)*3];},{force:.42});let herse=null;
  return {ready:modele.ready,preparer(){herse=piece('bassin','herse');},
   update(temps,s){portes.bassin=s.position;placer(herse,'y',s.position*4.32);if(!g.visible)return;const t=reduit?1:temps,k=s.position;
    vanne.update(s);sortie.dire(s.open?'HERSE LIBÉRÉE':s.started?'ÉQUILIBRAGE':'HERSE FERMÉE',s.open?'Rejoindre les galeries':'Commande : vanne P-05',s.open?VERT:AMBRE,s.open?1:Math.round(k*20)/20);
    eau.position.y=WATER_Y-k*.26;surface.update(t);courant.offset.set(0,-t*.53);ecume.update(t,eau.position.y,k);roues.forEach((r,i)=>{r.rotation.z=(i?-1:1)*(.46*t+k*.65);});
    for(const m of nappes)m.material.opacity=.76-.22*k;embruns.montee(t,{haut:2.6,cote:1.8,vitesse:.24});
   },stats:()=>({roues:modele.count(),nappes:nappes.length})};
 })();

 // ——— 06 · Galeries
 const galeries=(()=>{
  const g=vie.get('galeries'),poste=ecran('galeries','galeries',{titre:'GALERIES 06 / PURGE'}),sortie=ecran('galeries','galeriesSortie',{titre:'GALERIES 06 / QUAI'});
  const rec=buildCampaignRecMesh(T,g,{x:26.3,y:.1,z:-318.3,scale:.98},approvedRec04Vertices(),{name:'ORDRE / REC-04 de maintenance',skin:0x515466,accent:0xff609d,spinPivot:[0,1.40,-.34],headPivot:[0,1.43,.31],independentHead:true});
  const nappe=brume('galeries',low?5:12,[0xc287a7,0x8ea1bd,0x8ea1bd],i=>[22+pr(i*6)*10,TUNNEL_Y+.35,-307-pr(i*6+2)*37],{l:4,h:1.5,force:.40});let vantail=null,helices=[],bouches=[];
  return {preparer(){vantail=piece('galeries','vantail');helices=MOB.galeries.filter(m=>m.axe==='y').map(m=>pivoter(piece('galeries',m.n),m.pivot));bouches=MOB.galeries.filter(m=>m.axe==='x').map(m=>pivoter(piece('galeries',m.n),m.pivot));},
   update(temps,s){portes.galeries=s.position;placer(vantail,'y',s.position*TUNNEL_GATE.travel);if(!g.visible)return;const t=reduit?1:temps,k=s.position;
    poste.dire(...(s.open?['PASSAGE LIBRE','Rejoindre le quai',VERT,1]:s.started?['PURGE EN COURS','La porte se déverrouille',AMBRE,Math.round(k*20)/20]:['LANCER LA PURGE','Veille / porte fermée',ROSE,0]));sortie.dire('QUAI DE L’ASCENSION','Navette 07 à l’est',BLEU);
    helices.forEach((h,i)=>{h.rotation.y=(i%2?-1:1)*(.77*t+1.29*k);});bouches.forEach((h,i)=>{h.rotation.x=(i?-1:1)*(.64*t+1.55*k);});
    rec.root.position.set(26.8+1.7*Math.sin(t*.40),-.05+.15*Math.sin(t*1.9),-319.2+Math.cos(t*.32)*3.25);rec.root.rotation.y=Math.PI+Math.sin(t*.38)*.81;rec.rotate.rotation.y=t*1.26;nappe.nappe(t,1-k*.35);
   },stats:()=>({helices:helices.length+bouches.length})};
 })();

 // ——— 07 · Ascension
 const ascension=(()=>{
  const g=vie.get('ascension'),porte=new T.Group();g.add(porte);const poste=ecran('ascension','ascension',{titre:'NAVETTE 07',parent:porte}),sortie=ecran('ascension','ascensionSortie',{titre:'QUAI 07 / 50 M'});
  const seqs=low?6:10,N=seqs*12,A=new Float32Array(N*6),G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(A,3).setUsage(T.DynamicDrawUsage));
  const eclairs=libre(new T.LineSegments(G,new T.LineBasicMaterial({color:0xffa4de,transparent:true,opacity:.7,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})));eclairs.frustumCulled=false;g.add(eclairs);
  const nappe=brume('ascension',low?5:13,[0xda95bd,0xc2aac9],i=>{const a=pr(i*3)*TAU,r=5+pr(i*3+1)*8;return [SHAFT.x+Math.cos(a)*r,SHAFT.floor+2+pr(i*3+2)*66,SHAFT.z+Math.sin(a)*r];},{l:7,h:4,force:.36});let cabine=null,ouest=null,est=null;
  return {preparer(){cabine=piece('ascension','cabine');ouest=piece('ascension','portillonO');est=piece('ascension','portillonE');},
   update(temps,s){const h=s.y-LIFT_LOW;placer(cabine,'y',h);placer(ouest,'y',h+(s.started?0:3));placer(est,'y',h+(s.complete?3:0));if(!g.visible)return;porte.position.y=s.y;const t=reduit?1:temps;
    poste.dire(...(s.complete?['ARRIVÉE','Quitter la cabine à l’est',VERT,1]:s.started?['ASCENSION','Rester dans la cabine',AMBRE,Math.round(h/50*20)/20]:['MONTER DE 50 M','Commande de la navette',BLEU,0]));sortie.dire('QUAI 50 M','Cathédrale numérique à l’est',BLEU);
    for(let k=0;k<N;k++){const q=Math.floor(k/12),j=k%12,a=q*.71+t*.29,y=SHAFT.floor+3+q*6.1+j*1.76+Math.sin(t*1.45+q)*.48;for(const [i,u,o] of [[j,0,0],[j+1,1.76,3]]){const r=1.6+pr(i+q*13)*1.48;A[k*6+o]=SHAFT.x+Math.cos(a+i*.41)*r;A[k*6+o+1]=y+u;A[k*6+o+2]=SHAFT.z+Math.sin(a+i*.41)*r;}}
    G.attributes.position.needsUpdate=true;eclairs.material.opacity=.53+.13*Math.sin(t*1.7);nappe.nappe(t);
   },stats:()=>({eclairs:seqs})};
 })();

 // ——— 08 · Cathédrale numérique
 const cathedrale=(()=>{
  const g=vie.get('cathedrale'),poste=ecran('cathedrale','cathedrale',{titre:'NŒUD D’ARCHIVES 08'}),sortie=ecran('cathedrale','cathedraleSortie',{titre:'CATHÉDRALE 08 / SORTIE'}),courbes=[];
  for(const [i,[titre,rose]] of [['CARTE / FLUX HELIX',1],['ORDRE / NŒUDS ACTIFS',1],['AEGIS / JOURNAL TECHNIQUE',0],['ARCHIVES / ACCÈS LOCAL',0],['CONVERGENCE / TÉLÉMÉTRIE',1],['ATELIER / LIAISON',0]].entries()){
   const p=dataDisplayMount(DATA_RACKS[DATA_DISPLAY_BAYS[i]],Y),cote=DATA_RACKS[DATA_DISPLAY_BAYS[i]].side,cv=document.createElement('canvas');cv.width=512;cv.height=224;const c=cv.getContext('2d');
   if(c){const vif=rose?'240,130,206':'122,214,250';c.fillStyle=rose?'#170a24':'#0b1b28';c.fillRect(0,0,512,224);c.strokeStyle=`rgba(${vif},.55)`;c.lineWidth=2;c.strokeRect(6,6,500,212);c.fillStyle=`rgb(${vif})`;c.font='bold 23px monospace';c.fillText(titre,22,40);c.strokeStyle=`rgba(${vif},.16)`;c.lineWidth=1;for(let k=0;k<7;k++){c.beginPath();c.moveTo(22,66+k*22);c.lineTo(490,66+k*22);c.stroke();}
    for(let k=0;k<30;k++){const h=8+pr(k*3+13+i*50)*104;c.fillStyle=`rgba(${vif},${.18+pr(k+i)*.4})`;c.fillRect(24+k*15.6,200-h,10,h);}c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(let k=0;k<40;k++)c[k?'lineTo':'moveTo'](24+k*12,122+Math.sin(.44*k+i)*30+(pr(k*7+i)-.5)*20);c.stroke();}
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=libre(new T.Mesh(new T.PlaneGeometry(p.w-.24,p.d-.14),new T.MeshBasicMaterial({map:t,toneMapped:false})));m.position.set(p.x,p.h,p.z-cote*.063);m.rotation.y=p.yaw;g.add(m);courbes.push(m);
  }
  const rai=libre(new T.Mesh(new T.CylinderGeometry(.24,.38,16,12,1,true),new T.MeshBasicMaterial({color:0xf589ce,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false})));rai.position.set(DATA_CORE.x,Y+11.65,Z);g.add(rai);
  const duo=[true,false].map((s,i)=>{const r=new T.Group();r.name=s?'GAB-1 / accès données':'CAR-14 / accès données';r.scale.setScalar(1.48);g.add(r);return {r,m:createCompanionModel(T,r,s),i};});
  const nappe=brume('cathedrale',low?4:11,[0xda95bd,0xafb6cf],i=>[90+pr(i*4)*37,Y+.45,Z+(pr(i*4+1)-.5)*30],{force:.26});let cristaux=[];
  return {preparer(){cristaux=MOB.cathedrale.map((m,i)=>({g:pivoter(piece('cathedrale',m.n),m.pivot),y:m.pivot[1],i}));},
   update(temps,s){if(!g.visible)return;const t=reduit?1:temps,p=s.position,e=archiveDisplayState(s);poste.dire(e.label,e.key==='ready'?'Commande de lecture':e.sub,e.lamp,s.readable?1:Math.round(p*10)/10);sortie.dire(s.readable?'ACCÈS ATELIER 09':'FLUX EN ATTENTE',s.readable?'La naissance des machines':'Lire le nœud d’archives',s.readable?VERT:AMBRE);
    rai.material.opacity=.30+.09*Math.sin(t*1.5)+p*.18;for(const c of cristaux){c.g.rotation.y=t*(.10+c.i*.02);c.g.position.y=c.y+.23*Math.sin(t*.43+c.i);}
    courbes.forEach((m,i)=>m.material.color.setScalar(.66+.05*Math.sin(t*.61+i*1.45)+.16*p));
    for(const q of duo){q.r.visible=s.active;q.r.position.set(DATA_CONTROL.x+.39+q.i*.73,Y+1.9+Math.sin(t*1.7+q.i)*.15,Z+(q.i?-.85:2.5));q.r.rotation.y=-R90+.15*Math.sin(t*.8);q.m.update(.025,{pulse:p});}nappe.nappe(t);
   },stats:()=>({cristaux:cristaux.length,courbes:courbes.length})};
 })();

 const robots=createEnemyFactory({monster:M.coal,monsterFace:M.iron,cyan:M.rose,rose:M.rose,violet:M.blue,pale:M.white},{detail:low?'low':'medium'});
 // ——— 09 · Usine
 const usine=(()=>{
  const g=vie.get('usine'),poste=ecran('usine','usine',{titre:'CHAÎNE 09'}),sortie=ecran('usine','usineSortie',{titre:'ATELIER 09 / SORTIE'});let monte=false;
  const suspendus=[],dormeurs=[],cuves=[],chariots=[],o=new T.Object3D(),W=new T.Vector3();let cables=null,pinces=null,soudeurs=[],herse=null;
  const gerbe=etincelles('usine',low?28:60,M.white,.032),nappe=brume('usine',low?4:10,[0xc477a5,0xbacee1],i=>[144+pr(i*4)*51,Y+.4,Z+(pr(i*4+1)-.5)*22],{force:.28});
  // Les robots de la chaîne ne sont montés qu'au chargement de la salle.
  function monter(){if(monte)return;monte=true;const sites=inspectionTrolleySites(Z,low);
   cables=libre(new T.InstancedMesh(new T.CylinderGeometry(.040,.042,1,6),M.iron,sites.length));pinces=libre(new T.InstancedMesh(bevelBox(.11,.45,.38,.032,1),M.peint,sites.length*2));for(const m of [cables,pinces]){m.frustumCulled=false;g.add(m);}
   for(const s of sites){const r=robots.create(false,true,'synth');r.name='SY-05 / châssis suspendu';r.position.set(s.x,Y+5.63-(s.sway%3)*.33,s.z);r.rotation.set(-.04,-R90+Math.sin(s.sway)*.089,.015);r.userData.optics.color.setHex(0x571945);g.add(r);suspendus.push({r,...s,y:r.position.y});}
   for(const s of SLEEPERS){const r=robots.create(false,s.form==='synth',s.form);r.position.set(s.x,Y+.28,s.z);r.rotation.y=s.z<Z?.2:Math.PI-.2;r.userData.optics.color.setHex(0x242c4e);g.add(r);
    const cap=new T.Mesh(bevelBox(1.71,2.88,.10,.05,1),M.verre);libre(cap);cap.position.set(s.x,Y+1.52,s.z-.54*Math.sign(s.z-Z));g.add(cap);dormeurs.push({s,r,cap});}
   for(const [i,[x,z,y,e]] of [[185.8,Z-11.78,Y+6.31,1.31],[194.6,Z+11.5,Y+4.2,1.06]].entries()){const r=robots.create(false,true,'synth');r.name='SY-05 / inspection en cuve';r.position.set(x,y,z);r.rotation.y=-R90+i*.47;r.scale.setScalar(e);r.userData.optics.color.setHex(0xf694e5);g.add(r);cuves.push(r);}
   const corps=bevelBox(2.2,.34,1.9,.10,2),ebauche=new T.SphereGeometry(.62,low?14:24,low?8:12,0,TAU,0,Math.PI*.62),bande=new T.BoxGeometry(.8,.05,.04),collier=new T.TorusGeometry(.60,.07,8,low?18:30);
   for(let i=0;i<(low?8:14);i++){const r=new T.Group(),a=new T.Mesh(corps,M.steel),b=new T.Mesh(ebauche,M.coal),c=new T.Mesh(bande,i%2?M.rose:M.blue),d=new T.Mesh(collier,M.gold);a.position.y=.17;b.position.y=.42;b.scale.set(1,1.15,1);c.position.set(0,.17,.97);d.rotation.x=R90;d.position.y=.42;r.add(a,b,c,d);g.add(r);chariots.push({r,o:i*4.29,z:Z+(i%2?1:-1)*8.01});}
  }
  return {preparer(){monter();herse=piece('usine','herse');soudeurs=MOB.usine.map(m=>bras('usine',m));},
   update(temps,s,{gameTime=temps}={}){portes.usine=s.progress;placer(herse,'y',s.progress*FACTORY_GATE.travel);if(!g.visible||!monte)return;const t=reduit?1:temps,e=factoryConsoleStatus(s);
    poste.dire(e.line,e.small,e.color,Math.round(s.progress*20)/20);sortie.dire(s.open?'DERNIER SEUIL':'HERSE FERMÉE',s.open?'Pont au-dessus de la faille':'Isoler la chaîne au pupitre',s.open?VERT:AMBRE);
    for(const [n,h] of suspendus.entries()){h.r.position.y=h.y+.059*Math.sin(t*.92+h.sway);h.r.rotation.z=.045*Math.sin(t*.72+h.sway*.91);h.r.userData.optics.color.setHex(s.awake&&Math.sin(t+h.sway)>.1?0x9b3b76:0x481733);
     const haut=Y+9.94,bas=h.r.position.y+2.31;o.rotation.set(0,0,0);o.position.set(h.x,(haut+bas)/2,h.z);o.scale.set(1,haut-bas,1);o.updateMatrix();cables.setMatrixAt(n,o.matrix);o.scale.setScalar(1);for(const [j,c] of [-1,1].entries()){o.position.set(h.x+c*.205,bas-.11,h.z);o.rotation.z=c*.19;o.updateMatrix();pinces.setMatrixAt(n*2+j,o.matrix);}}
    cables.instanceMatrix.needsUpdate=pinces.instanceMatrix.needsUpdate=true;
    cuves.forEach((r,i)=>{r.rotation.z=.067*Math.sin(t*.73+i);r.userData.optics.color.setHex(s.awake?0xffa4ef:0xaf4b8e);});
    for(const q of dormeurs){const f=s.units.find(u=>u.id===q.s.id),b=f?.body;q.cap.position.y=Y+1.52+(f?.charge||0)*3.11;q.cap.visible=!f?.released;q.r.visible=!!b||!f?.released;
     if(b){q.r.position.set(b.x,b.elevation,b.z);q.r.rotation.set(0,b.yaw||0,0);q.r.userData.animate(gameTime,b.phase,true,b,gameTime);}else q.r.userData.optics.color.setHex(f?.charge>.5?0xff707a:0x282f52);}
    soudeurs.forEach((b,i)=>{const a=.87*t+i*1.59;plier(b,Math.sin(a*.41)*.12,Math.sin(a)*.13,Math.cos(a+.27)*.17);});
    for(const q of chariots)q.r.position.set(144+((.78*t+q.o)%43),Y+1.30,q.z);nappe.nappe(t);
    for(let i=0;i<gerbe.n;i++){const n=i%4,b=soudeurs[n],a=(t*(1.9+pr(i)*.7)+pr(i*3))%1,w=pr(i*9)*TAU,r=a*(.39+pr(i*4)*1.7);if(!b)continue;b.bout.getWorldPosition(W);gerbe.poser(i,W.x+Math.cos(w)*r,W.y+a*.58-a*a*1.8,W.z+Math.sin(w)*r,(1-a)*(.63+pr(i)*.8)*(.44+.56*Math.max(0,Math.sin(t*4+n))),1.9);}
    gerbe.envoyer();
   },stats:()=>({suspendus:suspendus.length,dormeurs:dormeurs.length,soudeurs:soudeurs.filter(Boolean).length})};
 })();

 // ——— 10 · Dernier seuil
 const seuil=(()=>{
  const g=vie.get('seuil'),poste=ecran('seuil','seuil',{titre:'DERNIER SEUIL / 10'}),sortie=ecran('seuil','seuilSortie',{titre:'HALL DES SENTINELLES'}),cv=document.createElement('canvas');cv.width=8;cv.height=64;const c=cv.getContext('2d');
  if(c){const d=c.createLinearGradient(0,0,0,64);d.addColorStop(0,'rgba(255,255,255,.95)');d.addColorStop(.25,'rgba(255,255,255,.35)');d.addColorStop(.8,'rgba(255,255,255,.30)');d.addColorStop(1,'rgba(255,255,255,.95)');c.fillStyle=d;c.fillRect(0,0,8,64);}
  const mat=new T.MeshBasicMaterial({color:0xfc4260,map:new T.CanvasTexture(cv),transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,toneMapped:false,blending:T.AdditiveBlending}),champ=libre(new T.Mesh(new T.PlaneGeometry(9.2,9),mat));champ.rotation.y=-R90;g.add(champ);
  const vapeur=brume('seuil',low?6:16,[0xab658e,0x9ca1b4,0x9ca1b4],i=>[204+pr(230+i)*76,Y-17-pr(i+500)*30,Z+(pr(810+i)-.5)*110],{l:34,h:13,force:.24});let herse=null;
  return {preparer(){herse=piece('seuil','herse');},
   update(temps,d){const p=d.progress;portes.seuil=p;placer(herse,'y',THRESHOLD.travel*p);if(!g.visible)return;const t=reduit?1:temps,e=thresholdConsoleSignal(d);poste.dire(e.line,e.hint,e.color,Math.round(p*20)/20||(e.key==='locked'?0:.05));sortie.dire(e.line==='DÉVERROUILLER'?'ACCÈS FERMÉ':e.line,'Garnison derrière la herse',e.color);
    champ.scale.y=Math.max(.001,1-p);champ.position.set(THRESHOLD.gate-1.12,Y+4.5*(1-p)+.02,Z);champ.visible=p<.98;mat.opacity=(1-p)*((d.clear?.05:.17)+(reduit?0:.03*Math.sin(t*5)));vapeur.nappe(t*.4);
   },stats:()=>({})};
 })();

 // ——— 10 · Hall des sentinelles
 const hall=(()=>{
  const g=vie.get('hall'),poste=ecran('hall','hall',{titre:'HALL 10 / DÉFENSE'}),sortie=ecran('hall','hallSortie',{titre:'SAS DU NOYAU'});let modeles=null,herse=null;
  return {preparer(){herse=piece('hall','herse');},
   update(t,s,{gameTime=t}={}){portes.hall=s.progress;placer(herse,'y',s.height);if(!modeles&&s.actors.some(q=>q.body||s.active&&!s.done))modeles=HALL_ACTORS.map(a=>{const m=robots.create(a.form==='se04',true,a.form);m.visible=false;scene.add(m);return m;});
    modeles?.forEach((m,i)=>{const e=s.actors[i].body;m.visible=!!e&&g.visible;if(!e)return;m.position.set(e.x,e.elevation,e.z);m.rotation.set(0,e.yaw||0,0);m.userData.animate(gameTime,e.phase,true,e,gameTime);});
    if(!g.visible)return;const e=hallExitSignal(s);poste.dire(e.line,e.hint,e.color,Math.round(s.progress*20)/20);sortie.dire(s.open?'VERS ORDRE':e.line,e.hint,e.color);
   },stats:()=>({modeles:modeles?.length??0})};
 })();

 // ——— 10 · Salle d'ORDRE
 const ordre=(()=>{
  const g=vie.get('ordre'),relais=ecran('ordre','ordre',{titre:'RELAIS / ORDRE'}),registre=ecran('ordre','ordreJournal',{titre:'REGISTRE / ORDRE'}),P=ORDRE_ROOM.projection;let portrait=null,herse=null;
  return {async preparer(){herse=piece('ordre','herse');
    if(!portrait){portrait=createOrdreProjection(T,{low,opticalUrl:new URL('./textures/m19-ordre-optical.webp',import.meta.url).href});portrait.root.position.set(P.x,P.y,P.z);portrait.root.scale.set(...P.scale);portrait.root.rotation.y=P.yaw;g.add(portrait.root);}
    // The original optical portrait must be ready before the room opens. The mesh remains the fallback if the texture fails.
    await portrait.ready;portrait.update(0);},
   update(t,s){placer(herse,'y',s.gateLift);portes.hall=Math.max(portes.hall,s.gateLift/8.2);if(!g.visible||!portrait)return;
    const teinte=s.finished?VERT:s.active?AMBRE:BLEU;relais.dire(ordreRelayReadout(s),s.active?'Écouter ORDRE':'Commande du canal',teinte,s.active?1:0);registre.dire(ordreJournalReadout(s),s.finished&&!s.complete?'Consigner la rencontre':'Registre de la salle',teinte,s.finished?1:0);portrait.update(t,s.cue,{near:true,reduced:reduit});
   },stats:()=>({canonicalFace:true,projection:portrait?.stats()??null})};
 })();

 const salles={forge,bassin,galeries,ascension,cathedrale,usine,seuil,hall,ordre},TEINTE=new T.Color(),VISE=new T.Vector3();let courante=null,suivi=0,dehors=true,vus='',ciel=null;
 const arch=campaignArchitecture(T);
 async function charger(id){
  if(pretes.has(id))return;for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  await Promise.all([rendu.zone(id),arch.load(id,vie.get(id))]);await salles[id]?.preparer?.();pretes.add(id);rendu.zones.get(id).group.visible=false;
 }
 async function finir(){ciel=await rendu.poserCiel(scene,{fichier:low?'ciel-m':'ciel',intensite:1,dossier:'m19-ile'});ciel.visible=false;await bassin.ready;}
 // Hors de la citadelle (casque VR, outils de création), rien d'elle n'est dessiné ni n'éclaire.
 function sortir(){if(dehors&&courante===null)return;dehors=true;courante=null;vus='';lampe.intensity=voute.intensity=0;scene.environment=null;if(ciel)ciel.visible=false;for(const z of rendu.zones.values())z.group.visible=false;for(const g of vie.values())g.visible=false;}
 function suivre(point,now=performance.now()){
  const id=citadelleZoneAt(point.x,point.z),c=CITADELLE_ZONES[RANG.get(id)],zone=rendu.zones.get(id);if(!zone)return null;
  const voit=citadelleVoit(id,portes);if(sas&&(id==='forge'||id==='bassin'))voit.push('sas');const cle=voit.join();
  if(cle!==vus){vus=cle;for(const [n,z] of rendu.zones)z.group.visible=voit.includes(n);for(const [n,g] of vie)g.visible=voit.includes(n);if(ciel)ciel.visible=voit.includes('seuil')||voit.includes('ascension');}
  const pas=courante===null?1:borne((now-suivi)/420);suivi=now;if(id!==courante){courante=id;dehors=false;scene.environment=zone.env;rendu.reste.setRGB(.42,.42,.46);}
  scene.environmentIntensity=zone.KE*(c.ciel?1.2:1);const [x,y,z,teinte,force]=c.sol,l=66/Math.hypot(x,y,z);
  lampe.position.lerp(VISE.set(x*l,y*l,z*l),pas);lampe.color.lerp(TEINTE.setHex(teinte),pas);lampe.intensity+=(force-lampe.intensity)*pas;voute.color.lerp(TEINTE.setHex(c.voute[0]),pas);voute.groundColor.lerp(TEINTE.setHex(c.voute[1]),pas);voute.intensity+=(c.voute[2]-voute.intensity)*pas;
  if(low)rendu.eloigner(point);rendu.temps.value=reduit?0:now/1000%3600;return id;
 }
 const ancien=s=>({...s,ready:s.ready??Promise.resolve()});
 return {root,architecture:arch,sun:lampe,travaux:sas?[...CITADELLE_ZONES,SAS]:CITADELLE_ZONES,charger,finir,suivre,sortir,pret:id=>pretes.has(id),prechauffer:o=>rendu.prechauffer({scene,...o}),rendu,portes,vie,
  forge:ancien(forge),basin:ancien(bassin),tunnel:ancien(galeries),ascent:ancien(ascension),cathedral:ancien(cathedrale),factory:ancien(usine),threshold:ancien(seuil),sentinel:ancien(hall),ordre:ancien(ordre),
  stats:()=>({zone:courante,vues:vus,pretes:pretes.size,triangles:[...rendu.zones.values()].reduce((n,z)=>n+z.triangles,0)}),dispose(){sortir();arch.dispose();rendu.dispose();for(const g of vie.values())g.removeFromParent();lampe.removeFromParent();voute.removeFromParent();root.removeFromParent();}};
}

// Partie déjà entrée dans la citadelle : ni île, ni relief, ni ligne de défense à construire ou à dessiner.
export function citadelleSeule(citadelle){
 return {...citadelle,actors:{sync(){},reset(){},hit(){},mesh:()=>null},rail:{sync(){}},reconSas:{sync(){}},showSkyline(){},update(){}};
}
