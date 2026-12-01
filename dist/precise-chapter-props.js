import {orientedSolid} from './world-collision.js';
// Dimensions mirror rail() and PROPS in the authored M12-M20 art.
// Each returned group carries a broad-phase envelope only: segmentBox and
// actor movement resolve its actual members, not that envelope.
function compound(kind,parts,meta={}){
 const limits=parts.map(b=>{const a=b.collisionYaw||0,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),hx=b.hx*c+b.hz*s,hz=b.hx*s+b.hz*c;return [b.x-hx,b.x+hx,b.z-hz,b.z+hz,b.y,b.y+b.height];});
 const x0=Math.min(...limits.map(v=>v[0])),x1=Math.max(...limits.map(v=>v[1])),z0=Math.min(...limits.map(v=>v[2])),z1=Math.max(...limits.map(v=>v[3])),y0=Math.min(...limits.map(v=>v[4])),y1=Math.max(...limits.map(v=>v[5]));
 return {...meta,kind,x:(x0+x1)/2,z:(z0+z1)/2,y:y0,hx:(x1-x0)/2,hz:(z1-z0)/2,height:y1-y0,parts,partBounds:true,collisionYaw:0};
}
const box=(kind,x,y,z,w,h,d,extra={})=>({kind,x,y:y-h/2,z,hx:w/2,hz:d/2,height:h,surface:'metal',navPad:.12,...extra});
const disc=(kind,x,y,z,r,h,extra={})=>({kind,x,y:y-h/2,z,hx:r,hz:r,height:h,shape:'disc',surface:'metal',navPad:.12,...extra});
function beam(kind,a,b,width){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],horizontal=Math.hypot(dx,dz),length=Math.hypot(horizontal,dy);
 return orientedSolid({kind,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,hx:width/2,hy:width/2,hz:length/2,yaw:Math.atan2(dx,dz),pitch:-Math.atan2(dy,horizontal),surface:'metal',navPad:.12});
}
export function detailedRail(a,b,{baseBeam=false}={}){
 const parts=[],count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.6));
 for(let i=0;i<=count;i++){const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/count);parts.push(box('rail-foot',x,y+.035,z,.23,.07,.23),box('rail-post',x,y+.565,z,.095,1.13,.095),box('rail-cap',x,y+1.15,z,.13,.07,.13));}
 for(const h of [.14,.58,1.11])parts.push(beam('rail-bar',[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h===.14?.10:.075));
 if(baseBeam)parts.push(beam('rail-base',a,b,.27));
 return compound('rail',parts,{navPad:.12,surface:'metal'});
}
export function treeTrunk(t){return disc('tree',t.x,t.y+t.h*.29,t.z,.20,t.h*.58,{surface:'wood'});}
export function detailedCampaignProp(p){
 const {x,y,z,w,d,h,material:k}=p,parts=[];
 const B=(name,a,b,c,ww,hh,dd)=>parts.push(box(name,x+a,y+b,z+c,ww,hh,dd));
 const C=(name,a,b,c,r,hh)=>parts.push(disc(name,x+a,y+b,z+c,r,hh));
 if(k==='rack'){
  for(const q of [-1,1]){B('rack-body',q*.95,1.65,0,1.65,3.3,2.6);
   for(let j=0;j<10;j++){B('rack-front',q*.95,.35+j*.27,1.31,1.42,.19,.08);B('rack-led',q*.95-.52,.35+j*.27,1.37,.08,.06,.03);}}
 }else if(k==='pod'){
  C('pod-base',0,.25,0,1.35,.5);C('pod-cap',0,3.02,0,1.25,.45);C('pod-core',0,1.2,0,.32,1.4);
  // 24 glass faces of the open cylinder, without a solid cube or filled interior.
  for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/12,u=[x+1.12*Math.sin(a),y+1.62,z+1.12*Math.cos(a)],v=[x+1.12*Math.sin(b),y+1.62,z+1.12*Math.cos(b)],dx=v[0]-u[0],dz=v[2]-u[2];
    parts.push({kind:'pod-glass',x:(u[0]+v[0])/2,z:(u[2]+v[2])/2,y:y+.37,hx:Math.hypot(dx,dz)/2,hz:.004,height:2.5,collisionYaw:Math.atan2(-dz,dx),surface:'glass',navPad:.12});}
  for(const q of [-1,1]){B('pod-upright',q*1.13,1.6,0,.14,2.8,.14);C('pod-tube',q*1.0,1.6,.28,.045,2);}
 }else if(k==='medbed'){
  B('bed-base',0,.22,0,3,.3,2.2);B('bed-lift',0,.56,0,2.1,.42,1.25);B('bed-frame',0,.87,0,3.35,.18,1.62);B('bed-mattress',0,1.02,0,3.18,.18,1.52);B('bed-pillow',-1.15,1.17,0,.62,.18,1.42);
  for(const q of [-1,1])B('bed-side-rail',0,1.28,q*.81,2.1,.055,.055);
  B('bed-monitor',1.35,1.4,-.5,.4,.6,.35);B('bed-display',1.35,1.4,-.30,.31,.43,.035);
 }else if(k==='gate'){
  B('gate-body',0,1.65,0,w,3.3,d);
  for(const q of [-1,1]){B('gate-upright',q*1.6,1.7,.8,.25,3.2,.3);C('gate-tube',q*1.6,1.65,1,.045,2.7);}
 }else if(k==='cover'){
  B('cover-body',0,.75,0,w,1.5,d);B('cover-top',0,1.48,0,w,.15,d);
  for(const q of [-1,1])B('cover-edge',q*1.75,.76,0,.16,1.5,d);
 }else{
  // Desk/terminal family: open space under the work surface is deliberately
  // not a collider, even though its navigation envelope spans the whole prop.
  for(const q of [-1,1])B('terminal-leg',q*1.45,.48,0,.65,.95,d*.78);
  B('terminal-worktop',0,1.02,0,w,.16,d);
  B('terminal-screen',0,1.65,-.65,w*.63,1.05,.18);
  B('terminal-display',0,1.65,-.53,w*.57,.88,.035);
  for(let j=0;j<9;j++)B('terminal-key',-w*.34+j*w*.085,1.13,.35,.12,.03,.28);
 }
 return compound(k,parts,{id:p.id,navPad:.12,surface:'metal',modelFamily:k,preciseParts:true});
}

export function ligne9DetailedProp(b){
 const {x,z,y=0,height:h,hx}=b,parts=[];
 if(b.kind==='bollard'){
  parts.push(disc('bollard-body',x,y+h/2,z,.14,h),box('bollard-band',x,y+h-.17,z,.3,.06,.3));
 }else if(b.kind==='parapet'){
  for(let px=x-hx;px<=x+hx+1e-6;px+=1.2)parts.push(box('parapet-post',px,y+h/2,z,.06,h,.06));
  parts.push(box('parapet-top',x,y+h-.02,z,hx*2,.06,.08),box('parapet-middle',x,y+.52,z,hx*2,.04,.04));
 }else return b;
 return {...b,parts,partBounds:false,preciseParts:true};
}
