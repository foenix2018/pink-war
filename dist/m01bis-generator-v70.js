import {limb,merge} from './geo.js';
import {indexStationGeometry} from './m01bis-index-static.js';
export const GENERATOR70=Object.freeze({
 clearFront:-22.22, minimumX:-8.15, maxX:-3.86,
 features:Object.freeze(['béton granuleux et reprises','rebords du socle','patins antivibratoires',
 'cadre boulonné de l’alternateur','grille d’air','câbles raccordés',
 'chaîne de cheminement sous capot','capot latéral vissé','protection de châssis','renforts du garde-corps'])
});
export const seesGenerator70=(x,z)=>x>-15&&x<10&&z<-12.7&&z>-34;
export function makeM01GeneratorV70(T,{source,low=false}={}){
 const root=new T.Group();root.name='AEGIS 07 · groupe électrogène détaillé';
 const mats=[
  new T.MeshStandardMaterial({name:'Béton granuleux · groupe',vertexColors:true,roughness:.86,metalness:.03}),
  new T.MeshStandardMaterial({name:'Acier patiné · groupe',vertexColors:true,roughness:.51,metalness:.58}),
  new T.MeshStandardMaterial({name:'Peinture grenaillée · groupe',vertexColors:true,roughness:.73,metalness:.16})
 ];
 const bins=[[],[],[]],packing=[];
 let sequence=7017;
 const rand=()=>((sequence=(Math.imul(sequence,1664525)+1013904223)>>>0)/4294967296);
 function add(k,c,g,scale){
  if(g.index){const a=g;g=a.toNonIndexed();a.dispose();}
  const rgb=new T.Color(c).multiplyScalar(.92+rand()*.16),a=g.attributes.position,uv=g.attributes.uv,v=new Float32Array(a.count*3),u0=rand(),v0=rand();
  for(let i=0;i<a.count;i++){
   const grain=.94+.043*Math.sin(a.getX(i)*8.6+a.getZ(i)*13.2)+.026*Math.cos(a.getY(i)*5.5-a.getZ(i)*9.1);
   v.set([rgb.r*grain,rgb.g*grain,rgb.b*grain],3*i);
   uv.setXY(i,u0+uv.getX(i)*scale,v0+uv.getY(i)*scale);
  }
  bins[k].push({g,v});
 }
 const box=(k,c,x,y,z,w,h,d)=>add(k,c,new T.BoxGeometry(w,h,d).translate(x,y,z),Math.max(w,h,d,.31)*.94);
 const face=(k,c,x,y,z,w,h)=>add(k,c,new T.PlaneGeometry(w,h).rotateX(-Math.PI/2).translate(x,y,z),Math.max(w,h)*.8);
 const pipe=(k,c,p,r,segments=12)=>{for(let i=1;i<p.length;i++)add(k,c,limb(p[i-1],p[i],r,r,low?Math.min(segments,8):segments),.81);};
 const dark=0x37454d,zinc=0xb3bfc1,grey=0x738a92,gasket=0x273139,ochre=0xad8d46;
 // 1. Inset repairs at the working face, below the original wear decal.
 // Keep the open aisle and the long authored drain (x ≈ -3.76) untouched.
 for(const [a,b,z0,z1,col] of [
  [-7.93,-6.49,-21.55,-20.77,0xa0a5a8],[-6.47,-5.43,-21.55,-20.49,0x939b9e],
  [-5.415,-4.36,-21.55,-20.68,0x999fa3],[-5.415,-4.36,-20.66,-19.94,0x8e969c]
 ])face(0,col,(a+b)/2,.013,(z0+z1)/2,b-a,z1-z0);
 // 2. Scuffed runner along the surveyed concrete plinth, not at the player control.
 box(1,grey,-4.203,.325,-23.00,.031,.067,2.58);
 box(1,grey,-6.15,.326,-21.684,3.83,.061,.022);
 // 3. Pairs of bolt-down isolators inside the concrete step.
 for(const [x,z] of [[-8.01,-22.09],[-8.01,-23.98],[-4.48,-22.84],[-4.48,-24.00]]){
  box(1,grey,x,.383,z,.239,.038,.190);
  box(2,gasket,x,.427,z,.153,.059,.127);
  box(1,dark,x,.468,z,.171,.025,.146);
  for(const off of [-.087,.087])pipe(1,zinc,[[x+off,.397,z],[x+off,.415,z]],.022,6);
 }
 // 4. Eastern alternator mounting frame around, not across, the mesh scroll.
 for(const z of [-23.796,-22.688]){
  box(1,dark,-4.784,1.235,z,.055,.68,.044);
  for(const y of [.933,1.541])pipe(1,zinc,[[-4.756,y,z],[-4.74,y,z]],.020,6);
 }
 for(const y of [.895,1.573])box(1,dark,-4.784,y,-23.237,.055,.047,1.13);
 // 5. Stamped louvers within the guard frame.
 box(2,gasket,-4.798,1.253,-23.23,.035,.416,.786);
 for(let i=0;i<(low?7:9);i++){
  const yy=1.094+i*.32/(low?6:8);
  const g=new T.BoxGeometry(.061,.026,.713).rotateZ(-.32).translate(-4.762,yy,-23.23);
  add(1,i%3===0?zinc:grey,g,.8);
 }
 // 6. Flexible output runs from controller glands to the chassis box.
 for(const [n,c] of [[0,gasket],[1,0x586165],[2,0x494447]]){
  const x=-4.62+n*.07;
  pipe(2,c,[[x,.874,-22.455],[x,.784,-22.455],[x-.025,.705,-22.49],[x-.028,.659,-22.575],[x-.03,.655,-22.70]],.014);
  pipe(1,zinc,[[x,.858,-22.455],[x,.884,-22.455]],.026,8);
 }
 // 7. Folded cable tray and grounded support beneath the gland.
 box(1,grey,-4.57,.607,-22.85,.30,.043,.66);
 for(const x of [-4.713,-4.427])box(1,dark,x,.65,-22.85,.032,.072,.63);
 for(const z of [-22.60,-22.92,-23.12])box(1,zinc,-4.57,.692,z,.297,.022,.031);
 // 8. Separate bolted access hatch on the unused lower side of the control box.
 box(2,gasket,-4.303,1.12,-22.481,.025,.313,.205);
 box(2,0x69757a,-4.287,1.123,-22.481,.018,.278,.171);
 for(const z of [-22.543,-22.419])for(const y of [1.015,1.228])pipe(1,zinc,[[-4.276,y,z],[-4.264,y,z]],.010,6);
 // 9. Low side rub rail and joint plates; stops well inside the aisle boundary.
 box(1,dark,-4.535,.525,-23.55,.064,.086,1.03);
 for(const z of [-24.035,-23.10]){
  box(1,grey,-4.496,.518,z,.038,.166,.096);
  for(const y of [.479,.556])pipe(1,zinc,[[-4.474,y,z],[-4.461,y,z]],.014,6);
 }
 // 10. Post feet on the surveyed front edge, with compact metal gussets.
 for(const x of [-4.41,-5.82]){
  box(1,dark,x,.387,-21.83,.140,.038,.164);
  box(2,ochre,x,.427,-21.83,.065,.060,.082);
  for(const dx of [-.048,.048])pipe(1,zinc,[[x+dx,.404,-21.79],[x+dx,.417,-21.79]],.012,6);
 }
 for(const [i,parts] of bins.entries()){
  const g=merge(parts.map(({g})=>g)),color=new Float32Array(g.attributes.position.count*3);
  let at=0;for(const e of parts){color.set(e.v,at);at+=e.v.length;e.g.dispose();}
  g.setAttribute('color',new T.BufferAttribute(color,3));packing.push(indexStationGeometry(T,g));g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mats[i]);mesh.receiveShadow=true;root.add(mesh);
 }
 let maps=false;
 const ready=source?.ready?.then(ok=>{
  const src=source.materials;
  [0,2,1].forEach((n,i)=>{if(!src[n])return;mats[i].map=src[n].map;mats[i].normalMap=src[n].normalMap;mats[i].normalScale.setScalar(i===0?.73:.51);mats[i].needsUpdate=true;});
  return maps=!!ok&&mats.every(m=>m.map&&m.normalMap);
 })??Promise.resolve(false);
 return {root,ready,update:(x,z)=>{root.visible=seesGenerator70(x,z);},stats:()=>({maps,packing,visible:root.visible,draws:root.children.length})};
}
