// Impacts de balles sur le décor réellement visible : chaque morceau cuit est rangé une fois dans une grille au sol,
// un tir n'examine que les triangles des cases traversées. Même résultat que Mesh.raycast, sans parcourir tout le niveau.
import {lecteur} from './decor-compact.js';
const CASE=2,LARGE=64;
export function grilleDe(T,geometry){
 if(!geometry.boundingBox)geometry.computeBoundingBox();
 const lire=lecteur(geometry),ids=(geometry.userData.entier||geometry.index)?.array,n=(ids?ids.length:geometry.attributes.position.count)/3,b=geometry.boundingBox;
 const x0=Math.floor(b.min.x/CASE)-1,z0=Math.floor(b.min.z/CASE)-1,w=Math.floor(b.max.x/CASE)-x0+2,d=Math.floor(b.max.z/CASE)-z0+2;
 const debut=new Uint32Array(w*d+1),larges=[],cote=new Int16Array(n*4),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3();
 for(let t=0;t<n;t++){
  lire(ids?ids[t*3]:t*3,va);lire(ids?ids[t*3+1]:t*3+1,vb);lire(ids?ids[t*3+2]:t*3+2,vc);
  const a=Math.floor(Math.min(va.x,vb.x,vc.x)/CASE)-x0,e=Math.floor(Math.max(va.x,vb.x,vc.x)/CASE)-x0,f=Math.floor(Math.min(va.z,vb.z,vc.z)/CASE)-z0,g=Math.floor(Math.max(va.z,vb.z,vc.z)/CASE)-z0;
  if((e-a+1)*(g-f+1)>LARGE){larges.push(t);cote[t*4]=-1;continue;}
  cote[t*4]=a;cote[t*4+1]=e;cote[t*4+2]=f;cote[t*4+3]=g;
  for(let z=f;z<=g;z++)for(let x=a;x<=e;x++)debut[z*w+x+1]++;
 }
 for(let i=1;i<debut.length;i++)debut[i]+=debut[i-1];
 const liste=new Uint32Array(debut[w*d]),pos=debut.slice(0,-1);
 for(let t=0;t<n;t++){if(cote[t*4]<0)continue;for(let z=cote[t*4+2];z<=cote[t*4+3];z++)for(let x=cote[t*4];x<=cote[t*4+1];x++)liste[pos[z*w+x]++]=t;}
 return {lire,ids,x0,z0,w,d,debut,liste,larges};
}
export function impactsRapides(T,mesh){
 // Feuillages, eau et images : une balle les traverse. Le verre arrête la balle seulement s'il est opaque à l'œil.
 if(/ (feuille|image)( |$)| eau$/.test(mesh.name)){mesh.userData.noProjectileContact=true;return;}
 let grille=null;const inverse=new T.Matrix4(),rayon=new T.Ray(),bout=new T.Vector3(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),point=new T.Vector3(),vus=new Set();
 mesh.raycast=function(caster,hits){
  if(!this.geometry.boundingBox)this.geometry.computeBoundingBox();
  rayon.copy(caster.ray).applyMatrix4(inverse.copy(this.matrixWorld).invert());
  const {origin:o,direction:d}=rayon,boite=this.geometry.boundingBox;let proche=caster.far,meilleur=null,s=0;
  if(!boite.containsPoint(o)){if(!rayon.intersectBox(boite,bout)||(s=bout.distanceTo(o))>proche)return;}
  // La grille d'un morceau n'est faite que si une balle traverse son volume.
  grille??=grilleDe(T,this.geometry);const {lire,ids,x0,z0,w,debut,liste,larges}=grille;
  const essai=t=>{
   if(vus.has(t))return;vus.add(t);
   const a=ids?ids[t*3]:t*3,b=ids?ids[t*3+1]:t*3+1,c=ids?ids[t*3+2]:t*3+2;
   if(!rayon.intersectTriangle(lire(a,va),lire(b,vb),lire(c,vc),false,point))return;
   const s=point.distanceTo(o);if(s<caster.near||s>proche)return;proche=s;
   meilleur={t,a,b,c,point:point.clone(),normal:vb.clone().sub(va).cross(vc.clone().sub(va)).normalize()};
  };
  vus.clear();for(const t of larges)essai(t);
  // Parcours des cases le long du rayon (Amanatides et Woo), depuis l'entrée dans le volume, arrêté dès qu'un impact est plus proche que la case suivante.
  const ox=o.x+d.x*s,oz=o.z+d.z*s;let x=Math.floor(ox/CASE),z=Math.floor(oz/CASE);const px=Math.sign(d.x),pz=Math.sign(d.z);
  const dx=px?CASE/Math.abs(d.x):Infinity,dz=pz?CASE/Math.abs(d.z):Infinity,depart=s;
  let sx=px?s+((px>0?(x+1)*CASE-ox:ox-x*CASE)/Math.abs(d.x)):Infinity,sz=pz?s+((pz>0?(z+1)*CASE-oz:oz-z*CASE)/Math.abs(d.z)):Infinity;
  const fin=Math.min(caster.far,depart+600);
  for(let i=0;i<700&&s<=Math.min(fin,proche);i++){
   const u=x-x0,v=z-z0;
   if(u>=0&&v>=0&&u<w&&v<grille.d){const k=v*w+u;for(let j=debut[k];j<debut[k+1];j++)essai(liste[j]);}
   else if(i>1)break;                                      // sorti de l'emprise du morceau
   if(sx<sz){s=sx;sx+=dx;x+=px;}else{s=sz;sz+=dz;z+=pz;}
   if(s===Infinity)break;
  }
  if(!meilleur)return;
  const monde=meilleur.point.clone().applyMatrix4(this.matrixWorld);
  hits.push({distance:monde.distanceTo(caster.ray.origin),point:monde,object:this,faceIndex:meilleur.t,face:{a:meilleur.a,b:meilleur.b,c:meilleur.c,normal:meilleur.normal,materialIndex:0}});
 };
}
