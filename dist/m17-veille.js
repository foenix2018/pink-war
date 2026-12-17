// Poste de désengagement (zone calme du chapitre 17) : au coin de la place où se tient l'étape « truth », en face de l'estrade.
// Il n'est jamais une étape (pas dans INTERACTIONS) ; il attend la fin de l'étape « truth » (les quartiers se soulèvent).
// Module à part : m17-layout.js est importé par plusieurs modules sous des versions différentes, un nouveau fichier évite tout cache périmé.
const YAW=2.03,REACH=1.1;
export const VEILLE_POST=Object.freeze({x:101,z:-16,y:12,yaw:YAW,radius:1.9,reach:Object.freeze({x:101+Math.sin(YAW)*REACH,z:-16+Math.cos(YAW)*REACH}),label:'UTILISER LE GUICHET DES DÉPARTS',desk:Object.freeze({hx:.66,hz:.66,height:.95}),after:'truth'});
export const posteBox=()=>{const v=VEILLE_POST;return{id:'m17-poste-departs',kind:'poste de désengagement',x:v.x,z:v.z,y:v.y,hx:v.desk.hx,hz:v.desk.hz,height:v.desk.height,navPad:.12};};
