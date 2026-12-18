import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {RESONANCE_DOME as D,resonanceDomeSurface} from './m12-refuge-dome.js';
export const domeFloorUV=(x,z)=>[(x-D.x+18)/36,1-(z-D.z+18)/36];
const roofRadiusSq=(D.r*Math.sin(D.maxTheta))**2;
export const coveredByDome=(x,z)=>(x-D.x)**2+(z-D.z)**2<=roofRadiusSq;
export function domeRainCeiling(x,z,eye=-Infinity){
 if(!coveredByDome(x,z))return Infinity;
 const roof=resonanceDomeSurface(x,z);return roof>=eye?roof:Infinity;
}
export const domeDeckPanel=(f,p)=>p.every(([x,y,z])=>Math.abs(y-D.y)<.01&&x>=f.x1-.001&&x<=f.x2+.001&&z>=f.z1-.001&&z<=f.z2+.001);
export function createDomeInterior234(T,parent,mats,{compact}){
 const root=new T.Group();root.name='N12 / Intérieur de Résonance';parent.add(root);
 const key='interieur resonance';
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit234/'+name+'.glb.gz?v=234',import.meta.url),castShadow:()=>false});
 const ready=kit.set(key,{standard:'dome-interieur-v234',compact:'dome-interieur-v234-compact',limit:180_000}).then(()=>{
  kit.handle(key)?.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/acier/.test(m.name)){m.map=mats.steel.map;m.normalMap=mats.steel.normalMap;m.normalScale?.set(.43,.34);m.roughnessMap=mats.steel.roughnessMap;m.needsUpdate=true;}
  });
 });
 return {ready,stats:()=>kit.stats()[key],dispose(){kit.dispose();root.removeFromParent();}};
}

// Keep the portions at the landing that are outside the existing chamber
// deck. The deck already renders the inside at the same elevation.
export function clipDomeDeck(f,panel){
 const perimeter=[panel[0],panel[1],panel[3],panel[2]];
 if(panel.some(p=>Math.abs(p[1]-D.y)>.01))return [perimeter];
 const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const split=(polygon,i,v,sign)=>{
  const keep=[],discard=[];
  for(let n=0;n<polygon.length;n++){
   const a=polygon[n],b=polygon[(n+1)%polygon.length];
   const aa=(a[i]-v)*sign,bb=(b[i]-v)*sign;
   (aa>=0?keep:discard).push(a);
   if((aa>=0)!==(bb>=0)){const p=interpolate(a,b,aa/(aa-bb));keep.push(p);discard.push(p);}
  }
  return [keep,discard];
 };
 const outside=[];let inside=perimeter;
 for(const [axis,v,sign] of [[0,f.x1,1],[0,f.x2,-1],[2,f.z1,1],[2,f.z2,-1]]){
  if(inside.length<3)break;
  const [yes,no]=split(inside,axis,v,sign);inside=yes;
  if(no.length<3)continue;
  const clean=no.filter((p,j)=>Math.hypot(p[0]-no[(j+1)%no.length][0],p[2]-no[(j+1)%no.length][2])>1e-5);
  if(clean.length>=3&&Math.abs(clean.reduce((a,p,i)=>a+p[0]*clean[(i+1)%clean.length][2]-p[2]*clean[(i+1)%clean.length][0],0))>1e-5)outside.push(clean);
 }
 return outside;
}
