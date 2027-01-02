import {zcSurfaces,zcSupport} from './aegis-zone-c-layout.js?v=3';
import {RADIO_OPERATORS} from './refuge-radio-life.js?v=26';
import {RD_DECKS,RD_ROOMS,RD_STATIONS,RD_STAFF,RD_COLLIDERS,RD_NANO_DECKS} from './aegis-rd-layout.js?v=rd7-b03';
import {DORM_ANNEX_DECKS,DORM_ANNEX_ROOMS,DORM_ANNEX_DOORS,DORM_ANNEX_STATIONS,DORM_ANNEX_BUNKS,DORM_ANNEX_WALLS,DORM_ANNEX_FIXTURES} from './aegis-resident-annex-layout.js?v=1';
import {RESIDENT_DECK,RESIDENT_ROOMS,RESIDENT_DOORS,RESIDENT_BUNKS,RESIDENT_FIXTURES,RESIDENT_REST} from './aegis-lylu-dorm-layout.js?v=3';
import {FORUM_BRIDGE_DECKS,FORUM_BRIDGE_STAIR,addForumBridgeColliders,forumStairAt,forumStairHeight} from './aegis-forum-bridge.js';
import {addUpperGalleryLayout,upperGallerySurfaces} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';
import {COURTYARD_SHAFT,RESISTANCE_BANK,RESISTANCE_ROOMS} from './aegis-resistance-layout.js';
import {FORUM_WELCOME} from './aegis-forum-welcome.js?v=accueil-2';
import {CANTEEN_COUNTER,CANTEEN_SERVICE_ID} from './aegis-canteen-service.js';
import {APARTMENT_WINGS,wallAroundOpenings} from './hideout-district-layout.js?v=access-v3';
// Metres in the hideout coordinate system. The apartment stays on the upper deck.
export const REFUGE_HEIGHTS=Object.freeze([0,-4.6,-9.2]);
const [upper,social,service]=REFUGE_HEIGHTS;
const {left,right,court,front,back}=RESISTANCE_BANK;
export const ARCHIVE_INDEX=Object.freeze({
 id:'archives-index',x:23,z:21.25,w:2.8,d:1.05,h:.90,
 approachX:23,approachZ:19.97,front:-1
});
export const APARTMENT_DOOR=Object.freeze({id:'aegis-apartment',name:'Appartement / refuge',x:0,z:11.9,y:upper,axis:'z',width:3.3});
export const REFUGE_STAIRS=Object.freeze([
 {id:'escalier-cour',x:6.5,z0:17,z1:29.2,high:upper,low:social,width:3.65,steps:27},
 {id:'escalier-services',x:21.7,z0:37,z1:49.2,high:social,low:service,width:3.65,steps:27},
]);
const rect=(id,y,x1,z1,x2,z2)=>({id,y,x1,z1,x2,z2});
export const REFUGE_DECKS=Object.freeze([
 rect('appartement',upper,-26.85,-11.4,26.85,11.38),
 rect('passerelle-haute',upper,-26.85,11.35,26.85,17),
 rect('bibliotheque',upper,10.35,17,26.85,25),
 rect('forum',social,-26.85,13,26.85,court),
 RESIDENT_DECK,
 ...DORM_ANNEX_DECKS,
 rect('versant-resistance',social,left,court,right,back+.16),
 rect('services',service,-26.85,13,26.85,41.5),
 rect('palier-bas',service,19.875,41.5,26.85,50.7),
 ...RD_DECKS,
]);
const room=(id,name,y,bounds)=>({id,name,y,bounds});
export const REFUGE_ROOMS=Object.freeze([
 room('bibliotheque','Bibliothèque et documentation',upper,[10.4,17,26.7,24.8]),
 room('briefing','Forum et briefing',social,[-26.65,15,-9,27]),
 room('cour','Cour centrale',social,[-9,24,10.5,36.8]),
 room('lounge','Salle de repos',social,[-25.8,28.5,-11,36.3]),
 room('canteen','Réfectoire',social,[10.8,16.3,25.9,28.3]),
 room('stand-access','Sas du stand de tir',service,[-26.6,32.8,-13.3,39.8]),
 room('arsenal','Armurerie AEGIS',service,[-12.8,20.8,-2.1,32.8]),
 room('equipement','Vestiaire et équipement',service,[-1.3,20.8,9.5,32.8]),
 room('logistique','Réserves et logistique',service,[10.25,20.8,19.5,32.8]),
 room('depart','Sas de départ en mission',service,[20.2,20.8,26.8,32.8]),
 ...RD_ROOMS,
 ...RESIDENT_ROOMS,
 ...DORM_ANNEX_ROOMS,
 ...RESISTANCE_ROOMS.map(r=>room(r.id,r.name,social,[r.left,front,r.right,back])),
]);
const station=(id,name,action,x,z,y,room,radius=1.6)=>({id,name,action,x,z,y,elevation:y,room,radius});
export const REFUGE_STATIONS=Object.freeze([
 station('cour','Cour centrale','Rejoindre la cour',3.65,33,social,'cour'),
 station(FORUM_WELCOME.id,FORUM_WELCOME.name,FORUM_WELCOME.action,FORUM_WELCOME.x,FORUM_WELCOME.z,social,FORUM_WELCOME.room,FORUM_WELCOME.radius),
 station('briefing','Forum AEGIS','Consulter le briefing',-16.5,20.5,social,'briefing'),
 station('canteen','Réfectoire','Consulter le réfectoire',18.1,25.7,social,'canteen'),
 station(CANTEEN_SERVICE_ID,'Comptoir du réfectoire','Prendre un repas',18.34,18.96,social,'canteen',1.31),
 station('lounge','Salle de repos','Se reposer et régénérer',-18.7,31.0,social,'lounge'),
 station('lounge-tv','Télévision du refuge','Utiliser la télévision',-22.85,30.25,social,'lounge',1.50),
 station('robots','Atelier des robots','Appeler les compagnons',8.94,.75,upper,'atelier',1.25),
 station('hub-archive','Bibliothèque','Consulter le terminal d’archives',ARCHIVE_INDEX.approachX,ARCHIVE_INDEX.approachZ,upper,'bibliotheque',1.45),
 station('range','Stand de tir','Ouvrir le sas du stand',-19.8,34.45,service,'stand-access',1.8),
 station('hub-weapons','Armurerie AEGIS','Préparer les armes',-7.45,30.2,service,'arsenal'),
 station('hub-outfits','Vestiaire et équipement','Préparer les tenues',4.2,29.9,service,'equipement'),
 station('logistique','Réserves AEGIS','Consulter le stock',14.85,29.55,service,'logistique'),
 station('mission','Porte de départ','Choisir la prochaine mission',23.55,24.7,service,'depart',1.85),
 ...RD_STATIONS,
 RESIDENT_REST,
 ...DORM_ANNEX_STATIONS,
 ...RESISTANCE_ROOMS.map(r=>({...station(r.id,r.name,r.action,...r.approach,social,r.id,1.25),copy:r.copy})),
]);
export const REFUGE_ARRIVAL=Object.freeze({x:-19.8,z:35.65,elevation:service,yaw:0});
// Inside the surface threshold, facing the door towards the service corridor.
export const REFUGE_MISSION_ARRIVAL=Object.freeze({x:23.55,z:22.45,elevation:service,yaw:Math.PI});
const stationAliases={'resident-annex-rest-west':'rest','resident-annex-rest-east':'rest','resident-rest':'rest',lounge:'rest','hub-archive':'archive','hub-weapons':'weapons','hub-outfits':'outfits',logistique:'charge-logistique',canteen:'rest',[CANTEEN_SERVICE_ID]:'rest'};
export const refugeStationAction=id=>stationAliases[id]||id;
export const REFUGE_DOORS=Object.freeze([
 APARTMENT_DOOR,
 {id:'aegis-library',name:'Bibliothèque',x:18.5,z:17,y:upper,width:3,axis:'z'},
 {id:'aegis-rest',name:'Salle de repos',x:-18.5,z:28.5,y:social,width:2.8,axis:'z'},
 {id:'aegis-canteen',name:'Réfectoire',x:18.4,z:28.3,y:social,width:3.4,axis:'z'},
 {id:'aegis-range',name:'Stand de tir',x:-19.8,z:32.8,y:service,width:3.3,axis:'z',manual:true},
 {id:'aegis-armory',name:'Armurerie',x:-7.45,z:32.8,y:service,width:3.2,axis:'z'},
 {id:'aegis-outfits',name:'Équipement',x:4.15,z:32.8,y:service,width:3.2,axis:'z'},
 {id:'aegis-storage',name:'Logistique',x:14.85,z:32.8,y:service,width:3.2,axis:'z'},
 {id:'aegis-mission-access',name:'Accès au sas de départ',x:23.55,z:32.8,y:service,width:2.9,axis:'z'},
 {id:'aegis-mission',name:'Sortie mission / surface',x:23.55,z:20.8,y:service,width:3.3,axis:'z',manual:true},
 ...RESIDENT_DOORS,
 ...DORM_ANNEX_DOORS,
 ...RESISTANCE_ROOMS.map(r=>({id:'aegis-'+r.id,name:r.name,x:r.x,z:front,y:social,width:2.65,axis:'z'})),
]);
// These dimensions drive both the visible enclosure and the physical bodies.
const structures=[];
function part(id,x,z,y,w,d,h,kind='wall'){
 if(w>.02&&d>.02&&h>.02)structures.push({id,x,z,y,w,d,h,kind});
}
function wallZ(id,y,z,left,right,{door=null,h=3.88}={}){
 const wall=(suffix,a,b,height=h,base=y)=>part(id+suffix,(a+b)/2,z,base,b-a,.28,height);
 if(!door){wall('',left,right);return;}
 const a=door.x-door.width/2,b=door.x+door.width/2;
 wall('-left',left,a);wall('-right',b,right);wall('-header',a,b,h-2.65,y+2.65);
}
function wallX(id,y,x,near,far,h=3.88){part(id,x,(near+far)/2,y,.28,far-near,h);}
const door=id=>REFUGE_DOORS.find(d=>d.id===id);
function enclose(id,y,[left,near,right,far],entrance,{front=false,backDoor=null}={}){
 wallX(id+'-left',y,left,near,far);wallX(id+'-right',y,right,near,far);
 wallZ(id+'-near',y,near,left,right,{door:front?entrance:backDoor});
 wallZ(id+'-far',y,far,left,right,{door:front?null:entrance});
}
wallZ('boulevard-façade',upper,APARTMENT_DOOR.z,-11.3,11.3,{door:APARTMENT_DOOR,h:3.30});
for(const side of [-1,1]){
 const front=side<0?'ouest':'est',x=side*4.55,h=3.55;
 const openings=APARTMENT_WINGS.filter(d=>Math.sign(d.x)===side).map(d=>({x:d.z,width:d.width,id:d.id}));
 for(const [i,[a,b]] of wallAroundOpenings(-4.99,11.88,openings).entries())wallX('séparation-'+front+'-'+i,upper,x,a,b,h);
 for(const d of openings)part('linteau-'+d.id,x,d.x,upper+2.65,.28,d.width,h-2.65);
 // The service rooms on each side still have a direct opening to one another.
 const [a,b]=side<0?[-10.74,-4.55]:[4.55,10.74],door={x:side*5.85,width:2.15};
 wallZ('liaison-intérieure-'+front,upper,3.2,a,b,{door,h});
}
enclose('archives',upper,[10.5,17,26.75,24.85],door('aegis-library'),{front:true});
enclose('salon',social,[-25.8,28.5,-11,36.3],door('aegis-rest'),{front:true});
enclose('cantine',social,[10.8,16.3,25.9,28.3],door('aegis-canteen'));
for(const [id,left,right] of [['range',-26.25,-13.35],['armory',-12.8,-2.1],['outfits',-1.3,9.5],['storage',10.25,19.5],['mission-access',20.2,26.72]]){
 enclose(id,service,[left,20.8,right,32.8],door('aegis-'+id),{backDoor:id==='mission-access'?door('aegis-mission'):null});
}
for(const [id,y] of [['social',social],['service',service]]){
 if(id==='social'){
  const westDoor=RESIDENT_DOORS[0],eastDoor=DORM_ANNEX_DOORS[1];
  // Split between the two independent doors. The exterior historical wall stays,
  // except the real passage cut; the annex supplies the inner facing only.
  wallZ(id+'-back-west',y,13,-26.85,3,{door:westDoor});
  wallZ(id+'-back-east',y,13,3,26.85,{door:eastDoor});
 }else wallZ(id+'-back',y,13,-26.85,26.85);
 wallX(id+'-west',y,-26.85,13,y===social?37:41.5);
 if(y===social){
  wallX(id+'-east-north',y,26.85,13,30.10);
  wallX('rd-access-infill',y,26.85,30.10,35.40);
  wallX(id+'-east-south',y,26.85,35.40,37);
 }else wallX(id+'-east',y,26.85,13,50.7);
}
// The lower historic access remains on the forum elevation. Door cutouts
// are used by both the meshes and the player collision tests.
const d=RESIDENT_DECK;
wallX('resident-ouest',social,d.x1,d.z1,d.z2);
const linkDoor=DORM_ANNEX_DOORS[0],linkNear=linkDoor.z-linkDoor.width/2,linkFar=linkDoor.z+linkDoor.width/2;
wallX('resident-est',social,d.x2,d.z1,linkNear);
wallX('resident-est-sud',social,d.x2,linkFar,d.z2);
part('resident-est-linteau',d.x2,linkDoor.z,social+2.65,.28,linkDoor.width,1.23);
wallZ('resident-nord',social,d.z1,d.x1,d.x2);
wallZ('resident-separation-dortoir',social,4.62,d.x1,d.x2,{door:RESIDENT_DOORS[1]});
wallZ('resident-separation-casiers',social,10.05,d.x1,-8.22);
const bath=RESIDENT_DOORS[2],near=bath.z-bath.width/2,far=bath.z+bath.width/2;
wallX('resident-sanitaire-gauche',social,bath.x,4.62,near);
wallX('resident-sanitaire-droite',social,bath.x,far,10.05);
part('resident-sanitaire-linteau',bath.x,bath.z,social+2.65,.28,bath.width,1.23);
// The former courtyard railing becomes a crossing on the same elevation.
wallZ('versant-roche',social,back,left,right);
for(const [i,r] of RESISTANCE_ROOMS.entries()){
 wallX('versant-cloison-'+i,social,r.left,front,back);
 wallZ(r.id+'-façade',social,front,r.left,r.right,{door:door('aegis-'+r.id)});
}
wallX('versant-couloir-ouest',social,left,court,front);
wallX('versant-maintenance-est',social,right,front,back);
function rail(id,y,x1,z1,x2,z2){part(id,(x1+x2)/2,(z1+z2)/2,y,Math.abs(x2-x1)||.12,Math.abs(z2-z1)||.12,1.14,'rail');}
for(const [id,y,z,x1,x2] of [
 // The forum roof is now a contiguous level. A railing may only begin
 // where that roof stops, not across its pedestrian connection.
 ['upper-left-east',upper,17,FORUM_BRIDGE_DECKS[0].x2,4.675],['upper-mid',upper,17,8.325,10.5],
['court-right',social,37,23.525,26.85],
 ['service-left',service,41.5,-26.85,19.875],['service-front',service,50.7,19.875,26.85],
])rail(id,y,x1,z,x2,z);
rail('versant-couloir-est',social,right,court,right,front);
rail('palier-west',service,19.875,41.5,19.875,50.7);
rail('upper-edge-west',upper,-26.85,11.4,-26.85,17);
rail('upper-edge-east',upper,26.85,11.4,26.85,17);
// Furniture authored at metric scale. Edge benches and consoles leave the two stair axes clear.
const prop=(id,x,z,y,w,d,h,kind)=>part(id,x,z,y,w,d,h,kind);
prop('arbre-bac',COURTYARD_SHAFT.x,COURTYARD_SHAFT.z,social,5.25,5.25,.62,'planter');
for(const a of [FORUM_WELCOME.desk,FORUM_WELCOME.locker])prop(a===FORUM_WELCOME.desk?'forum-welcome-desk':'forum-welcome-stores',a.x,a.z,social,a.w,a.d,a.h,'forum-welcome');
// Local model anchors for the fictional installation. The existing display,
// station and floor planes remain untouched.
export const BRIEFING_FEED=Object.freeze({
 floor:-4.6,
 relay:Object.freeze({x:-26.61,z:22.64,w:.26,d:.63,h:1.55}),
 tableEnd:Object.freeze({x:-19.64,z:22.60,h:.875}),
 tray:Object.freeze({x1:-25.65,x2:-20.34,z:22.64,w:.37,top:.071})
});
prop('briefing-table',-18.0,22.4,social,4.2,2.1,1.02,'tactics');
prop('briefing-distribution',BRIEFING_FEED.relay.x,BRIEFING_FEED.relay.z,social,
 BRIEFING_FEED.relay.w+.25,BRIEFING_FEED.relay.d,BRIEFING_FEED.relay.h,'briefing-service');
for(const [i,z] of [18.0,19.3,24.5].entries())prop('briefing-banc-'+i,-21.5,z,social,4.6,.64,.87,'bench');
for(const [i,x] of [-23.0,-15.0].entries())prop('salon-canape-'+i,x,34.9,social,3.8,.87,1.04,'sofa');
prop('salon-table',-22.8,32.7,social,2.1,.9,.51,'coffee');
prop('salon-rangement',-11.7,34.2,social,.65,2.7,2.45,'locker-side');
export const LOUNGE_SERVICE=Object.freeze({x:-25.32,z:33.48,y:social,w:.62,d:1.55,h:1.01});
prop('salon-desserte',LOUNGE_SERVICE.x,LOUNGE_SERVICE.z,social,LOUNGE_SERVICE.w,LOUNGE_SERVICE.d,LOUNGE_SERVICE.h,'lounge-service');
export const LOUNGE_ENTRY_CONSOLE=Object.freeze({x:-14.74,z:28.89,y:social,w:2.06,d:.45,h:.95});
prop('salon-console-entree',LOUNGE_ENTRY_CONSOLE.x,LOUNGE_ENTRY_CONSOLE.z,social,
 LOUNGE_ENTRY_CONSOLE.w,LOUNGE_ENTRY_CONSOLE.d,LOUNGE_ENTRY_CONSOLE.h,'lounge-entry-console');
prop(CANTEEN_COUNTER.id,CANTEEN_COUNTER.x,CANTEEN_COUNTER.z,social,CANTEEN_COUNTER.w,CANTEEN_COUNTER.d,CANTEEN_COUNTER.h,'canteen-counter');
for(const [i,[x,z]] of [[13.4,21.5],[18.3,20.9],[23.25,21.5],[13.45,25.4],[23.35,25.4]].entries())prop('repas-'+i,x,z,social,2.6,.86,.81,'dining');
for(const [i,x] of [12,14.4,17,19.65,22.3,24.8].entries())prop('archives-biblio-'+i,x,24.05,upper,1.94,.59,2.58,'bookcase');
prop('archives-lecture',15.0,21.8,upper,3,1.05,.82,'desk');
prop(ARCHIVE_INDEX.id,ARCHIVE_INDEX.x,ARCHIVE_INDEX.z,upper,ARCHIVE_INDEX.w,ARCHIVE_INDEX.d,ARCHIVE_INDEX.h,'desk');
prop('range-checkin',-24.65,34.55,service,2.4,.85,.98,'desk');
prop('armes-comptoir',-7.4,26.65,service,5.35,1.33,1.04,'armory');
prop('armes-etagere',-7.4,21.57,service,7.45,.95,2.68,'armory-backboard');
prop('tenues-comptoir',4.2,26.65,service,4.9,1.16,.94,'counter');
for(const [i,x] of [1.25,4.2,7.15].entries())prop('tenues-casier-'+i,x,21.65,service,1.8,.73,2.65,'locker');
for(const [i,x] of [11.3,14.9,18.55].entries())prop('racks-'+i,x,21.8,service,1.7,1.35,2.7,'tools');
prop('palette-evac',17.6,30.4,service,1.12,1.53,1.24,'pallet');
prop('sortie-pupitre',25.5,23.75,service,.92,.78,1.22,'console');
// A parking recess in the existing lower service aisle, not a new destination.
export const AEGIS_FREIGHT_BAY=Object.freeze({
 x:17.65,z:35.20,y:service,w:1.55,d:2.79,h:1.25,
 chargerX:17.65,chargerZ:33.02,wallZ:32.80
});
// Respect the service deck despite the low rock mesh's deformation and tilt.
export const lowBedRockCenterY=(center,sx,sy,sz)=>Math.min(center,service-.31-Math.hypot(sy*Math.cos(.19),Math.max(sx,sz)*Math.sin(.19))*1.26);
part('aegis-freight-tug',AEGIS_FREIGHT_BAY.x,AEGIS_FREIGHT_BAY.z,service,AEGIS_FREIGHT_BAY.w,AEGIS_FREIGHT_BAY.d,AEGIS_FREIGHT_BAY.h,'freight-tug');
part('aegis-freight-charger',AEGIS_FREIGHT_BAY.chargerX,AEGIS_FREIGHT_BAY.chargerZ,service,.65,.29,1.55,'freight-charger');
export const REFUGE_STRUCTURE=Object.freeze(structures);
// The four chairs around each dining table are visible separate bodies.
// Keep this shared placement data independent of the furniture renderer.
export const ARCHIVE_CHAIRS=Object.freeze([
 {id:'archives-reader-west',x:14.27,y:upper,z:20.81,side:-1},
 {id:'archives-reader-east',x:15.73,y:upper,z:20.81,side:-1},
 {id:'archives-index-seat',x:23.36,y:upper,z:22.14,side:1}
].map(c=>Object.freeze({...c,w:.43,d:.44,h:.90})));
export const REFUGE_DINING_CHAIRS=Object.freeze(REFUGE_STRUCTURE.filter(a=>a.kind==='dining').flatMap(a=>[-1,1].flatMap(i=>[-1,1].map(j=>Object.freeze({id:a.id+'-chair-'+i+'-'+j,table:a.id,x:a.x+i*a.w*.27,z:a.z+j*(a.d*.5+.35),y:a.y,side:j,w:.43,d:.44,h:.90})))));

// Fixed staff positions are shared by character art and collision.
export const REFUGE_STAFF=Object.freeze([
 {id:'briefing-officer',x:-20.8,y:social,z:21.4,yaw:-Math.PI/2},
 {id:'canteen-operator-a',x:16.2,y:social,z:16.83,yaw:0},
 {id:'canteen-operator-b',x:22,y:social,z:16.83,yaw:.1},
 {id:'logistics-operator',x:13.45,y:service,z:23.2,yaw:.25},
 {id:'habitant-ouest',x:-23.8,y:upper,z:13.76,yaw:-.20},
 {id:'habitant-est',x:23.6,y:upper,z:13.32,yaw:.43},
 {...FORUM_WELCOME.operator,y:social},
 ...RADIO_OPERATORS,
 ...RD_STAFF,
]);
export const REFUGE_PLANTERS=Object.freeze([[-24.4,35.8],[-15.6,35.8],[13.17,30.7],[24.6,30.4]].map(([x,z],i)=>({id:'pot-'+i,x,z,y:social,hx:.35,hz:.35,height:.52})));
export const insideRefugeRect=(p,b)=>p.x>=b.x1-1e-6&&p.x<=b.x2+1e-6&&p.z>=b.z1-1e-6&&p.z<=b.z2+1e-6;
export function stairAt(x,z){return REFUGE_STAIRS.find(s=>Math.abs(x-s.x)<=s.width/2+1e-6&&z>=s.z0-1e-6&&z<=s.z1+1e-6);}
export function stairY(s,z){const i=Math.min(s.steps,Math.max(0,Math.floor((z-s.z0)/(s.z1-s.z0)*s.steps+1e-6)));return s.high+(s.low-s.high)*i/s.steps;}
function surfaces(x,z,nano=false){
 const levels=[...REFUGE_DECKS,...(nano?RD_NANO_DECKS:[])].filter(r=>insideRefugeRect({x,z},r)).map(r=>({id:r.id,height:r.y})).concat(upperGallerySurfaces(x,z));
 const stair=stairAt(x,z);if(stair)levels.push({id:stair.id,height:stairY(stair,z)});
 for(const d of FORUM_BRIDGE_DECKS)if(insideRefugeRect({x,z},d))levels.push({id:d.id,height:d.y});
 if(forumStairAt(x,z))levels.push({id:FORUM_BRIDGE_STAIR.id,height:forumStairHeight(z)});

 return levels.concat(zcSurfaces(x,z)).sort((a,b)=>b.height-a.height);
}
// Only guard the refuge perimeter: an opening is safe whenever a real
// walking surface (including a lower interior floor) exists beneath it.
// This is an invisible movement constraint, not a raised physical railing:
// the art, camera, companions and inner rail collisions stay unchanged.
function refugeSupportBelow(x,z,max,nano=false){
 for(const d of [...REFUGE_DECKS,...(nano?RD_NANO_DECKS:[])])if(d.y<=max&&insideRefugeRect({x,z},d))return true;
 for(const d of FORUM_BRIDGE_DECKS)if(d.y<=max&&insideRefugeRect({x,z},d))return true;
 const stair=stairAt(x,z);if(stair&&stairY(stair,z)<=max)return true;
 if(forumStairAt(x,z)&&forumStairHeight(z)<=max)return true;
 return zcSupport(x,z,max)||upperGallerySurfaces(x,z).some(s=>s.height<=max);
}
export function refugePerimeterCanWalk(x,z,radius=0,player,nano=false){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 // A small headroom margin admits adjacent rising treads, even when the
 // player's circular footprint reaches several steps ahead of their feet.
 const max=Number.isFinite(player?.elevation)?player.elevation+1.25:Infinity;
 if(!refugeSupportBelow(x,z,max,nano))return false;
 const r=Math.max(0,Number.isFinite(radius)?radius:0);
 if(!r)return true;
 const exposed=(a,b)=>Number(!refugeSupportBelow(a-r,b,max,nano))+Number(!refugeSupportBelow(a+r,b,max,nano))+Number(!refugeSupportBelow(a,b-r,max,nano))+Number(!refugeSupportBelow(a,b+r,max,nano));
 const next=exposed(x,z);
 if(next===0)return true;
 // Let a character already touching an edge move along it or back inside;
 // never move the centre outside, nor worsen the existing overhang.
 return Number.isFinite(player?.x)&&Number.isFinite(player?.z)&&refugeSupportBelow(player.x,player.z,max,nano)&&next<=exposed(player.x,player.z);
}
export function createRefugeTraversal(layout={}){
 const nano=!!layout.nanoTreatment;return{surfaces:(x,z)=>surfaces(x,z,nano),canWalk:(x,z,r,p)=>refugePerimeterCanWalk(x,z,r,p,nano),height:(x,z,_time,max=Infinity)=>surfaces(x,z,nano).find(s=>s.height<=max+1e-6)?.height??-24,
  bounds:{minX:-93,maxX:101,minZ:-29,maxZ:65},routes:[],lifts:[],routeForSurface:()=>null,maxMoveStep:.14};
}
export function extendRefugeLayout(layout){
 layout.bounds={x1:-26.85,x2:100.8,z1:-11.4,z2:65};
 layout.rooms.push(...REFUGE_ROOMS);
 layout.stations=layout.stations.filter(s=>s.id!=='mission').concat(REFUGE_STATIONS);
 layout.doors.push(...REFUGE_DOORS);
 layout.colliders=layout.colliders.filter(c=>c.kind!=='porte de mission'&&!(c.kind==='limite de planque'&&c.z>11));
 layout.colliders.push({id:'lounge-tv-assembly',kind:'lounge-media',x:-22.85,z:28.81,y:-3.91,hx:.92,hz:.165,height:1.50});
 for(const r of RESISTANCE_ROOMS)for(const [i,[kind,x,z,w,d,height]] of r.props.entries())layout.colliders.push({id:r.id+'-'+kind+'-'+i,kind:'resistance-furniture',x,z,y:social,hx:w/2,hz:d/2,height});
 for(const a of REFUGE_STRUCTURE.filter(a=>a.id!=='rd-access-infill'))layout.colliders.push({id:a.id,kind:a.kind,x:a.x,z:a.z,y:a.y,hx:a.w/2,hz:a.d/2,height:a.h});
 // The annex shell and furniture are Blender-authored, not rendered a second
 // time by createRefugeArt. Navigation uses the exact authoring envelopes.
 for(const a of DORM_ANNEX_WALLS)layout.colliders.push({id:a.id,kind:a.kind,x:a.x,z:a.z,y:a.y,hx:a.w/2,hz:a.d/2,height:a.h});
 for(const a of DORM_ANNEX_FIXTURES)layout.colliders.push({id:a.id,kind:'resident-furniture',x:a.x,z:a.z,y:a.y,hx:a.w/2,hz:a.d/2,height:a.h,mantle:false,traversalFloor:true});
 for(const a of [...RESIDENT_BUNKS.map(b=>({...b,id:'resident-lit-'+b.n})),...RESIDENT_FIXTURES])
  layout.colliders.push({id:a.id,kind:'resident-furniture',x:a.x,z:a.z,y:social,hx:a.w/2,hz:a.d/2,height:a.h,mantle:false,traversalFloor:true});
 for(const a of [...REFUGE_DINING_CHAIRS,...ARCHIVE_CHAIRS])layout.colliders.push({id:a.id,kind:a.id.startsWith('archives-')?'archive-chair':'dining-chair',x:a.x,z:a.z,y:a.y,hx:a.w/2,hz:a.d/2,height:a.h});
 for(const a of REFUGE_PLANTERS)layout.colliders.push({...a,kind:'refuge-planter'});
 for(const a of REFUGE_STAFF)layout.colliders.push({id:a.id,kind:'refuge-staff',mobile:a.id!=='briefing-officer',x:a.x,z:a.z,y:a.y,hx:.32,hz:.32,height:1.82});
 for(const a of REFUGE_DECKS.slice(1))layout.colliders.push({id:a.id,kind:'deck',x:(a.x1+a.x2)/2,z:(a.z1+a.z2)/2,y:a.y-.44,hx:(a.x2-a.x1)/2,hz:(a.z2-a.z1)/2,height:.44,walkableSurface:true});
 for(const s of REFUGE_STAIRS){
  const run=(s.z1-s.z0)/s.steps;
  for(let i=0;i<s.steps;i++)for(const side of [-1,1]){
   const z=s.z0+(i+.5)*run;
   layout.colliders.push({kind:'stair-rail',x:s.x+side*s.width/2,z,y:stairY(s,z)-.35,hx:.12,hz:run/2+.011,height:1.55});
  }
 }
 layout.colliders.push(...RD_COLLIDERS.map(c=>({...c})));
 addUpperGalleryLayout(layout);addForumBridgeColliders(layout);
 layout.refugeRevision=2;
 return layout;
}
