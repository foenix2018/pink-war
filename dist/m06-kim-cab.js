import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const asset=(compact)=>new URL(compact?'./assets/m06/models/kim-cab-compact.glb.gz?v=117':'./assets/m06/models/kim-cab.glb.gz?v=117',import.meta.url);
export async function loadM06KimCab(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const response=await fetchImpl(asset(low),{signal:AbortSignal.timeout?.(10000)});
 if(!response.ok||!response.body)throw Error('Modèle de la cabine du pont '+response.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const glazing=new T.MeshPhysicalMaterial({color:0xb6d5e0,roughness:.19,metalness:.20,transparent:true,opacity:.27,depthWrite:false,envMapIntensity:.85,clearcoat:.65,clearcoatRoughness:.16,side:T.FrontSide});
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0,glass=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  if(!/^KimCab[01]_(solid|detail)_/.test(o.name))throw Error('Pièce hors cabine : '+o.name);
  const g=o.geometry,source=o.material,m=source.name==='kimGlass'?glazing:M[source.name];
  if(!m)throw Error('Matériau de cabine absent : '+source.name);
  if(m===glazing)glass++;
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&m!==glazing&&!m.isMeshBasicMaterial);
  triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(glass!==1||sourceMeshes<9)throw Error('Cabine du pont incomplète');
 const group=new T.Group();group.name='M06 / cabine du pont de Kim';
 const parts=batch.build(group);for(const mesh of parts)mesh.receiveShadow=mesh.material!==glazing&&!mesh.material.isMeshBasicMaterial;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;for(const x of disposable)x.dispose();
 // From the panel's own mount, not the invisible interaction radius.
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=112;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:true});
 const screen=new T.Mesh(new T.PlaneGeometry(1.158,.315),mat);screen.name='Afficheur de liaison Kim';
 screen.position.set(60,7.208,-17.530);group.add(screen);root.add(group);
 const stats={loaded:true,profile:low?'compact':'standard',triangles,sourceMeshes,meshes:parts.length+1,glass,state:null,changes:0};
 return {stats,station:{setState(done,available){
  const next=done?'clear':available?'link':'standby';
  if(stats.state===next)return;
  stats.state=next;stats.changes++;
  const line=done?'KIM EN SÉCURITÉ':available?'LIAISON AVEC KIM':'PONT ROULANT';
  const accent=done?'#67c6b7':available?'#e4be75':'#7f9ba6';
  ctx.fillStyle='#111f26';ctx.fillRect(0,0,384,112);
  ctx.strokeStyle='#35515a';ctx.strokeRect(4.5,4.5,375,103);
  ctx.fillStyle=accent;ctx.fillRect(16,18,8,7);
  ctx.font='600 17px sans-serif';ctx.fillText('VESPER-NORD  /  LIAISON 06',32,29);
  ctx.font='700 28px sans-serif';ctx.fillText(line,16,73,349);
  ctx.fillStyle='#426069';ctx.fillRect(16,92,352,2);
  ctx.fillStyle=accent;ctx.fillRect(16,92,done?352:available?190:62,2);texture.needsUpdate=true;
 }}};
}
