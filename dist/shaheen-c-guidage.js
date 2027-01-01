// Le trajet B03 ↔ vallée emprunte le même sas que le transport.
// L'aide n'agit que sur les commandes ordinaires de vol. Les collisions,
// la hauteur du linteau et le mouvement de la porte restent ceux du jeu.
const borne=(x,n=1)=>Math.max(-n,Math.min(n,x));
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const coude=p=>({x:p.x+17.8,z:p.z});
export function trajet(e,p){
 if(!p||e.mode!=='pilote')return null;
 if(distance(e,p)<2)return 'Sortie';
 const a=coude(p);
 if(Math.abs(e.x-a.x)<6.2&&e.z>=a.z-1.6&&e.z<a.z+32&&e.y<8)return 'Retour';
 return null;
}
export function engager(e,p){
 if(e.guideC){e.guideC=null;return;}
 const sens=trajet(e,p);if(!sens)return;
 const a=coude(p),val={x:a.x,z:p.z+19},aller=sens==='Sortie',cap=-Math.PI;
 const axe={...a,yaw:p.yaw},porte={...a,yaw:cap};
 e.guideC=aller?[axe,porte,{...val,yaw:cap}]:
   [...(e.z>=p.z+12?[{...val,yaw:cap}]:[]),porte,axe,{...p,poser:true}];
}
export function guiderChasse(e,inp,dt){
 const route=e.guideC;
 if(!route)return inp;
 if(Math.max(...['x','z','climb','turn'].map(k=>Math.abs(inp[k]||0)))>.13||!e.moteurs.every(Boolean)){
  e.guideC=null;return inp;
 }
 const cible=route[0],d=distance(cible,e),r=angle(cible.yaw-e.yaw);
 const arrive=d<.13&&Math.abs(r)<.025&&Math.hypot(e.vx,e.vz)<.4;
 const poser=cible.poser&&arrive;
 if(arrive&&(!poser||e.phase==='sol')){
  route.shift();
  if(!route.length){e.guideC=null;e.message=poser?'B03 · Shaheen C posé':'Vol libre · champ de tir de la vallée';return inp;}
 }
 const y=1.36,descente=e.y>2.12;
 // En revenant depuis la vallée, ralentir à l'extérieur avant de passer sous le linteau.
 const k=e.y<.85||descente||poser?0:Math.min(1.95,5.4/Math.max(.1,d));
 const vx=(cible.x-e.x)*k,vz=(cible.z-e.z)*k,c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 const a=Object.assign(inp,{x:(vx*c-vz*s)/8,z:(-vx*s-vz*c)/8,turn:borne(r*3.1),climb:poser?-.62:borne((y-e.y)*.65)});
 route.age=(route.age||0)+dt;
 if(route.age>26){e.guideC=null;e.message='Guidage interrompu · reprends les commandes';}
 return a;
}
