// Interlude I, « Les Sables muets » : décor calculé dans Blender (m18-rendu.js), en deux scènes.
// Dehors : dunes sous la lune, puits, chevalement. Dessous : mine, noyau du Secteur Zéro, salles, grotte et aube.
// Portes, planchers et étapes restent ceux de m21-hub.js, m21-mine.js et m21-upper-cave.js : ce module ne fait que les montrer.
import {createM18Rendu} from './m18-rendu.js';
import {createModernSwitch} from './modern-switch.js';
// `sol` : direction, teinte et force de la lumière principale reçue par les personnages.
export const M21_ZONES=Object.freeze([
 {id:'lointain',nom:'Horizon',dehors:true},
 {id:'desert',nom:'Le désert',dehors:true},
 {id:'portes21',nom:'Portes du secteur'},
 {id:'mine',nom:'La mine',sol:[.25,1,.2,0xffd2a0,.62],ambiance:.34},
 {id:'coeur',nom:'Le noyau',sol:[.2,1,.3,0xcfe0f4,.86],ambiance:.42},
 {id:'salles',nom:'Énergie, radio, archives',sol:[.1,1,.25,0xd6e4f2,.92],ambiance:.46},
 {id:'grotte',nom:'La grotte',sol:[-.34,.55,.93,0xffc6a4,.85],ambiance:.42},
 {id:'aube',nom:'L’aube'},
]);
const FICHE=new Map(M21_ZONES.map(z=>[z.id,z]));
// Zone où se trouve un point du sous-sol.
export function m21ZoneAt(x,z,y=0){
 if(z<31.4)return 'mine';
 if(y>10.5&&z>61.15)return 'grotte';
 if(y<5&&(z>61.2||Math.abs(x)>14.1))return 'salles';
 return 'coeur';
}
// Ce que l'on voit d'ici, selon les portes entrouvertes. `ouvert(id)` : part d'ouverture, de 0 à 1.
export function m21Visibles(zone,y,ouvert){
 const V=new Set(['portes21',zone]),salles=['energy','sync','archive'].some(id=>ouvert(id)>.004);
 if(zone==='mine'&&ouvert('gate')>.004)V.add('coeur');
 if(zone==='coeur'){if(ouvert('gate')>.004)V.add('mine');if(salles)V.add('salles');if(ouvert('egress')>.004){V.add('grotte');V.add('aube');}}
 if(zone==='salles')V.add('coeur');
 if(zone==='grotte'){V.add('aube');if(ouvert('egress')>.004)V.add('coeur');}
 return V;
}
const PORTES={gate:['x',2.15],energy:['z',3.72],sync:['z',3.72],archive:['x',4.04],service:['x',2.16],egress:['x',3.20]};
const COTES={gate:['mine','coeur'],energy:['coeur','salles'],sync:['coeur','salles'],archive:['coeur','salles'],service:['coeur'],egress:['coeur','grotte']};
const LUNE=[.62,.27,-.74];
const borne=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lisse=v=>{v=borne(v);return v*v*(3-2*v);};
// Étoiles et disque de la lune : des points fins, nets à toute définition (dans l'image du ciel ils feraient des carrés).
const DISQUE=[.6187,.2694,-.7385];
function etoiles(T,scene){
 let g=9173;const r=()=>(g=(g*48271)%2147483647)/2147483647,P=[],F=[],N=2600;
 for(let i=0;i<N;i++){
  const y=.035+.965*r()**1.25,a=r()*Math.PI*2,h=Math.sqrt(1-y*y),x=h*Math.cos(a),z=h*Math.sin(a),lune=1-Math.exp(-Math.max(0,1-(x*DISQUE[0]+y*DISQUE[1]+z*DISQUE[2]))*16);
  const m=Math.min(1,.14+.085*Math.pow(1-r()*.995,-.62))*lune*Math.min(1,y/.22);if(m<.05)continue;P.push(x,y,z);F.push(m,r());
 }
 P.push(...DISQUE);F.push(9,0);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('eclat',new T.Float32BufferAttribute(F,2));
 const taille=new T.Vector2(),pts=new T.Points(geo,new T.ShaderMaterial({name:'Étoiles',uniforms:{h:{value:720}},transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`attribute vec2 eclat;uniform float h;varying vec3 v;
void main(){gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.0)).xyww;float lune=step(5.0,eclat.x);v=vec3(eclat,lune);gl_PointSize=mix(max(1.6,h*(.0016+.0032*eclat.x)),h*projectionMatrix[1][1]*.0118,lune);}`,
  fragmentShader:`varying vec3 v;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 c=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.0,vec2(127.1,311.7))))*43758.5);return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y);}
void main(){vec2 p=gl_PointCoord*2.0-1.0;float d=length(p);
 if(v.z>.5){float m=n(p*2.1+4.0)*.6+n(p*5.3)*.4;gl_FragColor=vec4(vec3(.98,.95,.87)*(.62+.42*m)*sqrt(max(0.0,1.12-d*d*.45)),smoothstep(1.0,.93,d));}
 else gl_FragColor=vec4(mix(vec3(1.0,.88,.76),vec3(.80,.90,1.0),v.y),v.x*smoothstep(1.0,.1,d));}`}));
 pts.name='Étoiles / sky';pts.frustumCulled=false;pts.renderOrder=-999;pts.raycast=()=>{};pts.onBeforeRender=w=>{w.getDrawingBufferSize(taille);pts.material.uniforms.h.value=taille.y;};
 Object.assign(pts.userData,{noWorldShadow:true,noProjectileContact:true,noCeilingCollision:true});scene.add(pts);return pts;
}
export function createM21Decor(T,{dehors,dessous},{compact=false,renderer=null,economie=false,low=false}={}){
 const root=new T.Group(),surface=new T.Group();root.name='Secteur Zéro / décor Blender';surface.name='Désert / décor Blender';dessous.add(root);dehors.add(surface);
 const rendu=createM18Rendu(T,root,{compact,dossier:'m21',renderer,economie,fusion:compact}),prets=new Map(),portes=new Map();
 // Ces lampes n'éclairent que les personnages, les armes et les objets vivants : la lumière du décor est déjà calculée.
 const lampes=(scene,ciel,terre,force,teinte,f)=>{const a=new T.HemisphereLight(ciel,terre,force),s=new T.DirectionalLight(teinte,f);s.position.set(-20,60,20);scene.add(a,s);return {a,s};};
 const nuit=lampes(dehors,0x9fb4dc,0x4a3f3a,.42,0xc2d4ff,1.05),bas=lampes(dessous,0xdfe6f4,0x3c3a44,.34,0xffd2a0,.6);
 {const l=66/Math.hypot(...LUNE);nuit.s.position.set(...LUNE.map(v=>v*l));}
 dehors.background=new T.Color(0x0a1020);dehors.fog=null;dessous.background=new T.Color(0x030406);dessous.fog=null;
 const directions={dehors:nuit.s.position.clone(),dessous:bas.s.position.clone()};
 let cieux=null,aube=null,courante=null,cle='',triangles=0,teinteAt=0,vannes=null;
 const pupitres=new T.Group();pupitres.name='Secteur Zéro / commandes';dessous.add(pupitres);
 const etat={power:0,relay:false,archive:false,broadcast:true,alarm:false,souffle:0,noir:0};
 async function charger(id){
  if(!prets.has(id))prets.set(id,(async()=>{
   const z=await rendu.zone(id);triangles+=z.triangles;if(FICHE.get(id).dehors)surface.add(z.group);
   if(id==='portes21')for(const [nom,[axe,largeur]] of Object.entries(PORTES))portes.set(nom,{axe,course:largeur/2-.03,G:['a','b'].map(k=>{const g=z.pieces.get(`${nom}-${k}`);if(!g)throw Error('Porte absente : '+nom);return g;}),mis:-1});
   return z;
  })().catch(e=>{prets.delete(id);for(const g of [...root.children,...surface.children].filter(o=>o.name==='Blender / '+id))g.removeFromParent();throw e;}));
  return prets.get(id);
 }
 async function ciel(){
  cieux??=Promise.all([rendu.poserCiel(dehors,{fichier:'ciel-nuit',intensite:1}),rendu.poserCiel(dessous,{fichier:'ciel-aube',intensite:1})]).then(([a,b])=>{etoiles(T,dehors);aube=b;b.visible=false;return {nuit:a,aube:b};});
  return cieux;
 }
 const travaux=quoi=>M21_ZONES.filter(z=>quoi==='tout'||!!z.dehors===(quoi==='dehors'));
 // Charge une scène entière, deux ou trois zones à la fois, et annonce l'avancement.
 async function preparer(quoi,{limite=low?2:3,etape}={}){
  const L=travaux(quoi),total=L.length+1;let fait=0,i=0;const plus=()=>etape?.(++fait,total);
  await ciel().then(plus);
  await Promise.all(Array.from({length:limite},async()=>{while(i<L.length){const z=L[i++];try{await charger(z.id);}catch{await new Promise(r=>setTimeout(r,700));await charger(z.id);}plus();}}));
  if(quoi!=='dehors')equiper();
 }
 // Pupitres de l'alimentation et de la radio : les commandes du jeu sur les consoles modelées.
 function equiper(){
  if(vannes)return;vannes={};
  for(const [id,x,z,ry,variant,label,onLabel] of [['power',-21.29,43,Math.PI/2,'breaker','ALIMENTATION','RÉTABLIE'],['relay',21.28,49,-Math.PI/2,'access','RELAIS RADIO','COUPÉ']]){
   const g=new T.Group();g.position.set(x,1.40,z);g.rotation.y=ry;g.translateZ(-.13);pupitres.add(g);vannes[id]=createModernSwitch(T,g,{scale:.62,variant,id,label,onLabel,low});
  }
 }
 // Une zone à la fois, avant la première image entière : l'iPhone perdait l'affichage quand tout partait d'un bloc.
 async function prechauffer({camera,quoi='tout',etape}={}){
  const L=travaux(quoi).filter(z=>rendu.zones.has(z.id));let i=0;
  for(const [scene,ids] of [[dehors,L.filter(z=>z.dehors)],[dessous,L.filter(z=>!z.dehors)]])
   if(ids.length)await rendu.prechauffer({renderer,scene,camera,ids:ids.map(z=>z.id),etape:()=>etape?.(++i,L.length)});
  cle='';courante=null;
 }
 // Après la descente, le désert ne sert plus : sa mémoire est rendue. Il se recharge si l'on recommence l'interlude.
 function quitterDesert(){
  for(const id of ['lointain','desert']){const z=rendu.zones.get(id);if(!z)continue;z.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.lightMap?.isTexture&&o.material.lightMap.image?.width>1&&o.material.lightMap.dispose();}});z.env?.dispose();z.group.removeFromParent();rendu.zones.delete(id);prets.delete(id);}
 }
 const TEINTE=new T.Color(),ROUGE=new T.Color(0xff3a4a),VISE=new T.Vector3();
 function updateDehors(){
  const z=rendu.zones.get('desert');if(!z)return;dehors.environment=z.env;dehors.environmentIntensity=z.KE;rendu.reste.setRGB(.34,.38,.50);
 }
 // `ouvert(id)` : portes de m21-hub.js et sas de la mine.
 function updateDessous(t,dt,p,ouvert,now=performance.now()){
  for(const [id,q] of portes){const f=ouvert(id);if(f===q.mis)continue;q.mis=f;q.G.forEach((g,i)=>{g.position[q.axe]=(i?1:-1)*lisse(f)*q.course;g.updateMatrixWorld(true);});}
  const id=m21ZoneAt(p.x,p.z,p.elevation),V=m21Visibles(id,p.elevation,ouvert),k=[...V].join();
  if(k!==cle){cle=k;for(const [n,z] of rendu.zones)if(!FICHE.get(n).dehors)z.group.visible=V.has(n);for(const [n,q] of portes)for(const g of q.G)g.visible=COTES[n].some(c=>V.has(c));pupitres.visible=V.has('salles');if(aube)aube.visible=V.has('aube');}
  const c=FICHE.get(id),zone=rendu.zones.get(id);if(!zone)return id;
  if(id!==courante){courante=id;dessous.environment=zone.env;rendu.reste.setRGB(...(id==='mine'?[.50,.44,.38]:id==='grotte'?[.50,.45,.46]:[.46,.49,.54]));}
  // Lumière vive : le secteur est noir tant que l'énergie n'est pas rétablie ; à la coupure, toutes les voix s'allument, puis s'éteignent.
  const alim=lisse(etat.power),vacille=etat.power>0&&etat.power<1?.55+.45*Math.sin(t*41)*Math.sin(t*17):1;
  etat.souffle=Math.max(0,etat.souffle-dt*.30);etat.noir=Math.max(0,etat.noir-dt*.35);
  const voix=etat.souffle>0?1+1.5*Math.sin(Math.PI*borne(etat.souffle)):1,nuitee=1-borne(etat.noir*1.6),repos=etat.broadcast?1:.82;
  const F=(n,v)=>{const z=rendu.zones.get(n);if(z)z.force.value=v;};
  const hall=Math.max(.20,alim*vacille*voix*nuitee*repos);      // veilleuses : on devine toujours le noyau et le sol
  F('coeur',2.6*hall*(etat.alarm?.82+.18*Math.sin(t*5.5):1));F('portes21',1.6*hall);F('grotte',1);
  const salle=p.z>61?(etat.archive?1:etat.relay?.9:.3)*1.9:p.x>14?etat.relay?1.25:.95:1;F('salles',3.4*hall*salle);
  const sombre=id==='coeur'?.30+.70*alim*nuitee:id==='salles'?.32+.68*alim*salle*nuitee:1,pas=teinteAt?borne((now-teinteAt)/420):1;teinteAt=now;
  const [x,y,z,teinte,force]=c.sol,l=66/Math.hypot(x,y,z);directions.dessous.lerp(VISE.set(x*l,y*l,z*l),pas);TEINTE.setHex(teinte);if(etat.alarm&&id==='coeur')TEINTE.lerp(ROUGE,.35);
  bas.s.color.lerp(TEINTE,pas);bas.s.intensity+=(force*sombre-bas.s.intensity)*pas;bas.a.intensity+=(c.ambiance*sombre-bas.a.intensity)*pas;dessous.environmentIntensity=zone.KE*sombre;
  if(vannes&&pupitres.visible){vannes.power.setState(etat.power>0,{available:true,dt});vannes.relay.setState(!etat.broadcast,{available:etat.power>0,dt});}
  return id;
 }
 return {root,surface,rendu,zones:rendu.zones,lune:nuit.s,lampe:bas.s,directions,preparer,prechauffer,quitterDesert,updateDehors,updateDessous,
  pret:quoi=>travaux(quoi).every(z=>rendu.zones.has(z.id)),
  regler(v){Object.assign(etat,v);},liberer(){etat.souffle=1;},eteindre(){etat.noir=1;},etat,get zone(){return courante;},
  dispose(){rendu.dispose();for(const v of Object.values(vannes||{}))v.dispose?.();},
  stats:()=>({blender:1,zone:courante,triangles,zones:[...rendu.zones.keys()],visibles:cle.split(','),force:Object.fromEntries([...rendu.zones].map(([n,z])=>[n,+z.force.value.toFixed(2)])),astc:rendu.astc})};
}
