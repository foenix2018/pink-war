// Tenues du refuge (tools/blender/tenues_aegis) : uniforme de travail AEGIS, blouse de la zone B, sweat et t-shirt civils.
// Chaque pièce est un vêtement modélisé, posé sur le squelette commun des habitants ; il remplace le corps habillé d'origine, garde la tête et les cheveux.
import * as T from './vendor/three.webgpu.min.js';
import {HUMAN_BODIES,humanLite} from './human-actor.js?v=melee-1-rd-work';
import {compressee} from './m18-rendu.js';
import {createAssetLimiter} from './aegis-load-budget.js';

export const TENUES=Object.freeze({
 uniforme:Object.freeze({nom:'Uniforme de travail AEGIS',service:true,pieces:Object.freeze(['uniforme','bas-service','mains'])}),
 blouse:Object.freeze({nom:'Tenue scientifique AEGIS',service:true,pieces:Object.freeze(['blouse','bas-blouse','mains'])}),
 sweat:Object.freeze({nom:'Tenue civile · sweat à capuche',service:false,pieces:Object.freeze(['sweat','bas-civil','mains'])}),
 tshirt:Object.freeze({nom:'Tenue civile · t-shirt',service:false,pieces:Object.freeze(['tee','bas-civil','mains','bras'])}),
});
const IMAGE=Object.freeze({'bas-blouse':'bas-service',mains:'peau',bras:'peau'});
// Teintes civiles, en lumière linéaire. Le tissu est un gris neutre (0,36 pour le sweat et le pantalon, 0,5 pour le t-shirt) multiplié par la teinte.
const SWEATS=Object.freeze({anthracite:[.041,.043,.050],beige:[.36,.285,.195],bleu:[.040,.085,.175],gris:[.215,.22,.23],kaki:[.095,.102,.052],bordeaux:[.125,.020,.030]});
const HAUTS=Object.freeze({gris:[.27,.275,.285],beige:[.47,.40,.30],bleu:[.085,.16,.28],kaki:[.155,.165,.095],bordeaux:[.17,.032,.045]});
const BAS=Object.freeze({kaki:[.050,.049,.037],anthracite:[.033,.035,.040],brun:[.075,.053,.036],bleu:[.030,.042,.068]});
const NEUTRE=Object.freeze({sweat:.36,tee:.5,'bas-civil':.36});
// Peau du visage de chaque corps, rapportée à celle des mains modélisées.
export const TEINTS=Object.freeze({civ_m01:[.894,.625,.511],civ_m05:[.933,.985,.878],civ_m09:[1.062,.92,.732],civ_work:[1.014,1.102,1.039],civ_f01:[.908,.678,.674],civ_f03:[1.112,.874,.689],civ_f07:[1.216,1.171,1.074],civ_med:[1.141,.874,.564]});
const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);n^=n>>>15;n=Math.imul(n,2246822519);n^=n>>>13;return n>>>0;};
// Garde-robe d'une personne : ses couleurs lui restent, mais elle alterne sweat et t-shirt d'un jour à l'autre.
export function gardeRobe(id,jour=0){
 const de=(o,sel)=>{const k=Object.keys(o);return k[hash(id+sel)%k.length];};
 return {tenue:(hash(id)+jour)%2?'sweat':'tshirt',sweat:de(SWEATS,'|sweat'),haut:de(HAUTS,'|haut'),bas:de(BAS,'|bas')};
}
export const jourDe=d=>Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);

export function createTenues({lite=humanLite(),renderer=null,charger=null,compact=lite}={}){
 const ROOT=new URL('./assets/tenues/',import.meta.url),astc=lite&&!!renderer?.isWebGLRenderer&&renderer.extensions.has('WEBGL_compressed_texture_astc');
 const modeles=new Map(),images=new Map(),matieres=new Map(),formes=new Map(),portees=new WeakMap();let perdu=false;
 const budget=compact?createAssetLimiter({limit:2}):null,charge=task=>budget?budget.run(task):Promise.resolve().then(task);
 const glb=charger??(async s=>{const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');return new GLTFLoader().loadAsync(new URL('tenues-'+s+(lite?'-lite':'')+'.glb',ROOT).href);});
 const modele=s=>{if(!modeles.has(s))modeles.set(s,charge(()=>glb(s)).then(g=>{
  const os=g.asset?.extras?.os??g.parser?.json?.asset?.extras?.os,p=new Map();g.scene.traverse(o=>{if(o.isMesh)p.set(o.name,o.geometry);});
  if(!os||p.size<9)throw Error('Tenues illisibles');return {os,p};
 }));return modeles.get(s);};
 function image(nom,couleur){
  if(!images.has(nom))images.set(nom,charge(async()=>{
   let t;if(charger)t=new T.DataTexture(new Uint8Array([200,200,200,255]),1,1);
   else if(astc)t=await compressee(T,nom,new URL('lite/',ROOT));
   else{t=await new T.TextureLoader().loadAsync(new URL((lite?'lite/':'')+nom+'.webp',ROOT).href);t.flipY=false;t.anisotropy=lite?2:6;}
   t.colorSpace=couleur?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;
  }));return images.get(nom);
 }
 async function matiere(piece,sexe,corps){
  const nom=IMAGE[piece]??piece,peau=nom==='peau',cle=peau?'peau|'+corps:nom;
  if(!matieres.has(cle))matieres.set(cle,(async()=>{
   if(peau){const m=new T.MeshStandardMaterial({name:'tenue_peau',map:await image('peau-'+(sexe==='f'?'f':'h'),true),roughness:.62,metalness:0});m.color.setRGB(...TEINTS[corps]??[1,1,1]);return m;}
   const [map,normalMap]=await Promise.all([image(nom,true),image(nom+'-n',false)]);
   const m=new T.MeshStandardMaterial({name:'tenue_'+nom,map,normalMap,roughness:.88,metalness:0,vertexColors:Object.hasOwn(NEUTRE,nom)});m.normalScale.set(1,-1);return m;
  })());return matieres.get(cle);
 }
 // Même maillage pour tous ; seule la couleur des sommets change d'une garde-robe à l'autre (le masque garde les chaussures et le t-shirt du dessous).
 function forme(m,sexe,piece,robe,os){
  const teinte=piece==='sweat'?robe.sweat:piece==='tee'?robe.haut:piece==='bas-civil'?robe.bas:'',cle=[sexe,piece,teinte].join('|');
  if(formes.has(cle))return formes.get(cle);
  const src=m.p.get(piece);if(!src)throw Error('Pièce absente : '+piece);
  if(!src.userData.rangee){                    // os du vêtement → os du corps
   const rang=m.os.map(n=>os.indexOf(n.replace(/ /g,'_')));if(rang.includes(-1))throw Error('Squelette différent');
   const a=src.attributes.skinIndex.array;for(let i=0;i<a.length;i++)a[i]=rang[a[i]];src.userData.rangee=true;
  }
  const g=new T.BufferGeometry();g.setIndex(src.index);for(const k of ['position','normal','uv','skinIndex','skinWeight'])g.setAttribute(k,src.attributes[k]);
  if(teinte){
   const c=(piece==='sweat'?SWEATS:piece==='tee'?HAUTS:BAS)[teinte].map(v=>v/NEUTRE[piece]),q=src.attributes._masque??src.attributes._MASQUE,n=src.attributes.position.count,a=new Float32Array(n*3);
   for(let i=0;i<n;i++){const k=q?q.getX(i):0;for(let j=0;j<3;j++)a[i*3+j]=c[j]*(1-k)+k;}
   g.setAttribute('color',new T.BufferAttribute(a,3));
  }
  g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.3);formes.set(cle,g);return g;
 }
 const reference=acteur=>{const e=portees.get(acteur);if(e)return e;const d={tete:null,corps:[],pieces:[],tenue:null,demande:null};
  acteur.root.traverse(o=>{if(!o.isSkinnedMesh)return;const n=o.material?.name||'';if(/_head$/i.test(n))d.tete=o;else if(/_(body|tools|helmet)$/i.test(n)||/^civ_work_opacity$/i.test(n))d.corps.push(o);});portees.set(acteur,d);return d;};
 // Habille l'acteur. Le changement se fait d'un coup, une fois toutes les pièces prêtes : jamais à moitié vêtu.
 async function habiller(acteur,tenue,robe){
  const def=TENUES[tenue];if(!def)throw Error('Tenue inconnue : '+tenue);
  const d=reference(acteur),cle=tenue+'|'+(def.service?'':robe.sweat+robe.haut+robe.bas);if(d.demande===cle)return d.promesse;d.demande=cle;
  return d.promesse=(async()=>{
   if(!d.tete)return false;const sexe=HUMAN_BODIES[acteur.id]?.sex==='f'?'f':'h',m=await modele(sexe),mats=await Promise.all(def.pieces.map(p=>matiere(p,sexe,acteur.id)));
   if(perdu||d.demande!==cle)return false;
   const os=d.tete.skeleton.bones.map(b=>b.name),neuves=def.pieces.map((p,i)=>{
    const o=new T.SkinnedMesh(forme(m,sexe,p,robe,os),mats[i]);o.name='Tenue · '+p;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;
    o.position.copy(d.tete.position);o.quaternion.copy(d.tete.quaternion);o.scale.copy(d.tete.scale);o.bind(d.tete.skeleton,d.tete.bindMatrix);o.layers.mask=d.tete.layers.mask||1;return o;});
   for(const o of d.pieces)o.removeFromParent();for(const o of d.corps)o.visible=false;for(const o of neuves)d.tete.parent.add(o);
   d.pieces=neuves;d.tenue=tenue;return true;
  })().catch(e=>{d.demande=null;throw e;});
 }
 return {habiller,porte:a=>portees.get(a)?.tenue??null,precharger:(sexes=['h','f'])=>Promise.all(sexes.map(modele)),
  stats:()=>({lite,astc,images:images.size,formes:formes.size,matieres:matieres.size,loadBudget:budget?.stats()??null}),
  dispose(){perdu=true;budget?.close();for(const g of formes.values())g.dispose();for(const p of matieres.values())p.then(m=>m.dispose(),()=>{});for(const p of images.values())p.then(t=>t.dispose(),()=>{});for(const p of modeles.values())p.then(m=>m.p.forEach(g=>g.dispose()),()=>{});formes.clear();matieres.clear();images.clear();modeles.clear();}};
}
