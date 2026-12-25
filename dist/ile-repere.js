// Point à atteindre, affiché par Cara (LYLU) ou Gaby (GHJU) : un carré posé sur la cible et la distance en mètres.
// Hors champ, le carré se range au bord de l'écran et un chevron montre de quel côté tourner.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** Projection pure. `m` : projection × vue (16 valeurs, colonnes) ; rend la position en fraction d'écran. */
export function cadrer(m,p,{l=.1,r=.1,h=.16,b=.24}={}){
 const x=m[0]*p.x+m[4]*p.y+m[8]*p.z+m[12],y=m[1]*p.x+m[5]*p.y+m[9]*p.z+m[13],w=m[3]*p.x+m[7]*p.y+m[11]*p.z+m[15];
 let u=x/(Math.abs(w)||1e-6),v=y/(Math.abs(w)||1e-6);const devant=w>.05;
 let sx=.5+u*.5,sy=.5-v*.5;const dedans=devant&&sx>=l&&sx<=1-r&&sy>=h&&sy<=1-b;
 if(!dedans){ // depuis le centre, jusqu'au bord de la zone libre
  if(!devant&&Math.abs(u)<.05&&v>-.2)v=-1;                                  // pile derrière : le bas de l'écran
  const dx=u,dy=-v,cx=.5,cy=.5,k=Math.min(Math.abs(dx)>1e-6?(dx>0?(1-r-cx):(cx-l))/Math.abs(dx):Infinity,Math.abs(dy)>1e-6?(dy>0?(1-b-cy):(cy-h))/Math.abs(dy):Infinity);
  sx=clamp(cx+dx*k,l,1-r);sy=clamp(cy+dy*k,h,1-b);
 }
 return {x:sx,y:sy,dedans,angle:Math.atan2(sy-.5,sx-.5)};
}
export const distanceTexte=d=>d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.max(0,Math.round(d))+' m';
export function creerRepere({nom='Cara',couleur='#80baff',parent=document.body}={}){
 const el=document.createElement('div');el.id='repere-carre';el.hidden=true;el.style.setProperty('--teinte',couleur);
 el.innerHTML='<span class="rc-cadre"><i></i><i></i><i></i><i></i><b class="rc-fleche"></b></span><span class="rc-texte"><strong></strong><em></em></span>';parent.append(el);
 const dist=el.querySelector('strong'),titre=el.querySelector('em'),fleche=el.querySelector('.rc-fleche');let vu='',taille=0,arrive=false;
 return {el,
  /** cible {x,y,z,label,proche} ; joueur {x,y,z}. Rend true à l'instant où la cible est atteinte. */
  suivre(camera,cible,joueur){
   if(!cible){if(!el.hidden)el.hidden=true;arrive=false;vu='';return false;}
   if(el.hidden)el.hidden=false;
   const a=camera.projectionMatrix.elements,b=camera.matrixWorldInverse.elements,m=suivreM;for(let i=0;i<4;i++)for(let j=0;j<4;j++)m[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];
   const c=cadrer(m,cible,innerHeight>innerWidth?{l:.13,r:.13,h:.2,b:.36}:{l:.1,r:.12,h:.2,b:.26}),d=Math.hypot(cible.x-joueur.x,cible.y-joueur.y,cible.z-joueur.z),t=Math.round(clamp(900/Math.max(d,6),30,92));
   el.style.transform=`translate3d(${(c.x*innerWidth).toFixed(1)}px,${(c.y*innerHeight).toFixed(1)}px,0)`;
   const cote=c.dedans?t:34;if(cote!==taille){taille=cote;el.style.setProperty('--cote',cote+'px');}
   if(!c.dedans)fleche.style.transform=`rotate(${c.angle.toFixed(2)}rad) translateX(27px)`;
   const la=d<(cible.proche||3.2),texte=distanceTexte(d),cle=texte+'|'+cible.label+'|'+c.dedans+'|'+la;
   if(cle!==vu){vu=cle;dist.textContent=texte;titre.textContent=nom+' · '+cible.label;el.classList.toggle('hors',!c.dedans);el.classList.toggle('atteint',la);}
   const premier=la&&!arrive;arrive=la;return premier;
  }};
}
const suivreM=new Float64Array(16);
