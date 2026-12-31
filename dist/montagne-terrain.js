// Massif du refuge : 1 280 m sur 1 280 autour de la vallée AEGIS. Module pur : relief exact des triangles affichés, pentes, eau,
// arbres, rochers et bâtiments. Tant que le relief n'est pas chargé, la vallée d'origine reste seule.
// Données : tools/blender/montagne/emballer.py.
export const N=641,PAS=2,X0=-640,Z0=-720,X1=640,Z1=560;
/** Cœur : la vallée d'origine, son décor et sa grille de conduite de 25 cm. */
export const COEUR=Object.freeze({x0:-44,x1:44,z0:-14,z1:50});
export const dansCoeur=(x,z)=>x>COEUR.x0&&x<COEUR.x1&&z>COEUR.z0&&z<COEUR.z1;
export const PENTE_MAX=1.0,GUE=.9,PLAFOND=430,MARGE=20;
const URL_MASSIF=new URL('./assets/montagne/massif.bin.gz?v=2',import.meta.url);
let etat=null,attente=null;
const fract=v=>v-Math.floor(v),hasard=(i,k)=>fract(Math.sin((i+1)*12.9898+k*78.233)*43758.5453);
export {hasard};
export function lireMassif(buffer){
 const o=buffer instanceof ArrayBuffer?new Uint8Array(buffer):new Uint8Array(buffer.buffer,buffer.byteOffset,buffer.byteLength),d=new DataView(o.buffer,o.byteOffset,o.byteLength);
 if(d.getUint32(0,false)!==0x50574d31)throw Error('Relief illisible');
 const n=d.getUint32(4,true),T=JSON.parse(new TextDecoder().decode(o.subarray(8,8+n))),base=8+n,copie=(i,l)=>o.slice(base+i,base+i+l).buffer;
 T.u1=(i,n)=>new Uint8Array(copie(i,n));T.i1=(i,n)=>new Int8Array(copie(i,n));T.u2=(i,n)=>new Uint16Array(copie(i,n*2));T.i2=(i,n)=>new Int16Array(copie(i,n*2));T.u4=(i,n)=>new Uint32Array(copie(i,n*4));T.f4=(i,n)=>new Float32Array(copie(i,n*4));return T;
}
function decoder(T,relief=T.relief,N=641,unite=100){
 const n=N*N,b=T.u1(relief,n*2),h=new Float32Array(n),av=new Uint16Array(N);
 for(let j=0;j<N;j++){let v=0;for(let i=0;i<N;i++){const k=j*N+i;let d=b[k]|b[n+k]<<8;if(i>0&&j>0)d=(d+av[i])&65535;if(i===0&&j>0)d=(d+av[0])&65535;
   if(i>0)av[i]=d;v=i===0?d:(v+d)&65535;if(i===0)av[0]=v;h[k]=(v>50000?v-65536:v)/unite;}}
 return h;
}
/** Relief des chaînes autour de la carte : un point tous les 10 m sur 6 400 m, ou tous les 20 m sur les profils légers. */
export function reliefLointain(T,leger=false){
 const L=T.loin,H=decoder(T,L.relief,L.n,10);if(!leger)return {...L,H};
 const n=(L.n+1)/2,h=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)h[j*n+i]=H[j*2*L.n+i*2];return {...L,n,pas:L.pas*2,H:h};
}
/** Tronc : rayon au pied, en mètres, selon la hauteur et l'espèce. */
export const rayonTronc=(h,e)=>.045+h*(e===1?.010:.012);
export const ENTERRE=.14,CIME=[.23,.18,.27,.10];
function construire(T){
 const H=decoder(T),mat=T.u1(T.matiere,N*N),A=T.arbres,R=T.rochers,ap=T.u2(A.p,A.nb*2),ah=T.u1(A.h,A.nb),ae=T.u1(A.e,A.nb),rp=T.u2(R.p,R.nb*2),rt=T.u1(R.t,R.nb);
 const Q=T.riviere,axe=T.f4(Q.p,Q.nb*2),P=T.pont,m={T,H,mat,riviere:{...Q,axe},pont:{x:P[0],z0:P[1],z1:P[2],y:P[3],demi:P[4]},lac:{x:T.lac[0],z:T.lac[1],y:T.lac[2]},arbres:{nb:A.nb,x:new Float32Array(A.nb),y:new Float32Array(A.nb),z:new Float32Array(A.nb),h:new Float32Array(A.nb),e:ae},rochers:{nb:R.nb,x:new Float32Array(R.nb),y:new Float32Array(R.nb),z:new Float32Array(R.nb),t:new Float32Array(R.nb)}};
 const alt=(x,z)=>hauteur(H,x,z);
 for(let i=0;i<A.nb;i++){const a=m.arbres,x=a.x[i]=ap[i*2]/50+X0,z=a.z[i]=ap[i*2+1]/50+Z0;a.h[i]=ah[i]/12;a.y[i]=alt(x,z)-.06;}
 for(let i=0;i<R.nb;i++){const r=m.rochers,x=r.x[i]=rp[i*2]/50+X0,z=r.z[i]=rp[i*2+1]/50+Z0,t=r.t[i]=rt[i]/60;r.y[i]=alt(x,z)-ENTERRE*t;}
 // cases de 4 m : chaque obstacle est inscrit dans toutes celles qu'il touche
 const C=320,nb=new Uint32Array(C*C+1),S=[];
 const total=A.nb+R.nb+T.obstacles.length,sx=new Float32Array(total),sz=new Float32Array(total),sr=new Float32Array(total),sy=new Float32Array(total),sh=new Float32Array(total),g=new Uint8Array(total);   // genre : 0 tronc, 1 rocher, 2 boîte, 3 mât
 for(let i=0;i<A.nb;i++){sx[i]=m.arbres.x[i];sz[i]=m.arbres.z[i];sy[i]=m.arbres.y[i];sh[i]=m.arbres.h[i];sr[i]=rayonTronc(sh[i],ae[i]);}
 for(let i=0,k=A.nb;i<R.nb;i++,k++){const t=m.rochers.t[i];g[k]=1;sx[k]=m.rochers.x[i];sz[k]=m.rochers.z[i];sy[k]=m.rochers.y[i];sh[k]=t*.94;sr[k]=t*.80;}
 T.obstacles.forEach((o,i)=>{const k=A.nb+R.nb+i;g[k]=o[3]<0?3:2;sx[k]=o[0];sz[k]=o[1];sy[k]=(o[6]??alt(o[0],o[1]))-.4;sh[k]=o[5]+.4;sr[k]=o[3]<0?o[2]:Math.hypot(o[2],o[3]);});
 const portee=k=>g[k]?sr[k]+.02:Math.max(.42,sh[k]*CIME[ae[k]]),pour=(k,f)=>{const r=portee(k),i0=Math.max(0,Math.floor((sx[k]-r-X0)/4)),i1=Math.min(C-1,Math.floor((sx[k]+r-X0)/4)),j0=Math.max(0,Math.floor((sz[k]-r-Z0)/4)),j1=Math.min(C-1,Math.floor((sz[k]+r-Z0)/4));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(j*C+i);};
 for(let k=0;k<total;k++)pour(k,c=>nb[c+1]++);for(let c=0;c<C*C;c++)nb[c+1]+=nb[c];const liste=new Uint32Array(nb[C*C]),place=nb.slice();for(let k=0;k<total;k++)pour(k,c=>{liste[place[c]++]=k;});
 Object.assign(m,{C,debut:nb,liste,sx,sz,sr,sy,sh,g,boites:T.obstacles,k0:A.nb+R.nb,vu:new Uint32Array(total),tour:0,toit:{...T.toit,t:T.i2(T.toit.p,T.toit.w*T.toit.h)}});return m;
}
/** Hauteur du triangle affiché : chaque case de 2 m est coupée de (i,j) à (i+1,j+1). */
function hauteur(H,x,z){
 const u=Math.max(0,Math.min(N-1.0001,(x-X0)/PAS)),v=Math.max(0,Math.min(N-1.0001,(z-Z0)/PAS)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*N+i,h0=H[k],h2=H[k+N+1];
 return a>=b?h0+(H[k+1]-h0)*a+(h2-H[k+1])*b:h0+(H[k+N]-h0)*b+(h2-H[k+N])*a;
}
function pente(H,x,z){
 const u=Math.max(0,Math.min(N-1.0001,(x-X0)/PAS)),v=Math.max(0,Math.min(N-1.0001,(z-Z0)/PAS)),i=Math.floor(u),j=Math.floor(v),k=j*N+i,h0=H[k],h2=H[k+N+1];
 return u-i>=v-j?Math.hypot(H[k+1]-h0,h2-H[k+1])/PAS:Math.hypot(h2-H[k+N],H[k+N]-h0)/PAS;
}
async function telecharger(){
 const r=await fetch(URL_MASSIF);if(!r.ok)throw Error('Relief du massif absent');const o=new Uint8Array(await r.arrayBuffer());
 return o[0]===0x1f?new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():o.buffer;
}
/** Charge le massif une seule fois. Les essais Node donnent directement le fichier décompressé. */
export function chargerMontagne(buffer=null){
 if(etat)return Promise.resolve(etat);if(buffer){etat=construire(lireMassif(buffer));return Promise.resolve(etat);}
 return attente??=telecharger().then(b=>etat=construire(lireMassif(b))).catch(e=>{attente=null;throw e;});
}
export const massif=()=>etat;
/** Le massif répond-il en ce point ? */
export const auMassif=(x,z)=>!!etat&&!dansCoeur(x,z);
const caseDe=(x,z)=>{const i=Math.floor((x-X0)/4),j=Math.floor((z-Z0)/4);return i<0||j<0||i>=320||j>=320?-1:j*320+i;};
export const dansCarte=(x,z,m=MARGE)=>x>X0+m&&x<X1-m&&z>Z0+m&&z<Z1-m;
/** Tablier du pont, plein : on roule dessus, on ne passe pas dessous. */
export const surPont=(x,z)=>{const p=etat.pont;return Math.abs(x-p.x)<p.demi+.3&&z>p.z0-.3&&z<p.z1+.3;};
export const solMassif=(x,z)=>surPont(x,z)?Math.max(etat.pont.y,hauteur(etat.H,x,z)):hauteur(etat.H,x,z);
export const penteMassif=(x,z)=>surPont(x,z)?0:pente(etat.H,x,z);
/** Rivière de Vesper : axe z(x), demi-largeur et niveau de l'eau, sur toute la largeur du relief lointain. */
export function riviereEn(x){const r=etat.riviere,u=Math.max(0,Math.min(r.nb-1.0001,(x-r.x0)/r.pas)),i=Math.floor(u),a=u-i,q=r.axe;return {z:q[i*2]*(1-a)+q[i*2+2]*a,demi:q[i*2+1]*(1-a)+q[i*2+3]*a,y:r.y0+r.pente*x};}
export const profondeurRiviere=(x,z)=>{if(z<300||surPont(x,z))return -1;const r=riviereEn(x);return Math.abs(z-r.z)<r.demi+40?r.y-hauteur(etat.H,x,z):-1;};
/** Profondeur d'eau, lac ou rivière ; négative au sec. */
export const profondeurEau=(x,z)=>Math.max(profondeurLac(x,z),profondeurRiviere(x,z));
/** Dessus de la falaise, au nord de la grille de conduite de la vallée. */
export function dessusFalaise(x,z){const t=etat.toit,u=Math.max(0,Math.min(t.w-1.001,x-t.x0-.5)),v=Math.max(0,Math.min(t.h-1.001,z-t.z0-.5)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*t.w+i;return ((t.t[k]*(1-a)+t.t[k+1]*a)*(1-b)+(t.t[k+t.w]*(1-a)+t.t[k+t.w+1]*a)*b)/100;}
export const profondeurLac=(x,z)=>{const l=etat.lac;return Math.hypot(x-l.x,z-l.z)<190?l.y-solMassif(x,z):-1;};
const dansBoite=(b,x,z,r=0)=>{const c=Math.cos(b[4]),s=Math.sin(b[4]),dx=x-b[0],dz=z-b[1];return Math.abs(dx*c-dz*s)<b[2]+r&&Math.abs(dx*s+dz*c)<b[3]+r;};
/** Sol sous les roues et les pieds : les petites pierres se franchissent. */
export function roulantMassif(x,z){
 const m=etat;let h=solMassif(x,z);const c=caseDe(x,z);if(c<0)return h;
 for(let q=m.debut[c];q<m.debut[c+1];q++){const k=m.liste[q];if(m.g[k]!==1||m.sh[k]>=.44)continue;const d=Math.hypot(x-m.sx[k],z-m.sz[k])/m.sr[k];if(d<1)h=Math.max(h,m.sy[k]+m.sh[k]*Math.sqrt(1-d*d));}
 return h;
}
export function bloqueMassif(x,z){
 if(!dansCarte(x,z))return true;const m=etat;if(penteMassif(x,z)>PENTE_MAX||profondeurEau(x,z)>GUE)return true;
 const c=caseDe(x,z);for(let q=m.debut[c];q<m.debut[c+1];q++){const k=m.liste[q],g=m.g[k];if(g===2){if(dansBoite(m.boites[k-m.k0],x,z))return true;continue;}if(g===1&&m.sh[k]<.44)continue;const r=g===0?Math.max(.24,m.sr[k]):m.sr[k],dx=x-m.sx[k],dz=z-m.sz[k];if(dx*dx+dz*dz<r*r)return true;}
 return false;
}
const MATIERE=['grass','gravel','gravel','grass','grass'],ADHERENCE=[.74,.82,.84,.52,.70];
const caseMat=(x,z)=>etat.mat[Math.max(0,Math.min(N-1,Math.round((z-Z0)/PAS)))*N+Math.max(0,Math.min(N-1,Math.round((x-X0)/PAS)))];
export const matiereMassif=(x,z)=>surPont(x,z)?'gravel':MATIERE[caseMat(x,z)];
export const adherenceMassif=(x,z)=>surPont(x,z)?.86:ADHERENCE[caseMat(x,z)];
/** Ce que l'appareil en vol ne traverse pas : sol, lac, cimes, rochers, bâtiments. Infini hors de la carte. */
export function surfaceMassif(x,z){
 if(!dansCarte(x,z,MARGE-8))return Infinity;const m=etat;let h=solMassif(x,z);if(profondeurLac(x,z)>0)h=m.lac.y;else if(profondeurRiviere(x,z)>0)h=riviereEn(x).y;
 const c=caseDe(x,z);for(let q=m.debut[c];q<m.debut[c+1];q++){const k=m.liste[q],g=m.g[k];if(g===2){const b=m.boites[k-m.k0];if(dansBoite(b,x,z,.2))h=Math.max(h,m.sy[k]+m.sh[k]);continue;}
  const d=Math.hypot(x-m.sx[k],z-m.sz[k]);if(g===0){const r=m.sh[k]*CIME[m.arbres.e[k]]*.82;if(d<r)h=Math.max(h,m.sy[k]+m.sh[k]*(1-d/r*.86));}else if(d<m.sr[k])h=Math.max(h,m.sy[k]+(g===1?m.sh[k]*Math.sqrt(1-d*d/(m.sr[k]*m.sr[k])):m.sh[k]));}
 return h;
}
/** Premier point sous le relief ; le pas grandit avec la hauteur libre. */
export function rayonSol(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz);if(L<1e-6)return null;const libre=t=>a.y+dy*t-solMassif(a.x+dx*t,a.z+dz*t)-.018;
 let t=0,avant=0,c=libre(0);while(t<1){avant=t;t=Math.min(1,t+Math.max(.2,c*.3)/L);c=libre(t);if(c<0){let l=avant,r=t;for(let i=0;i<7;i++){const m=(l+r)/2;if(libre(m)<0)r=m;else l=m;}return r;}}
 return null;
}
/** Premier rocher, bâtiment ou tronc. Un tronc est ignoré par les rayons courts : la caméra ne saute pas à chaque arbre. */
export function rayonVolume(a,b){
 const m=etat,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,D=Math.hypot(dx,dz),L=Math.hypot(D,dy);if(L<1e-6)return null;const court=L<18,tour=++m.tour,n=Math.max(1,Math.ceil(D/1.5));let mieux=2;
 for(let i=0;i<=n;i++){const t0=i/n;if(t0-1.5/Math.max(D,1.5)>mieux)break;const c=caseDe(a.x+dx*t0,a.z+dz*t0);if(c<0)continue;
  for(let q=m.debut[c];q<m.debut[c+1];q++){const k=m.liste[q],g=m.g[k];if(m.vu[k]===tour)continue;m.vu[k]=tour;if(g===0&&court)continue;let e=0,s=1;
   if(g===2){const o=m.boites[k-m.k0],co=Math.cos(o[4]),si=Math.sin(o[4]),ox=a.x-o[0],oz=a.z-o[1];for(const [p,v,l]of [[ox*co-oz*si,dx*co-dz*si,o[2]],[ox*si+oz*co,dx*si+dz*co,o[3]]]){if(Math.abs(v)<1e-9){if(Math.abs(p)>l)e=2;continue;}const u=(-l-p)/v,w=(l-p)/v;e=Math.max(e,Math.min(u,w));s=Math.min(s,Math.max(u,w));}}
   else{const ox=a.x-m.sx[k],oz=a.z-m.sz[k],A=dx*dx+dz*dz,B=ox*dx+oz*dz,Q=ox*ox+oz*oz-m.sr[k]*m.sr[k];if(A<1e-9){if(Q>0)continue;}else{const d=B*B-A*Q;if(d<0)continue;const r=Math.sqrt(d);e=Math.max(e,(-B-r)/A);s=Math.min(s,(-B+r)/A);}}
   const bas=m.sy[k],haut=bas+m.sh[k];if(Math.abs(dy)<1e-9){if(a.y<bas||a.y>haut)continue;}else{const u=(bas-a.y)/dy,w=(haut-a.y)/dy;e=Math.max(e,Math.min(u,w));s=Math.min(s,Math.max(u,w));}
   if(e<=s&&e<mieux)mieux=e;}}
 return mieux<=1?mieux:null;
}
/** Lieu le plus proche, pour le tableau de bord. */
const NOMS={belvedere:'Belvédère',guet:'Tour de guet',lac:'Lac',sud:'Pont de Vesper','col-ouest':'Col ouest',cabane:'Refuge forestier',sommet:'Sommet'};
export function lieuMassif(x,z){if(!auMassif(x,z))return null;let nom=null,d=70;for(const a of etat.T.aires){const q=Math.hypot(x-a[1],z-a[2]);if(q<d&&NOMS[a[0]]){d=q;nom=NOMS[a[0]];}}return nom;}
