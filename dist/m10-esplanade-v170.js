import {Assembly,bevelBox,matrix} from './geo.js';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';

export const BASIN=Object.freeze({x:0,y:0,z:33,hx:5,hz:5,height:.75});
export const VIGIE_KIOSK=Object.freeze({x:26,y:0,z:54,hx:1.10,hz:1.10,height:2.60});
export const TERRACE_BAYS=Object.freeze(Array.from({length:9},(_,i)=>Object.freeze({x:30,y:0,z:16+i*4})));
export const replKiosk=o=>o.kind==='kiosk'&&o.x===VIGIE_KIOSK.x&&o.y===0&&o.z===54;
const strips=Object.freeze([[-8.75,8.75,38.50,57.70],[-10.4,-5.24,28.10,38.44],[5.24,10.4,26.50,38.44],[-8.75,8.75,23.18,27.64],[8.89,24.30,54.94,58.21],[21.4,26.46,47.91,52.74]].map(Object.freeze));
export const ESPLANADE_DRAINS=Object.freeze([[-6.84,41.53,2.50],[7.95,41.41,2.50],[10.61,35.35,1.77],[-10.52,31.04,1.77],[16.36,57.76,2.15],[22.64,49.94,1.60]].map(Object.freeze));
const fixtures=Object.freeze([[-12,46,2.2,.6],[12,46,2.2,.6],[-18,52,.9,.9],[18,52,.9,.9],[-8,18.5,.9,.9],[8,18.5,.9,.9],[-22,37,2.2,.6],[22,37,2.2,.6],[-12,21,2.2,.6],[12,21,2.2,.6],[-20,28,.9,.9],[20,28,.9,.9],[26,54,1.10,1.10],[26,52.88,.5,.5],[30,52,.32,.32]]);
const inRect=(x,z,c,a,b)=>Math.abs(x-c[0])<a&&Math.abs(z-c[1])<b;
const clear=(x,z)=>!inRect(x,z,[0,33],5.17,5.17)&&!fixtures.some(f=>inRect(x,z,f,f[2]+.12,f[3]+.12))&&!ESPLANADE_DRAINS.some(f=>inRect(x,z,f,.19,f[2]/2+.10));
export function esplanadeSeamSegments(){
 const out=[];
 function carry(x,z,xx,zz){
  const n=Math.ceil(Math.hypot(xx-x,zz-z)/.105),dx=(xx-x)/n,dz=(zz-z)/n;let start=-1;
  for(let i=0;i<=n;i++){
   const good=clear(x+i*dx,z+i*dz);
   if(good&&start===-1)start=i;
   if((!good||i===n)&&start>=0){
    const end=good?i:i-1;
    if(end>start+1)out.push([x+start*dx,z+start*dz,x+end*dx,z+end*dz]);
    start=-1;
   }
  }
 }
 for(const [x0,x1,z0,z1] of strips){
  const n=Math.max(2,Math.round((z1-z0)/3.2));
  for(let row=0;row<=n;row++){
   const z=z0+(z1-z0)*row/n;carry(x0,z,x1,z);
   if(row===n)continue;
   const shift=row%2?1.39:0,zz=z0+(z1-z0)*(row+1)/n;
   for(let x=x0;x<=x1+.001;x+=2.99){const u=Math.min(x1,x+shift);carry(u,z,u,zz);}
  }
 }
 return out;
}

export function attachEsplanadeRefit(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / esplanade · bassin, dalles et borne';root.add(group);
 const options={low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL(name.startsWith('bassin-fontaine-helix-n10')?'./assets/m10/refit170/'+name+'.glb.gz?v=170':'./assets/m10/refit171/'+name+'.glb.gz?v=171',import.meta.url),
  castShadow:m=>!m.transparent&&/ardois|basalt|dalle|pierre|corps|acier|soutien/i.test(m.name)
 };
 const kit=createM08BlenderRefit(T,group,{...options,mountOrigin:BASIN});
 const station=createM08BlenderRefit(T,group,{...options,mountOrigin:VIGIE_KIOSK});
 const facade=createM08BlenderRefit(T,group,options);
 const id='Bassin HELIX',prior='Bassin HELIX / précédent',key='Borne HELIX / arceaux',terraceId='Soutènement de la terrasse HELIX';
 let disposed=false;
 const holder=new T.Group();holder.name='HELIX / repli de la borne';holder.userData.keepDynamic=true;group.add(holder);
 const ready=Promise.all([
  kit.set(id,{standard:'bassin-diffusion-helix-n10',compact:'bassin-diffusion-helix-n10-compact',limit:800_000}).then(()=>{
   if(!disposed&&!kit.stats()[id]?.loaded)return kit.set(prior,{standard:'bassin-fontaine-helix-n10',compact:'bassin-fontaine-helix-n10-compact',limit:750_000});
  }),
  station.set(key,{standard:'borne-surveillance-helix-n10',compact:'borne-surveillance-helix-n10-compact',limit:500_000}).then(()=>{
   if(!disposed&&station.stats()[key]?.loaded){
    holder.visible=false;
    for(const o of holder.children){if(o.geometry){o.geometry.dispose();geometries.delete(o.geometry);}}
    holder.clear();
   }
  }),
  facade.set(terraceId,{standard:'soutenement-helix-n10',compact:'soutenement-helix-n10-compact',placements:TERRACE_BAYS,limit:500_000})
 ]);
 const materials=[],geometries=new Set();
 const mat=(name,color,metal,rough)=>{const m=new T.MeshStandardMaterial({name,color,metalness:metal,roughness:rough,envMap:metal>.33?(env??null):null});materials.push(m);return m;};
 const concrete=mat('HELIX / socle de béton gris',0x727c83,.10,.83);
 const blued=mat('HELIX / acier bleui thermolaqué',0x495867,.62,.56);
 const cover=mat('HELIX / renfort galvanisé',0x8c999d,.70,.41);
 const seal=mat('HELIX / joints et interstices',0x333943,.20,.79);
 const shallow=mat('HELIX / fonte patinée',0x4a535b,.48,.66);
 const display=mat('HELIX / verre blindé',0x25616c,.52,.35);
 const lamp=mat('HELIX / témoin opale',0x589ea9,.22,.59);
 const body=new Assembly(),unit=new T.BoxGeometry(1,1,1);
 function shape(m,x,y,z,w,h,d,r=0){
  const g=r>0?bevelBox(w,h,d,r,1):unit;
  body.add(g,m,r>0?matrix([x,y,z]):matrix([x,y,z],[0,0,0],[w,h,d]),false);
  if(r>0)g.dispose();
 }
 // Kiosk structure stays inside the authored fixture; the existing powered
 // panel is at z=52.88, along the front face of the frame. Keep the centre free.
 shape(concrete,26,.101,54,2.12,.202,2.12,.035);
 shape(blued,26,1.227,54,1.85,2.147,2.08,.039);
 for(const x of [25.035,26.965]){
  shape(cover,x,1.291,54,.145,2.265,2.096,.020);
  shape(seal,x,1.294,52.946,.069,2.102,.042);
  for(const yy of [.27,2.394])shape(cover,x,yy,52.933,.102,.069,.056);
 }
 shape(cover,26,2.404,53.991,2.145,.147,2.136,.032);
 shape(blued,26,2.524,54.01,2.092,.108,2.119,.031);
 shape(seal,26,.533,52.927,1.48,.473,.043,.018);
 for(let i=0;i<5;i++)shape(shallow,26,.381+i*.070,52.909,1.38,.028,.018);
 shape(seal,26,1.936,52.94,1.61,.620,.063,.029);
 shape(display,26,1.936,52.903,1.44,.489,.011,.014);
 for(const x of [25.48,25.79,26.13])shape(lamp,x,1.924,52.900,.14,.012,.018);
 shape(cover,26,1.326,52.947,.58,.49,.040,.016);
 for(const x of [25.319,26.669]){
  shape(seal,x,1.443,55.050,.27,1.431,.034,.014);
  shape(cover,x,1.438,55.073,.052,.273,.022);
 }
 for(const {geometry} of body.items)geometries.add(geometry);
 for(const mesh of body.build(holder)){mesh.receiveShadow=true;mesh.castShadow=!low;geometries.add(mesh.geometry);}
 for(const {geometry} of body.items){geometry.dispose();geometries.delete(geometry);}
 unit.dispose();
 const by=new Map();
 function tile(m,x,z,w,d,y,angle=0){
  let a=by.get(m);if(!a){a={p:[],i:[]};by.set(m,a);}
  const c=Math.cos(angle),s=Math.sin(angle),n=a.p.length/3;
  for(const [u,v] of [[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2]])a.p.push(x+c*u-s*v,y,z+s*u+c*v);
  a.i.push(n,n+1,n+2,n+2,n+1,n+3);
 }
 const segments=esplanadeSeamSegments();
 for(const [x,z,xx,zz] of segments){
  const a=Math.atan2(zz-z,xx-x),len=Math.hypot(xx-x,zz-z);tile(seal,(x+xx)/2,(z+zz)/2,len,.026,.008,a);
  if(!low)tile(shallow,(x+xx)/2-.025*Math.sin(a),(z+zz)/2+.025*Math.cos(a),len,.014,.009,a);
 }
 for(const [x,z,w] of ESPLANADE_DRAINS){
  tile(seal,x,z,.336,w,.011);
  for(const side of [-1,1])tile(cover,x+side*.151,z,.026,w,.014);
  const c=Math.floor(w/.108);
  for(let j=0;j<c;j++)tile(shallow,x,z+(j-(c-1)*.5)*.108,.247,.043,.013);
 }
 for(const [m,o] of by){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setIndex(o.i);g.computeVertexNormals();
  const mesh=new T.Mesh(g,m);mesh.name='HELIX / joints affleurants';mesh.receiveShadow=true;group.add(mesh);geometries.add(g);
 }
 return {ready,stats:()=>({bassin:kit.stats()[id]?.loaded?kit.stats()[id]:kit.stats()[prior]??{loaded:false},borne:station.stats()[key]??{loaded:false},terrace:facade.stats()[terraceId]??{loaded:false},segments:segments.length,drains:ESPLANADE_DRAINS.length,kiosk:true,
    jointsTriangles:[...by.values()].reduce((s,b)=>s+b.i.length/3,0)}),
  surface(src){if(!src)return;
   concrete.map=src.map;concrete.normalMap=src.normalMap;concrete.roughnessMap=src.roughnessMap;concrete.normalScale.set(.27,.27);concrete.needsUpdate=true;
   // Normal texture already available for the mineral surfaces. Share it on
   // the sculpted stone parts, not the emissive screen, seals or brushed metal.
   for(const g of [facade.handle(terraceId)?.root,station.handle(key)?.root]){
    g?.traverse(o=>{const m=o.material;if(!m||!/béton|pierre|minérale/i.test(m.name))return;
     m.normalMap=src.normalMap;m.roughnessMap=src.roughnessMap;m.normalScale?.set(.30,.30);m.needsUpdate=true;});
   }
  },
  dispose(){disposed=true;kit.dispose();station.dispose();facade.dispose();group.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}
 };
}
