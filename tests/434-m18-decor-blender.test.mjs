import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readZone,bakedLights} from '../dist/m18-rendu.js';
import {M18_ZONES,m18ZoneAt,PORTE,porteOuverture,porteRecul} from '../dist/m18-decor.js';
import * as L from '../dist/m18bis-campaign-layout.js';

const D=new URL('../dist/assets/m18/',import.meta.url);
const noms=[...M18_ZONES.map(z=>z.id),'porte'],zones=new Map();
for(const nom of noms){const b=gunzipSync(readFileSync(new URL(nom+'.bin.gz',D)));zones.set(nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)));}

test('chaque zone du chapitre 18 est lisible, bornée et livrée avec sa lumière et ses reflets',()=>{
 let total=0;
 for(const [nom,h] of zones){
  for(const f of ['-lm.webp','-lm-m.webp','-env.webp'])assert.ok(statSync(new URL(nom+f,D)).size>1000,nom+f);
  assert.ok(h.groups.length&&h.groups.length<=60,`${nom} : ${h.groups.length} appels de dessin`);
  for(const g of h.groups){
   const {position,normal,uv1,color}=g.arrays;assert.equal(position.length,g.nv*3);assert.equal(normal.length,g.nv*3);assert.equal(color.length,g.nv*3);
   assert.ok(g.index.every(i=>i<g.nv),nom+' : indices');assert.ok(position.every(Number.isFinite),nom+' : positions');
   if(g.t==='plan')assert.ok(uv1.every(v=>v>=0&&v<=1),nom+' : lightmap');
   if(g.t==='image')assert.ok(existsSync(new URL(`img-${g.img}.webp`,D)),`img-${g.img}`);
   if((g.t==='plan'||g.t==='detail')&&!['peint','vitre'].includes(g.role))assert.ok(existsSync(new URL(`mat-${g.role}-c.webp`,D)),`${nom} : matière ${g.role}`);
   total+=g.ni/3;
  }
 }
 assert.ok(total<1_100_000,`${total} triangles`);
});

// Triangles fixes rangés par case d'un mètre, pour interroger le sol et le passage du joueur.
const cases=new Map();
for(const [nom,h] of zones)if(nom!=='porte')for(const g of h.groups){
 if(g.t==='verre'||g.t==='image'||g.role==='feuille')continue;const p=g.arrays.position,i=g.index;
 for(let t=0;t<i.length;t+=3){
  const v=[0,1,2].map(k=>[p[i[t+k]*3],p[i[t+k]*3+1],p[i[t+k]*3+2]]),lo=k=>Math.min(v[0][k],v[1][k],v[2][k]),hi=k=>Math.max(v[0][k],v[1][k],v[2][k]);
  if(lo(1)>8)continue;
  for(let x=Math.floor(lo(0));x<=hi(0);x++)for(let z=Math.floor(lo(2));z<=hi(2);z++){if(x<-14||x>24)continue;const c=x+','+z;if(!cases.has(c))cases.set(c,[]);cases.get(c).push(v);}
 }
}
function colonne(x,z){
 const out=[];for(const [a,b,c] of cases.get(Math.floor(x)+','+Math.floor(z))||[]){
  const d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)continue;
  const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,w=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;
  if(u>=-1e-4&&w>=-1e-4&&u+w<=1.0001)out.push(u*a[1]+w*b[1]+(1-u-w)*c[1]);
 }
 return out;
}
const route=[];
for(let i=1;i<L.STAGES.length;i++){const p=L.findCampaignRoute(L.STAGES[i-1].checkpoint,L.STAGES[i].checkpoint)||[];for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.4));for(let j=0;j<n;j++)route.push({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n});}}

test('le sol modélisé suit le sol joué sur tout le parcours',()=>{
 assert.ok(route.length>300,route.length+' points');
 const trous=route.filter(q=>{const y=L.groundSample(q.x,q.z);return !colonne(q.x,q.z).some(h=>Math.abs(h-y)<.14);});
 assert.deepEqual(trous.slice(0,6).map(q=>[+q.x.toFixed(2),+q.z.toFixed(2)]),[],trous.length+' points sans sol');
});
test('aucun décor ne barre le passage du joueur',()=>{
 const bloc=route.filter(q=>{const y=L.groundSample(q.x,q.z);return colonne(q.x,q.z).some(h=>h>y+.3&&h<y+1.75);});
 assert.deepEqual(bloc.slice(0,6).map(q=>[+q.x.toFixed(2),+q.z.toFixed(2)]),[],bloc.length+' points obstrués');
});
test('les zones se suivent sans recouvrement et la lumière cuite ignore les lampes directionnelles',()=>{
 assert.deepEqual([0,-40,-60,-90,-110,-130,-158,-180,-215].map(z=>M18_ZONES[m18ZoneAt(z)].id),M18_ZONES.map(z=>z.id));
 const r=readFileSync(new URL('../dist/m18-rendu.js',import.meta.url),'utf8');assert.match(r,/noWorldShadow=true/);
 const code=bakedLights('A\n#if ( NUM_DIR_LIGHTS > 0 ) x\ndirectLight.color *= ( directLight.visible && receiveShadow ) ? s : 1.0;\nRE_Direct( directLight, a );\n#if ( NUM_RECT_AREA_LIGHTS > 0 ) B');
 assert.match(code,/pwOmbre \*= \( directLight\.visible/);assert.doesNotMatch(code,/RE_Direct/);
});

test('la porte du cœur s’ouvre en deux vantaux francs, avalés par la façade',()=>{
 let gauche=-Infinity,droite=Infinity;
 for(const g of zones.get('porte').groups){const p=g.arrays.position,i=g.index;
  for(let t=0;t<i.length;t+=3){const x=[0,1,2].map(k=>p[i[t+k]*3]),c=(x[0]+x[1]+x[2])/3<PORTE.milieu;
   if(c)gauche=Math.max(gauche,...x);else droite=Math.min(droite,...x);}}
 assert.ok(gauche<PORTE.milieu+.12&&droite>PORTE.milieu-.12,`aucun triangle à cheval : ${gauche} / ${droite}`);
 assert.equal(porteOuverture(0),0);assert.equal(porteOuverture(1),PORTE.course);
 for(let v=0;v<1;v+=.05)assert.ok(porteOuverture(v+.05)>=porteOuverture(v)&&porteRecul(v+.05)>=porteRecul(v),'course continue');
 assert.ok(porteOuverture(.24)<.35&&porteRecul(.24)===PORTE.recul,'les vantaux reculent avant de coulisser');
 assert.ok(gauche-PORTE.course<PORTE.milieu-5.85&&droite+PORTE.course>PORTE.milieu+5.85,'vantaux hors de la baie une fois ouverts');
});

test('derrière la porte ouverte, on voit une salle et jamais le ciel ni la forêt',()=>{
 const T=[];
 for(const g of zones.get('coeur').groups){if(['verre','feuille','image'].includes(g.t)||['herbe','ecorce'].includes(g.role))continue;const p=g.arrays.position,i=g.index;
  for(let t=0;t<i.length;t+=3){const v=[0,1,2].map(k=>[p[i[t+k]*3],p[i[t+k]*3+1],p[i[t+k]*3+2]]);if(Math.max(v[0][2],v[1][2],v[2][2])>-222.4||Math.min(v[0][2],v[1][2],v[2][2])<-232)continue;T.push(v);}}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const touche=(o,d)=>T.some(([a,b,c])=>{const e=sub(b,a),f=sub(c,a),h=cross(d,f),k=dot(e,h);if(Math.abs(k)<1e-9)return false;const s=sub(o,a),u=dot(s,h)/k;if(u<-1e-4||u>1.0001)return false;const q=cross(s,e),w=dot(d,q)/k;return w>=-1e-4&&u+w<=1.0001&&dot(f,q)/k>0;});
 let rayons=0;const vides=[];
 for(const o of [[5,1.7,-206],[9.6,1.7,-213],[14.2,1.7,-206],[9.6,8,-204]])for(let r=.6;r<5.7;r+=1.2)for(let a=0;a<360;a+=30){
  const x=9.6+r*Math.cos(a*Math.PI/180),y=6.28+r*Math.sin(a*Math.PI/180),d=[x-o[0],y-o[1],-224.3-o[2]];rayons++;if(!touche(o,d))vides.push([o,x.toFixed(1),y.toFixed(1)].join(' '));}
 assert.equal(vides.length,0,`${vides.length} rayons sur ${rayons} traversent le bâtiment : ${vides.slice(0,4).join(' | ')}`);
});
