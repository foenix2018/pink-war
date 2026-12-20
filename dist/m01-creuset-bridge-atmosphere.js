// Atmosphere below the three walkable spans of the surveyed ravine.
// No post-processing, lighting, physics or per-frame animation is required.
export function fitBridgeAtmosphere(T,{room,wx,wz,low}){
 const N=32,data=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=2*x/(N-1)-1,v=2*y/(N-1)-1,k=(y*N+x)*4;
  const edge=Math.max(0,1-u*u)*Math.max(0,1-v*v);
  const cloud=.79+.13*Math.sin(u*8+v*5)+.08*Math.sin(u*17-v*11);
  data.set([255,255,255,Math.round(255*edge**2.25*cloud)],k);
 }
 const map=new T.DataTexture(data,N,N);
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const makeColor=(n)=>new T.Color(n).toArray();
 const ochre=makeColor(0xe97437),mist=makeColor(0xc9c0ba);
 const p=[],t=[],c=[],ix=[];
 function card(u,v,y,W,H,axis,color,bend){
  const n=p.length/3,rows=low?2:3;
  for(let j=0;j<=rows;j++){
   const h=j/rows,w=W*(.89+.14*Math.sin(Math.PI*h)),drift=bend*h*h;
   for(const side of [-.5,.5]){
    p.push(wx(v)+axis[0]*(side*w+drift),y+(h-.5)*H,wz(u)+axis[1]*(side*w+drift));
    t.push(side+.5,h);c.push(...color);
   }
   if(j){const k=n+2*j;ix.push(k-2,k-1,k,k,k-1,k+1)}
  }
 }
 // Warm bottom following actual river turns; grey pockets detached from the
 // surface and below the corresponding decks, so the route stays clear.
 for(const [u,v,y,w,h,axis,bend] of [
  [927,220,-16.2,12,8,[.98,.17],2],
  [915,318,-15.8,14,9,[.94,-.32],-1],
  [932,435,-16.4,17,8,[.93,.36],2.2],
  [937,551,-15.2,16,10,[1,.12],-1.6],
  [932,621,-16,13,8,[.88,-.47],-1.7],
 ])card(u,v,y,w,h,axis,ochre,bend);
 for(const [u,v,y,w,h,axis,bend] of [
  [893,247,-4.2,11,8,[.80,.60],-2.8],
  [967,305,-6.8,12,8,[.88,-.64],1.8],
  [877,470,-8.8,12,8,[.94,.39],-2.5],
  [974,573,-10.9,13,8,[.90,-.43],2.6],
 ])card(u,v,y,w,h,axis,mist,bend);
 const geometry=new T.BufferGeometry();
 for(const [key,data,size] of [['position',p,3],['uv',t,2],['color',c,3]])geometry.setAttribute(key,new T.Float32BufferAttribute(data,size));
 geometry.setIndex(ix);geometry.computeBoundingSphere();
 const material=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide});
 material.forceSinglePass=true;
 const object=new T.Mesh(geometry,material);object.name='Passerelles · chaleur et brume sous les trois travées';
 object.matrixAutoUpdate=false;room.add(object);
 return {draw:1,triangles:ix.length/3,wisps:9,textureBytes:data.byteLength};
}
