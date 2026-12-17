export function layHydraulicCell(r,M,{floorRect,piece},cover,low){
 const {x1,x2,z1,z2}=r;
 floorRect(M.floorJoint,x1,x2,z1,z2,-.008);
 const lane=[z1,71.25,74.55,77.7,81.18,84.8,88.12,91.74,z2];
 for(let j=0;j<lane.length-1;j++){
  const a=lane[j],b=lane[j+1];
  for(let i=0,x=x1;x<x2-.025;i++){
   const to=Math.min(x2,x+(i===0?2.45+(j%4)*1.12:[4.95,5.63,4.27][(i+j)%3]));
   const material=j===0||j===lane.length-2?M.floorConcrete:(i+j)%4===0?M.concrete:M.floorConcrete;
   floorRect(material,x+.015,to-.015,a+.015,b-.015,0);
   x=to;
  }
 }
 for(const [x,z] of [[53.65,71.04],[69.94,71.04],[78.2,71.04],[56.25,91.87],[65.1,91.87],[78.02,91.87]]){
  floorRect(M.dark,x-.52,x+.52,z-.38,z+.38,.012);
  floorRect(M.plate,x-.475,x+.475,z-.325,z+.325,.021);
  for(const dx of [-.395,.395])for(const dz of [-.235,.235])piece(M.steel,x+dx,.023,z+dz,.052,.017,.050);
  piece(M.dark,x,.023,z,.30,.015,.038);
 }
 for(const side of [-1,1]){
  const z=side<0?z1+.22:z2-.22;
  for(const [a,b] of [[52.35,57.01],[57.28,62.88],[63.42,68.89],[69.40,74.89],[75.40,80.52]]){
   piece(M.dark,(a+b)/2,.057,z,b-a,.31,.16);
   piece(M.plate,(a+b)/2,.32,z,b-a,.065,.202);
   for(const x of [a+.141,b-.141])piece(M.steel,x,.122,z,.058,.187,.178);
  }
  for(const [a,b] of [[55.3,61.42],[63.69,69.28],[74.15,78.85]]){
   const zRail=z+side*.038;
   piece(M.rust,(a+b)/2,2.44,zRail,b-a,.075,.082);
   piece(M.rust,(a+b)/2,2.59,zRail,b-a,.075,.082);
   for(const x of [a+.06,(a+b)/2,b-.06])piece(M.steel,x,2.40,zRail,.066,.30,.155);
   piece(M.plate,a,2.31,zRail,.157,.43,.20);
  }
 }
 for(const [i,c] of cover.entries()){
  const {x,z,hx,hz,height:h}=c;
  // Armor on the usable end faces only; stay inside the authored cover collider.
  for(const s of [-1,1]){
   const k=x+s*hx*.921;
   piece(M.steel,k,.19*h,z,.062,.61*h,1.51*hz);
   piece(M.plate,k+s*.009,.29*h,z,.054,.43*h,1.34*hz);
   for(const dz of [-.49,.49])for(const y of [.23,.74])
    piece(M.dark,k+s*.016,h*y,z+dz*hz,.044,.052,.054);
   const count=low?3:5;
   for(let j=0;j<count;j++)piece(M.dark,k+s*.022,h*(.38+j*.048),z,.035,.021,hz*.79);
  }
  // Bolt strips cap the sides without increasing height or crossing the collision footprint.
  for(const s of [-1,1]){
   piece(M.plate,x,.93*h,z+s*hz*.51,hx*1.52,.045*h,.096);
   for(const dx of [-.57,.57])piece(M.steel,x+dx*hx,.973*h,z+s*hz*.51,.054,.025*h,.054);
  }
  for(const s of [-1,1])floorRect(i%2?M.floorConcrete:M.plate,x-hx*.62,x+hx*.62,z+s*(hz+.124)-.082,z+s*(hz+.124)+.082,.013);
 }
 for(const [x,z,s] of [[53.80,69.82,1],[72.64,69.82,1],[54.62,93.18,-1],[76.95,93.18,-1]]){
  for(const y of [.55,1.29,3.98])piece(M.steel,x,y,z-s*.11,.235,.079,.218);
  piece(M.dark,x,.04,z,.39,.19,.38);
  piece(M.steel,x,.212,z,.29,.06,.29);
 }
 // Short, unobtrusive painted intervals near high traffic lines; no new barriers.
 for(const x of [53.8,55.55,59.15,71.2,77.45])for(const z of [75.71,86.26]){
  floorRect(M.floorJoint,x-.30,x+.30,z-.029,z+.029,.013);
 }
 return ['dalles','joints','trappes','boulonnerie','rives','conduites','platines','parements','renforts','marquages'];
}

// Same priority/range as the sort-based selector. Reuse an ordered top-K buffer and keep source-order ties.
export function makeFixtureSelector(limit){
 const ids=new Array(limit),scores=new Float64Array(limit),selected=[];
 return function select(fixtures,eye,room,stats){
  let count=0;
  for(const f of fixtures){
   if(!(f.level>.02))continue;
   stats.considered++;
   const dx=f.x-eye.x,dy=f.y-eye.y,dz=f.z-eye.z,penalty=f.room===room?1:1.8;
   const score=(dx*dx+dy*dy+dz*dz)*penalty*penalty*9/f.intensity;
   if(!(score<1600))continue;
   let at=count;while(at>0&&score<scores[at-1])at--;
   if(at>=limit)continue;
   for(let j=Math.min(count,limit-1);j>at;j--){ids[j]=ids[j-1];scores[j]=scores[j-1];}
   ids[at]=f;scores[at]=score;count=Math.min(limit,count+1);
  }
  selected.length=count;
  for(let i=0;i<count;i++)selected[i]=ids[i];
  return selected;
 };
}
