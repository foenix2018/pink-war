import {matrix} from './geo.js';
import {SENTINEL_HALL as P} from './m19bis-sentinel-plan.js';
import {HALL_REFLECTOR} from './m19bis-hall-fixture-mesh.js?v=m19-modernisation-18';

export const HALL_PRACTICALS=Object.freeze([
 {x:298.81,h:6.14,d:0,anchor:6.68,lens:'white',color:0xc9e6ef,power:104,range:15.5},
 {x:311.67,h:10.12,d:-3.85,anchor:18.47,lens:'soda',color:0xffb67d,power:759,range:24},
 {x:335.64,h:10.97,d:3.85,anchor:18.47,lens:'cold',color:0xaacdf6,power:952,range:26}
].map(Object.freeze));

export function installHallPracticals(T,{add,box,bar,low=false}){
 const {y,z}=P;
 for(const p of HALL_PRACTICALS){
  const zz=z+p.d,h=y+p.h,ceiling=y+p.anchor,scale=p.d?1.24:.83;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(HALL_REFLECTOR.position.map(n=>n*scale),3));
  g.setIndex(HALL_REFLECTOR.index);g.computeVertexNormals();
  add(g,'zinc',matrix([p.x,h,zz]));
  box('dark',p.x,h+.29*scale,zz,.72*scale,.19*scale,1.1*scale,.042);
  for(const s of [-1,1]){
   const rz=zz+s*.22*scale;
   box(p.lens,p.x,h+.04*scale,rz,.69*scale,.073,.28*scale,.029);
   bar('iron',[p.x,h+.37*scale,zz+s*.42*scale],[p.x,ceiling,zz+s*.16],.046);
  }
  const cx=p.x+.22;
  bar('rubber',[cx,h+.36*scale,zz],[cx,ceiling-.08,zz],.031);
  if(p.d)bar('iron',[cx,ceiling-.10,zz],[p.x,ceiling-.10,z+Math.sign(p.d)*4.07],.045);
  else bar('iron',[cx,ceiling-.10,zz],[cx,ceiling-.10,z+4.02],.041);
  for(const f of (low?[.15,.84]:[.12,.52,.86])){
   box('dark',cx,h+(ceiling-h)*f,zz,.16,.08,.19,.02);
  }
 }
}

export function detailHallFootlights({box,bar,low=false}){
 const {y,z,door}=P;
 // Static ruby navigation marks cannot be confused with the dynamic gate lamps.
 for(const s of [-1,1]){
  const rz=z+s*4.64;
  box('iron',door-.879,y+1.79,rz,.21,2.52,.46,.046);
  box('red',door-.995,y+1.79,rz,.033,2.05,.10,.01);
  box('dark',door-.94,y+.45,rz,.24,.31,.50,.038);
  bar('rubber',[door-.89,y+3.00,rz],[door-.89,y+5.73,rz],.047);
  for(const h of (low?[3.20,5.63]:[3.20,4.76,5.63]))
    box('iron',door-.87,y+h,rz,.14,.12,.19,.026);
 }
}

export function hallCoverFace({box},p,i){
 const {y,z}=P, zz=z+p.dz, sx=p.x-p.hx*.99, h=p.high;
 // Recesses, corner pads and ceramic face ribs follow the original footprint.
 box('iron',sx,y+h*.48,zz,.13,.61,p.hz*1.14,.043);
 for(const d of [-1,1]){
   box('coal',sx-.054,y+h*.48,zz+d*p.hz*.41,.051,.48,.19,.029);
   box('zinc',sx-.079,y+h*.51,zz+d*p.hz*.51,.035,.12,.095,.013);
 }
 box(i%2?'soda':'red',sx-.078,y+h*.57,zz,.024,.044,.27,.005);
}
