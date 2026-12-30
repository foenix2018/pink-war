// AEGIS T-01 : conduite. Module pur (aucun DOM ni rendu). Électrique à PROPULSION : le moteur n'entraîne que les roues arrière.
// Modèle « bicyclette » : adhérence partagée entre traction et dérive (cercle de Kamm), transfert de charge, pente, freinage régénératif.
// Repère : cap `yaw` du jeu, avant = (−sin, −cos), gauche = (−cos, +sin). Braquage et lacet positifs vers la gauche.
export const T01=Object.freeze({
 masse:2950,empattement:3.11,avant:1.58,arriere:1.53,voie:1.77,centre:.70,inertie:5200,rayon:.516,longueur:5.30,largeur:2.24,
 poussee:15800,puissance:255000,vmax:33.3,vrecul:6.5,trainee:.96,roulement:.022,regen:2.1,frein:9.2,
 braquage:.60,braquageVite:.10,batterie:92,rendement:.90,recuperation:.68});
const G=9.81,borne=(v,a,b)=>Math.max(a,Math.min(b,v)),vers=(a,b,k)=>a+borne(b-a,-k,k);
/** Angle maximal des roues selon la vitesse : grand à l'arrêt, faible sur la route. */
export const braquageMax=v=>T01.braquageVite+(T01.braquage-T01.braquageVite)/(1+Math.pow(Math.abs(v)/9.5,2));
export function creerConduite({sol,adherence=()=>.6,bloque=()=>false}){
 const e={x:0,z:0,y:0,yaw:0,u:0,w:0,r:0,braquage:0,ax:0,ay:0,tangage:0,roulis:0,vTangage:0,vRoulis:0,roue:[0,0,0,0],roueY:[0,0,0,0],kw:0,charge:.86,rapport:'P',patine:0,glisse:0,choc:0,distance:0,antipatinage:true};
 const avant=()=>[-Math.sin(e.yaw),-Math.cos(e.yaw)],gauche=()=>[-Math.cos(e.yaw),Math.sin(e.yaw)];
 function poser(x,z,yaw=0){Object.assign(e,{x,z,yaw,u:0,w:0,r:0,braquage:0,ax:0,ay:0,tangage:0,roulis:0,vTangage:0,vRoulis:0,kw:0,rapport:'P',patine:0,glisse:0,choc:0});assise(1);}
 /** Hauteur sous chaque roue (AV_G, AV_D, AR_G, AR_D), assiette de la caisse. */
 function assise(k){
  const [fx,fz]=avant(),[lx,lz]=gauche(),t=T01.voie/2,h=[[T01.avant,t],[T01.avant,-t],[-T01.arriere,t],[-T01.arriere,-t]].map(([a,b])=>sol(e.x+fx*a+lx*b,e.z+fz*a+lz*b));
  for(let i=0;i<4;i++)e.roueY[i]+=(h[i]-e.roueY[i])*k;
  const r=e.roueY,av=(r[0]+r[1])/2,ar=(r[2]+r[3])/2;
  e.y+=((av*T01.arriere+ar*T01.avant)/T01.empattement-e.y)*k;
  e.pente=Math.atan2(av-ar,T01.empattement);e.devers=Math.atan2((r[0]+r[2])/2-(r[1]+r[3])/2,T01.voie);
 }
 function pas(dt,c){
  const [fx,fz]=avant(),[lx,lz]=gauche(),mu=adherence(e.x,e.z),P=T01.masse*G;
  e.braquage=vers(e.braquage,borne(c.volant||0,-1,1)*braquageMax(e.u),dt*(Math.abs(c.volant||0)<.05?2.6:1.9));
  const Nar=borne(P*T01.avant/T01.empattement+(T01.masse*e.ax+P*Math.sin(e.pente||0))*T01.centre/T01.empattement,P*.18,P*.82),Nav=P-Nar;
  // --- pédales. Sous 0,6 m/s le frein engage la marche arrière ; l'accélérateur arrête d'abord un recul.
  let gaz=borne(c.gaz||0,0,1),frein=borne(c.frein||0,0,1),sens=1;
  if(!c.main&&frein>.05&&gaz<.05&&e.u<.6){sens=-1;gaz=frein;frein=0;}
  else if(gaz>.05&&e.u<-.6){frein=Math.max(frein,gaz);gaz=0;}
  const plafond=sens>0?(c.vmax??T01.vmax):Math.min(T01.vrecul,c.vmax??99),v=Math.abs(e.u);
  let moteur=gaz*Math.min(T01.poussee,T01.puissance/Math.max(v,1))*sens*borne((plafond-v*Math.sign(e.u*sens||1))*1.6,0,1);
  const leve=gaz<.05&&frein<.05&&!c.main;
  let regen=0;if(gaz<.05&&v>.25)regen=(leve?T01.regen:Math.min(3.1,T01.regen+frein*1.4))*T01.masse*borne((v-.25)/3,0,1);
  const capAr=mu*Nar,capAv=mu*Nav,vAv=e.w+T01.avant*e.r,vAr=e.w-T01.arriere*e.r;
  let xAr=moteur-Math.sign(e.u)*regen,xAv=0;
  if(frein>0){const F=frein*T01.frein*T01.masse*borne(v/.6,0,1)*Math.sign(e.u);xAv-=borne(F*.63,-capAv*.93,capAv*.93);xAr-=Math.sign(e.u)*Math.max(0,Math.min(Math.abs(F)*.37,capAr*.9)-regen);}
  // --- roues arrière : l'antipatinage garde de l'adhérence pour la dérive ; coupé, elles patinent et l'arrière part.
  let lat=1,patine=0;
  if(c.main){xAr=-Math.sign(e.u)*capAr*.78*borne(v/.5,0,1);lat=.34;}
  else if(e.antipatinage){
   // Le couple admis baisse dès que l'arrière commence à dériver : il reste de l'adhérence pour suivre la courbe.
   const admis=capAr*borne(.93-Math.abs(vAr)*.55-Math.abs(e.braquage)*.35,.12,.93);xAr=borne(xAr,-admis,admis);lat=Math.sqrt(Math.max(.1,1-Math.pow(xAr/capAr,2)));
  }
  else if(Math.abs(xAr)>capAr*.98){patine=borne(Math.abs(xAr)/capAr-.98,.05,1);xAr=Math.sign(xAr)*capAr*.84;lat=.30;}
  else lat=Math.sqrt(Math.max(.1,1-Math.pow(xAr/capAr,2)));
  const stable=e.antipatinage&&!c.main?borne((Math.abs(vAr)-.8)/2.5,0,.55):0;
  const latAv=Math.sqrt(Math.max(.12,1-Math.pow(xAv/capAv,2)));
  // --- dérive de chaque essieu, dans le repère de ses roues
  const cd=Math.cos(e.braquage),sd=Math.sin(e.braquage);
  const lAv=vAv*cd-e.u*sd,rAv=e.u*cd+vAv*sd,yAv=-capAv*latAv*Math.tanh(8.5*lAv/Math.max(2,Math.abs(rAv))),yAr=-capAr*lat*Math.tanh(9.5*vAr/Math.max(2,v));
  const tr=T01.trainee*e.u*v+Math.sign(e.u)*T01.roulement*P*borne(v/.3,0,1);
  const pente=-P*Math.sin(e.pente||0),devers=-P*Math.sin(e.devers||0);
  let Fx=xAr+xAv*cd-yAv*sd-tr+pente,Fy=yAr+yAv*cd+xAv*sd+devers;const Mz=T01.avant*(yAv*cd+xAv*sd)-T01.arriere*yAr-stable*T01.inertie*3.2*(e.r-e.u*Math.tan(e.braquage)/T01.empattement*.6);
  // Immobile sans demande : frein de parc automatique, comme sur une électrique.
  const calme=gaz<.05&&v<.35&&Math.abs(e.w)<.3;
  if(calme){e.u*=Math.exp(-dt*14);e.w*=Math.exp(-dt*14);e.r*=Math.exp(-dt*14);e.ax*=Math.exp(-dt*10);e.ay*=Math.exp(-dt*10);}
  else{
   const ax=Fx/T01.masse,ay=Fy/T01.masse;e.u+=(ax+e.r*e.w)*dt;e.w+=(ay-e.r*e.u)*dt;e.r+=Mz/T01.inertie*dt;
   const k=1-Math.exp(-dt*9);e.ax+=(ax-e.ax)*k;e.ay+=(ay-e.ay)*k;
  }
  e.yaw+=e.r*dt;deplacer((fx*e.u+lx*e.w)*dt,(fz*e.u+lz*e.w)*dt);e.distance+=Math.abs(e.u)*dt;
  // --- caisse sur ses ressorts : cabrage à l'accélération, roulis en virage
  e.vTangage+=((e.ax*.0105-e.tangage)*95-e.vTangage*11)*dt;e.tangage+=e.vTangage*dt;e.vRoulis+=((e.ay*.0125-e.roulis)*85-e.vRoulis*10)*dt;e.roulis+=e.vRoulis*dt;
  // --- roues : angle de rotation (avant libres, arrière motrices)
  const av=rAv/T01.rayon*dt,ar=(c.main?0:e.u+patine*sens*14)/T01.rayon*dt;e.roue[0]+=av;e.roue[1]+=av;e.roue[2]+=ar;e.roue[3]+=ar;
  e.patine+=(patine-e.patine)*.1;e.glisse+=(borne((Math.abs(vAr)-.7)/3+(c.main&&v>1?.6:0),0,1)-e.glisse)*.06;
  const watts=moteur*e.u/T01.rendement-regen*v*T01.recuperation;e.kw+=((calme?0:watts/1000)-e.kw)*(1-Math.exp(-dt*8));
  e.charge=borne(e.charge-(calme?0:watts)*dt/(T01.batterie*3.6e6),0,1);
  e.rapport=sens<0||e.u<-.3?'R':v<.35&&gaz<.05?'P':'D';
 }
 // Trois cercles le long du châssis. Un contact repousse la caisse, retire la vitesse dirigée vers l'obstacle et fait pivoter l'engin.
 const CERCLES=[-1.52,0,1.52],RAYON=1.13;
 function contact(x,z,yaw){
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);let nx=0,nz=0,bras=0,n=0;
  for(const c of CERCLES){const cx=x+fx*c,cz=z+fz*c;
   for(let i=0;i<20;i++){const a=i*Math.PI/10,dx=Math.cos(a),dz=Math.sin(a);for(const k of [1,.62])if(bloque(cx+dx*RAYON*k,cz+dz*RAYON*k)){nx-=dx;nz-=dz;bras+=c;n++;}}}
  if(!n)return null;const l=Math.hypot(nx,nz);return {nx:l>1e-3?nx/l:-fx*Math.sign(e.u||1),nz:l>1e-3?nz/l:-fz*Math.sign(e.u||1),bras:bras/n,n};
 }
 function deplacer(dx,dz){
  e.x+=dx;e.z+=dz;let k=contact(e.x,e.z,e.yaw);if(!k)return;
  const [fx,fz]=avant(),[lx,lz]=gauche(),vx=fx*e.u+lx*e.w,vz=fz*e.u+lz*e.w,vn=vx*k.nx+vz*k.nz;
  if(vn<0){
   e.choc=Math.max(e.choc,-vn);const jx=-vn*1.12*k.nx,jz=-vn*1.12*k.nz,cote=jx*lx+jz*lz;
   e.u+=jx*fx+jz*fz;e.w+=cote*.5;e.r+=borne(cote*k.bras*.42,-1.1,1.1);e.u*=.985;e.w*=.96;
  }
  for(let i=0;i<14&&k;i++){e.x+=k.nx*.03;e.z+=k.nz*.03;k=contact(e.x,e.z,e.yaw);}
  if(k){e.x-=dx+k.nx*.42;e.z-=dz+k.nz*.42;e.yaw-=e.r*.004;e.r*=.3;}
 }
 poser(0,0,0);
 return {etat:e,poser,contact:(x,z,yaw)=>contact(x,z,yaw),
  /** @returns intensité du choc le plus fort de l'image (m/s), 0 sinon */
  avancer(dt,commandes={}){e.choc=0;let reste=borne(dt,0,.25);while(reste>1e-6){const p=Math.min(1/180,reste);pas(p,commandes);assise(1-Math.exp(-p*22));reste-=p;}return e.choc;},
  get kmh(){return Math.abs(e.u)*3.6;}};
}
