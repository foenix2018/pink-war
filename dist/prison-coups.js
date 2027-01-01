// « Le Prix du choix » : les coups frappés sur les conduites. Ici, parler est puni ; alors on frappe.
// Logique pure (rythme, provenance) séparée du son, qui reprend les enregistrements de métal du jeu.
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
// Un motif : instants en secondes et force de chaque coup.
export const MOTIFS=Object.freeze([
 [[0,1],[.62,.7],[.86,.8]],
 [[0,.8],[.42,.8],[.84,1]],
 [[0,.7],[.24,.6],[.9,1],[1.14,.7]],
 [[0,1],[1.05,.9]],
]);
export const REPONSE=Object.freeze([[0,1],[.5,.8],[.78,.9]]);
// D'où viennent les coups, selon l'endroit où se tient LYLU, et à quelle distance ils semblent être.
export function foyersDesCoups({z,stage,repondu=false,libre=false}){
 if(stage<1||stage>10)return [];
 if(z>103&&z<=112.3)return [{x:-2.5,y:7.1,z:105.1,force:.85,pas:5.2}];
 if(z>68&&z<=93)return [{x:-3,y:2,z:60,force:.30,pas:8.5}];
 if(z>28&&z<=68)return repondu?[{x:2.7,y:-1.6,z:z-5,force:.55,pas:3.1},{x:5.4,y:.7,z:z-11,force:.42,pas:3.9},{x:-5.4,y:.7,z:z-16,force:.34,pas:4.6},{x:2.7,y:-1.6,z:z+7,force:.28,pas:5.3}]:[{x:2.7,y:-1.6,z:z-9,force:.48,pas:5.6}];
 if(z>-12&&z<=28)return [{x:-3.3,y:3.9,z:Math.min(-12,z-14),force:.34,pas:5.4},...(repondu?[{x:3,y:4.7,z:Math.min(-14,z-16),force:.28,pas:4.3}]:[])];
 if(z>93&&z<=103&&stage>=2)return [{x:-2.5,y:10.6,z:104.6,force:.42,pas:6.4}];
 if(z>-46.3&&z<=-12&&stage<=8){
  // GHJU frappe aussi, jusqu'à ce que son frère soit devant la grille.
  const L=[{x:-7,y:3.7,z:-22,force:.44,pas:5.9},{x:7,y:8.4,z:-30,force:.36,pas:6.7}];if(!libre)L.push({x:7.05,y:1.1,z:-37.5,force:.95,pas:4.4,ghju:true});return L;
 }
 if(z<=-44&&z>-66)return [{x:-1.5,y:1.5,z:-45.4,force:stage===8?.9:.52,pas:2.5},{x:1.8,y:2.2,z:-45.4,force:stage===8?.7:.40,pas:3.3},{x:0,y:3.4,z:-45.4,force:stage===8?.55:.30,pas:4.1}];
 if(z<=-66)return [{x:-12,y:6,z:-66,force:.30,pas:3.4},{x:13,y:4,z:-66,force:.28,pas:4.2}];
 return [];
}
export function forceEntendue(foyer,p){const d=Math.hypot(foyer.x-p.x,foyer.y-(p.elevation??p.y)-1.5,foyer.z-p.z);return foyer.force*borne(1/(1+Math.max(0,d-2)*.10),0,1);}
// Cadence : chaque foyer répète un motif, jamais deux fois le même de suite ; `silence` retient tout le monde.
export function creerCadence(graine=5){
 let g=graine,silence=0;const r=()=>(g=(g*48271)%2147483647)/2147483647,suivants=new Map();
 return {
  taire(s){silence=Math.max(silence,s);},get silence(){return silence;},reset(){suivants.clear();silence=0;},
  step(dt,foyers){
   const S=[];if(silence>0){silence=Math.max(0,silence-dt);if(!silence)foyers.forEach((_,i)=>suivants.set(i,{t:.15+i*.55,m:-1}));return S;}
   foyers.forEach((f,i)=>{const s=suivants.get(i)||{t:.6+r()*f.pas*.6,m:-1};s.t-=dt;if(s.t<=0){let m=Math.floor(r()*MOTIFS.length);if(m===s.m)m=(m+1)%MOTIFS.length;S.push({foyer:f,motif:MOTIFS[m]});s.m=m;s.t=f.pas*(.8+.5*r());}suivants.set(i,s);});
   for(const k of [...suivants.keys()])if(k>=foyers.length)suivants.delete(k);return S;
  }};
}
export function creerSonDesCoups(ctx,{charger=globalThis.fetch}={}){
 const tampons=[];let demande=null,sortie=null;
 const pret=()=>demande??=Promise.all(['metal-light','metal-medium'].map(async n=>{const r=await charger(new URL(`./audio/combat/${n}.wav`,import.meta.url));if(!r.ok)throw Error('son absent');return ctx.decodeAudioData(await r.arrayBuffer());})).then(L=>{tampons.push(...L);}).catch(()=>{demande=null;});
 void pret();
 // La conduite résonne : deux bandes étroites, et l'aigu s'éteint avec la distance.
 return {frapper({motif,foyer},p,yaw=0,{gain=1}={}){
  if(ctx.state!=='running'||!tampons.length)return false;const force=forceEntendue(foyer,p)*gain;if(force<.012)return false;
  sortie??=(()=>{const c=ctx.createDynamicsCompressor();c.threshold.value=-16;c.connect(ctx.destination);return c;})();
  const dx=foyer.x-p.x,dz=foyer.z-p.z,pan=ctx.createStereoPanner?.(),f=ctx.createBiquadFilter(),q=ctx.createBiquadFilter(),now=ctx.currentTime+.02;f.type='lowpass';f.frequency.value=500+5200*borne(force*1.15,0,1);q.type='peaking';q.frequency.value=410;q.Q.value=5;q.gain.value=9;
  const echo=ctx.createDelay(.6),retour=ctx.createGain();echo.delayTime.value=.17;retour.gain.value=.34;f.connect(q);q.connect(echo);echo.connect(retour);retour.connect(echo);if(pan){pan.pan.value=borne(Math.sin(Math.atan2(dx,-dz)+yaw)*.8,-.8,.8);q.connect(pan);retour.connect(pan);pan.connect(sortie);}else{q.connect(sortie);retour.connect(sortie);}
  for(const [t,k] of motif){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=tampons[(k>.85?1:0)%tampons.length];s.playbackRate.value=.62+.06*k+(foyer.x>0?.05:0);g.gain.setValueAtTime(Math.min(.9,force*k*.85),now+t);g.gain.exponentialRampToValueAtTime(.001,now+t+.55);s.connect(g);g.connect(f);s.start(now+t);s.stop(now+t+.6);}
  setTimeout(()=>{try{f.disconnect();q.disconnect();echo.disconnect();retour.disconnect();pan?.disconnect();}catch{}},(motif.at(-1)[0]+2.2)*1000);return true;
 }};
}
// La conduite du collecteur sur laquelle LYLU peut répondre (facultatif).
export const CONDUITE=Object.freeze({x:2.72,y:-1.55,z0:44,z1:64.5});
export const prochesDeLaConduite=(p,stage)=>stage===4&&p.z>CONDUITE.z0&&p.z<CONDUITE.z1&&p.x>1.0&&Math.abs(p.elevation+3)<.3;
