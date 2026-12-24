// Purely decorative animation of the LE-0 fictional sphere.
// No physical propulsion simulation, only one instanced mesh of soft translucent puffs.
export function createLE0FlightVisuals(T,body){
 const count=7,side=32,rgba=new Uint8Array(side*side*4);
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
  const u=(x+.5)/side*2-1,v=(y+.5)/side*2-1,r=Math.hypot(u,v),f=Math.max(0,1-r);
  const a=f*f*(.80+.20*Math.sin(13*u+5*v)*Math.cos(11*v-8*u));
  const i=(y*side+x)*4;rgba[i]=rgba[i+1]=rgba[i+2]=230;rgba[i+3]=Math.round(220*a);
 }
 const texture=new T.DataTexture(rgba,side,side);texture.needsUpdate=true;
 texture.colorSpace=T.SRGBColorSpace;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;
 const material=new T.MeshBasicMaterial({map:texture,color:0xd9e6ef,transparent:true,opacity:.18,depthWrite:false,alphaTest:.005,side:T.DoubleSide});
 const geometry=new T.PlaneGeometry(1,1);
 const mesh=new T.InstancedMesh(geometry,material,count);mesh.name='LE-0 / légère vapeur décorative';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=5;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);body.add(mesh);
 const dummy=new T.Object3D(),q=new T.Quaternion(),localCamera=new T.Quaternion();
 let elapsed=0,disposed=false;
 function update(dt,{visible=false,camera=null}={}){
  if(disposed)return;mesh.visible=visible;
  if(!visible){elapsed=0;return;}
  if(!(dt>0))return;elapsed+=dt;
  if(camera){body.updateMatrixWorld(true);body.getWorldQuaternion(q).invert();camera.getWorldQuaternion(localCamera);dummy.quaternion.copy(q).multiply(localCamera);}
  else dummy.quaternion.identity();
  for(let i=0;i<count;i++){
   const age=(elapsed*.78+i/count)%1,spread=.010+.025*age;
   dummy.position.set(Math.sin(i*2.39+elapsed*.8)*spread,-.148-.115*age,Math.cos(i*2.39+elapsed*.75)*spread);
   const size=(.055+.095*age)*Math.min(1,age*9,(1-age)*8);dummy.scale.set(size,size,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 function dispose(){if(disposed)return;disposed=true;mesh.removeFromParent();geometry.dispose();material.dispose();texture.dispose();}
 return {update,dispose,snapshot:()=>({visible:mesh.visible,particles:count})};
}
