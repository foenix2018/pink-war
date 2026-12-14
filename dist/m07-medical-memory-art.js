import {buildM07ClinicCeiling} from './m07-clinic-finish.js?v=fermee-1';
import {replaceM07Model} from './m07-blender-models.js';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {MEDICAL_BAY as BAY,MEDICAL_CASES,memoryPhase} from './m07-medical-bay-spec.js';

export function createMedicalMemory(T,root,{floor=3.8,low=false,characterId='ghju'}={}){
 const group=new T.Group();group.name='Centre de la Cascade / annexe d’examen';group.position.y=floor;root.add(group);
 const ceiling=buildM07ClinicCeiling(T,group,{low});
 const G=new Map(),tmp=new T.Object3D(),box=new T.BoxGeometry(1,1,1),round=new T.CylinderGeometry(.76,1,1,10);
 const ms=(color,roughness=.66,metalness=.31)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const aged=ms(0xb4b4a1,.81,.19),grey=ms(0x677374,.75,.32),gasket=ms(0x263336,.85,.29),pad=ms(0x7d8f8b,.93,.01);
 const steel=ms(0x6a7280,.46,.66),base=ms(0x3e555a,.87,.27),plastic=ms(0xc8c0aa,.86,.06);
 const amber=new T.MeshBasicMaterial({color:0xc2a66d,toneMapped:false});
 const hue=characterId==='lylu'?0x7ab8ed:0xe9a4bb;
 const outline=new T.MeshBasicMaterial({color:hue,toneMapped:false});
 function part(mat,x,y,z,w,h,d,geo=box,rx=0,ry=0,rz=0){
  if(!G.has(mat))G.set(mat,[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
  G.get(mat).push((geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(tmp.matrix));
 }
 function ring(m,x,y,z,r,thickness,d){
  const n=low?14:22,positions=[],indices=[];
  for(const zOff of [-d/2,d/2])for(const q of [r,r-thickness])for(let i=0;i<n;i++){
   const a=i/n*Math.PI*2;positions.push(x+Math.cos(a)*q,y+Math.sin(a)*q,z+zOff);
  }
  for(let i=0;i<n;i++){const j=(i+1)%n;for(const [a,b] of [[0,n],[2*n,3*n],[0,2*n],[n,3*n]])indices.push(a+i,b+i,a+j,b+i,b+j,a+j);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*positions.length/3),2));g.setIndex(indices);g.computeVertexNormals();
  // Back and front profile material intentionally two-sided.
  m.side=T.DoubleSide;if(!G.has(m))G.set(m,[]);G.get(m).push(g.toNonIndexed());g.dispose();
 }
 const flush=parent=>{
  for(const [m,meshes] of G){
   const g=mergeGeometries(meshes);meshes.forEach(o=>o.dispose());
   if(g){const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;parent.add(mesh);}
  }
  G.clear();
 };
 const a=MEDICAL_CASES[0],x=a.x,z=a.z;
 part(gasket,x,.13,z,1.36,.26,3.54,round);
 part(grey,x,.43,z-.53,1.61,.62,1.95,round);
 part(aged,x,.70,z-.78,1.82,.29,1.50,round);
 ring(aged,x,1.27,z-.73,.875,.256,.52);
 ring(grey,x,1.27,z-.439,.802,.12,.10);
 ring(gasket,x,1.27,z-.386,.688,.046,.039);
 for(let i=0;i<8;i++){
  const t=(i+1)*Math.PI*2/8,xx=x+Math.sin(t)*.778,yy=1.27+Math.cos(t)*.778;
  part(steel,xx,yy,z-.369,.044,.019,.041,round,Math.PI/2,0,t);
 }
 for(const s of [-1,1]){
  part(grey,x+.82*s,.71,z-.72,.135,1.02,.57,round);
  part(steel,x+.42*s,.49,z+.55,.045,.089,2.4);
  part(steel,x+.46*s,.66,z+1.12,.052,.082,.68);
  for(const zz of [z+1.41,z+.82])part(gasket,x+.46*s,.53,zz,.07,.29,.069,round);
 }
 part(plastic,x,.64,z+.48,.87,.13,2.56,round);
 part(pad,x,.748,z+.44,.66,.114,2.42,round);
 part(pad,x,.81,z-.48,.55,.09,.38,round,.04);
 part(amber,x+.63,1.05,z-.345,.13,.025,.02);
 const scannerFallback=new T.Group();flush(scannerFallback);
 const drawer=MEDICAL_CASES[1];
 part(gasket,drawer.x,.14,drawer.z,.89,.28,1.50,round);
 part(aged,drawer.x,.714,drawer.z,.78,.85,1.48);
 for(let i=0;i<3;i++){
  const y=.48+i*.224;
  part(grey,drawer.x-.41,y,drawer.z,.052,.19,1.36);
  part(steel,drawer.x-.454,y+.026,drawer.z,.071,.036,.34);
 }
 part(gasket,drawer.x,1.17,drawer.z,.97,.102,1.64);
 for(const d of [-.38,.26])for(let i=0;i<3;i++)part(i%2?plastic:grey,drawer.x,1.263+i*.032,drawer.z+d,.56,.026,.29);
 const archivesFallback=new T.Group();flush(archivesFallback);
 const scannerModel=replaceM07Model(T,group,scannerFallback,'veille-tdm07',[[x,.039,z,0]]);
 const archivesModel=replaceM07Model(T,group,archivesFallback,'veille-archives07',[[drawer.x,.039,drawer.z,0]]);
 const ready=Promise.all([scannerModel.ready,archivesModel.ready]);
 // Built-in threshold, clinical wall facing and glass retainers behind the former archive frontage.
 for(const d of [BAY.x1+.085,BAY.x2-.085]){
  part(base,d,1.37,BAY.z2-.05,.17,2.74,.34);
  part(steel,d,1.36,BAY.z2+.12,.073,2.71,.095);
 }
 part(base,75,2.82,BAY.z2-.11,BAY.x2-BAY.x1,.29,.46);
 part(steel,75,.045,BAY.z2+.006,BAY.x2-BAY.x1-.12,.071,.39);
 part(gasket,75.2,1.70,BAY.z1+.126,2.43,1.2,.164);
 part(steel,75.2,1.70,BAY.z1+.195,2.32,1.10,.089);
 flush(group);
 box.dispose();round.dispose();
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=304;const c=canvas.getContext('2d');
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(2.15,.975),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 screen.position.set(75.2,1.70,BAY.z1+.252);group.add(screen);
 const witness=new T.Mesh(new T.BoxGeometry(.035,.011,.008),amber);witness.position.set(x+.805,1.185,z-.262);group.add(witness);
 const light=new T.PointLight(hue,0,9,1.7);light.position.set(75.03,2.20,-10.45);group.add(light);
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;
 const sc=signCanvas.getContext('2d');sc.fillStyle='#213934';sc.fillRect(0,0,512,128);sc.strokeStyle='#c1cbbd';sc.lineWidth=7;sc.strokeRect(4,4,504,120);
 sc.fillStyle='#e2e4d7';sc.font='bold 34px monospace';sc.fillText('CENTRE DE LA CASCADE',41,52);sc.font='600 25px monospace';sc.fillText('ANNEXE D’EXAMEN · VEILLE',45,92);
 const st=new T.CanvasTexture(signCanvas);st.colorSpace=T.SRGBColorSpace;
 const namePlate=new T.Mesh(new T.PlaneGeometry(1.86,.465),new T.MeshStandardMaterial({map:st,roughness:.7}));
 namePlate.position.set(75,2.73,BAY.z2+.152);group.add(namePlate);
 const near=new T.PointLight(0xffefd7,12,8.5,1.8);near.position.set(76.38,2.64,-10.44);group.add(near);
 let seen=new Set(),from=null,kind='journal',last='',state=memoryPhase(null);
 function draw(s){
  if(s.label===last)return;last=s.label;
  c.fillStyle='#0b211f';c.fillRect(0,0,640,304);c.strokeStyle='#6b9f82';c.lineWidth=1.75;c.strokeRect(16,16,608,272);
  c.font='600 23px monospace';c.fillStyle='#a5d5bf';c.fillText('VEILLE / ARCHIVE LOCALE 07',33,50);
  c.font='600 19px monospace';c.fillStyle='#d5cc9b';
  if(s.label==='sleeping'){c.fillText('LECTEUR EN VEILLE · BANDE SENSORIELLE',33,243);}
  else if(s.label==='carrier'){c.fillText('ARCHIVE PARTIELLE / PORTEUSE',33,243);}
  else if(s.label==='water'){
   c.fillText('FRAGMENT 01 · BRUIT DE L’EAU',33,243);
   for(let j=0;j<5;j++){
    c.strokeStyle=['#a2b5b2','#829caa','#b2c1a8','#597f78','#4c8f89'][j];
    c.beginPath();for(let x=45;x<590;x+=4){
     const y=114+j*16+(11+j*1.3)*Math.sin(x*.042+j*1.1)*Math.sin(x*.021+.6*j);
     if(x===45)c.moveTo(x,y);else c.lineTo(x,y);
    }c.stroke();
   }
  }else if(s.label==='marks'||s.label==='interval'){
   c.fillText(s.label==='marks'?'FRAGMENT 02 · REPÈRES EFFACÉS':'INTERVALLE NON IDENTIFIÉ',33,243);
   if(s.label==='marks'){
    c.fillStyle='#334a39';c.fillRect(139,76,290,137);
    c.strokeStyle='#afc9aa';c.lineWidth=2;
    for(let i=0;i<10;i++){c.beginPath();c.moveTo(273,i*11+96);c.lineTo(304+(i%3)*12,i*11+96);c.stroke();}
    for(const y of [125,157]){c.beginPath();c.moveTo(290,y);c.lineTo(399,y-5);c.stroke();}
   }
  }else{c.fillStyle='#d1a183';c.fillText('ACCÈS PROTÉGÉ · SUITE NON LISIBLE',33,243);}
  tex.needsUpdate=true;
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 function update(t){
  state=memoryPhase(from===null?null:t-from,{seen:seen.size>0,reduced,chapter:kind});
  near.intensity=10+state.strength*6;
  light.intensity=state.strength*19;witness.material=state.strength>.27?outline:amber;draw(state);
 }
 update(0);
 return{ready,update,play(id,t){if(!['journal','dossier'].includes(id)||seen.has(id))return;seen.add(id);from=t;kind=id;},
  restore(ids){seen=new Set(ids.filter(id=>id==='journal'||id==='dossier'));from=null;},
  stats:()=>({ceiling,seen:[...seen],phase:state.label,strength:+state.strength.toFixed(2),scanner:scannerModel.root.getObjectByName('Blender')?.visible===true,archives:archivesModel.root.getObjectByName('Blender')?.visible===true})};
}
