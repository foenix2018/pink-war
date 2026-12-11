// Fixed acoustic facings, not new obstacles. These are inset from each actual wall's ends,
// leaving its neighbouring opening and the existing ceiling structure untouched.
export function planMemoryLinings(walls,{compact=false}={}){
 const north=walls.filter(w=>/^memory-n-1/.test(w.id));
 const out=[];
 for(const w of north){
  const n=compact?5:7,span=w.w-.67;
  for(let i=0;i<n;i++)out.push({
   wall:w,x:w.x+span*((i+.5)/n-.5),z:w.z+w.d/2+.033,y:w.y,w:span/n-.047,
   h:i%2===0?6.18:5.90,low:3.18,
  });
 }
 return out;
}
export function attachMemoryLinings(walls,{box,compact=false}){
 const parts=planMemoryLinings(walls,{compact});
 for(const p of parts){
  const {x,y,z,w,h,low}=p;
  box(x,y+low+h/2,z,w,h,.066,'memoryStone');
  for(const s of [-1,1])box(x+s*(w/2-.063),y+low+h/2,z+.046,.021,h-.104,.026,'archiveSage');
  box(x,y+low+.084,z+.055,w-.134,.144,.054,'dark');
  // A warm indirect strip is confined to the rebate. No extra light object or shadow map.
  box(x,y+low+.151,z+.080,w-.273,.021,.019,'memoryLight');
 }
 return {panels:parts.length};
}
