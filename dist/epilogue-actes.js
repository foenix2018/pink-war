// Épilogue : les actes en décors Blender. Rue avant l'aube, refuge, matin. Habitants réalistes, tram, borne, machine éteinte.
import {createM18Rendu} from './m18-rendu.js';
import {createHumanActor,loadHumanBody,loadHumanClips,cloneSkinned} from './human-actor.js?v=melee-1';
import {solveChain} from './hero-posing.js';
import {GLTFLoader} from './vendor/s19-gltf-loader.js';
import {createCompanionDockArt,loadAegisDockKit} from './aegis-companion-docks.js?v=blender-v1';
import {PLANS,REPART,camera as cadre,planA,lampes,tram,ACCEPTE,DISJONCTEUR,TRAM_DEPART} from './epilogue-scenario.js';

const borne=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lisse=x=>x*x*(3-2*x),entre=(a,b,t)=>lisse(borne((t-a)/(b-a)));
const cap=(dx,dz)=>Math.atan2(-dx,-dz);
// Soleil de chaque acte : même direction que celle cuite dans Blender.
export const SOLEILS=Object.freeze({matin:[-.13,.40,-.905],toit:[-.60,.20,-.775]});
const ACTES=Object.freeze({
 rue:{dossier:'epilogue',zones:['rue'],ciel:'ciel-n',force:1,brume:[0x23263d,.0070],lampe:[.18,1,.24],teinte:0x9fb2e6,eclat:.10},
 refuge:{dossier:'planque',zones:['centre'],brume:null,lampe:null},
 matin:{dossier:'epilogue',zones:['jour'],ciel:'ciel-j',force:1,brume:[0xe6d6c6,.0062],lampe:SOLEILS.matin,teinte:0xffd2a0,eclat:3.4,soleil:SOLEILS.matin},
});

// ---- habitants : un groupe unique, déplacé d'un acte à l'autre
export const CORPS=Object.freeze(['civ_work','civ_m09','civ_f07','civ_c01','civ_f01','civ_m01','civ_med','civ_m05','civ_f03','civ_c02','civ_c03']);
const chemin=(P,v,t)=>{let d=Math.max(0,t)*v;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],l=Math.hypot(bx-ax,bz-az);if(d<l||i===P.length-2){const u=borne(d/l),fini=d>=l;return {x:ax+(bx-ax)*u,z:az+(bz-az)*u,yaw:cap(bx-ax,bz-az),dx:(bx-ax)/l,dz:(bz-az)/l,marche:!fini&&t>0};}d-=l;}};
const debout=(x,z,yaw,regard)=>()=>({x,z,yaw,regard});
const marche=(P,v,t0=0,apres=null)=>t=>{const p=chemin(P,v,t-t0);return {x:p.x,z:p.z,yaw:p.marche||apres===null?p.yaw:apres,vx:p.marche?p.dx*v:0,vz:p.marche?p.dz*v:0};};
// x, z, cap ; vx, vz ; accroupi ; assis ; regard [x,y,z] ; mains {R:[x,y,z,poids],L:…}
export const ROLES=Object.freeze({
 rue:Object.freeze({
  civ_work:t=>{const p=entre(DISJONCTEUR-1.6,DISJONCTEUR-.5,t),b=entre(DISJONCTEUR-.12,DISJONCTEUR+.05,t),r=entre(DISJONCTEUR+1.2,DISJONCTEUR+2.2,t);return {x:-12.12,z:9.92,yaw:Math.PI/2,regard:t>39?[-9.4,6.2,8]:[-12.7,1.15,9.8],mains:{R:[-12.60,1.32-.16*b,9.98,p*(1-r)*.98+.0],L:[-12.58,1.12,9.66,.94*(1-r)]}};},
  civ_m09:t=>({x:-11.42,z:8.95,yaw:cap(-1.3,.95),regard:t>38.1?[-9.4,6.2,8]:[-12.7,1.2,9.8],mains:{L:[-11.86,1.42,9.32,t<38.6?.92:.92*(1-entre(38.6,39.6,t))]}}),
  civ_f07:t=>({...marcheOuPose([[4.4,12.5],[9.7,4.0],[11.35,2.35]],1.25,7.2,cap(1.2,1.1),[12.3,.95,3.9])(t),...(t>17?{mains:{L:[11.72,1.34,2.72,.92*(1-entre(29,30,t))]}}:{})}),
  civ_c01:enfantFleur,
  civ_f01:t=>t<36.2?{hors:true}:{x:-1.9,z:9.2,yaw:cap(-.35,-1),regard:t>38.1?[-9.4,6.4,7]:[-6,1.6,-4]},
  civ_m01:t=>t<36.2?{hors:true}:{x:1.75,z:11.6,yaw:cap(.2,-1),regard:t>38.2?[9.2,6.6,2]:[1,1.6,-4]},
  civ_med:t=>t<36.2?marche([[-9.8,-14],[-9.3,14]],1.3,6)(t):{x:-4.35,z:12.6,yaw:cap(.5,-1),regard:t>38.0?[-9.4,6.4,8]:[-2,1.5,-4]},
  civ_m05:t=>t<36.2?{hors:true}:{x:3.35,z:7.2,yaw:cap(-.1,-1),regard:t>38.3?[9.4,6.4,2]:[2,1.6,-6]},
  civ_c02:t=>t<36.2?{hors:true}:{x:-1.15,z:9.75,yaw:cap(-.1,-1),regard:t>38.1?[-9.4,6.4,7]:[0,1.3,-6]},
 }),
 matin:Object.freeze({
  // borne : Inès accepte, deux personnes attendent leur tour
  civ_f01:t=>t<11.4?{x:-9.72,z:15.66,yaw:Math.PI/2,regard:t<ACCEPTE+1?[-10.5,1.35,15.6]:[-9.0,1.5,17.4],mains:{R:[-10.24,1.045-.035*entre(ACCEPTE-.12,ACCEPTE,t),15.76,entre(ACCEPTE-1.3,ACCEPTE-.25,t)*(1-entre(ACCEPTE+.5,ACCEPTE+1.3,t))]}}:t<48?{x:7.05,z:2.7,yaw:-Math.PI/2,regard:[9.4,1.5,3.0]}:marche([[-2.6,15],[-3.0,-14]],1.25,52)(t),
  civ_m01:t=>t<11.4?{x:-8.62,z:15.95,yaw:Math.PI/2+.1,regard:[-10.4,1.3,15.6]}:t<48?{x:7.0,z:8.1,yaw:-Math.PI/2+.25,regard:[9.4,1.45,7.3]}:marche([[5.6,-14],[5.6,16]],1.2,54)(t),
  civ_med:t=>t<11.4?{x:-7.95,z:15.25,yaw:Math.PI/2-.2,regard:t>6?[-9.7,1.5,15.6]:[-8.6,1.5,15.9]}:t<23.4?marche([[6.2,-3.5],[6.25,14]],1.22,11.4)(t):t<48?{hors:true}:{x:-10.4,z:3.2,yaw:cap(1,-.5)},
  // marché
  civ_f03:t=>({x:9.75,z:7.35,yaw:Math.PI/2,regard:t<23.4?[7.0,1.5,8.0]:[7,1.4,6],mains:{R:[9.05,1.12,7.05,.8],L:[9.05,1.10,7.75,.7]}}),
  civ_m09:t=>t<36.4?{x:9.75,z:3.35,yaw:Math.PI/2,regard:[7.1,1.5,2.8],mains:{R:[9.02,1.12,3.1,.8]}}:t<48.6?{x:-12.15,z:-11.5,yaw:Math.PI/2+.12,regard:[-13.6,1.35,-11.0]}:{x:9.75,z:3.35,yaw:Math.PI/2,mains:{R:[9.02,1.12,3.1,.8]}},
  civ_work:t=>t<23.4?{x:9.75,z:-3.9,yaw:Math.PI/2,regard:[7.2,1.4,-3.5]}:{x:12.55,z:-2.25,yaw:-Math.PI/2+.35,regard:[13.7,2.6,-1.4],mains:{R:[13.12,1.75+.10*Math.sin(t*1.7),-1.95+.10*Math.sin(t*.9),.85]}},
  // tram et course des enfants
  civ_m05:t=>t<23.0?{x:7.15,z:-3.4,yaw:-Math.PI/2+.12,regard:[9.5,1.5,-3.9]}:t<36.4?{x:0,y:.46,z:-6.60+tram(t),yaw:Math.PI,assis:.355,mains:{R:[-.34,1.27,-5.98+tram(t),.95],L:[.30,1.24,-5.98+tram(t),.95]}}:marche([[-1.8,-16],[-2.2,14]],1.3,55)(t),
  civ_c03:t=>t<11.4?{hors:true}:t<36.4?course([[-5.6,-9.5],[-5.9,8],[-7.0,26]],3.75,24.4)(t):t<57?{hors:true}:course([[-6.4,18],[-4.6,-6],[2.4,-16]],3.4,59.4)(t),
  civ_c02:t=>t<11.4?{hors:true}:t<36.4?course([[-6.6,-11.5],[-6.7,8],[-8.0,26]],3.65,24.4)(t):{x:10.42,z:.98,yaw:-Math.PI/2+.06,regard:[13.7,2.35,.9],mains:{R:[10.44,.72,.52,.75]}},
  civ_c01:t=>t<11.4?{hors:true}:t<36.4?course([[-5.0,-12.6],[-5.0,8],[-6.0,26]],3.70,24.4)(t):{x:10.42,z:.06,yaw:-Math.PI/2-.06,regard:[13.7,2.45,.1],mains:{L:[10.44,.72,.52,.75]}},
  civ_f07:t=>{if(t<36.4)return {x:7.2,z:11.4,yaw:-Math.PI/2+.1,regard:[9.4,1.4,10.8]};if(t>=48.6)return {x:-11.6,z:-10.2,yaw:Math.PI/2};
   const d=entre(38.2,39.6,t),r=entre(45.4,46.8,t),pose=entre(41.4,42.6,t);return {x:-12.42,z:-10.35,yaw:Math.PI/2,accroupi:d>.2&&r<.6,regard:[-13.5,t<44?.6:1.3,-10.3],mains:{R:[-12.72-.18*pose,.80-.34*pose+.62*(1-d),-10.22,.95*(1-entre(43.0,44.2,t))]}};},
 })
});
function marcheOuPose(P,v,t0,capFinal,regard){return t=>{const p=marche(P,v,t0,capFinal)(t);return p.vx||p.vz?p:{...p,regard};};}
function course(P,v,t0){return t=>{const p=marche(P,v,t0)(t);return p;};}
// L'enfant quitte la main de sa voisine, s'accroupit et glisse une fleur dans l'armure éteinte.
function enfantFleur(t){
 if(t<20.2)return marche([[5.35,11.95],[11.35,4.55]],1.25,7.2,cap(1,-.5))(t);
 const bas=entre(20.6,21.8,t),pose=entre(22.4,23.6,t),leve=entre(25.0,26.4,t);
 if(t>27.4)return t<36.2?{hors:true}:{x:-2.55,z:10.1,yaw:cap(-.4,-1),regard:t>38.1?[-9.4,6.4,7]:[-1,1.2,-6]};
 return {x:11.62,z:4.32,yaw:cap(1,-.42),accroupi:bas>.3&&leve<.5,regard:[12.6,.95,3.9],mains:{R:[12.02+.24*pose,.92-.02*pose,4.10-.06*pose,.95*bas*(1-entre(24.4,25.4,t))]}};
}

// ---- petits objets modelés ici : fleurs, oiseaux, poussière dorée
function bouquet(T,{tiges=7,h=.30}={}){
 const pos=[],col=[],c=new T.Color(),geo=new T.BufferGeometry();let g=1;const al=()=>(g=(g*16807)%2147483647)/2147483647;
 const tri=(a,b,d,k)=>{for(const p of [a,b,d]){pos.push(...p);c.set(k);col.push(c.r,c.g,c.b);}};
 for(let i=0;i<tiges;i++){
  const a=al()*6.28,r=.02+al()*.055,H=h*(.8+al()*.35),x=Math.cos(a)*r,z=Math.sin(a)*r,k=['#e98fb0','#8fb9e9','#f2d27a','#f4ece0'][i%4];
  for(let s=0;s<3;s++){const b=s*2.094,b2=b+2.094,e=.0022;tri([Math.cos(b)*e,0,Math.sin(b)*e],[x+Math.cos(b)*e,H,z+Math.sin(b)*e],[Math.cos(b2)*e,0,Math.sin(b2)*e],'#54703f');tri([x+Math.cos(b)*e,H,z+Math.sin(b)*e],[x+Math.cos(b2)*e,H,z+Math.sin(b2)*e],[Math.cos(b2)*e,0,Math.sin(b2)*e],'#54703f');}
  for(let s=0;s<9;s++){const b=s*.698+i,w=.30,R=.024;tri([x,H,z],[x+Math.cos(b-w)*R,H+.011,z+Math.sin(b-w)*R],[x+Math.cos(b+w)*R,H+.011,z+Math.sin(b+w)*R],k);tri([x,H,z],[x+Math.cos(b+w)*R,H+.011,z+Math.sin(b+w)*R],[x+Math.cos(b-w)*R,H+.011,z+Math.sin(b-w)*R],k);}
  for(let s=0;s<5;s++){const b=s*1.257;tri([x,H+.010,z],[x+Math.cos(b+1.257)*.007,H+.004,z+Math.sin(b+1.257)*.007],[x+Math.cos(b)*.007,H+.004,z+Math.sin(b)*.007],'#d9a53a');}
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));m.castShadow=true;m.name='Bouquet';return m;
}
export function volee(T,n=17){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.10,.34,.03,-.05,0,0,.12,.34,.03,-.05,.62,0,.10,0,0,.12],3));g.computeVertexNormals();
 const mat=new T.MeshBasicMaterial({color:0x1d1b22,side:T.DoubleSide,fog:true}),mesh=new T.InstancedMesh(g,mat,n*2);mesh.frustumCulled=false;mesh.name='Volée d’oiseaux';
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3();
 return {mesh,suivre(t,de,vers,duree){
  const u=t/duree;for(let i=0;i<n;i++){const a=i*2.399,r=.9+Math.sqrt(i)*1.25,b=Math.sin(t*(7.6+i%4*.7)+i*1.7)*.62+.12;
   p.set(de[0]+(vers[0]-de[0])*u+Math.cos(a)*r*1.7+Math.sin(t*.6+i)*.5,de[1]+(vers[1]-de[1])*u+Math.sin(i*1.31)*1.5+Math.sin(t*.9+i*2)*.35,de[2]+(vers[2]-de[2])*u+Math.sin(a)*r);
   const c=cap(vers[0]-de[0],vers[2]-de[2])+Math.sin(t*.4+i)*.12;for(const k of [1,-1]){e.set(0,c,b*k,'YXZ');q.setFromEuler(e);s.set(k,1,1);m.compose(p,q,s);mesh.setMatrixAt(i*2+(k<0?1:0),m);}
  }mesh.instanceMatrix.needsUpdate=true;},
  dispose(){g.dispose();mat.dispose();mesh.dispose();}};
}
export function halo(T,direction,{distance=320,taille=150,couleur=0xffd9a0,force=.9}={}){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);
 for(const [k,v] of [[0,'rgba(255,255,246,1)'],[.045,'rgba(255,250,226,1)'],[.075,'rgba(255,226,170,.62)'],[.18,'rgba(255,196,128,.26)'],[.42,'rgba(255,170,110,.085)'],[1,'rgba(255,150,100,0)']])g.addColorStop(k,v);
 x.fillStyle=g;x.fillRect(0,0,256,256);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const s=new T.Sprite(new T.SpriteMaterial({map,color:couleur,opacity:force,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false}));
 s.name='Soleil';s.scale.set(taille,taille,1);const d=new T.Vector3(...direction).normalize().multiplyScalar(distance);
 return {sprite:s,suivre(camera){s.position.copy(camera.position).add(d);},dispose(){map.dispose();s.material.dispose();}};
}
// Falot de chantier : cage de fil, verre chaud, anse.
function lanterne(T){
 const root=new T.Group(),metal=new T.MeshStandardMaterial({color:0x2a2c30,roughness:.5,metalness:.7}),verre=new T.MeshBasicMaterial({color:0xffc684,toneMapped:false}),geos=[];root.name='Falot';
 const piece=(g,m,y,rx=0)=>{const o=new T.Mesh(g,m);o.position.y=y;o.rotation.x=rx;geos.push(g);root.add(o);return o;};
 piece(new T.CylinderGeometry(.052,.060,.035,18),metal,.0175);piece(new T.CylinderGeometry(.036,.041,.105,18),verre,.090);piece(new T.CylinderGeometry(.018,.054,.045,18),metal,.166);piece(new T.TorusGeometry(.062,.0035,6,24,Math.PI),metal,.185);
 for(let i=0;i<4;i++){const a=i*Math.PI/2,o=piece(new T.CylinderGeometry(.0032,.0032,.125,6),metal,.092);o.position.x=Math.cos(a)*.050;o.position.z=Math.sin(a)*.050;}
 return {root,dispose(){for(const g of geos)g.dispose();metal.dispose();verre.dispose();}};
}
function poussiere(T,n,[x0,y0,z0,x1,y1,z1]){
 const p=new Float32Array(n*3);let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)p.set([x0+al()*(x1-x0),y0+al()*(y1-y0),z0+al()*(z1-z0)],i*3);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));const base=p.slice();
 const pts=new T.Points(geo,new T.PointsMaterial({color:0xffe3b4,size:.022,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,fog:false}));pts.frustumCulled=false;pts.name='Poussière au soleil';
 return {pts,suivre(t){for(let i=0;i<n;i++){p[i*3]=base[i*3]+Math.sin(t*.21+i)*.5;p[i*3+1]=base[i*3+1]+Math.sin(t*.17+i*1.7)*.35;p[i*3+2]=base[i*3+2]+Math.cos(t*.13+i*.7)*.5;}geo.attributes.position.needsUpdate=true;},dispose(){geo.dispose();pts.material.dispose();}};
}
// La machine d'ORDRE, assise contre le mur, éteinte depuis cinq semaines.
const POSE_ETEINTE=Object.freeze({Hips:[-.16,0,.03],Spine:[.30,.05,-.04],Head:[.52,.10,.06],ThighL:[-1.42,.05,.10],ThighR:[-1.30,-.10,-.14],ShinL:[1.02,0,0],ShinR:[1.18,0,0],FootL:[.42,0,0],FootR:[.22,0,0],UpperL:[-.10,0,.16],UpperR:[-.18,0,-.14],LowerL:[-.36,0,0],LowerR:[-.30,0,0]});
async function machine(T){
 const asset=await new GLTFLoader().loadAsync(new URL('./assets/enemies/BR11_Brute_Lite.glb',import.meta.url).href),root=cloneSkinned(asset.scene);
 root.name='BR-11 éteinte';const vues=new Map();
 root.traverse(o=>{
  if(POSE_ETEINTE[o.name]&&o.isBone)o.rotation.set(...POSE_ETEINTE[o.name]);
  if(!o.isMesh)return;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;
  if(!vues.has(o.material)){const m=o.material.clone();m.emissive?.setHex(0);m.emissiveIntensity=0;if(/^(09|10)/.test(m.name))m.color.setHex(0x120a0c);m.roughness=Math.min(1,(m.roughness??.6)+.22);m.color.multiplyScalar(.82);vues.set(o.material,m);}
  o.material=vues.get(o.material);
 });
 return {root,bassin:root.getObjectByName('Hips'),dispose(){for(const m of vues.values())m.dispose();}};
}

// Géométries, matières et textures d'un décor terminé : rendues à la carte graphique.
export function vider(scene){
 const vus=new Set(),tex=m=>{for(const v of Object.values(m))if(v?.isTexture&&!vus.has(v)){vus.add(v);v.dispose();}for(const v of Object.values(m.uniforms||{}))if(v?.value?.isTexture&&!vus.has(v.value)){vus.add(v.value);v.value.dispose();}};
 scene.traverse(o=>{if(o.geometry&&!vus.has(o.geometry)){vus.add(o.geometry);o.geometry.dispose();}for(const m of [].concat(o.material||[]))if(!vus.has(m)){vus.add(m);tex(m);m.dispose();}o.shadow?.map?.dispose?.();});
 scene.environment=null;
}
// Envoie textures et programmes à la carte graphique par petites bouchées, pendant que l'acte précédent joue encore.
export async function mettreEnCarte(renderer,scene,camera){
 if(!renderer?.isWebGLRenderer)return;const vues=new Set(),pause=()=>new Promise(r=>setTimeout(r,8)),note=t=>{if(t?.isTexture&&t.image)vues.add(t);};
 scene.traverse(o=>{for(const m of [].concat(o.material||[])){for(const v of Object.values(m))note(v);for(const v of Object.values(m.uniforms||{}))note(v?.value);}});
 for(const t of vues){if(!renderer.properties.has(t)||!renderer.properties.get(t).__webglInit){renderer.initTexture(t);await pause();}}
 if(renderer.compileAsync)await renderer.compileAsync(scene,camera).catch(()=>{});else renderer.compile(scene,camera);await pause();
}

export function createEpilogueActes(T,{compact=false,renderer=null,reduced=false}={}){
 const scenes=new Map(),acteurs=new Map(),P=new T.Vector3(),Q=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion();let detruit=false,peuple=null;
 // ---- habitants
 function habiter(ids=CORPS){return peuple??=loadHumanClips().then(async clips=>{
  for(const [i,id] of ids.entries()){
   try{const corps=await loadHumanBody(id);if(detruit)return;const a=createHumanActor(id,corps,clips,{seed:i*7+3});a.root.visible=false;acteurs.set(id,a);}
   catch(error){console.warn('Épilogue / habitant absent',id,error);}
  }
 });}
 // Une main va chercher un point du monde ; le coude tombe vers le sol.
 function tendre(a,cote,[x,y,z,poids=1]){
  if(poids<.02)return;const B=a.bones,L=cote==='L'?[B.upperL,B.foreL,B.handL]:[B.upperR,B.foreR,B.handR];if(!L.every(Boolean))return;
  q0.copy(L[0].quaternion);q1.copy(L[1].quaternion);q2.copy(L[2].quaternion);
  a.root.updateMatrixWorld(true);P.set(x,y,z);L[1].getWorldPosition(Q);Q.subVectors(P,Q).normalize();P.addScaledVector(Q,-.085);
  Q.set(cote==='L'?-.42:.42,.35,.30);a.root.localToWorld(Q);solveChain(L[0],L[1],L[2],P,Q);
  if(poids<.995){q0.slerp(L[0].quaternion,poids);L[0].quaternion.copy(q0);q1.slerp(L[1].quaternion,poids);L[1].quaternion.copy(q1);q2.slerp(L[2].quaternion,poids);L[2].quaternion.copy(q2);}
  a.root.updateMatrixWorld(true);
 }
 const regard=new T.Vector3();
 function jouer(nom,scene,t,dt){
  for(const [id,a] of acteurs){
   const role=ROLES[nom]?.[id],r=role?role(t):null;
   if(!r||r.hors){a.root.visible=false;continue;}
   if(a.root.parent!==scene)scene.add(a.root);a.root.visible=true;
   a.root.position.set(r.x,r.y||0,r.z);a.root.rotation.y=r.yaw??a.root.rotation.y;
   a.setIntent({vx:r.vx||0,vz:r.vz||0,crouch:!!r.accroupi,sit:!!r.assis,sitDrop:r.assis||undefined,look:r.regard?regard.set(...r.regard):null});
   a.update(dt);for(const [c,m] of Object.entries(r.mains||{}))tendre(a,c,m);
  }
 }
 // ---- un acte = une scène, ses zones cuites, son ciel, sa lumière pour les personnages
 function acte(nom){
  if(scenes.has(nom))return scenes.get(nom);
  const c=ACTES[nom],scene=new T.Scene();scene.name='Épilogue / '+nom;scene.background=new T.Color(nom==='refuge'?0x0b101c:0x000000);if(c.brume)scene.fog=new T.FogExp2(...c.brume);
  const racine=new T.Group();scene.add(racine);const R=createM18Rendu(T,racine,{compact,dossier:c.dossier,renderer,niveaux:compact});
  const e={nom,scene,R,zone:null,vifs:[],temps:0,pret:false,frais:[]};scenes.set(nom,e);
  if(c.lampe){
   const l=e.lampe=new T.DirectionalLight(c.teinte,c.eclat);l.castShadow=true;const o=l.shadow;o.mapSize.setScalar(compact?1024:2048);Object.assign(o.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:70});o.bias=-.0004;o.normalBias=.035;o.radius=3;
   l.userData.direction=new T.Vector3(...c.lampe).normalize();scene.add(l,l.target);
  }
  e.ready=(async()=>{
   for(const z of c.zones)e.zone=await R.zone(z);
   if(detruit)return;scene.environment=e.zone.env;scene.environmentIntensity=e.zone.KE;e.KE=e.zone.KE;
   if(c.ciel)e.ciel=await R.poserCiel(scene,{fichier:c.ciel,intensite:1});
   await MONTAGE[nom](e);e.pret=true;
  })();
  return e;
 }
 const MONTAGE={
  async rue(e){
   await habiter();const m=await machine(T);if(detruit)return;
   m.root.position.set(13.02,-.86,3.55);m.root.rotation.y=-Math.PI/2-.10;e.scene.add(m.root);e.frais.push(m);e.machine=m;
   const b=bouquet(T,{tiges:6,h:.26});b.scale.setScalar(.9);e.scene.add(b);e.fleur=b;e.frais.push({dispose(){b.geometry.dispose();b.material.dispose();}});
   // lanterne de l'électricien et lueur du coffret : seules lampes du plan avant le retour du courant
   const l=e.lanterne=new T.PointLight(0xffb76a,2.2,5.5,2);e.scene.add(l);const f=lanterne(T);e.scene.add(f.root);e.falot=f;e.frais.push(f);
   const s=e.reverbere=new T.PointLight(0xffa552,0,15,1.7);s.position.set(-4.6,5.2,9.4);e.scene.add(s);
  },
  async refuge(e){
   // sur le berceau vide : le fil rose, le bouton bleu et la montre arrêtée à cinq heures, qui repart
   const souvenirs=[['watch-0500',[2.268,.300,7.488],[-Math.PI/2,0,-.22],1],['pink-thread',[2.35,.295,7.49],[0,.6,0],1],['blue-button',[2.315,.296,7.532],[-Math.PI/2,0,.4],1]];
   await Promise.all(souvenirs.map(async([nom,p,r,k])=>{const g=await new GLTFLoader().loadAsync(new URL(`./assets/m00/${nom}.glb`,import.meta.url).href).catch(()=>null);if(!g||detruit)return;const o=g.scene;o.position.set(...p);o.rotation.set(...r);o.scale.setScalar(k);e.scene.add(o);if(nom==='watch-0500')e.aiguille=o.getObjectByName('MINUTE_HAND');}));
   if(detruit)return;const lampe=new T.PointLight(0xffd9b8,.16,1.2,2);lampe.position.set(2.05,.62,7.72);e.scene.add(lampe);
   const kit=await loadAegisDockKit().catch(()=>null);if(detruit)return;const d=createCompanionDockArt(T,new Map(),{low:compact,dockKit:kit});kit?.dispose?.();e.scene.add(d.root);e.docks=d;
   // les socles veillent encore : une lueur rose, une lueur bleue, rien au-dessus
   for(const [x,c] of [[-2.15,0xff6fa6],[2.15,0x68d4ff]]){const l=new T.PointLight(c,.9,2.6,2);l.position.set(x,.62,7.3);e.scene.add(l);e.vifs.push(l);}
  },
  async matin(e){
   await habiter();if(detruit)return;const z=e.zone;e.tram=z.pieces.get('tram');for(const o of e.tram?.children||[])if(!/verre|image|lueur/.test(o.name)){o.castShadow=true;o.userData.noWorldShadow=false;}
   e.attente=z.pieces.get('ecran-attente');e.merci=z.pieces.get('ecran-merci');
   const b=bouquet(T,{tiges:9,h:.32});e.scene.add(b);e.fleur=b;e.frais.push({dispose(){b.geometry.dispose();b.material.dispose();}});
   const h=halo(T,ACTES.matin.soleil,{taille:190,force:.62});e.scene.add(h.sprite);e.halo=h;const v=volee(T,compact?11:19);e.scene.add(v.mesh);e.volee=v;const p=poussiere(T,compact?90:220,[-6,.3,-14,8,5,20]);e.scene.add(p.pts);e.poussiere=p;e.frais.push(h,v,p);
  }
 };
 const cible=[0,0,0],main=new T.Vector3();
 function suivre(e,camera,t){
  const c=cadre(e.nom,t,camera.aspect,{reduced,cible:e.cible});camera.position.fromArray(c.eye);camera.fov=c.fov;camera.near=.05;camera.far=700;camera.updateProjectionMatrix();camera.lookAt(...c.target);camera.updateMatrixWorld(true);
  if(e.lampe){ // l'ombre des personnages suit le cadre
   const p=planA(e.nom,t),d=e.lampe.userData.direction,k=p.nom==='tram'?9:p.nom.startsWith('grue')?16:7;P.set(c.target[0]-c.eye[0],0,c.target[2]-c.eye[2]).normalize().multiplyScalar(k);
   e.lampe.target.position.set(Math.round((c.eye[0]+P.x)*4)/4,0,Math.round((c.eye[2]+P.z)*4)/4);e.lampe.position.copy(e.lampe.target.position).addScaledVector(d,34);e.lampe.target.updateMatrixWorld();
   const s=p.nom.startsWith('grue')?20:p.nom==='marche'||p.nom==='lumiere'||p.nom==='tram'?13:6.5,o=e.lampe.shadow.camera;if(o.right!==s){Object.assign(o,{left:-s,right:s,top:s,bottom:-s});o.updateProjectionMatrix();}
  }
  return c;
 }
 function saisir(fleur,a,offset=.09){if(!a)return;a.bones.handR.getWorldPosition(main);a.bones.foreR.getWorldPosition(Q);Q.subVectors(main,Q).normalize();fleur.position.copy(main).addScaledVector(Q,offset);fleur.position.y-=.10;}
 // Avance l'acte à l'instant t et règle la caméra.
 function tick(nom,t,dt,camera){
  const e=scenes.get(nom);if(!e?.pret)return null;
  if(nom==='rue'){
   const f=lampes(t);e.zone.force.value=f;e.scene.environmentIntensity=e.KE*(.75+.45*f);e.reverbere.intensity=26*f;e.lanterne.intensity=(t<38.6?3.4:3.4*(1-.6*entre(38.6,40,t)))*(1+.05*Math.sin(t*17));e.scene.fog.color.setHex(0x23263d).lerp(TEINTE,f*.35);
   jouer(nom,e.scene,t,dt);const c=acteurs.get('civ_c01');
   if(t<23.6&&c?.root.visible){saisir(e.fleur,c);e.fleur.rotation.set(-.25,.4,.1);}else{e.fleur.position.set(12.33,.80,4.02);e.fleur.rotation.set(-.30,.5,-.24);}
   e.fleur.visible=t>8.6;
   // le falot passe de la main de la voisine à celle de l'apprenti : une seule lampe, là où le cadre regarde
   const porteur=acteurs.get(t<27.4?'civ_f07':'civ_m09');if(porteur?.root.visible){porteur.bones.handL.getWorldPosition(main);e.falot.root.position.copy(main);e.falot.root.position.y-=.30;e.lanterne.position.copy(e.falot.root.position);e.lanterne.position.y+=.10;}
  }else if(nom==='refuge'){
   for(const [i,l] of e.vifs.entries())l.intensity=.9*(.72+.28*Math.sin(t*1.15+i*1.9));e.docks.update?.(t,{});
   // la grande aiguille tremble, puis avance d'une minute : il n'est plus cinq heures
   if(e.aiguille)e.aiguille.rotation.z=t<REPART-1?0:t<REPART?-.022*Math.abs(Math.sin((t-REPART)*Math.PI*3)):-(Math.PI/30)*entre(REPART,REPART+.10,t);
  }else if(nom==='matin'){
   const p=planA(nom,t).nom,z=p==='tram'?tram(t):0;if(e.tram)e.tram.position.z=z;if(e.attente)e.attente.visible=t<ACCEPTE+.12;if(e.merci)e.merci.visible=t>=ACCEPTE+.12;
   if(p==='tram'){cible[0]=.1-.7*entre(29.4,31.4,t);cible[1]=1.55;cible[2]=borne(-5+z-2.2,-7.2,60);e.cible=cible;}else e.cible=null;
   jouer(nom,e.scene,t,dt);const a=acteurs.get('civ_f07');
   if(t>=36.4&&t<42.7&&a?.root.visible){saisir(e.fleur,a);e.fleur.rotation.set(.1,0,.5);}else{e.fleur.position.set(-13.02,.34,-10.22);e.fleur.rotation.set(.12,0,.30);}
   e.fleur.visible=t>=36.4;e.poussiere.suivre(t);e.poussiere.pts.visible=!p.startsWith('grue');
   if(t>57)e.volee.suivre(t-58,[-30,17,-46],[34,24,-10],15);else e.volee.mesh.position.y=0;e.volee.mesh.visible=t>58;
  }
  const c=suivre(e,camera,t);e.halo?.suivre(camera);if(compact)e.R.eloigner(camera.position,{pres:7,loin:22});e.temps=t;return {scene:e.scene,plan:c.plan};
 }
 const TEINTE=new T.Color(0x6b4a3c);
 async function preparer(nom,camera){
  const e=acte(nom);await e.ready;if(detruit||!renderer?.isWebGLRenderer)return e;
  // première image de chaque plan dessinée hors champ : aucun à-coup de compilation pendant le film
  for(const p of PLANS[nom]){tick(nom,(p.at+p.fin)/2,.016,camera);await mettreEnCarte(renderer,e.scene,camera);if(detruit)break;}
  return e;
 }
 function liberer(nom){
  const e=scenes.get(nom);if(!e)return;scenes.delete(nom);
  for(const a of acteurs.values())if(a.root.parent===e.scene)e.scene.remove(a.root);
  for(const f of e.frais)f.dispose?.();e.docks?.dispose?.();vider(e.scene);e.R.dispose();
 }
 return {preparer,tick,liberer,scenes,acteurs,stats:()=>({actes:[...scenes].map(([k,e])=>[k,e.pret]),habitants:acteurs.size}),
  dispose(){detruit=true;for(const n of [...scenes.keys()])liberer(n);for(const a of acteurs.values())a.dispose();acteurs.clear();}};
}
