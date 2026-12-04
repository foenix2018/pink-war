// One instanced, feathered decal renders broken reflections on the near-flat
// floor in front of their emitting fixtures.
export function createOrdreReflections(T,parent,streaks){
 const noOp=()=>{};
 if(typeof document==='undefined')return {setIntensity:noOp,dispose:noOp};
 const canvas=document.createElement('canvas');
 canvas.width=48;canvas.height=96;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(48,96);
 for(let y=0;y<96;y++)for(let x=0;x<48;x++){
  const jitter=1.7*Math.sin(y*1.39)+.9*Math.sin(y*.34);
  const edge=Math.max(0,1-Math.abs(x-23.5-jitter)/22.0);
  const end=Math.sin(Math.PI*y/95)**.73;
  const grain=.40+.34*Math.sin(y*1.73)**2+.26*Math.cos(x*2.35+y*.69)**2;
  const i=(y*48+x)*4;
  image.data.fill(255,i,i+3);
  image.data[i+3]=Math.round(255*edge**1.25*end*grain);
 }
 ctx.putImageData(image,0,0);
 const map=new T.CanvasTexture(canvas),geometry=new T.PlaneGeometry(1,1);
 geometry.rotateX(-Math.PI/2);
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.8,blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const decals=new T.InstancedMesh(geometry,material,streaks.length),object=new T.Object3D();
 for(const [index,{x,y,z,w,d,color}] of streaks.entries()){
  object.position.set(x,y,z);
  object.scale.set(w,1,d);
  object.updateMatrix();
  decals.setMatrixAt(index,object.matrix);
  decals.setColorAt(index,new T.Color(color));
 }
 decals.name='ORDRE / reflets au sol';
 decals.userData.noWorldShadow=true;
 decals.renderOrder=5;
 parent.add(decals);
 return {setIntensity(value){material.opacity=value;},dispose(){
  decals.removeFromParent();decals.dispose();geometry.dispose();material.dispose();map.dispose();
 }};
}
