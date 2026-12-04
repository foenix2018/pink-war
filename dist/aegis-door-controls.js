import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {merge} from './geo.js';
import {domesticLine} from './aegis-domestic-lines.js';

// Jambs with physical controls. No controls on the travel-only range or
// mission doors: those continue to require their existing departure flow.
const jambs={dortoir:1,bain:1,armurerie:1,tenues:1,atelier:1,gym:1,'aegis-apartment':1};
export const doorPanelFrame=(d,face)=>{
 if(!Object.hasOwn(jambs,d.id))return null;
 const along=(d.width/2+.35)*jambs[d.id],y=d.y??0;
 if(d.axis==='x')return{x:d.x+.145*face,z:d.z+along,y,rx:face,rz:0,yaw:face*Math.PI/2};
 return{x:d.x+along,z:d.z+.145*face,y,rx:0,rz:face,yaw:face>0?0:Math.PI};
};

export function doorPanelTarget(doors,p,yaw){
 let best=null,score=Infinity;
 for(const d of doors){
  const face=Math.sign(d.axis==='x'?p.x-d.x:p.z-d.z)||1,f=doorPanelFrame(d,face);
  if(!f||Math.abs((p.elevation??0)-f.y)>.68)continue;
  const dx=f.x+f.rx*.09-p.x,dz=f.z+f.rz*.09-p.z,r=Math.hypot(dx,dz);
  // Same face, at arm's reach, and actually looking towards the control.
  if(r<.13||r>1.46||-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/r<.77)continue;
  if(r<score){score=r;best={id:'door-panel:'+d.id,door:d.id,action:'Ouvrir · '+d.name};}
 }
 return best;
}

export function removeOldDoorControls(primitives,doors){
 let removed=0;
 for(const {material,geometry:g} of primitives){
  if(!g.index||!['Cadres anthracite','Néon bleu'].includes(material))continue;
  const p=g.attributes.position,i=g.index,keep=[];
  for(let n=0;n<i.count;n+=3){
   const q=[i.getX(n),i.getX(n+1),i.getX(n+2)];
   if(doors.some(d=>Object.hasOwn(jambs,d.id)&&q.every(j=>{
    const along=(d.axis==='x'?p.getZ(j)-d.z:p.getX(j)-d.x)-d.width/2-.16;
    const depth=d.axis==='x'?p.getX(j)-d.x:p.getZ(j)-d.z,y=p.getY(j)-(d.y??0);
    return Math.abs(along)<.1&&depth>.118&&depth<.225&&y>.99&&y<1.37;
   })))removed++;else keep.push(...q);
  }
  if(keep.length!==i.count)g.setIndex(keep);
 }
 return removed;
}

export function createDoorPanelArt(T,doors,{low=false}={}){
 const root=new T.Group();root.name='AEGIS / commandes locales câblées';
 const materials=[],geometries=[],textures=[],parts=new Map(),indicators=[];
 function metal(color,roughness,metalness){
  const m=new T.MeshStandardMaterial({color,roughness,metalness});materials.push(m);return m;
 }
 const back=metal(0x282e36,.72,.26),edge=metal(0x818993,.4,.61),
  power=metal(0xaa804f,.45,.48),sleeve=metal(0x252229,.86,.06);
 const light=new T.MeshBasicMaterial({toneMapped:false});materials.push(light);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=144;
 const c=canvas.getContext('2d');
 const paint=()=>{
 c.fillStyle='#061d24';c.fillRect(0,0,256,144);
 c.fillStyle='#174452';c.fillRect(7,8,242,30);c.fillStyle='#caecf1';c.font='bold 19px '+DOTO_CANVAS;c.fillText('AEGIS / ACCÈS LOCAL',15,30);
 c.fillStyle='#fff4c4';c.font='bold 26px '+DOTO_CANVAS;c.fillText('OUVRIR',15,79);c.fillStyle='#88b8bf';c.font='650 16px '+DOTO_CANVAS;c.fillText('VÉRIN • BUS PORTE',16,112);
 c.strokeStyle='#6be3e1';c.strokeRect(197,57,38,53);c.beginPath();c.moveTo(216,57);c.lineTo(216,110);c.stroke();
 };
 paint();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
 let disposed=false;
 void refreshDoto(()=>{if(!disposed){paint();tex.needsUpdate=true;}});
 const display=new T.MeshBasicMaterial({map:tex,toneMapped:false});materials.push(display);
 const dummy=new T.Object3D();
 for(const d of doors)for(const face of [-1,1]){
  const f=doorPanelFrame(d,face);if(!f)continue;
  dummy.position.set(f.x,f.y,f.z);dummy.rotation.y=f.yaw;dummy.updateMatrix();
  const transform=dummy.matrix.clone();
  // Local coords: +Z away from wall, X along the jamb, Y up. Route
  // toward the lintel without bridging across the usable opening.
  const toward=(d.axis==='x'?face:-face)*jambs[d.id];
  function add(m,g,x=0,y=0,z=0){
   if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}g.translate(x,y,z).applyMatrix4(transform);
   if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  function box(m,x,y,z,w,h,depth){add(m,new T.BoxGeometry(w,h,depth),x,y,z);}
  function post(m,x,y,z,r,h){add(m,new T.CylinderGeometry(r,r,h,low?6:10),x,y,z);}
  // Chamfered side profile around the genuine display and physical key.
  const shell=new T.Shape();
  [[-.13,1.03],[.13,1.03],[.168,1.067],[.168,1.49],[.119,1.545],[-.132,1.545],[-.168,1.505],[-.168,1.075]].forEach(([x,y],i)=>i?shell.lineTo(x,y):shell.moveTo(x,y));shell.closePath();
  add(back,new T.ExtrudeGeometry(shell,{depth:.085,bevelEnabled:false}));
  box(edge,0,1.385,.081,.303,.238,.035);box(sleeve,0,1.385,.105,.280,.213,.023);
  add(display,new T.PlaneGeometry(.255,.163),0,1.386,.118);
  box(power,0,1.12,.105,.177,.088,.036);
  box(edge,0,1.126,.132,.128,.055,.029);
  for(const s of [-1,1]){
   const g=new T.CylinderGeometry(.012,.012,.013,6).rotateX(Math.PI/2);
   add(edge,g,s*.132,1.494,.084);
  }
  post(edge,-.081,1.578,.052,.030,.081);post(power,.088,1.577,.052,.025,.073);
  const a=-.081,b=.088,end=toward*.24;
  add(sleeve,domesticLine(T,[[a,1.60,.052],[a,1.77,.052],[end-.045,1.93,.053],[end-.045,2.52,.053],[end-.045,2.64,.053]],.025,{low}));
  add(power,domesticLine(T,[[b,1.60,.052],[b,1.84,.052],[end+.052,2.03,.053],[end+.052,2.58,.053],[end+.052,2.64,.053]],.016,{low}));
  for(const yy of [2.12,2.46]){box(edge,end,yy,.045,.155,.037,.086);box(back,end,yy,.094,.124,.027,.014);}
  box(back,end,2.721,.053,.19,.174,.098);box(edge,end,2.721,.110,.154,.132,.035);
  for(let i=0;i<3;i++)box(sleeve,end,2.685+i*.032,.136,.105,.012,.018);
  indicators.push({d,position:new T.Vector3(0,1.236,.091).applyMatrix4(transform),rotation:f.yaw});
 }
 for(const [material,items] of parts){
  const g=merge(items);items.forEach(q=>q.dispose());geometries.push(g);root.add(new T.Mesh(g,material));
 }
 const lamp=new T.BoxGeometry(.223,.018,.018);geometries.push(lamp);
 const states=new T.InstancedMesh(lamp,light,indicators.length);root.add(states);
 let last='';
 const colors=[new T.Color(0xf4799b),new T.Color(0xffbb60),new T.Color(0x78edba)];
 function update(){
  const phase=indicators.map(({d})=>d.open>.985?2:d.open>.015||d.hold>0?1:0).join('');
  if(phase===last)return;last=phase;
  indicators.forEach((it,i)=>states.setColorAt(i,colors[Number(phase[i])]));
  if(states.instanceColor)states.instanceColor.needsUpdate=true;
 }
 indicators.forEach(({position,rotation},i)=>{
  dummy.position.copy(position);dummy.rotation.y=rotation;dummy.updateMatrix();states.setMatrixAt(i,dummy.matrix);
 });
 states.instanceMatrix.needsUpdate=true;update();
 return{root,update,snapshot:()=>({panels:indicators.length,pipeRuns:indicators.length*2,phases:last,
  triangles:geometries.slice(0,-1).reduce((n,g)=>n+g.attributes.position.count/3,0)+12*indicators.length,draws:root.children.length}),
  dispose(){disposed=true;root.removeFromParent();states.dispose();materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());}};
}
