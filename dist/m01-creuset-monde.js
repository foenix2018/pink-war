// Le Creuset des Cendres, fin du niveau 1 : assemble les huit salles calculées dans Blender (tools/blender/creuset).
// Portes, métal en fusion, chaînes, pont roulant, bras, réacteur, pupitres et cabine : tout ce qui bouge est ici.
import {createM18Rendu} from './m18-rendu.js?v=optique-1';
import {CREUSET_SOLIDES,CREUSET_MOBILES} from './m01-creuset-solides.js';
import {createCreusetAir} from './m01-creuset-air.js';
import {createCreusetEcrans} from './m01-creuset-ecrans.js';
import {CREUSET_ZONE_IDS,CREUSET_ZONE_NAMES,CREUSET_PORTES,CREUSET_BOUNDS,CREUSET_STATIONS,CREUSET_START,CREUSET_CHECKPOINT,CREUSET_EXIT,CREUSET_BOSS_SPAWN,CREUSET_BOSS_LANES,CREUSET_ARENE,
 creusetStageAt,creusetStageContains,creusetCanWalk,creusetHeight,creusetHazardAt} from './m01-creuset-plan.js';

// Lumière reçue par les personnages : direction, teinte, force, puis part gardée dans leur ombre portée.
const SALLES=Object.freeze({
 descente:{sol:[.35,1,-.25,0xffb074,.62],reste:[.62,.55,.50]},securite:{sol:[-.2,1,.2,0xdfe9ff,.72],reste:[.56,.58,.62]},
 assemblage:{sol:[.15,1,.3,0xffdcb0,.80],reste:[.60,.55,.50]},fonderie:{sol:[-.35,.8,.3,0xff9a55,.92],reste:[.64,.54,.47]},
 controle:{sol:[.25,1,.1,0xd6e4ff,.70],reste:[.58,.60,.64]},passerelles:{sol:[.2,1,.25,0xffa868,.72],reste:[.64,.55,.48]},
 arene:{sol:[.05,1,.12,0xffb6a4,.95],reste:[.58,.50,.52]},sortie:{sol:[.1,1,-.35,0xb9cdf5,.80],reste:[.54,.57,.64]},
});
// Portes : deux salles reliées. La Fonderie et le Contrôle se voient toujours par la baie vitrée.
const LIENS=[[0,1],[1,2],[2,3],[3,4],[3,5],[5,6],[6,7]];
const DURS=/ (roche|gravier|beton|coffrage|brique|brique2|refract|tole|sol)$/;   // parois où une balle finit quand aucun meuble ne l'arrête
const SOUTENUE=2;                               // salles dessinées au-delà de deux portes ouvertes : noyées dans la brume
const doux=(v,cible,dt,k)=>v+(cible-v)*(1-Math.exp(-dt*k));

export function creusetCollisions(){
 const out=[];
 for(const [zone,liste] of Object.entries(CREUSET_SOLIDES))for(const [x,z,hx,hz,y,height,surface,yaw=0,disque=0,pente=0,barres=0] of liste){
  const box={kind:'creuset-'+zone,x,z,hx,hz,y,height,surface};
  if(yaw)box.collisionYaw=yaw;if(disque)box.shape='disc';if(pente)box.slope=pente;
  if(barres){
   box.kind='garde-corps';const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
   box.shotParts=barres.map(([ax,ay,az,bx,by,bz,r])=>{for(const p of [[ax,ay,az],[bx,by,bz]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-r);hi[i]=Math.max(hi[i],p[i]+r);}return {a:[ax,ay,az],b:[bx,by,bz],r,surface};});
   box.shotBounds={x:(lo[0]+hi[0])/2,z:(lo[2]+hi[2])/2,hx:(hi[0]-lo[0])/2,hz:(hi[2]-lo[2])/2,y:lo[1],height:hi[1]-lo[1]};
  }
  out.push(box);
 }
 return out;
}
export const creusetPortes=()=>CREUSET_PORTES.map((p,i)=>({kind:'creuset-porte',porte:i,x:p.x,z:p.z,y:i===3?3.6:0,height:p.h,surface:'metal',...(p.axe==='z'?{hx:p.l/2,hz:.24}:{hx:.24,hz:p.l/2})}));

export function createCreusetMonde(T,scene,{compact=false,renderer=null,economie=false}={}){
 const root=new T.Group();root.name='Creuset / décor Blender';scene.add(root);
 const rendu=createM18Rendu(T,root,{compact,dossier:'creuset',renderer,economie}),pretes=new Set(),roches=[];
 const solids=creusetCollisions(),gateBoxes=creusetPortes(),portes=gateBoxes.map(()=>({cible:0,part:0,vantaux:[]}));
 const cabine={cible:0,part:0,vantaux:[]},fermeture={kind:'creuset-monte-charge',x:0,z:367.25,y:4,hx:2.1,hz:.07,height:2.7,surface:'metal',shotParts:Array.from({length:21},(_,i)=>({a:[-2+i*.2,4,367.25],b:[-2+i*.2,6.66,367.25],r:.018,surface:'metal'}))};
 const mobiles={bras:[],chaines:[],pont:null,volet:null,filets:[]};
 const air=createCreusetAir(T,root,{compact}),ecrans=createCreusetEcrans(T,root,{compact});
 const force={fonderie:1,rigole:1,reacteur:0},vitesse={chaines:1,pont:1,bras:1,volet:0};let marche=0,phase=0,ici=null,visibles=new Set(),dernier=0,signature=0;
 const stats={blender:1,zones:CREUSET_ZONE_IDS.length,triangles:0,get zone(){return ici;}};

 async function charger(id){
  if(pretes.has(id))return;
  for(const g of root.children.filter(o=>o.name==='Blender / '+id))g.removeFromParent();
  const z=await rendu.zone(id);stats.triangles+=z.triangles;
  z.group.traverse(o=>{if(!o.isMesh)return;if(DURS.test(o.name))roches.push({mesh:o,zone:id});});
  for(const [nom,g] of z.pieces){
   const m=/^porte(\d)v([GD])$/.exec(nom);
   if(m){const p=CREUSET_PORTES[m[1]];portes[m[1]].vantaux.push({g,axe:p.axe==='z'?'x':'z',course:(m[2]==='G'?-1:1)*(p.l/2-.04)});continue;}
   if(nom.startsWith('grille'))cabine.vantaux.push({g,axe:'x',course:nom.endsWith('G')?-2.02:2.02});
   else if(nom.startsWith('chaine'))mobiles.chaines.push({g,pas:CREUSET_MOBILES[id].find(q=>q.n===nom).pas,sens:nom.endsWith('G')?1:-1});
   else if(nom.startsWith('bras')){const q=CREUSET_MOBILES[id].find(b=>b.n===nom),pivot=new T.Group();pivot.position.set(q.x,0,q.z);z.group.add(pivot);g.position.set(-q.x,0,-q.z);pivot.add(g);mobiles.bras.push({pivot,i:mobiles.bras.length});}
   else if(nom==='pont')mobiles.pont=g;else if(nom==='volet')mobiles.volet=g;else if(nom==='filet')mobiles.filets.push(g);
  }
  pretes.add(id);
 }
 // Une salle chargée est dessinée une fois dans un coin d'écran, une par image : sa porte s'ouvre ensuite sans à-coup.
 const chaudes=new Set();
 function chauffer(options){
  for(const id of pretes)if(!chaudes.has(id)){chaudes.add(id);return rendu.chauffer(id,{scene,...options});}
  return false;
 }
 const glisser=(liste,part)=>{for(const {g,axe,course} of liste){const v=course*part;if(Math.abs(g.position[axe]-v)<1e-4)continue;g.position[axe]=v;g.updateMatrixWorld(true);}};
 // Salles dessinées : la salle courante, puis celles qu'on voit par des portes ouvertes.
 function regarder(stage){
  const vu=new Set([stage]);let bord=[stage];
  for(let i=0;i<SOUTENUE;i++){const suite=[];for(const a of bord)LIENS.forEach(([p,q],k)=>{const b=a===p?q:a===q?p:-1;if(b<0||vu.has(b)||!(portes[k].part>.002||k===3))return;vu.add(b);suite.push(b);});bord=suite;}
  return vu;
 }
 const lumiere={direction:new T.Vector3(0,60,0),color:new T.Color(0xffffff),intensity:0},teinte=new T.Color(),vers=new T.Vector3();
 function suivre(x,z,dt=1){
  const stage=creusetStageAt(x,z),id=CREUSET_ZONE_IDS[stage],vu=regarder(stage),zone=rendu.zones.get(id);
  for(const [n,q] of rendu.zones)q.group.visible=vu.has(CREUSET_ZONE_IDS.indexOf(n));
  visibles=new Set([...vu].map(i=>CREUSET_ZONE_IDS[i]));air.montrer(visibles);
  const [sx,sy,sz,couleur,puissance]=SALLES[id].sol,k=ici?Math.min(1,dt*3.2):1,r=60/Math.hypot(sx,sy,sz);
  lumiere.direction.lerp(vers.set(sx*r,sy*r,sz*r),k);lumiere.color.lerp(teinte.setHex(couleur),k);lumiere.intensity+=(puissance*(id==='arene'?.55+.45*force.reacteur:1)-lumiere.intensity)*k;
  if(ici!==id&&zone){ici=id;scene.environment=zone.env;rendu.reste.setRGB(...SALLES[id].reste);}
  if(zone)scene.environmentIntensity=zone.KE*1.15*(id==='arene'?.5+.5*force.reacteur:id==='fonderie'?.45+.55*force.fonderie:1);
  return lumiere;
 }
 const inverse=new T.Vector3(),caster=new T.Raycaster(),touches=[];
 // Une balle qui ne rencontre aucun meuble s'écrase sur la roche réellement visible.
 function impactRoche(a,b,max=1){
  inverse.set(b.x-a.x,b.y-a.y,b.z-a.z);const l=inverse.length();if(l<1e-6)return null;
  caster.ray.origin.set(a.x,a.y,a.z);caster.ray.direction.copy(inverse).multiplyScalar(1/l);caster.near=0;caster.far=l*max;touches.length=0;
  for(const {mesh,zone} of roches)if(visibles.has(zone))mesh.raycast(caster,touches);
  let t=null;for(const h of touches)if(!t||h.distance<t.distance)t=h;
  return t?{t:t.distance/l,roche:true,surface:/ (tole|sol)$/.test(t.object.name)?'metal':/ (roche|gravier)$/.test(t.object.name)?'rock':'concrete',normal:t.face?.normal??null}:null;
 }
 // Sol réel : dalle, escalier ou pont ; au-dessus de la gorge, rien jusqu'au fleuve de lave.
 const sol=(x,z)=>z>218.2&&z<247.8&&creusetStageAt(x,z)===5&&!creusetCanWalk(x,z,0)?-19.5:creusetHeight(x,z);
 function traceGround(a,b){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.5));let avant=a.y-sol(a.x,a.z);
  for(let i=1;i<=n;i++){
   const t=i/n,h=a.y+(b.y-a.y)*t-sol(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);
   if(h<=0&&avant>0)return (i-1+(avant-h<20?avant/(avant-h):1))/n;
   avant=h;
  }
  return null;
 }
 const world={
  root,rooms:CREUSET_ZONE_NAMES,traceGround,bounds:CREUSET_BOUNDS,start:CREUSET_START,checkpoint:CREUSET_CHECKPOINT,exit:CREUSET_EXIT,stations:CREUSET_STATIONS,
  stageAt:creusetStageAt,stageContains:creusetStageContains,height:creusetHeight,canWalk:(x,z,r)=>creusetCanWalk(x,z,r),hazardAt:creusetHazardAt,arena:CREUSET_ARENE,
  bossSpawn:CREUSET_BOSS_SPAWN,bossLanes:CREUSET_BOSS_LANES,solids,collisionSolids:solids,gateBoxes,stats,zones:rendu.zones,
  travaux:CREUSET_ZONE_IDS.map((id,i)=>({id,nom:CREUSET_ZONE_NAMES[i]})),charger,chauffer,pret:id=>pretes.has(id),suivre,impactRoche,visible:id=>visibles.has(id),
  // Une porte ne s'ouvre que sur une salle déjà chargée.
  setGates(count,scelle=-1){portes.forEach((p,i)=>{p.voulu=i<count&&i!==scelle;});},
  gatePassable:i=>portes[i].part>=.86,gateOpenMask:()=>portes.reduce((m,p,i)=>m|(p.part>=.86?1<<i:0),0),
  reacteur:()=>force.reacteur,foundryHeat:()=>force.fonderie,machineryStopped:()=>vitesse.chaines<.06&&vitesse.pont<.06&&vitesse.bras<.06,
  setArchiveLiftOpen(v){cabine.cible=v?1:0;},archiveLiftOpenness:()=>cabine.part,
  // Vantaux encore fermés : ce sont les seules parois mobiles du parcours.
  fermetures(scellees=~0){return [...gateBoxes.filter((_,i)=>scellees&(1<<i)),...(cabine.part<.82?[fermeture]:[])];},
  empreinte:()=>world.gateOpenMask()|(cabine.part>=.82?1<<7:0),
  setStationState(state){ecrans.etat(state);},
  update(time,stage,{conveyorEnabled=true,assemblyEnabled=true,thermalVentOpen=false,foundryActive=true,reactorOn=false,bridgePowerSteps=0}={}){
   const dt=Math.min(.1,Math.max(0,time-dernier));dernier=time;rendu.temps.value=time;
   for(const [i,p] of portes.entries()){p.cible=p.voulu&&(i!==4||force.fonderie<.27||p.part>0)&&LIENS[i].every(k=>pretes.has(CREUSET_ZONE_IDS[k]))?1:0;if(p.part===p.cible)continue;p.part=p.cible>p.part?Math.min(1,p.part+dt/1.5):Math.max(0,p.part-dt/1.5);const u=p.part;glisser(p.vantaux,u*u*(3-2*u));}
   if(cabine.part!==cabine.cible){cabine.part=cabine.cible>cabine.part?Math.min(1,cabine.part+dt/1.8):Math.max(0,cabine.part-dt/1.8);glisser(cabine.vantaux,cabine.part);}
   // La chaîne et le pont s'arrêtent sur leur lancée quand leur poste est isolé.
   vitesse.chaines=doux(vitesse.chaines,conveyorEnabled?1:0,dt,1.1);vitesse.pont=doux(vitesse.pont,assemblyEnabled?1:0,dt,.9);vitesse.bras=doux(vitesse.bras,assemblyEnabled?1:0,dt,1.6);vitesse.volet=doux(vitesse.volet,thermalVentOpen?1:0,dt,1.4);
   marche+=dt*.42*vitesse.chaines;phase+=dt*vitesse.pont;
   for(const c of mobiles.chaines){c.g.position.z=((marche*c.sens)%c.pas+c.pas)%c.pas-c.pas/2;c.g.updateMatrixWorld(true);}
   if(mobiles.pont){mobiles.pont.position.z=Math.sin(phase*.11)*13;mobiles.pont.updateMatrixWorld(true);}
   for(const b of mobiles.bras){b.angle=(b.angle??0)+dt*vitesse.bras;b.pivot.rotation.y=Math.sin(b.angle*.55+b.i*1.7)*.34+Math.sin(b.angle*1.31+b.i)*.07;b.pivot.updateMatrixWorld(true);}
   if(mobiles.volet){mobiles.volet.position.y=-1.85*(1-vitesse.volet);mobiles.volet.updateMatrixWorld(true);}
   for(const f of mobiles.filets)f.visible=force.fonderie>.28;
   force.fonderie=doux(force.fonderie,foundryActive?1:.10,dt,.55);force.rigole=doux(force.rigole,foundryActive?1:.16,dt,.35);force.reacteur=doux(force.reacteur,reactorOn?1:.02,dt,reactorOn?.8:2);
   const souffle=(a,b)=>1+.055*Math.sin(time*2.1+a)+.035*Math.sin(time*5.3+b)+.02*Math.sin(time*11.7+a*3);
   const mettre=(id,v)=>{const z=rendu.zones.get(id);if(z)z.force.value=v;};
   mettre('descente',souffle(0,1));mettre('assemblage',force.rigole*souffle(2,.4));mettre('fonderie',force.fonderie*souffle(1,3)*(.72+.28*vitesse.volet));mettre('controle',force.fonderie*souffle(1,3));mettre('passerelles',(.28+.72*Math.max(0,Math.min(3,bridgePowerSteps))/3)*souffle(4,2));
   mettre('arene',force.reacteur*(1+.05*Math.sin(time*7.7)+.05*Math.sin(time*3.1)));
   air.update(time,dt,{fonderie:force.fonderie,rigole:force.rigole,reacteur:force.reacteur,soudure:vitesse.bras});ecrans.update(time);signature=bridgePowerSteps;
  },
  dispose(){rendu.dispose();air.dispose();ecrans.dispose();root.removeFromParent();}
 };
 return world;
}
