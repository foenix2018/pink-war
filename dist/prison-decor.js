// Interlude « Le Prix du choix » : décor calculé dans Blender (m18-rendu.js), zone par zone.
// Portes, caméras et voyants sont des pièces mobiles ; prison-play.js les retrouve par leur nom.
import {createM18Rendu} from './m18-rendu.js';
import {creerMer} from './ile-mer.js?v=prison-1';
// `sol` : direction, teinte et force de la lumière reçue par les personnages ; `ambiance` : ciel et rebonds ; `expo` : l'œil qui s'habitue.
export const PRISON_ZONES=Object.freeze([
 {id:'falaise',expo:1.28,dehors:true,sol:[-.52,.60,.62,0xb9cbec,1.05],ambiance:.40},
 {id:'enceinte',expo:1.28,dehors:true,sol:[-.52,.60,.62,0xb9cbec,1.0],ambiance:.42},
 {id:'portes'},
 {id:'poste',expo:1.45,sol:[.2,1,.3,0xcfe2f2,.62],ambiance:.36},
 {id:'egouts',expo:2.1,sol:[.15,1,.2,0xffc48c,.60],ambiance:.26},
 {id:'technique',expo:1.5,sol:[.2,1,.25,0xd6e6f4,.72],ambiance:.34},
 {id:'hall',expo:1.5,sol:[.1,1,-.15,0xc6d6f2,.74],ambiance:.34},
 {id:'quai',expo:1.4,dehors:true,sol:[-.35,.80,-.48,0xc2d2f0,.95],ambiance:.42},
 {id:'large',dehors:true},      // toute la prison et son rocher, vus de la mer : seulement au départ
]);
const FICHE=new Map(PRISON_ZONES.map(z=>[z.id,z]));
// Zone où se tient un point du parcours : il avance toujours vers les z décroissants.
export function prisonZoneAt(z){
 return z>152?'falaise':z>=112?'enceinte':z>=68?'poste':z>=29?'egouts':z>=-12?'technique':z>=-44?'hall':'quai';
}
// Ce que l'on voit d'ici, selon les portes entrouvertes. `f(nom)` : part d'ouverture, de 0 à 1.
export function prisonVisibles(z,f,{fin=false}={}){
 const V=new Set(['portes',prisonZoneAt(z)]),o=n=>f(n)>.002,ajoute=(...L)=>L.forEach(i=>V.add(i));
 if(fin){ajoute('quai','large');return V;}
 if(z>=112)ajoute('falaise','enceinte');
 if(z>=103&&z<128&&o('Door_Vent'))ajoute('poste','enceinte');
 if(z>=66&&z<94.5&&o('Door_Sewer_In'))ajoute('egouts');
 if(z>=29&&z<68&&o('Door_Sewer_In'))ajoute('poste');
 if(z>=4&&z<45&&o('Door_Sewer_Out'))ajoute('technique','egouts');
 if(z>=-46&&z<4.2)ajoute('technique','hall');
 if(z>=4&&z<29.2&&o('Door_Service'))ajoute('hall');
 if(z>=-44&&z<4.2)ajoute('quai');
 if(z<-44&&(z>-46.2||o('Door_Isolation_L')))ajoute('hall','technique');
 return V;
}
const voit=(z,V,f)=>V.has('falaise')||V.has('enceinte')||V.has('quai')&&(z<-63.5||f('Door_Exit_L')>.002);
const VOYANT={attente:0xff9f3c,valide:0x6fe4ff};
function etoiles(T,scene){
 let g=7717;const r=()=>(g=(g*48271)%2147483647)/2147483647,P=[],F=[];
 for(let i=0;i<1500;i++){const y=.12+.88*r()**1.2,a=r()*Math.PI*2,h=Math.sqrt(1-y*y),x=h*Math.cos(a),z=h*Math.sin(a),l=(x*-.52+y*.60+z*.62)/1.007;const m=Math.min(.8,.10+.075*Math.pow(1-r()*.995,-.6))*(1-Math.exp(-Math.max(0,1-l)*9))*Math.min(1,(y-.10)/.3);if(m<.06)continue;P.push(x,y,z);F.push(m,r());}
 const L=Math.hypot(.52,.60,.62);P.push(-.52/L,.60/L,.62/L);F.push(9,0);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('eclat',new T.Float32BufferAttribute(F,2));
 const taille=new T.Vector2(),pts=new T.Points(geo,new T.ShaderMaterial({name:'Lune et étoiles',uniforms:{h:{value:720}},transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,toneMapped:false,
  vertexShader:`attribute vec2 eclat;uniform float h;varying vec3 v;
void main(){gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.0)).xyww;float lune=step(5.0,eclat.x);v=vec3(eclat,lune);gl_PointSize=mix(max(1.4,h*(.0014+.0028*eclat.x)),h*projectionMatrix[1][1]*.0135,lune);}`,
  fragmentShader:`varying vec3 v;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);vec4 c=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.0,vec2(127.1,311.7))))*43758.5);return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y);}
void main(){vec2 p=gl_PointCoord*2.0-1.0;float d=length(p);
 if(v.z>.5){float m=n(p*2.1+4.0)*.6+n(p*5.3)*.4;gl_FragColor=vec4(vec3(.95,.96,1.0)*(.60+.42*m)*sqrt(max(0.0,1.12-d*d*.45)),smoothstep(1.0,.93,d));}
 else gl_FragColor=vec4(mix(vec3(1.0,.90,.80),vec3(.80,.90,1.0),v.y),v.x*smoothstep(1.0,.1,d));}`}));
 pts.name='Lune et étoiles / sky';pts.frustumCulled=false;pts.renderOrder=-998;pts.raycast=()=>{};pts.onBeforeRender=w=>{w.getDrawingBufferSize(taille);pts.material.uniforms.h.value=taille.y;};
 Object.assign(pts.userData,{noWorldShadow:true,noProjectileContact:true,noCeilingCollision:true});scene.add(pts);return pts;
}
export function createPrisonDecor(T,scene,manifest,{compact=false,renderer=null,economie=false}={}){
 const world=new T.Group();world.name='Prison de la frontière / décor Blender';scene.add(world);
 const rendu=createM18Rendu(T,world,{compact,dossier:'prison',renderer,economie,fusion:compact}),travaux=new Map(),voyants=new Map(),fenetres=[];
 // Ces lampes n'éclairent que les personnages, les armes et les objets vivants : la lumière du décor est déjà calculée.
 const ciel=new T.HemisphereLight(0xa9bbda,0x4a4440,.4),lampe=new T.DirectionalLight(0xb9cbec,1);lampe.castShadow=false;scene.add(ciel,lampe,lampe.target);
 let exposition=0,depart=false,mer=null,dehors=null,astres=null,cle='',courante='',vers=new T.Vector3(),direction=null,teinte=new T.Color();
 // Une pièce tourne autour de sa fixation, pas autour de l'origine du monde.
 const pivoter=(piece,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);piece.parent.add(g);piece.position.set(-x,-y,-z);g.add(piece);return g;};
 // La matière d'origine décode les positions compressées : on la garde, on ne change que sa couleur.
 const uni=(piece,couleur)=>{let m=null;piece.traverse(o=>{if(o.isMesh){m??=o.material;o.material=m;}});m?.color.setHex(couleur);return m;};
 function ranger(id,zone){
  for(const [nom,piece] of zone.pieces){
   if(nom.startsWith('ind-')){const m=uni(piece,VOYANT.attente);voyants.set(nom,m);}
   else if(nom.startsWith('fen')){piece.visible=false;fenetres[+nom.slice(3)-1]=piece;}
   else if(nom.startsWith('Camera_')){const c=manifest.cameras.find(q=>q.name===nom);pivoter(piece,c.x,c.y,c.z).name=nom;}
   else piece.name=nom;
  }
 }
 const zone=id=>{if(!travaux.has(id))travaux.set(id,rendu.zone(id).then(z=>{ranger(id,z);z.group.visible=false;cle='';return z;}).catch(e=>{travaux.delete(id);throw e;}));return travaux.get(id);};
 async function paysage(){
  if(dehors)return;dehors=Promise.all([rendu.poserCiel(scene,{fichier:compact?'ciel-m':'ciel',intensite:.66}),creerMer(T,scene,{compact,niveau:-32.7,rivage:{x:-260,z:-210,cote:520,fichier:'./assets/prison-b/rivage.webp'},
   teintes:{horizon:[.030,.039,.058],zenith:[.012,.017,.030],lueur:[.030,.040,.060],astre:[.72,.84,1.0],ecume:[.105,.125,.165],direction:[-.52,.60,.62]}})]).then(([c,m])=>{mer=m;mer.ciel=c;astres=etoiles(T,scene);cle='';});return dehors;
 }
 // Les zones où l'on va entrer, chargées d'avance : celle d'ici et la suivante, puis le reste sans bloquer.
 const ORDRE=['falaise','enceinte','poste','egouts','technique','hall','quai','large'];
 async function preparer(z,progres=()=>{}){
  const i=ORDRE.indexOf(prisonZoneAt(z)),tout=['portes',...ORDRE.slice(Math.max(0,i-(i===1?1:0)),i+2)];let n=0;
  if(z>=104||z<-44)tout.push('~');
  await Promise.all(tout.map(id=>(id==='~'?paysage():zone(id)).then(()=>progres(++n/tout.length))));
 }
 let suite=Promise.resolve(),reprise=0;const froides=new Set();
 // Téléphone : ce qu'on a laissé loin derrière soi est rendu à la mémoire. On n'y revient jamais, sauf en rechargeant.
 function oublier(id){
  const e=rendu.zones.get(id);if(!e)return;e.group.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const m of [o.material].flat())m.lightMap?.dispose?.();});e.env?.dispose?.();e.group.removeFromParent();rendu.zones.delete(id);travaux.delete(id);if(scene.environment===e.env)scene.environment=null;cle='';
 }
 function devancer(z){if(performance.now()<reprise)return;const i=ORDRE.indexOf(prisonZoneAt(z));for(const id of ORDRE.slice(i,i+3))if(!travaux.has(id)&&(id!=='large'||i===6))suite=suite.then(()=>zone(id)).then(()=>{froides.add(id);}).catch(e=>{reprise=performance.now()+5000;console.warn('Décor / chargement différé',id,e);});if(i>=4&&!dehors)suite=suite.then(paysage).catch(()=>{dehors=null;});
  if(compact)for(const id of ORDRE.slice(0,Math.max(0,i-1)))if(rendu.zones.has(id)&&!rendu.zones.get(id).group.visible)oublier(id);}
 function update(z,t,f,{camera,fin=false,dt=.016}={}){
  const V=prisonVisibles(z,f,{fin}),air=voit(z,V,f)||fin,k=[...V].sort().join()+air;
  if(k!==cle){cle=k;for(const [id,e] of rendu.zones)e.group.visible=V.has(id);if(mer)mer.mesh.visible=mer.ciel.visible=astres.visible=air;}
  if(fin!==depart&&rendu.zones.has('portes')){depart=fin;for(const p of rendu.zones.get('portes').pieces.values()){p.userData.profondeur??=new T.Box3().setFromObject(p).getCenter(new T.Vector3()).z;p.visible=!fin||p.userData.profondeur<-40;}}   // vue du large : seules les portes du quai
  if(air&&mer&&camera)mer.suivre(t,camera.position.x,camera.position.z);
  const id=fin?'quai':prisonZoneAt(z),c=FICHE.get(id),[x,y,w,h,force]=c.sol,l=40/Math.hypot(x,y,w);vers.set(x*l,y*l,w*l);teinte.setHex(h);const p=direction?1-Math.exp(-dt*3):1;direction=(direction||vers.clone()).lerp(vers,p);
  exposition+=((c.expo||1.3)-exposition)*(exposition?1-Math.exp(-dt*1.6):1);lampe.target.position.set(camera?.position.x||0,camera?.position.y||0,camera?.position.z||z);lampe.position.copy(lampe.target.position).add(direction);lampe.target.updateMatrixWorld();lampe.color.lerp(teinte,p);lampe.intensity+=(force-lampe.intensity)*p;ciel.intensity+=(c.ambiance-ciel.intensity)*p;
  // Une zone arrivée en cours de route est dessinée une fois hors de vue : pas d'à-coup en ouvrant la porte.
  for(const f of froides){froides.delete(f);if(camera&&rendu.zones.has(f)&&!V.has(f))try{rendu.chauffer(f,{scene,camera});}catch{}break;}
  const e=rendu.zones.get(id);if(e&&scene.environment!==e.env){scene.environment=e.env;scene.environmentIntensity=e.KE;}
  courante=id;return air;
 }
 return {world,rendu,get exposition(){return exposition;},zone,preparer,devancer,update,prechauffer:o=>rendu.prechauffer({scene,...o}),
  voyant(id,actif){const m=voyants.get(id);if(m)m.color.setHex(actif?VOYANT.valide:VOYANT.attente);return m;},
  // Les détenus allument, une travée après l'autre (part de 0 à 1).
  fenetres(part){fenetres.forEach((p,i)=>{if(p)p.visible=part>(i+.2)/fenetres.length;});},
  stats:()=>({blender:1,zone:courante,visibles:cle,zones:[...rendu.zones.keys()],triangles:[...rendu.zones.values()].filter(z=>z.group.visible).reduce((n,z)=>n+z.triangles,0),astc:rendu.astc}),
  dispose(){rendu.dispose();world.removeFromParent();}};
}
