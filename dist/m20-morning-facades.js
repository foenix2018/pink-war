// Architectural bay layout for the buildings that fill the establishing shot.
// Windows follow the actual sloping walls, including their changing widths.
export const morningFacadeTier=(row,col)=>row<=2&&col>=2&&col<=12?row===2?'medium':'near':null;
const rand=n=>{const x=Math.sin(n*17.73+1.47)*83475.26;return x-Math.floor(x);};
export function planMorningFacade({i,at,top,stories,detail}){
 const style=i%3,panes=[],surround=[],rooftop=[];
 const count=[5,4,6][style],offset=style===1?.018:0;
 const add=(arr,kind,side,u,y,w,h,depth,tone=0)=>arr.push({kind,side,u,y,w,h,depth,tone});
 for(let k=0;k<stories;k++){
  const y=top-1.74-k*3.35;
  for(const side of detail==='near'?['front','left','right']:['front']){
   const front=side==='front',n=front?count:style===1?2:3;
   const width=front?.82:style===1?.57:.70;
   for(let b=0;b<n;b++){
    const u=((b+.5)/n-.5)*width+(front?offset:0),ww=width/n;
    const r=rand(i*89+k*13+b*11+(side==='left'?113:side==='right'?216:0));
    // Adjacent glazing and concrete share the floor rhythm, but not every
    // floor is occupied. Pane colors refer to the ambient sky, not a neon strip.
    const tall=style===1?1.52:style===2?1.14:1.04;
    const gap=[.030,.015,.037][style];
    add(panes,'glass',side,u,y,ww-gap,tall,.036,r>.91?3:r>.61?1:r>.33?2:0);
    if(detail==='near'){
     const span=ww-gap;
     add(surround,'sill',side,u,y-tall/2-.06,span+.015,.13,.19,r>.5?0:1);
     if(front||k<4){
      const tone=style===0?0:1,depth=style===2?.145:.184;
      for(const q of [-1,1])add(surround,'joinery-upright',side,u+q*span*.486,y,.009,tall+.12,depth,tone);
      add(surround,'joinery-header',side,u,y+tall*.5,span+.008,.075,depth,tone);
      if(style!==2||b%2===0)add(surround,'joinery-mullion',side,u+span*(style===1?.12:-.085),y,.0065,tall-.01,.124,2);
      if(r>.72&&r<.91)add(surround,'joinery-lower',side,u,y-tall*.17,span,.058,.135,tone);
     }
    }
    if(style===1&&detail==='near'&&front&&b<n-1)add(surround,'fin',side,u+ww*.5,y-.43,.013,2.50,.24,1);
   }
   if(k%2===0&&style!==2)add(surround,'belt',side,0,y+.87,width+.10,.12,.23,style===1?1:0);
  }
  if(detail==='near'&&style===2&&(k===0||k===3)){
   add(surround,'balcony','front',.19,y-.78,.35,.17,.59,0);
   add(surround,'balcony-edge','front',.19,y-.39,.33,.13,.59,1);
  }
 }
 if(detail==='near'){
  const r=at(top);
  const x=r.x-r.w*.12,z=r.z+r.d*.355;
  rooftop.push({x,y:top+.30,z,w:r.w*.55,h:.60,d:r.d*.24,tone:0});
  rooftop.push({x,y:top+.625,z,w:r.w*.57,h:.051,d:r.d*.26,tone:1});
  for(let n=0;n<3;n++)rooftop.push({x:x-r.w*.215+(n+.5)*r.w*.142,y:top+.43,z:z+r.d*.122,w:r.w*.105,h:.14,d:.045,tone:2});
 }
 return {style,panes,surround,rooftop};
}
export function facadePose(at,p){
 const {side,u,y,w,h,depth,kind}=p,mid=at(y),low=at(y-h*.5),high=at(y+h*.5);
 const front=side==='front',sign=side==='left'?-1:1;
 const edge=r=>front?r.z+r.d*.5:r.x+sign*r.w*.5;
 const normal=(edge(high)-edge(low))/h;
 const angle=Math.atan(normal);
 const lip=kind==='balcony-edge'?depth-.026:kind==='glass'?.024:depth*.39;
 const [cx,cz]=front?[mid.x+mid.w*u,edge(mid)+lip]:[edge(mid)+sign*lip,mid.z+mid.d*u];
 return {
  pos:[cx,y,cz],
  // X-pitch follows the front panel normal. Side panels use transverse lean.
  rot:front?[angle,0,0]:[0,0,-angle],
  scale:front?[mid.w*w,h,depth]:[depth,h,mid.d*w],
 };
}

export function facadeGlassGeometry(T,at,panes){
 const positions=[],uv=[];
 for(const p of panes){
  const front=p.side==='front',sign=p.side==='left'?-1:1;
  const point=(u,y)=>{
   const r=at(y),offset=.066;
   return front?[r.x+r.w*u,y,r.z+r.d*.5+offset]:[r.x+sign*(r.w*.5+offset),y,r.z+r.d*u];
  };
  const b=p.y-p.h/2,t=p.y+p.h/2,l=p.u-p.w/2,r=p.u+p.w/2;
  const corners=[point(l,b),point(r,b),point(r,t),point(l,t)];
  for(const i of front||sign<0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){
   positions.push(...corners[i]);uv.push(i===1||i===2?1:0,i>=2?1:0);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return g;
}
