export const VEILLE_LETTER_ID='lettre-veille';
export const VEILLE_TABLET=Object.freeze({dx:32.55,dz:3.54,approach:31.99,approachZ:2.82,reach:1.12});
export function veilleLetter(hero){
 const isLylu=hero==='lylu';
 return {title:'LETTRE DE VEILLE · À GHJU ET LYLU',stamp:'POSTE VEILLE · BROUILLON NON TRANSMIS · 16 NOV. 2089, 14 H 54',
  lines:['Si vous lisez ceci, une de nos sphères vous accompagne et a réveillé le poste. Le branchement ne lui a donné aucun ordre. C’est important : si elle refuse d’ouvrir un fichier, écoutez-la.',
   'Au Centre de la Cascade, ouvrez d’abord le journal, puis le dossier T. J’ai commencé à l’effacer. Je n’aurai peut-être pas le temps de finir. Ce qui reste ne doit pas tomber entre les mains d’ORDRE.',
   isLylu?'LYLU, ne force pas l’ouverture des fichiers scellés. Prenez une copie de ce qui se lit, et partez.':'GHJU, ne force pas l’ouverture des fichiers scellés. Prenez une copie de ce qui se lit, et partez.'],
  footer:'Annotation VEILLE : la date de l’effacement a été mémorisée. Elle sera recoupée à la lecture du dossier T.'};
}
export function attachVeilleReference(doc,reads){
 if(!doc||!reads?.includes(VEILLE_LETTER_ID))return doc;
 return {...doc,lines:[...doc.lines,'Recoupement avec la lettre VEILLE : l’effacement a commencé la veille de la Chute, dans l’après-midi, avec le badge de l’équipe. Quelqu’un savait ce qui venait.']};
}
