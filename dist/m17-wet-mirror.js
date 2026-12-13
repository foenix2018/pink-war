// One bounded WebGL render of the real adjacent masonry, signage and scaffolding.
// No reflection pass on compact, WebGPU or XR: those use the authored glints and PBR.
const reflectingNames=new Set(['Plaque portique HELIX','Toile camp huilée','Béton sombre ORDRE','Pochoir contrôlé ORDRE','Calcaire ombré ORDRE','Calcaire du carrefour','Zinc de Vesper','Acier jaune','Wagon rouge','Conteneur olive','Fonte de la halle','Verre de la halle','Écrans du relais','Plan imprimé du relais','Brique du relais','Métal cuivre relais','Mica relais','Verrière travaillée refuge','Pierre patinée nef','Pierre humide nef','Pierre claire nef','Acier échafaudage','Acier rouillé','Enduit délavé','Pierre Épars','Pierre sombre','Menuiserie','Enseignes','Enseignes lumineuses','Toile rose','Projecteur','Fonte noire','Boutique éclairée','Fenêtre éclairée','Toile portée Épars','Vitrine Épars','Fenêtre Épars','Verre lanterne Épars','Garance atelier','Chanvre atelier','Fresnel ambre AEGIS','Fresnel ivoire AEGIS','Pierre place AEGIS','Menuiserie','Balise rouge','Acier rouillé','Verre Épars froid']);
export const REFLECT_MAX_TRIANGLES=32000,REFLECT_SIZE=256,REFLECT_INTERVAL=.090;
export function isEparsMirrorSource(name){return reflectingNames.has(name);}
export function createEparsMirror(T,renderer,branch,floorY,{zMin=103,zMax=148,xMin=-158.5,xMax=-131.5,strength=1,flipX=false,planeY=.081,skyColor=0x465269,jointContrast=1}={}){
 if(!renderer?.isWebGLRenderer)return null;
 const layer=branch.children.find(m=>m.material?.name==='Filigrane de pluie');
 if(!layer)return null;
 const proxyScene=new T.Scene();proxyScene.background=new T.Color(skyColor);
 const target=new T.WebGLRenderTarget(REFLECT_SIZE,REFLECT_SIZE,{depthBuffer:true});
 const matrix=new T.Matrix4(),vp=new T.Vector4(),camera=new T.PerspectiveCamera();
 const pos=new T.Vector3(),forward=new T.Vector3(),toward=new T.Vector3();
 const original=layer.material,mat=original.clone(),flat=[];
 const reflectMap={value:target.texture},mirrorMatrix={value:matrix};
 const surfaceTime={value:0};
 const ready={value:0},amount={value:strength},invertX={value:flipX?1:0},joints={value:jointContrast};let warm=false,triangles=0,skip=0,hits=0;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.pwSurfaceTime=surfaceTime;shader.uniforms.pwReflectMap=reflectMap;shader.uniforms.pwMirror=mirrorMatrix;shader.uniforms.pwReflectionReady=ready;shader.uniforms.pwAmount=amount;shader.uniforms.pwInvertX=invertX;shader.uniforms.pwJointContrast=joints;
  shader.vertexShader='uniform mat4 pwMirror; varying vec4 pwMirrorUV; varying vec2 pwWetWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npwMirrorUV=pwMirror * modelMatrix * vec4(transformed,1.0); pwWetWorld=(modelMatrix * vec4(transformed,1.0)).xz;');
  shader.fragmentShader='uniform float pwSurfaceTime; uniform sampler2D pwReflectMap; uniform float pwReflectionReady; uniform float pwAmount; uniform float pwInvertX; uniform float pwJointContrast; varying vec4 pwMirrorUV; varying vec2 pwWetWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
vec2 pwUV=pwMirrorUV.xy/max(.01,pwMirrorUV.w)*.5+.5;
float pwTheta=dot(pwWetWorld,vec2(.82,.57))*4.1-pwSurfaceTime*1.1;
float pwEta=dot(pwWetWorld,vec2(-.37,.93))*8.0+pwSurfaceTime*1.7;
float pwDamp=1.-smoothstep(.3,1.9,max(fwidth(pwTheta),fwidth(pwEta)));
vec2 pwRipple=vec2(sin(pwTheta)*.0024+cos(pwEta)*.0012,sin(pwEta)*.0019+cos(pwTheta)*.0013)*pwDamp;
pwUV.x=mix(pwUV.x,1.-pwUV.x,pwInvertX);
vec2 pwP=clamp(pwUV+pwRipple,.003,.997);
vec3 pwRef=(texture2D(pwReflectMap,pwP).rgb*.66+texture2D(pwReflectMap,pwP+vec2(.004,0.)).rgb*.34);
float pwFacing=abs(normalize(vViewPosition).z);
float pwMask=step(.0,pwUV.x)*step(.0,pwUV.y)*step(pwUV.x,1.)*step(pwUV.y,1.);
float pwJoint=sin(pwWetWorld.x*14.3+cos(pwWetWorld.y*2.6)*.64)*sin(pwWetWorld.y*10.8);
float pwWetMask=mix(1.,mix(.46,1.,smoothstep(-.45,.39,pwJoint)),pwJointContrast);
outgoingLight=mix(outgoingLight,pwRef*.77, clamp((0.44+pwFacing*.18)*pwAmount,0.,.78)*pwMask*pwWetMask*pwReflectionReady);
#include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=> 'pw-m17-epars-neritic-1';layer.material=mat;
 branch.updateWorldMatrix(true,true);
 for(const src of branch.children){
  if(!isEparsMirrorSource(src.material?.name))continue;
  const n=(src.geometry.index?.count??src.geometry.getAttribute('position').count)/3;
  if(triangles+n>REFLECT_MAX_TRIANGLES)continue;
  const m=src.material,proxyMaterial=new T.MeshBasicMaterial({color:m.color,map:m.map,alphaTest:m.alphaTest,side:T.DoubleSide});
  if(m.emissiveMap&&m.name==='Verre lanterne Épars')proxyMaterial.map=m.emissiveMap;
  if(m.emissiveIntensity>1)proxyMaterial.color.multiplyScalar(1.7);else if(m.emissiveMap&&m.emissiveIntensity>0)proxyMaterial.color.multiplyScalar(1.27);
  const object=new T.Mesh(src.geometry,proxyMaterial);object.matrixAutoUpdate=false;object.matrix.copy(src.matrixWorld);
  proxyScene.add(object);flat.push(proxyMaterial);triangles+=n;
 }
 function update(source,dt){
  surfaceTime.value+=Math.max(0,Math.min(.075,dt||0));
  if(!source?.isPerspectiveCamera||renderer.xr?.isPresenting)return;
  skip-=dt;if(warm&&skip>0)return;
  source.getWorldPosition(pos);if(pos.y<floorY+.15||pos.y>floorY+5.4||pos.x<xMin||pos.x>xMax||pos.z<zMin||pos.z>zMax){ready.value=0;return;}
  source.getWorldDirection(forward);
  const waterY=floorY+planeY;
  camera.position.set(pos.x,2*waterY-pos.y,pos.z);
  toward.set(camera.position.x+forward.x,camera.position.y-forward.y,camera.position.z+forward.z);
  camera.up.set(0,-1,0);camera.lookAt(toward);
  camera.projectionMatrix.copy(source.projectionMatrix);camera.projectionMatrixInverse.copy(source.projectionMatrixInverse);
  camera.updateMatrixWorld(true);matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const old=renderer.getRenderTarget();renderer.getViewport(vp);
  try{renderer.setRenderTarget(target);renderer.clear();renderer.render(proxyScene,camera);warm=true;hits++;ready.value=1;skip=REFLECT_INTERVAL;}
  finally{renderer.setRenderTarget(old);renderer.setViewport(vp);}
 }
 return {update,stats:()=>({triangles,hits}),dispose(){if(layer.material===mat)layer.material=original;target.dispose();mat.dispose();for(const m of flat)m.dispose();proxyScene.clear();}};
}
