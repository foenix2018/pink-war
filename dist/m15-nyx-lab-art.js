import {stationR2For} from './m15-materials-r2.js';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {NYX_LAB,NYX_PASSAGE,NYX_WALLS,NYX_COVER,NYX_DOOR} from './m15-nyx-lab-spec.js';
// Batches by finish, not by room volume, to keep the dedicated arena inexpensive on mobile.
export function createNyxLabArt(T,scene){
 const root=new T.Group();root.name='M15 · Laboratoire de rémanence / sas ouest';scene.add(root);
 const make=(color,metalness=.35,roughness=.69)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const mats={floor:make(0x282e39,.33,.79),dark:make(0x151c25),metal:make(0x637386,.67,.55),wall:make(0x394550),black:make(0x101521),vent:make(0x9ca8ac,.64,.59),
  hazard:make(0xaf8350,.32,.71),rose:lit(0x9b6fb1),blue:lit(0x74bdd4),warm:lit(0xffdea7)};
 const bins=new Map(),geometry=new T.BoxGeometry(1,1,1);
 function add(k,x,y,z,w,h,d,yaw=0){if(!bins.has(k))bins.set(k,[]);bins.get(k).push([x,y,z,w,h,d,yaw]);}
 const y=NYX_LAB.y;
 const technical=createTechnicalFloorKit(T,root,{low:true});
 const surface=technical.add('nyx-lab',{x1:NYX_LAB.minX,x2:NYX_LAB.maxX,z1:NYX_LAB.minZ,z2:NYX_LAB.maxZ},{y:y+.011,details:false});const r2=stationR2For(scene);r2?.floor(surface,'nyx-lab');r2?.bind(mats.wall,'paint',{metalness:.73,normal:.60,color:0x85969c});r2?.bind(mats.metal,'floor-steel',{metalness:.9,normal:.72,color:0xc1c6c7});
 for(const f of [NYX_LAB,NYX_PASSAGE]){
  const w=f.maxX-f.minX,d=f.maxZ-f.minZ;
  add('floor',f.x,y-.168,f.z,w,.32,d);
  add('dark',f.x,y+(f===NYX_LAB?7.04:4.08),f.z,w,.34,d);
 }
 for(let i=0;i<NYX_WALLS.length;i++){
  const [x,z,w,d]=NYX_WALLS[i],h=i<5?7.05:4.13,n=Math.ceil(Math.max(w,d)/3.2);
  add('wall',x,y+h/2,z,w,h,d);
  for(const height of [.21,h-.15])add('metal',x,y+height,z,w+.14,.22,d+.14);
  for(let j=0;j<n;j++){
   const k=(j+.5)/n-.5,px=x+(w>d?w*k:0),pz=z+(w>d?0:d*k);
   add('metal',px,y+h*.54,pz,w>d?.16:w+.16,h*.91,w>d?d+.16:.16);
   if(i<5&&j%2===0)add('blue',px,y+2.42,pz,w>d?.043:w+.18,1.30,w>d?d+.18:.043);
  }
 }
 for(const z of [-29,-22,-15,-8,-1]){
  add('metal',73,y+6.60,z,31.7,.32,.31);
  add('dark',73,y+6.35,z,30,.20,.46);
  add('warm',73,y+6.20,z,11,.10,.19);
  for(const x of [59.4,86.6]){
   add('metal',x,y+6.64,z,1.14,.36,1.03);
   add('black',x,y+6.76,z,1.64,.12,2.1);
  }
 }
 // The floor is laid as numbered service bays, with seams and accessible utility trenches at the edge.
 for(const z of [-29,-22,-15,-8,-1])for(const x of [65.3,73,80.7]){
  add('wall',x,y+.006,z,7.63,.012,6.93);
  for(const s of [-1,1])add('black',x+s*3.65,y+.010,z,.075,.008,6.86);
 }
 for(const x of [60.2,85.6]){
  add('black',x,y+.043,-15,1.25,.044,34);
  for(let z=-30;z<=1;z+=.91)add('vent',x,y+.075,z,1.19,.022,.037);
 }
 for(const z of [-30,-24,-18,-12,-6,0])for(const x of [63,83]){
  add('hazard',x,y+.012,z,.052,.010,4.2);
 }
 for(const [x,z] of NYX_COVER){
  add('metal',x,y+.52,z,3.10,1.04,1.1);add('dark',x,y+.25,z+.61,2.87,.31,.16);
  add('dark',x,y+.942,z,3.10,.12,1.21);add('vent',x,y+1.044,z,2.95,.104,1.22);
  for(const s of [-1,1]){add('black',x+s*1.50,y+.48,z,.13,.82,1.13);add('hazard',x+s*1.20,y+.75,z+.561,.19,.075,.031);}
  for(const u of [-.78,0,.78])add('blue',x+u,y+.71,z+.576,.47,.036,.027);
 }
 for(const x of [90,92,94,96]){
  add('metal',x,y+3.46,-7,.16,.29,5.25);
  add('warm',x,y+3.28,-7,.071,.085,3.77);
 }
 add('dark',93,y+4.03,-7,1.3,.40,5.9);
 for(const z of [-9.52,-4.48]){
  add('metal',93,y+2.02,z,.80,3.9,.26);add('rose',93.43,y+2.06,z,.044,1.46,.11);
 }
 const marker=new T.Mesh(geometry,mats.hazard);marker.position.set(93,y+.062,-7);marker.scale.set(1.02,.049,5.17);root.add(marker);
 const temp=new T.Object3D();
 for(const [key,items] of bins){
  const batch=new T.InstancedMesh(geometry,mats[key],items.length);batch.name='NYX lab · '+key;
  for(let i=0;i<items.length;i++){
   const [x,yy,z,w,h,d,a]=items[i];temp.position.set(x,yy,z);temp.rotation.set(0,a,0);temp.scale.set(w,h,d);temp.updateMatrix();batch.setMatrixAt(i,temp.matrix);
  }
  batch.computeBoundingSphere();batch.receiveShadow=key==='floor'||key==='wall';root.add(batch);
 }
 const sign=document.createElement('canvas');sign.width=512;sign.height=128;
 const ink=sign.getContext('2d');
 ink.fillStyle='#111723';ink.fillRect(0,0,512,128);ink.fillStyle='#84bdd1';ink.fillRect(11,10,5,109);
 ink.fillStyle='#d5e0e6';ink.font='bold 34px monospace';ink.fillText('SAS DE QUARANTAINE',31,53);
 ink.fillStyle='#ad92c5';ink.font='21px monospace';ink.fillText('ANNEXE 03 / NYX-9',32,88);
 const print=new T.CanvasTexture(sign);print.colorSpace=T.SRGBColorSpace;
 const plaque=new T.Mesh(new T.PlaneGeometry(3.35,.84),new T.MeshBasicMaterial({map:print,toneMapped:false}));
 plaque.position.set(96.956,y+3.89,-7);plaque.rotation.y=Math.PI/2;root.add(plaque);
 const panels=[-1,1].map(s=>{
  const panel=new T.Group();root.add(panel);
  const piece=(mat,x,yy,z,w,h,d)=>{const a=new T.Mesh(geometry,mats[mat]);a.position.set(x,yy,z);a.scale.set(w,h,d);panel.add(a);};
  piece('metal',0,2.08,0,.37,4.15,2.63);piece('black',.207,2.13,0,.046,3.63,2.30);
  for(let j=0;j<5;j++)piece('metal',.235,.71+j*.53,0,.059,.091,2.28);
  piece('hazard',.244,1.58,-s*.98,.086,.14,.27);piece('rose',.247,3.49,-s*.89,.084,.085,.29);
  return panel;
 });
 // Door panels retract vertically into a plausible drive hood; the collision is independent of animation.
 let opening=0;
 return {update(gate,dt=0){
  const step=Math.max(0,dt)*1.6,target=gate?.open?1:0;
  opening+=Math.sign(target-opening)*Math.min(step,Math.abs(target-opening));
  panels.forEach((p,i)=>{p.position.set(NYX_DOOR.x,NYX_DOOR.y+4.12*opening,NYX_DOOR.z+(i?1:-1)*1.322);p.scale.y=1-opening;p.visible=opening<.999;});
 }};
}
