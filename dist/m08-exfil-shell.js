// Fixed architecture outside the service shaft. The animated door and its
// clearance belong to the mission layout, not to this decorative shell.
export function buildExfilShell({LIFT, M, box, quad, low=false}){
 const x=LIFT.x,z=LIFT.z-LIFT.hz,w=LIFT.hx;
 const face=(m,a,b,c,d)=>{
  const delta=(p,q)=>p.map((v,i)=>v-q[i]);
  quad(m,a,delta(b,a),delta(c,a),true);quad(m,a,delta(c,a),delta(d,a),true);
 };
 const u=(dx,y,dz)=>[x+dx,y,z+dz];
 const roof=(dx,dz)=>4.93+Math.abs(dx)*.096-dz*.135;
 const cuts=[-w-.78,-4,-2,0,2,4,w+.78];
 for(let i=0;i<cuts.length-1;i++){
  const a=cuts[i],b=cuts[i+1],front=-3.78+.12*Math.abs((a+b)*.5),back=-.39;
  const A=u(a,roof(a,front),front),B=u(b,roof(b,front),front);
  const C=u(b,roof(b,back),back),D=u(a,roof(a,back),back);
  const down=p=>[p[0],p[1]-.23,p[2]],aa=down(A),bb=down(B),cc=down(C),dd=down(D);
  face(i%2?M.steel:M.graphite,A,D,C,B);face(M.dark,aa,bb,cc,dd);
  face(M.plate,A,B,bb,aa);face(M.graphite,D,dd,cc,C);
  if(i===0)face(M.steel,A,aa,dd,D);
  if(i===cuts.length-2)face(M.steel,B,C,cc,bb);
 }
 for(const s of [-1,1]){
  const X=x+s*(w+.52);
  // Only decorative cladding over the two shaft cheeks.
  box(M.graphite,X-.24,X+.24,.03,5.25,z-.73,z-.49);
  const A=u(s*(w+.25),2.85,-.54),B=u(s*(w+.65),3.12,-.54);
  const C=u(s*(w+.71),5.03,-3.38),D=u(s*(w+.26),5.03,-3.38);
  face(M.steel,A,B,C,D);face(M.plate,D,C,B,A);
  box(M.dark,X-.18,X+.18,.02,3.8,z-.50,z-.25);
  for(let n=0;n<2;n++){
   const Y=5.8+n*.56,xx=x+s*(w-.58-n*.63);
   quad(M.steel,[xx+.35,Y,z-.52],[-.7,0,0],[0,16.3,0]);
   for(let j=0;j<(low?4:6);j++){
    const yy=Y+j*(low?4:2.7);
    box(M.plate,xx-.39,xx+.39,yy,yy+.075,z-.58,z-.48);
   }
  }
  for(const yy of [9.44,15.18]){
   const xx=x+s*3.48,xx1=xx-.69,xx2=xx+.69;
   face(M.graphite,[xx2,yy+.63,z-.54],[xx1,yy+.63,z-.54],[xx1,yy+.34,z-1.11],[xx2,yy+.34,z-1.11]);
   box(M.dark,xx1,xx2,yy,yy+.30,z-.78,z-.52);
   for(let j=0;j<4;j++)box(M.steel,xx1+.04,xx2-.04,yy+j*.075,yy+j*.075+.023,z-.84,z-.785);
  }
  const lamp=x+s*2.85;
  box(M.dark,lamp-.55,lamp+.55,4.92,5.12,z-2.95,z-2.67,{skip:[]});
  box(M.ledWhite,lamp-.44,lamp+.44,4.883,4.917,z-2.895,z-2.73,{skip:[]});
  box(M.ledYellow,X-.095,X+.095,3.25,3.54,z-.755,z-.73);
 }
}
