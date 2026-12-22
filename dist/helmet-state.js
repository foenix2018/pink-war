// Casque du personnage joué, une seule valeur par page : le bouton (helmet-visor.js) l'écrit, le personnage vu de l'extérieur la lit
// par heroFlightFlags(). Les autres personnages (galerie, atelier, partenaire) ne la reçoivent jamais et gardent leur casque.
let removed=false;
export const helmetRemoved=()=>removed;
export const setHelmetRemoved=value=>{removed=!!value;};
