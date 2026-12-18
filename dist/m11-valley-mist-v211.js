const TAU=Math.PI*2;
const lowBanks=[[-117,-17.9,24,61,6.8],[-62,-18.3,36,71,5.9],[-6,-18.1,56,86,6.2],
 [48,-18.2,51,73,6.1],[107,-18.4,29,60,5.4],[131,-17.8,84,66,7.2],
 [-131,-18.2,92,74,7.0],[-38,-18.5,118,92,6.2],[32,-18.1,131,82,6.9],
 [-23,-18.55,-19.2,34,4.6],[27,-18.88,-22.3,40,4.5],[84,-18.54,-23.1,38,5.0]];
export function m11ValleyMistPlan(low=false){
 const n=low?9:13,banks=[];
 for(let i=0;i<n;i++){
  const t=(i+.27)*TAU/n,r=211+14*Math.sin(i*2.71),w=153+18*Math.sin(i*1.78),h=29+7*Math.cos(i*1.83);
  banks.push([10+Math.cos(t)*r,-8.7+Math.sin(i*2.47)*2,Math.sin(t)*r,w,h]);
 }
 for(let i=0;i<(low?6:9);i++){
  const t=(i+.66)*TAU/(low?6:9),r=298+15*Math.cos(i*2.17);
  banks.push([10+Math.cos(t)*r,1.4+3.1*Math.sin(i*1.7),Math.sin(t)*r,179+26*Math.cos(i*1.97),36+7*Math.sin(i*2.91)]);
 }
 return {far:banks,low:low?lowBanks.filter((_,i)=>i!==5&&i!==6):lowBanks.slice()};
}
export function m11MistStamp(T,W=96,H=48){
 const bytes=new Uint8Array(W*H*4);
 const soft=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
 // Edge fade is separable from the wisps, so there's no visible card outline.
 const lerp=(a,b,t)=>a+(b-a)*t;
 const hash=(x,y)=>{const a=Math.sin(x*127.1+y*311.7+17.1)*43758.5453;return a-Math.floor(a);};
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b);
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W*2-1,v=(y+.5)/H*2-1;
  const e=(1-soft(.32,.998,Math.abs(u)))*(1-soft(.06,.98,Math.abs(v)));
  const flow=.38+.49*noise(u*2.85+1.6,v*4.65+.9)+.20*noise(u*7.9+3.4,v*9.8+1.7)+.083*noise(u*16.1,v*22.2);
  const a=Math.round(255*Math.max(0,Math.min(1,e*flow)));
  const i=(y*W+x)*4;bytes[i]=bytes[i+1]=bytes[i+2]=255;bytes[i+3]=a;
 }
 const tex=new T.DataTexture(bytes,W,H,T.RGBAFormat,T.UnsignedByteType);tex.needsUpdate=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.name='N11 · empreinte des brumes';
 return tex;
}
function makeLayer(T,root,map,rows,name,color,opacity,renderOrder){
 const geometry=new T.PlaneGeometry(1,1);
 const material=new T.MeshBasicMaterial({color,map,transparent:true,opacity,depthWrite:false,alphaTest:.008,
  fog:false,toneMapped:false,side:T.DoubleSide,forceSinglePass:true});
 const mesh=new T.InstancedMesh(geometry,material,rows.length);
 mesh.name=name;mesh.userData.noWorldShadow=true;mesh.renderOrder=renderOrder;
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);
 const pose=new T.Object3D();
 return {
  update(time,camera,far){
   const cp=camera?.position;
   for(const [i,[x,y,z,w,h]] of rows.entries()){
    const s=i*2.41,dx=Math.sin(time*.046+s)*(far?6.2:3.3),dz=Math.cos(time*.057+s*.73)*(far?4.6:2.1);
    const yaw=cp?Math.atan2(cp.x-x-dx,cp.z-z-dz):0;
    pose.position.set(x+dx,y+Math.sin(time*.073+s)*(far?.8:.38),z+dz);
    pose.rotation.set(0,yaw,0);
    if(!far&&cp){
     const pitch=Math.atan2(cp.y-y,Math.max(1,Math.hypot(cp.x-x-dx,cp.z-z-dz)));
     pose.rotateX(-Math.min(.88,Math.max(0,pitch*.84)));
    }
    pose.scale.set(w*(1+.072*Math.sin(time*.11+s)),h,1);
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
   }
   mesh.instanceMatrix.needsUpdate=true;
  },
  dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose();}
 };
}
export function createM11ValleyMist211(T,root,{low=false}={}){
 const plan=m11ValleyMistPlan(low),map=m11MistStamp(T,low?64:96,low?32:48);
 const far=makeLayer(T,root,map,plan.far,'N11 · brume des contreforts',0xa69ab9,.48,4);
 const lake=makeLayer(T,root,map,plan.low,'N11 · brume froide au ras du bassin',0xb7c9d4,.64,5);
 const update=(t,camera)=>{far.update(t,camera,true);lake.update(t,camera,false);};
 update(0,null);
 return {update,stats:()=>({far:plan.far.length,low:plan.low.length,draws:2,triangles:(plan.far.length+plan.low.length)*2}),
  dispose(){far.dispose();lake.dispose();map.dispose();}
 };
}
