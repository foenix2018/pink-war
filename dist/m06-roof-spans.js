// Shared roof profile: the physics covers exactly the metal spans, never the light slots.
export function m06RoofSpans(area){
 if(!area.roof)return [];
 const spans=[];
 for(let z=area.z1;z<area.z2;z+=12){
  const to=Math.min(z+9,area.z2);
  const slotEnd=Math.min(z+12,area.z2);
  spans.push({from:z,to,slot:slotEnd>to?[to,slotEnd]:null});
 }
 return spans;
}

export function renderM06RoofTrim({AREAS,M,low,piece,floorRect}){
 let count=0;
 const add=(...args)=>{piece(...args);count++;};
 const cabin=AREAS.find(a=>a.id==='cabine'),{x1,x2,roof}=cabin;
 // Folded enclosure: edge rails and stiffeners stop at the interruption in the canopy.
 for(const {from,to} of m06RoofSpans(cabin)){
  const mid=(from+to)/2,depth=to-from;
  for(const x of [x1+.15,x2-.15,-26.7,-23,-19.3]){
   add(M.oxidised,x,roof-.19,mid,.17,.19,depth);
   add(M.steel,x,roof-.225,mid,.27,.055,depth);
  }
  for(const z of [from+.13,to-.13]){
   add(M.oxidised,(x1+x2)/2,roof-.26,z,x2-x1,.26,.23);
   add(M.steel,(x1+x2)/2,roof-.30,z,x2-x1,.065,.30);
  }
  for(const x of [-27.4,-18.6])add(M.steel,x,roof-1.10,44.08,.16,.85,.21);
 }
 // Fallen inserts are intentionally absent; the remaining sill and jambs
 // follow the actual rack around each opening, including truncated end bays.
 for(const a of AREAS.filter(a=>['coulee','chaine','coeur','quai'].includes(a.id))){
  for(const {slot} of m06RoofSpans(a)){
   if(!slot)continue;
   const [from,to]=slot,span=a.x2-a.x1,midX=(a.x1+a.x2)/2,midZ=(from+to)/2,depth=to-from;
   for(const z of [from-.11,to+.095])if(z<a.z2){
    add(M.oxidised,midX,a.roof-.16,z,span,.17,.22);
    add(M.steel,midX,a.roof-.202,z,span,.048,.29);
   }
   for(const x of [a.x1+.12,a.x2-.12])add(M.steel,x,a.roof-.16,midZ,.22,.17,depth);
   if(!low)for(let x=a.x1+5;x<a.x2-2;x+=10){
    add(M.steel,x,a.roof-.20,from-.13,.33,.06,.22);
    if(to<a.z2)add(M.steel,x,a.roof-.20,to+.13,.33,.06,.22);
   }
  }
 }
 // The route through the N-08 door interrupts two slab zones. This flush
 // threshold replaces the look of exterior paving in the 2 m interior gap.
 floorRect(M.walkSlab,7.01,12.99,-22,-20,.006);
 floorRect(M.seal,7.05,12.95,-20.47,-20.40,.009);
 return count;
}
