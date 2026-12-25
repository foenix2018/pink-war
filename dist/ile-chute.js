// Largage au-dessus de l'île (chapitre 19) : accroché au drone, chute libre, réacteurs automatiques sous 50 m, atterrissage.
// Module pur (ni DOM ni rendu) : la même physique sert au jeu et aux tests.
export const LARGAGE=Object.freeze({
 altitude:900,depart:{x:26,z:236},vitesseDrone:15,duree:11.5,      // le drone file vers l'île, puis largue
 g:9.81,vMax:55,pilotage:17,                                       // chute : vitesse limite 55 m/s, dérive au manche
 detection:50,delai:.14,seuil:7.5,vSeuil:4.6,vPose:1.3,            // sous 50 m : détection, allumage, freinage jusqu'à 7,5 m, puis posé en douceur
 zone:{x:0,z:12},rayon:7});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** `sol(x,z)` : hauteur du terrain (m) sous les pieds. */
export function creerChute({sol,L=LARGAGE}={}){
 const c={phase:'drone',t:0,temps:0,x:L.depart.x,y:L.altitude,z:L.depart.z,vx:0,vy:0,vz:-L.vitesseDrone,hauteur:0,frein:0,poussee:0,impact:0,evenements:[]};
 const dire=(type,plus={})=>c.evenements.push({type,...plus});
 const passer=p=>{c.phase=p;c.t=0;dire(p);};
 c.hauteur=c.y-sol(c.x,c.z);
 /** Le joueur peut se détacher avant la fin du compte à rebours. */
 c.larguer=()=>{if(c.phase!=='drone'||c.t<2.2)return false;passer('chute');return true;};
 c.vider=()=>c.evenements.splice(0);
 function pas(dt,mx,mz,cap){
  c.t+=dt;c.temps+=dt;
  if(c.phase==='drone'){c.x+=c.vx*dt;c.z+=c.vz*dt;if(c.t>=L.duree)passer('chute');c.hauteur=c.y-sol(c.x,c.z);return;}
  if(c.phase==='pose')return;
  const f=Math.hypot(mx,mz),k=f>1?1/f:1,s=Math.sin(cap),q=Math.cos(cap),px=(mx*q+mz*s)*k,pz=(mz*q-mx*s)*k;   // même repère que la marche : avant = −z
  // Rappel vers la zone : libre en altitude, il l'emporte peu à peu ; on se pose toujours sur la terrasse.
  const reste=Math.max(.35,c.phase==='chute'?(c.hauteur-L.detection)/Math.max(20,-c.vy)+.6:c.hauteur/6),h=c.phase==='chute'?clamp(1-(c.hauteur-120)/560,0,1):1;
  const ex=L.zone.x-c.x,ez=L.zone.z-c.z,d=Math.hypot(ex,ez),marge=c.phase==='chute'?L.rayon*(1-h)*6+L.rayon*.5:L.rayon*.5,u=d>marge?(d-marge)/d/reste:0;
  const vmax=c.phase==='chute'?46:10,rx=ex*u,rz=ez*u,r=Math.hypot(rx,rz),w=r>vmax?vmax/r:1,libre=c.phase==='chute'?L.pilotage*(1-.75*h):3;
  const but={x:rx*w*(.35+.65*h)+px*libre,z:rz*w*(.35+.65*h)+pz*libre},a=Math.min(1,dt*(c.phase==='chute'?1.9:3.4));
  c.vx+=(but.x-c.vx)*a;c.vz+=(but.z-c.vz)*a;
  if(c.phase==='chute'){
   c.vy+=(-L.g+L.g*(c.vy/L.vMax)**2)*dt;
   if(c.hauteur<=L.detection)passer('detection');
  }else if(c.phase==='detection'){
   if(c.t>=L.delai){c.frein=Math.max(8,(c.vy*c.vy-L.vSeuil**2)/(2*Math.max(4,c.hauteur-L.seuil)));passer('reacteurs');}
  }
  if(c.phase==='reacteurs'){
   const cible=c.hauteur>L.seuil?Math.sqrt(L.vSeuil**2+2*c.frein*(c.hauteur-L.seuil)):L.vPose+(L.vSeuil-L.vPose)*clamp(c.hauteur/L.seuil,0,1),avant=c.vy;
   c.vy=Math.max(c.vy-L.g*dt,-cible);c.poussee=clamp(((c.vy-avant)/dt+L.g)/(c.frein+L.g),.18,1);
  }
  c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;const g=sol(c.x,c.z);c.hauteur=c.y-g;
  if(c.hauteur<=.02){c.impact=-c.vy;c.y=g;c.hauteur=0;c.vx=c.vy=c.vz=0;c.poussee=0;passer('pose');}
 }
 /** mx, mz : manche (−1..1) ; cap : direction du regard. Pas fixes courts : la cadence ne change pas la chute. */
 c.avancer=(dt,mx=0,mz=0,cap=0)=>{for(let r=Math.min(dt,.25);r>1e-6&&c.phase!=='pose';r-=1/120)pas(Math.min(r,1/120),mx,mz,cap);return c;};
 return c;
}
