// Poste de la dernière veille (zone calme du chapitre 20) : dans la salle de veille, à l'est des deux écoutes (Gabrielle, Carla).
// Jamais une étape (pas dans INTERACTIONS) ; il s'ouvre une fois « Écouter Carla » faite et se ferme avec la coupure du canal.
// Module à part : m20-layout.js est importé sous plusieurs versions par d'autres modules, un nouveau fichier évite tout cache périmé.
const YAW=Math.PI/2,REACH=1.1;
export const VEILLE_POST=Object.freeze({x:8,z:44,y:12,yaw:YAW,radius:1.9,reach:Object.freeze({x:8+Math.sin(YAW)*REACH,z:44+Math.cos(YAW)*REACH}),label:'UTILISER LE POSTE DE LA DERNIÈRE VEILLE',desk:Object.freeze({hx:.38,hz:.64,height:.95}),after:'s5-2',until:'s7-2'});
export const posteBox=()=>{const v=VEILLE_POST;return{id:'m20-poste-veille',kind:'poste de la dernière veille',x:v.x,z:v.z,y:v.y,hx:v.desk.hx,hz:v.desk.hz,height:v.desk.height,navPad:.12};};
