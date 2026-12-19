/** Rock Face and Cliff Side photographic materials (Poly Haven, CC0), baked and budgeted per profile. */
function reloadPhoto(T,m,key,low){
 if(typeof document==='undefined')return Promise.resolve(false);
 const url=new URL('./assets/m21-geologie/'+key+(low?'-compact.webp':'-hd.webp'),import.meta.url);
 return new Promise(resolve=>new T.TextureLoader().load(url.href,t=>{
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:4;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.name=key+' · Poly Haven CC0';
  m.map=t;m.needsUpdate=true;resolve(true);
 },undefined,()=>resolve(false)));
}
export function attachCavePhotoMaterials(T,interior,exterior,low=false){
 return Promise.all([reloadPhoto(T,interior,'gres-fracture',low),reloadPhoto(T,exterior,'falaise-erodee',low)]);
}
const rim=[
 [-3.23,.02,84.82],[-3.13,.53,84.50],[-3.02,1.10,84.35],[-2.74,1.60,83.96],
 [-2.84,2.01,84.08],[-2.53,2.36,83.79],[-2.20,2.63,83.58],[-1.88,3.21,83.02],
 [-1.26,3.35,83.12],[-.91,3.75,82.88],[-.43,3.66,82.94],[-.02,3.89,83.08],
 [.47,3.51,83.43],[.89,3.48,83.31],[1.35,3.10,83.59],[1.62,3.21,83.69],
 [2.03,2.75,84.02],[2.43,2.64,84.18],[2.54,2.11,84.20],[2.83,1.98,84.27],
 [2.81,1.63,84.41],[3.16,1.27,84.61],[3.02,.68,84.86],[3.35,.03,85.04],
];
const lerp=(a,b,t)=>a+(b-a)*t;
const rand=n=>{let h=Math.imul(n+233,1597334677);h=Math.imul(h^(h>>>16),2246822519);return ((h^(h>>>13))>>>0)/4294967295;};
export const M21_PORTAL_APERTURE=Object.freeze(rim.map(p=>Object.freeze([...p])));
export function buildM21CavePortal(T,mat,{section,low=false}){
 const g=new T.BufferGeometry(),positions=[],colors=[],uvs=[],index=[];
 const rings=low?[0,1,2,3]:[0,.62,1,1.53,2.13,3],chain=low?rim.filter((_,i)=>i%2===0||i===11||i===23):rim;
 function point([X,H,Z],p,k){
  const [,cx,y]=section(Z),side=X<0?-1:1,rough=(rand(k*611+Math.floor(p*100)*133)-.5);
  if(p===0)return [cx+X,y+H,Z];
  if(p<1){
   // Inner bevel follows rock thickness, not a single plane through the whole aperture.
   return [cx+X*(1-.027*p)+rough*.05,y+H*(1-.059*p)+rough*.075,Z-p*2.35];
  }
  if(p===1)return [cx+X*1.019,y+H+.032,Z-.71];
  const d=p-1,arch=Math.min(1,H/1.03);
  return [cx+X+side*d*(Math.abs(X)>1.85?.84:.18)+rough*.29*d,
   y+H+arch*d*(.42+.45*rand(k*77))+(arch>.77?.23*d*rough:0),Z+d*(.96+.31*rand(k*307))+rough*.64*d];
 }
 function quad(a,b,c,d,seed,gloom){
  // Separate faces retain sharp bedding edges; use dominant axis in world metres.
  const v=b.map((x,i)=>x-a[i]),w=d.map((x,i)=>x-a[i]);
  let nx=v[1]*w[2]-v[2]*w[1],ny=v[2]*w[0]-v[0]*w[2],nz=v[0]*w[1]-v[1]*w[0],N=Math.hypot(nx,ny,nz)||1;
  nx/=N;ny/=N;nz/=N;
  const facing=Math.abs(nx*.39+ny*.53+nz*.69);
  const relief=lerp(.57,1.18,Math.min(1,gloom+.27*facing))*(.91+.18*rand(seed));
  const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
  const offset=rand(seed*17)*.085,i=positions.length/3;
  for(const [x,y,z] of [a,b,c,d]){
   positions.push(x,y,z);
   const U=(ax>az&&ax>ay?z:x)*.50, V=(ay>ax&&ay>az?z:y)*.53;
   uvs.push(U+offset,V-offset);
   colors.push(relief*.96,relief*.91,relief*.84);
  }
  if(seed%2===0)index.push(i,i+1,i+2,i,i+2,i+3);
  else index.push(i,i+1,i+3,i+1,i+2,i+3);
 }
 const rows=rings.map(p=>chain.map((data,k)=>point(data,p,k)));
 // Model tongues and pocketed crevices instead of a thin cut-out edge.
 for(let k=0;k<rows.length-1;k++)for(let j=0;j<chain.length-1;j++){
  const a=rows[k][j],b=rows[k][j+1],c=rows[k+1][j+1],d=rows[k+1][j];
  quad(a,b,c,d,k*157+j*29,k===0?.37:Math.min(.89,.46+k*.12));
 }
 // Tie the face into the surrounding right shoulder and deep left buttress.
 for(const side of [-1,1])for(let i=0;i<(low?3:6);i++){
  const zz=83.4+i*(low?1.43:.80),[,x,y,width]=section(zz);
  const z1=zz+(low?1.58:.96),[,cx,yy,w]=section(z1);
  const lean=(side===1?.44:.64)+.22*rand(i*71+side),t=1.38+rand(i*33+side)*.82;
  const path=[
   [x+side*(width+.15),y-.13,zz],
   [x+side*(width+lean),y+t,zz+.32],
   [x+side*(width+lean+1.25),y+t+.49,zz+.47],
   [cx+side*(w+1.32),yy-.47,z1],
  ];
  quad(...path,i*71+side,.65);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
 const o=new T.Mesh(g,mat);o.name='Débouché · épaisseur et fractures du grès';return {mesh:o,triangles:index.length/3};
}
