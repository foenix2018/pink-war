// Named support areas along the existing rescue route. Dimensions are in metres.
// Solid furniture uses this same envelope for decoration, navigation and projectiles.
const prop = (zone, id, type, x, z, width, depth, height, paint, {y=0, yaw=0}={}) =>
  Object.freeze({zone,id,type,x,z,y,hx:width/2,hz:depth/2,height,paint,yaw,kind:'vesper-furniture',surface:'metal',blocksInteraction:true});

export const STREET_EQUIPMENT = Object.freeze([
  prop('avenue','affectation des équipes','bench',-11,57,1.05,2.4,.95,'aegis',{yaw:Math.PI/2}),
  prop('avenue','arrêt des secours','bench',11,61,.96,2.6,.95,'transit',{yaw:-Math.PI/2}),
  prop('annexe','contrôle des admissions','desk',-39,27,2.8,1.35,1.2,'aegis'),
  prop('annexe','linge et oxygène','cabinet',-42,20,2.1,.85,1.85,'aegis'),
  prop('annexe','réserve de soins','stretcher',-35,48,1.95,.8,1.08,'aegis'),
  prop('atelier','contrôle des vérins','workbench',39,31,2.9,1.1,1.5,'workshop'),
  prop('atelier','rayonnage des pièces retournées','pipe-rack',38,18,2.4,.9,1.8,'workshop'),
  prop('depot','chariot de manutention','forklift',51,-8,2.35,1.25,2.2,'workshop',{yaw:Math.PI}),
  prop('depot','poste de réception du fret','desk',25,-28,2.4,1.0,1.15,'freight'),
  prop('retention','registre d’entrée','booth',68.1,66.1,2.2,2.2,2.55,'ordre',{yaw:-Math.PI/2}),
  prop('retention','effets personnels saisis','crate-stack',47,59,2.5,1.15,1.05,'freight'),
  prop('retention','alimentation du poste de garde','generator',73,56,2,1.05,1.25,'ordre'),
  prop('a3','banc de transmission','workbench',-25,-37,2.65,.88,1.18,'aegis',{y:5.06}),
  prop('a3','batteries du relais','batteries',-25,-31,1.9,.85,1.13,'aegis',{y:5.06}),
  prop('viaduc-ouest','transformateur de ligne A','transformer',-72.5,-55.4,2.18,1.95,2.87,'freight',{y:.12}),
  prop('viaduc-ouest','transformateur de ligne B','transformer',-69.5,-55.4,2.18,1.95,2.87,'freight',{y:.12}),
  prop('viaduc-ouest','entretien des chemins de câbles','cable-reel',-63,-53,1.48,1.04,1.3,'workshop'),
  prop('usine','gabarits de bras mécaniques','industrial-press',-53,-66,2.85,1.4,2.85,'ordre'),
  prop('usine','stock de carcasses de pompe','pipe-rack',-26,-84,2.9,1.0,2.1,'ordre'),
  prop('voie-est','maintenance de la route haute','generator',45,-47,2.45,1.25,1.55,'workshop'),
  prop('voie-est','raccords pour réseau incendie','pipe-rack',58,-48,3.8,1.65,1.85,'workshop'),
  prop('echangeur','enrouleur de dépannage','cable-reel',71,-62,1.8,1.35,1.6,'workshop'),
  prop('echangeur','armoire d’exploitation routière','cabinet',94,-49,1.2,1.2,1.9,'transit',{yaw:-Math.PI/2}),
  prop('gare','chariot des brancardiers','stretcher',90,-90,2.3,.85,1.15,'aegis'),
  prop('gare','caisse de chaînes et cales','crate-stack',84,-75,2.4,1.15,1.03,'freight'),
  prop('fracture','distribution du pylône','servers',8,-90,2.35,1.2,2.08,'ordre'),
  prop('fracture','refroidissement du pylône','pump',-8,-90,2.6,1.2,1.9,'ordre'),
]);

export const EVACUATION_BAYS = Object.freeze([
  ['avenue',-11,57,1.45,3.1,0],['annexe',-39,27,4.1,2.9,0], ['atelier',39,31,3.65,2.3,0],
  ['depot',51,-8,3.4,2.65,.018], ['retention',47,59,4.8,3.1,0], ['a3',-24,-37,3.5,2.4,5.06],
  ['viaduc-ouest',-71,-55.4,6.65,3.25,.12], ['usine',-53,-66,4.45,3.7,.016],
  ['voie-est',58,-48,4.4,2.4,0], ['echangeur',71,-62,2.8,2.5,.008], ['gare',90,-90,3.45,2.4,.008], ['fracture',8,-90,3.7,2.5,0]
]);
