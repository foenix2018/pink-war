const dialogues=Object.freeze({
 ghju:Object.freeze({
  descente:['inquiet','GHJU… J’ai peur. Tu as senti la cage trembler, toi aussi ?','Oui. Reste à côté de moi. On avance ensemble.'],
  fonderie:['inquiet','Chut… Les bruits dans le métal se rapprochent. Dis-moi que tu les entends aussi.','Je les entends. Cherche le poste de contrôle avec moi.'],
  passerelles:['inquiet','Ne regarde pas en bas. C’est à moi que je dis ça, au cas où.', 'Regarde la rampe devant toi. On traverse ensemble.'],
  cerbere:['inquiet','GHJU ? J’ai vraiment peur, là. Son optique… elle nous suit.','Reste près de moi, Gaby. Je garde son optique en vue.'],
  sortie:['message','La porte est fermée derrière nous ? J’ai encore l’impression qu’il nous suit.','Elle est fermée. On remonte, Gaby.'],
 }),
 lylu:Object.freeze({
  descente:['inquiet','LYLU, attends. Ce bruit n’était pas sur mes relevés. Ça m’inquiète.','Reçu, Carla. On quitte la cage à ton signal.'],
  fonderie:['inquiet','La chaleur fausse mes capteurs. Je n’aime pas devoir te guider à l’aveugle.','Reste basse. Je me charge de trouver le poste.'],
  passerelles:['inquiet','Je préférerais ne pas te dire à quel point cette passerelle me fait peur.','Ne calcule pas la chute. Donne-moi juste le prochain appui.'],
  cerbere:['inquiet','Sa signature grandit plus vite que prévu… Oui, cette fois, j’ai peur.','Moi aussi, Carla. Reste avec moi. On ne le lâche pas des yeux.'],
  sortie:['message','Le silence revient. Je ne pensais pas qu’il me manquerait autant.','Tu pourras souffler quand la cabine remontera. Viens.'],
 }),
});
export function createCreusetRadio(hero,show,signal){
 const identity=hero==='lylu'?['Carla','LYLU']:['Gaby','GHJU'];
 let seen=new Set(),pending=null,protectedUntil=0;
 return {
  launch(key,time){
   const line=dialogues[hero==='lylu'?'lylu':'ghju'][key];
   if(!line||seen.has(key))return false;
   seen.add(key);pending={at:time+5,reply:line[2]};protectedUntil=time+8.65;
   show(identity[0],line[1],5);
   signal(line[0]);return true;
  },
  tick(time){
   if(!pending||time<pending.at)return;
   show(identity[1],pending.reply,3.55);pending=null;
  },
  protecting(time){return time<protectedUntil;},
  interrupt(){pending=null;protectedUntil=0;},
  reset(){seen=new Set();pending=null;protectedUntil=0;},
 };
}
