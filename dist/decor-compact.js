// Géométrie compacte des décors Blender. Les positions restent sur 16 bits, telles que dans les fichiers : la carte graphique les
// décode (m18-rendu.js) et ce module les lit côté processeur (impacts, plafonds, portes). Moitié moins de mémoire qu'en flottants.
// `geometry.userData.pw` = {lo, pas} : origine de la zone et valeur d'un cran, en mètres, sur chaque axe.
export function lecteur(geometry){
 const a=geometry.attributes.position.array,q=geometry.userData.pw;
 if(!q)return (i,v)=>v.fromArray(a,i*3);
 const [x,y,z]=q.lo,[dx,dy,dz]=q.pas;
 return (i,v)=>{i*=4;v.x=x+a[i]*dx;v.y=y+a[i+1]*dy;v.z=z+a[i+2]*dz;return v;};
}
// Partage une liste de triangles en morceaux voisins : ce qui est hors du champ n'est ni dessiné, ni examiné par une balle.
export function decoupe(position,index,{lo,pas},{max=6000,mini=14}={}){
 const n=index.length/3,ordre=new Uint32Array(n),cx=new Float32Array(n),cz=new Float32Array(n),sortie=new index.constructor(index.length),morceaux=[];
 for(let t=0;t<n;t++){
  const a=index[t*3]*4,b=index[t*3+1]*4,c=index[t*3+2]*4;ordre[t]=t;
  cx[t]=(position[a]+position[b]+position[c])/3*pas[0];cz[t]=(position[a+2]+position[b+2]+position[c+2])/3*pas[2];
 }
 const pile=[[0,n]];
 while(pile.length){
  const [d,f]=pile.pop();let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,sx=0,sz=0;
  for(let i=d;i<f;i++){const t=ordre[i],x=cx[t],z=cz[t];if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;sx+=x;sz+=z;}
  if(f-d>max&&Math.max(x1-x0,z1-z0)>mini){
   const c=x1-x0>z1-z0?cx:cz,pivot=(c===cx?sx:sz)/(f-d);let i=d,j=f-1;
   while(i<=j){if(c[ordre[i]]<pivot)i++;else{const t=ordre[i];ordre[i]=ordre[j];ordre[j--]=t;}}
   if(i>d&&i<f){pile.push([i,f],[d,i]);continue;}
  }
  for(let i=d;i<f;i++){const t=ordre[i]*3;sortie[i*3]=index[t];sortie[i*3+1]=index[t+1];sortie[i*3+2]=index[t+2];}
  morceaux.push(sortie.subarray(d*3,f*3));
 }
 return morceaux;
}
// Géométrie d'un morceau : sommets partagés avec les autres, triangles et volume propres (three.js ne sait pas lire ces positions).
export function morceau(T,attributs,index,pw){
 const g=new T.BufferGeometry(),p=attributs.position.array,m=[65535,65535,65535],M=[0,0,0],{lo,pas}=pw;
 for(const [nom,a] of Object.entries(attributs))g.setAttribute(nom,a);
 g.setIndex(new T.BufferAttribute(index,1));g.userData.pw=pw;
 for(let i=0;i<index.length;i++)for(let k=0,j=index[i]*4;k<3;k++,j++){const v=p[j];if(v<m[k])m[k]=v;if(v>M[k])M[k]=v;}
 const box=g.boundingBox=new T.Box3();
 box.min.set(lo[0]+m[0]*pas[0],lo[1]+m[1]*pas[1],lo[2]+m[2]*pas[2]);box.max.set(lo[0]+M[0]*pas[0],lo[1]+M[1]*pas[1],lo[2]+M[2]*pas[2]);
 g.boundingSphere=box.getBoundingSphere(new T.Sphere());
 return g;
}
// Version « de loin » d'une liste de triangles, sur les mêmes sommets : les points d'une même maille de `maille` mètres tournés du même
// côté n'en font plus qu'un (`classe` : et de la même matière). Arrondis, chanfreins et petites pièces s'effacent ; faces, câbles et silhouettes restent.
export function allege(position,normal,{pas},{maille=.03,fil=.010,barre=.016,classe=null}={}){
 const n=position.length/4,rep=new Uint32Array(n),taille=1<<Math.ceil(Math.log2(n*2+1)),table=new Int32Array(taille).fill(-1),cle=new Float64Array(n),case_=new Float64Array(n);
 const [dx,dy,dz]=pas,k=1/maille;
 for(let i=0,j=0;i<n;i++,j+=4){
  const a=Math.floor(position[j]*dx*k),b=Math.floor(position[j+1]*dy*k),c=Math.floor(position[j+2]*dz*k),x=normal[j],y=normal[j+1],z=normal[j+2],ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
  const face=ay>=ax&&ay>=az?(y>0?0:1):ax>=az?(x>0?2:3):z>0?4:5,m=(a*8192+b)*8192+c,rang=classe?face+classe[i]*6:face,q=m*512+rang;case_[i]=m;cle[i]=q;
  let h=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791)^Math.imul(rang,2654435))&(taille-1);
  while(table[h]>=0&&cle[table[h]]!==q)h=(h+1)&(taille-1);
  if(table[h]<0)table[h]=i;rep[i]=table[h];
 }
 const P=(i,e,d)=>position[i*4+e]*d,mesure=(a,b,c)=>{       // deux fois l'aire, et le plus grand côté
  const ux=P(b,0,dx)-P(a,0,dx),uy=P(b,1,dy)-P(a,1,dy),uz=P(b,2,dz)-P(a,2,dz),vx=P(c,0,dx)-P(a,0,dx),vy=P(c,1,dy)-P(a,1,dy),vz=P(c,2,dz)-P(a,2,dz),wx=vx-ux,wy=vy-uy,wz=vz-uz;
  return [Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx),Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz))];
 };
 return index=>{
  const sortie=new index.constructor(index.length);let o=0;
  for(let t=0;t<index.length;t+=3){
   const a=rep[index[t]],b=rep[index[t+1]],c=rep[index[t+2]];
   if(a===b||b===c||a===c){
    // plus étroit que la maille : un montant ou une latte garde sa face d'origine, le pan d'un arrondi se fond dans son voisin.
    const [aire,grand]=mesure(index[t],index[t+1],index[t+2]);if(aire>=barre*grand&&grand>maille*4){sortie[o++]=index[t];sortie[o++]=index[t+1];sortie[o++]=index[t+2];}
    continue;
   }
   if(case_[a]===case_[b]||case_[b]===case_[c]||case_[a]===case_[c]){
    // deux points dans la même maille : une bande étroite ; un câble ou une barre se garde, un chanfrein non.
    const [aire,grand]=mesure(a,b,c);if(aire<fil*grand)continue;
   }
   sortie[o++]=a;sortie[o++]=b;sortie[o++]=c;
  }
  return sortie.slice(0,o);
 };
}
// Ne garde que les sommets encore utilisés, et des index de 16 bits quand ils suffisent.
export function resserre(attributs,morceaux,n){
 const place=new Int32Array(n).fill(-1);let m=0;
 for(const ids of morceaux)for(let i=0;i<ids.length;i++)if(place[ids[i]]<0)place[ids[i]]=m++;
 const listes=morceaux.map(ids=>{const r=new (m<65536?Uint16Array:Uint32Array)(ids.length);for(let i=0;i<ids.length;i++)r[i]=place[ids[i]];return r;}),out={};
 for(const [nom,a] of Object.entries(attributs)){const c=a.length/n,b=new a.constructor(m*c);for(let i=0;i<n;i++){const j=place[i];if(j>=0)for(let k=0;k<c;k++)b[j*c+k]=a[i*c+k];}out[nom]=b;}
 return {attributs:out,morceaux:listes};
}
