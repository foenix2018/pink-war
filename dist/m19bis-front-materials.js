import {loadM15Scans} from './m15-scan-materials.js';

export const FRONT_TEXTURES=Object.freeze({
 ground:'m19bis/tranchee',
 concrete:'m19bis/beton',
 steel:'m19bis/acier'
});

export function loadFrontMaterials(T,bindings,low){
 const maps=loadM15Scans(T,bindings,{assets:FRONT_TEXTURES,compact:low});
 const ready=maps.ready.then(()=>{
  for(const [key,list] of Object.entries(bindings))for(const m of list){
   const strength=key==='ground'?.57:key==='concrete'?.49:.50;
   m.normalScale.setScalar(low?strength:strength*1.14);
  }
 });
 return {...maps,ready};
}

// In metres, not one whole scan per slab. The façade stays continuous across
// panel seams, with top and side projections selected on the actual triangle.
export function metricUvs(geometry,transform,tileMetres){
 const g=geometry.index?geometry.toNonIndexed():geometry.clone();
 if(transform)g.applyMatrix4(transform);
 const q=g.attributes.position,a=q.array,uv=new Float32Array(q.count*2);
 for(let i=0;i<q.count;i+=3){
  const k=i*3,ux=a[k+3]-a[k],uy=a[k+4]-a[k+1],uz=a[k+5]-a[k+2];
  const vx=a[k+6]-a[k],vy=a[k+7]-a[k+1],vz=a[k+8]-a[k+2];
  const nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx);
  const xAxis=nx>=nz&&nx>=ny,yAxis=ny>=nz&&ny>=nx;
  if(yAxis){for(let j=0;j<3;j++){const h=k+j*3;uv[(i+j)*2]=a[h]/tileMetres;uv[(i+j)*2+1]=-a[h+2]/tileMetres;}}
  else if(xAxis){for(let j=0;j<3;j++){const h=k+j*3;uv[(i+j)*2]=a[h+2]/tileMetres;uv[(i+j)*2+1]=a[h+1]/tileMetres;}}
  else{for(let j=0;j<3;j++){const h=k+j*3;uv[(i+j)*2]=a[h]/tileMetres;uv[(i+j)*2+1]=a[h+1]/tileMetres;}}
 }
 g.setAttribute('uv',new q.constructor(uv,2));
 return g;
}

export function trenchShade(x,z,y,d){
 const pocket=.42*Math.sin(x*.71+z*.39)*Math.cos(z*.54)+.31*Math.sin(x*1.07-z*.60)+.11*Math.sin(x*2.7+z*2.2);
 const graded=Math.min(1,Math.max(0,(d-2)/4.3));
 const damp=Math.min(1,Math.max(0, .56 + pocket*.52 - graded*.55 - (y+2.7)*.09));
 const base=.70+.25*graded+.18*pocket-.23*damp;
 return [base*.962,base+0.006,base+.022];
}
