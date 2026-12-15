// Service viaduct behind the hangar, outside the playable footprint.
export const QUAY_VIADUCT=Object.freeze({
 z:114.6,deckY:18.93,width:4.48,piers:Object.freeze([-51,-29,-7,15,37,59,81,104,126])
});
export function planQuayViaduct(){
 const {z,deckY,width,piers}=QUAY_VIADUCT;
 const columns=piers.map((x,i)=>({x,z:z+.14,y:deckY-.78,w:i%3===0?1.88:1.55,d:i%3===0?2.54:2.17}));
 const joints=piers.map((p,i)=>i===0?p-7:i===piers.length-1?p+8:p);
 return {columns,spans:joints.slice(1).map((b,i)=>({a:joints[i],b,z,y:deckY,width,neon:i!==0&&i!==4&&i!==7}))};
}

export function renderQuayViaduct(M,{box,quad,piece,low}){
 const {columns,spans}=planQuayViaduct();
 const stone=M.viaductConcrete||M.districtShed,steel=M.viaductSteel||M.districtTrim;
 const joint=M.viaductJoint||M.districtTrim,led=M.viaductNeon||M.districtRoof;
 let draw=0;
 const solid=(m,...a)=>{box(m,...a,{skip:[]});draw++;};
 const small=(m,...a)=>{piece(m,...a);draw++;};
 const taper=(x,z,L,D,b,l,d,t)=>{
  const A=[x-L/2,b,z-D/2],B=[x+L/2,b,z-D/2],C=[x+L/2,b,z+D/2],E=[x-L/2,b,z+D/2];
  const F=[x-l/2,t,z-d/2],G=[x+l/2,t,z-d/2],H=[x+l/2,t,z+d/2],I=[x-l/2,t,z+d/2];
  const cuts=[[B,A,F,G],[C,B,G,H],[E,C,H,I],[A,E,I,F]];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  for(const [a,b,c,d] of cuts){
   quad(stone,a,sub(b,a),sub(c,a),true);quad(stone,a,sub(c,a),sub(d,a),true);draw+=2;
  }
 };
 for(const p of columns){
  const {x,z,y,w,d}=p;
  solid(stone,x-w*.71,x+w*.71,-.19,.47,z-d*.67,z+d*.67);
  taper(x,z,w*1.25,d*1.17,.47,w,d,2.1);
  solid(stone,x-w/2,x+w/2,2.1,y-1.42,z-d/2,z+d/2);
  taper(x,z,w,d,y-1.42,w+1.12,d+1.23,y-.33);
  small(stone,x,y-.34,z,w+1.12,.34,d+1.23);
  for(const s of [-1,1])small(joint,x+s*.59,y,z,.51,.225,1.58);
  if(!low)for(const side of [-1,1]){
   small(joint,x+side*w*.507,3.8,z+.35,.026,10.43,.091);
   small(steel,x+side*w*.508,3.58,z+.35,.039,.41,.19);
  }
 }
 for(const p of spans){
  const {a,b,z,y,width:w}=p,mid=(a+b)*.5,L=b-a,gap=.047;
  // Each segment bears on the pier heads, with visible neoprene joints and continuous protection at the top.
  solid(stone,a+gap,b-gap,y-.56,y+.54,z-w/2,z+w/2);
  for(const s of [-1,1]){
   const edge=z+s*w/2;
   small(steel,mid,y-.02,edge,L-.11,.453,.20);
   small(steel,mid,y+.54,edge,L-.11,.498,.165);
   small(joint,mid,y+1.039,edge,L-.055,.092,.159);
   const count=low?3:6;
   for(let j=1;j<count;j++){
    const x=a+L*j/count;
    small(joint,x,y+.597,edge+s*.092,.034,.363,.045);
   }
   if(s===-1&&p.neon){
    // Protected low-energy lighting strip on the viaduct only, no light filling the sky.
    const inset=1.2;
    small(joint,mid,y+.065,edge-.129,L-2*inset,.176,.055);
    small(led,mid,y+.092,edge-.167,L-2*inset-.13,.086,.018);
   }
  }
  for(const u of [-.89,.89])small(steel,mid,y+.538,z+u,L-.105,.079,.081);
 }
 return {piers:columns.length,spans:spans.length,neonSpans:spans.filter(s=>s.neon).length,draw};
}
