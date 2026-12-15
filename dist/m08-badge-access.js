export const JANUS_BADGE_ACCESS=Object.freeze({x:14.30,z1:64.52,z2:65.77,floor:.26});
export const JANUS_BADGE_COVER=Object.freeze({x:11.42,z:63.47,w:.31,d:1.37,y:.26,h:1.46});
export function janusBadgeWalls(){
 const out=[];
 const col=(id,x1,x2,z1,z2,y,h,surface='metal')=>out.push({id:'m08-badge-'+id,kind:'badge-envelope',x:(x1+x2)/2,z:(z1+z2)/2,hx:(x2-x1)/2,hz:(z2-z1)/2,y,height:h,surface});
 const {z1,z2}=JANUS_BADGE_ACCESS;
 col('est-avant',14.21,14.39,62.12,z1,.26,2.52);
 col('est-retour',14.21,14.39,z2,65.90,.26,2.52);
 col('linteau',14.21,14.39,z1,z2,2.29,.49);
 col('ouest',9.59,9.78,62.12,65.90,.26,2.52);
 col('sud',9.73,14.26,65.81,65.99,.26,2.52);
 col('guichet-bas',9.73,14.26,62.00,62.19,.26,.80);
 col('guichet-haut',9.73,14.26,62.00,62.19,2.19,.59);
 col('guichet-gauche',9.73,11.28,62.00,62.19,1.05,1.15,'glass');
 col('guichet-droite',12.72,14.26,62.00,62.19,1.05,1.15,'glass');
 col('verre-guichet',11.28,12.72,62.071,62.13,1.49,.72,'glass');
 const c=JANUS_BADGE_COVER;col('armoire-couvert',c.x-c.w*.5,c.x+c.w*.5,c.z-c.d*.5,c.z+c.d*.5,c.y,c.h);
 col('bureau',10.33,12.87,64.505,65.095,.84,.135);
 col('pied-bureau-g',10.42,10.55,64.60,65,.26,.64);
 col('pied-bureau-d',12.68,12.81,64.60,65,.26,.64);
 return out;
}
