// Low annexes should read as separate, lived-in structures from the
// street: a shallow clinic vault, a clipped radio roof and a service shed.
const designs=Object.freeze({
 dispensaire:{role:'concrete',profile:[[-.5,0],[-.43,.68],[-.30,1.12],[-.15,1.34],[0,1.42],[.15,1.34],[.30,1.12],[.43,.68],[.5,0]]},
 radio:{role:'plate',profile:[[-.5,0],[-.34,.57],[-.17,1.41],[.18,1.41],[.30,.72],[.5,0]]},
 'monte-charge':{role:'corrugated',profile:[[-.5,0],[-.38,1.08],[.23,1.43],[.38,.66],[.5,0]]}
});

export function m02AnnexPlans(rooms){
 return rooms.filter(r=>Object.hasOwn(designs,r.id)).map(room=>{
  const {x1,x2,z1,z2,ceiling,id}=room,{profile,role}=designs[id];
  const w=x2-x1-.48,c=(x1+x2)/2,y=ceiling+.292;
  return {id,room,z0:z1+.23,z1:z2-.23,y,role,spans:profile.map(([x,h])=>[c+x*w,y+h])};
 });
}

export function buildM02AnnexRoofs({rooms,M,quad,triangle,box}){
 const plans=m02AnnexPlans(rooms);let slopes=0;
 for(const p of plans){
  const {z0,z1,y,role,spans,id}=p,base=M.facade,cover=M[role];
  for(let i=0;i<spans.length-1;i++){
   const [a,A]=spans[i],[b,B]=spans[i+1];
   quad(cover,[a,A,z0],[0,0,z1-z0],[b-a,B-A,0]);
   slopes++;
   for(const [z,s] of [[z0,1],[z1,-1]]){
    const P=[a,y,z],Q=[b,y,z],R=[b,B,z],S=[a,A,z];
    if(B>y+.001)s===1?triangle(base,P,R,Q):triangle(base,P,Q,R);
    if(A>y+.001)s===1?triangle(base,P,S,R):triangle(base,P,R,S);
   }
  }
  // Existing concrete roof remains sealed and carries the new skin.
  for(const [k,[x,h]] of spans.entries()){
   if(k===0||k===spans.length-1)continue;
   if(id==='radio'&&(k===2||k===3)){
    box(M.helixBlack,x-.048,x+.048,h-.012,h+.043,z0,z1);
   }else if(id==='monte-charge'&&k===2){
    box(M.plate,x-.058,x+.058,h-.02,h+.043,z0,z1);
   }
  }
 }
 return {annexes:plans.length,slopes};
}
