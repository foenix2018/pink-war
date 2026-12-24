// Planque : retire de l'ancien décor ce qui se trouve dans les pièces refaites dans Blender.
// Un grand sol ou un long mur qui dépasse d'une pièce est découpé net au bord ; ce qui vit (portes, habitants, présentoirs, écrans) reste.
export const PLANQUE_VIVANT=/Présentoirs officiels|recharge des deux sphères|sphère flottante|atelier des compagnons|Portes coulissantes|châssis d’assistance|Récepteur AEGIS|Monolithe M|personnages du refuge|séance de sport|HomePod|Enceinte connectée|vortex|Panorama Vesper|siège ergonomique|cuve graduée|films résiduels|Banc de NOX|NOX-1|NEXUS V9|VX-9 Orbital|VORTEX AR|Briefing · plans des niveaux|lumière poussiéreuse du puits|poussière dans le puits/i;
const EPS=1e-4;
const dansBoite=(p,b)=>p[0]>=b[0]-EPS&&p[0]<=b[3]+EPS&&p[1]>=b[1]-EPS&&p[1]<=b[4]+EPS&&p[2]>=b[2]-EPS&&p[2]<=b[5]+EPS;
// Morceaux d'un triangle situés hors d'une boîte. Chaque point porte ses poids sur les trois sommets d'origine.
export function horsBoite(poly,b){
 const dehors=[];let reste=poly;
 for(let a=0;a<3;a++)for(const [k,s] of [[a,-1],[a+3,1]]){
  if(reste.length<3)return dehors;
  const d=reste.map(q=>s*(q.p[a]-b[k])),avant=[],dedans=[];
  if(d.every(v=>v<=EPS))continue;
  if(d.every(v=>v>=-EPS)){dehors.push(reste);return dehors;}
  for(let i=0;i<reste.length;i++){
   const j=(i+1)%reste.length,A=reste[i],B=reste[j];
   if(d[i]>=0)avant.push(A);if(d[i]<=0)dedans.push(A);
   if(d[i]>EPS&&d[j]<-EPS||d[i]<-EPS&&d[j]>EPS){const t=d[i]/(d[i]-d[j]),m={p:A.p.map((v,q)=>v+(B.p[q]-v)*t),w:A.w.map((v,q)=>v+(B.w[q]-v)*t)};avant.push(m);dedans.push(m);}
  }
  if(avant.length>2)dehors.push(avant);reste=dedans;
 }
 return dehors;
}
// Géométrie sans ce qui est dans les boîtes : null si rien ne change, false s'il ne reste rien.
export function geometrieCoupee(T,geometry,matrice,boites){
 const pos=geometry.attributes.position,idx=geometry.index,n=idx?idx.count:pos.count,e=matrice.elements,N=pos.count;
 const lots=Math.ceil(boites.length/30)||1,W=new Float64Array(N*3),masque=new Uint32Array(N*lots);   // 30 boîtes par mot
 for(let i=0;i<N;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),p=[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
  W.set(p,i*3);for(let b=0;b<boites.length;b++)if(dansBoite(p,boites[b]))masque[i*lots+(b/30|0)]|=1<<b%30;
 }
 const groupes=geometry.groups.length?geometry.groups:[{start:0,count:n,materialIndex:0}],noms=Object.keys(geometry.attributes),neuf=new Map(),sources=[],out=[],sorties=[];
 const garder=i=>{let k=neuf.get(i);if(k===undefined){k=sources.length;neuf.set(i,k);sources.push([i,i,i,1,0,0]);}return k;};
 let change=false;
 for(const g of groupes){
  const debut=out.length;
  for(let t=g.start;t<Math.min(n,g.start+g.count);t+=3){
   const v=idx?[idx.getX(t),idx.getX(t+1),idx.getX(t+2)]:[t,t+1,t+2];
   let dedans=false;for(let q=0;q<lots&&!dedans;q++)dedans=!!(masque[v[0]*lots+q]&masque[v[1]*lots+q]&masque[v[2]*lots+q]);if(dedans){change=true;continue;}
   const P=v.map(i=>[W[i*3],W[i*3+1],W[i*3+2]]);let polys=null;
   for(const b of boites){
    let loin=false;for(let a=0;a<3&&!loin;a++)loin=Math.max(P[0][a],P[1][a],P[2][a])<=b[a]+.002||Math.min(P[0][a],P[1][a],P[2][a])>=b[a+3]-.002;
    if(loin)continue;
    polys=(polys||[P.map((p,q)=>({p,w:[+(q===0),+(q===1),+(q===2)]}))]).flatMap(q=>horsBoite(q,b));
   }
   if(!polys||polys.length===1&&polys[0].length===3&&polys[0].every((q,k)=>q.w[k]===1)){out.push(...v.map(garder));continue;}
   change=true;
   for(const q of polys){
    const k=q.map(({w})=>{const s=w.findIndex(x=>x>1-1e-7);if(s>=0)return garder(v[s]);sources.push([...v,...w]);return sources.length-1;});
    for(let i=1;i<k.length-1;i++)out.push(k[0],k[i],k[i+1]);
   }
  }
  if(out.length>debut)sorties.push({start:debut,count:out.length-debut,materialIndex:g.materialIndex});
 }
 if(!change)return null;
 if(!out.length)return false;
 const r=new T.BufferGeometry();r.name=geometry.name;r.userData={...geometry.userData};
 for(const nom of noms){
  const a=geometry.attributes[nom],s=a.itemSize,src=a.isInterleavedBufferAttribute?a.data:a,Type=src.array.constructor,d=new Type(sources.length*s),lire=a.isInterleavedBufferAttribute?(i,c)=>src.array[i*src.stride+a.offset+c]:(i,c)=>src.array[i*s+c],entier=!(d instanceof Float32Array||d instanceof Float64Array);
  for(let i=0;i<sources.length;i++){const [i0,i1,i2,w0,w1,w2]=sources[i];for(let c=0;c<s;c++){const v=w0===1?lire(i0,c):lire(i0,c)*w0+lire(i1,c)*w1+lire(i2,c)*w2;d[i*s+c]=entier?Math.round(v):v;}}
  r.setAttribute(nom,new T.BufferAttribute(d,s,a.normalized));
 }
 r.setIndex(new T.BufferAttribute(sources.length>65535?new Uint32Array(out):new Uint16Array(out),1));
 if(geometry.groups.length)for(const g of sorties)r.addGroup(g.start,g.count,g.materialIndex);
 return r;
}
const touche=(b,q)=>b[0]<q[3]&&b[3]>q[0]&&b[1]<q[4]+EPS&&b[4]>q[1]-EPS&&b[2]<q[5]&&b[5]>q[2];
function regrouper(restes){const lots=new Map();for(const [forme,couleur] of restes){const cle=couleur?couleur.getHexString():'';if(!lots.has(cle))lots.set(cle,{couleur,formes:[]});lots.get(cle).formes.push(forme);}return lots.values();}
function reunir(T,formes){
 if(formes.length===1)return formes[0];
 const r=new T.BufferGeometry(),n=formes.reduce((a,g)=>a+g.attributes.position.count,0);
 for(const nom of Object.keys(formes[0].attributes)){const m=formes[0].attributes[nom],d=new m.array.constructor(n*m.itemSize);let k=0;for(const g of formes){d.set(g.attributes[nom].array,k);k+=g.attributes[nom].array.length;}r.setAttribute(nom,new T.BufferAttribute(d,m.itemSize,m.normalized));}
 const idx=[];let base=0;for(const g of formes){for(const i of g.index.array)idx.push(i+base);base+=g.attributes.position.count;}
 r.setIndex(idx);return r;
}
export function viderPieces(T,racine,boites,{garde=PLANQUE_VIVANT}={}){
 racine.updateMatrixWorld(true);
 const bilan={retires:0,coupes:0,instances:0,trianglesAvant:0,trianglesApres:0},liste=[],B=new T.Box3(),I=new T.Matrix4(),M=new T.Matrix4(),usages=new Map();
 const visiter=(o,vivant)=>{vivant||=garde.test(o.name||'')||!!o.userData.planqueVivant;if(o.isMesh&&!vivant&&!o.isSkinnedMesh&&o.geometry?.attributes?.position&&!Object.keys(o.geometry.morphAttributes||{}).length)liste.push(o);if(o.isMesh)usages.set(o.geometry,(usages.get(o.geometry)||0)+1);for(const c of o.children)visiter(c,vivant);};
 visiter(racine,false);
 const compte=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
 for(const o of liste){
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const avant=compte(o);
  if(o.isInstancedMesh){
   // Une copie à cheval sur le bord (mur de façade, poteau) devient un objet à part, découpé comme les autres.
   const restes=[];let k=0;for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,I);M.multiplyMatrices(o.matrixWorld,I);B.copy(g.boundingBox).applyMatrix4(M);
    const b=[B.min.x,B.min.y,B.min.z,B.max.x,B.max.y,B.max.z],pres=boites.filter(q=>touche(b,q));
    if(pres.length){
     const r=pres.some(q=>dansBoite(b.slice(0,3),q)&&dansBoite(b.slice(3),q))?false:geometrieCoupee(T,g,M,pres);
     if(r!==null){bilan.instances++;if(r){let c=null;if(o.instanceColor)o.getColorAt(i,c=new T.Color());restes.push([r.applyMatrix4(I),c]);}continue;}
    }
    if(k!==i){o.setMatrixAt(k,I);if(o.instanceColor){const s=o.instanceColor.itemSize;for(let c=0;c<s;c++)o.instanceColor.array[k*s+c]=o.instanceColor.array[i*s+c];}}
    k++;
   }
   if(k===o.count)continue;
   for(const lot of regrouper(restes)){
    let matiere=o.material;if(lot.couleur){const teinter=m=>{const q=m.clone();q.color?.multiply(lot.couleur);return q;};matiere=Array.isArray(matiere)?matiere.map(teinter):teinter(matiere);}
    const mesh=new T.Mesh(reunir(T,lot.formes),matiere);mesh.name=(o.name||'Ancien décor')+' / bord';mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow;Object.assign(mesh.userData,o.userData);o.add(mesh);bilan.coupes++;bilan.trianglesApres+=compte(mesh);
   }
   bilan.trianglesAvant+=avant;o.count=k;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.boundingSphere=null;o.boundingBox=null;bilan.trianglesApres+=compte(o);
   if(!k&&!o.children.length){o.removeFromParent();bilan.retires++;}
   continue;
  }
  B.copy(g.boundingBox).applyMatrix4(o.matrixWorld);const b=[B.min.x,B.min.y,B.min.z,B.max.x,B.max.y,B.max.z],pres=boites.filter(q=>touche(b,q));
  if(!pres.length)continue;
  const r=pres.some(q=>dansBoite(b.slice(0,3),q)&&dansBoite(b.slice(3),q))?false:geometrieCoupee(T,g,o.matrixWorld,pres);
  if(r===null)continue;
  bilan.trianglesAvant+=avant;usages.set(g,usages.get(g)-1);
  if(!usages.get(g))g.dispose();
  if(r===false){bilan.retires++;if(o.children.length)o.geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(0),3));else o.removeFromParent();continue;}
  r.computeBoundingSphere();o.geometry=r;bilan.coupes++;   // les secteurs de hideout-art.js lisent cette sphère à chaque image
  bilan.trianglesApres+=compte(o);
 }
 return bilan;
}
// Ce qui reste de l'ancien décor fixe (tranches de murs, roche sous le lac) tenait en cent soixante objets de quelques triangles.
// Téléphone : un seul objet par matière, la teinte de chacun passe dans ses sommets.
export function reunirRestes(T,racine,nom=/^AEGIS \/ architecture et mobilier/){
 racine.updateMatrixWorld(true);const lots=new Map(),vus=[],M=new T.Matrix4(),N=new T.Matrix3(),I=new T.Matrix4(),v=new T.Vector3(),teinte=new T.Color(),blanc=new T.Color(1,1,1),inverse=racine.matrixWorld.clone().invert();
 racine.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||!nom.test(o.name||'')||Array.isArray(o.material)||!o.material.isMeshStandardMaterial)return;
  for(let p=o;p&&p!==racine;p=p.parent)if(!p.visible)return;
  const m=o.material,g=o.geometry;if(!g.attributes.uv||!g.attributes.normal)return;
  const cle=[m.map?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.roughness,m.metalness,m.transparent,m.opacity,m.side,m.emissive.getHex(),m.emissiveIntensity,o.receiveShadow].join('|');
  (lots.get(cle)||lots.set(cle,{m,o,L:[]}).get(cle)).L.push(o);vus.push(o);
 });
 for(const {m,o:modele,L} of lots.values()){
  let n=0,ni=0;for(const o of L){const c=o.isInstancedMesh?o.count:1,g=o.geometry;n+=g.attributes.position.count*c;ni+=(g.index?.count??g.attributes.position.count)*c;}
  const P=new Float32Array(n*3),Q=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3),X=new (n>65535?Uint32Array:Uint16Array)(ni);let b=0,k=0;
  for(const o of L){
   const g=o.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,idx=g.index,c=o.isInstancedMesh?o.count:1;
   for(let i=0;i<c;i++){
    M.multiplyMatrices(inverse,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiply(I);}N.getNormalMatrix(M);
    if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(i,teinte);else teinte.copy(blanc);teinte.multiply(o.material.color);const envers=M.determinant()<0;
    for(let j=0;j<p.count;j++){const d=b+j;v.fromBufferAttribute(p,j).applyMatrix4(M).toArray(P,d*3);v.fromBufferAttribute(q,j).applyMatrix3(N).normalize().toArray(Q,d*3);U[d*2]=u.getX(j);U[d*2+1]=u.getY(j);teinte.toArray(C,d*3);}
    const t=idx?.count??p.count;for(let j=0;j<t;j+=3){const e=idx?[idx.getX(j),idx.getX(j+1),idx.getX(j+2)]:[j,j+1,j+2];X[k++]=b+e[0];X[k++]=b+e[envers?2:1];X[k++]=b+e[envers?1:2];}
    b+=p.count;
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(X,1));
  const matiere=m.clone();matiere.color.setRGB(1,1,1);matiere.vertexColors=true;if(Object.hasOwn(m,'onBeforeCompile')){matiere.onBeforeCompile=m.onBeforeCompile;matiere.customProgramCacheKey=m.customProgramCacheKey;}
  const mesh=new T.Mesh(g,matiere);mesh.name='AEGIS / ancien décor réuni';mesh.receiveShadow=modele.receiveShadow;mesh.castShadow=false;Object.assign(mesh.userData,modele.userData);racine.add(mesh);
 }
 const formes=new Set(vus.map(o=>o.geometry));for(const o of vus){for(const c of [...o.children])if(!vus.includes(c))racine.attach(c);o.removeFromParent();o.dispose?.();}
 racine.traverse(o=>formes.delete(o.geometry));for(const g of formes)g.dispose();
 return {avant:vus.length,apres:lots.size};
}
