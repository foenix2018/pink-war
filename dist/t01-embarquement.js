// AEGIS T-01 : accès aux deux postes depuis un vrai personnage à pied. Aucun déplacement de la caisse ici.
// Le véhicule reste un volume orienté, le terrain/collisions sont ceux du simulateur. Pas de point de téléportation.
export const PORTES=Object.freeze({pilote:Object.freeze([{x:-1.72,z:-.46,edge:'left'},{x:1.72,z:-.46,edge:'right'}]),tireur:Object.freeze([{x:-1.72,z:1.96,edge:'left'},{x:1.72,z:1.96,edge:'right'},{x:0,z:3.26,edge:'rear'}])});
export const RAYON_PIETON=.29,DIST_MONTER=1.85;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
export function monde(veh,p){const c=Math.cos(veh.yaw),s=Math.sin(veh.yaw);return {x:veh.x+c*p.x+s*p.z,z:veh.z-s*p.x+c*p.z};}
export function local(veh,p){const c=Math.cos(veh.yaw),s=Math.sin(veh.yaw),dx=p.x-veh.x,dz=p.z-veh.z;return {x:c*dx-s*dz,z:s*dx+c*dz};}
export function dansVehicule(veh,x,z,r=RAYON_PIETON){const p=local(veh,{x,z});return Math.abs(p.x)<1.12+r&&Math.abs(p.z)<2.65+r;}
export function terrainLibre(x,z,{bloque,sol},r=RAYON_PIETON){if(!Number.isFinite(sol(x,z))||bloque(x,z))return false;for(let i=0;i<8;i++){const a=i*Math.PI/4;if(bloque(x+Math.cos(a)*r,z+Math.sin(a)*r))return false;}return true;}
export function pietonLibre(veh,x,z,terrain,r=RAYON_PIETON){return !dansVehicule(veh,x,z,r)&&terrainLibre(x,z,terrain,r);}
function plat(p,terrain){const y=terrain.sol(p.x,p.z);if(!Number.isFinite(y))return false;for(const [dx,dz] of [[.28,0],[-.28,0],[0,.28],[0,-.28]])if(Math.abs(terrain.sol(p.x+dx,p.z+dz)-y)>.37)return false;return true;}
function segmentLibre(a,b,veh,terrain){const L=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(2,Math.ceil(L/.12));for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(!pietonLibre(veh,x,z,terrain))return false;}return true;}
// Plusieurs accès : si l'un est au bord d'un rocher ou d'un ravin, essayer l'autre sans traverser l'obstacle.
export function acces(veh,poste,terrain){const out=[];for(const a of PORTES[poste]||[]){for(const marge of [0,.28,.54]){const p={...a,x:a.x+(a.edge==='left'?-marge:a.edge==='right'?marge:0),z:a.z+(a.edge==='rear'?marge:0)},w=monde(veh,p);if(!pietonLibre(veh,w.x,w.z,terrain)||!plat(w,terrain))continue;const bord=monde(veh,{x:a.edge==='left'?-1.46:a.edge==='right'?1.46:p.x,z:a.edge==='rear'?2.98:p.z});if(!segmentLibre(bord,w,veh,terrain))continue;out.push({...w,y:terrain.sol(w.x,w.z),local:p,poste,edge:a.edge});break;}}return out;}
export function choisirSortie(veh,poste,terrain){return acces(veh,poste,terrain)[0]||null;}
export function choisirMontee(veh,p,poste,terrain,{distance=DIST_MONTER}={}){if(!p?.grounded)return null;const choix=acces(veh,poste,terrain).map(a=>({...a,distance:Math.hypot(p.x-a.x,p.z-a.z)})).filter(a=>a.distance<=distance&&Math.abs(p.elevation-a.y)<.64&&segmentLibre(p,a,veh,terrain));choix.sort((a,b)=>a.distance-b.distance);return choix[0]||null;}
/** Le poste que l'on vise en s'approchant : derrière l'engin la tourelle, partout ailleurs le volant. Rien si l'on est trop loin. */
export function posteVise(veh,p,{portee=2.6}={}){const a=local(veh,p);return Math.hypot(Math.max(0,Math.abs(a.x)-1.12),Math.max(0,Math.abs(a.z)-2.65))>portee?null:a.z>.8?'tireur':'pilote';}
export function choisirPosteProche(veh,p,terrain){const a=choisirMontee(veh,p,'pilote',terrain),b=choisirMontee(veh,p,'tireur',terrain);if(!a)return b;if(!b)return a;return a.distance<=b.distance?a:b;}
// Short safe guided approach: map paths stay outside the actual vehicle and use the same collision validator.
export function choisirApproche(veh,p,poste,terrain,{distance=7.8}={}){
 if(!p?.grounded)return null;const doors=acces(veh,poste,terrain);if(!doors.length)return null;
 const start={x:p.x,z:p.z},rim=[[-1.85,-3.15],[-1.85,-.46],[-1.85,1.96],[-1.85,3.15],[0,3.30],[1.85,3.15],[1.85,1.96],[1.85,-.46],[1.85,-3.15],[0,-3.30],[-2.2,3.35],[2.2,3.35],[-2.2,4.6],[2.2,4.6]].map(([x,z])=>monde(veh,{x,z})).filter(q=>pietonLibre(veh,q.x,q.z,terrain)&&plat(q,terrain));
 const nodes=[start,...rim,...doors],cost=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),used=new Set();cost[0]=0;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 while(used.size<nodes.length){let i=-1;for(let j=0;j<nodes.length;j++)if(!used.has(j)&&(i<0||cost[j]<cost[i]))i=j;if(i<0||cost[i]>distance)break;used.add(i);
  if(i>=1+rim.length){const path=[];let k=i;while(k>0){path.unshift(nodes[k]);k=prev[k];}return {poste,path,distance:cost[i]};}
  for(let j=1;j<nodes.length;j++){if(used.has(j))continue;const q=cost[i]+d(nodes[i],nodes[j]);if(q>=cost[j]||q>distance||!segmentLibre(nodes[i],nodes[j],veh,terrain))continue;const ha=terrain.sol(nodes[i].x,nodes[i].z),hb=terrain.sol(nodes[j].x,nodes[j].z);if(Math.abs(hb-ha)>.66*Math.max(1,d(nodes[i],nodes[j])))continue;cost[j]=q;prev[j]=i;}
 }return null;
}
// Trajectoire locale réelle : de la position de travail au seuil/plateau, puis au sol. La courbe inversée sert à monter.
export function trajetAcces(seat,foot,edge){const sortie={...foot},m=edge==='rear'?{x:clamp(seat.x,-.4,.4),y:Math.max(seat.y,foot.y+.58),z:2.68}:{x:edge==='left'?-1.08:1.08,y:Math.max(seat.y,foot.y+.52),z:clamp(foot.z,-2.36,2.38)};const points=[{...seat},m,sortie],l=[0];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];l.push(l.at(-1)+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));}return {points,l,duration:clamp(l.at(-1)/2.6,.7,1.15)};}
export function positionAcces(trajet,t,entrer=false){const v=ease(clamp(entrer?1-t:t,0,1))*trajet.l.at(-1),i=v<=trajet.l[1]?0:1,a=trajet.points[i],b=trajet.points[i+1],f=clamp((v-trajet.l[i])/(trajet.l[i+1]-trajet.l[i]||1),0,1);return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f+.045*Math.sin(f*Math.PI),z:a.z+(b.z-a.z)*f};}
// Déplacement piéton local au véhicule, sol et collisions exacts. Intégration par petits pas, pas de traversée ni saut dans le vide.
export function creerPieton(terrain,veh){
 const p={x:0,z:0,elevation:0,yaw:0,pitch:0,vx:0,vz:0,speed:0,grounded:true,vy:0,crouched:false};
 function poser(q,yaw=0){Object.assign(p,{x:q.x,z:q.z,elevation:q.y??terrain.sol(q.x,q.z),yaw,pitch:0,vx:0,vz:0,speed:0,grounded:true,vy:0,crouched:false});}
 function avancer(dt,{x=0,z=0,sprint=false,jump=false}={}){const m=Math.hypot(x,z),vmax=p.crouched?1.12:sprint||m>.79?4.4:2.08,n=Math.max(1,m),d=Math.min(dt,.15),fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=-Math.sin(p.yaw);const vx=(rx*x+fx*z)/n*vmax,vz=(rz*x+fz*z)/n*vmax;const ox=p.x,oz=p.z;
  if(jump&&p.grounded&&!p.crouched){p.grounded=false;p.vy=4.0;}
  for(let remain=d;remain>1e-6;){const k=Math.min(.012,remain);remain-=k;const step=(xx,zz)=>{if(!pietonLibre(veh,xx,zz,terrain))return false;const h=terrain.sol(xx,zz);if(h>(p.grounded?terrain.sol(p.x,p.z)+.48:p.elevation+.18))return false;p.x=xx;p.z=zz;return true;};if(!step(p.x+vx*k,p.z+vz*k)){step(p.x+vx*k,p.z);step(p.x,p.z+vz*k);}const g=terrain.sol(p.x,p.z);if(p.grounded){p.elevation=g;p.vy=0;}else{p.vy-=9.81*k;p.elevation+=p.vy*k;if(p.elevation<=g){p.elevation=g;p.vy=0;p.grounded=true;}}}
  p.vx=(p.x-ox)/Math.max(d,1e-5);p.vz=(p.z-oz)/Math.max(d,1e-5);p.speed=Math.hypot(p.vx,p.vz);return p;}
 return {etat:p,poser,avancer};
}
