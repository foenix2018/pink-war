// Reusable, real profiled geometry for concrete and armoured road barriers.
// No gameplay dimensions are changed. Mesh origin is at the center of the footprint and base.
export function coverGeometry(T){
 const s=new T.Shape(),p=[[-.5,0],[-.5,.13],[-.36,.26],[-.23,.78],[-.17,.95],[.17,.95],[.23,.78],[.36,.26],[.5,.13],[.5,0]];
 p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:1,steps:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(Math.PI/2);
 return g;
}
// Same normalized profile at every size. Armoured caps, bolted feet and face panels
// are independent structural components rather than one painted cube.
export function coverDetail(box,x,y,z,w,h,d,{metal='steel',dark='dark',accent='yellowPaint',compact=false}={}){
 if(![x,y,z,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=0)return;
 for(const q of [-1,1]){
  box(x+q*w*.34,y+h*.075,z,w*.14,h*.15,d*.94,metal);
  box(x+q*w*.34,y+h*.49,z+d*.31,w*.075,h*.36,d*.045,accent);
  if(!compact)for(const v of [.31,.65])box(x+q*w*.34,y+h*v,z+d*.32,.035,.035,.03,dark);
 }
 box(x,y+h*.945,z,w*.98,h*.08,d*.36,metal);
}
// Sill and lintel hardware runs exclusively along the supplied existing wall span.
// No new geometry crosses the gap between segments or covers transparent glazing.
export function facadeTrim(box,wall,{compact=false,metal='steel',dark='dark'}={}){
 const {x,z,y=0,w,d,h}=wall;if(![x,z,y,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return;
 const along=w>d,len=Math.max(w,d),thick=Math.min(w,d);
 if(len<2.8||h<3||thick>1.4)return;
 const B=(u,v,depth,width,height,thickness,mat)=>box(x+(along?u:depth),y+v,z+(along?depth:u),along?width:thickness,height,along?thickness:width,mat);
 for(const side of [-1,1]){
  B(0,.24,side*(thick*.5+.025),len-.18,.12,.05,metal);
  B(0,h-.18,side*(thick*.5+.025),len-.18,.10,.05,dark);
  const n=Math.ceil(len/(compact?8:4.5));
  for(let i=0;i<n;i++){
   const u=-len/2+(i+.5)*len/n;
   B(u,.49,side*(thick*.5+.032),.24,.18,.045,metal);
   if(!compact)for(const a of [-.075,.075])B(u+a,.49,side*(thick*.5+.059),.029,.029,.018,dark);
  }
 }
}
