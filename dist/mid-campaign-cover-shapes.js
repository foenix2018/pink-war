import {M07_AEGIS_PLATES} from './m07-route-plates.js';

// Fixed rail components shared by the authored environment and shot tests.
const part=(role,x,y,z,w,h,d)=>({role,x,y,z,w,h,d});
export function midRailParts(chapter,o){
 const {x,y=0,z,hx,hz}=o,along=hx>hz,a=along?hx:hz,length=a*2;
 const out=[],B=(role,u,b,w,h,d)=>out.push(part(role,x+(along?u:0),y+b,z+(along?0:u),along?w:d,h,along?d:w));
 if(chapter===4){
  B('steel',0,1,length,.06,.06);
  const gantry=y===6;
  if(!gantry||along)for(let p=-a;p<=a+.001;p+=2)B('steel',p,0,.05,1,.05);
  if(!gantry||along)B(gantry?'ledMagenta':'ledCyan',0,.02,length,.03,.04);
  // West gantry run previously had only its visible top rail.
 }else if(chapter===6){
  B('steel',0,1,length,.06,.06);
  const n=Math.ceil(length/2);
  for(let i=0;i<=n;i++)B('steel',-a+length*i/n,0,.05,1,.05);
 }else if(chapter===8){
  for(const height of [.48,1.02])B('steel',0,height,length,.075,.065);
  const n=Math.max(1,Math.ceil(length/1.4));
  for(let i=0;i<=n;i++){
   const u=-a+.05+(length-.1)*i/n;
   B('graphite',u,0,.135,.045,.145);B('steel',u,.045,.064,1.015,.064);
  }
 }else if(chapter===10){
  // Make the existing HELIX safety edge visible instead of a wall of air.
  for(const h of [.48,1.08])B(h>.9?'steel':'dark',0,h,length,h>.9?.092:.051,h>.9?.085:.051);
  const n=Math.max(1,Math.ceil(length/2.5));
  for(let i=0;i<=n;i++){
   const u=-a+length*i/n;
   B('seal',u,0,.19,.075,.19);B('steel',u,.075,.081,1.05,.081);
  }
 }
 return out;
}
export function midFenceParts(o){
 const along=o.hx>o.hz,len=Math.max(o.hx,o.hz)*2,{x,z,y=0}=o,out=[];
 for(let k=0;k<=len;k+=3)out.push(part('steel',along?x-len/2+k:x,y,along?z:z-len/2+k,.10,o.height,.10));
 out.push(part('rust',x,y+o.height-.3,z,along?len:.05,.05,along?.05:len));
 return out;
}
function body(p){
 return {x:p.x,y:p.y,z:p.z,hx:p.w/2,hz:p.d/2,height:p.h,surface:'metal'};
}
function withCover(o,input,mask){
 const shapes=input.map(body);
 let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity,lo=Infinity,hi=-Infinity;
 for(const p of mask?[...shapes,mask]:shapes){
  a=Math.min(a,p.x-p.hx);b=Math.max(b,p.x+p.hx);c=Math.min(c,p.z-p.hz);d=Math.max(d,p.z+p.hz);lo=Math.min(lo,p.y);hi=Math.max(hi,p.y+p.height);
 }
 return {...o,shotParts:mask?[...shapes,mask]:shapes,shotBounds:{x:(a+b)/2,z:(c+d)/2,y:lo-.001,hx:(b-a)/2+.001,hz:(d-c)/2+.001,height:hi-lo+.002}};
}
export function attachMidRailShots(chapter,o){return withCover(o,midRailParts(chapter,o));}
export function attachM06ChainLinkShots(o){
 const along=o.hx>o.hz,span=Math.max(o.hx,o.hz)*2,height=o.height-.4;
 return withCover(o,midFenceParts(o),{x:o.x,z:o.z,y:o.y??0,hx:along?span/2:.001,hz:along?.001:span/2,kind:'shot-sheet',height,span,along,
  repeatU:span/2,repeatV:height/2,surface:'metal'});
}

export function paintChainLinkMask(c,w,h){
 c.clearRect(0,0,w,h);c.strokeStyle='rgba(150,140,130,.95)';c.lineWidth=2.2;
 for(let k=-64;k<128;k+=16){
  c.beginPath();c.moveTo(k,0);c.lineTo(k+64,64);c.stroke();c.beginPath();c.moveTo(k+64,0);c.lineTo(k,64);c.stroke();
 }
}

export function m05OpenProp(o){
 const {x,z,y=0,hx,hz,height:h}=o,w=hx*2,d=hz*2;
 if(o.kind==='bench')return [
  part('steel',x,y+h-.08,z,w,.06,d),
  ...[-1,1].map(s=>part('dark',x+s*(hx-.15),y,z,.08,h-.08,d-.1)),
  part('steel',x,y+h,z-hz+.03,w,.45,.05)
 ];
 if(o.kind==='scaffold')return [
  ...[-1,1].flatMap(a=>[-1,1].map(b=>part('yellow',x+a*hx,y,z+b*hz,.06,6,.06))),
  ...[h,3.2,6].map(v=>part('plate',x,y+v-.05,z,w+.1,.05,d+.1))
 ];
 return [];
}
export function attachM05PropShots(o){
 const parts=m05OpenProp(o);return parts.length?withCover(o,parts):o;
}

export function m07PerimeterParts(ground){
 const out=[],B=(color,x,center,z,w,h,d)=>out.push(part(color,x,center-h/2,z,w,h,d));
 for(let x=-100;x<=-58;x+=3){
  if(x>-88&&x<-81)continue;
  B(0x3d4248,x,ground(x,82)+1.3,82,.16,2.6,.16);
  // West pillar terminates the fence; a rail must never straddle the opening.
  if(x===-88)continue;
  const mid=ground(x+1.5,82);
  for(const y of [.35,1.3,2.3])B(0x7a838b,x+1.5,mid+y,82,3,.06,.06);
  for(let k=0;k<6;k++)B(0x6a737a,x+.25+k*.5,mid+1.25,82,.03,2.1,.03);
 }
 for(const x of [-88,-80.5])B(0x2e3237,x,ground(x,82)+1.7,82,.4,3.4,.4);
 const next=-79.75,anchored=ground(next,82);
 for(const y of [.35,1.30,2.30])B(0x697880,next,anchored+y,82,1.5,.060,.06);
 for(const x of [-80.05,-79.75,-79.45])B(0x667474,x,ground(x,82)+1.25,82,.034,2.10,.034);

 B(0x2f343a,-92,ground(-92,82.5)+1.3,82.08,5,2.4,.06);
 const east=M07_AEGIS_PLATES.find(p=>p.id==='est'),ey=ground(east.yX,east.yZ)+east.offsetY;
 for(const dy of [-.23,.23])B(0x535c60,east.x,ey+dy,82.066,3.08,.075,.132);
 B(0x3e4746,east.x,ey,82.062,2.03,.75,.10);
 return out;
}
export function m07PerimeterShots(colliders,ground){
 let first=true;
 return colliders.map(o=>{
  if(o.kind!=='fence')return o;
  if(!first)return {...o,ballistic:false};
  first=false;return withCover(o,m07PerimeterParts(ground));
 });
}
