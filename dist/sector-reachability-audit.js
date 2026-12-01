// Diagnostic 2D walkability at each sector's floor height. Not a substitute for live navigation.
export function auditSectorReachability(f,collisions,rooms,objectives,{radius=.65,step=.5}={}){
 const rel=collisions.filter(c=>c.y<f.height+1.9&&c.y+c.height>f.height+.05&&Math.abs(c.x-f.x)<f.w/2+c.hx+2&&Math.abs(c.z-f.z)<f.d/2+c.hz+2);
 const nx=Math.floor(f.w/step)+1,nz=Math.floor(f.d/step)+1,cells=new Uint8Array(nx*nz);
 const world=(i,j)=>[f.x1+i*step,f.z1+j*step];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const [x,z]=world(i,j);if(rel.some(c=>Math.abs(x-c.x)<c.hx+radius&&Math.abs(z-c.z)<c.hz+radius))cells[j*nx+i]=1;}
 const queue=[],i=Math.round((f.x-f.x1)/step),j=Math.round((f.z-f.z1)/step);
 if(!cells[j*nx+i]){cells[j*nx+i]=2;queue.push([i,j]);}
 for(let k=0;k<queue.length;k++){const [i,j]=queue[k];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=nz||cells[b*nx+a])continue;cells[b*nx+a]=2;queue.push([a,b]);}}
 const contains=(v)=>queue.filter(([i,j])=>{const [x,z]=world(i,j);return Math.abs(x-v.x)<v.w/2-1&&Math.abs(z-v.z)<v.d/2-1;}).length;
 return {zone:f.id,free:cells.filter(v=>v!==1).length,reached:queue.length,rooms:rooms.filter(v=>v.room===f.id).map(v=>({id:v.id,title:v.title,reachableCells:contains(v)})),objectives:objectives.filter(v=>Math.abs(v.x-f.x)<=f.w/2&&Math.abs(v.z-f.z)<=f.d/2&&v.y===f.height).map(v=>({id:v.id,reachable:queue.some(([i,j])=>{const [x,z]=world(i,j);return Math.hypot(x-v.x,z-v.z)<=v.radius;})}))};
}
