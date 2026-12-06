import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { REFUGE as P, DECKS, FIXTURES } from './m20r-refuge-plan.js';

export function buildRefuge(T,scene,{low=false}={}){
 scene.background=new T.Color(0x161b23);scene.fog=new T.FogExp2(0x262b35,.015);
 scene.add(new T.HemisphereLight(0xdbebff,0x897262,2.1));
 const sk=new T.DirectionalLight(0xacc5e9,1.35);sk.position.set(6,14,-3);scene.add(sk);
 const root=new T.Group(),sash=new T.Group();root.name='Halle CONVERGENCE / Dernier refuge neuf';root.add(sash);scene.add(root);
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const mats={
  slab:mk(0x7d848d,.87,.04),wall:mk(0x777d85,.9,.03),iron:mk(0x969da6,.69,.19),frame:mk(0x3f454e,.76,.32),
  zinc:mk(0x9297a1,.53,.42),paint:mk(0x8c693c,.69,.32),olive:mk(0x514f3e,.86,.12),dark:mk(0x242a34,.8,.17),damp:mk(0x414951,.58,.11),
  canvas:mk(0x8c826c,.95,.03),linen:mk(0xafa08b,.98,.01),wood:mk(0x775b48,.87,.02),rubber:mk(0x303139,.96,.01),
  glass:mk(0x285256,.31,.16),rust:mk(0x694d47,.78,.28),
  white:glow(0xe4eeff),blue:glow(0x81d0ed),amber:glow(0xffc089),green:glow(0x7ad4ab),red:glow(0xdf7763)
 };
 const tiles={slab:4.2,wall:5.7,iron:2.55};
 const loader=new T.TextureLoader();
 const loads=[];
 for(const [k,path,tags] of [
  ['slab','cc0/concrete_floor',['diff','normal','rough']],
  ['wall','ligne9/l9-concrete_wall_006',['diff','nor','rough']],
  ['iron','ligne9/l9-metal_plate',['diff','nor','rough']]
 ])for(const [i,t] of tags.entries()){
  loads.push(loader.loadAsync(new URL('./assets/'+path+'_'+t+'_512.jpg',import.meta.url).href).then(map=>{
   map.wrapS=map.wrapT=T.RepeatWrapping;
   if(i===0)map.colorSpace=T.SRGBColorSpace;
   mats[k][['map','normalMap','roughnessMap'][i]]=map;
   mats[k].normalScale.setScalar(low?.24:.42);mats[k].needsUpdate=true;
  },()=>{}));
 }
 const staticBatch=new Assembly(),doorBatch=new Assembly();let a=staticBatch;
 function add(g,k,m=null){
  if(tiles[k]){
   const b=g.index?g.toNonIndexed():g.clone();if(m)b.applyMatrix4(m);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2),d=tiles[k];
   for(let i=0;i<p.count;i++){
    const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    uv[i*2]=(ax>ay&&ax>az?z:x)/d;uv[i*2+1]=(ay>ax&&ay>az?z:y)/d;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,mats[k],null,false);b.dispose();
  }else a.add(g,mats[k],m,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1),k,matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?6:9)=>add(limb(s,t,r,r1,n),k);
 const face=(k,pts,x,y,z,w,rot=[0,0,0])=>add(profile(pts,w,.04),k,matrix([x,y,z],rot));
 const fixture=(x,y,z,kind='white')=>{
  box('frame',x,y+.125,z,.56,.26,2.42,.09);box('zinc',x,y+.033,z,.48,.104,2.16,.038);
  box(kind,x,y-.029,z,.31,.036,1.84,.014);
  for(const s of [-1,1])box('dark',x,y+.07,z+s*.99,.51,.22,.33,.041);
 };
 // Upper deck follows one side of the pit, side beams and piers supporting it.
 for(const d of DECKS){
  const w=d.x1-d.x0,depth=d.z1-d.z0,x=(d.x0+d.x1)/2,z=(d.z0+d.z1)/2;
  box('slab',x,-.31,z,w,.62,depth,.11);
  const c=Math.ceil(w/3.2),r=Math.ceil(depth/3.35);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)
   box('slab',d.x0+(i+.5)*w/c,-.043,d.z0+(j+.5)*depth/r,w/c-.031,.093,depth/r-.035,.013);
 }
 for(const s of [-1,1]){
  const x=s>0?4.12:-15.19;
  box('iron',x,-.85,.04,.74,1.76,33.61,.12);
  for(let i=0;i<8;i++){
   const z=-14.55+i*4.06;
   bar('frame',[x,-.89,z],[x,-6.8,z+3.45],.15,.22);
   bar('iron',[x,-1.24,z],[x-3.1,-3.12,z+2.7],.19,.13);
   if(i%2===0){box('wall',x-.28,-7.12,z,1.64,12.2,1.81,.27);box('frame',x-.21,-2.16,z,2.2,1.05,2.19,.23);}
  }
 }
 for(const x of [3.99,3.55,-.49]){
  const [z0,z1]=x>3.9?[-16.08,16.3]:[-24,-16.13];
  const n=Math.ceil((z1-z0)/2.13);
  bar('paint',[x,1.09,z0],[x,1.09,z1],.066);
  bar('iron',[x,.53,z0],[x,.53,z1],.041);
  box('frame',x,.13,(z1+z0)/2,.18,.26,z1-z0,.042);
  for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;
   bar('paint',[x,.13,z],[x,1.09,z],.049);box('zinc',x,.074,z,.21,.115,.22,.021);
  }
 }
 // Recessed utility lane, bolted braces and riveted floor drain.
 for(let z=-13.6;z<15.9;z+=2.9){
  box('dark',3.08,.008,z,.39,.033,2.85,.013);
  for(let j=0;j<(low?7:13);j++)box('zinc',3.08,.027,z-1.22+j*(low?.402:.20),.343,.021,.063,.008);
  box('paint',2.76,.013,z,.07,.019,2.67,.008);
 }
 box('wall',9,-13.6,-2.96,43,1.4,64,.28);
 for(let i=0;i<13;i++){
  const z=-28.3+i*4.48;
  box('wall',27.21,2.35,z,1.25,32,4.52,.23);box('wall',-16.04,2.35,z,1.26,32,4.52,.23);
  for(const s of [-1,1]){
   const x=s>0?26.45:-15.27;
   box('frame',x,1.15,z,.76,26.8,1.0,.14);
   box('iron',x-s*.41,4.66,z,.18,12.33,.81,.062);
   for(const v of [-9,-3,3,9])box('zinc',x-s*.48,v,z,.15,.57,.99,.049);
  }
  if(i%2===0){
   box('frame',5.61,14.18,z,43.2,1.23,.86,.24);
   for(const s of [-1,1]){
    const x=s>0?26.33:-15.06;
    bar('iron',[x,7.4,z],[x-s*7.6,13.8,z],.47,.31,7);
    bar('zinc',[x,7.13,z],[x-s*7.77,13.46,z],.095);
   }
   for(let j=0;j<7;j++){
    const x=-14.8+j*6.6;
    bar('frame',[x,14.8,z],[x+5.9,17.92,z],.134);
    bar('frame',[x,17.92,z],[x+5.9,14.8,z],.134);
   }
  }
  if(i%2===1){
   fixture(-3.2,9.34,z);fixture(19.2,8.52,z,'blue');
   bar('frame',[-3.2,9.58,z],[-3.2,14.15,z],.037);
   bar('frame',[19.2,8.83,z],[19.2,14.36,z],.037);
  }
  box('frame',5.4,18.42,z,43.8,.85,4.51,.18);
 }
 box('wall',-11.20,2.18,-30.65,11.20,31.9,1.4,.33);
 box('wall',18.11,2.18,-30.65,18.19,31.9,1.4,.33);
 box('wall',1.59,12.62,-30.65,14.61,12,1.4,.33);
 box('wall',5.2,2.18,26.1,44,31.9,1.4,.33);
 // Secondary pipelines and lower mechanical galleries, all below play space.
 for(const k of [-1,1])for(let i=0;i<3;i++){
  const x=12+k*i*4.1,z=-29.3;
  bar(i%2?'rust':'iron',[x,-8.6,z],[x,-8.6,24],.53+i*.06,.53+i*.06,10);
  for(let j=0;j<7;j++){const v=-24.25+j*7.05;
   bar('frame',[x,-8.6,v],[x,-8.6,v+.18],.65+i*.06,.65+i*.06,10);
   box('wall',x,-10.65,v,1.17,3.4,1.18,.16);
  }
 }
 for(const z of [-19.5,-4.58,10.42]){
  box('iron',14,-4.59,z,24.0,.51,2.58,.11);
  for(const s of [-1,1])bar('paint',[2.55,-3.53,z+s*1.25],[25.9,-3.53,z+s*1.25],.045);
  for(let i=0;i<12;i++)for(const s of [-1,1])bar('zinc',[3+i*2,-4.4,z+s*1.25],[3+i*2,-3.53,z+s*1.25],.036);
  box('dark',23.53,-3.53,z,1.79,1.95,1.28,.19);box('amber',22.61,-3.12,z,.042,.118,.41,.009);
 }
 // Elevated AEGIS shelter: folded fabric rides a believable steel frame.
 const sx=-11.2,sz=5.1;
 for(const z of [sz-3.85,sz-.1,sz+3.65]){
  for(const s of [-1,1]){
   bar('frame',[sx+s*3.13,.14,z],[sx+s*3.13,2.67,z],.088);
   bar('zinc',[sx+s*3.13,2.67,z],[sx,3.66,z],.075);
   box('frame',sx+s*3.13,.07,z,.29,.135,.27,.043);
  }
 }
 for(const s of [-1,1]){
  const g=new T.BufferGeometry(),p=[],ix=[],uv=[];
  const rows=12;
  for(let i=0;i<=rows;i++)for(let j=0;j<=7;j++){
   const u=j/7,z=sz-4.1+i/rows*8.15,x=sx+s*u*3.27;
   const y=3.72-u*1.04-.105*Math.sin(Math.PI*u)*(.4+.6*Math.sin(i*Math.PI/3)**2);
   p.push(x,y,z);uv.push(u,i/rows);
   if(i<rows&&j<7){const a=i*8+j;ix.push(a,a+1,a+8,a+1,a+9,a+8);}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,'canvas');
  bar('canvas',[sx+s*3.26,2.66,sz-4.1],[sx+s*3.26,2.66,sz+4.06],.043);
 }
 for(let i=0;i<9;i++){
  const z=sz-3.69+i*.88;
  box('canvas',sx-3.105,1.29,z,.073,2.50,.88,.039,[0,.09*Math.sin(i),0]);
  bar('zinc',[sx-3.104,2.55,z],[sx-3.104,2.48,z+.29],.018);
 }
 // Two genuinely different resting rigs, tactical table, shelf-mounted radio.
 for(const r of FIXTURES.filter(p=>p.id.startsWith('cot'))){
  const {x,z}=r;
  for(const s of [-1,1]){
   bar('zinc',[x+s*.43,.48,z-1.15],[x+s*.43,.48,z+1.15],.045);
   bar('frame',[x+s*.41,.05,z-.71],[x+s*.41,.47,z+.55],.044);
   bar('frame',[x+s*.41,.05,z+.71],[x+s*.41,.47,z-.55],.044);
  }
  box('olive',x,.52,z,.91,.16,2.39,.105);
  box(r.id==='cot'?'linen':'canvas',x,.626,z+.33,.85,.102,1.29,.072);
  box('linen',x,.64,z-.78,.74,.15,.36,.078);
 }
 for(const s of [-1,1]){
  const {x,z}=P.desk;
  for(const q of [-1,1]){
   box('zinc',x+s*1.17,.54,z+q*.49,.10,1.08,.12,.021);
   bar('frame',[x+s*1.17,.26,z+q*.49],[x+s*.42,.97,z+q*.49],.036);
  }
  box('iron',x+s*.65,.75,z-.34,.54,.31,.25,.085);
 }
 const {x:dx,z:dz}=P.desk;
 box('wood',dx,1.12,dz,2.83,.14,1.32,.081);
 box('linen',dx-.37,1.199,dz+.05,.69,.022,.48,.016,[0,.13,0]);
 box('olive',dx+.62,1.28,dz+.18,.41,.18,.44,.066);
 box('dark',dx+.44,1.39,dz-.368,.46,.39,.23,.055);
 box('green',dx+.44,1.396,dz-.235,.31,.13,.030,.009);
 bar('frame',[dx-1.11,1.19,dz-.34],[dx-1.1,1.78,dz-.31],.038);
 bar('zinc',[dx-1.1,1.78,dz-.31],[dx-.71,1.94,dz-.03],.035);
 box('dark',dx-.71,1.94,dz-.03,.46,.145,.32,.073);box('amber',dx-.71,1.866,dz-.02,.34,.024,.20,.009);
 box('olive',-11.35,.86,3.24,1.18,1.58,.94,.13);box('zinc',-11.35,1.69,3.24,1.25,.12,.98,.063);
 for(let i=0;i<5;i++){
  box(i%2?'olive':'frame',-11.35,.39+i*.26,3.74,1.01,.22,.094,.037);
  for(const j of [-1,1])box('zinc',-11.35+j*.386,.40+i*.26,3.805,.091,.054,.034,.013);
 }
 for(const [i,z] of [-1.36,-1.59].entries()){
  const x=-13.15+i*1.30;
  box('olive',x,.37,z,1.24,.74,1.06,.14);box('iron',x,.76,z,1.25,.125,1.09,.069);
  box('frame',x,.61,z+.565,.45,.16,.069,.032);
  for(const q of [-1,1])box('zinc',x+q*.47,.49,z+.608,.095,.16,.037,.021);
 }
 // AEGIS emergency inventory in a second bay; the aisle stays clear.
 for(const s of [-1,1])for(const q of [-1,1]){
  const x=-13.14+s*1.04,z=-8.57+q*2.15;
  box('zinc',x,1.27,z,.115,2.54,.136,.021);
  box('frame',x,.08,z,.27,.15,.25,.033);
 }
 for(let i=0;i<3;i++){
  const y=.44+i*.87;
  box('iron',-13.14,y,-8.57,2.29,.17,4.59,.069);
  for(let j=0;j<4;j++){
   const z=-10.31+j*1.12,x=-13.15+((i+j)%3-1)*.18;
   box(j%2?'olive':'frame',x,y+.39,z,1.67,.61,.92,.123);
   box('iron',x,y+.72,z,1.72,.092,.97,.054);
   box('zinc',x+.852,y+.45,z,.064,.109,.33,.025);
   for(const g of [-1,1])box('rubber',x+.91,y+.52,z+g*.337,.06,.12,.064,.024);
  }
 }
 box('olive',-10.73,.54,-7.05,2.12,1.08,1.10,.14);
 box('iron',-10.73,1.12,-7.05,2.15,.12,1.115,.054);
 box('linen',-10.73,1.29,-7.05,.86,.216,.56,.11);
 box('red',-10.73,1.41,-7.05,.14,.026,.26,.009);
 box('red',-10.73,1.411,-7.05,.26,.026,.14,.009);
 fixture(-11.1,3.8,-7.6,'amber');
 bar('iron',[-11.12,4.01,-7.6],[-11.12,8.4,-7.6],.048);
 // Rainwater has collected below real service runs, not on painted markers.
 for(let i=0;i<20;i++){
  const x=1.6+Math.sin(i*.94)*.90,z=-14+i*1.42;
  const g=new T.BufferGeometry(),pts=[x,.012,z],idx=[];
  for(let j=0;j<9;j++){
   const a=j*Math.PI*2/9,r=(.17+.12*Math.sin(i*2.1+j*1.9)**2);
   pts.push(x+Math.cos(a)*r*(i%4?1:2.4),.012,z+Math.sin(a)*r*1.7);
   idx.push(0,1+j,1+(j+1)%9);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(20),2));add(g,'damp');
 }
 for(let j=0;j<6;j++){
  const x=-14.16+j*2.38;
  box('frame',x,3.81,P.door.z+.48,1.78,6.42,.226,.103);
  box('iron',x,3.78,P.door.z+.629,1.32,5.61,.093,.069);
  box('dark',x,3.81,P.door.z+.689,1.20,.93,.069,.083);
  for(let k=0;k<6;k++)box('zinc',x,3.44+k*.123,P.door.z+.738,1.07,.041,.045,.009);
  for(const s of [-1,1])bar('zinc',[x+s*.74,.91,P.door.z+.649],[x+s*.74,6.63,P.door.z+.649],.044);
 }
 box('frame',-8.52,6.75,P.door.z+.586,13.16,.83,.49,.21);
 bar('iron',[-14.64,6.82,P.door.z+.88],[-2.15,6.82,P.door.z+.88],.19);
 for(let i=0;i<7;i++)box('zinc',-14.2+i*1.95,6.79,P.door.z+.914,.19,.57,.53,.071);
 // Structural aperture and a separately batched real motorized leaf.
 for(const s of [-1,1]){
  const x=P.door.x+s*2.39;
  box('wall',x,3.11,P.door.z,1.19,7.1,1.16,.17);
  box('iron',x-s*.47,2.28,P.door.z+.21,.35,4.56,1.01,.114);
  box('amber',x-s*.474,2.61,P.door.z+.774,.11,2.1,.048,.019);
 }
 box('wall',-7.82,3.61,P.door.z,14.84,7.22,1.1,.16);
 box('wall',1.55,5.78,P.door.z,5.5,2.63,1.2,.23);
 box('frame',1.55,4.59,P.door.z+.22,5.18,.75,1.29,.19);
 box('iron',1.55,4.87,P.door.z+.95,3.81,.29,.18,.071);
 for(const site of [P.panel,{x:3.26,z:-21.52}]){
  box('olive',site.x,.63,site.z,.70,1.26,.62,.135);
  box('zinc',site.x,1.28,site.z,.73,.21,.69,.063,[.15,0,0]);
  box('dark',site.x,1.376,site.z+.018,.59,.071,.48,.026,[.15,0,0]);
  box('green',site.x,1.41,site.z-.046,.36,.025,.18,.009,[.15,0,0]);
 }
 for(const s of [-1,1])box('wall',1.55+s*2.36,2.72,-20.56,.52,5.44,7.45,.17);
 box('iron',1.55,5.41,-20.58,5.3,.32,7.58,.15);
 fixture(1.55,5.19,-21.45);
 box('frame',1.55,5.41,-24.24,4.70,.22,.46,.082);
 a=doorBatch;
 const door=P.door;
 for(let i=0;i<7;i++){
  box(i%3?'iron':'frame',door.x,.302+i*.594,door.z,door.w,.592,.665,.11);
  box('frame',door.x,.302+i*.594,door.z+.345,door.w-.16,.105,.15,.035);
 }
 for(const s of [-1,1])box('frame',door.x+s*1.01,2.1,door.z+.44,.28,4.06,.25,.091);
 box('red',door.x,2.13,door.z+.56,.61,.09,.045,.009);
 staticBatch.build(root);doorBatch.build(sash);
 for(const kit of [staticBatch,doorBatch]){for(const it of kit.items)it.geometry.dispose();kit.items.length=0;}
 const lamps=[
  [-5.4,4.65,5.4,0xffe6c6,91,16],[-6.33,5.7,-6.9,0xc5daf6,182,24],
  [1.32,3.16,-14.58,0xffbd82,86,14],[-8.75,2.04,3.49,0xffc37b,46,9],
  [7.6,-4.26,-5.7,0xf5a96c,208,21]
 ];
 for(const [x,y,z,c,i,d] of lamps.slice(0,low?3:5)){const o=new T.PointLight(c,i,d,2);o.position.set(x,y,z);scene.add(o);}
 return {ready:Promise.all(loads),update(state){sash.position.y=state.progress*4.53;},
  stats:()=>({batches:staticBatch.meshes.length+doorBatch.meshes.length,newGeometry:true,pit:P.depth})};
}
