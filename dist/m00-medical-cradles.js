import {Assembly,bevelBox,matrix,limb} from './geo.js';

export const MEDICAL_CRADLES=Object.freeze({
 width:2.68,depth:3.40,centres:Object.freeze([-2.20,2.20]),z:-9.65,
 front:-7.96,rear:-11.35,maxHousingY:2.81
});
export function createMedicalCradles(T,parent,M,{compact=false}={}){
 const D=MEDICAL_CRADLES,g=new T.Group();g.name='Archive médicale / berceaux de phase reliés';parent.add(g);
 const staticArt=new Assembly(), signals=[new Assembly(),new Assembly()], dynamic=[];
 const add=(a,m,geo,p=[0,0,0],r=[0,0,0])=>{a.add(geo,m,matrix(p,r));geo.dispose();};
 const b=(m,p,size,r=[0,0,0],bevel=.024)=>add(staticArt,m,bevelBox(...size,Math.min(bevel,...size.map(x=>x*.23)),1),p,r);
 const c=(m,p,r,h,rot=[0,0,0])=>add(staticArt,m,new T.CylinderGeometry(r,r,h,compact?8:12),p,rot);
 const segment=(m,a,b,r)=>{const geo=limb(a,b,r,r,compact?6:9);add(staticArt,m,geo);};
 function cable(m,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  add(staticArt,m,new T.TubeGeometry(curve,compact?12:20,r,compact?5:7,false));
 }
 function capsule(m,x,y,z,w,h,d){
  const s=new T.Shape(),r=.16;
  s.moveTo(-w/2+r,0);s.lineTo(w/2-r,0);s.lineTo(w/2,.22);s.lineTo(w/2,h-.16);
  s.lineTo(w/2-.20,h);s.lineTo(-w/2+.20,h);s.lineTo(-w/2,h-.16);s.lineTo(-w/2,.22);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:d-.047,bevelEnabled:true,bevelSize:.022,bevelThickness:.023,bevelSegments:1,steps:1});
  geo.translate(x,y,z-d/2+.024);add(staticArt,m,geo);
 }
 for(let i=0;i<2;i++){
  const x=D.centres[i],s=i?1:-1,z=D.z,p=(a,y,b)=>[x+a,y,z+b];
  const a=signals[i];
  for(const off of [-.93,.93]){
   b(M.rubber,p(off,.08,0),[.48,.16,3.32],[],.064);
   b(M.steel,p(off,.204,0),[.37,.17,3.36],[],.049);
   for(const zOff of [-1.47,1.47])c(M.frame,p(off,.315,zOff),.085,.06);
  }
  capsule(M.ceramic,x,.263,z,2.13,1.015,2.74);
  capsule(M.frame,x,.365,z+.03,1.94,.76,2.77);
  b(M.dark,p(0,.84,1.40),[1.64,.55,.09],[],.048);
  b(M.steel,p(0,1.23,.035),[2.26,.15,2.89],[],.065);
  b(M.dark,p(0,1.357,.05),[1.63,.105,2.13],[],.069);
  // Two real guides and a clear optical aperture facing the aisle.
  for(const k of [-1,1]){
   const xa=k*.86;
   b(M.frame,p(xa,1.49,-.02),[.16,.19,2.5],[],.034);
   b(M.ceramic,p(xa,1.63,.82),[.16,.15,.45],[],.036);
   segment(M.steel,p(xa,1.53,-.90),p(xa,2.30,-1.03),.078);
   segment(M.steel,p(xa,2.30,-1.03),p(k*.61,2.69,-.88),.083);
   segment(M.steel,p(k*.61,2.69,-.88),p(k*.36,2.72,-.75),.081);
   segment(M.frame,p(xa,1.58,-.54),p(xa,1.94,-.83),.043);
   b(M.glass,p(xa+k*.045,1.86,-.59),[.045,.52,.57],[.11,0,0],.014);
   for(const zz of [-.67,.66])c(M.steel,p(xa,1.608,zz),.037,.04);
  }
  b(M.dark,p(0,2.72,-.77),[.75,.104,.21],[],.026);
  b(M.dark,p(0,1.51,.99),[1.38,.13,.20],[],.038);
  b(M.rubber,p(s*.74,.402,1.40),[.32,.19,.15],[],.033);
  for(let n=0;n<4;n++){
   b(M.steel,p((n-1.5)*.24,.815,1.457),[.174,.038,.023],[],.005);
   const jewel=bevelBox(.095,.058,.022,.005,1);
   add(a,M.signals[i],jewel,p((n-1.5)*.154,1.56,1.086));
  }
  for(const k of [-1,1]){
   c(M.steel,p(k*.48,.602,1.465),.071,.084,[Math.PI/2,0,0]);
   c(M.dark,p(k*.48,.602,1.512),.045,.044,[Math.PI/2,0,0]);
  }
  // Protected conduits leave the trailing corner and terminate at the wall bulkhead.
  b(M.frame,p(s*1.04,.23,-1.20),[.26,.29,.43],[],.043);
  for(const alt of [0,.16,.31]){
   c(M.steel,p(s*1.07,.23+alt*.25,-1.42),.064,.11,[Math.PI/2,0,0]);
   cable(M.rubber,.041,[p(s*1.07,.23+alt*.25,-1.43),p(s*1.58,.13,-1.77-alt),
    p(s*2.15,.126,-2.07-alt),[s*5.73,.136,z-2.23-alt],[s*5.94,.69,z-2.23-alt]]);
  }
  b(M.ceramic,[s*5.99,.88,z-2.39],[.29,.60,.63],[],.047);
  b(M.frame,[s*5.81,.80,z-2.39],[.085,.38,.48],[],.021);
  b(M.black,[s*5.75,.91,z-2.39],[.042,.16,.29],[],.012);
 }
 staticArt.build(g);
 for(const a of signals){a.build(g);dynamic.push(...a.meshes);}
 for(const a of [staticArt,...signals]){for(const q of a.items)q.geometry.dispose();a.items.length=0;}
 return {root:g,signal(u){
  const t=Math.max(0,Math.min(1,u));for(let i=0;i<M.signals.length;i++)M.signals[i].emissiveIntensity=.08+.72*t;
 },dispose(){g.removeFromParent();g.traverse(o=>{if(o.geometry)o.geometry.dispose();});},
 stats:()=>({assemblies:g.children.length,indicators:dynamic.length})};
}
