import test from 'node:test';import assert from 'node:assert/strict';
import {allege,morceau,resserre} from '../dist/decor-compact.js';
import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.core.min.js';
import {geometrieCoupee,horsBoite,viderPieces} from '../dist/planque-coupe.js';
import {PLANQUE_ZONES,planqueVisibles,planqueZoneAt,rangerPlafond} from '../dist/planque-decor.js';

const aire=(g,m=new T.Matrix4())=>{const p=g.attributes.position,i=g.index,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();let s=0;for(let t=0;t<(i?i.count:p.count);t+=3){const k=[0,1,2].map(j=>i?i.getX(t+j):t+j);a.fromBufferAttribute(p,k[0]).applyMatrix4(m);b.fromBufferAttribute(p,k[1]).applyMatrix4(m);c.fromBufferAttribute(p,k[2]).applyMatrix4(m);s+=b.sub(a).cross(c.sub(a)).length()/2;}return s;};

test('un grand sol est découpé net au bord de la pièce refaite',()=>{
 const g=new T.PlaneGeometry(20,20).rotateX(-Math.PI/2),r=geometrieCoupee(T,g,new T.Matrix4(),[[-3,-1,-2,3,1,2]]);
 assert.ok(Math.abs(aire(r)-(400-24))<.01,'surface restante '+aire(r));
 assert.ok(r.attributes.uv&&r.attributes.normal,'textures et normales conservées');
 const p=r.attributes.position,q=r.index;for(let t=0;t<q.count;t+=3){const x=[0,1,2].reduce((s,j)=>s+p.getX(q.getX(t+j)),0)/3,z=[0,1,2].reduce((s,j)=>s+p.getZ(q.getX(t+j)),0)/3;assert.ok(!(Math.abs(x)<2.99&&Math.abs(z)<1.99),'rien ne reste dans la pièce');}
});
test('hors de la pièce rien ne change, dedans tout part',()=>{
 const g=new T.BoxGeometry(1,1,1);
 assert.equal(geometrieCoupee(T,g,new T.Matrix4().makeTranslation(9,0,0),[[-3,-3,-3,3,3,3]]),null);
 assert.equal(geometrieCoupee(T,g,new T.Matrix4(),[[-3,-3,-3,3,3,3]]),false);
 assert.equal(horsBoite([[0,0,0],[1,0,0],[0,0,1]].map((p,i)=>({p,w:[+(i===0),+(i===1),+(i===2)]})),[-2,-2,-2,2,2,2]).length,0);
});
test('un mur de façade à cheval garde sa face extérieure, les objets vivants restent entiers',()=>{
 const racine=new T.Group(),mur=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial(),2),m=new T.Matrix4();
 mur.setMatrixAt(0,m.makeScale(4,3,.28).setPosition(0,1.5,3));mur.setMatrixAt(1,m.makeScale(1,1,1).setPosition(0,1,0));racine.add(mur);
 const porte=new T.Mesh(new T.BoxGeometry(1,2,.1),new T.MeshStandardMaterial());porte.name='Portes coulissantes en verre dépoli';racine.add(porte);
 const bilan=viderPieces(T,racine,[[-3,-1,-3,3,4,3]]);
 assert.equal(mur.count,0);assert.equal(bilan.instances,2);assert.ok(porte.parent===racine);
 const bord=mur.children[0];assert.ok(bord,'le mur est découpé, pas supprimé');bord.geometry.computeBoundingBox();
 assert.ok(bord.geometry.boundingBox.min.z>=3-1e-3&&Math.abs(bord.geometry.boundingBox.max.z-3.14)<1e-3);
});
test('chaque pièce est vue de l’intérieur, et de dehors seulement par une porte ouverte ou une vitrine',()=>{
 for(const z of PLANQUE_ZONES){const b=z.boite,c=[(b[0]+b[3])/2,b[1]+.2,(b[2]+b[5])/2];assert.equal(planqueZoneAt(...c),z.id);assert.ok(planqueVisibles(...c,()=>false).has(z.id));}
 assert.equal(planqueZoneAt(0,0,14),'rue');assert.equal(planqueZoneAt(0,-4.6,24),'cour');assert.equal(planqueZoneAt(18,-4.6,22),'refectoire');assert.equal(planqueZoneAt(0,-9.2,24),'armes');assert.equal(planqueZoneAt(0,-9.2,37),'couloir');assert.equal(planqueZoneAt(23.5,-9.2,24),'quai');assert.equal(planqueZoneAt(23,-9.2,47),'couloir');
 assert.equal(planqueZoneAt(22,7,22),'coursives');assert.equal(planqueZoneAt(-15,0,32),'terrasse');assert.equal(planqueZoneAt(-15,-4.6,32),'repos');
 // Les extérieurs se voient de partout, sauf d'une pièce fermée ; leurs volumes d'effacement ne mordent sur aucune pièce habitée.
 for(const id of ['rue','coursives','terrasse','cour']){assert.ok(planqueVisibles(0,-4.6,24,()=>false).has(id),id);assert.ok(!planqueVisibles(0,0,0,()=>false).has(id),id);}
 for(const e of PLANQUE_ZONES.filter(z=>z.dehors))for(const v of e.vide)for(const q of PLANQUE_ZONES.filter(z=>!z.dehors)){const b=q.boite,k=[0,1,2].map(a=>Math.min(v[a+3],b[a+3])-Math.max(v[a],b[a]));assert.ok(Math.min(...k)<=.26,`${e.id} mord sur ${q.id} : ${k}`);}
 const rue=planqueVisibles(0,0,14,()=>false);for(const id of ['command','clinique','biblio'])assert.ok(rue.has(id),id);assert.ok(!rue.has('centre'));
 assert.ok(planqueVisibles(0,0,14,()=>true).has('centre'));
 // Niveau technique : couloir et caverne toujours, les salles par leur porte, la cour seulement depuis le grand escalier.
 const bas=planqueVisibles(0,-9.2,36,()=>false);assert.deepEqual([...bas].sort(),['couloir','grotte']);
 assert.ok(planqueVisibles(0,-9.2,36,id=>id==='aegis-armory').has('armes'));assert.ok(!planqueVisibles(0,-9.2,36,id=>id==='aegis-armory').has('quai'));
 assert.ok(planqueVisibles(22,-9.2,47,()=>false).has('cour'));assert.ok(planqueVisibles(22,-4.6,38,()=>false).has('couloir'));assert.ok(!planqueVisibles(0,-4.6,24,()=>true).has('couloir'));
 assert.deepEqual([...planqueVisibles(-7,-9.2,28,()=>false)],['armes']);
 assert.ok(planqueVisibles(0,0,0,id=>id==='gym').has('ouest'));
});
// Téléphone : même décor, moins de sommets.
const cran=1/1000,pwTest={lo:[0,0,0],pas:[cran,cran,cran]};
function piece(...faces){                          // faces : [quatre points en mètres, normale]
 const p=[],n=[],i=[];for(const [q,no] of faces){const d=p.length/4;for(const v of q){p.push(...v.map(x=>Math.round(x/cran)),65535);n.push(...no.map(x=>Math.round(x*127)),0);}i.push(d,d+1,d+2,d,d+2,d+3);}
 return {position:Uint16Array.from(p),normal:Int8Array.from(n),index:Uint16Array.from(i)};
}
test('de loin, un chanfrein s’efface, une face, une barre et un câble restent',()=>{
 const r=Math.SQRT1_2,face=[[[1,1,1.004],[2,1,1.004],[2,2,1.004],[1,2,1.004]],[0,0,1]],chanfrein=[[[1,2,1.004],[2,2,1.004],[2,2.004,1],[1,2.004,1]],[0,r,r]],barre=[[[3,1,1],[3.02,1,1],[3.02,2.5,1],[3,2.5,1]],[0,0,1]];
 const {position,normal,index}=piece(face,chanfrein,barre),leger=allege(position,normal,pwTest,{maille:.035})(index),vus=new Set(leger);
 assert.ok([0,1,2,3].filter(k=>vus.has(k)).length>=3,'face');assert.ok([8,9,10,11].every(k=>vus.has(k)),'barre de 2 cm');
 assert.ok(leger.length<index.length,'chanfrein');for(let t=0;t<leger.length;t+=3)assert.equal(new Set(leger.slice(t,t+3)).size,3);
});
test('resserrer ne garde que les sommets utiles, à la même place',()=>{
 const {position,normal}=piece([[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[0,0,1]],[[[5,0,0],[6,0,0],[6,1,0],[5,1,0]],[0,0,1]]),morceaux=[Uint32Array.of(4,5,6),Uint32Array.of(4,6,7)];
 const r=resserre({position,normal},morceaux,8);assert.equal(r.attributs.position.length,16);assert.ok(r.morceaux.every(m=>m instanceof Uint16Array));
 morceaux.forEach((m,k)=>m.forEach((i,j)=>{for(let c=0;c<4;c++)assert.equal(r.attributs.position[r.morceaux[k][j]*4+c],position[i*4+c]);}));
});
test('chaque affiche et chaque lumière a sa version compressée pour téléphone, faite à partir de l’image livrée',()=>{
 for(const d of ['planque','m01','m02','m18','creuset']){
  const dossier=new URL(`../dist/assets/${d}/`,import.meta.url),L=readdirSync(dossier),cles=JSON.parse(readFileSync(new URL('textures-iphone.json',dossier)));
  for(const f of L.filter(f=>/^img-.*\.webp$|-lm-m\.webp$/.test(f))){const n=f.slice(0,-5);assert.ok(L.includes(n+'.pwt.gz'),`${d}/${n}`);assert.equal(cles[n],createHash('sha256').update(readFileSync(new URL(f,dossier))).update("[('bloc', 5)]").digest('hex').slice(0,16),`${d}/${n} : relancer textures_iphone.py`);}
  for(const f of L.filter(f=>/-env\.webp$/.test(f)))assert.ok(L.includes(f.slice(0,-5)+'-m.pwt.gz'),`${d}/${f}`);
 }
});
test('vue de plan : le plafond part et le sol reste, même sous le niveau zéro',()=>{
 const pw={lo:[0,-5,0],pas:[.01,.01,.01]},p=[];for(const y of [0,450])for(const [x,z] of [[0,0],[100,0],[100,100],[0,100]])p.push(x,y,z,65535);
 const g=morceau(T,{position:new T.BufferAttribute(Uint16Array.from(p),4,true)},Uint16Array.of(4,5,6,4,6,7,0,1,2,0,2,3),pw),m=new T.Mesh(g);
 rangerPlafond(m,-1.6);assert.equal(m.userData.planqueBas,6);assert.deepEqual([...g.index.array.slice(0,6)],[0,1,2,0,2,3]);
});
