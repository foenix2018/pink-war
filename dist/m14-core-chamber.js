import {renderM14CoreCrown} from './m14-core-crown.js';
const TAU=Math.PI*2;
export const CHAMBER=Object.freeze({x:105,z:-125,y:68,outerX:21.1,outerZ:18.05});
const bend=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const isThroat=a=>bend(a,Math.PI)<.29||bend(a,Math.PI/2)<.29;
const point=(a,v,rx=CHAMBER.outerX,rz=CHAMBER.outerZ)=>[CHAMBER.x+Math.cos(a)*rx,CHAMBER.y+v,CHAMBER.z+Math.sin(a)*rz];
export function chamberPiers(){
 return Array.from({length:16},(_,i)=>i===0?0:(i+.5)*TAU/16).filter(a=>!isThroat(a)).map(a=>{
  const [x,y,z]=point(a,0);
  return {id:'chamber-pier-'+a.toFixed(5),kind:'pilier CONVERGENCE',x,y,z,hx:.64,hz:.64,height:4.7,navPad:.07};
 });
}
export function renderCoreChamber(T,{root,mats,box,beam,light=()=>{},compact=false}){
 const copper=new T.MeshStandardMaterial({name:'bronze patiné',color:0xa27855,emissive:0x59402a,emissiveIntensity:.23,roughness:.57,metalness:.37,map:mats.steel.map});
 const shell=mats.steel.clone();shell.color.setHex(0x8394a0);shell.metalness=.32;shell.emissive.setHex(0x3c4656);shell.emissiveIntensity=.20;shell.side=T.DoubleSide;
 const meshBrown=copper;
 const glazing=new T.MeshStandardMaterial({name:'glaces armées en retrait',color:0x537283,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide,roughness:.38});
 const pool={shell,bronze:meshBrown,glazing,dark:mats.dark,pink:mats.pink,warm:mats.warm};
 const data=new Map();
 function quad(m,a,b,c,d){
   if(!data.has(m))data.set(m,{p:[],uv:[]});const v=data.get(m);
   for(const q of [a,b,c,a,c,d]){v.p.push(...q);v.uv.push((q[0]+q[1]*.2)/4,(q[2]+q[1]*.7)/4);}
 }
 const count=compact?44:66;
 function ribbon(m,h,rin,zin,rout,zout,lo=0,hi=TAU){
  for(let i=0;i<count;i++){
   const a=lo+(hi-lo)*i/count,b=lo+(hi-lo)*(i+1)/count;
   // Both the upper shell and its inner ceiling are physically present.
   quad(m,point(a,h,rin,zin),point(a,h,rout,zout),point(b,h,rout,zout),point(b,h,rin,zin));
   quad(m,point(b,h-.19,rin,zin),point(b,h-.19,rout,zout),point(a,h-.19,rout,zout),point(a,h-.19,rin,zin));
   quad(m,point(b,h,rin,zin),point(b,h-.19,rin,zin),point(a,h-.19,rin,zin),point(a,h,rin,zin));
  }
 }
 for(const a of [.28,1.08,2.24,2.85,4.0,5.13]){const [x,y,z]=point(a,5.88,17.4,14.18);light(x,y,z,0xffb676,74,14);}
 ribbon('shell',6.9,18.3,15.25,21.28,18.21);
 ribbon('shell',12.15,17.00,14.18,20.90,17.96);
 const crown=renderM14CoreCrown({point,quad,segments:compact?48:72});
 for(const [h,rx,rz,m] of [[6.67,18.25,15.20,'warm'],[11.93,16.98,14.12,'pink'],[17.36,6.8,5.68,'pink']])ribbon(m,h,rx-.056,rz-.056,rx+.055,rz+.055);
 // The underside carries narrow, visible radial couplers between the roof edge and the oculus.
 for(let i=0;i<16;i++){
   const a=(i+.48)*TAU/16,b=a+.036;
   quad('bronze',point(a,17.35,20.0,17.08),point(b,17.35,20.0,17.08),point(b,17.35,7.0,5.90),point(a,17.35,7.0,5.90));
   quad('warm',point(a,17.30,11.3,9.72),point(b,17.30,11.3,9.72),point(b,17.30,9.5,8.0),point(a,17.30,9.5,8.0));
 }
 for(let i=0;i<32;i++){
   const a=(i+.10)*TAU/32,b=(i+.90)*TAU/32,mid=(a+b)*.5;
   if(isThroat(mid))continue;
   quad(i%4===0?'shell':'glazing',point(a,7.26,20.94,17.94),point(b,7.26,20.94,17.94),point(b,11.67,20.50,17.52),point(a,11.67,20.50,17.52));
   quad('bronze',point(a,12.19,20.5,17.53),point(b,12.19,20.5,17.53),point(b,13.43,20.24,17.38),point(a,13.43,20.24,17.38));
   if(i%2===0)quad('shell',point(a,14.08,20.22,17.37),point(b,14.08,20.22,17.37),point(b,17.48,20.2,17.32),point(a,17.48,20.2,17.32));
 }
 const piers=chamberPiers();
 for(const p of piers){
   const a=Math.atan2((p.z-CHAMBER.z)/CHAMBER.outerZ,(p.x-CHAMBER.x)/CHAMBER.outerX),left=a-.045,right=a+.045;
   // Tapered closed cross sections carry the ring from the actual deck.
   const cross=(y,rx,rz,ww)=>[point(a-ww,y,rx+.24,rz+.24),point(a+ww,y,rx+.24,rz+.24),point(a+ww,y,rx-.23,rz-.23),point(a-ww,y,rx-.23,rz-.23)];
   const levels=[[0,21.1,18.05,.026],[.72,21.1,18.05,.025],[6.9,20.98,17.96,.019],[12.15,20.5,17.55,.018],[17.6,20.19,17.31,.016]].map(k=>cross(...k));
   for(let j=1;j<levels.length;j++)for(let k=0;k<4;k++){
    const v=levels[j-1],w=levels[j],n=(k+1)%4;quad(k===2?'bronze':'shell',v[k],w[k],w[n],v[n]);
   }
   box(p.x,p.y+.125,p.z,1.22,.25,1.18,'dark');
   beam(point(a,1.17,20.83,17.78),point(a,4.35,20.83,17.78),.065,'warm','cyl');
   beam(point(a,12.15,20.4,17.48),point(a,16.55,9.3,7.9),.23,'steel');
   beam(point(left,17.6,20.1,17.28),point(right,17.6,7.1,5.91),.22,'steel');
 }
 // Rail-edge stanchions and curved yokes shade the existing bridge without touching its travel width.
 const B=-125;
 for(const x of [57.5,64.6,71.7,78.8]){
  const y=68;
  for(const q of [-1,1]){
    box(x,y+.13,B+q*4.48,.57,.26,.25,'steel');
    beam([x,y+.17,B+q*4.49],[x,y+3.45,B+q*4.49],.24,'steel');
    beam([x,y+3.45,B+q*4.49],[x,y+4.87,B+q*3.35],.25,'steel');
    beam([x,y+4.87,B+q*3.35],[x,y+5.32,B+q*1.65],.24,'steel');
    beam([x,y+5.32,B+q*1.65],[x,y+5.43,B],.24,'steel');
  }
  beam([x,y+5.18,B-1.42],[x,y+5.18,B+1.42],.060,'pink','cyl');
 }
 for(const s of [-1,1])for(const [y,z] of [[73.25,1.73],[71.45,4.48]]){
   beam([55.3,y,B+s*z],[82.8,y,B+s*z],.20,'steel');
 }
 let triangles=0;
 for(const [m,v] of data){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,pool[m]);o.name='CONVERGENCE / '+m;o.receiveShadow=true;o.userData.noWorldShadow=true;root.add(o);triangles+=v.p.length/9;
 }
 return {piers:piers.length,yokes:4,tiers:3,crown,triangles,batches:data.size};
}
