export const gray=0x94a2a9,oil=0x303841,steel=0x607688,green=0x5a8073,blue=0x79aabb,beige=0xb9ae8f,red=0xae544c,yellow=0xc3a662;
export function neutralCase(p,x,y,z,w=.44){
  p.shell([x,y+.12,z],[w,.24,.31],steel);p.shell([x,y+.242,z],[w+.03,.045,.33],gray);
  p.box([x,y+.175,z+.164],[w*.3,.053,.019],beige);
  for(const u of [-.26,.26])p.box([x+u*w,y+.144,z+.166],[.04,.073,.023],oil);
}
export function drawM12AnnexTable(p,f){
   for(const u of [-.73,.73])for(const w of [-.39,.39])p.box([u,.448,w],[.079,.896,.075],steel);
   p.shell([0,.899,0],[1.73,.072,.95],gray);
   if(f.kind==='bench'){
    neutralCase(p,-.39,.94,.068,.62);
    p.cyl([.38,1.055,-.05],[.095,.12,.224],oil,{rz:Math.PI/2});
    p.loop([.48,1.055,-.05],[.082,.021],gray,{rx:Math.PI/2,rz:Math.PI/2});
    for(const u of [.15,.28,.41,.54])p.box([u,.966,.238],[.035,.035,.28],gray,{rz:.07});
   }else if(f.room==='assaut'){
    p.shell([-.17,1.047,-.05],[1.05,.203,.53],oil);
    p.box([-.17,1.155,-.05],[.85,.024,.31],blue,{rx:.14});
    p.cyl([.57,1.04,-.10],[.085,.098,.207],gray);
    p.cyl([.568,1.16,-.1],[.073,.09,.037],oil);
   }else{
    neutralCase(p,.37,.94,-.098,.63);
    for(let i=0;i<3;i++)p.box([-.35,.952+i*.019,.112],[.51,.018,.32],i===2?beige:oil);
    p.box([-.49,1.028,.116],[.088,.025,.146],blue);
   }
}

// Record the same authored pieces used by the renderer. The tiny bevels in
// shell props and the taper in local cylinders use conservative narrow bounds.
function shotPieces(f){
 const parts=[];
 function axes({rx=0,rz=0}={}){
  const c=Math.cos(rx),s=Math.sin(rx),u=Math.cos(rz),v=Math.sin(rz);
  return [[u,c*v,s*v],[-v,c*u,s*u],[0,-s,c]];
 }
 function box([u,v,w],size,_color,angles){
  parts.push({x:f.x+u,y:f.y+v,z:f.z+w,axes:axes(angles),halves:size.map(n=>n/2),surface:'metal'});
 }
 function cyl([u,v,w],[top,bottom,h],_color,angles){
  const [dx,dy,dz]=axes(angles)[1].map(n=>n*h/2),x=f.x+u,y=f.y+v,z=f.z+w;
  parts.push({a:[x-dx,y-dy,z-dz],b:[x+dx,y+dy,z+dz],r:Math.max(top,bottom),surface:'metal'});
 }
 function loop([u,v,w],[r,thickness],_color,angles){
  const [a,b]=axes(angles);
  const pts=Array.from({length:10},(_,i)=>{
   const t=i*Math.PI/5,c=Math.cos(t)*r,s=Math.sin(t)*r;
   return [f.x+u+a[0]*c+b[0]*s,f.y+v+a[1]*c+b[1]*s,f.z+w+a[2]*c+b[2]*s];
  });
  for(let i=0;i<pts.length;i++)parts.push({a:pts[i],b:pts[(i+1)%pts.length],r:thickness,surface:'metal'});
 }
 drawM12AnnexTable({box,shell:box,cyl,loop},f);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const p of parts)for(let i=0;i<3;i++){
  const center=[p.x,p.y,p.z][i];
  const extent=p.axes?p.axes.reduce((n,a,j)=>n+Math.abs(a[i])*p.halves[j],0):p.r;
  const lower=p.axes?center:Math.min(p.a[i],p.b[i]),upper=p.axes?center:Math.max(p.a[i],p.b[i]);
  min[i]=Math.min(min[i],lower-extent-.001);max[i]=Math.max(max[i],upper+extent+.001);
 }
 return {shotParts:parts,shotBounds:{x:(min[0]+max[0])/2,y:min[1],z:(min[2]+max[2])/2,hx:(max[0]-min[0])/2,hz:(max[2]-min[2])/2,height:max[1]-min[1]}};
}

export function m12AnnexTableCollisions(plan,colliders){
 const tables=plan.furniture.filter(f=>f.kind==='bench'||f.kind==='control');
 const seen=new Set(),cache=new Map(tables.map(f=>[f.id,shotPieces(f)]));
 return colliders.map(c=>{
  const id=c.id?.replace(/-part-\d+$/,'');
  if(!cache.has(id))return c;
  if(seen.has(id))return {...c,ballistic:false};
  seen.add(id);
  // Keep the existing movement pieces; only their combined shot model changes.
  return {...c,...cache.get(id)};
 });
}
