// Authored AEGIS second-cavern wing: the common floor is the courtyard (-4.60m).
export const RD_ORIGIN=Object.freeze({x:26.70,y:-4.6,z:32.75,yaw:Math.PI/2});
export const RD_PORTAL=Object.freeze([25.35,-4.58,30.10,35.8,-.52,35.40]);
export const rdPoint=(x,z,y=0)=>({x:RD_ORIGIN.x+z,z:RD_ORIGIN.z-x,y:RD_ORIGIN.y+y,elevation:RD_ORIGIN.y+y});
// The workshop occupies the lateral plot at +X local (left from the player arrival); the cavern's central spine stays free.
export const rdLabLocal=(x,z)=>({x:z-29.7,z:34-x});
export const rdLabPoint=(x,z,y=0)=>{const a=rdLabLocal(x,z);return rdPoint(a.x,a.z,y);};
const deck=(id,a,b,c,d)=>Object.freeze({id,y:RD_ORIGIN.y,x1:RD_ORIGIN.x+b,z1:RD_ORIGIN.z-c,x2:RD_ORIGIN.x+d,z2:RD_ORIGIN.z-a});
export const RD_DECKS=Object.freeze([deck('rd-passerelle',-2.6,-.12,2.6,20.05),deck('rd-grotte',-15,20,15,60),deck('rd-hall',-14.05,59.9,24,74.1),deck('rd-b03',-32,60.65,-13.95,73.15)]);
const room=(id,name,a,b,c,d)=>{const r=deck(id,a,b,c,d);return Object.freeze({id,name,y:r.y,bounds:[r.x1,r.z1,r.x2,r.z2]});};
export const RD_ROOMS=Object.freeze([
 room('rd-passerelle','Sas / passerelle Zone A ↔ Zone B',-2.6,0,2.6,20),
 room('rd-labo','Zone B — laboratoire de recherche et développement',3.45,22.4,14.55,45.6),
 room('rd-grotte','Zone B — R&D',-15,20,15,60),
 room('rd-hall','Zone B — grand hall du hangar',-14.05,59.9,24,74.1),
 room('rd-b03','Zone B — B03 / Shaheen C',-32,60.65,-13.95,73.15)
]);
export const RD_AIRLOCK_DOORS=Object.freeze([{id:'a',z:2.4},{id:'b',z:7.6}].map(Object.freeze));
export const RD_AIRLOCK_STATIONS=Object.freeze(RD_AIRLOCK_DOORS.flatMap(d=>[-1,1].map(side=>Object.freeze({
 id:'rd-sas-'+d.id+'-'+(side<0?'avant':'apres'),name:'Sas Zone A / Zone B · porte '+d.id.toUpperCase(),action:'Ouvrir / fermer la porte '+d.id.toUpperCase(),
 ...rdPoint(side*1.95,d.z+side*.70),room:'rd-passerelle',radius:2.45,rdDoor:d.id,rdSide:side,
}))));
/** Grand hall : une seule salle de la grotte à la vallée, fermée par une seule porte, automatique. */
export const RD_HALL=Object.freeze({x0:-14.05,x1:24,z0:60.4,z1:73.35,height:7});
export const RD_HANGAR=Object.freeze({x:-5.4,z:73.8,width:16.8,height:4.5,depth:.38,travel:4.65});
export const RD_HANGAR_OUTER=RD_HANGAR;
/** Places des engins, nez vers la sortie (lacet du véhicule : 0 regarde vers -z). */
export const RD_PARK=Object.freeze({t01:Object.freeze({x:9.3,z:52.8,yaw:Math.PI}),chasse:Object.freeze({x:-23.2,z:66.9,yaw:-Math.PI/2}),shaheen:Object.freeze({x:-9.05,z:48.4,yaw:Math.PI})});
const station=(id,name,action,lx,lz,copy)=>Object.freeze({id,name,action,...rdLabPoint(lx,lz),room:'rd-labo',radius:1.55,copy});
export const RD_STATIONS=Object.freeze([
 station('rd-nanoforge','Recherche — cuves nano','Consulter le carnet de synthèse',-7.5,36.9,
  'Les chercheurs observent la stabilisation des nanoparticules dans des cuves expérimentales. Les modèles en essai restent au laboratoire : le vestiaire, le briefing et la préparation de mission ne changent pas.'),
 station('rd-armures','Recherche — nouvelles armures','Consulter les essais de l’atelier',7.4,36.9,
  'Les ingénieurs comparent les assemblages et les matériaux des prototypes dans les cellules d’essai IMPACT et THERMIQUE, sous observation derrière les vitrages. Aucun équipement n’est remis ici ; les tests ne modifient pas les réserves ni les tenues débloquées.')
]);
const staff=(id,x,z)=>Object.freeze({id,...rdLabPoint(x,z),yaw:Math.PI});
export const RD_STAFF=Object.freeze([{id:'rd-research-nano',...rdPoint(21.38,42.0),yaw:Math.PI},{id:'rd-research-armor',...rdPoint(21.38,50.8),yaw:Math.PI}].map(Object.freeze));
const box=(id,lx,lz,w,d,h,y=0,kind='rd-wall')=>({id,kind,...rdPoint(lx,lz,y),hx:d/2,hz:w/2,height:h,mantle:false,traversalFloor:true});
const labBox=(id,lx,lz,w,d,h,y=0,kind='rd-wall')=>{const a=rdLabLocal(lx,lz);return box(id,a.x,a.z,d,w,h,y,kind);};
// Monoplace stationné, nez vers +X. Les passages sous les extrémités suivent les quatre nacelles.
const C=RD_PARK.chasse;
const avion=(id,x,z,w,d,y,h)=>box('rd-chasse-'+id,C.x+x,C.z+z,w,d,h,y,'rd-equipment');
export const CHASSE_COLLIDERS=Object.freeze([
 avion('nez',2.94,0,1.98,1.32,.48,.64),avion('cellule',.25,0,4.35,1.86,.34,1.42),avion('poupe',-2.69,0,1.62,1.67,.61,1.17),
 ...[-1,1].flatMap(s=>[avion('canon'+s,3.54,.6*s,1.4,.33,.51,.34),
   ...[1.83,-2.16].flatMap((x,i)=>[avion('rotor'+s+i,x,s*1.6,1.63,1.28,.79+i*.31,.73),avion('train'+s+i,x,s*1.05,.86,.54,0,1.13)]),
   avion('aile'+s,-.26,1.17*s,3.3,.51,.86,.66)])
]);
const H=7;
/** Matériel posé dans le grand hall : [nom, x, z, largeur, profondeur, hauteur], aux cotes du modèle Blender. */
const HALL_MATERIEL=[['devidoir',5.6,73.05,1.3,.62,1.86],['extincteurs',6.88,73.1,.72,.42,.86],['armoires',10.55,72.98,3.14,.74,2.42],['etabli',18.6,72.85,3.24,.96,.96],['roues',22.84,65.2,.62,3.7,2.36],
 ['caisses-a',21.1,71.4,1.22,1.06,1.37],['caisses-b',22.3,69.4,1.22,1.06,.75],['bidons',17.33,62.5,1.28,1.42,.9],['air',21.3,62.15,2.3,1.16,1.52],['borne-t01',13.35,52,.9,.9,1.76]];
export const RD_COLLIDERS=Object.freeze([
 box('rd-pont-garde-a',-2.55,10,.16,20,1.18,0,'rd-rail'),box('rd-pont-garde-b',2.55,10,.16,20,1.18,0,'rd-rail'),
 box('rd-grotte-ouest',-15,40,.45,40,12),box('rd-grotte-est',15,40,.45,40,12),
 // Grand hall (tools/blender/porte-hangar/grand_hall.py) : murs, portique de la grotte, plafond, poteaux de façade.
 // B03 s'ouvre sur le grand hall. Le linteau reste solide au-dessus de la baie.
 ...[-1,1].flatMap(s=>[
  box('rd-b03-jambage'+s,-14.28,66.9+s*5.64,.76,1.76,H),
  box('rd-b03-paroi'+s,-23.25,66.9+s*6.2,18.3,.48,6.6),
  box('rd-b03-batteries'+s,-30.08,66.9+s*5.15,2.14,.94,2.08,0,'rd-equipment'),
  ...[-31.7,-28.3,-24.7,-21.1,-17.5,-14.75].map((x,i)=>box('rd-b03-ferme'+s+'-'+i,x,66.9+s*5.8,.42,.5,6.1))
 ]),
 box('rd-b03-linteau',-14.25,66.9,.8,9.6,2.05,4.96,'rd-ceiling'),
 box('rd-b03-deflecteur',-31.94,66.9,1,12.6,6.7),
 box('rd-b03-plafond',-23.35,66.9,18.5,13,.4,6.05,'rd-ceiling'),
 box('rd-hall-est',23.88,66.9,1.26,13.4,H),box('rd-hall-fond',20.15,60.9,8.6,1.0,H),
 box('rd-hall-facade-gauche',-14.05,73.8,.52,.9,H),box('rd-hall-facade-droite',13.75,73.72,20.6,.76,H),box('rd-hall-linteau',-5.4,73.8,17.4,.9,H-4.53,4.53,'rd-ceiling'),
 box('rd-hall-pilier-gauche',-15.05,60.05,2.04,1.54,6.8),box('rd-hall-pilier-droit',15.05,60.05,2.04,1.54,6.8),box('rd-hall-portique',0,60.05,32.8,1.7,2.6,6.45,'rd-ceiling'),
 box('rd-hall-plafond',4.97,66.9,38.1,13.2,.34,6.95,'rd-ceiling'),
 ...[3.95,8.1,12.25,16.35,20.35].map((x,i)=>box('rd-hall-poteau-'+i,x,73.17,.40,.42,6.4)),
 ...HALL_MATERIEL.map(([id,x,z,w,d,h])=>box('rd-hall-'+id,x,z,w,d,h,0,'rd-equipment')),
 box('rd-grotte-entree-a',-8.8,20,12.4,.42,12),box('rd-grotte-entree-b',8.8,20,12.4,.42,12),
 // Tablier ouvert, jambages de la gorge au seuil, plafond du premier laboratoire.
 box('rd-gorge-a',-2.70,10,.16,20,4.07),box('rd-gorge-b',2.70,10,.16,20,4.07),
 box('rd-gorge-plafond',0,10,5.61,20,.17,4.0,'rd-ceiling'),
 // Industrial fixtures authored in Blender. The through-route, |x| <= 3,
 // has no machinery, fences or decorative supports at player height.
 box('rd-server-racks',-8.07,32.3,1.32,10.64,2.84,0,'rd-equipment'),
 box('rd-power-distribution',-12.4,33.92,1.58,6.3,2.91,0,'rd-equipment'),
 box('rd-power-rail',-5.8,33,.23,12.1,1.05,0,'rd-rail'),
 box('rd-hangar-cradle',RD_PARK.shaheen.x,RD_PARK.shaheen.z,9.55,9.25,2.72,0,'rd-equipment'),
 ...[-14.45,3.55].flatMap((x,i)=>[41.9,53.8].map((z,j)=>box('rd-hangar-crane-support-'+i+'-'+j,x,z,.65,.68,6.1,0,'rd-wall'))),
 ...[-5.3,0,3.55,7.35].map((x,i)=>labBox('rd-workbench-'+i,x,35.6,2.2,.85,1.94,0,'rd-console')),
 // The canopy pillars, rear technical panels, sample tables and survey
 // stanchions all have corresponding player bodies.
 ...[-11.5,11.5].flatMap((x,i)=>[33.3,44].map((z,j)=>labBox('rd-post-'+i+'-'+j,x,z,.65,.7,3.8))),
 ...[-11.55,11.55].map((x,i)=>labBox('rd-colonne-'+i,x,38.55,.18,.29,3.84)),
 ...[-8.15,-2.75,2.75,8.15].map((x,i)=>labBox('rd-fond-labo-'+i,x,44.1,5.31,.16,3.45)),
 ...[-12.9].flatMap((x,i)=>[27.5,45.1].map((z,j)=>box('rd-balise-'+i+'-'+j,x,z,.48,.48,1.22,0,'rd-survey'))),
 // The real building front includes a 3.2m open doorway; the side
 // walls, rear wall and lintel stay solid independently of the model.
 ...[-1,1].map((sign,i)=>labBox('rd-facade-'+i,sign*6.55,33.23,9.9,.20,3.8)),
 ...[-11.55,11.55].map((x,i)=>labBox('rd-labo-side-'+i,x,38.7,.20,10.8,3.8)),
 labBox('rd-labo-linteau',0,33.23,3.2,.22,1.05,2.75,'rd-ceiling'),
 labBox('rd-labo-plafond',0,38.6,22.72,10.43,.18,3.95,'rd-ceiling'),
 ...[-8.8,-5.7,-2.6].map((x,i)=>({...labBox('rd-cuve-'+i,x,40.5,2.2,2.2,2.83,0,'rd-tank'),shape:'disc',radius:1.1})),
 ...RD_AIRLOCK_DOORS.flatMap(d=>[-1,1].map(side=>box('rd-sas-'+d.id+'-jambage-'+side,side*2.275,d.z,.75,.30,3.8,0,'rd-sas-frame'))),
 ...RD_AIRLOCK_DOORS.map(d=>box('rd-sas-'+d.id+'-linteau',0,d.z,3.8,.30,.68,3.35,'rd-ceiling')),
 ...[4.2,9.1].map((x,i)=>labBox('rd-cellule-'+i,x,40.5,4.4,5.0,3.2,0,'rd-test-cell')),
 ...[-9.9,9.9].map((x,i)=>labBox('rd-console-'+i,x,35.5,2.7,1.15,1.45,0,'rd-console'))
]);
export function rdLocal(x,z){return {x:RD_ORIGIN.z-z,z:x-RD_ORIGIN.x};}
// The three planters at the mouth were clear of the old wall but would now
// obstruct the bridge. All other furniture and volumes are retained.
export function isRDPortalObstacle(c){
 return c.piece==='cour'&&c.x>=25.35&&c.x<=26.55&&c.z>=29.10&&c.z<=34.38&&c.y>=-4.61&&c.y+c.height<=-2.95;
}


// N-07 : nouvelle travée réellement creusée dans la roche par Blender.
export const RD_NANO_DECKS=Object.freeze([
 deck('rd-nano-corridor',12.825,45.30,18.48,48.70),
 deck('rd-nano-floor',18.18,34.82,31.40,58.18)
]);
export const RD_NANO_ROOMS=Object.freeze([
 room('rd-nano-corridor','Zone B — accès traitement nano',12.825,45.30,18.48,48.70),
 room('rd-nano','Zone B — salle de traitement nano',18.18,34.82,31.40,58.18)
]);
export const RD_NANO_STATION=Object.freeze({id:'rd-nano-treatment',name:'Traitement nano N-07',action:'Consulter le journal de service',...rdPoint(13.45,47),room:'rd-nano-corridor',radius:1.10,actionId:'rd-nano-treatment'});
export const RD_NANO_ACCESS=Object.freeze([
 Object.freeze({id:'rd-nano-access',name:'Sas de traitement nano',action:'Ouvrir le sas N-07',...rdPoint(16.65,47),room:'rd-nano-corridor',radius:1.5,nanoAccess:'entry'}),
 Object.freeze({id:'rd-nano-egress',name:'Sortie du laboratoire nano',action:'Ouvrir le sas N-07',...rdPoint(19.4,47),room:'rd-nano',radius:1.3,nanoAccess:'exit'})
]);
export const RD_NANO_COLLIDERS=Object.freeze([
 box('rd-grotte-est-nano-avant',15,32.65,.45,25.30,12),box('rd-grotte-est-nano-apres',15,54.35,.45,11.30,12),box('rd-grotte-est-nano-linteau',15,47,.42,3.40,7.80,4.20,'rd-ceiling'),
 box('rd-nano-corridor-left',15.55,45.25,5.55,.24,3.92),box('rd-nano-corridor-right',15.55,48.75,5.55,.24,3.92),box('rd-nano-corridor-roof',15.55,47,5.55,3.78,.22,3.85,'rd-ceiling'),
 box('rd-nano-front-avant',18.2,40.05,.24,10.5,5.56),box('rd-nano-front-apres',18.2,53.45,.24,9.5,5.56),box('rd-nano-front-linteau',18.2,47,.47,3.44,1.22,4.12,'rd-ceiling'),box('rd-nano-back',31.4,46.5,.24,23.5,5.56),box('rd-nano-end1',24.8,34.8,13.2,.25,5.56),box('rd-nano-end2',24.8,58.2,13.2,.25,5.56),box('rd-nano-roof',24.8,46.5,13.65,23.5,.26,5.56,'rd-ceiling'),
 box('rd-nano-reject-bin',23.42,38.10,1.42,1.72,.80,0,'rd-equipment'),box('rd-nano-waste-conveyor',23.42,41.08,1.05,4.56,.84,0,'rd-equipment'),box('rd-nano-intake',26,40.70,2.4,4.96,3.05,0,'rd-equipment'),box('rd-nano-refinery',26,45.63,2.10,3.38,3.68,0,'rd-equipment'),box('rd-nano-energy-buffer',27.9,44.42,1.90,2.08,4.65,0,'rd-tank'),box('rd-nano-substrate-buffer',26.98,48.42,2.25,2.25,4.58,0,'rd-tank'),box('rd-nano-manifold',25.3,48.20,1.25,2.30,1.35,0,'rd-equipment'),box('rd-nano-print',26,51.25,2.16,3.01,3.42,0,'rd-equipment'),box('rd-nano-transfer',24.17,52.25,1.94,3.13,3.0,0,'rd-equipment'),box('rd-nano-rack',24.14,54.45,1.70,1.44,2.5,0,'rd-equipment'),box('rd-nano-back-services',28.86,45.70,1.10,16.9,2.81,0,'rd-equipment'),
 ...[42.0,50.8].map((z,i)=>box('rd-nano-work-console-'+i,22.43,z,.70,.94,1.37,0,'rd-console'))
]);
export function installRDNanoLayout(layout){
 if(layout.nanoTreatment)return;layout.nanoTreatment=true;layout.rooms.push(...RD_NANO_ROOMS);layout.stations.push({...RD_NANO_STATION},...RD_NANO_ACCESS.map(p=>({...p})));
 layout.colliders=layout.colliders.filter(c=>c.id!=='rd-grotte-est'&&!RD_STAFF.some(s=>s.id===c.id));layout.colliders.push(...RD_NANO_COLLIDERS.map(c=>({...c})));
 for(const a of RD_NANO_DECKS)layout.colliders.push({id:a.id,kind:'deck',x:(a.x1+a.x2)/2,z:(a.z1+a.z2)/2,y:a.y-.44,hx:(a.x2-a.x1)/2,hz:(a.z2-a.z1)/2,height:.44,walkableSurface:true});
}
