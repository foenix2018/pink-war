import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {RALLY_RELAY,CIVIC_RELAY,ASSEMBLY,CIVIC_ASSEMBLY,assemblyPose,civicPose,uprisingAt} from './m17-uprising.js';

export function createUprisingArt(T,parent,{compact=false,ground=()=>0}={}){
 const root=new T.Group();root.name='VESPER / rassemblement et appels civils';parent.add(root);
 const layouts=[RALLY_RELAY,CIVIC_RELAY],screens=[],materials=[],owned=new Set(),actors=[],actorMaterials=new Set(),actorGeo=new Set();
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,compact?9:13);owned.add(box);owned.add(cyl);
 const tmp=new T.Object3D();
 const pbr=(color,r=.64,m=.2)=>{const a=new T.MeshStandardMaterial({color,roughness:r,metalness:m});materials.push(a);return a;};
 const steel=pbr(0x637b85,.44,.68),enamel=pbr(0xbdb7a1,.65,.36),rubber=pbr(0x263839,.78,.26),
  canvasCloth=pbr(0xb79c79,.87,.10),chassis=pbr(0x444d55,.53,.73);
 canvasCloth.side=T.DoubleSide;
 const lit=new T.MeshBasicMaterial({color:0x9de8d1,toneMapped:false});materials.push(lit);
 let disposed=false,readyActors=false,last=null;
 for(const [i,p] of layouts.entries()){
  const group=new T.Group();group.position.set(p.x,p.y,p.z);group.rotation.y=p.yaw;root.add(group);
  group.name=i?'VESPER / relais public de quartier':'AEGIS / poste de transmission PINK';
  const big=i===0,w=big?3.66:2.06,side=big?1.67:.96,d=big?.77:.50,h=big?3.96:2.48,groups=new Map();
  function add(geo,m,xy,s,q){
   if(!groups.has(m))groups.set(m,[]);
   tmp.position.set(...xy);tmp.scale.set(...s);
   if(q)tmp.quaternion.copy(q);else tmp.quaternion.identity();tmp.updateMatrix();
   groups.get(m).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
  }
  const b=(m,x,y,z,w,h,d)=>add(box,m,[x,y,z],[w,h,d]);
  function bar(a,b,width,dep,m,geo=box){
   const delta=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
   add(geo,m,a.map((v,k)=>(v+b[k])/2),[width,delta.length(),dep],new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
  }
  b(chassis,0,.148,-.08,w,.29,d*1.93);
  b(rubber,0,.627,-.26,w*.84,.64,d*.98);
  b(enamel,0,.956,-.25,w*.87,.10,d*1.04);
  for(const s of [-1,1]){
   const x=s*side;
   b(enamel,x,.27,.12,.34,.15,.46);
   for(const z of [-.08,.29])add(cyl,steel,[x,.36,z],[.049,.03,.049]);
   bar([x,.32,.13],[x,h-.06,.04],.142,.154,steel);
   bar([x,.52,-.65*d],[x,h-.32,-.50*d],.096,.097,chassis,cyl);
   bar([x,.27,.61*d],[x,h-.35,-.53*d],.079,.079,steel,cyl);
   if(big){
    const ob=x-s*.31;
    b(rubber,ob,2.38,.10,.41,.81,.39);
    b(steel,ob,2.38,.31,.38,.77,.026);
    for(let j=0;j<7;j++)b(chassis,ob,2.11+j*.083,.329,.32,.032,.018);
    bar([x,3.54,.06],[x-s*.22,3.92,.36],.105,.10,steel,cyl);
   }
   for(let j=0;j<(big?5:3);j++){
    const a=big?.46:.34,ht=1.03+j*a;
    bar([x-s*.04,ht,-d*.62],[x-s*.27,ht+a,-d*.62],.053,.052,steel,cyl);
   }
  }
  b(steel,0,h-.05,-.015,w,.10,.16);
  if(big){
   const corners=[[-1.79,3.91,-.69],[1.79,3.91,-.69],[1.76,3.80,.70],[-1.76,3.80,.70]];
   const roof=new T.BufferGeometry();
   roof.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
   roof.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));
   roof.setIndex([0,2,1,0,3,2]);roof.computeVertexNormals();
   add(roof,canvasCloth,[0,0,0],[1,1,1]);roof.dispose();
   for(const s of [-1,0,1])bar([s*1.72,3.89,-.68],[s*1.69,3.81,.70],.052,.064,steel);
   b(lit,0,3.79,.663,2.58,.05,.058);
  }
  const sw=big?2.36:1.55,sh=big?1.34:.98,shy=big?2.43:1.75,sz=big?.49:.335;
  b(chassis,0,shy,sz-.083,sw+.16,sh+.15,.177);
  for(const z of [-1,1]){
   b(steel,z*(sw*.5+.047),shy,sz,.069,sh+.11,.12);
   b(steel,0,shy+z*(sh*.5+.048),sz,sw+.09,.062,.12);
  }
  for(const [m,g] of groups){
   const geo=mergeGeometries(g);g.forEach(x=>x.dispose());if(!geo)continue;
   owned.add(geo);group.add(new T.Mesh(geo,m));
  }
  const c=document.createElement('canvas');c.width=640;c.height=380;
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const pixels=new T.MeshBasicMaterial({map:tex,toneMapped:false});materials.push(pixels);
  const pane=new T.PlaneGeometry(sw,sh);owned.add(pane);
  const v=new T.Mesh(pane,pixels);v.position.set(0,shy,sz+.017);group.add(v);
  const light=new T.PointLight(i?0x9ad1bc:0xf9c387,i?21:37,i?7:9,2);
  light.position.set(.13,big?3.11:2.22,1.76);group.add(light);
  screens.push({c,tex,key:'',group,light});
 }
 const skylineColor=new T.MeshBasicMaterial({color:0xffc28e,transparent:true,opacity:.73,depthWrite:false,toneMapped:false});
 const haloColor=new T.MeshBasicMaterial({color:0x95ddce,transparent:true,opacity:.15,depthWrite:false,toneMapped:false});
 materials.push(skylineColor,haloColor);
 const loc=[[-109,22,-208],[-37,28,-214],[65,31,-208],[153,32,-213],[-142,26,208],[64,27,212]];
 const paneGeo=new T.PlaneGeometry(1.48,.78);owned.add(paneGeo);
 const foot=new T.InstancedMesh(box,chassis,loc.length),tower=new T.InstancedMesh(cyl,steel,loc.length*2);
 foot.name='Appuis des relais civils du lointain';tower.name='Mâts discrets des liaisons urbaines';root.add(foot,tower);
 const point=new T.InstancedMesh(paneGeo,skylineColor,loc.length),aura=new T.InstancedMesh(paneGeo,haloColor,loc.length);
 point.name='Réponses civiles / points lointains';aura.name='Reflets lointains';
 for(const [i,[x,y,z]] of loc.entries()){
  const base=ground(x,z),h=Math.max(2.2,y-base);
  tmp.position.set(x,base+.26,z);tmp.rotation.set(0,0,0);tmp.scale.set(1.45,.52,1.14);tmp.updateMatrix();foot.setMatrixAt(i,tmp.matrix);
  for(const [j,s] of [-1,1].entries()){
   tmp.position.set(x+s*.36,base+h*.5,z-.11);tmp.scale.set(.11,h,.11);tmp.updateMatrix();tower.setMatrixAt(2*i+j,tmp.matrix);
  }
  tmp.position.set(x,base+h,z+.03);tmp.rotation.set(0,i*Math.PI/9,0);tmp.scale.setScalar(1.0);tmp.updateMatrix();point.setMatrixAt(i,tmp.matrix);
  tmp.scale.set(3.2,3.2,1);tmp.updateMatrix();aura.setMatrixAt(i,tmp.matrix);
 }
 root.add(point,aura);point.computeBoundingSphere();aura.computeBoundingSphere();foot.computeBoundingSphere();tower.computeBoundingSphere();
 const rigKeys=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
 const clear=()=>{for(const g of actorGeo)g.dispose();for(const m of actorMaterials)m.dispose();actorGeo.clear();actorMaterials.clear();};
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/m12-resonance/civils-aegis.glb',import.meta.url).href)).then(g=>{
  g.scene.traverse(o=>{if(o.isMesh){actorGeo.add(o.geometry);actorMaterials.add(o.material);}});
  if(disposed){clear();return;}
  for(const [i,row] of [...ASSEMBLY,...CIVIC_ASSEMBLY].entries()){
   const source=g.scene.getObjectByName(row.id),body=source?.clone(true);if(!body)continue;
   body.name=row.role;root.add(body);
   const bone=Object.fromEntries(rigKeys.map(k=>[k,body.getObjectByName(row.id+'_'+k)]));
   if(Object.values(bone).some(o=>!o)){body.removeFromParent();continue;}
   const patch=new T.MeshStandardMaterial({color:row.patch,roughness:.71});materials.push(patch);
   const band=new T.Mesh(box,patch);band.scale.set(.16,.072,.16);band.position.set(-.03,-.104,0);bone.UpperL.add(band);
   actors.push({i,body,bone,hip:bone.Pelvis.position.y});
  }
  readyActors=actors.length===ASSEMBLY.length+CIVIC_ASSEMBLY.length;
 }).catch(e=>console.warn('N17 / assemblée',e));
 function paint(screen,index,signal){
  const c=screen.c.getContext('2d'),pct=Math.floor(signal.packet*100),response=signal.response>.48;
  const ink=response?'#9aeccf':signal.packet>.38?'#ffd596':'#91c7d5';
  c.fillStyle='#061315';c.fillRect(0,0,640,380);
  c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(17,17,606,344);
  c.fillStyle=ink;c.font='800 16px system-ui';c.fillText(index?'VESPER / RELAIS PUBLIC':'AEGIS / RASSEMBLEMENT DE VESPER',36,49);
  c.fillStyle='#e7f2e9';c.font='900 30px system-ui';
  const title=signal.mode==='liaison'?'L’APPEL EST RELAYÉ':response?'ILS NOUS RÉPONDENT':signal.packet>.04?'PREUVES PINK':'EN ATTENTE DE LIAISON';
  c.fillText(title,36,101,568);
  c.strokeStyle=ink;c.strokeRect(38,126,564,16);c.fillStyle=ink;c.fillRect(39,127,562*signal.packet,14);
  ['AEGIS','LES ÉPARS','SERVICES CIVILS'].forEach((name,j)=>{
   const x=38+j*188;
   c.strokeStyle=ink;c.strokeRect(x,167,163,111);
   c.font='800 19px system-ui';c.fillStyle='#dfede9';c.fillText(name,x+11,205,141);
   c.font='700 15px system-ui';c.fillStyle=(j===0||response)?ink:'#aaaa9d';
   c.fillText((j===0||response)?'REÇU':'EN ATTENTE',x+11,248);
  });
  const foot=response?'DIFFUSION CIVILE / VESPER ET AU-DELÀ':pct>0?'DOSSIER PUBLIC / '+pct+' %':'SIGNAL LOCAL';
  c.font='800 17px system-ui';c.fillStyle=ink;c.fillText(foot,38,331,564);
  screen.tex.needsUpdate=true;
 }
 function update({time=0,stageId,hold,relayed=false,appeal=false,player,reduced=false}={}){
  const near=layouts.map(p=>!player||Math.abs(player.x-p.x)<49&&Math.abs(player.z-p.z)<49);
  const signal=uprisingAt({hold,relayed,appeal,reduced});
  for(const [i,s] of screens.entries()){
   s.group.visible=near[i];if(!near[i])continue;
   const key=signal.mode+':'+Math.floor(signal.packet*20)+':'+Number(signal.response>.48);
   if(key!==s.key){s.key=key;paint(s,i,signal);}
   s.light.intensity=i?15+signal.activity*20:33+signal.packet*16;
  }
  point.visible=aura.visible=signal.activity>.34;
  skylineColor.opacity=.22+signal.activity*.59;
  haloColor.opacity=.06+signal.activity*.10+(reduced?0:Math.sin(time*.67)*.017);
  for(const {i,body,bone:b,hip} of actors){
   const secondary=i>=ASSEMBLY.length;body.visible=near[secondary?1:0];if(!body.visible)continue;
   const pose=secondary?civicPose(i-ASSEMBLY.length,signal,reduced):assemblyPose(i,signal,reduced),w=pose.walk,s=pose.gait;
   body.position.set(pose.x,pose.y+.013,pose.z);body.rotation.y=pose.yaw;
   b.Pelvis.position.y=hip+.025*Math.abs(w*s);
   b.Chest.rotation.x=.07+pose.gesture*.15;
   b.Head.rotation.y=.35*pose.gesture+(reduced?0:Math.sin(time*1.2+i*.9)*.14);
   b.UpperL.rotation.x=.22*w*s-pose.gesture*.77;
   b.ElbowL.rotation.x=-.19-.53*pose.gesture;
   b.UpperR.rotation.x=-.22*w*s;
   b.ElbowR.rotation.x=-.21;
   b.ThighL.rotation.x=-.30*w*s;
   b.ThighR.rotation.x=.30*w*s;
   b.KneeL.rotation.x=.13*w*Math.max(0,s);
   b.KneeR.rotation.x=.13*w*Math.max(0,-s);
   b.FootL.rotation.x=-.077*w*s;b.FootR.rotation.x=.077*w*s;
  }
  last={mode:signal.mode,packet:signal.packet,response:signal.response,stations:2,people:actors.length,loaded:readyActors,lights:point.visible?loc.length:0,stageId};
 }
 update();
 return{ready,update,stats:()=>last,dispose(){disposed=true;clear();root.removeFromParent();for(const e of screens)e.tex.dispose();for(const m of materials)m.dispose();for(const geo of owned)geo.dispose();point.dispose();aura.dispose();foot.dispose();tower.dispose();}};
}
