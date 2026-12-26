// Diegetic action controller: only narrative checkpoints and original room props.
// A partial imprint is not a transferable backup; these labels deliberately describe fiction, not a medical procedure.
const a=(title,prompt,confirm,segments,{sound=null,done='',cancel=true}={})=>Object.freeze({title,prompt,confirm,segments:Object.freeze(segments.map(([label,seconds,sfx])=>Object.freeze({label,seconds,sfx}))),sound,done,cancel});
const actions=Object.freeze({
 lobby:a('Ascenseur · Vesper','La cabine est au niveau de la rue.','Appeler la cabine',[['Appel transmis',.9,'click'],['La cabine arrive',1.25,'lift-open']],{done:'Cabine disponible'}),
 lift:a('Ascenseur · cabine','Destination : étage 24.','Sélectionner le 24',[['Fermeture des portes',1.55,'lift-close'],['Montée vers le 24e étage',4.2,'lift-ride'],['Arrêt au palier',1.05,'lift-open']],{done:'Étage 24',cancel:false}),
 dinner:a('À table','La famille est réunie.','Rejoindre le dîner',[['Les assiettes sont servies',1.8,'cutlery']],{done:'Dîner familial'}),
 'lab-arrival':a('Tilleuls · poste de recherche','Quatre profils, consignés hors réseau.','Consulter le programme',[['Lecture du dossier local',1.15,'click'],['Vérification de l’isolement',1.85]],{done:'Empreintes partielles uniquement'}),
 'lab-exit':a('Tilleuls · dossier local','Les quatre mesures ne sont pas exploitables comme des sauvegardes.','Valider le dossier local',[['Vérification des quatre traces',1.8,'click'],['Dossier isolé · incomplet',1.4]],{done:'Déconnecté · Aucune copie utilisable'}),
 photo:a('Casier VEILLE','Conserver la photographie de famille et les badges.','Ranger la photographie',[['Photographie rangée',1.2,'click']],{done:'Casier VEILLE'}),
 veille:a('Équipement de secours','Vérifie ton matériel avant la garde.','Préparer l’équipement',[['Vérification du matériel',1.35,'click']],{done:'Équipement prêt'}),
 canal:a('Poste radio 07','Liaison locale encore disponible.','Écouter le canal',[['Canal 07 · écoute',1.3,'click']],{done:'03 h 17 · Rien à signaler'}),
 anomalies:a('Poste radio 07','Les itinéraires ne correspondent plus aux instructions.','Vérifier la liaison',[['Lecture du registre',1.4,'click']],{done:'03 h 31 · Anomalies'}),
 coupure:a('Liaison familiale','Tentative de joindre le complexe des Tilleuls.','Appeler les parents',[['Établissement de la liaison',1.3,'click'],['Pas de réponse',2.2]],{done:'Ligne interrompue'}),
 'adult-electronics':a('Étagères · récupération','Des équipements indépendants du réseau d’ORDRE.','Emporter le matériel',[['Inventaire du matériel',1.5,'click'],['Équipement récupéré',1.1]],{done:'Matériel · récupéré'}),
 'adult-battery':a('Stock · batteries','Alimentation locale du refuge.','Installer la batterie',[['Batterie disponible',1.2,'click'],['Alimentation locale',1.9,'power-on']],{done:'Batterie · installée'}),
 'adult-radio':a('Poste · radio indépendante','Le matériel et la batterie sont disponibles.','Raccorder la radio',[['Vérification du poste',1.2,'click'],['Liaison locale active',2.1,'power-on']],{done:'Radio · active'}),
 'adult-motif':a('Dernière lumière · AEGIS','Le refuge est alimenté. Allume le dernier luminaire.','Allumer le luminaire',[['Allumage de la lumière',1.8,'power-on']],{done:'Lumière active'}),
 'adult-brief':a('AEGIS · radio','Le relais A3 retransmet un ancien indicatif.','Écouter le signal',[['Réception en cours',1.5,'click'],['Indicatif reçu : VEILLE-4',1.8]],{done:'21 h 09 · VEILLE-4'})
});
const rescue=Object.freeze({
 'repli:ghju':a('Halte secours · canal 07','Garde le contact avec l’équipe qui assure l’évacuation.','Transmettre à la 07',[['Liaison locale',1.25,'click'],['Information confirmée',1.25]],{done:'Liaison maintenue'}),
 'repli:lylu':a('Halte secours · éclairage','L’équipe technique de Varenne manque de lumière.','Remettre les lampes',[['Lampes disponibles',1.35],['Éclairage remis à l’équipe',1.45,'click']],{done:'Lampes distribuées'}),
 'evac:ghju':a('Ambulance 07 · évacuation','Regroupe les civils au point de secours.','Accompagner les civils',[['Point d’évacuation identifié',1.3,'click'],['Civils orientés vers les secours',1.6]],{done:'Point de repli sécurisé'}),
 'evac:lylu':a('Halte secours · équipe technique','Vérifie que la liaison des secours fonctionne.','Vérifier la liaison',[['Équipe de Varenne',1.25,'click'],['Dernier contact confirmé',1.3]],{done:'Contact vérifié'})
});
const names={'sample-ghju':'GHJU','sample-lylu':'LYLU','sample-gab':'Gabrielle','sample-car':'Carla'};
export const ACTION_IDS=Object.freeze([...Object.keys(actions),...Object.keys(names),'repli','evac']);
export function actionFor(id,hero){if(rescue[id+':'+hero])return rescue[id+':'+hero];if(names[id])return a('Tilleuls · '+names[id],'Empreinte de recherche. Mesure non invasive, résultat partiel et hors réseau.','Commencer la mesure',[['Préparation de la station',1.05,'click'],['Empreinte partielle en cours',3.65],[id==='sample-car'?'Trace instable':'Résultat incomplet',1.3,'beep']],{done:id==='sample-car'?'Trace instable · non exploitable':'Trace partielle · non exploitable'});return actions[id]||null;}
export function durationOf(plan){return plan?.segments.reduce((n,x)=>n+x.seconds,0)||0;}
export function progressOf(plan,elapsed){if(!plan)return {index:-1,progress:0,segmentProgress:0,done:false,label:''};const duration=durationOf(plan),at=Math.max(0,Number(elapsed)||0);let start=0;for(let i=0;i<plan.segments.length;i++){const s=plan.segments[i];if(at<start+s.seconds)return {index:i,progress:Math.min(1,at/duration),segmentProgress:(at-start)/s.seconds,done:false,label:s.label};start+=s.seconds;}return {index:plan.segments.length-1,progress:1,segmentProgress:1,done:true,label:plan.done||'Terminé'};}
// Show actual derived mission inventory, never fabricated progress or unrelated campaign data.
export function adultInventory(stages,index){const ids=['adult-electronics','adult-battery','adult-radio'];return ids.map((id,i)=>({label:['Matériel','Batterie','Radio'][i],done:index>stages.findIndex(s=>s.id===id)}));}
export function liftFloor(progress){return Math.max(0,Math.min(24,Math.round(progress*24)));}
