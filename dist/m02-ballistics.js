// Emprises du chapitre 2 mesurées sur le décor visible : hauteur réelle, matière et vraies pièces rencontrées par les tirs.
// Un étal, un garde-corps ou un auvent laisse passer les balles là où il n'y a rien.
import {M02_MESURES,M02_SOLIDES} from './m02-solides.js';
const boite=(x,z,y,hx,hz,height,surface)=>({x,z,y,hx,hz,height,surface});
export function m02Tirs(x,z,w,d,height,y,surface,parts){
 const shotParts=parts.map(([a,b,c,e,f,g])=>boite((a+b)/2,(f+g)/2,y+c,(b-a)/2,(g-f)/2,e-c,surface));
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const p of shotParts)[[p.x-p.hx,p.x+p.hx],[p.y,p.y+p.height],[p.z-p.hz,p.z+p.hz]].forEach(([a,b],i)=>{lo[i]=Math.min(lo[i],a-.002);hi[i]=Math.max(hi[i],b+.002);});
 return {shotParts,shotBounds:boite((lo[0]+hi[0])/2,(lo[2]+hi[2])/2,lo[1],(hi[0]-lo[0])/2,(hi[2]-lo[2])/2,hi[1]-lo[1])};
}
const cle=(x,z,hx,hz)=>[x,z,hx,hz].map(v=>Math.round(v*1000)).join(',');
const mesures=new Map(M02_MESURES.map(m=>[cle(...m),m]));
export function m02Mesure(b){
 const m=mesures.get(cle(b.x,b.z,b.hx,b.hz));if(!m)return b;
 const [x,z,hx,hz,height,y,surface,parts]=m;
 return {...b,y,height,surface,...(parts?m02Tirs(x,z,2*hx,2*hz,height,y,surface,parts):{})};
}
const solides=Object.freeze(M02_SOLIDES.map(([x,z,w,d,height,y,surface,parts],i)=>Object.freeze({x,z,hx:w/2,hz:d/2,y,height,surface,kind:'decor-'+i,navPad:.01,...(parts?m02Tirs(x,z,w,d,height,y,surface,parts):{})})));
// Objets visibles d'un secteur (rectangle du monde) que les règles d'origine laissaient traverser.
export const m02Solides=(x0,x1,z0,z1)=>solides.filter(o=>o.x>=x0&&o.x<=x1&&o.z>=z0&&o.z<=z1);
