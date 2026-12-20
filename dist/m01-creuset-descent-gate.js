// One double-faced lift leaf fitted to the existing Descent portal. All
// stamped hardware is inside the old 4.7 m collision height and depth.
export function fitDescentGate(T,{group,width,metal,low}){
 const p=[],uv=[],col=[],ix=[];
 function add(x,y,z,c){p.push(x,y,z);uv.push(x*.61+z*.13,y*.71+z*.37);col.push(...c);return p.length/3-1}
 const shade=(v,k=1)=>[v*k,v,v*(2-k)];
 const scale=(value,f)=>value.map(c=>c*f);
 function face(points,c,flip=false){
  const n=points.map(q=>add(...q,c));
  for(let i=1;i<n.length-1;i++)ix.push(n[0],n[flip?i+1:i],n[flip?i:i+1]);
 }
 function rim(cx,cy,w,h,b){
  const x=w*.5,y=h*.5,k=Math.min(b,x*.48,y*.48);
  return k?[[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]].map(([u,v])=>[u+cx,v+cy]):
   [[cx-x,cy-y],[cx+x,cy-y],[cx+x,cy+y],[cx-x,cy+y]];
 }
 function panel(sign,cx,cy,w,h,z0,z1,t,k,whole=false){
  const R=rim(cx,cy,w,h,k),A=R.map(([a,b])=>[a,b,z0*sign]),B=R.map(([a,b])=>[a,b,z1*sign]);
  face(B,t,sign<0);
  for(let j=0;j<A.length;j++){
   const h=(j+1)%A.length,sh=whole?.81:j%2?1.13:.77;
   face([A[j],A[h],B[h],B[j]],scale(t,sh),sign<0);
  }
  if(whole)face(A,scale(t,.82),sign>0);
 }
 function stud(sign,x,y,r,t){
  const n=6,A=Array.from({length:n},(_,i)=>[x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3),sign*.276]);
  face(A,t,sign<0);
 }
 const stiffeners=4,skinWidth=(width-.59)/3;
 panel(1,0,2.35,width,4.7,-.196,.196,shade(.52),.029,true);
 for(const sign of [-1,1]){
  // Uneven dark blackened plate panels with exposed bevels and gasket bands.
  for(const [j,tone] of [.71,.81,.68].entries()){
   const x=(j-1)*skinWidth;
   panel(sign,x,2.43,skinWidth-.032,3.52,.194,.224,shade(tone,.97),.082);
   panel(sign,x,2.43,skinWidth-.26,3.03,.223,.237,shade(tone*.72,.97),.068);
   // Subtle parallel pressed returns read on each side under grazing light.
   for(const side of [-1,1]){
    const x0=x+side*(skinWidth*.5-.24),x1=x+side*(skinWidth*.5-.103);
    face([[x0,1.12,.238*sign],[x1,1.28,.222*sign],[x1,3.52,.222*sign],[x0,3.70,.238*sign]],shade(tone*1.14,.98),((side<0)!==(sign<0)));
   }
  }
  // Folded profiles transfer the load along the leaf rather than across the frame.
  for(const [y,h] of [[.25,.25],[.64,.20],[3.77,.16],[4.36,.29]]){
   panel(sign,0,y,width-.21,h,.222,.266,shade(y===.25?.94:.87,.97),.044);
   panel(sign,0,y+h*.30,width-.26,.021,.264,.272,shade(1.34,.99),.009);
  }
  // Side shoes are bolted to the moving leaf and short of the existing guides.
  for(const q of [-1,1])for(const y of [.91,3.43]){
   const x=q*(width*.5-.251);
   panel(sign,x,y,.35,.55,.209,.267,shade(.94,.97),.058);
   for(const dy of [-.135,.135])stud(sign,x,y+dy,.044,shade(1.66,1.02));
  }
  // Recessed inspection cover and unlit identification bars. No switches or new lights.
  const x=width*.22;
  panel(sign,x,1.37,.68,.45,.226,.255,shade(.50,.96),.046);
  panel(sign,x,1.37,.55,.32,.254,.273,shade(.79,.98),.035);
  for(const s of [-1,1])for(const h of [-.105,.105])stud(sign,x+s*.204,1.37+h,.032,shade(1.37,1.02));
  for(let j=0;j<(low?3:5);j++){
   const X=-width*.25+j*.116;
   panel(sign,X,3.50,.071,.168,.224,.240,[1.45,.89,.53],.013);
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['uv',uv,2],['color',col,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 const mat=metal.clone();mat.name='Sas · acier noir, panneaux et nervures';mat.vertexColors=true;mat.color.setHex(0x3c4148);
 mat.roughness=.72;mat.metalness=.62;
 const mesh=new T.Mesh(g,mat);mesh.name='Descente · battant renforcé';mesh.matrixAutoUpdate=false;group.add(mesh);
 return {mesh,draw:1,triangles:ix.length/3,panels:6,stiffeners,shoes:4,inspectionCovers:2};
}
