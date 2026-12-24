import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {PILES,fusionnable,fusionner} from '../dist/decor-fusion.js';
import {readZone,lireZone} from '../dist/m18-rendu.js';
import {PLANQUE_ZONES,planqueZoneAt} from '../dist/planque-decor.js';
import {lireVisibilite,createVisibles} from '../dist/decor-visible.js';
import {reunirRestes} from '../dist/planque-coupe.js';
const D=new URL('../dist/assets/',import.meta.url),lire=u=>{const b=gunzipSync(readFileSync(new URL(u,D)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
const page=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
const ZONES=[...new Set(PLANQUE_ZONES.map(z=>z.id))],zone=n=>readZone(lire(`planque/${n}.bin.gz`)),compacte=n=>lireZone(lire(`planque/${n}.bin.gz`));
const visible=()=>lireVisibilite(lire('planque/visible.bin.gz'));

test('chaque matière photographiée de la planque a sa place dans la pile du téléphone',()=>{
 const sans=new Set();for(const id of ZONES)for(const g of zone(id).groups)if(fusionnable(g)){const r=g.role==='peint'?'metal':g.role;if(!PILES.planque.includes(r))sans.add(r);}
 const photos=/TILE\s*=\s*(?:Object\.freeze\()?\{([^}]*)\}/.exec(readFileSync(new URL('../dist/m18-rendu.js',import.meta.url),'utf8'))[1];
 for(const r of sans)assert.ok(!new RegExp(`(^|[,\\s])${r}\\s*:`).test(photos),'matière oubliée dans la pile : '+r);
 for(const r of PILES.planque)assert.ok(new RegExp(`(^|[,\\s])${r}\\s*:`).test(photos),'matière sans photographie : '+r);
});
test('la fusion garde les surfaces planes au triangle près et chaque sommet connaît sa matière',{timeout:60000},()=>{
 for(const id of ['centre','cour','refectoire']){
  const h=compacte(id),G=h.groups.filter(fusionnable),cle=g=>[g.role,g.r,g.m,g.t].join();assert.ok(h.pw&&G.length>12,'zone '+id);
  const plans=G.filter(g=>g.t==='plan').reduce((s,g)=>s+g.morceaux.reduce((t,m)=>t+m.length,0),0),lots=fusionner(G,h.pw,g=>[cle(g).length,...cle(g)].map((v,i)=>i?String(v).charCodeAt(0):v));
  assert.equal(lots.filter(l=>l.t==='plan').reduce((s,l)=>s+l.morceaux.reduce((t,m)=>t+m.index.length,0),0),plans,'triangles plans de '+id);
  const parts=new Set(G.map(g=>g.t+'|'+(g.part||'')));assert.equal(lots.length,parts.size,'un lot par nature et par pièce mobile');
  for(const l of lots)for(const m of l.morceaux){assert.ok(m.index instanceof Uint16Array,'index courts');const w=m.attributs.teinte;for(let i=3;i<w.length;i+=4)assert.ok(w[i]>>2<l.fiches.length&&(w[i]&3)<3,'numéro de matière');}
 }
});
test('on voit toujours la pièce où l’on se tient, et presque rien au travers des murs',()=>{
 const v=visible();assert.ok(v.vues>2500&&v.utiles>1500);let points=0,vides=0;
 for(const [i,z] of PLANQUE_ZONES.entries()){if(z.id==='grotte')continue;const q=z.boite;   // la voûte de la grotte ne se visite pas
  for(let x=q[0]+1;x<q[3];x+=1.7)for(let k=q[2]+1;k<q[5];k+=1.7){const y=q[1]+1.6;if(PLANQUE_ZONES.findIndex(o=>o.id===planqueZoneAt(x,y,k))!==i)continue;points++;
   const c=v.depuis(x,y,k,i);if(c===null){vides++;continue;}
   assert.ok(v.vu(c,v.casesBoite({x:x-.4,y:y-.4,z:k-.4},{x:x+.4,y:y+.4,z:k+.4})),`${z.id} : on ne se voit pas en ${x.toFixed(1)},${k.toFixed(1)}`);}
 }
 assert.ok(points>1500&&vides<points*.01,`${vides} points sans calcul sur ${points}`);
 // Du salon, porte ouverte ou non, on ne voit ni le réfectoire, ni la salle de repos, ni le niveau du quai.
 const salon=v.depuis(0,1.6,0,PLANQUE_ZONES.findIndex(z=>z.id==='centre')),coeur=id=>{const q=PLANQUE_ZONES.find(z=>z.id===id).boite,c=[(q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2];return v.casesBoite({x:c[0]-.5,y:c[1]-.5,z:c[2]-.5},{x:c[0]+.5,y:c[1]+.5,z:c[2]+.5});};
 for(const id of ['refectoire','repos','quai','armes','couloir','terrasse'])assert.equal(v.vu(salon,coeur(id)),false,'depuis le salon : '+id);
});
test('un objet caché quitte la caméra sans que le jeu perde la main dessus',()=>{
 const donnees={depuis:x=>x<0?0:1,vu:(vue,cases)=>[...cases].includes(vue),casesBoite:m=>new Set([m.x<0?0:1]),casesMorceau:()=>new Set([0])};
 const V=createVisibles(T,donnees,{pieceAt:()=>0}),mesh=x=>{const m=new T.Mesh(new T.BoxGeometry(.2,.2,.2),new T.MeshBasicMaterial());m.position.x=x;m.updateMatrixWorld(true);return m;};
 const a=mesh(-5),b=mesh(5),cam=new T.PerspectiveCamera();V.objet(a);V.objet(b);a.visible=false;
 cam.position.set(-3,1,0);cam.updateMatrixWorld(true);V.suivre(cam,null);assert.equal(a.layers.mask,1);assert.equal(b.layers.mask,0);assert.equal(b.visible,true);assert.equal(a.visible,false,'le jeu décide toujours');
 cam.position.set(3,1,0);cam.updateMatrixWorld(true);V.suivre(cam,null);assert.equal(a.layers.mask,0);assert.equal(b.layers.mask,1);V.tout();assert.equal(a.layers.mask,1);assert.equal(b.layers.mask,1);
});
test('les restes de l’ancien décor sont réunis sans changer de place ni de couleur',()=>{
 const r=new T.Group(),mat=new T.MeshStandardMaterial({color:0x336699,roughness:.7});r.position.set(2,0,-1);
 for(let i=0;i<4;i++){const m=new T.Mesh(new T.BoxGeometry(1,1,1),i<2?mat:mat.clone());if(i>1)m.material.color.set(0x992211);m.name='AEGIS / architecture et mobilier';m.position.set(i*3,1,0);r.add(m);}
 const autre=new T.Mesh(new T.BoxGeometry(),mat);autre.name='porte';r.add(autre);const avant=new T.Box3().setFromObject(r);
 const n=reunirRestes(T,r);assert.deepEqual(n,{avant:4,apres:1});assert.equal(r.children.length,2);assert.ok(r.children.includes(autre));
 const m=r.children.find(o=>o!==autre),apres=new T.Box3().setFromObject(r);assert.equal(m.geometry.index.count,144);assert.ok(avant.min.distanceTo(apres.min)<1e-5&&avant.max.distanceTo(apres.max)<1e-5);
 const c=new T.Color().fromBufferAttribute(m.geometry.attributes.color,0),d=new T.Color().fromBufferAttribute(m.geometry.attributes.color,60);assert.equal(c.getHex(),0x336699);assert.equal(d.getHex(),0x992211);
});
test('la planque prépare tout avant la première image et garde un nombre de lampes constant',()=>{
 const i=s=>{const k=page.indexOf(s);assert.ok(k>0,s);return k;};
 assert.ok(i('refugeLampes=createLightBudget')<i('decor.prechauffer({camera'));assert.ok(i('decor.prechauffer({camera')<i('decor.prechaufferVivant({camera'));assert.ok(page.includes('refugeLampes?.tenir()'));assert.ok(/await decor\.voir\(\)/.test(page));
});
test('les chaises font face à leur table : terrasse du réfectoire et table de lecture',()=>{
 // Le dossier est la seule partie d'une chaise au-dessus de 0,60 m : il doit être du côté opposé à la table.
 const hauts=(h,x,z,y0,y1,r)=>{let sx=0,sz=0,n=0;for(const g of h.groups){if(g.t!=='detail'&&g.t!=='plan')continue;const p=g.arrays.position,L=h.pw,q=L&&p instanceof Uint16Array?(i,a)=>L.lo[a]+p[i+a]*L.pas[a]:(i,a)=>p[i+a],pas=p instanceof Uint16Array?4:3;
  for(let i=0;i<p.length;i+=pas){const X=q(i,0),Y=q(i,1),Z=q(i,2);if(Y>y0&&Y<y1&&Math.abs(X-x)<r&&Math.abs(Z-z)<r){sx+=X-x;sz+=Z-z;n++;}}}return n?{x:sx/n,z:sz/n,n}:null;};
 const cour=zone('cour');let vues=0;
 for(const [x,z] of [[13,33.6],[16.2,34.6],[22.6,33.9],[24.2,31.9]])for(let i=0;i<3;i++){const a=i*2.09+x,c=Math.cos(a),s=Math.sin(a),d=hauts(cour,x+.72*c,z+.72*s,-4.6+.62,-4.6+.95,.33);assert.ok(d,'chaise absente');vues++;assert.ok(d.x*c+d.z*s>.08,`chaise ${x},${z} n° ${i} : dossier contre la table`);}
 assert.equal(vues,12);const biblio=zone('biblio');for(const x of [14.27,15.73]){const d=hauts(biblio,x,20.81,.62,.95,.3);assert.ok(d&&d.z<-.08,'chaise de lecture '+x);}
});
test('un meuble recoupé garde une sphère englobante : la caméra des secteurs la lit à chaque image',async()=>{
 const {viderPieces}=await import('../dist/planque-coupe.js');
 const racine=new T.Group(),mur=new T.Mesh(new T.BoxGeometry(6,1,1,12,2,2),new T.MeshBasicMaterial());racine.add(mur);mur.geometry.boundingSphere=null;
 const bilan=viderPieces(T,racine,[[-9,-2,-2,0,2,2]]);
 assert.equal(bilan.coupes,1);assert.ok(mur.geometry.index.count>0);assert.ok(mur.geometry.boundingSphere?.radius>1&&mur.geometry.boundingSphere.radius<4);
 // Secteur vidé, sans index ni sphère : la caméra passe au suivant au lieu d'arrêter l'ouverture de la planque.
 const art=readFileSync(new URL('../dist/hideout-art.js',import.meta.url),'utf8');
 assert.match(art,/if\(mesh\.parent!==group\|\|!g\.index\)continue;\s*if\(!g\.boundingSphere\)g\.computeBoundingSphere\(\);/);
});
