// Vie de service du refuge : qui travaille, à quelle heure, à quel poste, et dans quelle tenue. Heure locale de l'appareil, aucune image ici.
import {REFUGE_STAFF} from './aegis-refuge-layout.js?v=radio-v26-zones-abc-rd-work';
import {ZC_DATA} from './aegis-zone-c-data.js';
import {zcPoint} from './aegis-zone-c-layout.js';
import {isNanoTechnician,nanoStaffWorking,nanoStaffActivity} from './nano-techniciens.js?v=1';
const h=(a,b=0)=>a*60+b,lieu=id=>REFUGE_STAFF.find(p=>p.id===id);
// Le couloir de cuisine passe au bout du comptoir, pas à travers.
const ACCES={'canteen-operator-a':[[11.62,18.3],[11.62,16.83]],'canteen-operator-b':[[24.87,18.3],[24.87,16.83]]};
const QUARTS={
 'canteen-operator-a':{v:'H_CUISINE_A',quarts:[[h(5,45),h(14)]]},
 'canteen-operator-b':{v:'H_CUISINE_B',quarts:[[h(11),h(21)]]},
 'forum-intake':{v:'H_FORUM',quarts:[[h(8),h(12,15)],[h(14),h(19)]]},
 'radio-duty-a':{v:'H_FORUM',quarts:[[h(7),h(19)]]},
 'radio-duty-b':{v:'H_REPARATION',quarts:[[h(19),h(24)],[0,h(7)]]},          // quart de nuit : la radio du refuge ne se tait jamais
 'logistics-operator':{v:'H_REPARATION',quarts:[[h(8,45),h(12)],[h(14),h(18,15)]]},
};
export const EQUIPE=Object.freeze(Object.entries(QUARTS).map(([id,q])=>{const p=lieu(id);return Object.freeze({...p,role:'staff-'+id,variant:q.v,slot:id,poste:true,quarts:q.quarts,
 ...(ACCES[id]?{approche:ACCES[id].map(([x,z])=>({x,y:p.y,z}))}:{})});}));
export const EQUIPE_IDS=Object.freeze(EQUIPE.map(p=>p.id));
// Habitants qui ont un métier pendant la matinée et l'après-midi ; les autres, familles accueillies et visiteurs, restent en civil.
const radioB=lieu('radio-duty-b');
export const METIERS=Object.freeze({
 'habitant-est':Object.freeze({metier:'Second poste radio',x:radioB.x,y:radioB.y,z:radioB.z,yaw:radioB.yaw,role:'staff-radio-duty-b',slot:'poste-radio-b',poste:true}),
 'habitant-ouest':Object.freeze({metier:'Maintenance',x:11.1,y:-4.6,z:49.25,yaw:0,role:'repair',slot:'poste-maintenance',poste:true}),
 'dining-neve':Object.freeze({metier:'Archives',x:0,y:-4.6,z:49.55,yaw:0,role:'repair',slot:'poste-archives',poste:true}),
 'lounge-milo':Object.freeze({metier:'Magasin',x:18.3,y:-9.2,z:23.15,yaw:Math.PI,role:'repair',slot:'poste-magasin',poste:true}),
 'court-repair':Object.freeze({metier:'Réparations',role:'repair',slot:'court-repair',poste:true}),
});
const dans=(quarts,m)=>quarts.some(([a,b])=>m>=a&&m<b);
export const HEURES_JOUR=Object.freeze([[h(9),h(11,45)],[h(15,30),h(18,30)]]);
export function enService(id,minute){
 const e=EQUIPE.find(p=>p.id===id);if(e)return dans(e.quarts,minute);
 if(isNanoTechnician(id))return nanoStaffWorking(minute);
 return Object.hasOwn(METIERS,id)&&dans(HEURES_JOUR,minute);
}
// Zone B : blouse. Zones A et C : uniforme. Hors service : tenue civile de la garde-robe.
export const tenueDe=(id,minute,civile)=>enService(id,minute)?isNanoTechnician(id)?'blouse':'uniforme':civile;
export const aUnMetier=id=>EQUIPE_IDS.includes(id)||isNanoTechnician(id)||Object.hasOwn(METIERS,id);

// Chambres de l'équipe, au deuxième baraquement de la zone C et à l'étage du premier.
const CHAMBRES=Object.freeze(['1-1-room-1','1-1-room-2','1-1-room-3','2-0-room-3','2-1-room-1','2-1-room-2'].map((n,i)=>{
 const cle='zc-baraque-'+n,lit=ZC_DATA.colliders.find(p=>p.id===cle+'-bed'),pied=ZC_DATA.workers.find(p=>p.id===cle+'-resident'),p=zcPoint(lit.u,lit.s,lit.h+.83),q=zcPoint(pied.u,pied.s,pied.h);
 return Object.freeze({slot:cle+'-bed',role:'sleep',bed:cle,tier:0,sleepAxis:'x',headX:p.x-.84,x:p.x,y:p.y,z:p.z,yaw:Math.PI/2,stand:{x:q.x,y:q.y,z:q.z},depth:lit.d,width:lit.w,pour:EQUIPE_IDS[i]});
}));
// Ajoute au programme des habitants l'équipe de service et les métiers. `places` : sièges et lits réels, chacun n'est donné qu'une fois.
export function ajouterService(programme,periode,{minute=0,zoneC=true,repas=[],bar=[],lits=[],salon=[],cour=[]}={}){
 const map=new Map(programme);
 for(const [id,p] of map)if(Object.hasOwn(METIERS,id)&&enService(id,minute)){const {metier,...m}=METIERS[id];map.set(id,{...p,...m});}
 const pris=new Set([...map.values()].map(p=>p.slot)),prendre=(...listes)=>{for(const l of listes)for(const q of l)if(!pris.has(q.slot)){pris.add(q.slot);return q;}return null;},activite=nanoStaffActivity(minute);
 for(const p of EQUIPE){
  if(enService(p.id,minute)){map.set(p.id,p);continue;}
  const chambre=zoneC?CHAMBRES.filter(c=>c.pour===p.id):lits,repos=activite==='nuit'||activite==='sieste'||p.id==='radio-duty-b'&&minute>=h(8)&&minute<h(15);
  const q=(repos?prendre(chambre,lits,salon,repas,bar,cour):['petit-dejeuner','dejeuner','diner'].includes(activite)?prendre(repas,bar,salon,cour):activite==='soiree'?prendre(bar,salon,repas,cour):prendre(salon,bar,cour,repas))??prendre(repas,bar,cour,salon);
  if(!q)continue;const {approche,poste,quarts,...qui}=p;map.set(p.id,{...qui,...q,id:p.id,variant:p.variant});
 }
 return map;
}

// Cabines du vestiaire (assets/tenues/cabines.glb) : on y entre par le rideau, qui se ferme pendant le changement.
export const CABINES_ORIGINE=Object.freeze({x:-1.16,y:-9.2,z:22.85}),CABINE={largeur:1.05,profondeur:1.02};
export const CABINES=Object.freeze([0,1,2].map(i=>{const z=CABINES_ORIGINE.z+(i+.5)*CABINE.largeur,y=CABINES_ORIGINE.y,x=CABINES_ORIGINE.x+.60;return Object.freeze({slot:'cabine-'+(i+1),role:'change',x,y,z,yaw:-Math.PI/2,poste:true,approche:Object.freeze([{x:.46,y,z}])});}));
export const cabineColliders=()=>[0,1,2,3].map(i=>({id:'vestiaire-cabine-'+i,kind:'vestiaire-cabine',x:CABINES_ORIGINE.x+CABINE.profondeur/2,z:CABINES_ORIGINE.z+i*CABINE.largeur,y:CABINES_ORIGINE.y,hx:CABINE.profondeur/2,hz:.03,height:2.03}));
const ENFILER=1.6,RESSORTIR=7.5;   // secondes après l'arrivée : la tenue change rideau fermé, puis la personne ressort

// Passage de l'un à l'autre. Sans magie : à l'heure dite la personne rejoint une cabine, se change derrière le rideau et repart dans l'autre tenue.
// Cabines toutes prises : elle finit ce qu'elle fait et attend son tour, jamais à son poste en civil.
export function createVestiaire({voyage,cabines=CABINES,voulue,changer=()=>{}}){
 const gens=new Map(),tenu=cabines.map(()=>null);let programme=new Map(),effectif=new Map();
 const place=(id,p)=>{const e=gens.get(id);if(!e||e.porte===e.veut&&e.cabine===null)return p;if(e.cabine!==null)return {...p,...cabines[e.cabine],id,variant:p.variant};return effectif.get(id)??p;};
 const composer=()=>new Map([...programme].map(([id,p])=>[id,place(id,p)]));
 const libre=()=>tenu.indexOf(null);
 function envoyer(t,options){effectif=composer();voyage.assign(effectif,t,options);}
 // Nouveau programme (heure, chapitre) ; `direct` : le joueur arrive, chacun est déjà où il doit être, dans la bonne tenue.
 function regler(suivant,t,{direct=false}={}){
  programme=suivant;
  for(const id of [...gens.keys()])if(!programme.has(id)){const e=gens.get(id);if(e.cabine!==null)tenu[e.cabine]=null;gens.delete(id);}
  for(const id of programme.keys()){
   const veut=voulue(id);let e=gens.get(id);
   if(!e||direct){if(e?.cabine!=null)tenu[e.cabine]=null;e={porte:veut,veut,cabine:null,entree:null};gens.set(id,e);changer(id,veut);continue;}
   e.veut=veut;if(e.cabine!==null&&e.entree===null&&e.porte===veut){tenu[e.cabine]=null;e.cabine=null;}
  }
  attribuer();envoyer(t,{snap:direct});
 }
 function attribuer(){let n=0;for(const [id,e] of gens)if(e.porte!==e.veut&&e.cabine===null){const c=libre();if(c<0)break;tenu[c]=id;e.cabine=c;e.entree=null;n++;}return n;}
 function avancer(t){
  let bouge=attribuer()>0;
  for(const [id,e] of gens){if(e.cabine===null)continue;const p=voyage.pose(id),c=cabines[e.cabine];
   if(p?.role!=='change'||Math.hypot(p.x-c.x,p.z-c.z)>.12){if(e.entree!==null&&p?.role!=='change'){e.entree=null;}continue;}
   e.entree??=t;if(t<e.entree)e.entree=t;
   if(t-e.entree>=ENFILER&&e.porte!==e.veut){e.porte=e.veut;changer(id,e.porte);}
   if(t-e.entree>=RESSORTIR&&e.porte===e.veut){tenu[e.cabine]=null;e.cabine=null;e.entree=null;bouge=true;}
  }
  if(bouge)envoyer(t);
 }
 return {regler,avancer,porte:id=>gens.get(id)?.porte??null,effectif:()=>effectif,
  // Rideau fermé tant que quelqu'un se change.
  fermes:t=>tenu.map(id=>{const e=id&&gens.get(id);return !!e&&e.entree!==null&&t-e.entree<RESSORTIR-1.1;}),
  stats:()=>({enUniforme:[...gens.values()].filter(e=>e.porte==='uniforme').length,enBlouse:[...gens.values()].filter(e=>e.porte==='blouse').length,enCivil:[...gens.values()].filter(e=>e.porte!=='uniforme'&&e.porte!=='blouse').length,cabines:[...tenu],attendent:[...gens.values()].filter(e=>e.porte!==e.veut&&e.cabine===null).length})};
}
