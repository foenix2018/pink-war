import {civilBuildingParts,civilLocalToWorld,M02_DORMITORIES} from './rigid-civil-buildings.js';

const profiles=[
 [[-.5,0],[-.37,.24],[-.07,.59],[.5,.18]],
 [[-.5,.10],[-.33,.47],[.16,.47],[.38,.21],[.5,0]],
 [[-.5,0],[-.18,.19],[.24,.55],[.43,.30],[.5,.04]]
];

export function m02DormitoryCanopyPlans(sites=M02_DORMITORIES){
 return sites.map((site,index)=>{
  const slab=civilBuildingParts(site).parts.find(p=>p.id==='roof-slab');
  const cover=profiles[index%3],seats=site.d/2-.16;
  return {site,width:site.w-.20,back:.03,front:seats+.38,base:slab.y+slab.h/2-.02,cover};
 });
}

export function buildM02DormitoryCanopies({M,quad,triangle,box,sites=M02_DORMITORIES}){
 const canopies=m02DormitoryCanopyPlans(sites);
 for(const p of canopies){
  const point=([x,h],z)=>civilLocalToWorld(p.site,x*p.width,p.base+h,z);
  for(let i=0;i<p.cover.length-1;i++){
   const a=p.cover[i],b=p.cover[i+1],A=point(a,p.back),B=point(a,p.front),C=point(b,p.back);
   const v=(u,w)=>u.map((x,j)=>x-w[j]);
   quad(M.corrugated,A,v(B,A),v(C,A));
   for(const [z,s] of [[p.back,1],[p.front,-1]]){
    const l=point([a[0],0],z),r=point([b[0],0],z),L=point(a,z),R=point(b,z);
    if(b[1]>.005)s===1?triangle(M.paintedMetal,l,R,r):triangle(M.paintedMetal,l,r,R);
    if(a[1]>.005)s===1?triangle(M.paintedMetal,l,L,R):triangle(M.paintedMetal,l,R,L);
   }
  }
  for(const off of [-.36,.36]){
   const [x,y,z]=point([off,-.055],p.front-.26);
   box(M.steel,x-.05,x+.05,y-.034,y+.088,z-.22,z+.17);
  }
 }
 return {canopies:canopies.length,folds:canopies.reduce((n,r)=>n+r.cover.length-1,0)};
}
