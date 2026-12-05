// Fixed front shoulders tied to the four authored foundations. Keep the
// existing physical plinth below them and never enter the centreline.
export function citadelShoulderPlan(citadel,foundations){
 return foundations.flatMap(p=>{
  const side=Math.sign(p.x-citadel.x),outer=Math.abs(p.x-citadel.x)>42,base=citadel.foundationBase+p.h-.09;
  const front=p.z+p.d/2;
  const out=[];
  for(const [i,t] of (outer?[-.29,.19]:[-.20,.22]).entries()){
   const x=p.x+t*p.w,hw=outer?2.36:2.84,h=outer?5.4+i*.9:8.1+i*.7;
   const shift=side*(i%2?.54:-.67),depth=outer?2.54:2.86;
   const section=[[-hw,0],[hw,0],[hw*.78,h*.32],[hw*.41+shift,h*.77],[hw*.08+shift,h],[-hw*.36+shift,h*.87],[-hw*.73,h*.47]];
   const z=front+.26;
   out.push({side,outer,x,y:base,z,depth,section,material:outer?'graphite':'obsidian',grade:i});
  }
  return out;
 });
}
