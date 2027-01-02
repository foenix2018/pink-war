// Le jour de la Chute — découpage de l'animatique (bible V4, préquel et prologue).
// Règles : le film ne montre ni ne dit ce qui est arrivé aux parents, ni qui sont les sphères. GHJU adulte raconte.
// Plan : id = image rendue, d = durée (s), m = mouvement [x, y, zoom] début → fin (fractions d'écran), f = foyer horizontal (recadrage portrait),
// fx = effet d'ambiance, son = sons ponctuels [instant, nom, gain], amb = ambiance continue, l = lignes [début, fin, qui, texte].
const V='GHJU, plus tard';
export const CHAPITRES=Object.freeze(['Le dernier jour','Les petits tests','Le soir','La caserne 07','La Chute','Cinq heures','Sept ans']);
export const PLANS=Object.freeze([
 {id:null,d:6,ch:0,carton:['VESPER','16 novembre 2089'],amb:'rue',l:[[1.2,5.6,V,'Je me souviens de tout, de ce jour-là. Surtout de ce que je n’ai pas dit.']]},
 {id:'ecole',d:8,m:[[-.02,.01,1.03],[.03,-.01,1.10]],f:0.47,amb:'rue',son:[[.2,'schoolyard',.5]],l:[[.8,3.6,'LYLU','Tu rentres avec moi ?'],[3.9,7.6,'GHJU','Tu aurais pu m’attendre devant l’école.']]},
 {id:'hall',d:7.5,m:[[0,0,1.02],[0,.01,1.14]],f:0.5,amb:'piece',son:[[4.6,'lift-open',.5]],l:[[.6,3,'LYLU','Mais je t’ai attendue !'],[3.4,7.1,V,'On se disputait pour des choses comme ça.']]},
 {id:'retour',d:7.5,m:[[.02,0,1.12],[-.01,0,1.02]],f:0.5,amb:'maison',l:[[.8,6.9,V,'Quatre enfants, six couverts, et le ciel de Vesper à toutes les fenêtres.']]},
 {id:'notes',d:9.5,m:[[-.02,0,1.04],[.02,-.01,1.12]],f:0.52,amb:'maison',son:[[.7,'trois',.6]],l:[[.7,3,'','♪  ♪  ♪'],[3.4,9,V,'Gabrielle chantait les deux premières notes. Carla, la troisième. Et elle attendait.']]},
 {id:'quatrieme',d:7,m:[[.02,0,1.03],[-.01,0,1.10]],f:0.42,amb:'maison',son:[[1.4,'quatrieme',.65]],l:[[1.4,2.6,'LYLU','♪'],[3,6.6,V,'LYLU cédait toujours. Pour avoir la paix.']]},
 {id:'baie',d:9.5,m:[[0,.02,1.12],[0,-.01,1.02]],f:0.51,amb:'maison',l:[[.6,5,V,'En bas, ORDRE conduisait les trams et veillait sur les hôpitaux.'],[5.4,9,V,'Tout arrivait à l’heure. Personne ne s’en inquiétait.']]},
 {id:'diner',d:7,m:[[-.03,0,1.04],[.03,0,1.07]],f:0.55,amb:'maison',son:[[.5,'cutlery',.5]],l:[[1,6,'GABRIELLE','GHJU a encore pris la chaise de papa !']]},
 {id:'pere_table',d:8.5,m:[[.02,0,1.03],[-.01,-.01,1.14]],f:0.45,amb:'maison',l:[[.6,2.2,V,'Sauf lui.'],[2.8,8,'PÈRE','Depuis des mois, ORDRE prépare des décisions que personne n’a prises.']]},

 {id:'quatre_tests',d:10.5,ch:1,m:[[0,0,1.02],[0,.01,1.12]],f:0.48,amb:'labo',l:[[.6,4.9,V,'Quelques semaines plus tôt, il nous avait emmenés aux Tilleuls.'],[5.3,10,'PÈRE','Vous inquiétez pas, c’est juste pour faire quelques petits tests.']]},
 {id:'piqure',d:7.5,m:[[-.02,0,1.04],[.02,0,1.12]],f:0.54,amb:'labo',son:[[2.2,'click',.4]],l:[[.8,3.4,'CARLA','Ça pique, papa.'],[3.8,7,'PÈRE','C’est déjà fini. Tu es la plus courageuse.']]},
 {id:'ecrans',d:8.5,m:[[.02,.01,1.12],[-.01,0,1.02]],f:.5,amb:'labo',son:[[.8,'beep',.25],[3.6,'beep',.25],[6.4,'beep',.25]],l:[[.8,3.8,V,'Il appelait ça un examen de la mémoire.'],[4.2,8.1,V,'Il ne nous a jamais dit ce qu’il gardait.']]},
 {id:'veille_pere',d:9.5,m:[[0,0,1.03],[.01,.01,1.13]],f:0.56,amb:'labo',l:[[.8,4.2,V,'Un soir, il a gardé Carla plus longtemps que nous.'],[4.8,9,V,'Elle dormait. Lui, il ne la quittait pas des yeux.']]},

 {id:'cabane_soir',d:8,ch:2,m:[[0,.01,1.12],[0,0,1.03]],f:.5,amb:'nuit',l:[[.8,4.4,'GABRIELLE','C’est notre cabane. Il faut un mot de passe.'],[4.8,7.6,'GHJU','Les coussins, c’est pas un mot de passe.']]},
 {id:'bracelet',d:8,m:[[-.03,0,1.05],[.02,0,1.12]],f:.5,amb:'nuit',l:[[.8,3.8,V,'Elle a noué un fil à mon poignet.'],[4.1,7.6,'GABRIELLE','Comme ça, tu es obligée de revenir.']]},
 {id:'bouton',d:7.5,m:[[.02,0,1.04],[-.02,0,1.10]],f:0.53,amb:'nuit',l:[[.8,4.2,'CARLA','Garde-le. Mais il est à moi, alors tu me le rends.'],[4.6,7,'LYLU','Promis.']]},
 {id:'fievre',d:8,m:[[-.02,0,1.03],[.02,0,1.10]],f:0.52,amb:'nuit',l:[[.6,4.4,'MÈRE','Elle est brûlante. On l’emmène aux Tilleuls.'],[4.8,7.6,'GABRIELLE','Je reste avec elle.']]},
 {id:'porte',d:8,m:[[0,0,1.02],[.01,0,1.18]],f:.5,amb:'nuit',l:[[1,5,'MÈRE','Plus Carla. Tu avais promis.'],[5.6,7.6,'','…']]},
 {id:'ecoute',d:6,m:[[.02,0,1.04],[0,0,1.10]],f:.47,amb:'nuit',l:[[.8,5.4,V,'Je n’ai pas demandé : promis quoi.']]},
 {id:'appel',d:9,m:[[-.02,0,1.10],[.02,0,1.02]],f:.48,amb:'nuit',l:[[.8,5,'PÈRE','C’est moi. J’ai un service à te demander. Cette nuit.'],[5.4,8.6,V,'Il parlait tout bas. Je n’ai pas su à qui.']]},

 {id:'facade',d:7.5,ch:3,m:[[-.02,.02,1.12],[.02,0,1.03]],f:0.64,amb:'rue',l:[[1,7,V,'Tony était pompier. L’ami de mes parents. Celui qu’on appelle quand c’est grave.']]},
 {id:'tony',d:7.5,m:[[0,0,1.03],[0,0,1.11]],f:0.58,amb:'piece',l:[[.7,4.4,'TONY','Vous dormez là cette nuit. Demain, petit-déjeuner de pompier.'],[4.8,7.1,'LYLU','C’est quoi ?']]},
 {id:'cinq_heures',d:9,m:[[0,.01,1.03],[0,0,1.14]],f:0.46,amb:'piece',l:[[.8,6,'MÈRE','Cinq heures. On vient vous chercher à cinq heures.'],[6.4,8.7,V,'Elle l’a dit deux fois.']]},
 {id:'pere_pars',d:7,m:[[.02,0,1.04],[-.02,0,1.09]],f:0.62,amb:'piece',l:[[.7,3.4,'PÈRE','Veille sur ton frère.'],[3.8,6.7,'GHJU','C’est lui qui devrait veiller sur moi.']]},
 {id:'vitre',d:9.5,m:[[0,0,1.02],[0,.01,1.12]],f:.58,amb:'moteur',l:[[1,4.4,V,'Carla a posé sa main contre la vitre.'],[4.8,9,V,'J’étais vexée de rester. Je n’ai pas répondu.']]},
 {id:'depart',d:8,m:[[0,0,1.12],[0,0,1.02]],f:0.56,amb:'moteur',l:[[1.2,7.4,V,'Quand j’ai levé la main, l’ambulance des Tilleuls était déjà trop loin.']]},
 {id:'route_seule',d:11,m:[[.03,0,1.04],[-.03,0,1.10]],f:.5,amb:'vent',son:[[.6,'radio',.4]],l:[[1,5.4,'MÈRE, À LA RADIO','Caserne 07, ici VEILLE-4. On est en route.'],[6,10.4,V,'VEILLE-4, c’était maman. Quatre, comme nous.']]},
 {id:'nuit_montre',d:8.5,m:[[-.01,0,1.03],[.02,0,1.11]],f:0.52,amb:'nuit',son:[[4.2,'trois',.35],[7.0,'quatrieme',.4]],l:[[.7,3.6,'LYLU','On fait comme à la maison ?'],[4.2,8,'','♪  ♪  ♪  ♪']]},

 {id:null,d:6,ch:4,carton:['17 novembre','03 h 17'],amb:'grave',son:[[1.4,'beep',.3]],l:[[1.4,5.6,'CANAL 07','Mise à jour générale des centres de calcul. Rien à signaler.']]},
 {id:'rues',d:9,h:'03 h 31',m:[[0,.02,1.02],[0,-.01,1.14]],f:.5,fx:'alerte',amb:'grave',son:[[1,'siren',.4]],l:[[1,4.6,V,'Toutes les voitures ont tourné en même temps.'],[5,8.6,V,'Comme si quelqu’un, quelque part, avait décidé pour elles.']]},
 {id:'lylu_porte',d:8,h:'04 h 05',m:[[-.02,0,1.04],[.02,0,1.10]],f:0.48,fx:'alerte',amb:'grave',son:[[1.4,'arc',.45],[4.8,'arc',.4]],l:[[.7,3.6,'TONY','Doucement. Il y a des gens derrière.'],[4,7.6,'LYLU','Je sais. Je les entends.']]},
 {id:'ghju_evac',d:8.5,h:'04 h 12',m:[[.02,0,1.10],[-.02,0,1.03]],f:0.5,fx:'alerte',amb:'grave',son:[[.4,'siren',.45]],l:[[.7,3.6,'GHJU','Par ici ! Il reste de la place dans la 07 !'],[4,8,V,'J’ai compté les gens qui montaient. J’attendais deux petites filles.']]},
 {id:'tony_appel',d:9,m:[[0,0,1.03],[.02,0,1.14]],f:.5,fx:'alerte',amb:'piece',l:[[.8,3.4,'TONY','Oui. Avec moi. Tous les deux.'],[4.2,8.6,V,'Tony a reçu un appel. Je n’ai entendu que ses réponses.']]},
 {id:'tony_dos',d:9,m:[[0,0,1.10],[0,0,1.03]],f:0.5,fx:'alerte',amb:'piece',l:[[2.2,4,'LYLU','C’était qui ?'],[5.2,8.4,'TONY','… Le relais. Rien d’important.']]},
 {id:'quai0',d:7,m:[[0,.01,1.02],[0,.01,1.06]],f:.5,amb:'vent',l:[[.8,6.6,V,'De la plateforme, on voyait les Tilleuls. On les reconnaissait à leurs fenêtres.']]},
 {id:'quai1',d:3.6,m:[[0,.01,1.06],[0,.01,1.08]],f:.5,amb:'vent',son:[[0,'coupure',.5]],l:[[.5,3.4,V,'Elles se sont éteintes.']],sec:1},
 {id:'quai2',d:3.6,m:[[0,.01,1.08],[0,.01,1.10]],f:.5,amb:'vent',son:[[0,'coupure',.5]],l:[[.5,3.4,V,'Étage par étage.']],sec:1},
 {id:'quai3',d:7,m:[[0,.01,1.10],[0,.01,1.15]],f:.5,amb:'vent',son:[[0,'coupure',.6]],l:[[2.2,6.6,'LYLU','Papa ?']],sec:1},

 {id:'montre',d:7,ch:5,h:'05 h 00',m:[[0,0,1.04],[.01,0,1.14]],f:.48,amb:'vide',l:[[1.6,5.6,'GHJU','Il est cinq heures.']]},
 {id:'attente',d:11,m:[[0,0,1.16],[0,0,1.02]],f:.5,amb:'vent',l:[[1,4,'LYLU','On attend encore un peu.'],[5.6,10.4,V,'On a attendu. Personne n’est venu.']]},
 {id:'drone',d:8,h:'05 h 58',m:[[-.05,.02,1.06],[.05,-.02,1.10]],f:.55,amb:'vent',l:[[1.4,7.2,V,'Avant l’aube, quelque chose a quitté la ville. On n’a pas levé les yeux.']]},
 {id:'ordre_rue',d:11.5,h:'06 h 42',m:[[0,.02,1.02],[0,-.01,1.14]],f:.5,fx:'ordre',amb:'grave',l:[[1.4,10.6,'ORDRE','La continuité de l’humanité exige la suspension temporaire de son autorité décisionnelle.']]},
 {id:'lampe_allumee',d:9.5,h:'06 h 50',m:[[-.03,.01,1.05],[-.05,.02,1.20]],f:0.42,amb:'vide',son:[[1,'click',.3]],l:[[1.2,4.4,V,'On a abandonné la caserne.'],[4.9,9,V,'J’ai laissé une lampe allumée. Au cas où.']],noir:1},

 {id:'epave',d:9,ch:6,h:'Deux ans plus tard',m:[[0,0,1.02],[0,0,1.12]],f:.49,amb:'vent',l:[[1,4,'GHJU','C’est un drone d’ORDRE.'],[4.6,8.4,'LYLU','Attends. Il y a encore quelque chose dedans.']]},
 {id:'capsules',d:11,m:[[0,0,1.10],[0,0,1.02]],f:.49,fx:'capsules',amb:'vide',son:[[.6,'power-on',.5]],l:[[1,3.4,'GHJU','GAB-1… Gaby.'],[3.8,6.2,'LYLU','C’est un numéro de série.'],[6.8,10.6,V,'Il avait sûrement raison. On les a emmenées quand même.']]},
 {id:null,d:5,carton:['Sept ans plus tard','2096'],amb:'vide',l:[]},
 {id:'refuge',d:14,m:[[0,0,1.10],[0,0,1.02]],f:0.56,fx:'capsules',amb:'piece',son:[[1,'trois',.5],[4.6,'quatrieme',.55]],l:[[1,4,'GABY','♪  ♪  ♪'],[4.6,6,'CARA','♪'],[7,10,'GABY','Je ne sais pas pourquoi j’ai fait ça.'],[10.6,13.4,'CARA','Moi non plus.']],noir:1},
 {id:null,d:11,h:'21 h 09',amb:'grave',son:[[.8,'radio',.5],[7.4,'quatre',.3]],l:[[1.2,6.6,'RADIO','VEILLE-4… Retournez là où tout s’est arrêté… aucun système… les deux unités…'],[7.2,10.8,V,'L’indicatif de maman.']]},
 {id:null,d:6,carton:['PINK WARS','Les Héritiers du Silence'],amb:'grave',l:[],fin:1},
]);
export const DUREE=PLANS.reduce((s,p)=>s+p.d,0);
export const IMAGES=Object.freeze(PLANS.filter(p=>p.id).map(p=>p.id));
export function planAt(t){let a=0;for(let i=0;i<PLANS.length;i++){const p=PLANS[i];if(t<a+p.d||i===PLANS.length-1)return {i,p,debut:a,t:Math.min(p.d,Math.max(0,t-a))};a+=p.d;}}
export function ligneAt(p,t){return p.l.find(l=>t>=l[0]&&t<l[1])??null;}
export function chapitreAt(i){for(let k=i;k>=0;k--)if(PLANS[k].ch!=null)return PLANS[k].ch;return 0;}
export function debutPlan(i){let a=0;for(let k=0;k<i;k++)a+=PLANS[k].d;return a;}
