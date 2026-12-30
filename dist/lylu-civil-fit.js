// LYLU civil : progression à la salle de sport.
// Depuis la V9, la carrure est modélisée dans Blender (tools/blender/lylu_visage/corps9.py : anatomie musclée,
// t-shirt neuf coupé dessus). Ce module n'ajuste plus les vêtements au chargement ; il ajoute seulement les volumes
// d'entraînement. Un seul champ de déplacement pour la peau et les tissus : les couches ne peuvent pas se croiser.
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const bell=(a,peak,b,x)=>smooth(a,peak,x)*(1-smooth(peak,b,x));
// Modèles d'après planche (lylu-civil-v11, ghju-civil-v6) : une géométrie par matière. Le champ est le même pour toutes, et les
// hauteurs sont ramenées à celles du corps de réglage par la hauteur du cou.
const classOf=name=>/^(Oversized tee|Tee rib|Cargo joggers|Jogger rib|Skin|Track jacket|Cotton tee)$/.test(name)?1:0,NECK=1.556;
// Dos du t-shirt à hauteur d'omoplates sur le modèle qui a servi à régler le râtelier d'armes (V7).
const RACK_BACK=-.1335,BLADE=1.32;

export function hasLyluCivilGarments(root){
 let found=false;root.traverse(o=>{if(o.isSkinnedMesh&&o.material?.name==='Oversized tee')found=true;});return found;
}

function joints(T,mesh){
 const out=new Map(),{bones,boneInverses}=mesh.skeleton;
 bones.forEach((b,i)=>{if(!out.has(b.name))out.set(b.name,{index:i,at:new T.Vector3().setFromMatrixPosition(boneInverses[i].clone().invert())});});
 return out;
}

function build(T,meshes,force=1){
 const mesh=meshes[0],{position,skinIndex,skinWeight}=mesh.geometry.attributes,count=position.count;
 const J=joints(T,mesh),need=['Pelvis','Chest','Neck','Head',...['L','R'].flatMap(s=>['UpperArm_','ForeArm_','Hand_','Thigh_','Shin_','Foot_'].map(n=>n+s))];
 if(need.some(n=>!J.has(n)))return null;
 const k0=NECK/J.get('Neck').at.y,ky=Math.abs(k0-1)<.005?1:k0;
 const kind=new Uint8Array(count),tee=new Uint8Array(count);
 for(const m of meshes){
  if(!classOf(m.material.name))continue;const index=m.geometry.index,cloth=/tee|jacket/i.test(m.material.name);
  for(let n=0;n<(index?.count??count);n++){const i=index?index.getX(n):n;kind[i]=1;if(cloth)tee[i]=1;}
 }
 const family=new Map(),tag=(name,f)=>{const j=J.get(name);if(j)family.set(j.index,f);};
 const FAMS=['arm','fore','thigh','shin'],NAMES=['UpperArm_','ForeArm_','Thigh_','Shin_'],ENDS=['ForeArm_','Hand_','Shin_','Foot_'];
 const limb=(a,b)=>{const A=J.get(a).at,u=J.get(b).at.clone().sub(A),L=u.length();return {A,u:u.divideScalar(L),L};},axes={};
 for(const s of ['L','R'])NAMES.forEach((n,k)=>{tag(n+s,FAMS[k]+s);axes[FAMS[k]+s]=limb(n+s,ENDS[k]+s);});
 // Mains et doigts : jamais déformés, même quand la pose de repos les amène à hauteur de poitrine.
 for(const [name,j] of J)if(/^(Hand_|LeftHand|RightHand)/.test(name))family.set(j.index,'hand');
 tag('Neck','neck');tag('Head','head');axes.neck=limb('Neck','Head');
 const inverse=mesh.bindMatrixInverse.clone(),v=new T.Vector3(),r=new T.Vector3(),d=new T.Vector3(),L=new T.Matrix3().setFromMatrix4(inverse);
 const indices=[],D=[];let blade=0;
 for(let i=0;i<count;i++){
  if(!kind[i])continue;
  v.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix);
  const x=v.x*ky,y=v.y*ky,z=v.z*ky,share={};let limbs=0;
  for(let k=0;k<4;k++){const f=family.get(skinIndex.getComponent(i,k));if(f){const w=skinWeight.getComponent(i,k);share[f]=(share[f]||0)+w;limbs+=w;}}
  if(tee[i]&&Math.abs(y-BLADE)<.012&&Math.abs(x)<.14)blade=Math.min(blade,v.z);
  d.set(0,0,0);
  const torso=Math.max(0,1-limbs);
  if(torso>0){
   // Dorsaux, pectoraux et trapèzes ; la taille ne bouge presque pas.
   const chest=bell(1.08,1.36,1.52,y);
   d.x+=torso*Math.sign(x)*.015*chest*smooth(.03,.15,Math.abs(x));
   d.z+=torso*(z>0?.008*bell(1.22,1.37,1.48,y):-.008*chest)*smooth(0,.07,Math.abs(z));
   d.y+=torso*.008*bell(.04,.11,.19,Math.abs(x))*bell(1.43,1.51,1.60,y);
   d.divideScalar(ky);
  }
  for(const f in share){
   const ax=axes[f];if(!ax)continue;
   r.copy(v).sub(ax.A);const along=r.dot(ax.u),t=along/ax.L;r.addScaledVector(ax.u,-along);
   const k=f.startsWith('arm')?.11*smooth(-.35,.15,t)*(1-.7*smooth(.6,1.02,t)):f.startsWith('fore')?.10*bell(-.05,.28,.92,t):
    f.startsWith('thigh')?.05*bell(-.08,.35,.95,t):f.startsWith('shin')?.05*bell(-.02,.25,.70,t):.08*(1-smooth(.05,.5,t));
   d.addScaledVector(r,k*share[f]);
  }
  d.multiplyScalar(force);if(d.lengthSq()<1e-12)continue;
  d.applyMatrix3(L);indices.push(i);D.push(d.x,d.y,d.z);
 }
 return {base:position,indices:Uint32Array.from(indices),grow:Float32Array.from(D),back:{rest:blade,training:-.008*force/ky*bell(1.08,1.36,1.52,BLADE)}};
}

// Smooth normals after training: the relief of the added volumes has to catch the light.
// The change of the welded face normal is added to the authored one, so seams and hems keep their shading.
function normalUpdater(list,source,indices){
 const normal=list[0].geometry.attributes.normal;if(!normal)return null;
 const count=source.count,moved=new Uint8Array(count);for(const i of indices)moved[i]=1;
 const weld=new Uint32Array(count),seen=new Map();
 for(let i=0;i<count;i++){const k=Math.round(source.getX(i)*2e4)+','+Math.round(source.getY(i)*2e4)+','+Math.round(source.getZ(i)*2e4),o=seen.get(k);if(o===undefined){seen.set(k,i);weld[i]=i;}else weld[i]=o;}
 const faces=[];
 for(const m of list){if(!classOf(m.material.name))continue;const x=m.geometry.index;if(!x)continue;for(let n=0;n<x.count;n+=3){const a=x.getX(n),b=x.getX(n+1),c=x.getX(n+2);if(moved[a]||moved[b]||moved[c])faces.push(a,b,c);}}
 const sum=P=>{
  const N=new Float32Array(count*3);
  for(let n=0;n<faces.length;n+=3){
   const [a,b,c]=[faces[n],faces[n+1],faces[n+2]],ax=P.getX(a),ay=P.getY(a),az=P.getZ(a),ux=P.getX(b)-ax,uy=P.getY(b)-ay,uz=P.getZ(b)-az,vx=P.getX(c)-ax,vy=P.getY(c)-ay,vz=P.getZ(c)-az;
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
   for(const v of [a,b,c]){const w=weld[v]*3;N[w]+=nx;N[w+1]+=ny;N[w+2]+=nz;}
  }
  for(let i=0;i<count;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l;}
  return N;
 };
 const before=sum(source),authored=normal.clone(),live=normal.clone();
 for(const m of list)m.geometry.setAttribute('normal',live);
 return position=>{
  const now=sum(position);
  for(const i of indices){const w=weld[i]*3,x=authored.getX(i)+now[w]-before[w],y=authored.getY(i)+now[w+1]-before[w+1],z=authored.getZ(i)+now[w+2]-before[w+2],l=Math.hypot(x,y,z)||1;live.setXYZ(i,x/l,y/l,z/l);}
  live.needsUpdate=true;
 };
}

/** Same interface as createAthleticShape: set(progress 0..1), snapshot(), dispose(). */
export function createLyluCivilShape(T,root,{force=1}={}){
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.heroAuthoring)meshes.push(o);});
 const groups=new Map();
 for(const m of meshes){const p=m.geometry.attributes.position;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(m);}
 const shapes=[];
 for(const [source,list] of groups){
  if(!list.some(m=>classOf(m.material.name)))continue;
  const shape=build(T,list,force);if(!shape)continue;
  shape.list=list;shape.source=source;shapes.push(shape);
 }
 let progress=0;
 // Copie et normales créées à la première séance seulement : au repos, le modèle Blender est affiché tel quel.
 function prepare(shape){
  shape.position=shape.source.clone();shape.position.setUsage(T.DynamicDrawUsage);
  for(const m of shape.list){m.geometry.setAttribute('position',shape.position);m.geometry.boundingBox=null;m.geometry.boundingSphere=null;}
  shape.relight=normalUpdater(shape.list,shape.source,shape.indices);
 }
 function set(next){
  const level=Math.min(1,Math.max(0,Number(next)||0));
  if(level===progress)return;progress=level;
  for(const shape of shapes){
   if(!shape.position)prepare(shape);
   const {base,indices,grow,position,relight}=shape;
   for(let j=0;j<indices.length;j++){
    const i=indices[j],k=j*3;
    position.setXYZ(i,base.getX(i)+grow[k]*level,base.getY(i)+grow[k+1]*level,base.getZ(i)+grow[k+2]*level);
   }
   position.needsUpdate=true;relight?.(position);
  }
 }
 // Gameplay faces -Z, so the bind-frame back (-Z) is +Z there: a flatter back brings the rack closer.
 const backShift=(level=progress)=>{const b=shapes.find(s=>s.back.rest<0)?.back;return b?-(b.rest+b.training*level-RACK_BACK):0;};
 return {set,backShift,fitted:shapes.length>0,snapshot:()=>({progress,vertices:shapes.reduce((n,s)=>n+s.indices.length,0),fitted:shapes.length>0}),dispose(){}};
}
