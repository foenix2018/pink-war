// Display-only nano motes, shared between transfer and silhouette effects.
// Tri-planar soft sprites: PointsMaterial's point primitive is not portable
// between WebGPU and WebGL, so no square raster points or custom shader path.
const clamp=v=>Math.max(0,Math.min(1,v));
export const nanoNoise=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x);};
export function nanoMoteAlpha(u,v){
 const angle=Math.atan2(v,u),r=Math.hypot(u,v);
 // A very small luminous seed, uneven soft halo and completely clear edges.
 const shape=1+.09*Math.sin(angle*5+.7)+.05*Math.cos(angle*3-1.6);
 const d=r/shape,edge=clamp((.92-r)/.22);
 return clamp((.79*Math.exp(-d*d*20)+.30*Math.exp(-d*d*5))*edge);
}
function moteTexture(T){
 const size=64,texels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  texels[i]=texels[i+1]=texels[i+2]=255;
  texels[i+3]=Math.round(255*nanoMoteAlpha((x+.5)/32-1,(y+.5)/32-1));
 }
 const tex=new T.DataTexture(texels,size,size,T.RGBAFormat);
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
function crossedSpriteGeometry(T){
 // Three thin intersecting quads with fully transparent corners: the same
 // soft volume from either headset eye, third person or first person.
 const p=[],uv=[],indices=[];
 for(const [a,b] of [[[1,0,0],[0,1,0]],[[1,0,0],[0,0,1]],[[0,1,0],[0,0,1]]]){
  const start=p.length/3;
  for(const [u,v]of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
   p.push(a[0]*u+b[0]*v,a[1]*u+b[1]*v,a[2]*u+b[2]*v);uv.push(u+.5,v+.5);
  }
  indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 return g;
}
export function createNanoMotePool(T,root,count,name){
 const geometry=crossedSpriteGeometry(T),texture=moteTexture(T);
 const material=new T.MeshBasicMaterial({map:texture,color:0xffffff,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,forceSinglePass:true});
 const mesh=new T.InstancedMesh(geometry,material,count);
 mesh.name=name;mesh.visible=false;mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.userData.noWorldShadow=true;root.add(mesh);
 const dummy=new T.Object3D(),color=new T.Color(),hot=new T.Color(0xffffff);
 let tintKey=null;
 function tint(value){
  if(value===tintKey)return;tintKey=value;
  for(let i=0;i<count;i++){
   const h=nanoNoise(i+901);
   color.set(value).lerp(hot,i%13===0?.81:.06+h*.40).multiplyScalar(.56+.44*nanoNoise(i+73));mesh.setColorAt(i,color);
  }
  mesh.instanceColor.needsUpdate=true;
 }
 return {
  mesh,tint,
  put(i,x,y,z,width,height,depth,angle){
   dummy.position.set(x,y,z);dummy.scale.set(width,height,depth);
   dummy.rotation.set(angle*.31,angle*.73,angle);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  },
  finish(active,opacity){mesh.count=active;mesh.instanceMatrix.needsUpdate=true;material.opacity=clamp(opacity);mesh.visible=active>0&&opacity>0;},
  hide(){mesh.visible=false;mesh.count=0;},
  dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose();texture.dispose();}
 };
}
