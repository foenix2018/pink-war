// The stripped casting hall is taller than the original 14 m front wall.
// The headhouse bridges that transition and keeps the existing gate clear.
export function m06HeadHousePlan(casting,chain){
 const front=casting.z2,wallTop=14;
 return {
  front,wallTop,
  ranges:[
   {id:'coulee',z1:front-1.95,x1:casting.x1,x2:casting.x2,lip:casting.roof,
    peaks:[[-30,15],[-25,17.1],[-17,18.55],[-10,18.55],[-6,21.7],[.4,22.45],[7.2,21.7],[12.1,18.55],[27,18.55],[34,16.3],[40,15]]},
   {id:'chaine',z1:front-1.95,x1:chain.x1,x2:chain.x2,lip:chain.roof,
    peaks:[[40,14],[46,15.9],[52,17.8],[60,17.8],[63,16.2],[77,16.2],[83,18.4],[89,18.4],[96,14]]}
  ]
 };
}
export function renderM06FoundryEnvelope({AREAS,M,quad,box,brace,low}){
 const {ranges,front,wallTop}=m06HeadHousePlan(AREAS.find(a=>a.id==='coulee'),AREAS.find(a=>a.id==='chaine'));
 const outset=front+.205,sub=(a,b)=>a.map((v,i)=>v-b[i]);let shear=0;
 const Q=(m,a,b,c)=>quad(m,a,sub(b,a),sub(c,a));
 for(const {id,z1,lip,peaks} of ranges){
  const skin=id==='coulee'?M.oxidised:M.corrugated;
  for(let i=0;i<peaks.length-1;i++){
   const [[a,y],[b,Y]]=peaks.slice(i,i+2),base=wallTop-.055,frontEdge=outset+.34;
   // Full-depth roof planes with a non-rectangular front elevation.
   Q(M.corrugated,[a,y,z1],[a,y,frontEdge],[b,Y,z1]);
   Q(M.corrugated,[b,Y,z1],[b,Y,frontEdge],[a,y,z1]); // inner roof surface
   // The front face is split at the lower of the two eaves. Remaining triangles
   // are achieved by pairs of tapered lamellae outlined by the continuous trim.
   const flat=Math.min(y,Y),d=b-a;
   if(flat>base)Q(skin,[a,base,outset],[b,base,outset],[a,flat,outset]);
   if(Math.abs(y-Y)>.005){
    const high=Math.max(y,Y);
    // M06 uses the same quad writer for its triangular gable faces.
    if(Y>y)quad(skin,[b,flat,outset],[-d,0,0],[0,high-flat,0],true,true);
    else quad(skin,[a,flat,outset],[d,0,0],[0,high-flat,0],true,false);
   }
   brace(M.steel,[a,y,frontEdge],[b,Y,frontEdge],.16,.22);shear++;
   if(!low||i%2===0)brace(M.steel,[a,y,z1],[a,y,frontEdge],.10,.12);
   // No front-face slots at the small slope ends. The central clerestory
   // panels are mechanical intake screens, set directly onto the solid shell.
   if(Math.abs(y-Y)<.03&&y>16.5){
    const H=.86,z=outset+.038;
    box(M.dark,a+.15,b-.15,flat-1.42,flat-.35,z-.032,z);
    for(let k=0;k<(low?3:5);k++){
     const v=flat-1.31+k*(H/(low?3:5));
     Q(M.rust,[a+.19,v,z+.013],[b-.19,v,z+.013],[a+.19,v+.07,z+.075]);
    }
   }
  }
  for(const [x,y] of [peaks[0],peaks.at(-1)])if(y>lip+.005)box(skin,x-.06,x+.06,lip,y,z1,outset);
 }
 // Framing above the existing gateway gives the wall an inhabited scale.
 // The two masonry pilasters start at the gate header, never intrude below it.
 for(const x of [-4.16,4.16]){
  box(M.oxidised,x-.22,x+.22,6.18,13.88,front+.16,front+.55);
  brace(M.steel,[x,10.06,front+.57],[x*.74,8.15,front+2.36],.26,.28);
 }
 for(const z of [front+.23,front+2.38])brace(M.steel,[-4.09,8.23,z],[4.09,8.23,z],.22,.23);
 Q(M.corrugated,[-4.29,8.43,front+.15],[-4.29,8.12,front+2.44],[4.29,8.43,front+.15]);
 Q(M.oxidised,[4.29,8.43,front+.15],[4.29,8.12,front+2.44],[-4.29,8.43,front+.15]);
 return {halls:ranges.length,facets:shear};
}
