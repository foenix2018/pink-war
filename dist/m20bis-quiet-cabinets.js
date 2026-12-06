import {limb,matrix} from './geo.js';

// Two fictional local controls. Their former collider and lever pivots are
// shared with the authored route; no gameplay or sound code is defined here.
export function quietCabinetProfile(relay){
 const amber=relay.mate==='AMBRE';
 return {variant:amber?'capot cintré':'caisson nervuré',amber,sign:Math.sign(relay.yaw),
  profiles:amber?[
   [.206,.287,.316,.065],[.330,.324,.351,.089],[.86,.324,.352,.085],
   [1.124,.303,.326,.086],[1.257,.290,.313,.094]
  ]:[
   [.206,.275,.305,.043],[.358,.305,.349,.052],[1.0,.307,.350,.054],
   [1.221,.310,.329,.059],[1.257,.29,.315,.059]
  ]};
}
function plate(T,profiles){
 const p=[],uv=[],faces=[];
 for(const [y,x,z,c] of profiles)for(const [u,w] of [[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]]){
  p.push(u,y,w);uv.push(u/(x*2)+.5,w/(z*2)+.5);
 }
 for(let r=1;r<profiles.length;r++)for(let i=0;i<8;i++){
  const a=(r-1)*8+i,b=(r-1)*8+(i+1)%8;faces.push(a,b,b+8,a,b+8,a+8);
 }
 const top=(profiles.length-1)*8;
 for(let i=1;i<7;i++)faces.push(0,i+1,i,top,top+i,top+i+1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(faces);const out=g.toNonIndexed();g.dispose();out.computeVertexNormals();
 return out;
}

export function mountQuietCabinet(T,kit,relay,{unit,dark,steel,copper,concrete,decking,compact=false}){
 const {x,y,z}=relay,{amber,sign,profiles,variant}=quietCabinetProfile(relay);
 const at=(u,v,w)=>[x+sign*u,y+v,z+w];
 const body=(rows,m)=>{const g=plate(T,rows);kit.add(g,m,matrix(at(0,0,0)),false);g.dispose();};
 const box=(s,p,m,r)=>kit.add(unit,m,matrix(p,r,s),false);
 const rod=(a,b,r,m)=>{const g=limb(a,b,r,r,compact?5:7);kit.add(g,m,null,false);g.dispose();};
 body([[.001,.355,.385,.088],[.068,.377,.409,.100],[.181,.327,.366,.083],[.224,.286,.315,.077]],concrete);
 body(profiles,amber?decking:steel);
 body([[1.25,.285,.318,.074],[1.284,.340,.369,.084],[1.332,.340,.369,.084],[1.370,.304,.329,.080]],dark);
 // The original articulated lever remains just in front of this open control recess.
 box([.045,.385,.589],at(.318,1.078,0),dark);
 box([.020,.260,.412],at(.346,1.106,0),amber?copper:decking);
 for(const side of [-1,1]){
  const w=side*.280;
  rod(at(.341,.825,w),at(.346,1.245,w),.035,steel);
  rod(at(.312,.357,w),at(.327,.670,w),.025,amber?copper:dark);
  for(const v of [.286,.805,1.235])box([.030,.056,.055],at(.332,v,w),dark);
  box([.228,.071,.061],at(-.048,1.403,side*.262),steel);
 }
 box([.125,.064,.155],at(.268,1.364,0),dark);
 for(let i=0;i<(compact?4:6);i++){
  const v=.410+i*(compact?.083:.048);
  box([.023,.022,.394],at(.320,v,0),amber?dark:decking);
 }
 // Tiny recessed archive glyphs rather than a floating direction board.
 const text=amber?[
  [[-.075,0],[0,.126]],[[0,.126],[.075,0]],[[-.045,.053],[.045,.053]]
 ]:[
  [[-.057,0],[-.057,.126]],[[-.057,.126],[.056,.096]],[[.056,.096],[-.057,.062]],
  [[-.057,.062],[.062,.034]],[[.062,.034],[-.057,0]]
 ];
 box([.035,.195,.298],at(.342,.749,0),dark);
 for(const [a,b] of text)rod(at(.365,.697+a[1],a[0]),at(.365,.697+b[1],b[0]),.009,amber?copper:steel);
 return variant;
}

// A passive collector and armored glands. Everything remains in the same
// cabinet hull; the real lever stays at its original pivot. No new lights or
// audio sources. Separate wired hardware makes the two shutoff boxes legible.
export function dressQuietRelayHarness(T,kit,relay,{unit,dark,steel,copper,compact=false}){
 const {x,y,z}=relay,s=Math.sign(relay.yaw),at=(u,v,w)=>[x+s*u,y+v,z+w];
 const box=(d,p,m)=>kit.add(unit,m,matrix(p,[0,0,0],d),false);
 const rod=(a,b,r,m)=>{
  const g=limb(a,b,r,r,compact?5:7);kit.add(g,m,null,false);g.dispose();
 };
 for(const q of [-1,1]){
  const a=at(-.322,.29,q*.205),b=at(-.323,.48,q*.229),c=at(-.323,.759,q*.179);
  rod(a,b,.027,dark);rod(b,c,.027,dark);
  rod(at(-.322,.279,q*.205),at(-.322,.326,q*.205),.043,steel);
  rod(at(-.323,.735,q*.179),at(-.323,.775,q*.179),.039,steel);
  box([.051,.045,.093],at(-.299,.524,q*.215),steel);
  if(!compact)box([.018,.034,.064],at(-.331,.525,q*.215),copper);
  box([.12,.071,.098],at(.279,1.423,q*.180),dark);
  box([.033,.043,.087],at(.341,1.421,q*.180),steel);
 }
 box([.047,.063,.12],at(.301,1.422,0),dark);
}
