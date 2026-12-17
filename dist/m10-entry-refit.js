import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
export const HELIX_SHUTTLE=Object.freeze({x:-7,y:0,z:73});
export const ENTRY_BAYS=Object.freeze([[-16,-4],[4,16]].map(([x1,x2])=>Object.freeze({x1,x2,z:60,height:4.2})));
export const ENTRY_AVALOIRS=Object.freeze([[-11.8,64.4,2.52],[-12.6,77.8,2.15],[-5.48,62.76,1.10],[5.50,62.76,1.10],[12.32,64.85,2.30],[13.46,77.44,2.18]].map(Object.freeze));
export const ENTRY_SEAMS=Object.freeze([63.95,68.55,73.75,79.18,82.8]);
export function applyHelixDoorMotion(door,dt){
 if(door.open===door.target||!(dt>0))return 0;
 const next=door.open+(door.target-door.open)*(1-Math.exp(-dt*4));
 const open=door.open=Math.abs(door.target-next)<.0008?door.target:next;
 for(const {leaf,side} of door.leaves){leaf.position.x=side*(door.data.width/4+open*(door.data.width/2+.1));leaf.updateMatrix?.();}
 return door.leaves.length;
}
export function attachHelixEntry(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='HELIX / entrée de l’héliport';root.add(group);
 const options={
  low,env,fetchImpl,reuseGeometry:true,
  assetURL:name=>new URL(name.startsWith('transport-helix-n10')?'./assets/m10/refit166/'+name+'.glb.gz?v=166':'./assets/m10/refit172/'+name+'.glb.gz?v=172',import.meta.url),
  configureMaterial:m=>{if(m.transparent){m.depthWrite=false;m.forceSinglePass=true;m.envMap=env;m.envMapIntensity=.94;m.opacity=Math.min(.44,m.opacity);}},
  castShadow:m=>!m.transparent&&/coque|acier|chassis|structure|patin|carlingue|graphite|alu/i.test(m.name)
 };
 const kit=createM08BlenderRefit(T,group,{...options,mountOrigin:HELIX_SHUTTLE});
 const equipment=createM08BlenderRefit(T,group,options);
 const source='Transport de service HELIX / caréné',prior='Transport de service HELIX';
 const cargo='Fret HELIX / unités arrimées',scanner='Portiques de lecture HELIX';
 const stable=name=>({standard:name,compact:name+'-compact',limit:750_000});
 let disposed=false;
 const ready=Promise.all([
  kit.set(source,stable('transport-helix-carene-n10')).then(()=>{
   if(!disposed&&!kit.stats()[source]?.loaded)return kit.set(prior,stable('transport-helix-n10'));
  }),
  equipment.set(cargo,stable('fret-atelier-helix-n10')),
  equipment.set(scanner,{...stable('portique-capteur-helix-n10'),placements:[{x:-3.6,y:0,z:60,yaw:0,scale:[1,1,1]},{x:3.6,y:0,z:60,yaw:0,scale:[1,1,1]}]})
 ]);
 const parts=new Assembly(),owned=new Set();
 const mat=(name,color,metal,rough)=>new T.MeshStandardMaterial({name,color,metalness:metal,roughness:rough});
 const slab=mat('HELIX / béton des murs',0x747c80,.09,.87);
 const basalt=mat('HELIX / panneaux graphite',0x536270,.36,.74);
 const steel=mat('HELIX / acier brossé',0x647680,.68,.61);
 const dark=mat('HELIX / interstices et tôlerie',0x202c34,.43,.84);
 const pale=mat('HELIX / scellement élastomère',0x48515b,.04,.94);
 const nickel=mat('HELIX / grilles galvanisées',0x78858d,.65,.62);
 const mats=[slab,basalt,steel,dark,pale,nickel];
 let entryMeshTris=0,entryOldTris=0;
 function put(size,xyz,r,material,yaw=0){
  const [w,h,d]=size;
  const rr=Math.min(r,w*.25,h*.25),x=w*.5,y=h*.5;
  let g;
  if(r>=.043)g=bevelBox(...size,r,1); // only the two large concrete edge blocks
  else{
   // Stamped rail, panel or grille: 8-point section and planar face.
   // Do not tessellate every small screw and narrow folded sheet in a 3×3 grid.
   const sh=new T.Shape();
   const loop=[[-x+rr,-y],[x-rr,-y],[x,-y+rr],[x,y-rr],[x-rr,y],[-x+rr,y],[-x,y-rr],[-x,-y+rr]];
   sh.moveTo(...loop[0]);for(const q of loop.slice(1))sh.lineTo(...q);sh.closePath();
   g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,steps:1});g.translate(0,0,-d*.5);
  }
  entryOldTris+=108;entryMeshTris+=(g.index?.count??g.attributes.position.count)/3;
  parts.add(g,material,matrix(xyz,[0,yaw,0]),false);g.dispose();
 }
 function pipe(from,to,r,material){const g=limb(from,to,r,r,low?5:7);parts.add(g,material,matrix([0,0,0]),false);g.dispose();}
 const flat=new Map();
 function plate(k,x,z,w,d,y=.010,angle=0){
  let a=flat.get(k);if(!a){a={p:[],i:[]};flat.set(k,a);}
  const c=Math.cos(angle),s=Math.sin(angle),n=a.p.length/3;
  for(const [u,v] of [[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2]])a.p.push(x+c*u-s*v,y,z+s*u+c*v);
  a.i.push(n,n+1,n+2,n+2,n+1,n+3);
 }
 let panels=0,pipes=0,anchors=0,vents=0;
 for(const {x1,x2,z,height} of ENTRY_BAYS){
  const center=(x1+x2)/2,side=Math.sign(center);
  put([x2-x1,height,.296],[center,height/2,z],.05,slab);
  for(const face of [-1,1]){
   const fq=z+face*.178;
   put([11.77,.35,.088],[center,.255,fq],.032,dark);
   put([11.72,.091,.102],[center,.435,fq],.018,steel);
   put([11.70,.161,.106],[center,3.98,fq],.032,steel);
   // Actual hard stops at the outer bay edges; a dark gasket carries each
   // bracket into the wall instead of introducing a free-standing prop.
   for(const u of [-5.62,5.62]){
    const ax=center+u;
    put([.263,3.54,.102],[ax,2.079,fq+face*.042],.027,basalt);
    for(const y of [.57,3.69]){
     put([.294,.158,.146],[ax,y,fq+face*.070],.021,steel);
     if(!low)for(const dz of [-.079,.079])put([.041,.051,.030],[ax+dz,y,fq+face*.143],.008,dark);
    }
    anchors++;
   }
   const blocks=[[-4.55,2.50],[-1.88,2.62],[.98,2.96],[3.99,2.88]];
   for(let j=0;j<blocks.length;j++){
    const [u,w]=blocks[j],x=center+u;
    put([w,2.88,.065],[x,2.08,fq],.041,j%3===0?slab:basalt);panels++;
    for(const a of [-1,1]){
     put([.039,2.76,.045],[x+a*(w*.5-.09),2.079,fq+face*.035],.007,dark);
     put([.078,.101,.054],[x+a*(w*.5-.17),.79,fq+face*.038],.010,steel);
    }
   }
   for(const u of [-4.06,2.0]){
    const x=center+u,zz=fq+face*.044;vents++;
    put([1.54,.59,.071],[x,.96,zz],.034,dark);
    put([1.412,.508,.042],[x,.96,zz+face*.034],.013,steel);
    for(let i=0;i<5;i++){
     put([1.31,.031,.034],[x,.77+i*.093,zz+face*.052],.006,dark);
    }
   }
   const x0=side*5.58,x1=side*13.8,zz=fq+face*.085;
   for(const h of [2.83,3.025]){
    pipe([x0,h,zz],[x1,h,zz],.035,steel);pipes++;
    for(const xx of [x0,side*8.15,side*11.05,x1])put([.165,.129,.143],[xx,h,zz-face*.038],.014,dark);
   }
   put([.68,.64,.18],[x1,2.92,zz-face*.018],.051,basalt);
   put([.52,.47,.031],[x1,2.92,zz+face*.080],.022,dark);
   for(const y of [2.755,3.08])put([.32,.031,.043],[x1,y,zz+face*.094],.006,steel);
  }
 }
 // Expansion joints and drainage stay inside the pad and outside the authored
 // vehicle, cargo and reader footprints. No extra collision is introduced.
 const clear=(x,z)=>Math.abs(x)<15.8&&z>60.25&&z<83.8&&!(x>-10.4&&x<-3.6&&z>67.2&&z<78.8)&&!(x>7.5&&x<11.2&&z>67.32&&z<71.3)&&!ENTRY_AVALOIRS.some(([a,b,w])=>Math.abs(a-x)<w/2+.09&&Math.abs(b-z)<.34)&&!(Math.abs(x)<3.15&&z<62.3);
 const line=(x,z,xx,zz)=>{
  const length=Math.hypot(xx-x,zz-z),n=Math.ceil(length/.16),dx=(xx-x)/n,dz=(zz-z)/n;let start=-1;
  for(let i=0;i<=n;i++){const yes=clear(x+i*dx,z+i*dz);
   if(yes&&start<0)start=i;
   if((!yes||i===n)&&start>=0){const end=yes?i:i-1;if(end>start){const mid=(start+end)/2;plate(pale,x+mid*dx,z+mid*dz,length*(end-start)/n,.049,.015,Math.atan2(dz,dx));}start=-1;}
  }
 };
 for(let i=0;i<ENTRY_SEAMS.length;i++){
  const z=ENTRY_SEAMS[i];line(-15.8,z,15.8,z);
  if(i===ENTRY_SEAMS.length-1)continue;
  for(const x of [-13,-7.65,-2.14,3.08,8.35,13.43])line(x+(i%2?.94:-.38),z,x+(i%2?.94:-.38),ENTRY_SEAMS[i+1]);
 }
 for(const [x,z,w] of ENTRY_AVALOIRS){
  plate(dark,x,z,w,.36,.013);
  for(const s of [-1,1])plate(steel,x,z+s*.158,w,.034,.018);
  const c=Math.floor(w/.105);
  for(let j=0;j<c;j++)plate(nickel,x+(j-(c-1)/2)*.105,z,.040,.287,.017);
 }
 plate(pale,0,60.57,6.16,.41,.012);
 for(const d of [-.173,.173])plate(steel,0,60.57+d,6.14,.043,.017);
 for(const x of [-2.84,-1.89,-.95,0,.95,1.89,2.84])plate(nickel,x,60.57,.026,.29,.016);
 const batches=parts.build(group);
 for(const m of batches){owned.add(m.geometry);m.receiveShadow=true;m.castShadow=!low;}
 for(const [material,o] of flat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setIndex(o.i);g.computeVertexNormals();owned.add(g);const mesh=new T.Mesh(g,material);mesh.name='HELIX / raccords affleurants';mesh.receiveShadow=true;group.add(mesh);}
 return {ready,stats:()=>({shuttle:kit.stats()[source]?.loaded?kit.stats()[source]:kit.stats()[prior]??{loaded:false},shuttleCarene:!!kit.stats()[source]?.loaded,cargo:equipment.stats()[cargo]??{loaded:false},scanner:equipment.stats()[scanner]??{loaded:false},panels,pipes,anchors,vents,meshPanels:{triangles:entryMeshTris,priorRounded:entryOldTris},drains:ENTRY_AVALOIRS.length,rows:ENTRY_SEAMS.length,batches:batches.length+flat.size}),
  surface(concrete){if(concrete){for(const m of [slab,basalt]){m.map=concrete.map;m.normalMap=concrete.normalMap;m.roughnessMap=concrete.roughnessMap;m.normalScale?.set(.28,.28);m.needsUpdate=true;}}},
  dispose(){disposed=true;kit.dispose();equipment.dispose();group.removeFromParent();for(const g of owned)g.dispose();for(const m of mats)m.dispose();}
 };
}
