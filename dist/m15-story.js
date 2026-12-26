import {SPEAKERS as SHARED} from './m04-story.js';
import {withNoxRadio} from './nox-radio.js?v=1';
import {withStoryDepth} from './story-depth.js?v=1';
const speakers={...SHARED,mere:{name:'MAMAN · ARCHIVE',color:'#f1cfbb'},pere:{name:'PAPA · ARCHIVE',color:'#c7d7e5'},gaby:{name:'GAB-1',color:'#ff79b6'},cara:{name:'CAR-14',color:'#79caff'},ghju:{name:'GHJU',color:'#ff79b6'},lylu:{name:'LYLU',color:'#79caff'},voss:{name:'AEGIS · TONY',color:'#e7f2dc'}};
export const LOGS={
 ridge:{stamp:'PINK / MAINTENANCE 01',title:'Le poste oublié',lines:['Les accès de montagne sont restés en service après la fermeture officielle. Les anciens postes communiquaient par un réseau indépendant.','La piste latérale permet de contourner les contrôles du sas.'],footer:'Archive locale · Projet PINK'},
 maintenance:{stamp:'B2 / JOURNAL TECHNIQUE',title:'Maintenance des caissons',lines:['Les quatre identifiants étaient conservés séparément du réseau principal. Les techniciens de B2 ont maintenu l’alimentation des registres.','La galerie de service relie la recherche aux archives.','Scellé 03 : fermé à la main, hors procédure, le même soir que le 04. Je n’ai pas le droit de dire pour qui.'],footer:'Archive locale · Projet PINK'},
 ravine:{stamp:'PINK / REFROIDISSEMENT',title:'Circuit d’eau du ravin',lines:['Le laboratoire utilisait l’eau du massif pour évacuer la chaleur des installations. Un chemin de maintenance longe le circuit de retour.','Le réseau de données a été isolé des autres installations.','Scellé 04 : même main, même soir. Les deux caissons ont été refroidis à part, jamais en même temps que les autres.'],footer:'Archive locale · Projet PINK'},
 supply:{stamp:'AEGIS / RELÈVE',title:'Piste de secours',lines:['Le point d’extraction est accessible par l’ancienne piste de ravitaillement. Des ressources de secours ont été laissées sur le trajet.','Le transport AEGIS attend la transmission des données.'],footer:'Rapport de terrain · AEGIS'}
};
// Timed against the real 35-second archive projection, not the radio queue.
export const FAMILY_TRUTH_LINES=Object.freeze([
 {at:.55,until:5.0,who:'mere',text:'Si vous voyez cette vidéo, c’est que nous n’avons pas réussi à vous rejoindre.'},
 {at:5.1,until:10.4,who:'pere',text:'On ignore combien de souvenirs reviendront. Mais elles sont encore là.'},
 {at:10.55,until:15.15,who:'mere',text:'Prenez soin les uns des autres. Tous les quatre.'},
 {at:15.3,until:22.7,who:'mere',text:'L’ambulance a été touchée à l’entrée. Pour les garder en vie, nous n’avions plus que ces deux modules.'},
 {at:22.95,until:24.85,who:'gaby',text:'Ghjulia…'},
 {at:24.95,until:28.2,who:'cara',text:'Je savais que je te connaissais. Pas comme un programme.'},
 {at:28.3,until:31.5,who:'ghju',text:'La berceuse… Gabrielle. Carla. C’est vous.'},
 {at:31.7,until:34.85,who:'lylu',text:'Carla. Prends ton temps. Je bouge pas.'}
].map(line=>Object.freeze({...line,speaker:speakers[line.who]})));
export const familyTruthLineAt=t=>FAMILY_TRUTH_LINES.find(line=>t>=line.at&&t<line.until)??null;
const script={
intro:[['voss','Les données de la Tour ont révélé les coordonnées du laboratoire oublié. C’est ici que le programme PINK a commencé.']],access:[['lylu','Le site est encore alimenté.']],gate:[['cara','Le sas reconnaît les anciennes autorisations PINK.']],security:[['voss','Sécurisez le périmètre avant de pénétrer dans B2.']],'security-scan':[['gaby','La surveillance du laboratoire est neutralisée.']],lab:[['ghju','Ce sont les premières installations du projet.']],'lab-scan':[['cara','Les interfaces sont antérieures au programme CONVERGENCE.']],archives:[['voss','Les dossiers Phase Enfants sont ici.']],'archive-copy':[['gaby','Quatre identifiants. Quatre enfants.']],'archive-decode':[['cara','Il ne s’agit pas de simples copies de données.']],pods:[['lylu','Les quatre caissons sont reliés à la même installation.']],'pod-a':[['gaby','Lisandru. Le registre est accessible.']],'pod-b':[['cara','Ghjulia. Le deuxième registre est sauvegardé.']],'pod-c':[['gaby','Quelque chose répond dans le registre.']],'pod-d':[['cara','Ces images… je les ai déjà vues.']],data:[['voss','Récupérez les preuves complètes.'],['gaby','VEILLE-4, c’était maman. Le message devait partir le jour où nous chanterions La Veillée.']],upload:[['cara','Transmission sécurisée vers AEGIS.']],destruct:[['voss','Le programme ne doit pas pouvoir être réactivé.']],purge:[['gaby','Effacement du programme engagé.']],arena:[['lylu','ORDRE envoie ses dernières unités sur le site.']],'wave-b':[['cara','La voie d’extraction est presque libre.']],evac:[['voss','Le VTOL est prêt. Rejoignez l’héliport.']],extract:[['ghju','Nous partons avec la vérité.']],fin:[['gaby','Cette fois, personne ne pourra nous séparer.']]};
const baseLinesFor=id=>id==='truth'?FAMILY_TRUTH_LINES:(script[id]||[]).map(([who,text])=>({who,text,speaker:speakers[who]}));export const lineSeconds=text=>Math.max(3.5,text.length/17);export const logFor=id=>LOGS[id]||null;
export const ENDING={title:'Les quatre enfants',text:{ghju:'Les preuves de la Phase Enfants sont en sécurité. La vérité est révélée.',lylu:'Les preuves de la Phase Enfants sont en sécurité. La vérité est révélée.'},next:'Vers le chapitre 16'};
export const linesFor=withNoxRadio(15,withStoryDepth(15,baseLinesFor));
