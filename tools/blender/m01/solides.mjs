// solides.mjs [vérifie] : collisions des objets visibles que le chapitre 1 ne déclarait pas → dist/m01-solides.js
// 1. On cherche où le centre du joueur (rayon 0,30 m) peut entrer dans un volume visible entre 0,5 et 1,9 m.
// 2. Chaque pièce concernée reçoit une ou plusieurs boîtes de marche calées sur son emprise réelle au sol.
// 4. Les emprises déclarées à la main (murs, mobilier) sont mesurées sur le décor : hauteur réelle et vraies pièces pour les tirs.
// 3. Si la boîte n'est pas pleine (main courante, garde-corps, mât sur socle), les tirs ne rencontrent que ses vraies pièces.
import {readFileSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
const R=process.env.DIST||new URL('../../../dist/',import.meta.url).pathname,VERIF=process.argv.includes('vérifie');
const TETE=`// Généré par tools/blender/m01/solides.mjs : ne pas modifier à la main.
// Objets visibles du chapitre 1 que les règles d'origine laissaient traverser : poteaux, étagères, gravats, mobilier.
// [x, z, largeur, profondeur, hauteur, sol, matière, pièces touchées par les tirs [x0, x1, y0, y1, z0, z1] si la boîte est ajourée]
`;
// La recherche part des seules règles d'origine : le relevé précédent est vidé avant de charger le jeu.
if(!VERIF)writeFileSync(R+'m01-solides.js',TETE+'export const M01_SOLIDES=Object.freeze([]);\nexport const M01_MESURES=Object.freeze([]);\n');
const W=await import(R+'m01bis-world.js'),{readZone}=await import(R+'m18-rendu.js'),{M01_SOLIDES,M01_MESURES}=await import(R+'m01-solides.js'),{m01bisShotCollider}=await import(R+'m01bis-ballistics.js');
const r=.29,X0=-21,Z0=-108,NX=1510,NZ=1370,ouvert=Array(10).fill(true);
const sol=(x,z)=>x>106.2&&z>-86.22?W.archiveGround(z):x>85.08&&z<-75?W.terraceHeight(x):0;
const zones='cour station hangar rue annexe boutique ilot viaduc a3 archives serre'.split(' ');
const collisions=M01_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,...(parts?W.m01Tirs(x,z,w,d,height,y,surface,parts):{})})).concat(M01_MESURES.map(([x,z,hx,hz],i)=>({...m01bisShotCollider({x,z,hx,hz,y:0,height:1}),kind:'decor-m'+i}))),declares=[];
const boite=b=>({x:(b[0]+b[1])/2,z:(b[2]+b[3])/2,c:1,s:0,hx:(b[1]-b[0])/2,hz:(b[3]-b[2])/2});
let fond;function marchable(extra){
 if(!fond){fond=new Uint8Array(NX*NZ);for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++)fond[k*NX+i]=+W.canOccupy(X0+i*.1+.05,Z0+k*.1+.05,r,...ouvert);
  fond=retire(fond,declares);}
 return retire(fond,extra.map(boite));
}
function retire(M0,B){const M=M0.slice();for(const p of B){const e=Math.hypot(p.hx,p.hz)+r,i0=Math.max(0,Math.floor((p.x-e-X0)/.1)),i1=Math.min(NX-1,Math.ceil((p.x+e-X0)/.1)),k0=Math.max(0,Math.floor((p.z-e-Z0)/.1)),k1=Math.min(NZ-1,Math.ceil((p.z+e-Z0)/.1));
 for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){if(!M[k*NX+i])continue;const dx=X0+i*.1+.05-p.x,dz=Z0+k*.1+.05-p.z,a=Math.max(0,Math.abs(dx*p.c-dz*p.s)-p.hx),b=Math.max(0,Math.abs(dx*p.s+dz*p.c)-p.hz);if(a*a+b*b<r*r)M[k*NX+i]=0;}}return M;}
// triangles visibles : emprise coupée entre 0,5 et 1,9 m (marche) et triangles entiers rangés par mètre (tirs)
const tris=[],entiers=new Map();
for(const nom of zones){
 const b=gunzipSync(readFileSync(R+'assets/m01/'+nom+'.bin.gz')),h=readZone(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 for(const g of h.groups){
  if(g.t==='feuille'||g.role==='eau'||g.t==='image'||g.part)continue;const p=g.arrays.position,ix=g.index;
  for(let t=0;t<ix.length;t+=3){
   let P=[0,1,2].map(q=>[p[ix[t+q]*3],p[ix[t+q]*3+1],p[ix[t+q]*3+2]]);const V=P,cx=(P[0][0]+P[1][0]+P[2][0])/3,cz=(P[0][2]+P[1][2]+P[2][2])/3;
   const y0=sol(cx,cz),a=y0+.5,c=y0+1.9,haut=Math.max(P[0][1],P[1][1],P[2][1]),bas=Math.min(P[0][1],P[1][1],P[2][1]);
   if(haut>y0-.02&&bas<y0+5.7){const z0=Math.min(P[0][2],P[1][2],P[2][2]),z1=Math.max(P[0][2],P[1][2],P[2][2]);if(z1-z0<40)for(let k=Math.floor(z0);k<=Math.floor(z1);k++){let l=entiers.get(k);if(!l)entiers.set(k,l=[]);l.push(V);}}
   if(haut<a||bas>c)continue;
   for(const [lim,s] of [[a,1],[c,-1]]){const O=[];for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length],du=(u[1]-lim)*s,dv=(v[1]-lim)*s;if(du>=0)O.push(u);if(du*dv<0){const f=du/(du-dv);O.push([u[0]+(v[0]-u[0])*f,lim,u[2]+(v[2]-u[2])*f]);}}P=O;if(!P.length)break;}
   if(P.length>1)tris.push({P:P.map(q=>[q[0],q[2]]),V,zone:nom,role:g.t==='verre'?'verre':g.role,haut,y0,x0:Math.min(...P.map(q=>q[0])),x1:Math.max(...P.map(q=>q[0])),z0:Math.min(...P.map(q=>q[2])),z1:Math.max(...P.map(q=>q[2]))});
  }
 }
}
// véhicules posés par le jeu (GLB) : même placement que mountLicensedVehicle
{
 globalThis.self??=globalThis;const T=await import(R+'vendor/three.core.min.js'),{GLTFLoader}=await import(R+'vendor/addons/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import(R+'vendor/addons/libs/meshopt_decoder.module.js'),{CC0_VEHICLES,mountLicensedVehicle}=await import(R+'m01bis-rescue-vehicles.js');
 const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),muet=console.error;console.error=()=>{};
 const lire={loadAsync:async u=>{const b=readFileSync(R+u.replace('./','').split('?')[0]);return L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}};
 for(const spec of [...Object.values(CC0_VEHICLES),W.VIADUCT_WRECK]){
  const m=await mountLicensedVehicle(T,lire,spec),v=new T.Vector3();
  m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index;for(let t=0;t<(ix?ix.count:p.count);t+=3){
   const V=[0,1,2].map(q=>v.fromBufferAttribute(p,ix?ix.getX(t+q):t+q).applyMatrix4(o.matrixWorld).toArray()),z0=Math.min(V[0][2],V[1][2],V[2][2]),z1=Math.max(V[0][2],V[1][2],V[2][2]);
   for(let k=Math.floor(z0);k<=Math.floor(z1);k++){if(!entiers.has(k))entiers.set(k,[]);entiers.get(k).push(V);}
   tris.push({P:V.map(q=>[q[0],q[2]]),V,zone:'véhicule',role:'metal',haut:Math.max(V[0][1],V[1][1],V[2][1]),y0:0,x0:Math.min(V[0][0],V[1][0],V[2][0]),x1:Math.max(V[0][0],V[1][0],V[2][0]),z0,z1});
  }});
 }
 console.error=muet;
}
// pièces : triangles reliés par leurs sommets
const pere=tris.map((_,i)=>i),chef=i=>{while(pere[i]!==i)i=pere[i]=pere[pere[i]];return i;},som=new Map();
tris.forEach((t,i)=>{for(const v of t.V){const k=t.zone+Math.round(v[0]*500)+','+Math.round(v[1]*500)+','+Math.round(v[2]*500),j=som.get(k);if(j===undefined)som.set(k,i);else pere[chef(i)]=chef(j);}});
const proche=(P,x,z,d)=>{let dans=P.length>2,sg=0,m=1e9;for(let e=0;e<P.length;e++){const u=P[e],v=P[(e+1)%P.length],ex=v[0]-u[0],ez=v[1]-u[1],l=ex*ex+ez*ez,f=l?Math.max(0,Math.min(1,((x-u[0])*ex+(z-u[1])*ez)/l)):0,px=x-u[0]-ex*f,pz=z-u[1]-ez*f;m=Math.min(m,px*px+pz*pz);const c=ex*(z-u[1])-ez*(x-u[0]);if(Math.abs(c)>1e-9){if(sg&&Math.sign(c)!==sg)dans=false;sg=Math.sign(c);}}return (dans&&!!sg)||m<d*d;};
function amas(M){
 const G=new Int32Array(NX*NZ).fill(-1);let n=0;
 tris.forEach((t,j)=>{const i0=Math.max(0,Math.floor((t.x0-X0-.06)/.1)),i1=Math.min(NX-1,Math.floor((t.x1-X0+.06)/.1)),k0=Math.max(0,Math.floor((t.z0-Z0-.06)/.1)),k1=Math.min(NZ-1,Math.floor((t.z1-Z0+.06)/.1));
  for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const o=k*NX+i;if(!M[o]||G[o]>=0)continue;if(proche(t.P,X0+i*.1+.05,Z0+k*.1+.05,.06)){G[o]=j;n++;}}});
 const vu=new Uint8Array(NX*NZ),A=[];
 for(let o=0;o<G.length;o++){if(G[o]<0||vu[o])continue;const q=[o],c=[];vu[o]=1;while(q.length){const u=q.pop(),i=u%NX,k=(u-i)/NX;c.push([X0+i*.1,Z0+k*.1]);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=(k+b)*NX+i+a;if(i+a<0||i+a>=NX||k+b<0||k+b>=NZ||G[v]<0||vu[v])continue;vu[v]=1;q.push(v);}}
  A.push({n:c.length,x0:Math.min(...c.map(v=>v[0])),x1:Math.max(...c.map(v=>v[0]))+.1,z0:Math.min(...c.map(v=>v[1])),z1:Math.max(...c.map(v=>v[1]))+.1});}
 return {A,aire:n*.01};
}
// plus grands rectangles pleins d'une grille (même valeur non nulle), du plus grand au plus petit
function rectangles(g,nx,nz,mini=1){const out=[];for(;;){let m=null;
 for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const c=g[k*nx+i];if(!c||i&&k&&g[k*nx+i-1]===c&&g[(k-1)*nx+i]===c&&g[(k-1)*nx+i-1]===c)continue;let w=0;while(i+w<nx&&g[k*nx+i+w]===c)w++;for(let d=1;w&&k+d<=nz;d++){if(!m||w*d>m[0])m=[w*d,i,k,w,d,c];if(k+d>=nz)break;let v=0;while(v<w&&g[(k+d)*nx+i+v]===c)v++;w=v;}}
 if(!m||m[0]<mini)return out;const [,i,k,w,d,c]=m;for(let b=0;b<d;b++)for(let a=0;a<w;a++)g[(k+b)*nx+i+a]=0;out.push([i,k,w,d,c]);}}
const SURFACE={metal:'metal',vitre:'glass',verre:'glass',bois:'wood',ecorce:'wood',parquet:'wood'};
function pieces(a){
 const par=new Map();tris.forEach((t,i)=>{if(t.x1<a.x0-.07||t.x0>a.x1+.07||t.z1<a.z0-.07||t.z0>a.z1+.07)return;const c=chef(i);if(!par.has(c))par.set(c,[]);});
 tris.forEach((t,i)=>{const c=chef(i);if(par.has(c))par.get(c).push(t);});
 const out=[],m=.55;
 for(const l of par.values()){
  const x0=Math.min(...l.map(t=>t.x0)),x1=Math.max(...l.map(t=>t.x1)),z0=Math.min(...l.map(t=>t.z0)),z1=Math.max(...l.map(t=>t.z1)),haut=Math.max(...l.map(t=>t.haut)),s=SURFACE[l[0].role]||'concrete',y0=l[0].y0;
  // petite pièce, ou pièce longue et pleine : une boîte ; sinon (cadre de porte, mur, relief) seule la partie proche, en rectangles de 5 cm
  const petite=(x1-x0)<.62&&(z1-z0)<.62;
  const P=.05,X=petite?x0:Math.max(x0,a.x0-m),Zz=petite?z0:Math.max(z0,a.z0-m),nx=Math.max(1,Math.round((Math.min(x1,a.x1+m)-X)/P)),nz=Math.max(1,Math.round((Math.min(z1,a.z1+m)-Zz)/P));
  if(petite){out.push([x0,x1,z0,z1,haut,y0,s]);continue;}
  const longue=Math.min(x1-x0,z1-z0)<.12&&Math.max(x1-x0,z1-z0)<9,XX=longue?x0:X,ZZ=longue?z0:Zz,mx=longue?Math.max(1,Math.round((x1-x0)/P)):nx,mz=longue?Math.max(1,Math.round((z1-z0)/P)):nz,px=longue?(x1-x0)/mx:P,pz=longue?(z1-z0)/mz:P,g=new Uint8Array(mx*mz);
  for(const t of l){const i0=Math.max(0,Math.floor((t.x0-XX-.03)/px)),i1=Math.min(mx-1,Math.floor((t.x1-XX+.03)/px)),k0=Math.max(0,Math.floor((t.z0-ZZ-.03)/pz)),k1=Math.min(mz-1,Math.floor((t.z1-ZZ+.03)/pz));for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++)if(!g[k*mx+i]&&proche(t.P,XX+(i+.5)*px,ZZ+(k+.5)*pz,.03))g[k*mx+i]=1;}
  for(const [i,k,w,d] of rectangles(g,mx,mz,longue?1:3))out.push([XX+i*px,XX+(i+w)*px,ZZ+k*pz,ZZ+(k+d)*pz,haut,y0,s]);
 }
 return out;
}
// une tôle sans épaisseur aurait une aire nulle et se fondrait avec sa voisine en fermant la porte entre les deux
const epais=([a,b,c,d,...e])=>{const u=Math.max(0,.06-(b-a))/2,v=Math.max(0,.06-(d-c))/2;return [a-u,b+u,c-v,d+v,...e];};
const aire=b=>(b[1]-b[0])*(b[3]-b[2]);
function fusion(B){for(let ch=true;ch;){ch=false;for(let i=0;i<B.length&&!ch;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(Math.abs(a[5]-b[5])>.05)continue;const u=[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4]),a[5],aire(a)>aire(b)?a[6]:b[6]];if(aire(u)<=(aire(a)+aire(b))*1.12+.012){B[i]=u;B.splice(j,1);ch=true;break;}}}return B;}
const autour=(x0,x1,z0,z1)=>{const s=new Set();for(let k=Math.floor(z0);k<=Math.floor(z1);k++)for(const V of entiers.get(k)||[])if(Math.max(V[0][0],V[1][0],V[2][0])>=x0&&Math.min(V[0][0],V[1][0],V[2][0])<=x1&&Math.max(V[0][2],V[1][2],V[2][2])>=z0&&Math.min(V[0][2],V[1][2],V[2][2])<=z1)s.add(V);return [...s];};
// vraies pièces d'une boîte vues de face : null si la face est pleine, sinon rectangles [u0,u1,y0,y1,p0,p1] (u : grand axe, p : profondeur)
function ajours(b){let j;for(const pas of [.04,.07,.11,.16]){j=vuDeFace(b,pas);if(!j||j.out.length<=12)return j;}j.out.length=12;return j;}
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
let S=[],etat=amas(marchable(S));console.log('avant',etat.aire.toFixed(2),'m² où la caméra entre dans un objet,',etat.A.length,'endroits');
if(VERIF){
 for(const a of etat.A.sort((p,q)=>q.n-p.n).slice(0,20))console.log('  n'+a.n,'x',a.x0.toFixed(1)+'…'+a.x1.toFixed(1),'z',a.z0.toFixed(1)+'…'+a.z1.toFixed(1));
 // tirs horizontaux sur chaque boîte ajoutée : tout impact doit toucher une matière visible (20 cm)
 const {traceShotCollider}=await import(R+'world-collision.js');let tirs=0,vides=0;const ou=new Map();
 const dist=(q,V)=>{let m=1e9;for(let a=0;a<=6;a++)for(let b=0;b<=6-a;b++){const c=6-a-b;m=Math.min(m,Math.hypot(...[0,1,2].map(e=>(V[0][e]*a+V[1][e]*b+V[2][e]*c)/6-q[e])));}const n=[(V[1][1]-V[0][1])*(V[2][2]-V[0][2])-(V[1][2]-V[0][2])*(V[2][1]-V[0][1]),(V[1][2]-V[0][2])*(V[2][0]-V[0][0])-(V[1][0]-V[0][0])*(V[2][2]-V[0][2]),(V[1][0]-V[0][0])*(V[2][1]-V[0][1])-(V[1][1]-V[0][1])*(V[2][0]-V[0][0])],l=Math.hypot(...n)||1,d=[0,1,2].reduce((s,e)=>s+(q[e]-V[0][e])*n[e]/l,0),p=[0,1,2].map(e=>q[e]-n[e]/l*d);let s=0,ok=true;for(let i=0;i<3;i++){const u=V[i],v=V[(i+1)%3],c=(v[1]-u[1])*(p[2]-u[2])-(v[2]-u[2])*(p[1]-u[1]),c2=(v[2]-u[2])*(p[0]-u[0])-(v[0]-u[0])*(p[2]-u[2]),c3=(v[0]-u[0])*(p[1]-u[1])-(v[1]-u[1])*(p[0]-u[0]),g=c*n[0]+c2*n[1]+c3*n[2];if(g<-1e-7*l)ok=false;}return ok?Math.min(m,Math.abs(d)):m;};
 for(const o of collisions){if(!String(o.kind).startsWith('decor-')||o.ballistic===false)continue;const pres=autour(o.x-o.hx-.1,o.x+o.hx+.1,o.z-o.hz-.1,o.z+o.hz+.1);
  for(const [ax,az] of [[1,0],[0,1]])for(let u=-.9;u<=.91;u+=.3)for(let v=.06;v<.99;v+=.11){const y=(o.y||0)+o.height*v,A={x:o.x+(ax?-3:o.hx*u),y,z:o.z+(az?-3:o.hz*u)},B={x:o.x+(ax?3:o.hx*u),y,z:o.z+(az?3:o.hz*u)},h=traceShotCollider(A,B,o);if(!h)continue;tirs++;
   const q=[A.x+(B.x-A.x)*h.t,y,A.z+(B.z-A.z)*h.t];if(!pres.some(V=>dist(q,V)<.2)){vides++;ou.set(o.kind,(ou.get(o.kind)||0)+1);}}}
 console.log('tirs',tirs,'arrêtés dans le vide',vides);for(const [k,n] of [...ou].sort((a,b)=>b[1]-a[1]).slice(0,14)){const o=collisions.find(c=>c.kind===k);console.log('  ',k,n,'x',o.x.toFixed(2),'z',o.z.toFixed(2),(2*o.hx).toFixed(2)+'×'+(2*o.hz).toFixed(2),'h',o.height,o.shotParts?.length||'plein');}
 process.exit();
}
for(let tour=0;tour<4&&etat.aire>.02;tour++){for(const a of etat.A)S.push(...pieces(a).map(epais));S=fusion(S);etat=amas(marchable(S));console.log('tour',tour+1,etat.aire.toFixed(2),'m²,',etat.A.length,'endroits,',S.length,'boîtes');}
const f=(v,d=2)=>+v.toFixed(d);let parts=0;
const lignes=S.sort((a,b)=>b[3]-a[3]).map(b=>{const j=ajours(b),l=[f((b[0]+b[1])/2,3),f((b[2]+b[3])/2,3),f(Math.max(.06,b[1]-b[0])),f(Math.max(.06,b[3]-b[2])),f(Math.min(5.6,b[4]-b[5])),f(b[5]),b[6]];
 if(j){parts+=j.out.length;l.push(j.out.map(([u0,u1,v0,v1,p0,p1])=>(j.lx?[u0,u1,v0,v1,p0,p1]:[p0,p1,v0,v1,u0,u1]).map(v=>f(v))));}return l;});
// Emprises déclarées à la main : hauteur et pièces réellement visibles (10 cm de marge autour de l'emprise).
const E=new Map(),cle=([x,z,hx,hz])=>[x,z,hx,hz].map(v=>v.toFixed(3)).join(',');
for(const s of [W.COLLIDERS,W.BIS_ARCHIVE_BALLISTICS,...Object.values(W.FIELD_SECTORS).flatMap(s=>[s.props||[],s.walls||[]])])for(const p of s)E.set(cle(p),p);
const vides=[];let ajourees=0;
const mesures=[...E.values()].map(p=>{
 const [x,z,hx,hz]=p,b=[x-hx-.1,x+hx+.1,z-hz-.1,z+hz+.1],y0=sol(x,z),V=autour(...b);let haut=0;const aires={};
 for(const v of V){const h=Math.max(v[0][1],v[1][1],v[2][1]);if(h>y0+.3)haut=Math.max(haut,h);}
 if(haut<=y0+.3){vides.push(p);return null;}
 let H=Math.min(5.6,haut-y0),j=ajours([x-hx,x+hx,z-hz,z+hz,y0+H,y0]);if(j)j=ajours([...b,y0+H,y0]); // pleine : une boîte ; sinon ses vraies pièces, marge comprise
 if(j&&!j.out.length){vides.push(p);return null;}
 // hauteur : ce qui tient depuis le sol (un auvent ou un tablier au-dessus reste une pièce pour les tirs, pas un objet à enjamber)
 if(j){let h=0;for(const q of [...j.out].sort((a,b)=>a[2]-b[2]))if(q[2]<=h+.4)h=Math.max(h,q[3]);H=h||Math.max(...j.out.map(q=>q[3]));ajourees++;}
 const s=SURFACE[tris.find(t=>t.x1>b[0]&&t.x0<b[1]&&t.z1>b[2]&&t.z0<b[3])?.role]||'concrete';
 return [x,z,hx,hz,f(H),f(y0),s,...(j?[j.out.map(([u0,u1,v0,v1,p0,p1])=>(j.lx?[u0,u1,v0,v1,p0,p1]:[p0,p1,v0,v1,u0,u1]).map(v=>f(v)))]:[])];
}).filter(Boolean);
console.log('emprises mesurées',mesures.length,'dont',ajourees,'ajourées ; sans matière visible',vides.length);for(const v of vides)console.log('  vide',v.slice(0,4).join(' '));
writeFileSync(R+'m01-solides.js',TETE+`export const M01_SOLIDES=Object.freeze([\n${lignes.map(b=>' '+JSON.stringify(b)).join(',\n')}\n]);
// Emprises déclarées à la main, mesurées sur le décor visible : [x, z, demi-largeur, demi-profondeur, hauteur, sol, matière, pièces]
export const M01_MESURES=Object.freeze([\n${mesures.map(b=>' '+JSON.stringify(b)).join(',\n')}\n]);\n`);
console.log('écrit',lignes.length,'boîtes dont',lignes.filter(l=>l[7]).length,'ajourées,',parts,'pièces pour les tirs');
