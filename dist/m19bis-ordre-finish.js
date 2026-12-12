import {matrix} from './geo.js';
import {ORDRE_ROOM as P,ORDRE_RIBS} from './m19bis-ordre-plan.js';
import {ORDRE_SCONCE} from './m19bis-ordre-sconce-mesh.js?v=m19-modernisation-19';

export function ordreFinishLayout(low=false){
 const ribs=low?ORDRE_RIBS.slice(-3):ORDRE_RIBS.slice(1);
 return {
  rails:[-1,1].flatMap(side=>ribs.map((x,i)=>({x:x-.91,side,h0:5.66,h1:12.94,base:12.29,tip:9.78,warm:i<ribs.length-2}))),
  markers:[-1,1].flatMap(side=>[385.15,390.13,394.25].map((x,i)=>({x,dz:side*(i===2?5.27:5.52),length:i===2?.86:1.13})))
 };
}

export function detailOrdreFinish(T,{add,box,bar,low=false}){
 const {y,z}=P,{rails,markers}=ordreFinishLayout(low);
 for(const p of rails){
  const zz=z+p.side*p.base, top=z+p.side*p.tip;
  const start=[p.x,y+p.h0,zz],finish=[p.x,y+p.h1,top];
  const h=Math.hypot(p.h1-p.h0,top-zz), tilt=Math.atan2(top-zz,p.h1-p.h0);
  const center=[p.x,y+(p.h0+p.h1)*.5,(zz+top)*.5];
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(ORDRE_SCONCE.position.map((n,i)=>n*(i%3===1?h:1)),3));
  shell.setIndex(ORDRE_SCONCE.index);shell.computeVertexNormals();
  // Mounts against the approach-facing rib flange, outside the optical axis.
  add(shell,'track',matrix(center,[tilt,0,0]));
  const inset=(k,x,c,l,w)=>box(k,p.x-x,center[1]+Math.cos(tilt)*c,center[2]+Math.sin(tilt)*c,.047,l,w,.01,[tilt,0,0]);
  inset('graphite',.177,0,h*.93,.34);
  inset(p.warm?'ember':'ruby',.203,-.02,h*.81,.095);
  inset(p.warm?'rose':'rubyEdge',.203,.048,h*.79,.036);
  for(const f of [.12,.51,.86]){
   const h0=start[1]+(finish[1]-start[1])*f,q=zz+(top-zz)*f;
   box('flange',p.x+.12,h0,q,.35,.19,.54,.035,[tilt,0,0]);
  }
  bar('wire',[p.x+.03,finish[1],finish[2]],[p.x+.44,y+14.30,z+p.side*9.10],.036);
 }
 for(const p of markers){
  const zz=z+p.dz;
  // Flush glass edge lights, outside the main aisle and control footprints.
  box('track',p.x,y-.012,zz,p.length,.027,.31,.012);
  box('ruby',p.x,y+.006,zz,p.length*.76,.012,.058,.004);
  for(const s of [-1,1])box('flange',p.x+s*p.length*.40,y+.004,zz,.101,.016,.25,.005);
 }
 return {rails:rails.length,markers:markers.length};
}
