import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {readZone,lireZone,cielTelephone} from '../dist/m18-rendu.js';
import {lecteur,decoupe,morceau} from '../dist/decor-compact.js';
import {impactsRapides} from '../dist/m01-impacts.js';
import {createGraphicsRecovery,arretBrutal} from '../dist/graphics-recovery.js';
import {createLightBudget} from '../dist/light-budget.js';

const D=d=>new URL('../dist/assets/'+d+'/',import.meta.url);
const ouvrir=(d,nom)=>{const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D(d))));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;

test('le format compact du jeu redonne exactement les sommets lus en flottants',()=>{
 for(const [d,nom] of [['m01','cour'],['m01','serre'],['m18','coeur'],['creuset','fonderie']]){
  const b=ouvrir(d,nom),a=readZone(b),c=lireZone(b),v=new T.Vector3();assert.equal(a.groups.length,c.groups.length);
  a.groups.forEach((g,k)=>{
   const q=c.groups[k],lire=lecteur({attributes:{position:{array:q.arrays.position}},userData:{pw:c.pw}}),pas=Math.max(1,Math.floor(g.nv/300));
   for(let i=0;i<g.nv;i+=pas){
    lire(i,v);for(const [j,n] of ['x','y','z'].entries())assert.ok(Math.abs(v[n]-g.arrays.position[i*3+j])<2e-4,`${d}/${nom} position`);
    for(let j=0;j<3;j++)assert.ok(Math.abs(lin(q.arrays.teinte[i*4+j]/255)-g.arrays.color[i*3+j])<1e-6);
    // Projection de la matière : la carte graphique recalcule la même coordonnée depuis l'axe.
    if(!q.arrays.uv){const axe=q.arrays.teinte[i*4+3];assert.ok(Math.abs((axe===0?v.z:v.x)-g.arrays.uv[i*2])<2e-4);assert.ok(Math.abs((axe===1?v.z:v.y)-g.arrays.uv[i*2+1])<2e-4);}
    if(g.arrays.uv1)assert.ok(Math.abs(q.arrays.uv1[i*2]/65535-g.arrays.uv1[i*2])<1e-6);
   }
   // Aucun triangle perdu, aucun ajouté, et le sens des faces est gardé.
   const cle=ids=>{const s=new Map();for(let t=0;t<ids.length;t+=3){const n=ids[t]+','+ids[t+1]+','+ids[t+2];s.set(n,(s.get(n)||0)+1);}return s;};
   const tous=cle(g.index),coupes=new Map();for(const m of q.morceaux)for(const [n,x] of cle(m))coupes.set(n,(coupes.get(n)||0)+x);
   assert.equal(coupes.size,tous.size);for(const [n,x] of tous)assert.equal(coupes.get(n),x);
  });
 }
});

test('un gros maillage est partagé en morceaux voisins, chacun avec son propre volume',()=>{
 const h=lireZone(ouvrir('m01','rue')),gros=h.groups.filter(g=>g.ni/3>12000&&!g.part);assert.ok(gros.length);
 for(const g of gros){
  assert.ok(g.morceaux.length>1);const attributs={position:new T.BufferAttribute(g.arrays.position,4,true)};
  for(const m of g.morceaux){
   const geo=morceau(T,attributs,m,h.pw),lire=lecteur(geo),v=new T.Vector3(),b=geo.boundingBox.clone().expandByScalar(1e-3);
   for(let i=0;i<m.length;i+=Math.max(1,Math.floor(m.length/200)))assert.ok(b.containsPoint(lire(m[i],v)));
   assert.equal(geo.attributes.position,attributs.position,'sommets partagés');
  }
 }
 assert.deepEqual(decoupe(new Uint16Array(12),Uint16Array.of(0,1,2),{lo:[0,0,0],pas:[1,1,1]}).map(m=>[...m]),[[0,1,2]]);
});

test('une balle touche le même point que le lancer de rayon complet de three.js',()=>{
 const brut=ouvrir('m01','hangar'),h=lireZone(brut),f=readZone(brut),compacts=new T.Group(),pleins=new T.Group();let tirs=0,touches=0;
 h.groups.forEach((g,k)=>{
  if(g.t==='feuille'||g.t==='image')return;const attributs={position:new T.BufferAttribute(g.arrays.position,4,true)};
  for(const m of g.morceaux){const o=new T.Mesh(morceau(T,attributs,m,h.pw),new T.MeshBasicMaterial());o.name='hangar '+k;impactsRapides(T,o);compacts.add(o);}
  const p=new T.BufferGeometry();p.setAttribute('position',new T.BufferAttribute(f.groups[k].arrays.position,3));p.setIndex(new T.BufferAttribute(f.groups[k].index,1));pleins.add(new T.Mesh(p,new T.MeshBasicMaterial()));
 });
 const c=new T.Raycaster();let g=7;const rnd=()=>(g=(g*48271)%2147483647)/2147483647;
 for(let i=0;i<60;i++){
  c.set(new T.Vector3(-9+rnd()*18,.6+rnd()*2.4,-14-rnd()*18),new T.Vector3(rnd()-.5,(rnd()-.5)*.5,rnd()-.5).normalize());c.far=60;
  const a=c.intersectObject(compacts,true)[0],b=c.intersectObject(pleins,true)[0];tirs++;if(!b){assert.ok(!a);continue;}
  touches++;assert.ok(a,'impact perdu');assert.ok(Math.abs(a.distance-b.distance)<2e-3,`${a.distance} / ${b.distance}`);
 }
 assert.ok(touches>tirs*.8);
});

test('sur téléphone, chaque texture de décor a sa version compressée, lisible et complète',()=>{
 for(const d of ['m01','m18','creuset']){
  const liste=JSON.parse(readFileSync(new URL('textures-iphone.json',D(d)),'utf8')),noms=readdirSync(D(d));
  for(const n of noms.filter(n=>n.endsWith('-lm-m.webp')))assert.ok(noms.includes(n.replace('.webp','.pwt.gz')),`${d}/${n}`);
  for(const n of noms.filter(n=>/^mat-.*-c-m\.webp$/.test(n)))assert.ok(noms.some(q=>q.startsWith(n.slice(0,-9))&&q.endsWith('.pwt.gz')),`${d}/${n}`);
  let carte=0;
  for(const n of noms.filter(n=>n.endsWith('.pwt.gz'))){
   const b=gunzipSync(readFileSync(new URL(n,D(d))));assert.equal(b.toString('latin1',0,4),'PWT1');
   const w=b.readUInt16LE(4),h=b.readUInt16LE(6),bloc=b[8],mips=b[9];let taille=12;
   for(let i=0;i<mips;i++)taille+=Math.ceil(Math.max(1,w>>i)/bloc)*Math.ceil(Math.max(1,h>>i)/bloc)*16;
   assert.equal(b.length,taille,`${d}/${n}`);carte+=b.length;
  }
  assert.ok(Object.keys(liste).length>0);
  // Tout le décor d'un chapitre tient dans 45 Mo de mémoire graphique ; il en prenait plus de 150.
  assert.ok(carte<45e6,`${d} : ${(carte/1e6).toFixed(1)} Mo`);
 }
});

const magasin=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m};};
const page=()=>{const e={},doc={hidden:false,addEventListener:(n,f)=>{e[n]=f;},removeEventListener:n=>{delete e[n];}};
 const f={document:doc,e,partis:[],addEventListener:(n,g)=>{e[n]=g;},location:{href:'https://jeu.test/niveau1bis.html?official=1&resume=0&restart=level',reload:()=>f.partis.push('reload'),replace:u=>f.partis.push(u)}};return f;};

test('un arrêt brutal est reconnu au lancement suivant, une sortie normale non',()=>{
 let t=1e12;const store=magasin(),session=magasin(),creer=()=>createGraphicsRecovery({page:'m01',store,session,fenetre:page(),maintenant:()=>t});
 const a=creer();assert.equal(a.economie,false);a.ouvrir('cour');t+=5000;a.battre('hangar');
 t+=20000;const b=creer();assert.equal(b.chute,true);assert.equal(b.avant.zone,'hangar');assert.equal(b.economie,true);
 b.ouvrir('cour');b.fermer();t+=1000;const c=creer();assert.equal(c.chute,false,'sortie par le menu');assert.equal(c.economie,true,'allégé gardé trois jours');
 t+=4*864e5;assert.equal(creer().economie,false,'la qualité normale est essayée à nouveau');
 assert.equal(arretBrutal({actif:true,page:'m02',vu:t},'m01',t),false);
});

test('une perte d’affichage relance la mission à sa sauvegarde, deux fois au plus',()=>{
 let t=1e12;const store=magasin(),session=magasin();let sauvees=0,echecs=0;
 for(let i=0;i<3;i++){
  const f=page(),r=createGraphicsRecovery({page:'m01',store,session,fenetre:f,maintenant:()=>t}),canvas={addEventListener:(n,g)=>{canvas[n]=g;}};
  r.surveiller(canvas,{sauver:()=>sauvees++,echec:()=>echecs++});r.ouvrir('cour');canvas.webglcontextlost({preventDefault(){}});
  if(i<2)assert.deepEqual(f.partis,['https://jeu.test/niveau1bis.html?official=1'],'jamais depuis le début');else assert.deepEqual(f.partis,[]);t+=1000;
 }
 assert.equal(sauvees,3);assert.equal(echecs,1);
 assert.equal(createGraphicsRecovery({page:'m01',store,session,fenetre:page(),maintenant:()=>t}).economie,true);
});

test('le nombre de lampes vues par les programmes ne change plus quand une lampe apparaît ou disparaît',()=>{
 const scene=new T.Scene(),arme=new T.Group(),decor=new T.Group();for(let i=0;i<3;i++)arme.add(new T.PointLight());scene.add(arme,decor);
 const b=createLightBudget(T,scene,{point:4,spot:1,ignorer:[decor]});
 const vues=()=>{b.tenir();const n={p:0,s:0};scene.traverseVisible(o=>{if(o.isPointLight)n.p++;if(o.isSpotLight)n.s++;});return n;};
 assert.deepEqual(vues(),{p:4,s:1});arme.visible=false;assert.deepEqual(vues(),{p:4,s:1});arme.visible=true;
 const lampe=new T.SpotLight();scene.add(lampe);assert.deepEqual(vues(),{p:4,s:1});scene.remove(lampe);assert.deepEqual(vues(),{p:4,s:1});
 for(const f of ['m01bis-play','m01-creuset-play','niveau18'])assert.match(readFileSync(new URL('../dist/'+f+'.js',import.meta.url),'utf8'),/lampes\??\.tenir\(\)/,f);
});

test('chaque ciel demandé par un niveau existe pour l’ordinateur et pour le téléphone',()=>{
 const appels=[['m01','m01-decor.js'],['m02','m02-decor.js'],['m18','m18-decor.js'],['epilogue','epilogue-actes.js'],['epilogue','m20-first-morning.js']];
 for(const [dossier,fichier] of appels){
  const source=readFileSync(new URL('../dist/'+fichier,import.meta.url),'utf8');assert.match(source,/poserCiel\(/,fichier);
  const noms=new Set([...source.matchAll(/'(ciel(?:-[a-z0-9]+)?)'/g)].map(m=>m[1]));assert.ok(noms.size,fichier);
  for(const nom of noms){assert.ok(existsSync(new URL(nom+'.webp',D(dossier))),`${fichier} : ${nom}.webp`);assert.ok(existsSync(new URL(cielTelephone(nom)+'.pwt.gz',D(dossier))),`${fichier} : ${cielTelephone(nom)}.pwt.gz`);}
 }
});
