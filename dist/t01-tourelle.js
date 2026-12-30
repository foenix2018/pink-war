// AEGIS T-01 : tourelle arrière à impulsion. Module pur : pointage, stabilisation par Cara, chauffe, cadence.
export const CANON=Object.freeze({nom:'Canon à impulsion',cadence:4.5,degats:34,chaleurParCoup:1/24,attente:.5,froid:.20,refroidissement:4.2,alerte:.72,
 portee:160,site:Object.freeze([-.16,.42]),lent:1.15,rapide:3.2,aimant:.10,zooms:Object.freeze([1,2.6])});
const borne=(v,a,b)=>Math.max(a,Math.min(b,v)),tour=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function creerTourelle(){
 let chaleur=0,etat='prete',reste=0,prochain=0,repos=9,tires=0,evts=[];
 const t={azimut:0,site:0};
 return {
  get azimut(){return t.azimut;},get site(){return t.site;},get chaleur(){return chaleur;},get etat(){return etat;},get tires(){return tires;},
  get avance(){return etat==='surchauffe'?1-reste/CANON.refroidissement:1;},
  /** Rallie l'azimut (relatif à la caisse) et le site demandés. Avec Cara, moteur asservi trois fois plus vif. Renvoie l'écart restant. */
  pointer(dt,azimut,site,cara){
   const k=(cara?CANON.rapide:CANON.lent)*dt,ea=tour(azimut-t.azimut),es=borne(site,...CANON.site)-t.site;
   t.azimut=tour(t.azimut+borne(ea,-k,k));t.site+=borne(es,-k*.7,k*.7);return Math.hypot(tour(azimut-t.azimut),borne(site,...CANON.site)-t.site);
  },
  /** nombre d'impulsions parties pendant dt */
  avancer(dt,feu=false){
   repos+=dt;let n=0;
   if(etat==='surchauffe'){reste=Math.max(0,reste-dt);chaleur=reste/CANON.refroidissement;if(!reste){etat='prete';chaleur=0;prochain=0;evts.push('froide');}return 0;}
   if(feu){prochain-=dt;while(prochain<=0&&etat==='prete'){prochain+=1/CANON.cadence;n++;tires++;repos=0;const a=chaleur;chaleur=Math.min(1,chaleur+CANON.chaleurParCoup);if(a<CANON.alerte&&chaleur>=CANON.alerte)evts.push('chaude');if(chaleur>=.999){chaleur=1;etat='surchauffe';reste=CANON.refroidissement;evts.push('surchauffe');}}}
   else prochain=Math.max(0,prochain-dt);
   if(etat==='prete'&&repos>CANON.attente)chaleur=Math.max(0,chaleur-CANON.froid*dt);
   return n;
  },
  vider(){const e=evts;evts=[];return e;},
  remettre(){t.azimut=t.site=0;chaleur=reste=prochain=0;repos=9;etat='prete';evts=[];}
 };
}
/** Cara : cible la plus proche de l'axe de visée, dans le cône d'aide. `visee` = direction unitaire. */
export function cibleAssistee(origine,visee,cibles,cone=CANON.aimant){
 let best=null,ecart=cone;
 for(const c of cibles){if(c.tombee)continue;const dx=c.x-origine.x,dy=c.y-origine.y,dz=c.z-origine.z,l=Math.hypot(dx,dy,dz);if(l<3||l>CANON.portee)continue;const a=Math.acos(borne((dx*visee.x+dy*visee.y+dz*visee.z)/l,-1,1));if(a<ecart){ecart=a;best=c;}}
 return best;
}
/** Gaby : réserve du bouclier. Un choc entame d'abord la réserve, puis la caisse. */
export function creerProtection(){
 let bouclier=1,caisse=1,calme=9;
 return {get bouclier(){return bouclier;},get caisse(){return caisse;},
  choc(vitesse,gaby){if(vitesse<1.6)return {absorbe:0,degats:0};let d=Math.min(.5,(vitesse-1.6)*.042),absorbe=0;calme=0;if(gaby){absorbe=Math.min(bouclier,d*1.5)/1.5;bouclier-=absorbe*1.5;d-=absorbe;}caisse=Math.max(.05,caisse-d);return {absorbe,degats:d};},
  avancer(dt,gaby){calme+=dt;if(gaby&&calme>3)bouclier=Math.min(1,bouclier+dt*.14);},
  reparer(){bouclier=caisse=1;calme=9;}};
}
