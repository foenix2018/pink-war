import {gunzipSync} from './vendor/fflate.module.js';
import {ROOMS} from './ligne9-layout.js';
const kinds=new Set(['booth','cabinet','cot','table','bench','crates','barrier','header-pipe','pillar','bollard','parapet','scaffold']);
export const phase2Prop=o=>kinds.has(o.kind)&&!(o.kind==='crates'&&[[11,-51],[-66,46],[-68,27]].some(([x,z])=>o.x===x&&o.z===z))&&!String(o.id||'').startsWith('s5-')&&![['cabinet',24.6,-63],['cabinet',21,-64.6],['cot',7,-40.4],['cot',11,-40.4],['table',11,-32]].some(([k,x,z])=>o.kind===k&&o.x===x&&o.z===z);
export function installM05Phase2(T,root,M,doors,{low=false,fallbacks=[],expectedProps=[]}={}){
 const group=new T.Group();group.name='M05 / surfaces et équipements Blender';root.add(group);
 const palette={},jobs=[],loader=new T.TextureLoader(),reports={files:0,triangles:0,vertices:0,bytes:0,props:0,doorLeaves:0,errors:[],active:false};
 for(const role of ['floor-ceramic','floor-concrete','floor-metal','ceiling-ceramic','ceiling-metal','ceiling-concrete']){
  const metal=role.endsWith('metal'),floor=role.startsWith('floor');
  const m=new T.MeshStandardMaterial({color:floor?0xb6c1be:0xffffff,roughness:floor?.69:.79,metalness:metal?.60:.03,side:T.DoubleSide});
  for(const [suffix,slot]of [['base','map'],['normal','normalMap'],['rough','roughnessMap']])jobs.push(new Promise(resolve=>loader.load('./assets/m05-architecture-p2'+(low?'-compact':'')+'/'+role+'-'+suffix+'.png',t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=low?2:6;if(slot==='map')t.colorSpace=T.SRGBColorSpace;if(slot==='normalMap')m.normalScale.set(.52,.52);m[slot]=t;m.needsUpdate=true;resolve()},undefined,()=>{reports.errors.push(role+'-'+suffix);resolve()})));
  palette[role]=m;
 }
 const directory='./assets/m05-architecture-p2'+(low?'-compact':'')+'/';const sectors=new Map(),doorNodes=[];
 function meshFor(role,[p,n,uv]){
  const m=palette[role]||M[role];if(!m){reports.errors.push('mat '+role);return null;}
  if(!p.length)return null;
  let v=[],nn=[],u=[],ix=[],seen=new Map();
  for(let i=0;i<p.length/3;i++){
   let a=i*3,b=i*2,key=p.slice(a,a+3).concat(n.slice(a,a+3),uv.slice(b,b+2)).join('|'),j=seen.get(key);
   if(j===undefined){j=v.length/3;seen.set(key,j);v.push(...p.slice(a,a+3));nn.push(...n.slice(a,a+3));u.push(...uv.slice(b,b+2));}
   ix.push(j);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nn,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,m);mesh.receiveShadow=true;mesh.castShadow=false;reports.triangles+=ix.length/3;reports.vertices+=v.length/3;return mesh;
 }
 const ready=(async()=>{
  try{
   const r=await fetch(directory+'manifest.json');if(!r.ok)throw Error('manifest '+r.status);const manifest=await r.json();
   const key=a=>a.join('|');if(new Set(manifest.props.map(key)).size!==new Set(expectedProps.map(key)).size||expectedProps.some(a=>!manifest.props.some(b=>key(a)===key(b))))throw Error('placement des équipements modifié; repli conservé');
   reports.props=manifest.props.length;
   await Promise.all([...jobs,...manifest.files.map(async name=>{
    try{const res=await fetch(directory+name+'.json.gz');if(!res.ok)throw Error(res.status);const raw=new Uint8Array(await res.arrayBuffer());reports.bytes+=raw.length;const data=JSON.parse(new TextDecoder().decode(raw[0]===31?gunzipSync(raw):raw)),g=new T.Group();g.name='Blender / '+name;
     for(const [role,a]of Object.entries(data)){const mesh=meshFor(role,a);if(mesh)g.add(mesh)}
     if(name.startsWith('door-')){
      const id=name.slice(5),model=doors.get(id)?.model;
      if(!model){reports.errors.push('porte '+id);return}
      for(const [i,leaf]of model.leaves.entries()){
       const node=i?g.clone(true):g;node.visible=false;leaf.root.add(node);doorNodes.push(node);reports.doorLeaves++;
      }
     }else{
      const id=name.replace(/^(surface|prop|machine)-/,'');let sec=sectors.get(id);if(!sec){sec=new T.Group();sec.name='N05 / phase 2 / '+id;group.add(sec);sec.visible=false;sectors.set(id,sec)}sec.add(g);
     }reports.files++;
    }catch(error){reports.errors.push(name+': '+error.message)}
   })]);
   if(!reports.errors.length&&reports.files===manifest.files.length){reports.active=true;for(const old of fallbacks)old.visible=false;for(const node of doorNodes)node.visible=true}
   else{group.visible=false;console.warn('N05 phase 2: repli intact',reports.errors)}
  }catch(error){reports.errors.push(error.message);group.visible=false;console.warn('N05 phase 2: repli intact',reports.errors)}
 })();
 const near=(r,x,z)=>Math.hypot(Math.max(r.x1-x,0,x-r.x2),Math.max(r.z1-z,0,z-r.z2))<(low?13:24);
 return {ready,reports,update(eye,player){if(!reports.active)return;for(const [id,g]of sectors){const r=ROOMS.find(r=>r.id===id);g.visible=!!r&&(near(r,eye.x,eye.z)||near(r,player.x,player.z))}}};
}
