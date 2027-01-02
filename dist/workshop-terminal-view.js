import {installPWColorGrade} from './pw-color-grade.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
// Silhouette holographique du terminal d’atelier : le vrai modèle du jeu (arme, héroïne en tenue) rendu en bleu sur
// noir — cœur sombre et contour lumineux (matcap), arêtes vives nettes et arêtes cachées en transparence, comme un plan
// technique. Les points des pièces sont calculés sur le modèle puis projetés à l’écran pour l’interface.
const WEAPON_SIDE=Math.PI/2;

function rimMatcap(T){
 const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');
 const rim=g.createRadialGradient(s*.5,s*.5,0,s*.5,s*.5,s*.5);
 rim.addColorStop(0,'#020a12');rim.addColorStop(.55,'#04182a');rim.addColorStop(.8,'#0b3e63');rim.addColorStop(.93,'#2f9be0');rim.addColorStop(1,'#bfeaff');
 g.fillStyle=rim;g.fillRect(0,0,s,s);
 // Reflet doux en haut à gauche : la forme se lit comme un volume, pas comme un aplat.
 const key=g.createRadialGradient(s*.32,s*.28,0,s*.32,s*.28,s*.3);key.addColorStop(0,'rgba(80,170,230,.35)');key.addColorStop(1,'rgba(80,170,230,0)');
 g.fillStyle=key;g.fillRect(0,0,s,s);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

export function createTerminalView({T,WebGLRenderer,canvas,loadWeapons,loadHero}){
 const device=canvas.ownerDocument?.defaultView?.navigator;
 const caps=graphicsProfile(device,'high',true);
 // The HTML callouts stay in CSS pixels. This auxiliary context should
 // not compete with the active refuge for a full Retina framebuffer.
 const preview={...caps,pixelRatioCap:caps.phone?1:1.35,maxPixels:caps.phone?320000:720000};
 const renderer=new WebGLRenderer({canvas,antialias:caps.antialias,alpha:true,powerPreference:caps.phone?'default':'high-performance'});
 const grade=installPWColorGrade(renderer,{three:T});
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.01,40);
 const fill=new T.MeshMatcapMaterial({matcap:rimMatcap(T),polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
 // Arêtes : nettes dans la zone examinée, estompées au-delà (gros plans sur la tête, le bras, la main, le dos).
 const lineMaterial=(color,opacity,floor,hidden)=>new T.ShaderMaterial({
  uniforms:{color:{value:new T.Color(color)},opacity:{value:opacity},focus:{value:new T.Vector3()},radius:{value:0}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 color;uniform float opacity;uniform vec3 focus;uniform float radius;varying vec3 vW;
void main(){float k=radius>0.?mix(${floor.toFixed(2)},1.,1.-smoothstep(radius*.7,radius*1.6,distance(vW,focus))):1.;gl_FragColor=vec4(color,opacity*k);
#include <colorspace_fragment>
}`,
  transparent:true,depthTest:!hidden,depthWrite:false
 });
 const edgeFront=lineMaterial(0x8fdcff,.9,.16,false),edgeHidden=lineMaterial(0x3a9ad6,.13,0,true);
 const setFocusFade=(radius,hiddenOpacity)=>{for(const m of [edgeFront,edgeHidden]){m.uniforms.focus.value.copy(focus);m.uniforms.radius.value=radius;}edgeHidden.uniforms.opacity.value=hiddenOpacity;};
 const lines=new T.Group();lines.name='Terminal · arêtes';scene.add(lines);
 const LINES=1;
 let compact=false,weapons=null,hero=null,current=null,edgeKey='',focus=new T.Vector3(),distance=1,yaw=0,pitch=0,baseYaw=0,basePitch=0,idle=0,meshCount=-1,sizeW=1,sizeH=1,token=0;
 const anchors=new Map(),tmp=new T.Vector3(),box=new T.Box3();

 // ── Arêtes : depuis la géométrie posée (peau calculée sur le processeur pour les maillages animés). ────────────────
 function edgeSegments(root){
  const out=[],v=new T.Vector3();root.updateMatrixWorld(true);
  root.traverseVisible(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.geometry?.attributes?.position||o.userData.terminalSkip)return;
   const src=o.geometry,pos=src.attributes.position,posed=new Float32Array(pos.count*3);
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);posed[i*3]=v.x;posed[i*3+1]=v.y;posed[i*3+2]=v.z;}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(posed,3));
   if(src.index){const start=src.drawRange.start,count=Math.min(src.index.count-start,src.drawRange.count);g.setIndex(Array.from(src.index.array.subarray(start,start+count)));}
   const e=new T.EdgesGeometry(g,32);out.push(e.attributes.position.array);g.dispose();e.dispose();
  });
  const total=out.reduce((n,a)=>n+a.length,0),merged=new Float32Array(total);let k=0;for(const a of out){merged.set(a,k);k+=a.length;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(merged,3));return geo;
 }
 function setEdges(geometries,owned){
  for(const c of [...lines.children]){if(c.userData.owned)c.geometry.dispose();lines.remove(c);}
  for(const geo of geometries){
   const hidden=new T.LineSegments(geo,edgeHidden),front=new T.LineSegments(geo,edgeFront);hidden.renderOrder=2;front.renderOrder=3;
   // Une même géométrie sert aux deux passes : seule la première la libère.
   hidden.userData.owned=owned;
   for(const l of [hidden,front]){l.layers.set(LINES);lines.add(l);}
  }
 }
 const rebuildEdges=root=>setEdges([edgeSegments(root)],true);
 const countMeshes=root=>{let n=0;root?.traverseVisible(o=>{if(o.isMesh)n++;});return n;};
 // Points des pièces : posés sur la surface visible (sommet le plus proche de l’estimation).
 function snapToSurface(root,points){
  const verts=[],v=new T.Vector3();root.updateMatrixWorld(true);
  root.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh)return;const p=o.geometry.attributes.position;const step=Math.max(1,Math.floor(p.count/4000));for(let i=0;i<p.count;i+=step){v.fromBufferAttribute(p,i);if(o.isSkinnedMesh)o.applyBoneTransform(i,v);verts.push(v.clone().applyMatrix4(o.matrixWorld));}});
  for(const [id,p] of points){let best=null,d=Infinity;for(const q of verts){const dd=q.distanceToSquared(p);if(dd<d){d=dd;best=q;}}if(best&&d<.0225)p.copy(best);anchors.set(id,p);}
 }

 // ── Armes ─────────────────────────────────────────────────────────────────────────────────────────────────────────
 function weaponAnchors(model,index,frame){
  model.updateMatrixWorld(true);box.setFromObject(model,true);
  const min=box.min,max=box.max,mz=(frame.muzzle?.[2]??min.z),cy=(min.y+max.y)/2,top=max.y,low=min.y,rear=max.z,len=Math.max(.2,max.z-min.z);
  const mag=model.getObjectByName('Reload magazine'),magAt=mag?mag.getWorldPosition(new T.Vector3()):new T.Vector3(0,low*.7,mz*.42);
  const at=(x,y,z)=>new T.Vector3(x,y,z);
  const table={
   muzzle:at(0,frame.muzzle?.[1]??cy,mz+len*.06),magazine:magAt,optic:at(0,top*.95,mz*.3),opticFront:at(0,top*.9,mz*.45),
   stock:at(0,cy,rear-len*.06),receiver:at(0,cy,mz*.12),laser:at(0,low*.35,mz*.72),capacitor:at(0,cy+(top-cy)*.4,mz*.25),launcher:at(0,low*.6,mz*.62),
   blade:at(0,max.y*.7,0),guard:at(0,max.y*.08,0),grip:at(0,min.y*.4,0),cell:at(0,min.y*.85,0)
  };
  return table;
 }
 async function showWeapon(item,my){
  weapons||=await loadWeapons(scene);if(my!==token)return false;
  if(hero)hero.root.visible=false;
  const {gun,setVariant,frames}=weapons,index=item.model.index;
  gun.visible=true;setVariant(index);
  const model=gun.userData.weaponModels[index];
  current={kind:'weapon',root:gun,model,index,item,frame:frames[index]};
  frameWeapon();
  return true;
 }
 function frameWeapon(){
  const {model,index,item,frame}=current;
  gun().updateMatrixWorld(true);box.setFromObject(model,true);box.getCenter(focus);
  const size=box.getSize(tmp),span=Math.max(size.z,size.y*1.6,size.x);
  distance=span*2.15+.12;baseYaw=yaw=WEAPON_SIDE;basePitch=pitch=.06;
  setFocusFade(0,.13);
  const raw=weaponAnchors(model,index,frame);anchors.clear();
  snapToSurface(model,item.parts.map(p=>[p.id,(raw[p.anchor]||focus).clone()]));
  rebuildEdges(model);meshCount=countMeshes(model);edgeKey='weapon:'+index;
 }
 const gun=()=>weapons.gun;

 // ── Héroïne : corps, tête, bras gauche, mains, dos. ─────────────────────────────────────────────────────────────────
 async function showHero(item,my){
  if(weapons)weapons.gun.visible=false;
  hero||=await loadHero(scene);if(my!==token)return false;
  hero.root.visible=true;await hero.setStage(item.model.stage);if(my!==token)return false;
  // Silhouette capturée hors ligne (planque) : arêtes, cadrage et repères déjà calculés.
  if(hero.baked){
   const shot=hero.view(item);if(!shot)throw Error('Silhouette non capturée : '+item.id);
   current={kind:'hero',root:hero.root,item,focus:item.model.focus,mode:shot.mode};
   setEdges(shot.edges,false);edgeKey='';
   const f=shot.frame;focus.copy(f.center);distance=f.distance;baseYaw=yaw=f.yaw;basePitch=pitch=f.pitch;
   setFocusFade(f.radius||0,shot.mode!=='all'?.13:f.radius?.1:.07);
   anchors.clear();for(const [id,p] of shot.anchors)anchors.set(id,p);
   meshCount=-1;return true;
  }
  const mode=hero.isolate?.(item.model.focus)||'all';
  current={kind:'hero',root:hero.root,item,focus:item.model.focus,mode};
  const key='hero:'+hero.id+':'+item.model.stage+':'+mode;
  if(edgeKey!==key){rebuildEdges(hero.root);edgeKey=key;}
  const f=hero.frame(item.model.focus,mode);focus.copy(f.center);distance=f.distance;baseYaw=yaw=f.yaw;basePitch=pitch=f.pitch;
  setFocusFade(f.radius||0,mode!=='all'?.13:f.radius?.1:.07);
  anchors.clear();snapToSurface(hero.root,item.parts.map(p=>[p.id,hero.anchor(p.anchor,item.model.focus)]));
  meshCount=countMeshes(hero.root);
  return true;
 }

 async function show(item){
  const my=++token;idle=0;
  const done=item.model.kind==='weapon'?await showWeapon(item,my):await showHero(item,my);
  return done&&my===token;
 }
 function resize(w,h,ratio=Math.min(devicePixelRatio||1,2)){
  const width=Math.max(1,w),height=Math.max(1,h),dpr=renderPixelRatio(preview,ratio,width,height);
  if(width===sizeW&&height===sizeH&&renderer.getPixelRatio()===dpr)return;
  sizeW=width;sizeH=height;renderer.setDrawingBufferSize(sizeW,sizeH,dpr);
  camera.aspect=sizeW/sizeH;camera.updateProjectionMatrix();
 }
 function render(dt=0){
  if(!current)return;
  // Les modèles chargés en différé (GLB) ajoutent des maillages : arêtes et points sont alors recalculés.
  if(current.kind==='weapon'&&countMeshes(current.model)!==meshCount)frameWeapon();
  if(disposed)return;
  idle+=dt;const sway=Math.sin(idle*.45)*.12;
  const fit=Math.max(1,1.15/camera.aspect);
  const y=yaw+sway,d=distance*fit*(compact?.8:1);
  camera.position.set(focus.x+Math.sin(y)*Math.cos(pitch)*d,focus.y+Math.sin(pitch)*d,focus.z+Math.cos(y)*Math.cos(pitch)*d);camera.lookAt(focus);
  // Fill and edge layers form a single final display image, not two grades.
  const layers=()=>{renderer.autoClear=false;renderer.clear();
   camera.layers.set(0);scene.overrideMaterial=fill;renderer.render(scene,camera);
   camera.layers.set(LINES);scene.overrideMaterial=null;renderer.render(scene,camera);};
  grade.composite(layers);
 }
 // Projection des points des pièces dans le repère du canevas (pixels CSS) ; `facing` < 0 = côté caché.
 function project(){
  const out=[];camera.updateMatrixWorld();
  const toCam=new T.Vector3();
  for(const [id,p] of anchors){
   tmp.copy(p).project(camera);toCam.copy(camera.position).sub(p);
   out.push({id,x:(tmp.x*.5+.5)*sizeW,y:(-tmp.y*.5+.5)*sizeH,inside:Math.abs(tmp.x)<1.05&&Math.abs(tmp.y)<1.05&&tmp.z<1});
  }
  return out;
 }
 let disposed=false;
 return{
  show,resize,render,project,renderer,
  // Planque : le terminal se ferme avec l’atelier ; contexte WebGL, géométries et modèles sont libérés.
  dispose(){disposed=true;token++;setEdges([],false);for(const c of [...lines.children])lines.remove(c);fill.matcap?.dispose();fill.dispose();edgeFront.dispose();edgeHidden.dispose();hero?.dispose?.();weapons?.dispose?.();renderer.dispose();renderer.forceContextLoss?.();},
  // Sans étiquettes latérales, l’objet occupe davantage la scène.
  compact(on){compact=!!on;},
  rotate(dx,dy){yaw-=dx*.008;pitch=Math.max(-1.1,Math.min(1.1,pitch+dy*.006));idle=0;},
  zoom(k){distance=Math.max(.15,Math.min(8,distance*k));},
  reset(){yaw=baseYaw;pitch=basePitch;idle=0;},
  get current(){return current;},
  snapshot:()=>({kind:current?.kind||null,shown:current?.item.id||null,anchors:anchors.size,edges:lines.children[0]?.geometry.attributes.position.count/2||0,meshes:meshCount})
 };
}
