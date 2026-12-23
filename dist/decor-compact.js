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
