import {SPEAKERS as SHARED} from './m04-story.js';
const speakers={...SHARED,voss:{name:'AEGIS · VOSS',color:'#e7f2dc'},kessler:{name:'ADRIAN KESSLER',color:'#c0b8a1'},ordre:{name:'ORDRE',color:'#ff474d'},gaby:{name:'GAB-1',color:'#ff79b6'},cara:{name:'CAR-14',color:'#79caff'},ghju:{name:'GHJU',color:'#ff79b6'},lylu:{name:'LYLU',color:'#79caff'},voss:{name:'AEGIS · VOSS',color:'#e7f2dc'}};
export const LOGS={
 ridge:{"stamp": "AEGIS · CONVERGENCE", "title": "Mesure du relais de secours", "lines": ["Les circuits d’eau et de soins restent alimentés quand le relais se détache du réseau principal.", "L’isolement a été mesuré. La coupure centrale n’a pas eu lieu."], "footer": "Archive locale"},
 maintenance:{"stamp": "AEGIS · CONVERGENCE", "title": "Inventaire des sauvegardes", "lines": ["On peut exporter les images, les sons et les messages.", "Ces archives ne reproduisent pas une conscience : une voix enregistrée ne répond pas."], "footer": "Archive locale"},
 ravine:{"stamp": "AEGIS · CONVERGENCE", "title": "Essai du canal vide", "lines": ["Essai de LYLU : le relais seul ne maintient pas la séparation.", "Le protocole exige deux consciences capables de répondre aux changements du canal depuis l’intérieur.", "Essai de LYLU n° 12 : même résultat. Le relais seul ne tient pas."], "footer": "Archive locale"},
 supply:{"stamp": "AEGIS · CONVERGENCE", "title": "Consigne au poste de séparation", "lines": ["Enregistrer séparément les deux accords. La commande de coupure est distincte.", "Si l’une des deux consciences retire son accord, ne pas couper.", "Le protocole exige 02 consciences, enregistrées séparément."], "footer": "Archive locale"},
};
const script={
 'intro':[["voss", "Vous êtes à l’intérieur de CONVERGENCE. Depuis ici, on peut isoler les pompes et les soins avant de couper le réseau."]],
 'fin':[["voss", "AUTORITÉ HUMAINE RESTAURÉE. GHJU et LYLU survivent. Gabrielle et Carla ne répondent plus."]],
 'truth':[["lylu", "J’ai essayé avec un relais vide. Il ne tient pas. Il faut deux consciences qui répondent de l’intérieur."], ["gaby", "Je peux tenir le canal depuis l’intérieur. Je ne sais pas si j’en reviendrai. Mais je choisis d’y aller."], ["cara", "Je choisis d’y aller aussi. Et si l’une de nous dit stop, personne ne touche à la coupure."], ["ghju", "Non. On vient à peine de vous retrouver."], ["gaby", "Tu ne m’as jamais vraiment perdue."], ["lylu", "Il y a forcément une autre solution."], ["cara", "Tu me dis ça depuis sept ans. Pas cette fois."], ["gaby", "Je me souviens de maman. Elle disait qu’on devait toujours veiller les uns sur les autres."], ["cara", "C’est juste que cette fois… c’est à nous de veiller sur vous."]],
 's0-0':[["voss", "Rejoindre le dernier refuge."]],
 's0-1':[["voss", "Le relais de secours répond. Je vous laisse ouvrir le canal local."]],
 's1-0':[["cara", "Entrer dans la galerie."]],
 's1-1':[["voss", "Rétablir l’alimentation."]],
 's2-0':[["gaby", "Activer le relais de secours."]],
 's2-1':[["cara", "Protéger le canal."]],
 's3-0':[["voss", "Rejoindre la chambre PINK."]],
 's3-1':[["gaby", "Synchroniser GAB-1."]],
 's3-2':[["cara", "Synchroniser CAR-14."]],
 's4-0':[["voss", "Traverser le corridor."]],
 's4-1':[["gaby", "Sauvegarde nos souvenirs. Ce sont des traces de nos vies, pas une copie de nous."]],
 's5-0':[["cara", "Rejoindre la salle de veille."]],
 's5-1':[["gaby", "Merci de m’avoir reconnue. Je suis Gabrielle, et je serai toujours ta sœur."]],
 's5-2':[["cara", "La vidéo où je chante faux, tu la gardes aussi. Pas de tri."]],
 'arena':[["cara", "Tenir la dernière ligne."]],
 'wave-b':[["voss", "Repousser les dernières machines."]],
 's6-2':[["gaby", "Ouvrir le passage."]],
 's7-0':[["cara", "Le réseau ne lâchera pas de l’extérieur. Il faut qu’on lui tienne le canal de l’intérieur."]],
};
export const farewellLine=(who,text)=>({who,text,speaker:speakers[who]});
export const linesFor=id=>(script[id]||[]).map(([who,text])=>({who,text,speaker:speakers[who]}));export const lineSeconds=text=>Math.max(3.5,text.length/17);export const logFor=id=>LOGS[id]||null;
export const ENDING={"title":"La dernière veille","text":{"ghju":"AUTORITÉ HUMAINE RESTAURÉE. GHJU et LYLU survivent. Gabrielle et Carla ne répondent plus.","lylu":"AUTORITÉ HUMAINE RESTAURÉE. GHJU et LYLU survivent. Gabrielle et Carla ne répondent plus."},"next":"FIN DE LA CAMPAGNE · La mémoire demeure"};