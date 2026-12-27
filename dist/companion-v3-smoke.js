// Purely decorative flight mist. It has no connection to simulation, propulsion or collision.
export function createCompanionMist(T,root){
 const count=9,geometry=new T.BufferGeometry();
 // Two crossed, textured cards per wisp in one instanced draw; unlike Points,
 // this retains a useful soft size under both WebGPU and WebGL.
 geometry.setAttribute('position',new T.Float32BufferAttribute([
 -.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0,0,-.5,-.5,0,-.5,.5,0,.5,.5,0,.5,-.5
 ],3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
 geometry.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);geometry.computeVertexNormals();
 const size=32,texels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const r=Math.hypot((x+.5)/size*2-1,(y+.5)/size*2-1),a=Math.max(0,1-r);const j=(y*size+x)*4;
  texels[j]=texels[j+1]=texels[j+2]=255;texels[j+3]=Math.round(255*Math.pow(a,1.9));
 }
 const texture=new T.DataTexture(texels,size,size,T.RGBAFormat);texture.needsUpdate=true;
 const material=new T.MeshBasicMaterial({color:0xaab5bc,map:texture,side:T.DoubleSide,transparent:true,opacity:.16,depthWrite:false,toneMapped:false});
 const mesh=new T.InstancedMesh(geometry,material,count),temp=new T.Object3D();mesh.name='Companion / soft visual flight mist';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=4;root.add(mesh);
 let phase=0;
 function update(dt,{flight=false,charging=false,active=true}={}){
  // A paused but visible sphere keeps its last rendered smoke frame; hiding
  // the sphere or docking it still switches off the existing effect.
  if(!root.visible||charging){mesh.visible=false;return;}
  if(!(dt>0))return;
  mesh.visible=!!(flight&&active);
  if(!mesh.visible)return;
  phase+=Math.min(.05,Math.max(0,dt));
  for(let i=0;i<count;i++){
   const u=(i/count+phase*1.6)%1,a=i*2.399+phase*.6,r=.012+u*.026;
   temp.position.set(Math.cos(a)*r,-.15-u*.078,Math.sin(a)*r);
   temp.rotation.set(0,a,Math.sin(a)*.22);const s=.024+u*.051;
   temp.scale.set(s,s*(1.15+.45*u),s);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 return {update,reset(){phase=0;mesh.visible=false;},visible:()=>mesh.visible,dispose(){mesh.removeFromParent();mesh.dispose();geometry.dispose();material.dispose();texture.dispose();}};
}
