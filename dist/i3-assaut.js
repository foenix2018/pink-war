// Interlude III — l'assaut sur le refuge : vagues d'ORDRE, chemins vers la porte, remparts, défenseurs, tirs de mortier. Module pur (aucun DOM, aucune image).
import {hauteurAssaut,libreAssaut,SOLIDES_COEUR} from './i3-terrain.js';
export {hauteurAssaut};
export const PORTE_REFUGE=Object.freeze({x:1.2,z:-6.2}),LIGNE=1.5;                       // au-delà de LIGNE (vers -z), l'ennemi est au contact des remparts
export const TYPES=Object.freeze({
 soldat:{pv:62,vitesse:2.5,portee:27,cadence:1.5,degats:7,mur:.34,rayon:.42,haut:1.75,humain:true},
 synth:{pv:96,vitesse:2.8,portee:24,cadence:1.15,degats:8,mur:.42,rayon:.5,haut:1.85},
 stalker:{pv:74,vitesse:3.3,portee:30,cadence:1.8,degats:12,mur:.45,rayon:.5,haut:1.9},
 scuttler:{pv:44,vitesse:5.4,portee:2.2,cadence:1.0,degats:14,mur:.95,rayon:.62,haut:.95},
 brute:{pv:560,vitesse:1.65,portee:15,cadence:1.7,degats:20,mur:2.5,rayon:.85,haut:2.4},
 bulwark:{pv:1250,vitesse:1.35,portee:12,cadence:2.1,degats:26,mur:3.6,rayon:1.05,haut:2.7},
 probe:{pv:34,vitesse:7.5,portee:15,cadence:1.35,degats:5,mur:0,rayon:.55,haut:1.1,vole:true}});
const v=(titre,annonce,groupes,mortier=0)=>Object.freeze({titre,annonce,groupes:Object.freeze(groupes.map(([t,forme,n,ecart=1.1,rend=false])=>Object.freeze({t,forme,n,ecart,rend:!!rend}))),mortier});
export const VAGUES=Object.freeze([
 v('PREMIÈRE VAGUE','Contact au col. Des éclaireurs : tire par rafales courtes, laisse respirer les canons.',[[0,'synth',4],[7,'soldat',3],[15,'scuttler',4,.8],[24,'synth',3],[30,'soldat',3]]),
 v('DEUXIÈME VAGUE','Ce ne sont pas que des machines, cette fois. Et ils règlent un mortier sur le sommet : à couvert quand ça siffle.',[[0,'stalker',4],[6,'soldat',4],[12,'probe',3,1.6],[20,'scuttler',6,.7],[28,'synth',5],[38,'probe',3,1.4],[42,'soldat',3]],19),
 v('TROISIÈME VAGUE','Briseurs en vue. Ils viennent pour la porte : ne les laisse pas toucher les remparts.',[[0,'brute',1],[4,'synth',5],[14,'probe',4,1.3],[20,'scuttler',7,.6],[27,'brute',2,5],[30,'soldat',3,1.4,true],[35,'soldat',5],[44,'stalker',5]],15),
 v('DERNIÈRE VAGUE','Ils jettent tout ce qu’ils ont. Tiens encore.',[[0,'scuttler',7,.6],[5,'stalker',5],[12,'bulwark',1],[16,'probe',4,1.2],[24,'brute',2,4],[30,'synth',6],[41,'probe',4,1.2],[46,'bulwark',1],[50,'soldat',5],[56,'scuttler',7,.5]],13),
]);
export const effectif=i=>VAGUES[i].groupes.reduce((n,g)=>n+g.n,0);
/** Postes tenus au sol : la sergente Roche, Bastien et trois volontaires du refuge, derrière les sacs de sable déjà posés dans la vallée. */
export const DEFENSEURS=Object.freeze([
 {id:'roche',nom:'Sergente Roche',corps:'ordre_f1',x:-3.2,z:-3.5},{id:'bastien',nom:'Bastien',corps:'ordre_m3',x:5.7,z:-3.4},
 {id:'ines',nom:'Inès',corps:'ordre_f1',x:-3.4,z:6.6},{id:'marek',nom:'Marek',corps:'ordre_m1',x:3.6,z:9.6},{id:'sol',nom:'Sol',corps:'ordre_m3',x:7.9,z:-4.6}].map(Object.freeze));
/** Treuil du rideau d'acier, posé dehors (tools/blender/vallee/zones/rideau.py) : la place de qui le tourne, et ce qui le ralentit. */
export const TREUIL=Object.freeze({x:-5.05,z:6.3,cap:Math.PI/2,duree:24,appel:32,gene:13});
/** Où s'assoient ceux qui ont posé leur arme, sous la garde de Sol. */
export const RENDUS=Object.freeze([{x:8.6,z:2.2},{x:9.7,z:1.2},{x:9.9,z:3.0}].map(Object.freeze));
export const ZOZ=Object.freeze({x:1.2,z:3.5,y:3.6,portee:26,cadence:.92,degats:13});
export const MAX_VIVANTS=16;

// ---- chemins : trois champs de distance vers la porte (gauche, axe, droite), calculés une fois sur une grille d'un demi-mètre, jusque derrière le col
const X0=-34,X1=50,Z0=-6,Z1=202,PAS=.5,NX=Math.round((X1-X0)/PAS),NZ=Math.round((Z1-Z0)/PAS);
function grilleLibre(){
 const g=new Uint8Array(NX*NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+(i+.5)*PAS,z=Z0+(j+.5)*PAS;g[j*NX+i]=libreAssaut(x,z)?1:0;}
 for(const o of SOLIDES_COEUR){if(o.y>1.4||o.height<.35)continue;const m=.42;for(let j=Math.floor((o.z-o.hz-m-Z0)/PAS);j<=(o.z+o.hz+m-Z0)/PAS;j++)for(let i=Math.floor((o.x-o.hx-m-X0)/PAS);i<=(o.x+o.hx+m-X0)/PAS;i++){
  if(i<0||j<0||i>=NX||j>=NZ)continue;const x=X0+(i+.5)*PAS,z=Z0+(j+.5)*PAS;if(z<50&&Math.abs(x-o.x)<o.hx+m&&Math.abs(z-o.z)<o.hz+m)g[j*NX+i]=0;}}
 return g;
}
const hasardCase=q=>((q*7919)%997)/997*.12;
function champ(libre,axe){
 const D=new Float64Array(NX*NZ).fill(Infinity),tas=[];
 const pousser=(k,d)=>{let i=tas.length;tas.push([d,k]);while(i){const p=(i-1)>>1;if(tas[p][0]<=d)break;tas[i]=tas[p];i=p;}tas[i]=[d,k];};
 const tirer=()=>{const t=tas[0],e=tas.pop();if(tas.length){let i=0;for(;;){let c=2*i+1;if(c>=tas.length)break;if(c+1<tas.length&&tas[c+1][0]<tas[c][0])c++;if(tas[c][0]>=e[0])break;tas[i]=tas[c];i=c;}tas[i]=e;}return t;};
 const i0=Math.round((PORTE_REFUGE.x-X0)/PAS),j0=Math.round((LIGNE-1-Z0)/PAS);for(let i=i0-3;i<=i0+3;i++)if(libre[j0*NX+i]){D[j0*NX+i]=0;pousser(j0*NX+i,0);}
 while(tas.length){
  const [d,k]=tirer();if(d>D[k])continue;const i=k%NX,j=(k-i)/NX;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const u=i+a,w=j+b;if(u<0||w<0||u>=NX||w>=NZ)continue;const q=w*NX+u;if(!libre[q]||a&&b&&!(libre[j*NX+u]&&libre[w*NX+i]))continue;
   const x=X0+(u+.5)*PAS,z=Z0+(w+.5)*PAS,s=z>8?Math.min(1,(z-8)/14)*Math.max(0,1-(z-60)/50):0,n=d+(a&&b?1.414:1)*PAS*(1+.09*s*Math.abs(x-axe)+(z>60?(hasardCase(q)+Math.abs(Math.sin(x*.21+axe))*.35):0));if(n<D[q]){D[q]=n;pousser(q,n);}}
 }
 return D;
}
let CHAMPS=null,LIBRE=null;
export function chemins(){if(!CHAMPS){LIBRE=grilleLibre();CHAMPS=[-8,0,8].map(a=>champ(LIBRE,a));}return CHAMPS;}
const cle=(x,z)=>{const i=Math.floor((x-X0)/PAS),j=Math.floor((z-Z0)/PAS);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i;};
export const passable=(x,z)=>{chemins();const k=cle(x,z);return k>=0&&!!LIBRE[k]&&CHAMPS[0][k]<Infinity;};
/** direction de marche : on descend le champ case par case (toujours possible) et on vise la plus lointaine que l'on atteint en ligne droite */
const droit=(x,z,u,w)=>{const n=Math.ceil(Math.hypot(u-x,w-z)/.2);for(let i=1;i<=n;i++){const k=cle(x+(u-x)*i/n,z+(w-z)*i/n);if(k<0||!LIBRE[k])return false;}return true;};
function pente(D,x,z,out){
 let k=cle(x,z),bx=0,bz=0,vu=false;if(k<0)return false;
 for(let s=0;s<5;s++){
  let m=D[k],q=-1;const i=k%NX,j=(k-i)/NX;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,w=j+b;if(!a&&!b||u<0||w<0||u>=NX||w>=NZ)continue;const r=w*NX+u;if(a&&b&&!(LIBRE[j*NX+u]&&LIBRE[w*NX+i]))continue;if(D[r]<m){m=D[r];q=r;}}
  if(q<0)break;k=q;const cx=X0+(k%NX+.5)*PAS,cz=Z0+(Math.floor(k/NX)+.5)*PAS;if(!s||droit(x,z,cx,cz)){bx=cx;bz=cz;vu=true;}else break;
 }
 if(!vu)return false;const dx=bx-x,dz=bz-z,n=Math.hypot(dx,dz)||1;out.x=dx/n;out.z=dz/n;return true;
}
/** Chemin court entre deux points de la vallée, pour les défenseurs et les prisonniers. */
export function itineraire(a,b){
 chemins();const k0=cle(a.x,a.z),k1=cle(b.x,b.z);if(k0<0||k1<0)return [b];const d=new Map([[k0,-1]]),q=[k0];
 for(let n=0;n<q.length&&q.length<9000;n++){const k=q[n];if(k===k1)break;const i=k%NX,j=(k-i)/NX;for(const [u,w]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=i+u,z=j+w,m=z*NX+x;if(x<0||z<0||x>=NX||z>=NZ||d.has(m)||!LIBRE[m]&&m!==k1||u&&w&&!(LIBRE[j*NX+x]&&LIBRE[z*NX+i]))continue;d.set(m,k);q.push(m);}}
 if(!d.has(k1))return [b];const P=[];for(let k=k1;k!==-1;k=d.get(k))P.unshift({x:X0+(k%NX+.5)*PAS,z:Z0+(Math.floor(k/NX)+.5)*PAS});
 const L=[];let p=a;for(let i=0;i<P.length;){let j=P.length-1;while(j>i&&!droit(p.x,p.z,P[j].x,P[j].z))j--;L.push(p=P[j]);i=j+1;}L[L.length-1]={x:b.x,z:b.z};return L;
}
/** Points d'entrée : derrière le col sud, cachés du sommet par la crête. */
export const COL=176;
export function entrees(){chemins();const L=[];for(let x=12;x<=44;x+=2)for(const z of [180,185,190])if(passable(x,z))L.push({x,z});return L;}

export function creerAssaut({random=Math.random,ligne=null}={}){
 const D=chemins(),portes=entrees(),dir={x:0,z:0};let ennemis=[],obus=[],evts=[],vague=-1,t=0,file=[],mur=100,phase='attente',mort=0,suivant=1,abattus=0,parTourelle=0,prochainMortier=0,zoz={t:0};
 const defenseurs=DEFENSEURS.map((d,i)=>({...d,y:hauteurAssaut(d.x,d.z),pv:100,bas:0,tir:.6+i*.27,cible:null,absent:false,route:null,cap:null})),roche=defenseurs[0],rideau={etat:'ouvert',k:0,t:0};
 /** Avance sur son chemin ; vrai à l'arrivée. */
 const suivre=(d,v,dt)=>{let s=v*dt;while(s>0&&d.route?.length){const c=d.route[0],dx=c.x-d.x,dz=c.z-d.z,n=Math.hypot(dx,dz);if(n<=s){d.x=c.x;d.z=c.z;d.route.shift();s-=n;}else{d.x+=dx/n*s;d.z+=dz/n*s;s=0;}if(n>.01)d.cap=Math.atan2(dx,dz);}d.y=hauteurAssaut(d.x,d.z);return !d.route?.length;};
 const placer=d=>{const o=DEFENSEURS.find(q=>q.id===d.id);Object.assign(d,{x:o.x,z:o.z,y:hauteurAssaut(o.x,o.z),route:null,cap:null,absent:false});};
 const dire=(type,plus={})=>evts.push({type,...plus}),hasard=(a,b)=>a+(b-a)*random();
 const voit=(a,b)=>!ligne||!ligne(a,b);
 function naitre(forme,rend=false){
  const T=TYPES[forme],p=portes[Math.floor(random()*portes.length)],x=p.x+hasard(-.6,.6),z=p.z+hasard(-2,2),y=hauteurAssaut(x,z);
  const e={id:suivant++,forme,T,x,z,y:T.vole?y+16:y,yaw:Math.PI,pv:T.pv,pvMax:T.pv,voie:Math.floor(random()*3),vit:T.vitesse*hasard(.9,1.1),tir:hasard(.6,2),marche:true,vise:null,arret:hasard(.72,1)*T.portee,phase:random()*6,frappe:0,neuf:0,bloque:0,rend,rendu:false};
  ennemis.push(e);dire('entree',{id:e.id,forme});return e;
 }
 function lancer(i){
  vague=i;t=0;phase='combat';file=[];for(const g of VAGUES[i].groupes)for(let n=0;n<g.n;n++)file.push({t:g.t+n*g.ecart,forme:g.forme,rend:g.rend});file.sort((a,b)=>a.t-b.t);prochainMortier=VAGUES[i].mortier?VAGUES[i].mortier*.8:Infinity;dire('vague',{i});
 }
 function blesser(e,n,source='sol',at=null){
  if(!e||e.pv<=0||!(n>0))return false;e.pv-=n;e.frappe=t;if(source==='tourelle'||source==='joueur')dire('touche',{id:e.id,at,source});
  if(e.pv<=0){e.pv=0;if(e.rendu){dire('rendu-tue',{id:e.id,source});dire('abattu',{id:e.id,forme:e.forme,x:e.x,y:e.y,z:e.z,source});return true;}abattus++;if(source==='tourelle')parTourelle++;dire('abattu',{id:e.id,forme:e.forme,x:e.x,y:e.y,z:e.z,source});}return true;
 }
 function eclat(x,y,z,r,n,source){let c=0;for(const e of ennemis){if(e.pv<=0)continue;const h=e.y+Math.min(e.T.haut*.6,Math.max(.2,y-e.y)),d=Math.hypot(e.x-x,h-y,e.z-z)-e.T.rayon;if(d<r){blesser(e,n*Math.max(.35,1-Math.max(0,d)/r),source,{x,y,z});c++;}}return c;}
 const blesserMur=n=>{if(phase!=='combat')return;n*=1-.7*rideau.k;const avant=mur;mur=Math.max(0,mur-n);for(const s of [60,30])if(avant>s&&mur<=s)dire('mur',{reste:s});if(!mur&&!mort){mort=1;phase='perdu';dire('perdu',{cause:'remparts'});}};
 /** joueur : {x,y,z,expose} ; expose 0 = à couvert, 1 = debout et découvert, entre les deux = derrière le bouclier de l'ADMT */
 function avancer(dt,joueur){
  t+=dt;const vivants=ennemis.filter(e=>e.pv>0&&!e.rendu);
  while(phase==='combat'&&file.length&&file[0].t<=t&&vivants.length<MAX_VIVANTS){const f=file.shift();vivants.push(naitre(f.forme,f.rend));}
  for(const e of vivants){
   if(e.rend&&e.z<150){rendre(e);continue;}
   e.neuf+=dt;e.tir-=dt;const T=e.T;
   if(T.vole){ // les sondes montent vers le poste et tournent devant lui
    const a=e.phase+t*.45,bx=joueur.x+Math.sin(a)*8.5,bz=1.5+Math.cos(a*1.3)*3.2,by=joueur.y+2.2+Math.sin(t*1.1+e.phase)*1.3,dx=bx-e.x,dy=by-e.y,dz=bz-e.z,d=Math.hypot(dx,dy,dz)||1,s=Math.min(e.vit,d*1.4)*dt;
    e.x+=dx/d*s;e.y+=dy/d*s;e.z+=dz/d*s;e.yaw=Math.atan2(joueur.x-e.x,joueur.z-e.z);e.marche=d>1;
    const q=Math.hypot(joueur.x-e.x,joueur.y-e.y,joueur.z-e.z);e.vise='joueur';if(q<T.portee&&e.tir<=0){e.tir=T.cadence*hasard(.85,1.4);const touche=joueur.expose>0&&random()<.55*joueur.expose;dire('tir',{id:e.id,cible:'joueur',touche,degats:T.degats});}
    continue;
   }
   // cible : le défenseur debout le plus proche, sinon les remparts
   let but=null,bd=Infinity;for(const d of defenseurs){if(d.bas>0||d.absent)continue;const q=Math.hypot(d.x-e.x,d.z-e.z);if(q<bd&&q<T.portee){bd=q;but=d;}}
   const course=e.z>66?1+Math.min(1,(e.z-66)/14)*.85:1; // du col à la vallée, on court
   const auMur=e.z<LIGNE+(e.forme==='scuttler'?.9:e.forme==='brute'||e.forme==='bulwark'?6.5:9),tient=auMur||(!!but&&bd<e.arret&&(e.forme==='soldat'||e.forme==='synth'||e.forme==='stalker')&&(e.pause=(e.pause||0)+dt)<4.5);
   if(!tient&&e.pause>4.5&&(e.pause+=dt)>8.5)e.pause=0;
   e.marche=!tient;
   if(!tient){
    if(pente(D[e.voie],e.x,e.z,dir)){
     let vx=dir.x,vz=dir.z;for(const o of vivants){if(o===e||o.T.vole)continue;const ox=e.x-o.x,oz=e.z-o.z,q=Math.hypot(ox,oz),r=T.rayon+o.T.rayon+.45;if(q<r&&q>.001){const f=(r-q)/r*1.6;vx+=ox/q*f;vz+=oz/q*f;}}
     const n=Math.hypot(vx,vz)||1,s=e.vit*course*dt,nx=e.x+vx/n*s,nz=e.z+vz/n*s;
     if(passable(nx,nz)){e.x=nx;e.z=nz;}else{e.x+=dir.x*s;e.z+=dir.z*s;}
     const c=Math.atan2(vx,vz),k=Math.atan2(Math.sin(c-e.yaw),Math.cos(c-e.yaw));e.yaw+=k*Math.min(1,dt*5);
    }else e.voie=(e.voie+1)%3;
    e.y=hauteurAssaut(e.x,e.z);
   }else{const cx=but?but.x:PORTE_REFUGE.x,cz=but?but.z:PORTE_REFUGE.z,c=Math.atan2(cx-e.x,cz-e.z),k=Math.atan2(Math.sin(c-e.yaw),Math.cos(c-e.yaw));e.yaw+=k*Math.min(1,dt*6);}
   if(auMur){blesserMur(T.mur*dt);e.vise='mur';}else e.vise=but?but.id:null;
   if(e.tir<=0&&(but||auMur)){
    e.tir=T.cadence*hasard(.8,1.5);
    if(but){const touche=random()<.34;if(touche){but.pv-=T.degats;if(but.pv<=0&&but.route===null&&rideau.etat==='ouvert'||but.pv<=0&&but!==roche){but.pv=0;but.bas=15;dire('defenseur-bas',{id:but.id,nom:but.nom});}}dire('tir',{id:e.id,cible:but.id,touche});}
    else dire('tir',{id:e.id,cible:'mur',touche:true});
   }else if(e.tir<=0&&!but&&!auMur&&e.z>16&&e.z<96&&T.portee>20){ // en marche, quelques tirs vers le sommet
    e.tir=T.cadence*hasard(2.2,4.5);dire('tir',{id:e.id,cible:'joueur',touche:random()<.10*joueur.expose,degats:4});}
  }
  // défenseurs et ZOZ-0 : ils tiennent pendant que les canons refroidissent
  for(const d of defenseurs){
   if(d.absent||d===roche&&rideau.etat!=='ouvert')continue;
   if(d.bas>0){d.bas-=dt;if(d.bas<=0){d.bas=0;d.pv=100;dire('defenseur-debout',{id:d.id,nom:d.nom});}continue;}
   d.pv=Math.min(100,d.pv+2.2*dt);d.tir-=dt;if(d.tir>0){if(d.cible!=null&&!vivants.some(e=>e.id===d.cible&&e.pv>0))d.cible=null;continue;}let c=null,m=34;for(const e of vivants){if(e.pv<=0||e.T.vole)continue;const q=Math.hypot(e.x-d.x,e.z-d.z);if(q<m&&voit({x:d.x,y:d.y+1.45,z:d.z},{x:e.x,y:e.y+e.T.haut*.65,z:e.z})){m=q;c=e;}}
   d.cible=c?.id??null;if(!c)d.tir=.35;else{d.tir=hasard(.42,.8);const touche=random()<.62-.010*m;dire('riposte',{id:d.id,sur:c.id,touche,x:c.x,y:c.y+c.T.haut*.6,z:c.z});if(touche)blesser(c,9,'sol');}
  }
  avancerRideau(dt,vivants);for(const e of ennemis)if(e.rendu&&e.pv>0){e.marche=!suivre(e,e.z>24?3.1:1.4,dt);if(e.cap!==null){const k=Math.atan2(Math.sin(e.cap-e.yaw),Math.cos(e.cap-e.yaw));e.yaw+=k*Math.min(1,dt*5);}if(!e.marche&&!e.assis){e.assis=true;e.cap=Math.atan2(7.9-e.x,-4.6-e.z);}}
  zoz.t-=dt;if(zoz.t<=0){let c=null,m=ZOZ.portee;for(const e of vivants){if(e.pv<=0)continue;const q=Math.hypot(e.x-ZOZ.x,e.y-ZOZ.y,e.z-ZOZ.z);if(q<m){m=q;c=e;}}if(c){zoz.t=ZOZ.cadence;dire('zoz',{sur:c.id,x:c.x,y:c.y+c.T.haut*.6,z:c.z});blesser(c,ZOZ.degats,'zoz');}}
  // mortier : sifflement, point d'impact annoncé, puis explosion
  if(phase==='combat'&&vague>=0&&VAGUES[vague].mortier&&(file.length||vivants.length>3)&&t>prochainMortier){prochainMortier=t+VAGUES[vague].mortier*hasard(.85,1.25);for(let i=0;i<3;i++)obus.push({id:suivant++,x:joueur.x+(i?hasard(-3.4,3.4):hasard(-.7,.7)),z:joueur.z+(i?hasard(-2.6,2.6):hasard(-.5,.5)),reste:3.1+i*.55});dire('mortier',{});}
  for(const o of obus){o.reste-=dt;if(o.reste<=0)dire('impact',{x:o.x,z:o.z,r:4.2,degats:58});}obus=obus.filter(o=>o.reste>0);
  ennemis=ennemis.filter(e=>e.pv>0);
  if(phase==='combat'&&!file.length&&!ennemis.some(e=>!e.rendu)&&(vague<VAGUES.length-1||rideau.etat==='ferme')){phase=vague===VAGUES.length-1?'gagne':'repit';obus=[];mur=Math.min(100,mur+22);for(const d of defenseurs){d.bas=0;d.pv=100;}dire(phase==='gagne'?'victoire':'vague-finie',{i:vague});}
 }
 /** Il pose son arme et marche, mains levées, vers les sacs de sable. Plus personne ne le vise, sauf le joueur s'il le veut. */
 function rendre(e){e.rend=false;e.rendu=true;e.vise=null;const p=RENDUS[ennemis.filter(o=>o.rendu).length-1]||RENDUS[0];e.route=itineraire(e,p);e.cap=null;dire('reddition',{id:e.id});}
 /** Dernière vague : Roche quitte les sacs, rejoint le treuil et ferme le rideau de l'extérieur. Des ennemis trop près la ralentissent, ils ne l'arrêtent pas. */
 function avancerRideau(dt,vivants){
  if(vague!==VAGUES.length-1||phase!=='combat')return;rideau.t+=dt;
  if(rideau.etat==='ouvert'&&(t>TREUIL.appel||!file.length&&!vivants.length)){rideau.etat='va';roche.bas=0;roche.pv=100;roche.cible=null;roche.route=itineraire(roche,TREUIL);dire('rideau-appel');}
  else if(rideau.etat==='va'){if(suivre(roche,4.2,dt)){rideau.etat='tourne';roche.cap=TREUIL.cap+Math.PI;dire('rideau-tourne');}}
  else if(rideau.etat==='tourne'){
   const gene=vivants.some(e=>!e.T.vole&&Math.hypot(e.x-TREUIL.x,e.z-TREUIL.z)<TREUIL.gene),avant=rideau.k;rideau.gene=gene;rideau.k=Math.min(1,rideau.k+dt/TREUIL.duree*(gene?.45:1));
   if(avant<.5&&rideau.k>=.5)dire('rideau-moitie');if(rideau.k>=1){rideau.etat='tombe';rideau.t=0;dire('rideau-ferme');}
  }
  else if(rideau.etat==='tombe'&&rideau.t>4.2){rideau.etat='ferme';roche.absent=true;dire('rideau-obus',{x:TREUIL.x-.6,y:roche.y,z:TREUIL.z});}
 }
 /** segment de tir contre les corps : cylindre vertical ; renvoie {t,ennemi,zone} */
 function toucher(a,b,max=1){
  let r=null,m=max;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,A=dx*dx+dz*dz||1e-9;
  for(const e of ennemis){if(e.pv<=0)continue;const R=e.T.rayon*.95,ox=a.x-e.x,oz=a.z-e.z,B=ox*dx+oz*dz,C=ox*ox+oz*oz-R*R,q=B*B-A*C;if(q<0)continue;const s=Math.sqrt(q);let u=(-B-s)/A,w=(-B+s)/A;if(w<0||u>m)continue;u=Math.max(0,u);
   // le tir plongeant peut entrer par le dessus : on cherche le premier point du cylindre dans la hauteur du corps
   const y0=e.y,y1=e.y+e.T.haut,ya=a.y+dy*u,yb=a.y+dy*Math.min(w,1);if(Math.max(ya,yb)<y0||Math.min(ya,yb)>y1)continue;let k=u;if(ya>y1&&dy<0)k=(y1-a.y)/dy;else if(ya<y0&&dy>0)k=(y0-a.y)/dy;if(k<0||k>m||k>w+1e-6)continue;
   const y=a.y+dy*k;r={t:k,ennemi:e,zone:y>y0+e.T.haut*.82?'tete':'corps'};m=k;}
  return r;
 }
 return {avancer,lancer,blesser,eclat,toucher,defenseurs,roche,rideau,get rendus(){return ennemis.filter(e=>e.rendu&&e.pv>0);},vider(){const e=evts;evts=[];return e;},
  get ennemis(){return ennemis;},get obus(){return obus;},get vague(){return vague;},get temps(){return t;},get mur(){return mur;},get phase(){return phase;},get reste(){return file.length+ennemis.filter(e=>!e.rendu).length;},get abattus(){return abattus;},get parTourelle(){return parTourelle;},
  /** les humains encore debout lâchent leur arme quand la dernière vague est brisée */
  reprendre(i){ennemis=[];obus=[];file=[];evts=[];mur=100;mort=0;t=0;vague=i-1;phase='repit';for(const d of defenseurs){d.pv=100;d.bas=0;d.cible=null;placer(d);}Object.assign(rideau,{etat:'ouvert',k:0,t:0,gene:false});}};
}
export {lireI3,noterI3} from './i3-save.js';
