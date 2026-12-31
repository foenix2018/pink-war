// solides.mjs [vérifie] : collisions de la mine et des trois salles (interlude I), relevées sur le décor visible → dist/m21-solides.js
// 1. Un remplissage part du point de départ et suit ce que l'on voit : on connaît ainsi tout l'espace où le joueur peut aller, portes ouvertes.
// 2. Chaque objet visible qui borde cet espace reçoit une ou plusieurs boîtes calées sur son emprise réelle au sol.
// 3. Si la boîte n'est pas pleine (garde-corps, étagère, camion), les tirs ne rencontrent que ses vraies pièces.
// Le hall du noyau, ses passerelles et le colimaçon gardent les collisions de m21-hub.js, dont Blender reprend les cotes ; la grotte garde le profil de sol de m21-upper-cave.js.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
const R=process.env.DIST||new URL('../../../dist/',import.meta.url).pathname,VERIF=process.argv.includes('vérifie');
const TETE=`// Généré par tools/blender/m21/solides.mjs : ne pas modifier à la main.
// Collisions de la mine et des salles du Secteur Zéro relevées sur le décor visible.
// [x, z, largeur, profondeur, hauteur, sol, matière, pièces touchées par les tirs [x0, x1, y0, y1, z0, z1] si la boîte est ajourée]
`;
if(!VERIF)writeFileSync(R+'m21-solides.js',TETE+'export const M21_SOLIDES=Object.freeze([]);\n');
const {readZone}=await import(R+'m18-rendu.js'),{M21_SOLIDES}=await import(R+'m21-solides.js');
const r=.29,X0=-26,Z0=-6,NX=520,NZ=970,TUILE=60;
const mine=(x,z)=>z<31.05,energie=(x,z)=>x<-14.35&&z>37.6&&z<48.4,radio=(x,z)=>x>14.35&&z>43.6&&z<54.4,archives=(x,z)=>z>61.35&&Math.abs(x)<9.4;
const {m21UpperCaveFloor}=await import(R+'m21-upper-cave.js');const solGrotte=(x,z)=>m21UpperCaveFloor(x,z)??99,grotte=(x,z)=>z>61.5&&z<88.9&&m21UpperCaveFloor(x,z)!=null;
const areaAt=(x,z)=>mine(x,z)?z>-4&&Math.abs(x)<13.6:true;
const NIVEAUX=[{nom:'mine',sol:()=>0,ici:mine,departs:[{x:0,z:0},{x:9.42,z:9.52,id:'registre'},{x:10.6,z:9.55,id:'badge'},{x:1.15,z:12.15,id:'plaque'},{x:0,z:30.4,id:'sas'},{x:-9.5,z:16,id:'vestiaire'}]},
 {nom:'énergie',sol:()=>0,ici:energie,departs:[{x:-16,z:43},{x:-20.1,z:43,id:'pupitre'}]},{nom:'radio',sol:()=>0,ici:radio,departs:[{x:16,z:49},{x:20.1,z:49,id:'pupitre'}]},
 {nom:'archives',sol:()=>0,ici:archives,departs:[{x:0,z:62.4},{x:0,z:68,id:'poste'},{x:7.02,z:64.4,id:'nox'},{x:-6.5,z:68,id:'rayonnage'}]},
 {nom:'grotte',sol:solGrotte,ici:grotte,departs:[{x:0,z:62},{x:2.44,z:68.2},{x:3.3,z:74.4},{x:.42,z:79.4},{x:-1.05,z:87,id:'sortie'}]}];
const zones='mine salles grotte'.split(' ');
const boite=b=>({x:(b[0]+b[1])/2,z:(b[2]+b[3])/2,hx:(b[1]-b[0])/2,hz:(b[3]-b[2])/2});
function retire(M0,B,e=r){const M=M0.slice();for(const p of B){const i0=Math.max(0,Math.floor((p.x-p.hx-e-X0)/.1)),i1=Math.min(NX-1,Math.ceil((p.x+p.hx+e-X0)/.1)),k0=Math.max(0,Math.floor((p.z-p.hz-e-Z0)/.1)),k1=Math.min(NZ-1,Math.ceil((p.z+p.hz+e-Z0)/.1));
 for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){if(!M[k*NX+i])continue;const a=Math.max(0,Math.abs(X0+i*.1+.05-p.x)-p.hx),b=Math.max(0,Math.abs(Z0+k*.1+.05-p.z)-p.hz);if(a*a+b*b<e*e)M[k*NX+i]=0;}}return M;}
// BRUT=<dossier de brut.py> : géométrie d'avant cuisson, pour contrôler les emplacements sans attendre la lumière
const BRUT=process.env.BRUT,brute=nom=>{const f=new Float32Array(new Uint8Array(readFileSync(`${BRUT}/${nom}.f32`)).buffer);let o=0;return {groups:JSON.parse(readFileSync(`${BRUT}/${nom}.json`,'utf8')).map(g=>{const p=f.subarray(o*9,(o+g.n)*9);o+=g.n;return {...g,arrays:{position:p},index:Uint32Array.from({length:g.n*3},(_,i)=>i)};})};};
const lues=zones.map(nom=>{if(BRUT&&existsSync(`${BRUT}/${nom}.json`))return [nom,brute(nom)];const b=gunzipSync(readFileSync(R+'assets/m21/'+nom+'.bin.gz'));return [nom,readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))];});
const entiers=new Map();   // triangles entiers rangés par mètre, pour les tirs
for(const [,h] of lues)for(const g of h.groups){
 if(g.t==='feuille'||g.role==='eau'||g.t==='image'||g.part||g.flaque)continue;const p=g.arrays.position,ix=g.index;
 for(let t=0;t<ix.length;t+=3){const V=[0,1,2].map(q=>[p[ix[t+q]*3],p[ix[t+q]*3+1],p[ix[t+q]*3+2]]);
  const z0=Math.min(V[0][2],V[1][2],V[2][2]),z1=Math.max(V[0][2],V[1][2],V[2][2]);for(let k=Math.floor(z0);k<=Math.floor(z1);k++){let l=entiers.get(k);if(!l)entiers.set(k,l=[]);l.push(V);}}
}
const proche=(P,x,z,d)=>{let dans=P.length>2,sg=0,m=1e9;for(let e=0;e<P.length;e++){const u=P[e],v=P[(e+1)%P.length],ex=v[0]-u[0],ez=v[1]-u[1],l=ex*ex+ez*ez,f=l?Math.max(0,Math.min(1,((x-u[0])*ex+(z-u[1])*ez)/l)):0,px=x-u[0]-ex*f,pz=z-u[1]-ez*f;m=Math.min(m,px*px+pz*pz);const c=ex*(z-u[1])-ez*(x-u[0]);if(Math.abs(c)>1e-9){if(sg&&Math.sign(c)!==sg)dans=false;sg=Math.sign(c);}}return (dans&&!!sg)||m<d*d;};
// plus grands rectangles pleins d'une grille (même valeur non nulle), du plus grand au plus petit
function rectangles(g,nx,nz,mini=1){const out=[];for(;;){let m=null;
 for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const c=g[k*nx+i];if(!c||i&&k&&g[k*nx+i-1]===c&&g[(k-1)*nx+i]===c&&g[(k-1)*nx+i-1]===c)continue;let w=0;while(i+w<nx&&g[k*nx+i+w]===c)w++;for(let d=1;w&&k+d<=nz;d++){if(!m||w*d>m[0])m=[w*d,i,k,w,d,c];if(k+d>=nz)break;let v=0;while(v<w&&g[(k+d)*nx+i+v]===c)v++;w=v;}}
 if(!m||m[0]<mini)return out;const [,i,k,w,d,c]=m;for(let b=0;b<d;b++)for(let a=0;a<w;a++)g[(k+b)*nx+i+a]=0;out.push([i,k,w,d,c]);}}
const SURFACE={metal:'metal',tole:'metal',rouille:'metal',larmee:'metal',peint:'metal',vitre:'glass',verre:'glass',bois:'wood',planche:'wood',ecorce:'wood',parquet:'wood',tissu:'fabric'};
// une tôle sans épaisseur aurait une aire nulle et se fondrait avec sa voisine en fermant la porte entre les deux
const epais=([a,b,c,d,...e])=>{const u=Math.max(0,.06-(b-a))/2,v=Math.max(0,.06-(d-c))/2;return [a-u,b+u,c-v,d+v,...e];};
const aire=b=>(b[1]-b[0])*(b[3]-b[2]);
function fusion(B){for(let ch=true;ch;){ch=false;for(let i=0;i<B.length&&!ch;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(Math.abs(a[5]-b[5])>.05)continue;const u=[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4]),a[5],aire(a)>aire(b)?a[6]:b[6]];if(aire(u)<=(aire(a)+aire(b))*1.12+.012){B[i]=u;B.splice(j,1);ch=true;break;}}}return B;}
const autour=(x0,x1,z0,z1)=>{const s=new Set();for(let k=Math.floor(z0);k<=Math.floor(z1);k++)for(const V of entiers.get(k)||[])if(Math.max(V[0][0],V[1][0],V[2][0])>=x0&&Math.min(V[0][0],V[1][0],V[2][0])<=x1&&Math.max(V[0][2],V[1][2],V[2][2])>=z0&&Math.min(V[0][2],V[1][2],V[2][2])<=z1)s.add(V);return [...s];};
// vraies pièces d'une boîte vues de face : null si la face est pleine, sinon rectangles [u0,u1,y0,y1,p0,p1] (u : grand axe, p : profondeur)
// un treillis paraît plein quand la grille est trop grossière : on garde alors la dernière mesure ajourée
const MAXP=24;function ajours(b){let fin=null;for(const pas of [.04,.07,.11,.16]){const j=vuDeFace(b,pas);if(!j){if(fin)break;return null;}if(j.out.length<=MAXP)return j;fin=j;}fin.out.length=Math.min(fin.out.length,MAXP);return fin;}
function vuDeFace(b,PAS){
 const lx=b[1]-b[0]>=b[3]-b[2],[U0,U1,P0,P1]=lx?[b[0],b[1],b[2],b[3]]:[b[2],b[3],b[0],b[1]],H=Math.min(5.6,b[4]-b[5]),nu=Math.max(1,Math.round((U1-U0)/PAS)),nv=Math.max(1,Math.round(H/PAS)),B=PAS*.53,pu=(U1-U0)/nu,pv=H/nv,dmin=new Float32Array(nu*nv).fill(1e9),dmax=new Float32Array(nu*nv).fill(-1e9);
 for(const V of autour(b[0]-.01,b[1]+.01,b[2]-.01,b[3]+.01)){
  const Q=V.map(v=>[lx?v[0]:v[2],v[1]-b[5],lx?v[2]:v[0]]),d0=Math.min(Q[0][2],Q[1][2],Q[2][2]),d1=Math.max(Q[0][2],Q[1][2],Q[2][2]);if(d1<P0-.01||d0>P1+.01)continue;
  const u0=Math.min(Q[0][0],Q[1][0],Q[2][0]),u1=Math.max(Q[0][0],Q[1][0],Q[2][0]),v0=Math.min(Q[0][1],Q[1][1],Q[2][1]),v1=Math.max(Q[0][1],Q[1][1],Q[2][1]),W=Q.map(q=>[q[0],q[1]]);
  const ar=(W[1][0]-W[0][0])*(W[2][1]-W[0][1])-(W[2][0]-W[0][0])*(W[1][1]-W[0][1]);
  for(let j=Math.max(0,Math.floor((v0-B)/pv));j<=Math.min(nv-1,Math.floor((v1+B)/pv));j++)for(let i=Math.max(0,Math.floor((u0-U0-B)/pu));i<=Math.min(nu-1,Math.floor((u1-U0+B)/pu));i++){
   const u=U0+(i+.5)*pu,v=(j+.5)*pv;if(!proche(W,u,v,B))continue;let a=d0,c=d1;
   if(Math.abs(ar)>1e-4){const l1=((u-W[0][0])*(W[2][1]-W[0][1])-(W[2][0]-W[0][0])*(v-W[0][1]))/ar,l2=((W[1][0]-W[0][0])*(v-W[0][1])-(u-W[0][0])*(W[1][1]-W[0][1]))/ar,q=Math.max(d0,Math.min(d1,Q[0][2]+l1*(Q[1][2]-Q[0][2])+l2*(Q[2][2]-Q[0][2])));if((d1-d0)<.6*Math.sqrt(Math.abs(ar)))a=c=q;}
   const o=j*nu+i;dmin[o]=Math.min(dmin[o],Math.max(P0,a));dmax[o]=Math.max(dmax[o],Math.min(P1,c));}}
 let pleines=0;const ep=P1-P0,cle=new Uint32Array(nu*nv);for(let o=0;o<cle.length;o++){if(dmax[o]<dmin[o])continue;if(dmax[o]-dmin[o]>ep*.6||ep<.12)pleines++;cle[o]=1+Math.round((dmin[o]-P0)/Math.max(.08,ep/3))*64+Math.round((P1-dmax[o])/Math.max(.08,ep/3));}
 if(pleines>=cle.length*.86)return null;
 const K=cle.slice(),out=[];for(const [i,j,w,d] of rectangles(cle,nu,nv,1)){let a=1e9,c=-1e9;for(let y=0;y<d;y++)for(let x=0;x<w;x++){const o=(j+y)*nu+i+x;a=Math.min(a,dmin[o]);c=Math.max(c,dmax[o]);}if(c-a<.03){const m=(a+c)/2;a=m-.015;c=m+.015;}out.push([U0+i*pu,U0+(i+w)*pu,j*pv,(j+d)*pv,a,c]);}
 return {lx,out};
}

function niveau({nom:NOM,sol,ici,departs}){
 // triangles visibles coupés entre 0,5 et 1,9 m au-dessus du sol
 const tris=[];
 for(const [nom,h] of lues)for(const g of h.groups){
  if(g.t==='feuille'||g.role==='eau'||g.t==='image'||g.part||g.flaque)continue;const p=g.arrays.position,ix=g.index;
  for(let t=0;t<ix.length;t+=3){
   let P=[0,1,2].map(q=>[p[ix[t+q]*3],p[ix[t+q]*3+1],p[ix[t+q]*3+2]]);const V=P,cx=(P[0][0]+P[1][0]+P[2][0])/3,cz=(P[0][2]+P[1][2]+P[2][2])/3;if(!ici(cx,cz))continue;
   const y0=sol(cx,cz),a=y0+.5,c=y0+1.9,haut=Math.max(P[0][1],P[1][1],P[2][1]),bas=Math.min(P[0][1],P[1][1],P[2][1]);if(haut<Math.max(sol(cx-.12,cz),sol(cx+.12,cz),sol(cx,cz-.12),sol(cx,cz+.12))+.12)continue;if(haut<a||bas>c)continue;
   for(const [lim,s] of [[a,1],[c,-1]]){const O=[];for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length],du=(u[1]-lim)*s,dv=(v[1]-lim)*s;if(du>=0)O.push(u);if(du*dv<0){const f=du/(du-dv);O.push([u[0]+(v[0]-u[0])*f,lim,u[2]+(v[2]-u[2])*f]);}}P=O;if(!P.length)break;}
   if(P.length>1)tris.push({P:P.map(q=>[q[0],q[2]]),V,zone:nom,role:g.t==='verre'?'verre':g.role,haut,y0,x0:Math.min(...P.map(q=>q[0])),x1:Math.max(...P.map(q=>q[0])),z0:Math.min(...P.map(q=>q[2])),z1:Math.max(...P.map(q=>q[2]))});
  }
 }
 // espace réellement accessible : remplissage depuis les points du parcours
 const libre=new Uint8Array(NX*NZ);for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++)libre[k*NX+i]=+ici(X0+i*.1+.05,Z0+k*.1+.05);
 for(const t of tris){const i0=Math.max(0,Math.floor((t.x0-X0-r)/.1)),i1=Math.min(NX-1,Math.floor((t.x1-X0+r)/.1)),k0=Math.max(0,Math.floor((t.z0-Z0-r)/.1)),k1=Math.min(NZ-1,Math.floor((t.z1-Z0+r)/.1));for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const o=k*NX+i;if(libre[o]&&proche(t.P,X0+i*.1+.05,Z0+k*.1+.05,r))libre[o]=0;}}
 const vu=new Uint8Array(NX*NZ),pile=[],fuites=[];let vuHors=0;let isoles=[];
 for(const [n,d] of departs.entries()){const i=Math.floor((d.x-X0)/.1),k=Math.floor((d.z-Z0)/.1);if(n===0){for(let q=0;q<14&&!pile.length;q++)for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)if(libre[(k+b)*NX+i+a]&&!pile.length){vu[(k+b)*NX+i+a]=1;pile.push((k+b)*NX+i+a);}while(pile.length){const o=pile.pop(),x=o%NX,z=(o-x)/NX;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=z+b,w=v*NX+u;if(u<0||v<0||u>=NX||v>=NZ||vu[w]||!libre[w])continue;vu[w]=1;if(!vuHors&&!areaAt(X0+u*.1,Z0+v*.1))vuHors=fuites.push([(X0+u*.1).toFixed(1),(Z0+v*.1).toFixed(1)]);else if(vuHors&&!areaAt(X0+u*.1,Z0+v*.1)&&areaAt(X0+x*.1,Z0+z*.1))fuites.push([(X0+u*.1).toFixed(1),(Z0+v*.1).toFixed(1)]);pile.push(w);}}}
  else{let ok=false;for(let a=-9;a<=9&&!ok;a++)for(let b=-9;b<=9&&!ok;b++)ok=!!vu[(k+b)*NX+i+a];if(!ok)isoles.push((d.id||d.form)+' '+d.x+','+d.z);}}
 let nb=0;for(const v of vu)nb+=v;console.log(NOM,':',tris.length,'triangles à hauteur d’homme,',(nb*.01).toFixed(0),'m² accessibles ; points hors d’atteinte :',isoles.length?isoles.join(' · '):'aucun');
 // rien ne doit être accessible hors des salles : une fuite signale un mur manquant
 {const H={};let n=0;for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++)if(vu[k*NX+i]&&!areaAt(X0+i*.1,Z0+k*.1)){n++;const c=Math.floor((X0+i*.1)/10)*10+','+Math.floor((Z0+k*.1)/10)*10;H[c]=(H[c]||0)+1;}if(fuites.length)console.log(' passages vers l’extérieur :',[...new Set(fuites.map(f=>Math.round(f[0])+','+Math.round(f[1])))].slice(0,40).join(' · '));console.log(' hors des salles :',(n*.01).toFixed(1),'m²',Object.entries(H).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([c,v])=>c+' '+(v*.01).toFixed(0)).join(' · '));}
 // bande de travail : l'espace accessible élargi de 45 cm
 const D=5,fond=new Uint8Array(NX*NZ);for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++)if(vu[k*NX+i]){fond[k*NX+i]=1;if(i&&i<NX-1&&k&&k<NZ-1&&vu[k*NX+i-1]&&vu[k*NX+i+1]&&vu[(k-1)*NX+i]&&vu[(k+1)*NX+i])continue;for(let b=-D;b<=D;b++)for(let a=-D;a<=D;a++)if(a*a+b*b<=D*D+1){const u=i+a,v=k+b;if(u>=0&&v>=0&&u<NX&&v<NZ)fond[v*NX+u]=1;}}
 const pere=tris.map((_,i)=>i),chef=i=>{while(pere[i]!==i)i=pere[i]=pere[pere[i]];return i;},som=new Map();
 tris.forEach((t,i)=>{for(const v of t.V){const k=t.zone+Math.round(v[0]*500)+','+Math.round(v[1]*500)+','+Math.round(v[2]*500),j=som.get(k);if(j===undefined)som.set(k,i);else pere[chef(i)]=chef(j);}});
 const parTuile=new Map();tris.forEach((t,j)=>{for(let a=Math.floor(t.x0/6);a<=Math.floor(t.x1/6);a++)for(let b=Math.floor(t.z0/6);b<=Math.floor(t.z1/6);b++){const c=a+','+b;if(!parTuile.has(c))parTuile.set(c,[]);parTuile.get(c).push(j);}});
 function amas(M){
  const G=new Int32Array(NX*NZ).fill(-1);let n=0;
  tris.forEach((t,j)=>{const i0=Math.max(0,Math.floor((t.x0-X0-.06)/.1)),i1=Math.min(NX-1,Math.floor((t.x1-X0+.06)/.1)),k0=Math.max(0,Math.floor((t.z0-Z0-.06)/.1)),k1=Math.min(NZ-1,Math.floor((t.z1-Z0+.06)/.1));
   for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const o=k*NX+i;if(!M[o]||G[o]>=0)continue;if(proche(t.P,X0+i*.1+.05,Z0+k*.1+.05,.06)){G[o]=j;n++;}}});
  const fait=new Uint8Array(NX*NZ),A=[],tu=(i,k)=>Math.floor(i/TUILE)*1000+Math.floor(k/TUILE);
  for(let o=0;o<G.length;o++){if(G[o]<0||fait[o])continue;const q=[o],c=[],t0=tu(o%NX,Math.floor(o/NX));fait[o]=1;while(q.length){const u=q.pop(),i=u%NX,k=(u-i)/NX;c.push([X0+i*.1,Z0+k*.1]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=(k+b)*NX+i+a;if(i+a<0||i+a>=NX||k+b<0||k+b>=NZ||G[v]<0||fait[v]||tu(i+a,k+b)!==t0)continue;fait[v]=1;q.push(v);}}
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of c){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);z0=Math.min(z0,v[1]);z1=Math.max(z1,v[1]);}A.push({n:c.length,x0,x1:x1+.1,z0,z1:z1+.1});}
  return {A,aire:n*.01};
 }
 function pieces(a){
  const vus=new Set(),par=new Map(),m=.30;for(let u=Math.floor((a.x0-.1)/6);u<=Math.floor((a.x1+.1)/6);u++)for(let v=Math.floor((a.z0-.1)/6);v<=Math.floor((a.z1+.1)/6);v++)for(const j of parTuile.get(u+','+v)||[]){if(vus.has(j))continue;const t=tris[j];if(t.x1<a.x0-.07||t.x0>a.x1+.07||t.z1<a.z0-.07||t.z0>a.z1+.07)continue;vus.add(j);const c=chef(j);if(!par.has(c))par.set(c,[]);par.get(c).push(t);}
  const out=[];
  for(const l of par.values()){
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,haut=-1e9;for(const t of l){x0=Math.min(x0,t.x0);x1=Math.max(x1,t.x1);z0=Math.min(z0,t.z0);z1=Math.max(z1,t.z1);haut=Math.max(haut,t.haut);}const s=SURFACE[l[0].role]||'concrete',y0=l[0].y0;
   if(x1-x0<.7&&z1-z0<.7){out.push([x0,x1,z0,z1,haut,y0,s]);continue;}
   const longue=Math.min(x1-x0,z1-z0)<.14,XX=longue?x0:Math.max(x0,a.x0-m),ZZ=longue?z0:Math.max(z0,a.z0-m),X2=longue?Math.min(x1,Math.max(x0+.01,x1)):Math.min(x1,a.x1+m),Z2=longue?z1:Math.min(z1,a.z1+m);
   if(longue&&Math.max(x1-x0,z1-z0)<12){const g=x1-x0>z1-z0,P=.1,n=Math.max(1,Math.round((g?x1-x0:z1-z0)/P)),q=new Uint8Array(n),pas=(g?x1-x0:z1-z0)/n;for(const t of l){const u0=g?t.x0-x0:t.z0-z0,u1=g?t.x1-x0:t.z1-z0;for(let i=Math.max(0,Math.floor(u0/pas));i<=Math.min(n-1,Math.floor(u1/pas));i++)q[i]=1;}
    for(let i=0;i<n;i++){if(!q[i])continue;let j=i;while(j<n&&q[j])j++;const u=(g?x0:z0)+i*pas,v=(g?x0:z0)+j*pas;out.push(g?[u,v,z0,z1,haut,y0,s]:[x0,x1,u,v,haut,y0,s]);i=j;}continue;}
   const P=(X2-XX)*(Z2-ZZ)>6?.1:.06,nx=Math.max(1,Math.round((X2-XX)/P)),nz=Math.max(1,Math.round((Z2-ZZ)/P)),px=(X2-XX)/nx,pz=(Z2-ZZ)/nz,g=new Uint8Array(nx*nz);
   for(const t of l){const i0=Math.max(0,Math.floor((t.x0-XX-.03)/px)),i1=Math.min(nx-1,Math.floor((t.x1-XX+.03)/px)),k0=Math.max(0,Math.floor((t.z0-ZZ-.03)/pz)),k1=Math.min(nz-1,Math.floor((t.z1-ZZ+.03)/pz));for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++)if(!g[k*nx+i]&&proche(t.P,XX+(i+.5)*px,ZZ+(k+.5)*pz,P*.55))g[k*nx+i]=1;}
   // l'intérieur d'un objet fermé est plein
   const v=new Uint8Array(nx*nz),q=[];for(let i=0;i<nx;i++)for(const k of [0,nz-1])if(!g[k*nx+i]&&!v[k*nx+i]){v[k*nx+i]=1;q.push(k*nx+i);}for(let k=0;k<nz;k++)for(const i of [0,nx-1])if(!g[k*nx+i]&&!v[k*nx+i]){v[k*nx+i]=1;q.push(k*nx+i);}
   while(q.length){const o=q.pop(),i=o%nx,k=(o-i)/nx;for(const [a1,b1] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a1,w=k+b1,c=w*nx+u;if(u<0||w<0||u>=nx||w>=nz||g[c]||v[c])continue;v[c]=1;q.push(c);}}
   for(let o=0;o<g.length;o++)if(!v[o])g[o]=1;
   for(const [i,k,w,d] of rectangles(g,nx,nz,2))out.push([XX+i*px,XX+(i+w)*px,ZZ+k*pz,ZZ+(k+d)*pz,haut,y0,s]);
  }
  return out;
 }
 const parBloc=B=>{const T=new Map();for(const b of B){const c=Math.floor((b[0]+b[1])/12)+','+Math.floor((b[2]+b[3])/12);if(!T.has(c))T.set(c,[]);T.get(c).push(b);}return [...T.values()].flatMap(fusion);};
 const marchable=S=>retire(fond,S.map(boite));
 if(VERIF){const S=M21_SOLIDES.map(([x,z,w,d,h,y])=>[x-w/2,x+w/2,z-d/2,z+d/2,y+h,y]).filter(b=>ici((b[0]+b[1])/2,(b[2]+b[3])/2)),e=amas(marchable(S));console.log(' caméra dans un objet :',e.aire.toFixed(2),'m²,',e.A.length,'endroits');for(const a of e.A.sort((p,q)=>q.n-p.n).slice(0,12))console.log('  n'+a.n,'x',a.x0.toFixed(1)+'…'+a.x1.toFixed(1),'z',a.z0.toFixed(1)+'…'+a.z1.toFixed(1));
  // boîtes qui mordent sur l'espace libre : murs invisibles
  const plein=retire(vu,S.map(boite),.02);let faux=0;const G=new Uint8Array(NX*NZ);for(let o=0;o<vu.length;o++)if(vu[o]&&!plein[o]){faux++;G[o]=1;}console.log(' sol libre occupé par une boîte :',(faux*.01).toFixed(2),'m²');return [];}
 let S=[],etat=amas(marchable(S));console.log(' avant',etat.aire.toFixed(1),'m²,',etat.A.length,'endroits');
 for(let tour=0;tour<5&&etat.aire>.05;tour++){for(const a of etat.A)S.push(...pieces(a).map(epais));S=parBloc(S);etat=amas(marchable(S));console.log(' tour',tour+1,etat.aire.toFixed(2),'m²,',S.length,'boîtes');}
 // une boîte entièrement couverte par une autre ne sert à rien
 S=S.filter((b,i)=>!S.some((c,j)=>i!==j&&c[0]<=b[0]+.01&&c[1]>=b[1]-.01&&c[2]<=b[2]+.01&&c[3]>=b[3]-.01&&c[4]>=b[4]-.02&&c[5]<=b[5]+.02&&(aire(c)>aire(b)||j<i)));
 return S;
}
const f=(v,d=2)=>+v.toFixed(d);let parts=0;const S=NIVEAUX.flatMap(niveau);if(VERIF)process.exit();
// langues de sable de la grotte : bandes [z, x0, x1] de 25 cm, pour le bruit de pas et la poussière
const sable=[];{const h=lues.find(l=>l[0]==='grotte')[1],G=new Map();for(const g of h.groups)if(g.role==='sable'){const p=g.arrays.position,ix=g.index;for(let t=0;t<ix.length;t+=3){const V=[0,1,2].map(q=>[p[ix[t+q]*3],p[ix[t+q]*3+1],p[ix[t+q]*3+2]]),x=(V[0][0]+V[1][0]+V[2][0])/3,y=(V[0][1]+V[1][1]+V[2][1])/3,z=(V[0][2]+V[1][2]+V[2][2])/3,f=m21UpperCaveFloor(x,z);if(f==null||y<f-.01||y>f+.35)continue;const k=Math.floor(z*4);const q=G.get(k)||G.set(k,[1e9,-1e9]).get(k);if(x>0||1){(G.get(k+'L')||G.set(k+'L',[]).get(k+'L')).push(x);}}}
 for(const [k,l] of G)if(typeof k==='string'){const z=+k.slice(0,-1)/4;l.sort((a,b)=>a-b);let a=l[0],b=l[0];for(const x of l.slice(1)){if(x-b>.45){sable.push([z,+a.toFixed(2),+b.toFixed(2)]);a=x;}b=x;}sable.push([z,+a.toFixed(2),+b.toFixed(2)]);}sable.sort((a,b)=>a[0]-b[0]);}
const lignes=S.sort((a,b)=>b[3]-a[3]).map(b=>{const j=ajours(b),l=[f((b[0]+b[1])/2,3),f((b[2]+b[3])/2,3),f(Math.max(.06,b[1]-b[0])),f(Math.max(.06,b[3]-b[2])),f(Math.min(5.6,b[4]-b[5])),f(b[5],3),b[6]];
 if(j&&j.out.length){parts+=j.out.length;l.push(j.out.map(([u0,u1,v0,v1,p0,p1])=>(j.lx?[u0,u1,v0,v1,p0,p1]:[p0,p1,v0,v1,u0,u1]).map(v=>f(v))));}return l;});
writeFileSync(R+'m21-solides.js',TETE+`export const M21_SOLIDES=Object.freeze([\n${lignes.map(b=>' '+JSON.stringify(b)).join(',\n')}\n]);\n// Désert : [x, z, demi-largeur, demi-profondeur, bas, haut], relevés avec le modèle (zones/desert.py)\nexport const M21_DESERT=Object.freeze(${readFileSync(new URL('./src/desert-sol.json',import.meta.url),'utf8')});\nexport const M21_SABLE=Object.freeze(${JSON.stringify(sable)});\n`);
console.log('écrit',lignes.length,'boîtes dont',lignes.filter(l=>l[7]).length,'ajourées,',parts,'pièces pour les tirs');
