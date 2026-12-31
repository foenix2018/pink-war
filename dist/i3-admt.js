// ADMT — Advanced Defensive Manual Turret : affût fixe, tourelle mobile servie à la main, munitions STAHLNEST. Module pur : chauffe, bande, visée.
export const ADMT=Object.freeze({
 nom:'ADMT',munition:'STAHLNEST',portee:270,cadence:11,degats:24,eclat:1.15,bande:180,
 chaleurParCoup:1/62,attente:.55,froid:.13,refroidissement:9.5,recharge:5.2,alerte:.72,
 site:Object.freeze([-1.12,.42]),azimut:1.15,vitesse:260,zooms:Object.freeze([1,2.5,5])});
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
/** etat : 'prete' | 'surchauffe' (verrouillée jusqu'à froid complet) | 'recharge' (changement de bande). La bande est aussi changée pendant une surchauffe. */
export function creerADMT(){
 let chaleur=0,bande=ADMT.bande,etat='prete',reste=0,prochain=0,repos=9,tires=0,surchauffes=0,evts=[];
 const dire=(type,plus)=>evts.push({type,...plus});
 return {
  get chaleur(){return chaleur;},get bande(){return bande;},get etat(){return etat;},get reste(){return reste;},get tires(){return tires;},get surchauffes(){return surchauffes;},
  /** part du refroidissement ou de la recharge déjà faite, 0 à 1 */
  get avance(){return etat==='surchauffe'?1-reste/ADMT.refroidissement:etat==='recharge'?1-reste/ADMT.recharge:1;},
  recharger(){if(etat!=='prete'||bande>=ADMT.bande)return false;etat='recharge';reste=ADMT.recharge;dire('recharge');return true;},
  /** renvoie le nombre de coups partis pendant dt */
  avancer(dt,feu=false){
   repos+=dt;let n=0;
   if(etat==='surchauffe'){reste=Math.max(0,reste-dt);chaleur=reste/ADMT.refroidissement;if(!reste){etat='prete';chaleur=0;bande=ADMT.bande;prochain=0;dire('froide');}return 0;}
   if(etat==='recharge'){reste=Math.max(0,reste-dt);if(!reste){etat='prete';bande=ADMT.bande;prochain=0;dire('chargee');}}
   else if(feu){
    prochain-=dt;
    while(prochain<=0&&etat==='prete'){
     prochain+=1/ADMT.cadence;n++;tires++;bande--;repos=0;const avant=chaleur;chaleur=Math.min(1,chaleur+ADMT.chaleurParCoup);if(avant<ADMT.alerte&&chaleur>=ADMT.alerte)dire('chaude');
     if(chaleur>=1){etat='surchauffe';reste=ADMT.refroidissement;surchauffes++;dire('surchauffe');}
     else if(bande<=0){etat='recharge';reste=ADMT.recharge;dire('vide');}
    }
   }else prochain=Math.max(0,prochain-dt);
   if(etat!=='surchauffe'&&repos>ADMT.attente)chaleur=Math.max(0,chaleur-ADMT.froid*dt);
   return n;
  },
  vider(){const e=evts;evts=[];return e;},
  remettre(){chaleur=0;bande=ADMT.bande;etat='prete';reste=0;prochain=0;repos=9;evts=[];}
 };
}
export const borneVisee=(yaw,pitch)=>({yaw:borne(Math.atan2(Math.sin(yaw-Math.PI),Math.cos(yaw-Math.PI)),-ADMT.azimut,ADMT.azimut)+Math.PI,pitch:borne(pitch,...ADMT.site)});
