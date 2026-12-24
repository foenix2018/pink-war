// Chapitre 3 : sols et collisions du décor Blender (m03-decor.js). Les emprises viennent des objets visibles (m03-solides.js).
import {rasterizeM03Solid} from './m03-navigation-solid.js';
import {M03_SOLIDES} from './m03-solides.js';
import {m03DefenseObstacles} from './m03-defense-layout.js';
export const M03_SOLS=Object.freeze([
  {id:'trottoir-clinique',x1:-10.98,x2:-8.01,z1:-88,z2:17,height:.134},
  {id:'trottoir-est',x1:8.01,x2:10.98,z1:-88,z2:17,height:.134},
  {id:'atelier',x1:10.73,x2:31.57,z1:-25.24,z2:-13.56,height:.134},
  {id:'depot',x1:10.78,x2:39.59,z1:-38.10,z2:-26.10,height:.134},
  {id:'cour',x1:31.3,x2:55.18,z1:-25.35,z2:-13.46,height:.134},
  {id:'trottoir-A3',x1:8.0,x2:11.0,z1:-103,z2:0,height:.134},
  {id:'palier-A3',x1:8.82,x2:11.7,z1:-81.50,z2:-79.31,height:3.402},
  {id:'plateforme-A3',x1:8.82,x2:15.49,z1:-84.85,z2:-80.30,height:3.402},
  {id:'poste-technique',x1:-29.20,x2:-12.25,z1:-77,z2:-65.6,height:.134},
  {id:'usine',x1:-47.16,x2:-10.90,z1:-93.12,z2:-81.0,height:.134},
  {id:'quai-central',x1:-2.105,x2:3.605,z1:-218.5,z2:-169.49,height:.962},
  {id:'cabine-gare',x1:4.095,x2:8.145,z1:-192.70,z2:-187.78,height:1.034},
  {id:'quai-est',x1:6.72,x2:10.92,z1:-218.5,z2:-169.49,height:.962},
  {id:'quai-cabine',x1:3.605,x2:6.72,z1:-194,z2:-186.4,height:.962},
  {id:'quai-ouest',x1:-16.56,x2:-12.75,z1:-218.5,z2:-169.49,height:.962},
  {id:'annexe',x1:-22.08,x2:-10.79,z1:-25.33,z2:-13.47,height:.134}
].map(Object.freeze));
const dans=(f,x,z)=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2;
export function m03Surfaces(x,z){
  const on=M03_SOLS.filter(f=>dans(f,x,z));
  if(x>=8.87&&x<=10.65&&z<=-73.88&&z>=-79.43)on.push({id:'escalier-A3',height:.134+3.268*Math.min(1,(-z-73.88)/5.415)});
  if(x>=-1.32&&x<=2.18&&z<=-165.39&&z>=-169.56)on.push({id:'plan-incline-quai',height:.016+.946*Math.min(1,(-z-165.40)/4.15)});
  if(x>=3.53&&x<=4.33&&z>=-191.20&&z<=-189.28)on.push({id:'seuil-cabine-gare',height:.962+.072*Math.min(1,Math.max(0,(x-3.54)/.76))});
  if((x>=-15.6&&x<=-13.4||x>=7.6&&x<=9.8)&&z<=-167.6&&z>=-169.5)on.push({id:'marches-de-quai',height:.962*Math.min(1,(-z-167.6)/1.75)});
  return on;
}
export function sectorTraversal(){
  return {
    bounds:{min:-240,max:84},navigation:{edge:-240,size:161,rasterizeSolid:rasterizeM03Solid},routes:[{id:'escalier-A3',x:9.76,halfWidth:.89,bottomZ:-73.88,topZ:-79.31,height:3.402,base:.134}], lifts:[], maxMoveStep:.12,
    surfaces:m03Surfaces,
    height(x,z,_time=0,max=Infinity){return Math.max(0,...m03Surfaces(x,z).filter(f=>f.height<=max+.01).map(f=>f.height));},
    routeForSurface(){return null;}
  };
}
const boite=(x,z,y,hx,hz,height,surface)=>({x,z,y,hx,hz,height,surface});
// Objet ajouré (garde-corps, grille, étagère) : les tirs ne rencontrent que ses vraies pièces.
export function m03Tirs(x,z,w,d,height,y,surface,parts){
  const shotParts=parts.map(([a,b,c,e,f,g])=>boite((a+b)/2,(f+g)/2,y+c,(b-a)/2,(g-f)/2,e-c,surface)),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const p of shotParts)[[p.x-p.hx,p.x+p.hx],[p.y,p.y+p.height],[p.z-p.hz,p.z+p.hz]].forEach(([a,b],i)=>{lo[i]=Math.min(lo[i],a-.002);hi[i]=Math.max(hi[i],b+.002);});
  return {shotParts,shotBounds:boite((lo[0]+hi[0])/2,(lo[2]+hi[2])/2,lo[1],(hi[0]-lo[0])/2,(hi[2]-lo[2])/2,hi[1]-lo[1])};
}
// Massif des quais : on y monte par le plan incliné, les marches ou en escaladant, jamais en passant au travers depuis les voies.
// Le nez de quai est reculé devant les accès, là où la rampe rejoint le dessus.
const quai=(x1,x2,z1,z2)=>({x:(x1+x2)/2,z:(z1+z2)/2,hx:(x2-x1)/2,hz:(z2-z1)/2,y:0,height:.962,surface:'concrete',kind:'quai',quai:true});
const QUAIS=()=>[quai(-2.105,3.605,-218.5,-169.95),quai(-2.105,-1.42,-169.95,-169.49),quai(2.28,3.605,-169.95,-169.49),quai(3.605,6.72,-194,-186.4),
  quai(6.72,10.92,-218.5,-169.95),quai(6.72,7.5,-169.95,-169.49),quai(9.9,10.92,-169.95,-169.49),
  quai(-16.56,-12.75,-218.5,-169.95),quai(-16.56,-15.7,-169.95,-169.49),quai(-13.3,-12.75,-169.95,-169.49)];
export function sectorObstacles(){
  const limite=(x,z,hx,hz)=>({x,z,hx,hz,y:0,height:4,kind:'Limite du lot de test'});
  return [...M03_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,navPad:.45,...(parts?m03Tirs(x,z,w,d,height,y,surface,parts):{})})),
    ...QUAIS(),...m03DefenseObstacles(),
    limite(-53,-103,.2,124),limite(56,-103,.2,124),limite(1,19,56,.2),limite(1,-226,56,.2)];
}
// Matière sous les pieds : caillebotis du relais A3, tôle de la cabine de régulation, ballast des voies, bitume de la rue, dalles ailleurs.
export function m03SolNuit({x,z,elevation=0}){
  const s=m03Surfaces(x,z).filter(f=>f.height<=elevation+.3).sort((a,b)=>b.height-a.height)[0];
  if(s)return /A3$/.test(s.id)&&s.height>.5&&s.id!=='trottoir-A3'||s.id==='cabine-gare'||s.id==='seuil-cabine-gare'?'metal':'concrete';
  if(z<-165)return x>-12.7&&x<-2.2||x>3.7&&x<6.7?'gravel':'concrete';
  if(z<-121.8)return x<-8||x>9?'gravel':'tarmac';
  return Math.abs(x)<8.1?'tarmac':'concrete';
}
