import {m13BaseRailFixtures} from './infrastructure-shot-collisions.js';

export function underdeckGuide270(from,to,isInside){
 const guides=m13BaseRailFixtures(from,to).filter(p=>p.kind==='beam'&&p.m==='pink');
 return guides.map(({a,b},index)=>{
  const [x,y,z]=a.map((v,k)=>(v+b[k])/2);
  const xAxis=Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2]),length=Math.hypot(b[0]-a[0],b[2]-a[2]);
  const plus=isInside(x+(xAxis?0:.20),z+(xAxis?.20:0));
  const minus=isInside(x-(xAxis?0:.20),z-(xAxis?.20:0));
  const outward=plus&&!minus?-1:minus&&!plus?1:(xAxis?Math.sign(z||1):Math.sign(x||1));
  return {x,y,z,length,xAxis,outward,index,last:guides.length-1};
 });
}

export function paintUnderdeckLED270(T,M){
 M.underdeckOpal270=new T.MeshStandardMaterial({color:0xe791ad,emissive:0xff629a,
  emissiveIntensity:1.75,metalness:0,roughness:.36});
 // One face corner: radiused-looking lens is a narrow sloped window, not a tube.
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([
  -.5,.025,.004, .5,.025,.004, .5,-.029,.026, -.5,-.029,.026
 ],3));
 g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();
 g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
 M.underdeckOpal270.side=T.DoubleSide;
 return g;
}

export function renderUnderdeck270(guides,{box,inst,light,compact}){
 let emitters=0;
 for(const g of guides){
  const {x,y,z,length:l,xAxis:along,outward:s,index,last}=g;
  const w=l+.015;
  // Flat black aluminum extrusion behind the opal, fixed into the existing dark bearer.
  box(x,y+.073,z,along?w:.18,.14,along?.18:w,'dark');
  // Local +Z points out, local X follows the run; lens stays outside the bearing.
  const shift=.085*s,yaw=along?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2);
  inst('underdeckLens270','underdeckOpal270',x+(along?0:shift),y+.042,z+(along?shift:0),Math.max(.05,l-.11),1,1,0,yaw,0);
  if(index%(compact?3:2)===1||last===0){
   const lamp=light(x+(along?0:.27*s),y-.07,z+(along?.27*s:0),0xff82a9,compact?9.5:12.0,3.8);
   lamp.underDeck270=true;emitters++;
  }
 }
 return {lenses:guides.length,emitters};
}
