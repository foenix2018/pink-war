// AEGIS 07 firefighting equipment — recognizable ARI bottles, hose
// rolls, rack latches and gauges. Geometry batch merged. Authoritative
// gameplay collision on rack unchanged.
import {Assembly,bevelBox,matrix,limb} from './geo.js';
export const STATION_GEAR_REVISION='AEGIS-07-EQUIPMENT-V3';
export function createStationEquipment(T,root,{low=false,M}={}){
 const a=new Assembly(),stats={ari:0,hoses:0,groups:0,triangles:0};
 const B=(m,d,p,r=[0,0,0],v=.009)=>{
  const g=low&&Math.min(...d)<.043?new T.BoxGeometry(...d):bevelBox(...d,Math.min(v,...d.map(n=>n*.2)),low?1:2);a.add(g,m,matrix(p,r),!low);g.dispose();
 };
 const CY=(m,center,r,height,rot=[0,0,0],seg=low?8:14)=>{
  const g=new T.CylinderGeometry(r,r,height,seg);a.add(g,m,matrix(center,rot),!low);g.dispose();
 };
 const TOR=(m,center,r,t,rot=[0,0,0],seg=low?10:18)=>{
  const g=new T.TorusGeometry(r,t,low?4:6,seg);a.add(g,m,matrix(center,rot),!low);g.dispose();
 };
 const rod=(m,x,y,r,z1,z2)=>{const g=limb([x,y,z1],[x,y,z2],r,r,low?6:10);a.add(g,m,null,!low);g.dispose();};
 function chassis(o){
  const {x,z,hx,hz,height:h}=o;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    B(M.steel,[.062,h-.08,.060],[x+sx*(hx-.048),h*.5,z+sz*(hz-.05)]);
  }
  for(const y of [.11,h*.52,h-.06]){
   B(M.steel,[hx*2-.12,.04,hz*2-.10],[x,y,z],[],.006);
  }
  B(M.dark,[.035,h-.10,hz*2-.12],[x-hx+.045,h*.5,z],[],.004);
  for(const zz of [-hz+.07,hz-.07]){
   B(M.steel,[hx*2-.06,.04,.044],[x,h*.5,z+zz],[],.005);
  }
 }
 function ariRack(o){
  chassis(o);const {x,z,hx,hz,height:h}=o,face=x+hx-.20,width=hz*2-.36,n=low?5:6;
  for(const row of [0,1])for(let k=0;k<n;k++){
   const zz=z-hz+.18+(k+.5)*width/n,y=row===0?.18:1.10;
   // Bottle with domed ends, protective boot and brass valve, attached to a real harness.
   const bottle=new T.CapsuleGeometry(.085,.35,low?4:6,low?10:14);
   a.add(bottle,M.yellow,matrix([face-.10,y+.30,zz]),!low);bottle.dispose();
   CY(M.dark,[face-.10,y+.075,zz],.088,.065);
   CY(M.steel,[face-.10,y+.576,zz],.029,.064);
   CY(M.dark,[face-.10,y+.626,zz],.045,.035);
   TOR(M.dark,[face-.10,y+.38,zz],.086,.012,[Math.PI/2,0,0]);
   B(M.dark,[.055,.46,.24],[face+.025,y+.30,zz],[],.018);
   for(const side of [-1,1]){
    const curve=new T.CatmullRomCurve3([[face+.045,y+.54,zz+side*.075],[face+.135,y+.43,zz+side*.112],[face+.135,y+.23,zz+side*.112],[face+.045,y+.16,zz+side*.075]].map(p=>new T.Vector3(...p)));
    const strap=new T.TubeGeometry(curve,low?6:10,.022,low?4:6,false);a.add(strap,M.dark,null,!low);strap.dispose();
    B(M.steel,[.035,.035,.038],[face+.135,y+.30,zz+side*.112],[],.004);
   }
   B(M.dark,[.045,.048,.29],[face+.082,y+.145,zz],[],.009);
   const hose=new T.CatmullRomCurve3([[face-.10,y+.58,zz+.03],[face+.05,y+.62,zz+.15],[face+.125,y+.46,zz+.17],[face+.13,y+.22,zz+.15]].map(p=>new T.Vector3(...p)));
   const tube=new T.TubeGeometry(hose,low?7:12,.013,6,false);a.add(tube,M.dark,null,!low);tube.dispose();
   CY(M.steel,[face+.148,y+.22,zz+.15],.036,.025,[0,0,Math.PI/2],12);
   CY(M.white,[face+.163,y+.22,zz+.15],.028,.009,[0,0,Math.PI/2],12);
   B(M.dark,[.005,.018,.006],[face+.169,y+.222,zz+.15],[],0);
   stats.ari++;
  }
 }
 function hoseRack(o){
  chassis(o);const {x,z,hx,hz,height:h}=o,face=x+hx-.13,width=hz*2-.34,n=4;
  for(const row of [0,1])for(let k=0;k<n;k++){
   const zz=z-hz+.17+(k+.5)*width/n,cy=.39+row*.88;
   // Flat woven hose coil: continuous spiral surface, full hose width, not disconnected doughnuts.
   const turns=4.5,steps=low?42:80,verts=[],uv=[],idx=[],depth=.10;
   for(let j=0;j<=steps;j++){const t=j/steps,ang=t*turns*Math.PI*2,r=.048+t*.195;
    for(const sx of [-1,1]){verts.push(face+sx*depth/2,cy+Math.cos(ang)*r,zz+Math.sin(ang)*r);uv.push(t,sx===1?1:0);}
   }
   for(let j=0;j<steps;j++){const i=j*2;idx.push(i,i+1,i+2,i+1,i+3,i+2);}
   const coil=new T.BufferGeometry();coil.setAttribute('position',new T.Float32BufferAttribute(verts,3));coil.setAttribute('uv',new T.Float32BufferAttribute(uv,2));coil.setIndex(idx);coil.computeVertexNormals();
   a.add(coil,M.fabric||M.white,null,!low);coil.dispose();
   const rot=[0,Math.PI/2,0];
   for(let j=0;j<5;j++)TOR(M.white,[face+.051,cy,zz],.061+j*.044,.014,rot,low?14:24);
   CY(M.dark,[face,cy,zz],.043,.105,[0,0,Math.PI/2]);
   // Symmetrical claw couplings rather than threaded tap fittings.
   const cc=[face+.07,cy-.16,zz+.15];
   CY(M.steel,cc,.043,.095,[0,0,Math.PI/2],14);
   TOR(M.steel,[face+.12,cc[1],cc[2]],.035,.009,rot,14);
   for(const sy of [-1,1])B(M.steel,[.045,.021,.036],[face+.09,cc[1]+sy*.047,cc[2]],[],.004);
   B(M.yellow,[.022,.40,.025],[face+.07,cy,zz],[],.004);
   stats.hoses++;
  }
  B(M.steel,[.07,.06,hz*2-.20],[face+.04,h-.18,z]);
 }
 function dress(o){
  if(o.kind==='ari-rack')ariRack(o);
  else if(o.kind==='hose-rack')hoseRack(o);
  else return false;
  return true;
 }
 function finish(){
  const meshes=a.build(root,{name:'AEGIS 07 / breathing apparatus and flat rolled hoses · batched'});
  stats.groups=meshes.length;stats.triangles=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
  for(const item of a.items)item.geometry.dispose();a.items.length=0;
  return {...stats};
 }
 return {dress,finish,stats};
}
