// Impacts de balles sur le décor réellement visible : chaque maillage cuit est rangé une fois dans une grille au sol,
// un tir n'examine que les triangles des cases traversées. Même résultat que Mesh.raycast, sans parcourir tout le niveau.
const CASE=2,LARGE=64;
export function grilleDe(geometry){
 const p=geometry.attributes.position.array,ids=geometry.index?.array,n=(ids?ids.length:p.length/3)/3,cases=new Map(),larges=[];
 for(let t=0;t<n;t++){
  const a=(ids?ids[t*3]:t*3)*3,b=(ids?ids[t*3+1]:t*3+1)*3,c=(ids?ids[t*3+2]:t*3+2)*3;
  const x0=Math.floor(Math.min(p[a],p[b],p[c])/CASE),x1=Math.floor(Math.max(p[a],p[b],p[c])/CASE),z0=Math.floor(Math.min(p[a+2],p[b+2],p[c+2])/CASE),z1=Math.floor(Math.max(p[a+2],p[b+2],p[c+2])/CASE);
  if((x1-x0+1)*(z1-z0+1)>LARGE){larges.push(t);continue;}
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*65536+z,l=cases.get(k);if(l)l.push(t);else cases.set(k,[t]);}
 }
 return {p,ids,cases,larges};
}
export function impactsRapides(T,mesh){
 // Feuillages, eau et images : une balle les traverse. Le verre arrête la balle seulement s'il est opaque à l'œil.
 if(/ (feuille|image)( |$)| eau$/.test(mesh.name)){mesh.userData.noProjectileContact=true;return;}
 let grille=null;const inverse=new T.Matrix4(),rayon=new T.Ray(),bout=new T.Vector3(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),point=new T.Vector3(),vus=new Set();
 mesh.raycast=function(caster,hits){
  grille??=grilleDe(this.geometry);const {p,ids,cases,larges}=grille;
  if(!this.geometry.boundingBox)this.geometry.computeBoundingBox();
  rayon.copy(caster.ray).applyMatrix4(inverse.copy(this.matrixWorld).invert());
  const {origin:o,direction:d}=rayon;let proche=caster.far,meilleur=null;
  if(!rayon.intersectBox(this.geometry.boundingBox,bout)||bout.distanceTo(o)>proche&&!this.geometry.boundingBox.containsPoint(o))return;
  const essai=t=>{
   if(vus.has(t))return;vus.add(t);
   const a=(ids?ids[t*3]:t*3)*3,b=(ids?ids[t*3+1]:t*3+1)*3,c=(ids?ids[t*3+2]:t*3+2)*3;
   va.fromArray(p,a);vb.fromArray(p,b);vc.fromArray(p,c);
   if(!rayon.intersectTriangle(va,vb,vc,false,point))return;
   const s=point.distanceTo(o);if(s<caster.near||s>proche)return;proche=s;
   meilleur={t,a:a/3,b:b/3,c:c/3,point:point.clone(),normal:vb.clone().sub(va).cross(vc.clone().sub(va)).normalize()};
  };
  vus.clear();for(const t of larges)essai(t);
  // Parcours des cases le long du rayon (Amanatides et Woo), arrêté dès qu'un impact est plus proche que la case suivante.
  let x=Math.floor(o.x/CASE),z=Math.floor(o.z/CASE),s=0;const px=Math.sign(d.x),pz=Math.sign(d.z);
  const dx=px?CASE/Math.abs(d.x):Infinity,dz=pz?CASE/Math.abs(d.z):Infinity;
  let sx=px?((px>0?(x+1)*CASE-o.x:o.x-x*CASE)/Math.abs(d.x)):Infinity,sz=pz?((pz>0?(z+1)*CASE-o.z:o.z-z*CASE)/Math.abs(d.z)):Infinity;
  const fin=Math.min(caster.far,400);
  for(let i=0;i<512&&s<=Math.min(fin,proche);i++){
   const l=cases.get(x*65536+z);if(l)for(const t of l)essai(t);
   if(sx<sz){s=sx;sx+=dx;x+=px;}else{s=sz;sz+=dz;z+=pz;}
   if(s===Infinity)break;
  }
  if(!meilleur)return;
  const monde=meilleur.point.clone().applyMatrix4(this.matrixWorld);
  hits.push({distance:monde.distanceTo(caster.ray.origin),point:monde,object:this,faceIndex:meilleur.t,face:{a:meilleur.a,b:meilleur.b,c:meilleur.c,normal:meilleur.normal,materialIndex:0}});
 };
}
