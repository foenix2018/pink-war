// Sons du T-01 : moteur électrique et roulement calculés, chocs et canon tirés des enregistrements déjà livrés avec le jeu.
const FICHIERS={canon:'audio/kenney/nova.wav',canonCorps:'audio/combat/shotgun-body.wav',choc:'audio/combat/metal-heavy.wav',touche:'audio/combat/metal-medium.wav',gravats:'audio/blast/Debris.mp3',verrou:'audio/cc0-mechanical/contact-ferme-a.wav',servo:'audio/cc0-mechanical/servo-coupure.wav'};
export function creerSonsT01(contexte){
 const tampons={},rafales=[];let ch=null;const vif=()=>{const c=contexte();return c&&c.state==='running'?c:null;};
 function chaine(ctx){
  if(ch?.ctx===ctx)return ch;const sortie=ctx.createDynamicsCompressor();sortie.threshold.value=-14;sortie.ratio.value=6;sortie.connect(ctx.destination);
  const g=v=>{const n=ctx.createGain();n.gain.value=v;return n;},osc=(type,n)=>{const o=ctx.createOscillator();o.type=type;o.connect(n);o.start();return o;};
  const mot=g(0),pb=ctx.createBiquadFilter();pb.type='lowpass';pb.frequency.value=2400;mot.connect(pb).connect(sortie);
  const a=osc('sawtooth',mot),hg=g(.5);hg.connect(mot);const b=osc('sine',hg),cg=g(.22);cg.connect(mot);const c=osc('triangle',cg);
  const N=ctx.sampleRate*2,buf=ctx.createBuffer(1,N,ctx.sampleRate),d=buf.getChannelData(0);let k=0;for(let i=0;i<N;i++){k=k*.86+(Math.random()*2-1)*.14;d[i]=k*3;}
  const boucle=()=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.start(0,Math.random()*1.5);return s;};
  const rf=ctx.createBiquadFilter();rf.type='bandpass';rf.frequency.value=300;rf.Q.value=.6;const rg=g(0);boucle().connect(rf).connect(rg).connect(sortie);
  const gf=ctx.createBiquadFilter();gf.type='bandpass';gf.frequency.value=1500;gf.Q.value=1.1;const gg=g(0);boucle().connect(gf).connect(gg).connect(sortie);
  return ch={ctx,sortie,mot,a,b,c,rf,rg,gg};
 }
 // Canon fictif : corps enregistré CC0 (audio/combat/CREDITS.md), énergie Kenney CC0,
 // résonance métallique enregistrée CC0. Une attaque franche, pas une queue de laser en boucle.
 function couche(ctx,dest,k,{gain,ton,filtre,duree,retard=0}){
  const tampon=tampons[k];if(!tampon)return null;
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),t=ctx.currentTime+retard;
  s.buffer=tampon;s.playbackRate.value=ton;f.type='lowpass';f.frequency.value=filtre;f.Q.value=.5;
  s.connect(f).connect(g).connect(dest);const fin=t+Math.min(duree,tampon.duration/ton);
  g.gain.setValueAtTime(gain,t);g.gain.setValueAtTime(gain,Math.max(t,fin-.045));g.gain.linearRampToValueAtTime(0,fin);
  s.start(t);s.stop(fin);return s;
 }
 const api={
  async preparer(){const ctx=contexte();if(!ctx||api.fait)return;api.fait=true;await Promise.all(Object.entries(FICHIERS).map(async([k,f])=>{try{const r=await fetch(new URL(f,import.meta.url));if(r.ok)tampons[k]=await ctx.decodeAudioData(await r.arrayBuffer());}catch{}}));},
  coup(k,volume=1,ton=1,grave=0){const ctx=vif();if(!ctx||!tampons[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[k];s.playbackRate.value=ton;g.gain.value=volume;let n=s;if(grave){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=grave;n=s.connect(f);}n.connect(g).connect(chaine(ctx).sortie);s.start();},
  canon(source,oreille,q,ton=1){
   const ctx=vif();if(!ctx)return;
   const sortie=chaine(ctx).sortie,dx=source.x-oreille.x,dy=source.y-oreille.y,dz=source.z-oreille.z,d=Math.hypot(dx,dy,dz);
   const droite=[1-2*(q.y*q.y+q.z*q.z),2*(q.x*q.y+q.w*q.z),2*(q.x*q.z-q.w*q.y)];
   const pan=Math.max(-.55,Math.min(.55,.65*(dx*droite[0]+dy*droite[1]+dz*droite[2])/Math.max(1.6,d)));
   const g=ctx.createGain();g.gain.value=1/(1+.075*Math.max(0,d-1.4));let dest=g;
   if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(sortie);}else g.connect(sortie);
   const now=ctx.currentTime;
   // Au maximum trois impulsions brèves vivantes (4,5 coups/s). Pas de boucle ni de rafale retardée.
   while(rafales.length&&rafales[0].fin<now)rafales.shift();
   if(rafales.length>=3){const a=rafales.shift();for(const n of a.noeuds)try{n.stop(now);}catch{}}
   const noeuds=[
    couche(ctx,dest,'canonCorps',{gain:.85,ton:ton*.91,filtre:6900,duree:.24}),
    couche(ctx,dest,'canon',{gain:tampons.canonCorps? .29:.42,ton:ton*.96,filtre:7800,duree:.20}),
    couche(ctx,dest,'choc',{gain:.40,ton:ton*.78,filtre:2300,duree:.17,retard:.012})
   ].filter(Boolean);
   if(noeuds.length)rafales.push({fin:now+.26,noeuds});
  },
  /** Sifflement proportionnel au régime, plus présent sous charge ; roulement selon la vitesse et le sol ; gravier quand les pneus glissent. */
  rouler(e,sol,dedans){const ctx=vif();if(!ctx)return;const h=chaine(ctx),t=ctx.currentTime,v=Math.abs(e.u),r=v+e.patine*10,ch=Math.min(1,Math.abs(e.kw)/180),va=(p,x,k=.06)=>p.setTargetAtTime(x,t,k);
   va(h.a.frequency,46+r*17);va(h.b.frequency,130+r*52);va(h.c.frequency,390+r*117);va(h.mot.gain,r<.15?0:(.012+.040*ch+.0009*r)*(dedans?1:.8));
   va(h.rf.frequency,170+v*22);va(h.rg.gain,Math.min(.34,v*.017)*(sol==='concrete'?.55:sol==='gravel'?1.25:.9)*(dedans?.8:1));va(h.gg.gain,Math.min(.30,e.glisse*.26+e.patine*.24)*(sol==='concrete'?.5:1));},
  taire(){if(!ch)return;const t=ch.ctx.currentTime;for(const a of rafales.splice(0))for(const n of a.noeuds)try{n.stop(t);}catch{}for(const g of [ch.mot,ch.rg,ch.gg])g.gain.setTargetAtTime(0,t,.05);}
 };
 return api;
}
