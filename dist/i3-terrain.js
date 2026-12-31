// Interlude III : le champ de bataille, de la porte du refuge au col sud. Le cœur vient de la vallée d'origine, le reste de la montagne de 1 280 m.
// Module pur ; `chargerMontagne()` doit avoir été appelé avant l'assaut.
import {hauteurVallee,praticable,VALLEE_SOLIDES} from './vallee-solides.js';
import {massif,solMassif,bloqueMassif,rayonVolume} from './montagne-terrain.js?v=2';
const RACCORD=48,BORD=50;
export function hauteurAssaut(x,z){
 if(z<=RACCORD||!massif())return hauteurVallee(x,z);
 if(z>=BORD)return solMassif(x,z);
 const k=(z-RACCORD)/(BORD-RACCORD);return hauteurVallee(x,z)*(1-k)+solMassif(x,z)*k;
}
/** Un combattant passe-t-il ici ? Troncs, rochers, pentes trop raides et eau l'arrêtent. */
export function libreAssaut(x,z){
 if(z<BORD)return praticable(x,z);
 if(!massif())return false;
 for(const [a,b]of [[0,0],[.34,0],[-.34,0],[0,.34],[0,-.34]])if(bloqueMassif(x+a,z+b))return false;
 return true;
}
/** Volumes de la vallée d'origine encore présents dans le décor : au-delà, c'est la montagne qui répond. */
export const SOLIDES_COEUR=Object.freeze(VALLEE_SOLIDES.filter(o=>o.z-o.hz<BORD));
/** Premier tronc, rocher ou bâtiment de la montagne sur le segment. */
export const volumeMassif=(a,b)=>massif()&&Math.max(a.z,b.z)>BORD?rayonVolume(a,b):null;
/** Les sapins et les blocs du massif qui traverseraient la dalle du sommet sont enfouis : dessin et collisions ensemble. À appeler avant le décor. */
export function degagerSommet(m){
 const sous=(x,z,r)=>x>-9.6-r&&x<12+r&&z>-23-r&&z<-7.5+r;let n=0;
 for(let i=0;i<m.arbres.nb;i++)if(sous(m.arbres.x[i],m.arbres.z[i],1.6)){m.arbres.y[i]-=200;m.sy[i]-=200;n++;}
 for(let i=0,k=m.arbres.nb;i<m.rochers.nb;i++,k++)if(sous(m.rochers.x[i],m.rochers.z[i],.6)){m.rochers.y[i]-=200;m.sy[k]-=200;n++;}
 return n;
}
