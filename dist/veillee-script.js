// Préquel « La Veillée » (histoire V3, « À jouer ») : répliques, notes et déroulé. Module pur, sans affichage.
export const BERCEUSE=Object.freeze([392,466.16,440,349.23]);   // quatre notes, une par enfant ; la dernière est à GHJU
export const YEUX=1.22;                                          // GHJU a quatorze ans
const l=(qui,texte)=>Object.freeze({qui,texte});
export const REPLIQUES=Object.freeze({
 ascenseur:[l('LYLU','T’as encore pris ma place près de la vitre.'),l('GHJU','Ta place ? C’est un ascenseur.'),l('LYLU','C’était ma place quand même.')],
 arrivee:[l('GABRIELLE','Vous êtes rentrés ! On chante !'),l('CARLA','La Veillée. Sinon vous passez pas.')],
 soupir:[l('LYLU','Allez. Donne la tienne, qu’on ait la paix.')],
 cabane:[l('GABRIELLE','Viens voir ma cabane ! J’ai mis le plaid violet.')],
 compte:[l('GABRIELLE','Tu comptes jusqu’à cinq. Et tu triches pas.')],
 rate:[l('GHJU','Pas là…')],
 trouvee:[l('GABRIELLE','Trouvée ! Donne ta main. Bouge pas.'),l('GABRIELLE','C’est pour que tu te perdes pas.'),l('GHJU','Je me perds jamais.'),l('GABRIELLE','Ben comme ça tu continues.')],
 noueAuLit:[l('GABRIELLE','Tu voulais pas jouer. Donne ta main quand même.')],
 coucher:[l('CARLA','La Veillée. On dort pas sans.')],
 fievre:[l('MAMAN','Carla a de la fièvre. On l’emmène aux Tilleuls.'),l('GABRIELLE','Je la laisse pas.'),l('PAPA','Vous deux, vous restez à la caserne 07, avec le chef.'),l('MAMAN','Cinq heures. On vient vous chercher à cinq heures.')]
});
export const OBJECTIFS=Object.freeze({salon:'Rentre dans ta chambre',compte:'Compte jusqu’à cinq',cherche:'Trouve Gabrielle',chambre:'Va te coucher',fenetre:''});
export const CACHETTES=Object.freeze([
 {id:'canape',nom:'Derrière le canapé',x:-3.3,z:-.4,gx:-3.45,gz:-.25},
 {id:'rideau',nom:'Derrière le rideau',x:2.7,z:-2.8,gx:2.85,gz:-3.34},
 {id:'cabane',nom:'Dans la cabane',x:-2.45,z:2.0,gx:-2.95,gz:2.55}
].map(Object.freeze));
export const dureeLecture=texte=>Math.max(2.2,texte.length/15);
/** Volumes du sol (x, z, demi-largeurs) : appartement et chambre. La porte est au mur est, entre z = .8 et 2. */
export const MURS=Object.freeze([
 [0,-3.62,4.2,.16],[0,3.62,4.2,.16],[-4.12,0,.16,3.7],[4.06,-1.35,.08,2.15],[4.06,2.75,.08,.75],
 [6.05,-.82,2.1,.08],[6.05,3.62,2.1,.16],[8.12,1.4,.16,2.3],
 [-2.3,-.2,.58,1.3],[-.55,-.15,.42,.6],[2.1,-1.9,.68,.45],[-3.55,2.2,.14,.75],[-2.65,3.12,.72,.14],[-1.95,2.85,.22,.22],
 [3.55,-2.6,.2,.2],[7.05,.05,.92,.46],[7.05,2.7,.92,.46],[7.75,1.4,.2,.23],[-2.9,-2.4,.17,.17],[2.4,1.0,.17,.17],[.9,3.42,.86,.14]
].map(Object.freeze));
export function deplacer(p,dx,dz,r=.19,murs=MURS){
 const libre=(x,z)=>!murs.some(([a,b,hx,hz])=>Math.abs(x-a)<hx+r&&Math.abs(z-b)<hz+r);
 if(libre(p.x+dx,p.z))p.x+=dx;
 if(libre(p.x,p.z+dz))p.z+=dz;
 return p;
}
export const DANS_CHAMBRE=p=>p.x>4.35;
