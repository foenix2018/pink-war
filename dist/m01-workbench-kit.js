import {bevelBox,limb,matrix} from './geo.js';

// Pocket-sized repair tools; all geometry stays inside the rendered worktop,
// which already has the authored collider. Nothing is placed on the floor.
export const M01_WORKBENCH_KIT=Object.freeze({
 bench:[-44,16],fallbackSurface:1.22,replacementSurface:1.12,
 case:{x:-.26,z:.13,w:.61,d:.38}, bearing:{x:1.36,z:.12},meter:{x:1.57,z:-.25},
});
export function addM01WorkbenchKit(T,a,maps,{replacement=false}={}){
 const D=M01_WORKBENCH_KIT, [X,Z]=D.bench, Y=replacement?D.replacementSurface:D.fallbackSurface, own=[];
 const paint=(color,roughness=.72)=>{const m=new T.MeshStandardMaterial({color,roughness});own.push(m);return m;};
 const oxide=paint(0x87513d), slate=paint(0x37484a), enamel=paint(0xb4a68d), screen=paint(0x536964,.40);
 const metal=maps.steel,dark=maps.dark;
 const at=(x,y,z)=>[x+X,y+Y,z+Z];
 const geo=(g,m,p)=>{a.add(g,m,p,false);g.dispose();};
 const box=(m,x,y,z,w,h,d,r=.015,rx=0,ry=0)=>geo(bevelBox(w,h,d,Math.min(r,h*.32,d*.25),1),m,matrix(at(x,y,z),[rx,ry,0]));
 const tube=(m,p,q,r,r2=r,s=8)=>geo(limb(at(...p),at(...q),r,r2,s),m);
 const c=D.case,cx=c.x,cz=c.z;
 // Bent-steel field case set on the bench; segmented hinge and a folding
 // lid carry the diagram/readout, with no free-floating display or light.
 box(oxide,cx,.051,cz,c.w,.102,c.d);
 box(dark,cx,.106,cz,c.w-.050,.015,c.d-.045,.006);
 for(const side of [-1,1]){
  box(metal,cx+side*.21,.119,cz+.201,.068,.071,.033,.007);
  tube(dark,[cx+side*.258,.128,cz-.174],[cx+side*.185,.128,cz-.174],.022);
 }
 const angle=-.24,py=.273,pz=cz-.203;
 box(oxide,cx,py,pz,c.w,.308,.038,.010,angle);
 box(dark,cx,py+.012,pz+.024,.540,.237,.016,.005,angle);
 box(screen,cx-.095,py+.022,pz+.038,.304,.154,.015,.006,angle);
 for(let i=0;i<5;i++)box(i%2?enamel:oxide,cx+.144+(i%2)*.059,py+.06-i*.024,pz+.039,.037,.015,.011,.003,angle);
 const trace=[[cx-.20,py+.014],[cx-.15,py+.014],[cx-.117,py+.052],[cx-.07,py+.006],[cx-.018,py+.043],[cx+.012,py+.043]];
 for(let i=1;i<trace.length;i++){
  const [xa,ya]=trace[i-1],[xb,yb]=trace[i];
  tube(enamel,[xa,ya,pz+.053+(ya-py)*Math.tan(angle)],[xb,yb,pz+.053+(yb-py)*Math.tan(angle)],.004,.004,5);
 }
 // Interchangeable bearings (true recessed hubs), texture-free low poly
 // fasteners and a blunt hand brush on the clear side of the vise.
 const {x:bx,z:bz}=D.bearing;
 for(const [x,z,r] of [[bx-.14,bz,.084],[bx+.038,bz+.035,.064],[bx+.18,bz-.013,.054]]){
  geo(new T.TorusGeometry(r*.71,r*.28,5,12),metal,matrix(at(x,.026,z),[-Math.PI/2,0,0]));
  geo(new T.TorusGeometry(r*.41,r*.076,4,10),slate,matrix(at(x,.044,z),[-Math.PI/2,0,0]));
 }
 const {x:mx,z:mz}=D.meter;
 box(oxide,mx,.029,mz,.23,.058,.127,.013,0,.24);
 box(dark,mx-.012,.060,mz,.137,.012,.085,.006,0,.24);
 box(enamel,mx-.022,.067,mz,.091,.010,.044,.004,0,.24);
 const curl=[];for(let i=0;i<=16;i++){const t=i/16,q=t*5.7;curl.push([mx+.155+Math.cos(q)*(.050+t*.034),.018,mz+.03+Math.sin(q)*(.05+t*.026)]);}
 for(let i=1;i<curl.length;i++)tube(dark,curl[i-1],curl[i],.006,.006,5);
 for(const [x,z,a] of [[-1.76,.25,.18],[-1.60,.31,-.34]]){
  tube(slate,[x,.020,z],[x+.16,.020,z+a*.18],.019,.015,8);
  tube(metal,[x+.157,.020,z+a*.18],[x+.244,.020,z+a*.25],.009,.008,6);
 }
 return {owned:own,kitGroups:4};
}
