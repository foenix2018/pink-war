const f=a=>Object.freeze(a.map(Object.freeze));
export const EXIT_Y=12, EXIT_HALF=3.78;
export const EXIT_VIEWS=f([
 ['Sortie sous auvent',[104.1,13.79,39.1],[107.51,14.52,57.6]],
 ['Courbe vers l’aire AEGIS',[107.03,14.28,78.0],[124,13.92,90.88]],
 ['Jonction et héliport',[113.15,21.70,71.88],[138.50,13.75,103.53]],
]);
// From the tunnel threshold to the apron. Circular joins thread the original
// route's two bends; no checkpoints or walking surfaces change.
export function exitRoute(){
 const p=[];
 function line(ax,az,bx,bz){
  const n=Math.ceil(Math.hypot(ax-bx,az-bz)/.78);
  for(let i=p.length?1:0;i<=n;i++){const t=i/n;p.push([ax+(bx-ax)*t,az+(bz-az)*t]);}
 }
 function arc(cx,cz,start){
  for(let i=1;i<=13;i++){const a=start+i*Math.PI/26;p.push([cx+7.5*Math.cos(a),cz+7.5*Math.sin(a)]);}
 }
 line(105,40.5,105,79.5);
 // Turn from northbound to eastbound, clockwise in this map coordinate system.
 for(let i=1;i<=13;i++){const a=Math.PI-i*Math.PI/26;p.push([112.5+7.5*Math.cos(a),79.5+7.5*Math.sin(a)]);}
 line(112.5,87,127.5,87);
 arc(127.5,94.5,-Math.PI/2);
 line(135,94.5,135,99.36);
 let d=0;
 return p.map(([x,z],i)=>{
  const a=p[Math.max(0,i-1)],b=p[Math.min(i+1,p.length-1)],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(i)d+=Math.hypot(x-a[0],z-a[1]);
  return {x,z,tx:(b[0]-a[0])/len,tz:(b[1]-a[1])/len,nx:(b[1]-a[1])/len,nz:-(b[0]-a[0])/len,d};
 });
}
export const EXIT_PIPE=f([[109.41,13.70,41.25],[109.41,13.70,43.5],[109.49,13.62,46.6],
 [109.49,13.62,51.58],[109.49,13.34,52.46],[109.55,13.34,54.94],[109.92,13.24,55.55],
 [110.09,12.84,55.80],[110.09,12.43,55.80]]);
export const EXIT_DRAINS=f([[108.70,41.77,43.15],[108.72,43.49,47.26],[108.75,47.78,51.26],[108.79,51.76,55.32],[108.84,55.62,59.42]]);
export const EXIT_EDGE_LAMPS=f([
 [101.41,46.42,0xbae1f4],[108.56,46.42,0xbae1f4],
 [101.40,57.98,0xffd0a6],[108.58,57.98,0xffd0a6],
 [102.01,80.14,0xffd6a8],[110.19,86.51,0xffab83],[117.1,83.31,0xffb396],
 [123.8,90.63,0xf28994],[134.3,87.85,0xf2838e],[131.7,96.16,0xf27085],
]);
export const exitGrateAt=(x,z)=>EXIT_DRAINS.some(([u,a,b])=>Math.abs(x-u)<.229&&z>=a&&z<=b);
