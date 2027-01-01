// Interlude « Le Prix du choix » : les coups sur les conduites, le volant de la porte blindée, le départ et le décor calculé.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {foyersDesCoups,forceEntendue,creerCadence,prochesDeLaConduite,MOTIFS,REPONSE} from '../dist/prison-coups.js';
import {PRISON_ZONES,prisonZoneAt,prisonVisibles} from '../dist/prison-decor.js';
import {COAST_STORIES,STORIES,OBJECTIVES,COAST_OBJECTIVES,PRISONER_PLAN,createPrisonTraversal,prisonColliders,beginCoastLedge,coastJetpackLanded,nearbyPrisonLadder} from '../dist/prison-state.js';
import {ArenaGame} from '../dist/game-logic.js';
import {readZone} from '../dist/m18-rendu.js';
import {COFFRETS,poseDevantCoffret} from '../dist/prison-sphere-puzzles.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url)),jeu=lire('prison-play.js').toString(),M=JSON.parse(lire('assets/prison-b/collisions.json'));
test('On entend les coups dans la gaine, aux égouts, au hall et derrière la porte ; jamais sur la falaise',()=>{
 assert.equal(foyersDesCoups({z:220,stage:0}).length,0);assert.equal(foyersDesCoups({z:118,stage:1}).length,0);
 for(const [z,stage] of [[108,1],[98,2],[80,3],[55,4],[12,4],[-20,6],[-50,8],[-60,9],[-78,10]])assert.ok(foyersDesCoups({z,stage}).length>0,'z '+z);
 const avant=foyersDesCoups({z:55,stage:4}),apres=foyersDesCoups({z:55,stage:4,repondu:true});assert.ok(apres.length>avant.length,'ils reprennent plus nombreux');
});
test('GHJU frappe jusqu’à ce que son frère soit devant elle',()=>{
 assert.ok(foyersDesCoups({z:-30,stage:6}).some(f=>f.ghju));assert.ok(!foyersDesCoups({z:-36,stage:7,libre:true}).some(f=>f.ghju));
 const f=foyersDesCoups({z:-30,stage:6}).find(f=>f.ghju);assert.ok(forceEntendue(f,{x:5,z:-37,elevation:0})>2*forceEntendue(f,{x:0,z:-13,elevation:0}));
});
test('La cadence ne répète pas un motif, se tait quand on répond, puis repart',()=>{
 const c=creerCadence(9),f=foyersDesCoups({z:55,stage:4});let dernier=null,n=0;
 for(let t=0;t<120;t+=.05)for(const s of c.step(.05,f)){assert.notEqual(s.motif,dernier);dernier=s.motif;n++;}
 assert.ok(n>12&&n<40,'coups '+n);c.taire(4);let pendant=0;for(let t=0;t<3.9;t+=.05)pendant+=c.step(.05,f).length;assert.equal(pendant,0);
 let apres=0;for(let t=0;t<2;t+=.05)apres+=c.step(.05,f).length;assert.ok(apres>=1);assert.ok(MOTIFS.length>=4&&REPONSE.length===3);
});
test('Répondre est facultatif : aucune étape ne l’exige et aucune réplique ne le reproche',()=>{
 assert.ok(prochesDeLaConduite({x:1.5,z:55,elevation:-3},4));assert.ok(!prochesDeLaConduite({x:-1.5,z:55,elevation:-3},4));assert.ok(!prochesDeLaConduite({x:1.5,z:55,elevation:-3},5));
 const o=OBJECTIVES[4];assert.ok(!/répond/i.test(o.label+o.hint+o.action));assert.match(jeu,/if\(!state\.repondu&&prochesDeLaConduite/);
});
test('La porte blindée se ferme en trois tours, de la main du joueur',()=>{
 assert.match(jeu,/if\(state\.stage===8&&objectiveAt\(state,0,game\.player,context\(\)\)\)\{tournerLeVolant\(\);return;\}/);assert.match(jeu,/d\.target=1-tours\/3/);assert.match(jeu,/if\(tours<3\)/);
});
test('Récit : aucun total, aucune révélation, la promesse de revenir',()=>{
 const T=[...COAST_STORIES,...STORIES.flat()].map(l=>l[1]).join(' ')+jeu.slice(jeu.indexOf('const DEPART=['),jeu.indexOf('],DUREE_DEPART'));
 assert.equal(COAST_STORIES.length,COAST_OBJECTIVES.length+1);assert.equal(STORIES.length,OBJECTIVES.length);
 assert.doesNotMatch(T,/papa|maman|notre père|notre mère|Tony|Léa|sœurs|\b\d{2,}\b (détenus|personnes)/i);assert.match(T,/On reviendra/);assert.match(T,/je les ai comptés/i);assert.match(T,/LE-0|Cara|Je garde les traits/);
});
test('Décor : chaque endroit du parcours a sa zone, et les portes cachent ce qui est derrière',()=>{
 const sans=()=>0;assert.ok(PRISON_ZONES.length>=7);
 for(const [z,id] of [[220,'falaise'],[140,'enceinte'],[108,'poste'],[98,'poste'],[55,'egouts'],[15,'technique'],[-25,'hall'],[-60,'quai'],[-80,'quai']])assert.equal(prisonZoneAt(z),id,'z '+z);
 assert.ok(!prisonVisibles(98,sans).has('egouts'));assert.ok(prisonVisibles(70,()=>1).has('egouts'));assert.ok(prisonVisibles(-60,()=>1).has('hall'));
});
test('Décor calculé : huit fichiers présents, éclairés, avec leurs pièces mobiles',()=>{
 const P=new Set();let tri=0;
 for(const id of ['falaise','enceinte','poste','egouts','technique','hall','quai','large','portes']){
  for(const f of [id+'.bin.gz',id+'-lm.webp',id+'-lm-m.webp',id+'-env.webp'])assert.ok(existsSync(new URL('../dist/assets/prison-b/'+f,import.meta.url)),f);
  const b=gunzipSync(lire('assets/prison-b/'+id+'.bin.gz')),z=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));for(const g of z.groups){tri+=g.ni/3;if(g.part)P.add(g.part);}
 }
 assert.ok(tri>350000&&tri<1900000,'triangles '+tri);
 for(const d of M.doors)assert.ok(P.has(d.name),d.name);for(const c of M.cameras)assert.ok(P.has(c.name),c.name);
 for(const i of ['ind-vent','ind-surv','ind-in','ind-out','fen1','fen2','fen3','fen4'])assert.ok(P.has(i),i);
});
test('Les détenus et GHJU se tiennent sur un sol libre',()=>{
 const S=createPrisonTraversal(M),B=prisonColliders(M,[]);
 for(const p of [...PRISONER_PLAN,{x:6.42,z:-37.5,y:0},{x:4.35,z:-37,y:0}]){const dans=B.filter(b=>Math.abs(b.x-p.x)<b.hx+.1&&Math.abs(b.z-p.z)<b.hz+.1&&b.y<p.y+1.5&&b.y+b.height>p.y+.1);assert.deepEqual(dans.map(b=>b.name),[],JSON.stringify(p));}
 assert.ok(S);
});

test('Énigmes de la sphère : le coffret modélisé est là où elle arrive, et elle finit face à lui',()=>{
 const centre=new Map();
 for(const id of ['enceinte','poste','egouts']){
  const b=gunzipSync(lire('assets/prison-b/'+id+'.bin.gz')),z=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
  for(const g of z.groups)if(g.part?.startsWith('ind-')){const P=g.arrays.position,c=centre.get(g.part)||{n:0,s:[0,0,0]};for(let i=0;i<P.length;i+=3){c.n++;for(let k=0;k<3;k++)c.s[k]+=P[i+k];}centre.set(g.part,c);}
 }
 for(const [id,part] of [['vent-hatch','ind-vent'],['surveillance','ind-surv'],['sewer-in','ind-in'],['sewer-out','ind-out']]){
  const c=centre.get(part);assert.ok(c,part);const d=Math.hypot(...c.s.map((v,k)=>v/c.n-COFFRETS[id][k]));assert.ok(d<.12,`${id} : voyant à ${d.toFixed(2)} m du point visé`);
  const e=M.spherePuzzles.find(q=>q.id===id),fin=poseDevantCoffret(id,{position:e.target,direction:[1,0,0]},0),v=COFFRETS[id].map((x,k)=>x-fin.position[k]),l=Math.hypot(...v);
  assert.ok(l>.4&&l<.7,id+' : recul '+l.toFixed(2));assert.ok(v.reduce((n,x,k)=>n+x/l*fin.direction[k],0)>.99,id+' : regard');
 }
});

test('Falaise : en marchant, le jetpack atteint le palier quel que soit l’instant du second appui',()=>{
 const gap=M.jetpackGaps[0];
 for(const pause of [.1,.2,.3,.45,.6])for(const cote of [0,.6,1.2]){
  const g=new ArenaGame(prisonColliders(M,[]),()=>.5,createPrisonTraversal(M),'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=g.spawnTimer=Infinity;g.toSpawn=0;
  const p=g.player,dt=1/60;Object.assign(p,{x:5+cote,z:192,elevation:-19,verticalSpeed:0,grounded:true});
  const yaw=Math.atan2(-(gap.land[0]-p.x),-(gap.land[2]-p.z));let jet=false,ok=false;
  for(let k=0;k<420&&!ok;k++){const second=Math.round(pause*60),saut=k<5||k>=second&&k<second+130;
   g.step(dt,{x:0,z:-1,yaw,moveYaw:yaw,sprint:!p.grounded&&(p.jetpackActive||p.jetpackArmed),jump:saut,jumpPressed:k===0||k===second});jet||=p.jetpackActive;ok=coastJetpackLanded(g,gap,jet);}
  assert.ok(ok,`second appui à ${pause} s, départ à ${cote} m`);
 }
 assert.match(lire('prison-play.js').toString(),/sprint=elan\|\|/);
});

test('Falaise : « S’accrocher » marche dès que le bouton s’affiche, même à deux pas du rebord',()=>{
 for(const ledge of M.ledges){
  const o=COAST_OBJECTIVES.find(q=>q.name===ledge.name);
  for(const [dx,dz] of [[0,1.3],[.8,1],[-.8,1],[0,.4]]){
   const g=new ArenaGame(prisonColliders(M,[]),()=>.5,createPrisonTraversal(M),'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=g.spawnTimer=Infinity;g.toSpawn=0;
   const p=g.player;Object.assign(p,{x:o.x+dx,z:o.z+dz,elevation:o.y,verticalSpeed:0,grounded:true});let prise=null;
   for(let k=0;k<96&&!prise&&!p.mantle;k++){prise=beginCoastLedge(g,ledge);if(!prise){const yaw=Math.atan2(-(ledge.hand[0]-p.x),-(ledge.hand[2]-p.z));g.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});}}
   assert.ok(prise||p.mantle?.support.name===ledge.name,`${ledge.name} depuis ${dx}, ${dz}`);
  }
 }
 assert.match(lire('prison-play.js').toString(),/versPrise=\{ledge/);
});

test('Approche : posé par le grappin au sommet de l’échelle, « Action » lance la suite au lieu de faire redescendre',()=>{
 const A=M.grapples.find(g=>g.name==='Grapple_A'),e=nearbyPrisonLadder(M,{x:A.land[0],elevation:A.land[1],z:A.land[2],grounded:true});
 assert.equal(e?.side,'down','le grappin dépose bien au sommet de l’échelle');
 assert.match(jeu,/side==='down'&&state\.stage===0\?null:e/);
 assert.equal(jeu.match(/nearbyPrisonLadder\(manifest/g).length,1,'tout passe par echelleProche');
});

test('Départ : la prison vue de la mer a des toits, des côtés et un rocher, pas seulement une façade',()=>{
 assert.deepEqual([...prisonVisibles(-81,()=>0,{fin:true})].sort(),['large','portes','quai']);
 assert.ok(!prisonVisibles(-81,()=>0).has('large'),'jamais chargée à l’écran pendant le jeu');
 const b=gunzipSync(lire('assets/prison-b/large.bin.gz')),z=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];let toits=0,roche=0;
 for(const g of z.groups){const P=g.arrays.position;for(let i=0;i<P.length;i+=3){for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],P[i+k]);mx[k]=Math.max(mx[k],P[i+k]);}if(P[i+1]>13&&P[i+2]>-60&&P[i+2]<40)toits++;}if(g.role==='roche')roche+=g.ni/3;}
 assert.ok(mx[2]-mn[2]>110,'profondeur '+(mx[2]-mn[2]));assert.ok(mx[0]-mn[0]>180,'largeur');assert.ok(mn[1]<-31,'jusqu’à la mer');assert.ok(toits>400,'toits '+toits);assert.ok(roche>8000,'rocher '+roche);
});
test('Falaise : la roche visible porte les paliers, laisse le passage et la bouche d’égout libres, et reste légère',()=>{
 const b=gunzipSync(lire('assets/prison-b/falaise.bin.gz')),z=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));let tri=0;const T=[];
 for(const g of z.groups){tri+=g.ni/3;if(g.role!=='roche')continue;const P=g.arrays.position,I=g.index;for(let i=0;i<I.length;i+=3)T.push([I[i]*3,I[i+1]*3,I[i+2]*3].map(k=>[P[k],P[k+1],P[k+2]]));}
 assert.ok(tri<175000,'triangles de la falaise '+tri);
 // hauteurs de roche à la verticale d'un point
 const hauteurs=(x,w)=>{const H=[];for(const [a,c,d] of T){const e=(c[0]-a[0])*(d[2]-a[2])-(d[0]-a[0])*(c[2]-a[2]);if(Math.abs(e)<1e-9)continue;const u=((x-a[0])*(d[2]-a[2])-(d[0]-a[0])*(w-a[2]))/e,v=((c[0]-a[0])*(w-a[2])-(x-a[0])*(c[2]-a[2]))/e;if(u>=0&&v>=0&&u+v<=1)H.push(a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]));}return H;};
 // paliers praticables : mêmes cotes que les collisions
 for(const [x0,x1,z0,z1,y] of [[-3,8,203,212,-26.4],[4,14,189,201,-19],[-11,0,178,195,-17.2],[-9,2,164,178,-8],[-3,4,161.3,164,-6.2],[-3,4,158.6,161.3,-4.4]])
  for(const x of [x0+1.3,(x0+x1)/2,x1-1.3])for(const w of [z0+1.2,(z0+z1)/2]){const H=hauteurs(x,w);assert.ok(H.some(h=>Math.abs(h-y)<.25),`sol absent en ${x};${w} (palier ${y}) : ${H.map(h=>h.toFixed(1))}`);assert.ok(!H.some(h=>h>y+.3&&h<y+1.9),`roche à hauteur de tête en ${x};${w}`);}
 // devant la grille : rien entre la mer et le conduit
 for(const t of T){const c=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3);assert.ok(!(Math.hypot(c[0]-10.4,c[1]+24.9)<.8&&c[2]>200.2&&c[2]<204.5),'roche dans la bouche d’égout en '+c.map(v=>v.toFixed(1)));}
});
