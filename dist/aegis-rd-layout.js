// Authored AEGIS second-cavern wing: the common floor is the courtyard (-4.60m).
export const RD_ORIGIN=Object.freeze({x:26.70,y:-4.6,z:32.75,yaw:Math.PI/2});
export const RD_PORTAL=Object.freeze([25.35,-4.58,30.10,35.8,-.52,35.40]);
export const rdPoint=(x,z,y=0)=>({x:RD_ORIGIN.x+z,z:RD_ORIGIN.z-x,y:RD_ORIGIN.y+y,elevation:RD_ORIGIN.y+y});
// The workshop occupies the lateral plot at +X local (left from the player arrival); the cavern's central spine stays free.
export const rdLabLocal=(x,z)=>({x:z-29.7,z:34-x});
export const rdLabPoint=(x,z,y=0)=>{const a=rdLabLocal(x,z);return rdPoint(a.x,a.z,y);};
const deck=(id,a,b,c,d)=>Object.freeze({id,y:RD_ORIGIN.y,x1:RD_ORIGIN.x+b,z1:RD_ORIGIN.z-c,x2:RD_ORIGIN.x+d,z2:RD_ORIGIN.z-a});
export const RD_DECKS=Object.freeze([deck('rd-passerelle',-2.6,-.12,2.6,20.05),deck('rd-grotte',-15,20,15,48)]);
const room=(id,name,a,b,c,d)=>{const r=deck(id,a,b,c,d);return Object.freeze({id,name,y:r.y,bounds:[r.x1,r.z1,r.x2,r.z2]});};
export const RD_ROOMS=Object.freeze([
 room('rd-passerelle','Passerelle vers la deuxième grotte',-2.6,0,2.6,20),
 room('rd-labo','Laboratoire AEGIS — recherche et développement',3.45,22.4,14.55,45.6),
 room('rd-grotte','Deuxième grotte AEGIS',-15,20,15,48)
]);
export const RD_AIRLOCK_DOORS=Object.freeze([{id:'a',z:2.4},{id:'b',z:7.6}].map(Object.freeze));
export const RD_AIRLOCK_STATIONS=Object.freeze(RD_AIRLOCK_DOORS.flatMap(d=>[-1,1].map(side=>Object.freeze({
 id:'rd-sas-'+d.id+'-'+(side<0?'avant':'apres'),name:'Sas R&D · porte '+d.id.toUpperCase(),action:'Ouvrir / fermer la porte '+d.id.toUpperCase(),
 ...rdPoint(side*1.95,d.z+side*.70),room:'rd-passerelle',radius:2.45,rdDoor:d.id,rdSide:side,
}))));
const station=(id,name,action,lx,lz,copy)=>Object.freeze({id,name,action,...rdLabPoint(lx,lz),room:'rd-labo',radius:1.55,copy});
export const RD_STATIONS=Object.freeze([
 station('rd-nanoforge','Recherche — cuves nano','Consulter le carnet de synthèse',-7.5,36.9,
  'Les chercheurs observent la stabilisation des nanoparticules dans des cuves expérimentales. Les modèles en essai restent au laboratoire : le vestiaire, le briefing et la préparation de mission ne changent pas.'),
 station('rd-armures','Recherche — nouvelles armures','Consulter les essais de l’atelier',7.4,36.9,
  'Les ingénieurs comparent les assemblages et les matériaux des prototypes dans les cellules d’essai IMPACT et THERMIQUE, sous observation derrière les vitrages. Aucun équipement n’est remis ici ; les tests ne modifient pas les réserves ni les tenues débloquées.')
]);
const staff=(id,x,z)=>Object.freeze({id,...rdLabPoint(x,z),yaw:Math.PI});
export const RD_STAFF=Object.freeze([staff('rd-research-nano',-6,38),staff('rd-research-armor',5.0,36.55)]);
const box=(id,lx,lz,w,d,h,y=0,kind='rd-wall')=>({id,kind,...rdPoint(lx,lz,y),hx:d/2,hz:w/2,height:h,mantle:false,traversalFloor:true});
const labBox=(id,lx,lz,w,d,h,y=0,kind='rd-wall')=>{const a=rdLabLocal(lx,lz);return box(id,a.x,a.z,d,w,h,y,kind);};
export const RD_COLLIDERS=Object.freeze([
 box('rd-pont-garde-a',-2.55,10,.16,20,1.18,0,'rd-rail'),box('rd-pont-garde-b',2.55,10,.16,20,1.18,0,'rd-rail'),
 box('rd-grotte-ouest',-15,34,.45,28,12),box('rd-grotte-est',15,34,.45,28,12),
 box('rd-grotte-fond',0,48,30,.50,12),
 box('rd-grotte-entree-a',-8.8,20,12.4,.42,12),box('rd-grotte-entree-b',8.8,20,12.4,.42,12),
 // Tablier ouvert, jambages de la gorge au seuil, plafond du premier laboratoire.
 box('rd-gorge-a',-2.65,4.55,.18,9.1,4.07),box('rd-gorge-b',2.65,4.55,.18,9.1,4.07),
 box('rd-gorge-plafond',0,4.55,5.3,9.1,.35,4,'rd-ceiling'),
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
