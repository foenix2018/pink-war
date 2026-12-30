// Épilogue « Le Premier Matin » : découpage du film. Module pur (aucun affichage) : durées, plans, caméras, textes et sons.
// I. la rue avant l'aube · II. les deux berceaux du refuge · III. le toit (m20-first-morning.js) · IV. le matin · titre · les deux pixels.
export const REPART=17; // la montre de LYLU repart (acte refuge)
export const RADIO='MARA VOSS · RADIO VESPER';
const P=(at,fin,nom,de,a,options={})=>Object.freeze({at,fin,nom,de:Object.freeze(de),a:Object.freeze(a),...options});
// Une prise : œil x,y,z puis point visé x,y,z puis champ vertical en 16/9. `portrait` : autre mouvement pour un téléphone tenu debout.
export const PLANS=Object.freeze({
 rue:Object.freeze([
  P(0,5.6,'carton',[4.2,13.6,32.4,-1.2,7.2,-20,46],[4.2,13.6,32.4,-1.2,7.2,-20,46]),
  P(5.6,18.4,'grue',[4.2,13.6,32.4,-1.2,7.2,-20,46],[3.3,1.75,24.6,-1.4,2.7,-12,46],{doux:.9}),
  P(18.4,27.4,'machine',[9.35,.62,7.35,12.75,.98,3.55,40],[9.75,.80,6.65,12.75,.98,3.55,38]),
  P(27.4,36.2,'coffret',[-10.15,1.50,12.35,-12.75,1.20,9.75,40],[-10.45,1.46,11.75,-12.75,1.20,9.75,38]),
  P(36.2,49.4,'lumiere',[-3.5,1.42,20.6,.7,3.5,-12,50],[-3.0,1.55,17.6,.5,3.1,-12,50])
 ]),
 refuge:Object.freeze([
  P(0,7.6,'berceaux',[0,1.46,13.0,0,1.02,7.3,46],[0,1.34,11.3,0,.98,7.3,44],{portrait:[[-1.35,1.40,11.9,-2.10,1.10,7.3,46],[1.35,1.40,11.9,2.10,1.10,7.3,46]]}),
  P(7.6,14.2,'berceau-vide',[-2.75,1.34,10.45,-2.0,.90,7.3,36],[-2.35,1.28,10.05,-1.95,.88,7.3,35]),
  P(14.2,22.0,'montre',[2.255,.485,7.60,2.300,.30,7.500,36],[2.255,.455,7.585,2.290,.30,7.497,34])
 ]),
 matin:Object.freeze([
  P(0,11.4,'automate',[-7.75,1.52,17.55,-10.6,1.22,15.6,38],[-8.25,1.50,17.25,-10.6,1.24,15.65,35]),
  P(11.4,23.4,'marche',[4.35,1.52,15.2,8.7,1.22,8.6,44],[4.1,1.52,3.2,8.7,1.22,-1.6,44]),
  P(23.4,36.4,'tram',[-4.75,1.28,9.6,-.6,1.45,-6,46],[-4.55,1.40,10.4,-.4,1.7,22,46],{suivre:'tram'}),
  P(36.4,48.6,'memoire',[-10.7,1.42,-4.7,-13.4,1.22,-9.6,44],[-11.25,1.30,-8.2,-13.6,1.12,-10.7,36]),
  P(48.6,58.2,'fresque',[4.55,1.36,.62,13.7,2.02,.5,40],[5.75,1.32,.56,13.7,1.98,.5,38]),
  P(58.2,75.2,'grue-finale',[2.2,1.9,20.5,.6,2.5,-20,50],[-1.6,21.5,33.0,1.2,4.5,-34,54],{doux:1.4})
 ])
});
export const DUREES=Object.freeze(Object.fromEntries(Object.entries(PLANS).map(([k,v])=>[k,v.at(-1).fin])));
// Fondus au noir : [début, plein] à l'ouverture, [début, noir] à la fermeture.
export const FONDUS=Object.freeze({rue:[[5.4,7.4],[48.2,49.4]],refuge:[[0,1.5],[20.6,22.0]],matin:[[0,1.3],[71.6,75.2]]});
export const TEXTES=Object.freeze({
 rue:Object.freeze([
  {at:1.0,to:5.0,carton:'VESPER',texte:'Cinq semaines après le silence d’ORDRE'},
  {at:40.4,to:44.0,qui:RADIO,texte:'Ici Mara Voss. Fréquence ouverte. Il est six heures douze.'},
  {at:44.6,to:48.4,qui:RADIO,texte:'La lumière revient aux Bas-Niveaux. Des mains l’ont rallumée.'}
 ]),
 refuge:Object.freeze([{at:1.6,to:5.9,qui:RADIO,texte:'Aucune machine n’a choisi cette heure à votre place.'},
  {at:6.2,to:12.7,qui:'GAB-1 · MESSAGE ENREGISTRÉ',texte:'C’est moi. Il est cinq heures quelque part. On est rentrées, d’accord ? Alors arrête d’attendre.'}]),
 matin:Object.freeze([
  {at:1.2,to:6.4,qui:RADIO,texte:'Rue des Lavoirs, une borne attend une réponse. Elle attendra le temps qu’il faut.'},
  {at:13.0,to:17.0,qui:RADIO,texte:'L’hôpital cherche des mains. L’école cherche des chaises.'},
  {at:25.0,to:28.8,qui:RADIO,texte:'Les trams repartent ce matin. Avec des conducteurs.'},
  {at:38.4,to:42.6,qui:RADIO,texte:'Et si vous passez au mur, ajoutez un nom.'},
  {at:44.4,to:50.0,qui:RADIO,texte:'Adrian Kessler a parlé onze heures devant ses juges. Il n’a rien demandé.'},
  {at:52.0,to:56.8,qui:RADIO,texte:'La caserne 07 rouvre ses portes. Tony cherche des pompiers.'},
  {at:64.4,to:68.6,qui:RADIO,texte:'Il est huit heures quarante. Bonjour, Vesper.'}
 ])
});
// Le courant revient : deux essais, puis la rue entière.
export const DISJONCTEUR=34.9,ALLUMAGE=38.0;
export function lampes(t){
 if(t<ALLUMAGE)return 0;const u=t-ALLUMAGE;
 if(u<.10)return .55;if(u<.42)return .05;if(u<.52)return .75;if(u<.90)return .12;
 return Math.min(1,.62+(u-.90)*.5);
}
export const ACCEPTE=7.2;                          // la main presse le bouton vert
export const TRAM_DEPART=23.9;
export function tram(t){const u=Math.max(0,t-TRAM_DEPART),a=.62,v=5.4,ta=v/a;return u<ta?.5*a*u*u:.5*a*ta*ta+v*(u-ta);}
export const SONS=Object.freeze({
 rue:Object.freeze([{at:.3,nom:'vent'},{at:DISJONCTEUR,nom:'levier',pan:-.25},{at:ALLUMAGE,nom:'arc',pan:0},{at:ALLUMAGE+.45,nom:'arc',pan:.2},{at:ALLUMAGE+.92,nom:'arc',pan:-.1},{at:36.6,nom:'vent'}]),
 refuge:Object.freeze([{at:.2,nom:'refuge'},{at:11.6,nom:'porte',pan:.2},...[0,1,2,3,4].map(i=>({at:REPART+i,nom:'tic',pan:0}))]),
 matin:Object.freeze([{at:ACCEPTE,nom:'bouton',pan:-.1},{at:ACCEPTE+.35,nom:'valide',pan:-.1},{at:10.8,nom:'marche',pan:.25},{at:TRAM_DEPART-.5,nom:'tram',pan:.05},{at:25.4,nom:'enfants',pan:-.35},{at:37,nom:'vent'},{at:49.2,nom:'marche',pan:-.1}])
});
const lisse=x=>x*x*(3-2*x),borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// Mouvement continu : départ et arrivée amortis, vitesse constante entre les deux.
export function avance(u,part=.16){u=borne(u);const v=1/(1-part);return u<part?v*u*u/(2*part):u>1-part?1-v*(1-u)*(1-u)/(2*part):v*(u-part/2);}
export const planA=(acte,t)=>PLANS[acte].findLast(p=>t>=p.at)||PLANS[acte][0];
export const texteA=(acte,t)=>TEXTES[acte].find(l=>t>=l.at&&t<l.to)||null;
export function noirA(acte,t){const [[a,b],[c,d]]=FONDUS[acte];return Math.max(1-lisse(borne((t-a)/(b-a))),lisse(borne((t-c)/(d-c))));}
// Écran plus étroit que 16/9 : on garde les deux tiers du champ horizontal, le reste se gagne en hauteur.
export function champ(vertical,aspect){
 if(aspect>=1.70)return vertical;
 const h=Math.tan(vertical*Math.PI/360)*1.7778*Math.max(.62,Math.min(1,.42+.33*aspect));
 return Math.min(82,Math.max(vertical,Math.atan(h/aspect)*360/Math.PI));
}
// Le bougé d'une caméra portée, presque rien.
const bouge=(t,g)=>Math.sin(t*.71+g)*.55+Math.sin(t*1.33+g*2.1)*.3+Math.sin(t*2.17+g*3.7)*.15;
export function camera(acte,t,aspect=1.7778,{reduced=false,cible=null}={}){
 const p=planA(acte,t),u=reduced?.5:avance((t-p.at)/(p.fin-p.at),p.doux?.3:.12),[de,a]=aspect<1&&p.portrait||[p.de,p.a],m=de.map((v,i)=>v+(a[i]-v)*u),k=reduced?0:.010;
 const oeil=[m[0]+bouge(t,1)*k,m[1]+bouge(t,2)*k,m[2]+bouge(t,3)*k],vise=[m[3]+bouge(t,4)*k*2,m[4]+bouge(t,5)*k*1.5,m[5]];
 if(p.suivre&&cible){vise[0]=cible[0];vise[1]=cible[1];vise[2]=cible[2];}
 return {plan:p.nom,eye:oeil,target:vise,fov:champ(m[6],aspect)};
}
