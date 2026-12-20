import {Assembly,matrix} from './geo.js';
import {REFUGE_ROOMS} from './aegis-refuge-layout.js';

export const AEGIS_SKY='./assets/cc0-aegis-env/vesper-belfast.webp';
const asset='./assets/cc0-aegis-env/';
export function refugeSkyVisible(position,view){
 if(view==='overview'||view==='drone')return true;
 if(!position)return false;
 const {x,z,elevation}=position;
 return elevation>-.8&&Math.abs(x)<27&&z>12.2&&z<17.01
   ||Math.abs(elevation+4.6)<.78&&x>-9&&x<10.5&&z>24&&z<36.8;
}
function dresser(T,{name,materials,low}){
 const root=new T.Group();root.name=name;
 const a=new Assembly(),unit=new T.BoxGeometry(1,1,1);
 let pieces=0;
 const box=(m,x,y,z,w,h,d,rot)=>{a.add(unit,m,matrix([x,y,z],rot,[w,h,d]),false);pieces++;};
 const rod=(m,a0,b,r)=>{a.limb(m,a0,b,r,r,false);pieces++;};
 // A closed sheet-metal section, swept across the bay. One flat-shaded
 // profile replaces a stack of intersecting blocks and cylindrical struts.
 const fold=(m,x,z,width,profile)=>{
  const shape=new T.Shape();
  for(let i=0;i<profile.length;i++){
   const [y,d]=profile[i];shape[i?'lineTo':'moveTo'](-d,y);
  }
  shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false,steps:1});
  a.add(g,m,matrix([x-width*.5,0,z],[0,Math.PI*.5,0]),false);g.dispose();pieces++;
 };
 function finish(){
  a.build(root);
  for(const g of new Set(a.items.map(i=>i.geometry)))g.dispose();
  a.items.length=0;
  let disposed=false;
  return {root,stats:()=>({pieces,batches:a.meshes.length}),dispose(){
   if(disposed)return;disposed=true;root.removeFromParent();
   for(const o of a.meshes)o.geometry.dispose();
   for(const m of materials)m.dispose();
  }};
 }
 return {box,rod,fold,finish};
}
const positions=[
 [-36,-57,8.2,9.8,27,0],[-23,-74,8.0,8.1,29,1],[29,-62,9.2,8.7,30,1],
 [38,-76,10.5,11.1,32,2],[-9,-92,8.5,9.1,33,2],[13,-100,9.6,8.7,31,0],
 [45,-100,8.8,9,38,0],[-43,-104,9.4,8.3,36,1],
 ];
export function createVesperInfill(T,scene,{low=false}={}){
 const wall=new T.MeshStandardMaterial({color:0x68717d,roughness:.82,metalness:.10});
 const ribs=new T.MeshStandardMaterial({color:0x465059,roughness:.56,metalness:.36});
 const shadow=new T.MeshStandardMaterial({color:0x303b49,roughness:.62,metalness:.40});
 const colors=[0xffba82,0x88cce4,0xe68ab6].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.51}));
 const {box,rod,finish}=dresser(T,{name:'Vesper / immeubles intermédiaires',materials:[wall,ribs,shadow,...colors],low});
 for(const [x,z,w,d,h,kind] of positions){
  const base=-15.3,t=base+h;
  box(wall,x,base+h/2,z,w,h,d);
  box(ribs,x,t+.18,z,w+.23,.36,d+.22);
  box(shadow,x,t+1.34,z,w*.45,2.4,d*.54);
  box(ribs,x,t+2.6,z,w*.52,.24,d*.61);
  for(let f=0;f<Math.floor(h/2.95)-1;f++){
   const y=base+2.46+f*2.88;
   box(ribs,x,y-.72,z+d*.52,w+.38,.17,.48);
   for(let j=-1;j<=1;j++){
    const xx=x+j*w*.29;
    box(shadow,xx,y,z+d*.507,w*.225,1.39,.115);
    if((j+f+kind)%3!==0)
     box(colors[(j+f+kind+3)%3],xx,y,z+d*.515,w*.161,.91,.053);
    if(!low||f%2===0)box(ribs,xx+w*.033,y,z+d*.523,.043,1.37,.054);
   }
  }
  for(const k of [-1,1]){
   const xx=x+k*w*.433;
   rod(ribs,[xx,base,z+d*.512],[xx,t+.48,z+d*.512],.068);
  }
  rod(ribs,[x,t+2.63,z],[x+.26,t+4.50,z],.05);
  box(colors[kind],x+.26,t+4.52,z,.13,.14,.12);
 }
 const kit=finish();scene.add(kit.root);
 return {...kit,stats:()=>({...kit.stats(),buildings:positions.length})};
}

export async function createAegisShell(T,materials,{low=false}={}){
 const casing=materials.get('Cadres anthracite').clone(),mortar=materials.get('Béton sombre').clone(),rib=materials.get('Acier patiné').clone();
 const clay=new T.MeshStandardMaterial({color:0x84736e,roughness:.73,metalness:.08});
 const glow=[0xf1ad78,0x7bb6bf,0xe3ab95].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.32,roughness:.49,metalness:.18}));
 const textures=[],loader=new T.TextureLoader(),cladding=mortar.clone();cladding.color.setHex(0x807b78);cladding.roughness=1;
 const promises=[['albedo','map',T.SRGBColorSpace],['rough','roughnessMap',T.NoColorSpace]];
 if(!low)promises.push(['normal','normalMap',T.NoColorSpace]);
 const ready=Promise.all(promises.map(async([key,slot,space])=>{
  try{const t=await loader.loadAsync(new URL(asset+'panneaux-'+key+'.webp',import.meta.url).href);
   t.colorSpace=space;t.anisotropy=low?2:4;textures.push(t);cladding[slot]=t;cladding.needsUpdate=true;
  }catch{}
 }));
 let annexBays=0,roofReturns=0,ceilingBays=0,courtyardDrains=0,ducts=0,haunches=0;
 const upper=dresser(T,{name:'AEGIS / façades du quartier et balcons techniques',materials:[casing,mortar,rib,clay,cladding,...glow],low});
 // The apartment is still exactly one private centre frontage; the wings are
 // public. All new architecture along the street is above head clearance.
 for(const [x,z,w,style] of [[-23.4,11.67,4.7,0],[-17.85,11.56,5.1,1],[-12.32,11.57,5,0],[-6.71,11.92,4.3,2],[6.71,11.92,4.3,2],[12.32,11.57,5,0],[17.85,11.56,5.1,1],[23.4,11.67,4.7,0]]){
  const {box,fold}=upper;
  // Inner skin, clipped upper shoulder and short rain lip silhouette. The
  // roofline keeps its original footprint and the three types read differently.
  fold(cladding,x,z,w,[[3.15,-.125],[4.67,-.125],[4.80,-.065],
   [4.78,.082],[4.58,.125],[3.29,.125]]);
  fold(casing,x,z,w+.22,[[4.68,-.144],[4.87,-.135],[4.88,.113],[4.80,.278],
   [4.72,.295],[4.74,.117],[4.68,.095]]);
  box(rib,x,3.17,z+.16,w+.135,.14,.42);
  // Narrow brushed drip edge on every bay, matching the upper housing,
  // Archives and forum fascia without flattening the different bay depths.
  fold(rib,x,z,w+.14,[[3.257,.346],[3.255,.382],[3.209,.382],[3.209,.357],[3.227,.351]]);

  for(let j=-1;j<=1;j++){
   const xx=x+j*w*.286;
   if(style!==2){
    box(casing,xx,3.98,z+.151,w*.22,1.13,.14);
    box(glow[(style+j+3)%3],xx,3.98,z+.237,w*.168,.84,.042);
    box(rib,xx,4.02,z+.267,w*.191,.040,.045);
    box(clay,xx,3.48,z+.294,w*.235,.07,.155,[.15,0,0]);
    for(const dir of [-1,1])box(rib,xx+dir*w*.095,4.03,z+.267,.046,1.09,.065);
   }else{
    box(clay,xx,4.12,z+.174,w*.188,1.09,.105);
    box(casing,xx,3.79,z+.24,w*.162,.393,.06);
    for(let b=0;b<4;b++)box(rib,xx,3.655+b*.09,z+.292,w*.166,.023,.052);
   }
   annexBays++;
  }
  const reach=[.72,.59,.46][style];
  // Continuous return slopes away from the façade, finishing in its own
  // drip fold. Deep webs extend back into the backing skin.
  fold(clay,x,z,w*.94,[[3.60,.097],[3.59,.23],[3.49,reach-.075],
   [3.47,reach],[3.387,reach],[3.40,reach-.07],[3.46,.20],[3.50,.097]]);
  for(const side of [-1,1]){
   const xx=x+side*w*.398;
   fold(rib,xx,z,.145,[[3.24,.104],[3.49,.104],[3.49,reach-.055],
    [3.42,reach-.055],[3.35,.27]]);
   haunches++;
  }
  fold(rib,x,z,w*.945,[[3.49,reach-.040],[3.49,reach+.019],[3.408,reach+.019],
   [3.395,reach-.013],[3.432,reach-.04]]);
  roofReturns++;
 }
 const lower=dresser(T,{name:'AEGIS / habillage des paliers techniques',materials:[],low});
 for(const entry of REFUGE_ROOMS){
  if(entry.id==='cour'){
   const [x0,z0,x1,z1]=entry.bounds;
   for(const side of [-1,1])for(let j=0;j<7;j++){
    const x=side<0?x0+.29:x1-.29,z=z0+1.01+j*1.72;
    lower.box(casing,x,entry.y+.012,z,.16,.012,.97);
    for(let i=0;i<5;i++)lower.box(rib,x,entry.y+.023,z-.37+i*.18,.137,.012,.038);
    courtyardDrains++;
   }
   continue;
  }
  const [x0,z0,x1,z1]=entry.bounds;
  const end=(entry.y===0||entry.id==='canteen'||entry.id==='lounge')?z1-.22:z0+.34;
  const y=entry.y+3.21,w=x1-x0,n=Math.max(2,Math.floor(w/2.74));
  for(let i=0;i<n;i++){
   const x=x0+(i+.5)*w/n;
   lower.box(casing,x,y,end,w/n*.72,.57,.126);
   lower.box(rib,x,y+.31,end,w/n*.79,.096,.184);
   lower.box(clay,x,y-.304,end,w/n*.74,.070,.19);
   for(let j=0;j<(low?3:5);j++)lower.box(rib,x,y-.18+j*.083,end+.074,w/n*.67,.023,.045);
   ceilingBays++;
  }
  if(entry.y<0&&entry.id!=='depart'){
   const zz=entry.id==='lounge'?z0+.34:z1-.25;
   lower.box(casing,(x0+x1)/2,entry.y+3.09,zz,w-.78,.20,.27);
   for(let j=1;j<=n;j++){
    const x=x0+j*w/(n+1);
    lower.box(rib,x,entry.y+3.07,zz+.05,.141,.32,.334);
    lower.box(clay,x+.23,entry.y+3.06,zz+.146,.19,.075,.025);
   }
   ducts++;
  }
 }
 const shell=upper.finish(),service=lower.finish();
 await ready;
 const stats=()=>({annexBays,roofReturns,haunches,upperTriangles:shell.root.children.reduce((sum,o)=>sum+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0),ceilingBays,courtyardDrains,ducts,pieces:shell.stats().pieces+service.stats().pieces,batches:shell.stats().batches+service.stats().batches,scanMaps:textures.length});
 return{upper:shell.root,lower:service.root,stats,dispose(){shell.dispose();service.dispose();for(const t of textures)t.dispose();}};
}
