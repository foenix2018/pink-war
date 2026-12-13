// Scaled rooftop props for the authored Vesper film. They never touch either
// actor or alter a shot; the original heights and parapet axes are retained.
export const MORNING_CAPS=Object.freeze([
 {x:0,z:-3.78,length:11.80,top:.46,axis:'x'},
 {x:-5.74,z:1.525,length:10.61,top:.435,axis:'z'},
 {x:5.74,z:1.525,length:10.61,top:.435,axis:'z'},
]);
export const MORNING_VENTS=Object.freeze([
 {x:-4.65,z:-1.58,w:.83,h:.97,d:.66},
 {x:4.65,z:-1.58,w:.76,h:.92,d:.64},
]);
export function buildMorningFixtures(mats,box,{includeVents=true}={}){
 const {steel,shade,coat,worn,aluminum,black}=mats;let pieces=0;
 const B=(...a)=>{box(...a);pieces++;};
 for(const r of MORNING_CAPS){
  const front=r.axis==='x',capWidth=front?.49:.43;
  const place=(m,u,y,v,w,h,d)=>B(m,r.x+(front?u:v),y,r.z+(front?v:u),front?w:d,h,front?d:w);
  const bayCount=front?9:8;
  const bay=r.length/bayCount,inset=.085;
  for(let i=0;i<bayCount;i++){
   const u=-r.length/2+bay*(i+.5);
   place(i===2?worn:coat,u,r.top+.021,0,bay-.014,.045,capWidth);
   const inner=front?1:-Math.sign(r.x);
   place(steel,u,r.top-.006,inner*(capWidth*.5-.013),bay-.014,.060,.036);
  }
  const span=r.length-2*inset;
  place(steel,0,.922,0,span,.054,.074);
  place(shade,0,.565,0,span,.027,.039);
  for(let i=0;i<=bayCount;i++){
   const u=(-.5+i/bayCount)*span;
   place(i===2?worn:steel,u,.695,0,.053,.410,.063);
   place(coat,u,r.top+.05,0,.16,.026,.13);
   for(const v of [-.039,.039])place(aluminum,u+.053,r.top+.068,v,.027,.012,.027);
   if(i<bayCount)for(let k=1;k<=5;k++){
    const s=u+(span/bayCount)*(k/6);
    place(steel,s,.723,0,.019,.350,.023);
   }
  }
  place(aluminum,-span*.197,.925,0,.11,.058,.081);
 }
 if(includeVents)for(const [i,p] of MORNING_VENTS.entries()){
  const {x,z,w,h,d}=p;
  B(worn,x,.083,z,w,.071,d);
  B(black,x,.143,z,w-.079,.049,d-.081);
  B(coat,x,.397,z,w-.12,.477,d-.10);
  B(i===0?steel:worn,x,.649,z-.023,w-.02,.055,d-.005);
  const rim=z+.26,ww=w-.21;
  B(shade,x,.769,z-.19,w-.126,.190,.24);
  for(const s of [-1,1]){
   B(steel,x+s*(w/2-.078),.768,z+.020,.056,.205,.44);
   B(aluminum,x+s*ww*.47,.382,rim,.031,.423,.064);
   B(shade,x+s*(w/2-.139),.401,z-.278,.036,.055,.049);
  }
  B(black,x,.431,rim-.023,ww,.312,.035);
  for(let row=0;row<5;row++){
   const y=.306+row*.060;
   B(i===0?steel:aluminum,x,y,rim+.006,ww-.032,.029,.059);
   B(shade,x,y-.016,rim-.025,ww-.045,.010,.036);
  }
  // Folded, overhanging two-step hood with a visible return and joint.
  B(coat,x,h-.074,z+.009,w+.046,.091,d+.036);
  B(i===0?steel:worn,x,h-.021,z-.019,w+.005,.040,d-.040);
  B(black,x,h-.114,z+d/2+.011,w+.024,.036,.035);
  B(aluminum,x+(i===0?-.221:.179),.570,rim+.025,.095,.032,.011);
  for(const xx of [-1,1])for(const zz of [-1,1]){
   B(steel,x+xx*(w/2-.034),.131,z+zz*(d/2-.032),.033,.025,.033);
  }
 }
 return {parapets:MORNING_CAPS.length,vents:includeVents?MORNING_VENTS.length:0,pieces};
}
