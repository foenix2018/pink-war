// Display-only short electrical discharges within the fictional JANUS cage.
// Depth tests keep the strokes behind the opaque spine, grilles and rails.
export const CORE_DISCHARGE_PERIOD=6.9;
export const CORE_DISCHARGES=Object.freeze([
 {at:.55,len:.22,side:0,band:0},{at:2.72,len:.19,side:1,band:2},{at:5.11,len:.23,side:3,band:1}
].map(Object.freeze));
const tau=2*Math.PI;
const mod=(n,d)=>(n%d+d)%d;
export function coreDischargeAt(t){
 const elapsed=mod(t,CORE_DISCHARGE_PERIOD),cycle=Math.floor(t/CORE_DISCHARGE_PERIOD);
 const e=CORE_DISCHARGES.find(s=>elapsed>=s.at&&elapsed<s.at+s.len);
 if(!e)return null;
 const q=(elapsed-e.at)/e.len;
 return {side:mod(e.side+cycle,6),band:mod(e.band+cycle,4),cycle,
  strength:Math.min(1,q/.15)*Math.min(1,(1-q)/.45)};
}

export function planCoreDischarge(side,band,seed=0,compact=false){
 const a=side*tau/6+.12,rad=[Math.sin(a),Math.cos(a)],tan=[rad[1],-rad[0]];
 const y=[3.09,6.83,10.36,13.11][band];
 const pts=[],n=compact?5:7;
 const point=(r,h,u)=>[r*rad[0]+u*tan[0],h,r*rad[1]+u*tan[1]];
 for(let i=0;i<=n;i++){
  const q=i/n,e=i===0||i===n?0:1;
  pts.push(point(1.38+1.23*q,y+.44*q+e*Math.sin(i*3.1+seed)*.137,
   -.035+.36*q+e*Math.sin(i*7.7+seed)*.144));
 }
 const branch=pts[Math.floor(n*.61)],fork=[branch[0]+.18*tan[0]+.08*rad[0],branch[1]-.095,branch[2]+.18*tan[1]+.08*rad[1]];
 return {line:pts,branch:[branch,fork,point(2.40,y+.14,.70)]};
}

export function attachCoreDischarge(T,group,{compact=false}={}){
 const positions=new Float32Array(9*12*3),geometry=new T.BufferGeometry();
 const attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',attr);
 const mat=new T.MeshBasicMaterial({color:0xe9d8ff,blending:T.AdditiveBlending,opacity:.8,transparent:true,
  depthWrite:false,forceSinglePass:true,toneMapped:false,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,mat);
 mesh.visible=false;mesh.frustumCulled=false;mesh.name='JANUS / arcs internes du cœur';mesh.userData.noWorldShadow=true;group.add(mesh);
 let last='',draws=0,n=0;
 const a=new T.Vector3(),b=new T.Vector3(),w=new T.Vector3(),up=new T.Vector3(0,1,0),d=new T.Vector3(),v=new T.Vector3();
 function pair(A,B,width){
  a.fromArray(A);b.fromArray(B);d.subVectors(b,a).normalize();
  w.crossVectors(d,up).normalize().multiplyScalar(width);
  for(let turn=0;turn<2;turn++){
   if(turn===1)w.crossVectors(d,w).normalize().multiplyScalar(width);
   for(const [p,s] of [[a,1],[a,-1],[b,1],[b,1],[a,-1],[b,-1]]){
    v.copy(p).addScaledVector(w,s);positions[n++]=v.x;positions[n++]=v.y;positions[n++]=v.z;
   }
  }
 }
 return {
  update(t,close){
   const e=close?coreDischargeAt(t):null;mesh.visible=!!e;
   if(!e)return;
   mat.opacity=.86*e.strength;
   const key=e.cycle+':'+e.side+':'+e.band;
   if(key===last)return;
   last=key;n=0;
   const {line,branch}=planCoreDischarge(e.side,e.band,e.cycle,compact);
   for(let i=1;i<line.length;i++)pair(line[i-1],line[i],.023);
   for(let i=1;i<branch.length;i++)pair(branch[i-1],branch[i],.010);
   geometry.setDrawRange(0,n/3);attr.needsUpdate=true;draws++;
  },
  stats:()=>({visible:mesh.visible,bursts:draws,triangles:mesh.visible?n/9:0}),
  dispose(){mesh.removeFromParent();geometry.dispose();mat.dispose();},
 };
}
