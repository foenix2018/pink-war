import {Assembly} from './geo.js';
import {boxUV} from './blender-models.js';
const url=new URL('./assets/m06/models/varenne-control.glb.gz?v=112',import.meta.url);
const channels=[['COULÉE EST','RÉSEAU THERMIQUE'],['INTERVERROUILLAGE','VANNES ET ACCÈS'],['JOURNAL DE POSTE','ARCHIVE LOCALE']];
const statuses=[['ACCÈS VERROUILLÉ','#899eab'],['LIBÉRER VARENNE','#f9ca75'],['VARENNE LIBÉRÉ','#83e5bb']];
export function varenneScreenState(done,available){return done?2:available?1:0;}
function canvas(T,w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const repaint=index=>{paint(ctx,w,h,index);texture.needsUpdate=true;};repaint(0);
 return {texture,repaint};
}
function panel(T,root,map,w,h,x,y,z,yaw){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:true}));
 mesh.position.set(x,y,z);mesh.rotation.y=yaw;root.add(mesh);return mesh;
}
function drawMonitor(c,w,h,index){
 const [title,sub]=channels[index];
 c.fillStyle='#101e23';c.fillRect(0,0,w,h);
 c.fillStyle='#18363e';c.fillRect(0,0,w,30);c.font='bold 17px sans-serif';c.fillStyle='#b9d1c9';c.fillText(title,13,22);
 c.font='11px monospace';c.fillStyle='#77a5a9';c.fillText(sub,14,50);
 c.strokeStyle='#2d5056';c.lineWidth=1;
 for(let y=72;y<149;y+=17){c.beginPath();c.moveTo(14,y);c.lineTo(w-14,y);c.stroke();}
 if(index===0){
  c.strokeStyle='#d5a467';c.lineWidth=2;c.beginPath();c.moveTo(15,120);
  for(const [x,y] of [[37,113],[62,119],[84,95],[111,102],[133,67],[154,89],[173,86],[194,106],[219,93],[245,119],[271,113],[301,118]])c.lineTo(x,y);
  c.stroke();
 }else if(index===1){
  for(let i=0;i<5;i++){c.fillStyle=i===3?'#d2a654':'#517e7a';c.fillRect(15+i*58,81,41,28);c.fillStyle='#abc8c0';c.font='10px monospace';c.fillText('V0'+(i+1),23+i*58,99);}
 }else{
  c.font='11px monospace';for(let i=0;i<3;i++){c.fillStyle=i===1?'#caa76a':'#82a9a9';c.fillText(['LIGNE 06   SYNCHRO LOCALE','ARRÊT TECH.   ENREGISTRÉ','RELAIS EST   EN VEILLE'][i],19,84+i*20);}
 }
}
function drawStatus(c,w,h,index){
 const [title,accent]=statuses[index];c.fillStyle='#121d23';c.fillRect(0,0,w,h);
 c.fillStyle='#213840';c.fillRect(0,0,w,34);
 c.fillStyle='#a1bcbd';c.font='bold 15px monospace';c.fillText('POSTE VARENNE   //   06',16,23);
 c.fillStyle=accent;c.font='bold 21px sans-serif';c.fillText(title,16,75,w-27);
 c.fillRect(16,93,index===0?36:index===1?101:214,5);
 c.fillStyle='#738b90';c.font='11px monospace';c.fillText('CONTRÔLE LOCAL',16,124);
}
export async function loadM06VarenneControl(T,root,M,{low=false,fetchImpl=globalThis.fetch}={}){
 const r=await fetchImpl(url,{signal:AbortSignal.timeout?.(10000)});
 if(!r.ok||!r.body)throw Error('Modèle du poste Varenne '+r.status);
 const [bytes,{GLTFLoader}]=await Promise.all([new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),import('./vendor/s19-gltf-loader.js')]);
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 const lamps=new T.MeshBasicMaterial({color:0xe9c389,toneMapped:true});
 const group=new T.Group();group.name='M06 / poste de contrôle Varenne';
 const batch=new Assembly(),disposable=new Set();let sourceMeshes=0,triangles=0;
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,source=o.material,name=source.name,m=name==='varenneLamp'?lamps:M[name];
  if(!m)throw Error('Matériau du poste absent : '+name);
  if(m.map)boxUV(T,g,m.userData?.tile||2);
  batch.add(g,m,o.matrixWorld,!low&&name!=='varenneLamp');triangles+=(g.index?.count||g.attributes.position.count)/3;
  disposable.add(g);disposable.add(source);sourceMeshes++;
 });
 if(sourceMeshes<90)throw Error('Poste de contrôle incomplet');
 const meshes=batch.build(group);for(const m of meshes)m.receiveShadow=m.material!==lamps;
 for(const i of batch.items)i.geometry.dispose();batch.items.length=0;
 for(const i of disposable)i.dispose();
 const screens=channels.map((_,i)=>canvas(T,320,154,(c,w,h)=>drawMonitor(c,w,h,i)));
 for(const [i,x] of [-25.54,-23,-20.47].entries())panel(T,group,screens[i].texture,1.50,.505,x,6.010,51.520,Math.PI);
 const status=canvas(T,304,145,drawStatus);
 const view=panel(T,group,status.texture,.423,.244,-22.884,5.697,48,Math.PI/2);
 view.name='État mission / Varenne';view.userData.objectiveId='varenne';
 let state=0;
 const station={setState(done,available){
  const next=varenneScreenState(done,available);
  if(next!==state){state=next;status.repaint(state);}
 },get state(){return state;}};
 root.add(group);
 return {station,stats:{loaded:true,sourceMeshes,meshes:meshes.length+4,triangles:triangles+8,screens:4}};
}
