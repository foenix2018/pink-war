// Shells below the refuge are visual only. The deck/bridge plan owns traversal.
// Shared joints form the same major breaks in both profiles; normal mode adds
// intermediate panels but does not rescale the silhouette.
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x);
const rand=(x,z)=>frac(Math.sin(x*63.913+z*28.531)*43758.5453);
const signed=(a,b)=>2*rand(a,b)-1;

function geometry(T,rows,cap,depthPoint){
 const n=rows[0].length,positions=rows.flatMap(row=>row.flat()),ix=[];
 const top=positions.length/3;
 positions.push(...cap);
 const bottom=positions.length/3;
 positions.push(...depthPoint);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  // X=cos(a), Z=sin(a): outward faces from the bed up, cap faces skyward.
  for(let r=1;r<rows.length;r++){
   const k=r*n+i,l=r*n+j;
   if((r+i)%2)ix.push(k-n,k,l,k-n,l,l-n);
   else ix.push(k-n,k,l-n,k,l,l-n);
  }
  ix.push(top,(rows.length-1)*n+j,(rows.length-1)*n+i,bottom,i,j);
 }
 const uv=[];
 for(let i=0;i<positions.length;i+=3)uv.push((positions[i]+positions[i+2]*.73)/5,positions[i+1]/5);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();return g;
}

export function sculptRefugeSpur(T,[x,z,y,w,d],index,{compact=false}={}){
 const seed=index+23,segments=compact?8:12;
 const columns=[];
 for(let i=0;i<segments;i++){
  const k=i/segments,angle=(k+.018*signed(seed,i))*TAU+seed*.29;
  const next=(((i+1)/segments)+.018*signed(seed,(i+1)%segments))*TAU+seed*.29;
  // Outer slab, fault shoulder and recessed fault: narrow sections form the
  // geometric crevices instead of painting a line onto a smooth cylinder.
  for(const [t,recess] of [[0,0],[.68,0],[.77,.09+.075*rand(seed+6,i)]])columns.push([mix(angle,next,t),recess,i]);
 }
 const rows=[0,.18,.39,.61,.79,.92,1].map((h,row)=>columns.map(([a,recess,i])=>{
  const dip=h*.44*(index%2?-1:1)+h*h*.19*Math.sin(index+.4),az=a+dip;
  const shape=1+.09*Math.sin(3*a+index)+.13*Math.cos(2*a-index)+.06*signed(seed+2,i);
  const tilt=.54*Math.cos(a+.1+seed*.7)+.46*Math.sin(a*2+seed*.5);
  const toe=Math.sin(a+seed*.16);
  const radius=[.96,1.00,.91,.81,.65,.49,.33][row]+.14*tilt*h+.055*toe;
  const fault=recess*(.30+.68*Math.sin(Math.PI*h)**2)*(.91+.14*Math.sin(i+seed));
  const faultWidth=1+.06*Math.sin((a+.5)*3+row);
  const X=x+Math.cos(az)*w*.50*(radius*shape-fault*faultWidth)-w*h*.116;
  const Z=z+Math.sin(az)*d*.50*(radius*shape-fault*faultWidth)+d*.068*h*toe;
  const Y=mix(-51,y-1.6,h)+(row===0?0:Math.sin(h*Math.PI*.85)*(
   11*tilt+.88*signed(seed+row*.36,i)+recess*9
  ))+h*(index%3===0?2.3:-.1);
  return [X,Y,Z];
 }));
 // Low crest, not a cone tip: the high points are on the perimeter, the cap
 // crosses between fractured shoulders. Trees still attach by mesh raycast.
 return geometry(T,rows,[x-w*.1,y-2.7,z+d*.05],[x,-51,z]);
}

export function sculptRefugeFoundation(T,{id,x,z,height:y,w,d},index,{compact=false}={}){
 const seed=index+17, perimeter=[],bed=-38;
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(const [side,a] of corners.entries()){
  const b=corners[(side+1)%4],n=Math.max(2,Math.ceil((side%2?d:w)/(compact?5.8:4.2)));
  for(let i=0;i<n;i++){
   const t=i/n+(i===0?0:.19/n*signed(seed+side,i));
   perimeter.push({base:[mix(a[0],b[0],t)*w*.5,mix(a[1],b[1],t)*d*.5],normal:[.5*(a[0]+b[0]),.5*(a[1]+b[1])],fault:signed(seed+side*.64,i)+.49*Math.sin(t*TAU+side*.9),corner:i===0});
  }
 }
 const levels=[0,.17,.40,.66,.85,1];
 const rows=levels.map((h,row)=>perimeter.map(({base:[u,v],normal:[nx,nz],fault,corner},i)=>{
  if(row===levels.length-1)return [x+u,y-1.23,z+v];
  const bulge=[.4,2.1,1.36,.24,-.48][row],s=Math.sin(h*2.8);
  const fracture=fault*(1.0+s*1.52);
  const along=(corner?.3:1.55)*Math.sin(h*2.7)*Math.sin(fault*1.4+seed*.8);
  const xRaw=x+u*(1.07-.07*h)+nx*(bulge+fracture)-nz*along;
  // The access ramp climbs immediately outside the dome's west wall. Keep
  // its entire playable side free even where the high rock emerges below it.
  const X=id==='resonance'?Math.max(x-w*.5,xRaw):xRaw;
  const zRaw=z+v*(1.07-.07*h)+nz*(bulge+fracture)+nx*along;
  const Z=id==='resonance'?Math.max(z-d*.5,zRaw):zRaw;
  return [X,mix(bed,y-1.23,h)+(.75+2.55*s)*fault,Z];
 }));
 return geometry(T,rows,[x,y-1.23,z],[x,bed,z]);
}
