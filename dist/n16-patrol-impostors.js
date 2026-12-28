// Directional thumbnails rendered in Blender from the existing approved S-19
// GLB. This is a render LOD, not a new model: at closer range, when zooming or
// in inspection/VR, the original fully animated S-19 is always restored.
export const N16_S19_ATLAS=Object.freeze({
 columns:12,elevations:[-60,-30,0,30,60],tile:96,span:3.9269866405,centerY:-.4864998937,radius:1.8180493706,
});
export function patrolAtlasFrame(x,y,z){
 const spec=N16_S19_ATLAS,angle=Math.atan2(x,z);
 const col=(Math.round(angle*spec.columns/(2*Math.PI))+spec.columns)%spec.columns;
 const el=Math.atan2(y,Math.hypot(x,z))*180/Math.PI;
 let row=0;for(let i=1;i<spec.elevations.length;i++)if(Math.abs(el-spec.elevations[i])<Math.abs(el-spec.elevations[row]))row=i;
 return {col,row};
}
export function patrolUsesAtlas(pixels,wasAtlas=false){
 return Number.isFinite(pixels)&&pixels<=(wasAtlas?14:11);
}
export function createN16PatrolImpostors(T,drones,{renderer,enabled=false}={}){
 if(!enabled||!renderer?.isWebGLRenderer)return {update(){},stats:()=>({ready:false,active:0,near:drones.length}),dispose(){}};
 const spec=N16_S19_ATLAS,rows=spec.elevations.length,models=[],eye=new T.Vector3(),forward=new T.Vector3(),toward=new T.Vector3(),local=new T.Vector3();
 let ready=false,disposed=false,source=null,active=0,swaps=0;
 const loader=new T.TextureLoader();
 source=loader.load(new URL('./assets/m16/n16-s19-distant-atlas.webp',import.meta.url).href,base=>{
  if(disposed){base.dispose();return;}
  base.colorSpace=T.SRGBColorSpace;base.generateMipmaps=true;base.minFilter=T.LinearMipmapLinearFilter;base.magFilter=T.LinearFilter;
  for(const drone of drones){
   const map=base.clone();map.needsUpdate=true;map.repeat.set(1/spec.columns,1/rows);
   const material=new T.SpriteMaterial({map,transparent:true,alphaTest:.025,depthWrite:false,toneMapped:false,fog:true});
   const sprite=new T.Sprite(material);sprite.name='S-19 / image directionnelle Blender (lointain)';
   sprite.userData.noPlayerCollision=true;sprite.userData.noWorldShadow=true;sprite.position.y=spec.centerY;sprite.scale.set(spec.span,spec.span,1);sprite.visible=false;
   drone.add(sprite);models.push({drone,sprite,map,material,atlas:false,col:-1,row:-1});
  }
  ready=true;
 },undefined,()=>{ready=false;});
 function update(camera){
  active=0;if(!ready||disposed||!camera)return;
  camera.getWorldPosition(eye);camera.getWorldDirection(forward);
  const height=renderer.domElement.height||1,focal=height/(2*Math.tan((camera.fov||70)*Math.PI/360));
  for(const m of models){
   const state=m.drone.userData.mapS19,visual=state?.api?.visual;
   if(!state?.visualReady||!visual){m.sprite.visible=false;continue;}
   // The drone's world path is still updated every frame. Convert the view
   // vector into the actual S-19 visual pivot's frame before choosing a tile.
   toward.copy(m.drone.position);toward.y+=spec.centerY;toward.sub(eye);
   const depth=toward.dot(forward),pixels=depth>spec.radius?spec.span*focal/(depth-spec.radius):Infinity;
   const use=!renderer.xr?.isPresenting&&patrolUsesAtlas(pixels,m.atlas);
   if(use!==m.atlas){m.atlas=use;swaps++;}
   visual.visible=!use;m.sprite.visible=use;
   if(!use)continue;
   active++;
   local.copy(eye).sub(m.drone.position);local.y-=spec.centerY;
   // Same yaw as mountMapProbe: drone yaw + PI.
   const yaw=m.drone.rotation.y+Math.PI,c=Math.cos(yaw),s=Math.sin(yaw),x=local.x*c-local.z*s,z=local.x*s+local.z*c;
   const {col,row}=patrolAtlasFrame(x,local.y,z);
   if(col!==m.col||row!==m.row){m.col=col;m.row=row;m.map.offset.set(col/spec.columns,(rows-1-row)/rows);}
  }
 }
 return {update,stats:()=>({ready,active,near:drones.length-active,swaps}),dispose(){disposed=true;for(const m of models){const visual=m.drone.userData.mapS19?.api?.visual;if(visual)visual.visible=true;m.sprite.removeFromParent();m.map.dispose();m.material.dispose();}source?.dispose();models.length=0;}};
}
