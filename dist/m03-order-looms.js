import {mountServerCableRoutes} from './server-cable-looms.js?v=3-order-looms';

const point=(x,y,z,base)=>({x,y,z,base});
export const M03_ORDER_LOOM_SPECS=Object.freeze([
  {id:'m03-depot',gate:'depot',a:point(17.10,6.53,-26.72),b:point(27.55,6.60,-26.72),
    sag:.74,shift:-.46,roof:7.13,power:.91},
  {id:'m03-poste',gate:'poste',a:point(-18.43,4.14,-66.90,2.01),b:point(-19.54,4.25,-74.00,2.40),
    sag:.65,shift:.16,roof:8,power:1.05},
  {id:'m03-usine',gate:'usine',a:point(-26.40,4.29,-92.28,2.21),b:point(-36.0,4.08,-92.76),
    sag:.78,shift:-.29,roof:7.8,power:.94},
]);

export function m03OrderLoomRoutes(T,enabled){
  return M03_ORDER_LOOM_SPECS.filter(s=>enabled[s.gate]).map(({id,a,b,sag,shift,roof,power})=>{
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
    const cords=[-1,0,1].map((lane,index)=>{
      const fan=lane*.133,arc=shift+lane*.205;
      const radius=[.076,.103,.071][index];
      const p=(u,y,off)=>new T.Vector3(a.x+dx*u+nx*off,a.y+(b.y-a.y)*u+y,a.z+dz*u+nz*off);
      const curve=new T.CatmullRomCurve3([
        p(0,.01,fan),p(.06,.08,fan),p(.20,-sag*.27,arc*.89),
        p(.51,-sag+lane*.135,arc),p(.81,-sag*.41,arc*.84),p(.95,.04,fan),p(1,.01,fan)
      ],false,'centripetal');
      return {curve,radius,index};
    });
    return {id,a,b,length,roof,cords,color:'red',intensity:power,signalLength:.56,kind:'machine-power'};
  });
}
export function attachM03OrderLooms(T,scene,options){
  return mountServerCableRoutes(T,scene,m03OrderLoomRoutes(T,options),{compact:true});
}
