export const VEILLE_LETTER_ID='lettre-veille';
export const VEILLE_TABLET=Object.freeze({dx:32.55,dz:3.54,approach:31.99,approachZ:2.82,reach:1.12});
export function veilleLetter(hero){
 const isLylu=hero==='lylu';
 return {title:'LETTRE DE VEILLE · À GHJU ET LYLU',stamp:'POSTE VEILLE · BROUILLON NON TRANSMIS · 17 NOV. 2189, 05 H 54',
  lines:['Si vous lisez ceci, la sphère qui vous accompagne a réveillé le poste. Le branchement ne lui a donné aucun ordre. C’est important : si elle refuse d’ouvrir un fichier, écoutez-la.',
   'Au Centre de la Cascade, ouvrez d’abord le journal, puis le dossier T. Le registre de transfert indique « matériel ». C’est le libellé que nous avons choisi pour qu’ORDRE ne cherche pas des personnes. Les deux identifiants sont dans le bordereau.',
   isLylu?'LYLU, ne force pas l’ouverture des fichiers scellés. Cherchez d’abord le bordereau et prenez une copie.':'GHJU, ne force pas l’ouverture des fichiers scellés. Cherchez d’abord le bordereau et prenez une copie.'],
  footer:'Annotation VEILLE : la référence du bordereau a été mémorisée. Elle sera recoupée à la lecture du dossier T.'};
}
export function attachVeilleReference(doc,reads){
 if(!doc||!reads?.includes(VEILLE_LETTER_ID))return doc;
 return {...doc,lines:[...doc.lines,'Recoupement avec la lettre VEILLE : le bordereau associe les deux lignes « matériel » aux identifiants GAB-1 et CAR-14. Le nom des personnes à l’origine du transfert n’y figure pas.']};
}
