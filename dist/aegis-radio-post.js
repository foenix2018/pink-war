export const RADIO_DESK=Object.freeze({x:-26.33,y:0,z:-4.60,w:2.44,d:1.04,h:1.67,yaw:Math.PI/2});
export const RADIO_ID='aegis-transmissions';
export const RADIO_STATION=Object.freeze({
 id:RADIO_ID,name:'Poste de transmissions',action:'Utiliser la radio AEGIS',
 room:'aegis-command',x:-24.79,z:RADIO_DESK.z,y:0,elevation:0,radius:.94,
 face:Object.freeze({x:-25.82,z:RADIO_DESK.z})
});
export const RADIO_CHANNELS=Object.freeze([
 {id:'refuge',label:'Refuge',sub:'Bulletin local',code:'01 · REFUGE',keyX:-.44},
 {id:'mission',label:'Liaison missions',sub:'État du déploiement',code:'02 · MISSIONS',keyX:0},
 {id:'archive',label:'Journal de veille',sub:'Dernier compte rendu reçu',code:'03 · JOURNAL',keyX:.44}
].map(Object.freeze));
export const RADIO_TEST_KEY=Object.freeze({x:.90,y:.966,z:.35});
export const radioKeyPosition=id=>{
 const key=RADIO_CHANNELS.find(c=>c.id===id);
 const p=key?{x:key.keyX,y:.945,z:.35}:RADIO_TEST_KEY;
 return {x:RADIO_DESK.x+p.z,y:RADIO_DESK.y+p.y,z:RADIO_DESK.z-p.x,absoluteAudioY:true};
};

export function createRadioPost(onChange=()=>{}){
 let active=RADIO_CHANNELS[0],localTest=false,feed={},stamp='';
 function snapshot(){
  if(localTest)return {id:active.id,code:'BOUCLE LOCALE',headline:'Autotest terminé',text:'Sélecteur et affichage répondent. Aucun message émis.'};
  const {bulletin,next,entry}=feed;
  if(active.id==='mission')return {id:active.id,code:active.code,headline:next?'Dossier '+String(next).padStart(2,'0')+' à préparer':'Aucun départ en attente',text:next?'Consulte le briefing d’AEGIS avant de rejoindre le sas.':'Le poste reste en veille sur le réseau du refuge.'};
  if(active.id==='archive')return {id:active.id,code:active.code,headline:entry?'Mission '+String(entry.level).padStart(2,'0')+' · '+entry.title:'Aucun compte rendu reçu',text:entry?.text||'Les missions terminées seront enregistrées à ton retour.'};
  return {id:active.id,code:active.code,headline:bulletin?.headline||'Veille du refuge',text:bulletin?.line||'Poste opérateur à l’écoute du réseau intérieur.'};
 }
 function render(){const s=snapshot(),key=JSON.stringify(s);if(key!==stamp){stamp=key;onChange(s);}}
 return {snapshot,setFeed(data){
   if(data.bulletin===feed.bulletin&&data.next===feed.next&&data.entry===feed.entry)return;
   feed=data;render();
  },select(id){
   const next=RADIO_CHANNELS.find(c=>c.id===id);
   if(!next||(next===active&&!localTest))return false;
   active=next;localTest=false;render();return true;
  },test(){localTest=true;render();}};
}
export function radioPostMenu(post,actions){
 const radio=post.snapshot();
 return {title:'Poste de transmissions',kicker:'AEGIS · COMMANDEMENT',body:[radio.headline+'.',radio.text],
  buttons:[...RADIO_CHANNELS.map(c=>({id:'radio-'+c.id,label:c.label,sub:c.sub,active:radio.id===c.id&&radio.code!=='BOUCLE LOCALE',onSelect:()=>actions.select(c.id)})),
   {id:'radio-test',label:'Tester le poste',sub:'Boucle locale · aucune émission',onSelect:actions.test},
   {id:'radio-screen',label:'Regarder l’écran',onSelect:actions.observe}]};
}
