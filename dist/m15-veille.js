// Poste du registre familial (zone calme du chapitre 15) : au milieu de la salle des caissons, face à la console des souvenirs.
// Il n'est jamais une étape (pas dans INTERACTIONS) ; il attend la lecture de l'archive familiale (« truth »).
// Module à part : m15-layout.js est importé sans version par une dizaine de modules, un nouveau fichier évite tout cache périmé.
export const VEILLE_POST=Object.freeze({x:-23,z:-105,y:26,yaw:0,radius:1.9,reach:Object.freeze({x:-23,z:-103.9}),label:'UTILISER LE POSTE DU REGISTRE FAMILIAL',desk:Object.freeze({hx:.64,hz:.38,height:.95}),after:'truth'});
export const posteBox=()=>{const v=VEILLE_POST;return{id:'m15-poste-famille',kind:'poste du registre familial',x:v.x,z:v.z,y:v.y,hx:v.desk.hx,hz:v.desk.hz,height:v.desk.height,navPad:.12};};
