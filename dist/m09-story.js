import {SPEAKERS} from './m04-story.js';
import {withNoxRadio} from './nox-radio.js?v=1';
import {withStoryDepth} from './story-depth.js?v=1';
export const LOGS={};
const script={
 intro:[['voss','Vous êtes tous les deux sur place, chacun de son côté du complexe. Rendez-vous à la verrière haute. Des civils se sont réfugiés dans les serres ; ORDRE attaque. Les données PINK sont dans le complexe.']],
 'approach-resume':[['voss','Reprenez l’objectif en cours. Les deux trajectoires se rejoignent sous la verrière haute.']],
 'reunion-resume':[['voss','Jonction faite. Restez ensemble et rejoignez le terminal JANUS dans la grande serre.']],
 'control-resume':[['voss','Le programme JANUS est interrompu. Il reste à transmettre les données au nœud de contrôle.']],
 'liberation-resume':[['voss','Les données sont parties. Il reste à dégager les accès au jardin.']],
 'extraction-resume':[['voss','Le passage est dégagé. Rejoignez la plateforme circulaire et la navette AEGIS.']],
 access:[['gaby','Le sas accepte notre empreinte. Les Jardins sont encore alimentés.']],
 research:[['cara','Les données PINK sont copiées. Le pavillon de culture contrôle les capteurs des passerelles.']],
 pavilion:[['voss','Surveillance désactivée. Rejoignez la zone haute par la passerelle centrale.']],
 bridge:[['gaby','L’autre signal est tout près. Sur la terrasse, au-dessus de nous.']],
 core:[['cara','Programme JANUS interrompu. Il reste à isoler son nœud de contrôle et à libérer les Jardins. Une chose à la fois.']],
 control:[['voss','Le canal est ouvert. Tenez la position pendant l’envoi de l’attaque de données.']],
 'control-complete':[['voss','Transfert terminé. Vous pouvez rejoindre le jardin.']],
 liberation:[['gaby','Les défenses tombent. Le chemin vers AEGIS est dégagé.']],
 extraction:[['voss','Navette AEGIS en position. Rejoignez la plateforme circulaire. On vous ramène à la planque.']],
 fin:[['lylu','Les Jardins ne sont plus à ORDRE. On garde les données et on rentre.']]
};
const baseLinesFor=(id,hero='ghju')=>(script[id]||[]).map(([who,text])=>{if(['intro','access','research','pavilion','bridge'].includes(id)){if(who==='gaby'&&hero==='lylu')who='cara';else if(who==='cara'&&hero==='ghju')who='gaby';}return{who,text,speaker:SPEAKERS[who]||{name:who.toUpperCase(),color:who==='lylu'?'#80caff':'#ff84bb'}};});
export const lineSeconds=text=>Math.max(3.5,text.length/17);
export const logFor=()=>null;
export const ENDING={title:'Les Jardins suspendus',text:{ghju:'GHJU et LYLU ont fait leur jonction sous la verrière. Les données PINK ont été collectées, JANUS a été interrompu et le nœud d’ORDRE isolé. Les Jardins sont libres. AEGIS ramène les deux héros à la planque.',lylu:'LYLU a fait sa jonction avec GHJU dans les Jardins. Le programme JANUS est interrompu et les données PINK sont sauvegardées hors réseau. AEGIS assure leur retour à la planque.'},next:'Retour à la planque'};
export const linesFor=withNoxRadio(9,withStoryDepth(9,baseLinesFor));
