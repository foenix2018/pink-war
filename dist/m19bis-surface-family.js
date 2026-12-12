import {loadM15Scans} from './m15-scan-materials.js';

export function loadChapter19Treads(T,{low=false}={}){
 const make=(color,metalness,vertexColors=true)=>new T.MeshStandardMaterial({color,roughness:.83,metalness,vertexColors});
 const wet=make(0xc2c9ce,.53,true);
 const warm=make(0xa6a5a1,.49);
 const service=make(0xa2b0b9,.54);
 const interior=make(0x899aa4,.48);
 const map=loadM15Scans(T,{tread:[wet,warm,service,interior]},{compact:low,assets:{tread:'m19bis/steel-tread-v2'}});
 const ready=map.ready.then(()=>{
  for(const [m,r,n] of [[wet,.91,.83],[warm,.98,.79],[service,.96,.78],[interior,.98,.62]]){
    m.normalScale.setScalar(low?n*.8:n);m.roughness=r;
  }
 });
 return {wet,warm,service,interior,ready,stats:map.stats};
}

const num=n=>{const s=Math.sin(75.31+n*81.913)*46187.19;return s-Math.floor(s);};
// Physical cliff dressing is restricted to distant terrain bands, clear of the
// existing level collisions and of the traversable elevated bridge.
export function chapter19CliffBands({low=false}={}){
 const zones=[
  {id:'approche',z:19,length:103,x:39,n:24,side:[-1,1]},
  {id:'défense',z:-98,length:54,x:41,n:18,side:[-1,1]},
  {id:'rail',z:-151,length:43,x:45,n:16,side:[-1,1]},
  {id:'forge',z:-198,length:46,x:43,n:14,side:[-1,1]},
 ];
 return zones.map(({id,z,length,x,n,side},j)=>({id,sites:Array.from({length:low?Math.ceil(n*.57):n},(_,i)=>{
  const k=271+j*91+i*3.71,d=i/(low?Math.ceil(n*.57):n),width=2.7+num(k+3)*5.1;
  return {x:side[i%side.length]*(x+width*.50+num(k+2)*7.0),z:z-length*d+(num(k+1)-.5)*4.0,
    w:width,h:1.55+num(k)*4.4,d:2.9+num(k+4)*4.45,id:1333+j*83+i*35};
 })}));
}
