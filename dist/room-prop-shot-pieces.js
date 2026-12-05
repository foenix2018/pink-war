// Record the same authored pieces used by the renderer. The tiny bevels in
// shell props and the taper in local cylinders use conservative narrow bounds.
export function collectRoomShotPieces([x0,y0,z0],yaw,draw){
 const cy=Math.cos(yaw),sy=Math.sin(yaw);
 const rotate=([x,y,z])=>[x*cy+z*sy,y,-x*sy+z*cy];
 const point=(local)=>rotate(local).map((v,i)=>v+[x0,y0,z0][i]);
 const parts=[];
 function axes({rx=0,rz=0}={}){
  const c=Math.cos(rx),s=Math.sin(rx),u=Math.cos(rz),v=Math.sin(rz);
  return [[u,c*v,s*v],[-v,c*u,s*u],[0,-s,c]].map(rotate);
 }
 function box([u,v,w],size,_color,angles){
  const [x,y,z]=point([u,v,w]);
  parts.push({x,y,z,axes:axes(angles),halves:size.map(n=>n/2),surface:'metal'});
 }
 function cyl([u,v,w],[top,bottom,h],_color,angles){
  const [dx,dy,dz]=axes(angles)[1].map(n=>n*h/2),[x,y,z]=point([u,v,w]);
  parts.push({a:[x-dx,y-dy,z-dz],b:[x+dx,y+dy,z+dz],r:Math.max(top,bottom),surface:'metal'});
 }
 function loop([u,v,w],[r,thickness],_color,angles){
  const [a,b]=axes(angles),[x,y,z]=point([u,v,w]);
  const pts=Array.from({length:10},(_,i)=>{
   const t=i*Math.PI/5,c=Math.cos(t)*r,s=Math.sin(t)*r;
   return [x+a[0]*c+b[0]*s,y+a[1]*c+b[1]*s,z+a[2]*c+b[2]*s];
  });
  for(let i=0;i<pts.length;i++)parts.push({a:pts[i],b:pts[(i+1)%pts.length],r:thickness,surface:'metal'});
 }
 draw({box,shell:box,cyl,loop});
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const p of parts)for(let i=0;i<3;i++){
  const center=[p.x,p.y,p.z][i];
  const extent=p.axes?p.axes.reduce((n,a,j)=>n+Math.abs(a[i])*p.halves[j],0):p.r;
  const lower=p.axes?center:Math.min(p.a[i],p.b[i]),upper=p.axes?center:Math.max(p.a[i],p.b[i]);
  min[i]=Math.min(min[i],lower-extent-.001);max[i]=Math.max(max[i],upper+extent+.001);
 }
 return {shotParts:parts,shotBounds:{x:(min[0]+max[0])/2,y:min[1],z:(min[2]+max[2])/2,hx:(max[0]-min[0])/2,hz:(max[2]-min[2])/2,height:max[1]-min[1]}};
}

