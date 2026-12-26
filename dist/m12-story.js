import {SPEAKERS as SHARED} from './m04-story.js';
import {withNoxRadio} from './nox-radio.js?v=1';
import {withStoryDepth} from './story-depth.js?v=1';
const speakers={...SHARED,gaby:{name:'GAB-1',color:'#ff79b6'},cara:{name:'CAR-14',color:'#79caff'},ghju:{name:'GHJU',color:'#ff79b6'},lylu:{name:'LYLU',color:'#79caff'},voss:{name:'AEGIS · TONY',color:'#e7f2dc'},civil:{name:'CIVIL DE VESPER',color:'#f3e0c3'}};
export const LOGS={};
const script={
 intro:[['voss','Le corridor du barrage nous a fait gagner du temps. Ici, ORDRE a coupé les sorties du refuge. Rejoignez l’infirmerie.']],
 access:[['ghju','On est là. Où sont les survivants ?'],['voss','Au refuge civil. Les défenses sont hors tension.']],
 civils:[['civil','Il y a encore des familles dans les abris.'],['lylu','Restez ensemble. On va rétablir les générateurs.']],
 'gen-a':[['gaby','Premier circuit rétabli.']], 'gen-b':[['cara','Deuxième circuit. Encore un.']], 'gen-c':[['voss','Défenses AEGIS réalimentées. La brèche Est reste ouverte.']],
 breche:[['lylu','Ils envoient de nouvelles unités.'],['voss','Tenez la position. Il faut accéder au noyau de contrôle.']],
 noyau:[['gaby','CAR-14, j’ai la même sensation qu’aux Jardins. Cette fois, elle ne retombe pas.'],['cara','Je la sens aussi. Attends. Ne coupe pas.']],
 resonance:[['gaby','CAR-14 ?'],['cara','GAB-1… je suis là.'],['voss','Deux signatures énergétiques se synchronisent. Protégez les civils !']],
 assaut:[['lylu','Nos armes sont plus puissantes !'],['ghju','Le bouclier tient. Il nous protège tous.']],
 relais:[['voss','Coupez leur coordination. AEGIS prépare l’extraction.']],
 extraction:[['civil','Les familles sont regroupées. Il manque encore le dernier départ.'],['ghju','On reste ensemble jusqu’à la navette.']],
 evacuation:[['voss','Dernier départ. Tout le monde à bord !']],
 memory:[['gaby','Je me souviens d’une petite chambre.'],['cara','Et d’une voix qui chantait quand je n’arrivais pas à dormir.']],
 fin:[['voss','Tous les civils sont à bord. Le refuge est évacué. Les registres de Mara Voss sont au centre de tri.']]
};
const baseLinesFor=(id,character='ghju')=>{
 const lines=(script[id]||[]).map(([who,text])=>({who,text,speaker:speakers[who]}));
 if(id==='memory'&&character==='ghju')lines.push({who:'ghju',text:'Cette berceuse… je la connais.',speaker:{name:'GHJU · souvenir',color:'#ffe2ee'}});
 return lines;
};
export const lineSeconds=text=>Math.max(3.5,text.length/17);export const logFor=()=>null;
export const ENDING={title:'La nuit d’ORDRE',text:{ghju:'Le refuge est évacué. GAB-1 et CAR-14 ont protégé les survivants par leur première Résonance complète. GAB-1 évoque une petite chambre. CAR-14 se souvient d’une voix chantant pour elle avant le sommeil. CAR-14 a fredonné et attendu la suite ; GHJU a donné la note qui manquait, sans réfléchir. Elle reconnaît La Veillée, et garde ce souvenir pour elle.',lylu:'AEGIS a évacué les survivants. GAB-1 évoque une petite chambre. CAR-14 se souvient d’une voix chantant pour elle avant le sommeil. LYLU entend leur échange. GHJU ne dit rien.'},next:'Retour à la planque'};
export const linesFor=withNoxRadio(12,withStoryDepth(12,baseLinesFor));
