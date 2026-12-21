const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const ACCESS={x:-140,z:147.72,bottom:5,top:12,bearing:.63};
const E=ACCESS;
export function getPath(points,z){
 let i=0;while(i<points.length-2&&-points[i+1][1]>z)i++;
 const a=points[i],b=points[i+1],f=clamp((z+a[1])/(a[1]-b[1]),0,1);
 return [a[0]+(b[0]-a[0])*f,a[2]+(b[2]-a[2])*f];
}
export function enter(cfg){let [x,y]=getPath(cfg.points,340);return {x,y,z:340,state:'walk',scan:0,entered:false};}
export function step(cfg,p,input,dt,ground){
 const t=clamp(dt,0,.1),dx=clamp(input.dx||0,-1,1),dz=clamp(input.dz||0,-1,1);
 if(input.use&&p.state==='walk'&&Math.abs(p.x-E.x)<1.02&&p.z>=148.01&&p.z<149.7){
   p.state='climb';p.x=E.x;p.z=E.z+E.bearing;p.y=5;
 }
 if(p.state==='climb'){
   p.y=clamp(p.y+(-dz)*2.1*t,5,12);
   if(p.y===12&&dz<0){p.state='cross';p.cross=0;}
   else if(p.y===5&&dz>0&&input.use){p.state='walk';p.z=149.12;}
 }else if(p.state==='cross'){
   p.cross=clamp(p.cross+t/.65,0,1);
   p.z=E.z+E.bearing-(E.bearing+.57)*p.cross;p.y=12;
   if(p.cross===1)p.state='deck';
 }else if(p.state==='deck'){
   p.x=clamp(p.x+dx*3.5*t,-141.22,-138.78);p.z=clamp(p.z+dz*3.5*t,140.8,147.44);p.y=12;
   if(p.z<143.72){p.entered=true;p.state='interior';}
 }else if(p.state==='interior'){
   p.x=clamp(p.x+dx*3.5*t,-141.6,-138.4);p.z=clamp(p.z+dz*3.5*t,140.8,147.44);p.y=12;
 }else{
   const z=clamp(p.z+dz*(input.sprint?9.5:6)*t,148.12,345);
   const [cx,h]=getPath(cfg.points,z);
   p.x=clamp(p.x+dx*(input.sprint?6:5)*t,cx-3.1,cx+3.1);p.z=z;
   p.y=ground?.(p.x,z,h)??h;
 }
 const turret=cfg.tours.find(q=>Math.abs(p.z+q.y)<13&&Math.abs(q.x-p.x)<23);
 p.scan=clamp(p.scan+(turret?.24:-.48)*t,0,1);
 return p;
}
