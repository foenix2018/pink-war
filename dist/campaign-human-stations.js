import {ORDRE_REINFORCEMENTS} from './campaign-human-reinforcements.js?v=1';
// Postes fictionnels, placés sur les cartes de la campagne principale.
const CAMPAIGN_INITIAL_STATIONS=Object.freeze({
 3:[
  {"id":"depot","label":"Accès au dépôt logistique du Directoire","stage":"depot","x":14.5,"y":0.134,"z":-29,"yaw":4.3794226,"route":[[15.55,-29],[13.45,-29],[14.5,-29]],"bounds":[12,18.35,-32.85,-27]},
  {"id":"transfo","label":"Poste électrique du viaduc","stage":"transfo","x":-24.65,"y":0.134,"z":-73.2,"yaw":0.85,"route":[[-24.12,-72.02],[-23.08,-70.3],[-24.65,-73.2]],"bounds":[-27.0,-20.4,-75.1,-67.15]},
  {"id":"chaine","label":"Usine de reconditionnement","stage":"usine","x":-29,"y":0.134,"z":-88.5,"yaw":2.737552,"route":[[-27.95,-88.5],[-29,-87.45],[-29,-88.5]],"bounds":[-32.85,-25.15,-92,-84.65]},
 ],
 4:[
  {"id":"m04-relais-ouest","label":"Relais ouest du hangar de drones","stage":"relais","x":-85,"y":0,"z":23.07,"yaw":2.3717519336541653,"route":[[-84.4,22.7],[-83.9,22.7],[-83.9,24.3],[-85,23.07]],"bounds":[-91.6,-77.5,19.65,33.5]},
  {"id":"m04-relais-est","label":"Relais est de l’atelier serveur","stage":"relais","x":79.37,"y":0,"z":27.16,"yaw":-1.5707963267948966,"route":[[78.8,27.4],[78.8,28.8],[79.7,28.8],[79.37,27.16]],"bounds":[70,91.6,21,34]},
 ],
 5:[
  {"id":"m05-p9","label":"Accès aux pompes P9","stage":"vannes","x":-70.5,"y":0,"z":27.8,"yaw":1.0471995551797764,"route":[[-71,27.8],[-71,29.5],[-69.1,29.5],[-70.5,27.8]],"bounds":[-76,-64,23,33]},
 ],
 6:[
  {"id":"m06-presse","label":"Accès chantier de la presse à ferraille","stage":"ferraille","x":-60,"y":0,"z":58,"yaw":1.450003593762537,"route":[[-60.5,58],[-60.5,59.1],[-59.65,59.1],[-60,58]],"bounds":[-65,-50,55,70]},
  {"id":"m06-disjoncteur-nord","label":"Armoire nord de la chaîne lourde","stage":"chaine","x":53,"y":0,"z":58,"yaw":-1.5707963267948966,"route":[[54,58],[54,59],[52,59],[53,58]],"bounds":[49,59,53,64]},
  {"id":"m06-disjoncteur-est","label":"Armoire est de la chaîne lourde","stage":"chaine","x":91.4,"y":0,"z":43,"yaw":-0.7853981633974483,"route":[[90.6,43],[90.6,45],[91.9,45],[91.4,43]],"bounds":[86,95.6,39,50]},
 ],
 7:[
  {"id":"m07-moulin","label":"Vanne et transmission du moulin","stage":"ruines","x":12.2,"y":2.4474637997886073,"z":-26,"yaw":-2.0943985450466833,"route":[[13,-26],[13,-27],[12.3,-27],[12.2,-26]],"bounds":[8.95,15.2,-31.85,-23.9]},
 ],
 9:[
  {"id":"m09-node-optique","label":"Nœud de contrôle ORDRE","stage":"control","x":95.5,"y":44,"z":-58.5,"yaw":-2.3562,"route":[[96.6,-58.5],[95.5,-57.4],[95.5,-58.5]],"bounds":[92.4,98.6,-61.6,-55.4]},
  {"id":"m09-distribution","label":"Console de défense des Jardins","stage":"liberation","x":95.8,"y":32,"z":1.3,"yaw":-2.2859,"route":[[96.9,1.3],[95.8,2.4],[95.8,1.3]],"bounds":[92.7,98.89999999999999,-1.8,4.4]},
 ],
 10:[
  {"id":"m10-surveillance-helix","label":"Poste de surveillance de l’esplanade HELIX","stage":"esplanade","x":28,"y":0,"z":53.5,"yaw":-0.852,"route":[[29.1,53.5],[28,54.6],[28,53.5]],"bounds":[24.9,31.1,50.4,56.6]},
  {"id":"m10-sas-laboratoires","label":"Sas de sécurité des laboratoires HELIX","stage":"security","x":7.9,"y":6,"z":-27,"yaw":-1.0969,"route":[[9,-27],[7.9,-25.9],[7.9,-27]],"bounds":[4.800000000000001,11,-30.1,-23.9]},
  {"id":"m10-archives-helix","label":"Salle des archives HELIX","stage":"archives","x":23,"y":12,"z":-66.5,"yaw":-0.7086,"route":[[24.1,-66.5],[23,-65.4],[23,-66.5]],"bounds":[19.9,26.1,-69.6,-63.4]},
 ],
 11:[
  {"id":"m11-controle-traversee","label":"Poste de contrôle des passerelles","stage":"surveillance","x":-52,"y":12,"z":-5.7,"yaw":-2.8474,"route":[[-52,-4.6],[-53.1,-5.7],[-52,-5.7]],"bounds":[-55.1,-48.9,-8.8,-2.6]},
  {"id":"m11-relais-c","label":"Troisième relais du barrage","stage":"relais-c","x":33.9,"y":25,"z":-48.3,"yaw":-0.7462,"route":[[35,-48.3],[33.9,-47.2],[33.9,-48.3]],"bounds":[30.799999999999997,37,-51.4,-45.199999999999996]},
 ],
 12:[
  {"id":"m12-relais-refuge","label":"Relais ORDRE à l’écart du refuge","stage":"relais","x":91,"y":12,"z":-33,"yaw":-0.1974,"route":[[91,-31.9],[89.9,-33],[91,-33]],"bounds":[87.9,94.1,-36.1,-29.9]},
 ],
 13:[
  {"id":"m13-guichet-ordre","label":"Contrôle de surveillance ORDRE","stage":"security","x":-142,"y":14,"z":61,"yaw":1.0304,"route":[[-140.9,61],[-143.1,61],[-142,61]],"bounds":[-145.1,-138.9,57.9,64.1]},
  {"id":"m13-serveur-secours","label":"Serveur de secours des archives PINK","stage":"archive-backup","x":-34.6,"y":8,"z":6.2,"yaw":-1.1825,"route":[[-34.6,7.3],[-35.7,6.2],[-34.6,6.2]],"bounds":[-37.7,-31.5,3.1,9.3]},
  {"id":"m13-regulateurs","label":"Régulateurs de transfert du programme PINK","stage":"regulation","x":62.8,"y":20,"z":-106,"yaw":1.5708,"route":[[62.8,-104.9],[61.7,-106],[62.8,-106]],"bounds":[59.699999999999996,65.89999999999999,-109.1,-102.9]},
 ],
 14:[
  {"id":"m14-controle-sas","label":"Sas et portique de contrôle ORDRE","stage":"scan","x":-105.7,"y":8,"z":74,"yaw":1.3612,"route":[[-104.6,74],[-105.7,75.1],[-105.7,74]],"bounds":[-108.8,-102.60000000000001,70.9,77.1]},
  {"id":"m14-terminal-b","label":"Baie technique des verrous de l’ascenseur","stage":"lock-b","x":-41,"y":44,"z":-137,"yaw":1.1659,"route":[[-39.9,-137],[-41,-135.9],[-41,-137]],"bounds":[-44.1,-37.9,-140.1,-133.9]},
  {"id":"m14-baie-transmission","label":"Baie de transmission CONVERGENCE","stage":"upload","x":114.2,"y":44,"z":34.3,"yaw":-2.0599,"route":[[115.3,34.3],[114.2,35.4],[114.2,34.3]],"bounds":[111.10000000000001,117.3,31.199999999999996,37.4]},
 ],
 15:[
  {"id":"m15-perimetre","label":"Périmètre du laboratoire PINK","stage":"security","x":-124.5,"y":8,"z":36.5,"yaw":2.51,"route":[[-123.62,35.29],[-124.76,34.8],[-124.5,36.5]],"bounds":[-127.6,-121.4,33.4,39.6],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m15-archives","label":"Archives PINK","stage":"archives","x":-118,"y":26,"z":-114,"yaw":-1.26,"route":[[-118.52,-112.59],[-117.29,-112.43],[-118,-114]],"bounds":[-121.1,-114.9,-117.1,-110.9],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
  {"id":"m15-preuves","label":"Bloc de transfert des données","stage":"data","x":68,"y":26,"z":-114,"yaw":1.26,"route":[[67.22,-112.72],[68.4,-112.33],[68,-114]],"bounds":[64.9,71.1,-117.1,-110.9],"weapon":"VIGIE-8","duty":"veille","phase":6.4},
 ],
 16:[
  {"id":"m16-service","label":"Galerie de service · tentative de capture","stage":"maintenance","x":27,"y":12,"z":5,"yaw":2.6,"route":[[25.5,5],[25.67,6.21],[27,5]],"bounds":[23.7,30.3,1.7,8.3],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m16-capture","label":"Sas de sécurité de l’ORDRE","stage":"security","x":27,"y":12,"z":-70,"yaw":0.54,"route":[[27,-68.5],[28.21,-68.67],[27,-70]],"bounds":[23.7,30.3,-73.3,-66.7],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
 ],
 17:[
  {"id":"m17-rue","label":"Contrôle de la rue avant les résistants","stage":"s1-0","x":-149.5,"y":12,"z":39,"yaw":0.64,"route":[[-149.5,40.5],[-148.29,40.33],[-149.5,39]],"bounds":[-152.8,-146.2,35.7,42.3],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m17-relais","label":"Relais public occupé","stage":"s4-0","x":7,"y":12,"z":-30,"yaw":2.6,"route":[[5.5,-30],[5.67,-28.79],[7,-30]],"bounds":[3.7,10.3,-33.3,-26.7],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
  {"id":"m17-gare","label":"Accès à la gare","stage":"s5-0","x":7,"y":12,"z":-110,"yaw":0.98,"route":[[6.09,-108.81],[7.16,-108.21],[7,-110]],"bounds":[3.7,10.3,-113.3,-106.7],"weapon":"VIGIE-8","duty":"veille","phase":6.4},
 ],
 18:[
  {"id":"m18-janus","label":"Hall JANUS · ordres initiaux","stage":"s1-0","x":12.3,"y":0,"z":-43.6,"yaw":-0.57,"route":[[12.1,-42.11],[13.33,-42.12],[12.3,-43.6]],"bounds":[9,15.6,-46.9,-40.3],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m18-archives","label":"Archives HELIX · signature d’autorité","stage":"s2-0","x":5.65,"y":0,"z":-66.7,"yaw":0.42,"route":[[5.72,-65.2],[6.92,-65.43],[5.65,-66.7]],"bounds":[2.35,8.95,-70,-63.4],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
  {"id":"m18-resonance","label":"Bloc technique · modèle neuronal","stage":"s5-0","x":7.4,"y":0,"z":-128.9,"yaw":0.54,"route":[[6.52,-127.68],[7.61,-127.11],[7.4,-128.9]],"bounds":[4.1,10.7,-132.2,-125.6],"weapon":"VIGIE-8","duty":"veille","phase":6.4},
 ],
 19:[
  {"id":"m19-archive","label":"Cathédrale numérique · contrôle d’archives","stage":"archive","x":88.9,"y":46.89,"z":-339.7,"yaw":2.6,"route":[[90.4,-339.7],[90.23,-340.91],[88.9,-339.7]],"bounds":[85.6,92.2,-343,-336.4],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m19-assemblage","label":"Chaîne d’assemblage · console de la herse","stage":"factory","x":169.3,"y":46.89,"z":-339.7,"yaw":2.94,"route":[[170.8,-339.7],[170.63,-340.91],[169.3,-339.7]],"bounds":[166,172.6,-343,-336.4],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
 ],
 20:[
  {"id":"m20-relais","label":"Relais de secours avant la chambre PINK","stage":"s2-0","x":-57,"y":12,"z":40,"yaw":-2.6,"route":[[-57.4,41.45],[-56.19,41.61],[-57,40]],"bounds":[-60.3,-53.7,36.7,43.3],"weapon":"VIGIE-8","duty":"veille","phase":1.7},
  {"id":"m20-corridor","label":"Corridor du réseau · sauvegarde des souvenirs","stage":"s4-0","x":23,"y":12,"z":-39.5,"yaw":-2.64,"route":[[22.6,-40.95],[21.47,-40.46],[23,-39.5]],"bounds":[19.7,26.3,-42.8,-36.2],"weapon":"VIGIE-8","duty":"veille","phase":4.05},
 ],
});

export const CAMPAIGN_ORDRE_STATIONS=Object.freeze(Object.fromEntries(
 Object.entries(CAMPAIGN_INITIAL_STATIONS).map(([level,posts])=>[level,Object.freeze([...posts,...(ORDRE_REINFORCEMENTS[level]??[])])])
));
