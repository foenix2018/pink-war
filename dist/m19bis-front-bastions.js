// Fixed fictional encounter actors use dedicated ground sockets off the lane.
const SITES=Object.freeze([
 {id:'bastion-ouest',label:'Bastion ouest',x:-7,z:-115.5,scale:1.40},
 {id:'bastion-est',label:'Bastion est',x:10.2,z:-136.5,scale:1.40}
]);
export function frontBastionPads(height){
 return SITES.map(s=>{
  const hx=1.42,hz=1.21;
  const levels=[-hx,0,hx].flatMap(x=>[-hz,0,hz].map(z=>height(s.x+x,s.z+z)));
  const foot=Math.min(...levels)-.26,top=Math.max(...levels)+.19;
  return {...s,hx,hz,foot,top,y:top+.058};
 });
}
export function frontBastionColliders(height){
 return frontBastionPads(height).map(p=>({id:p.id+'/socle',x:p.x,z:p.z,y:p.foot,hx:p.hx,hz:p.hz,height:p.top-p.foot,kind:'concrete',surface:'concrete'}));
}
