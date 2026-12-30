// Tableau de bord du T-01 : mêmes verres, couleurs et chiffres que le HUD commun. Commandes tactiles propres à la conduite (volant, pédales).
import {writeText,writeHidden,writeAttr} from './level-fluidity.js';
const I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICONES={volant:I('<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2"/><path d="M3.6 11h6.6M13.8 11h6.6M12 14v6.4"/>'),tourelle:I('<path d="M5 18h11l2 2H3zM7 18v-4h7v4M14 15.4h7.5M14 16.6h7.5M8.6 14l1-3h3"/>'),vue:I('<path d="M3 8V5h4M17 5h4v3M21 16v3h-4M7 19H3v-3"/><circle cx="12" cy="12" r="3.2"/>'),
 gaby:I('<path d="M12 3l7 3v5.2c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V6z"/><circle cx="12" cy="11.4" r="2.6"/>'),cara:I('<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.4"/><path d="M12 2.6v5M12 16.4v5M2.6 12h5M16.4 12h5"/>'),esp:I('<path d="M7 5c4 3-4 6 0 9s-2 4-1 5M16 5c4 3-4 6 0 9s-2 4-1 5"/>'),frein:I('<circle cx="12" cy="12" r="6"/><path d="M4 7a9.6 9.6 0 000 10M20 7a9.6 9.6 0 010 10M12 8.6v4M12 15.2v.2"/>'),zoom:I('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>'),pause:I('<path d="M8.5 5v14M15.5 5v14"/>')};
export function monterHudT01({hero,action}){
 document.body.classList.add('pw-immersion-hud','t01');document.body.dataset.pwHero=hero;
 const r=document.createElement('div');r.id='t01-hud';r.innerHTML=`
 <div class="t01-haut t01-verre"><b data-h="poste"></b><span data-h="but"></span></div>
 <button type="button" class="t01-rond t01-pause" data-a="pause" aria-label="Pause">${ICONES.pause}</button>
 <div class="t01-cadran t01-verre" role="group" aria-label="Tableau de bord"><div class="t01-vitesse"><b data-h="kmh">0</b><small>km/h</small><i data-h="rapport">P</i></div>
  <div class="t01-puissance" aria-hidden="true"><i class="regen" data-h="regen"></i><i class="kw" data-h="kw"></i></div>
  <div class="t01-ligne"><span data-h="watts">0 kW</span><span data-h="batterie">86 %</span></div>
  <div class="t01-ligne t01-etats"><span>CAISSE <b data-h="caisse">100</b></span><span data-h="ligne-bouclier">BOUCLIER <b data-h="bouclier">—</b></span></div></div>
 <div class="t01-colonne"><button type="button" class="t01-carte t01-verre" data-a="poste"><span data-h="ico-poste">${ICONES.tourelle}</span><em data-h="vers"></em></button>
  <button type="button" class="t01-carte t01-verre" data-a="vue">${ICONES.vue}<em data-h="vue"></em></button>
  <button type="button" class="t01-carte t01-verre" data-a="esp" aria-pressed="true">${ICONES.esp}<em>ANTIPATINAGE</em></button></div>
 <div class="t01-spheres"><button type="button" class="t01-carte t01-verre gaby" data-a="gaby" aria-pressed="false">${ICONES.gaby}<em>GABY<small data-h="gaby"></small></em></button>
  <button type="button" class="t01-carte t01-verre cara" data-a="cara" aria-pressed="false">${ICONES.cara}<em>CARA<small data-h="cara"></small></em></button></div>
 <div class="t01-stick" data-tactile aria-label="Volant"><div><i></i></div></div>
 <div class="t01-pedales" data-tactile><button type="button" class="t01-rond" data-t="main" aria-label="Frein à main">${ICONES.frein}</button><button type="button" class="t01-pedale frein" data-t="frein">FREIN<small>puis recul</small></button><button type="button" class="t01-pedale gaz" data-t="gaz">ACCÉL.</button></div>
 <div class="t01-tir" data-tactile><button type="button" class="t01-rond" data-a="zoom" aria-label="Zoom">${ICONES.zoom}</button><button type="button" class="t01-feu" data-t="feu">TIR</button></div>
 <div class="t01-mire" aria-hidden="true"><i class="croix"></i><i class="canon" data-h="canon"></i><i class="cadre" data-h="cadre"></i><div class="chauffe"><i data-h="chauffe"></i></div><span data-h="etat-canon"></span></div>`;
 document.body.append(r);const h={};for(const o of r.querySelectorAll('[data-h]'))h[o.dataset.h]=o;
 const tactile=globalThis.matchMedia?.('(pointer:coarse)')?.matches||navigator.maxTouchPoints>0;r.classList.toggle('tactile',!!tactile);
 const etat={volant:0,avance:0,gaz:0,frein:0,main:false,feu:false};
 for(const b of r.querySelectorAll('[data-a]'))b.addEventListener('click',e=>{e.stopPropagation();action(b.dataset.a);b.blur();});
 const tenus=new Map();
 for(const b of r.querySelectorAll('[data-t]')){
  const cle=b.dataset.t,mettre=e=>{// la pédale est progressive : le haut du bouton vaut 100 %, le bas 35 %
   if(cle==='main'||cle==='feu')etat[cle]=true;else{const q=b.getBoundingClientRect();etat[cle]=.35+.65*Math.max(0,Math.min(1,1-(e.clientY-q.top)/q.height*1.15+.1));}};
  const lacher=()=>{tenus.delete(b);etat[cle]=cle==='main'||cle==='feu'?false:0;b.classList.remove('tenu');};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{b.setPointerCapture(e.pointerId);}catch{}tenus.set(b,lacher);b.classList.add('tenu');mettre(e);});
  b.addEventListener('pointermove',e=>{if(tenus.has(b)&&cle!=='main'&&cle!=='feu')mettre(e);});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,lacher);b.addEventListener('contextmenu',e=>e.preventDefault());
 }
 {const s=r.querySelector('.t01-stick'),anneau=s.firstElementChild,bille=anneau.firstElementChild;let id=null;
  const lire=e=>{const q=anneau.getBoundingClientRect(),R=q.width*.34;let x=(e.clientX-q.left-q.width/2)/R,y=(e.clientY-q.top-q.height/2)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}bille.style.transform=`translate(${x*R}px,${y*R}px)`;const m=v=>Math.abs(v)<.07?0:Math.sign(v)*Math.pow(Math.abs(v),1.35);etat.volant=m(x);etat.avance=m(-y);};
  const fin=()=>{id=null;tenus.delete(s);etat.volant=etat.avance=0;bille.style.transform='';};
  s.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;tenus.set(s,fin);try{s.setPointerCapture(id);}catch{}lire(e);});s.addEventListener('pointermove',e=>{if(e.pointerId===id)lire(e);});for(const n of ['pointerup','pointercancel','lostpointercapture'])s.addEventListener(n,e=>{if(e.pointerId===id)fin();});}
 const relacher=()=>{for(const f of [...tenus.values()])f();};
 document.addEventListener('touchend',e=>{if(!e.touches.length)relacher();},{passive:true,capture:true});for(const n of ['blur','pagehide','orientationchange'])addEventListener(n,relacher);
 const pc=v=>Math.round(v*100)+'',larg=(o,v)=>{const s='scaleX('+v.toFixed(3)+')';if(o.style.transform!==s)o.style.transform=s;};
 return {racine:r,commandes:etat,tactile,relacher,visible(v){r.hidden=!v;},
  maj(s){
   writeText(h.kmh,String(Math.round(s.kmh)));writeText(h.rapport,s.rapport);writeText(h.watts,(s.kw<0?'+ ':'')+Math.abs(Math.round(s.kw))+' kW'+(s.kw<-1?' récup.':''));writeText(h.batterie,Math.round(s.charge*100)+' %');
   larg(h.kw,Math.max(0,Math.min(1,s.kw/285)));larg(h.regen,Math.max(0,Math.min(1,-s.kw/90)));writeText(h.caisse,pc(s.caisse));writeText(h.bouclier,s.gaby?pc(s.bouclier):'—');
   const tir=s.poste==='tireur';writeAttr(r,'data-poste',s.poste);writeText(h.poste,tir?'POSTE DE TIR':'PILOTAGE');writeText(h.but,s.but);writeText(h.vers,tir?'VOLANT':'POSTE DE TIR');if(r._p!==s.poste){r._p=s.poste;h['ico-poste'].innerHTML=tir?ICONES.volant:ICONES.tourelle;}
   writeText(h.vue,s.vue==='third'?'VUE 3P':'VUE FPS');writeAttr(r.querySelector('[data-a=esp]'),'aria-pressed',String(s.esp));
   for(const k of ['gaby','cara']){writeAttr(r.querySelector('[data-a='+k+']'),'aria-pressed',String(s[k]));writeText(h[k],s[k]?(k==='gaby'?'bouclier':'visée stabilisée'):'à implanter');}
   writeAttr(r,'data-choc',s.choc>0?'1':'0');
   if(tir){larg(h.chauffe,s.chaleur);writeAttr(r,'data-canon',s.canon);writeText(h['etat-canon'],s.canon==='surchauffe'?'SURCHAUFFE · '+Math.round(s.avance*100)+' %':s.chaleur>.72?'CANON CHAUD':s.zoom>1?'× '+s.zoom.toFixed(1).replace('.',','):'');}
  },
  /** Position à l'écran de l'axe réel du canon et de la cible suivie par Cara. */
  viser(canon,cadre){for(const [o,p] of [[h.canon,canon],[h.cadre,cadre]]){writeHidden(o,!p);if(p){const s=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${(p.s||1).toFixed(2)})`;if(o.style.transform!==s)o.style.transform=s;}}}
 };
}
