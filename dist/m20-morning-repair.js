// The first morning: the restoration rig bolts to existing buildings and the
// street deck instead of floating as an independent skyline silhouette.
export function morningRepairAnchors(blocks,street=-36.61){
 return blocks.filter(b=>b.top-street>10).map((b,i)=>{
  const left=i%2===0,offset=(left?-.10:.11)*b.w,span=Math.min(8.5,b.w*.72),levels=[];
  const base=street+.18,count=Math.max(2,Math.floor((b.top-base-.55)/2.82));
  for(let k=1;k<=count;k++){
   const y=base+k*2.82;
   const hit=b.at(y);
   levels.push({y,x:hit.x+offset,z:hit.z+hit.d*.5,span});
  }
  return {...b,base,levels,offset,span};
 });
}
export function renderMorningRepairs(blocks,{box,beam,mat,compact=false}){
 const units=morningRepairAnchors(blocks);let rows=0,ties=0;
 for(const p of units){
  const first=p.levels[0],last=p.levels.at(-1),start=p.at(p.base+1),ax=start.x+p.offset;
  const front=y=>{const f=p.at(y);return f.z+f.d*.5;};
  for(const q of [-1,1])for(const offset of [.45,1.97]){
   const x=ax+q*p.span*.43,z=front(p.base+1)+offset;
   box(mat.shade,x,p.base-.09,z,.48,.16,.49);
   beam(mat.weathered,[x,p.base-.02,z],[last.x+q*p.span*.43,last.y+1.00,last.z+offset],.058);
  }
  for(const [k,r] of p.levels.entries()){
   const {x,y,z,span}=r;
   box(mat.plank,x,y,z+1.22,span,.135,1.73);
   for(const u of [-.40,.40]){
    beam(mat.steel,[x+u*span,y-.135,z-.050],[x+u*span,y-.135,z+2.02],.059);ties++;
   }
   for(const dy of [.56,1.02])box(mat.steel,x,y+dy,z+2.03,span,.048,.048);
   for(const u of [-.44,0,.44])box(mat.weathered,x+span*u,y+.53,z+2.03,.040,1.03,.041);
   if(k%2===1)beam(mat.weathered,[x-span*.43,y+.08,z+2.025],[x+span*.43,y-2.67,z+2.025],.035);
   if(!compact&&k%3===1){
    box(mat.cloth,x+span*.16,y+.43,z+2.069,span*.42,.65,.028);
    for(const j of [0,1,2])box(mat.weathered,x+span*.16+(j-1)*span*.14,y+.44,z+2.088,.019,.68,.022);
   }
   if(k===p.levels.length-1){
    const u=x-span*.26;
    box(mat.shade,u,y+.15,z+1.1,.63,.24,.52);
    for(const j of [-.14,.14])box(mat.steel,u+j,y+.275,z+1.1,.035,.038,.49);
   }
   rows++;
  }
  // The ladder ends on the plinth, not in mid-air at the bottom of the image.
  const lx=ax+p.span*.36,lz=front(p.base+1)+1.4;
  for(const side of [-.19,.19])beam(mat.steel,[lx+side,p.base,lz],[lx+side,last.y+.91,lz],.028);
  for(let y=p.base+.26;y<last.y+.64;y+=compact?.39:.30)
   beam(mat.steel,[lx-.19,y,lz],[lx+.19,y,lz],.017);
 }
 return {sites:units.length,rows,ties};
}
export function renderDawnServiceGarden({box,beam,mat,compact=false}){
 let plants=0;
 for(const [x,z,r] of [[7.75,-18.46,.38],[9.33,-18.20,.43]]){
  const y=-4.965;
  box(mat.shade,x,y+.095,z,1.16,.19,.92);
  box(mat.soil,x,y+.182,z,1.02,.024,.76);
  for(const s of [-1,1]){box(mat.concrete,x+s*.54,y+.23,z,.084,.085,.92);box(mat.concrete,x,y+.23,z+s*.425,1.0,.085,.073);}
  for(let k=0;k<(compact?29:51);k++){
   const a=k*2.39996,d=r*(.16+.84*((k+3)%11)/10);
   const X=x+d*Math.cos(a),Z=z+d*Math.sin(a),h=.14+.36*(.5+.5*Math.sin(k*7.7)),x1=X+.12*Math.cos(a+.50),z1=Z+.11*Math.sin(a+.50);
   beam(k%5===0?mat.dry:mat.leaf,[X,y+.19,Z],[x1,y+.20+h,z1],.012+(k%4)*.005);
   if(k%4<2)beam(mat.pale,[x1,y+.20+h,z1],[x1+.061*Math.cos(a),y+.24+h,z1+.061*Math.sin(a)],.019);
   plants++;
  }
 }
 return plants;
}

// Search the gaps between authored building footprints for a square footing.
export function morningCraneFootings(blocks,requests){
 return requests.flatMap(([x,z,height,boom])=>{
  for(let r=0;r<=7;r++)for(let i=0;i<(r?16:1);i++){
   const a=i/16*Math.PI*2,X=x+Math.sin(a)*r*1.35,Z=z+Math.cos(a)*r*1.35;
   if(blocks.every(b=>Math.abs(X-b.x)>b.w*.5+2.10||Math.abs(Z-b.z)>b.d*.5+2.10))
    return [[X,Z,height,boom]];
  }
  return [];
 });
}
