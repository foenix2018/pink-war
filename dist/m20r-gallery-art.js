import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { GALLERY as G, GALLERY_DECKS, GALLERY_FIXTURES } from './m20r-gallery-plan.js';

export function buildGallery(T,scene,{low=false}={}){
 const root=new T.Group(),roof=new T.Group(),gateGroup=new T.Group();
 root.name='CONVERGENCE / Galerie de séparation';roof.name='Galerie / toiture technique';root.add(roof,gateGroup);scene.add(root);
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const mats={floor:mk(0x707781,.78,.11),wall:mk(0x878f99,.83,.03),iron:mk(0xb7bdc5,.54,.27),
  frame:mk(0x444b58,.65,.38),void:mk(0x202734,.84,.17),dark:mk(0x292f37,.82,.22),zinc:mk(0xa6a7a5,.61,.41),
  blue:mk(0x355f74,.71,.22),red:mk(0x78493c,.74,.24),yellow:mk(0x9a7848,.83,.12),rubber:mk(0x212329,.93,.01),
  copper:mk(0x86513b,.68,.26),wet:new T.MeshPhysicalMaterial({color:0x282c30,roughness:.48,metalness:.08,clearcoat:.58,clearcoatRoughness:.29,transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide}),warning:glow(0xfeae64),cut:glow(0xe37659),
  live:glow(0x8ddda5),lens:new T.MeshStandardMaterial({color:0xbac7d2,emissive:0xc2dcf0,emissiveIntensity:.07,side:T.DoubleSide})};
 const loader=new T.TextureLoader(),jobs=[];
 for(const [k,path,tags] of [['floor','cc0/concrete_floor',['diff','normal','rough']],['wall','ligne9/l9-concrete_wall_006',['diff','nor','rough']],['iron','ligne9/l9-metal_plate',['diff','nor','rough']]])
  tags.forEach((v,i)=>jobs.push(loader.loadAsync(new URL('./assets/'+path+'_'+v+'_512.jpg',import.meta.url).href).then(m=>{
   m.wrapS=m.wrapT=T.RepeatWrapping;if(i===0)m.colorSpace=T.SRGBColorSpace;
   mats[k][['map','normalMap','roughnessMap'][i]]=m;mats[k].normalScale.setScalar(low?.24:.42);mats[k].needsUpdate=true;
  },()=>{})));
 const body=new Assembly(),top=new Assembly(),leaf=new Assembly();let a=body;
 const metric={floor:3.60,wall:5.1,iron:2.42};
 const add=(g,k,m=null)=>{
  if(metric[k]){
   const b=g.index?g.toNonIndexed():g.clone();if(m)b.applyMatrix4(m);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2),d=metric[k];
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    uv[i*2]=(nx>ny&&nx>nz?z:x)/d;uv[i*2+1]=(ny>nx&&ny>nz?z:y)/d;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,mats[k],null,false);b.dispose();
  }else a.add(g,mats[k],m,false);
  g.dispose();
 };
 const box=(k,x,y,z,w,h,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1),k,matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?8:12)=>add(limb(s,t,r,r1,n),k);
 const tube=(k,points,r,n=13)=>{
   const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal');
   add(new T.TubeGeometry(c,n,r,low?7:10,false),k);
 };
 const join=(x,y,z,r,axis='z',shade='red')=>{
  const offset=(u,v,w)=>axis==='x'?[x+w,y+u,z+v]:axis==='y'?[x+u,y+w,z+v]:[x+u,y+v,z+w];
  bar(shade,offset(0,0,-.091),offset(0,0,.091),r*1.14,r*1.14,12);
  for(let i=0;i<(low?5:8);i++){
   const h=i*Math.PI*2/(low?5:8),u=r*1.02*Math.cos(h),v=r*1.02*Math.sin(h);
   bar('zinc',offset(u,v,-.121),offset(u,v,.124),.029,.026,6);
  }
 };
 for(const d of GALLERY_DECKS){
  const w=d.x1-d.x0,length=d.z1-d.z0,x=(d.x0+d.x1)/2,z=(d.z0+d.z1)/2;
  box('floor',x,-.27,z,w,.54,length,.12);
  const c=Math.ceil(w/3.25),r=Math.ceil(length/3.43);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++){
   const px=d.x0+(i+.5)*w/c,pz=d.z0+(j+.5)*length/r;
   box('floor',px,-.042,pz,w/c-.027,.088,length/r-.038,.02);
  }
 }
 for(const s of [-1,1]){
  const x=G.x+s*2.39;
  box('void',x,.006,-44.3,.57,.036,32.43,.017);
  box('yellow',x-s*.41,.017,-44.3,.075,.017,32.40,.009);
  for(let i=0;i<(low?92:140);i++){
   const z=-60.35+i*(low?.348:.229);
   box('zinc',x,.031,z,.46,.022,.069,.010);
  }
 }
 for(let i=0;i<19;i++){
  const side=i%2?1:-1,z=-30.25-i*1.52+.52*Math.sin(i*1.33),x=G.x+side*(1.85+.22*Math.sin(i*1.43)),ang=i*.66;
  const g=new T.BufferGeometry(),pts=[x,.013,z],idx=[];
  for(let j=0;j<11;j++){const h=j*Math.PI*2/11,r=.075+.205*Math.sin(j*.7+i)**2;
   pts.push(x+Math.cos(h+ang)*r,.014,z+Math.sin(h)*r*(i%3===0?2.45:1.55));idx.push(0,1+j,1+(j+1)%11);}
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(24),2));
  g.setIndex(idx);g.computeVertexNormals();add(g,'wet');
 }
 for(const s of [-1,1]){
  const x=s>0?G.right-.04:G.left+.04;
  for(let i=0;i<7;i++){
   const z=-30.7-i*4.85;
   box('wall',x,3.38,z,.58,6.76,4.87,.15);
   box('floor',x-s*.29,.44,z,.38,.87,4.81,.079);
   box('frame',x-s*.29,4.69,z,.23,.72,4.84,.095);
   box('frame',x-s*.29,3.02,z-2.37,.68,6.06,.62,.135);
   box('iron',x-s*.65,2.88,z-2.37,.18,4.86,.42,.089);
   for(const y of [1.01,2.26,3.12,4.30,5.75])box('zinc',x-s*.76,y,z-2.37,.085,.055,.27,.021);
  }
  for(const z of [-32.2,-37.4,-42.7,-47.6,-53.1,-58.1]){
   const b=x-s*.83;
   bar('frame',[x-s*.22,5.75,z],[b,5.58,z],.085);
   bar('iron',[b,5.62,z],[b,5.21,z],.052);
  }
  bar('iron',[x-s*.84,5.23,-29],[x-s*.84,5.23,-61.1],.265,.27);
  bar('dark',[x-s*1.31,5.58,-30.1],[x-s*1.31,5.58,-60.25],.14,.14);
  for(let j=0;j<4;j++)bar(j%3?'rubber':'copper',[x-s*(1.55+j*.12),5.91,-30.75],[x-s*(1.55+j*.12),5.91,-60.85],.042,.042);
  for(const z of [-32.58,-36.92,-41.26,-45.60,-49.94,-54.28,-58.62]){
   box('iron',x-s*1.73,5.74,z,.79,.092,.225,.037);
   for(const v of [-1,1])box('zinc',x-s*1.73+v*.39,5.9,z,.094,.38,.186,.027);
   bar('frame',[x-s*1.34,6.11,z],[x-s*1.34,6.46,z],.081);
   bar('frame',[x-s*2.12,6.11,z],[x-s*2.12,6.46,z],.081);
  }

  for(const z of [-31.3,-36.9,-41.7,-46.8,-52.7,-57.7])join(x-s*.84,5.23,z,.27);
 }
 // Floor-standing pump skids and their own inlet, reducer, electric motor
 // and outlet. The elbows rise to the service header, leaving the aisle clear.
 const pumpRotors=[];
 for(const [i,p] of GALLERY_FIXTURES.filter(p=>p.id.startsWith('pompe')).entries()){
  const x=p.x,z=p.z;
  box('wall',x,.18,z,2.04,.36,2.89,.16);
  box('frame',x,.38,z,1.81,.18,2.65,.083);
  const sy=.94;
  bar('blue',[x,sy,z-1.10],[x,sy,z+.21],.52,.52,12);
  for(let n=0;n<8;n++){
   const zz=z-.99+n*.132;bar('blue',[x,sy,zz],[x,sy,zz+.046],.566,.566,12);
  }
  bar('iron',[x,sy,z+.15],[x,sy,z+.94],.367,.433,12);
  bar('frame',[x,sy,z-.995],[x,sy,z-1.35],.45,.319,12);
  join(x,sy,z+.89,.47,'z','red');join(x,sy,z-1.10,.50,'z','red');
  for(const s of [-1,1])box('zinc',x+s*.586,.57,z,.255,.20,.43,.065);
  const ox=x-.69,oz=z+1.26;
  tube('iron',[[x,sy,z+.95],[x-.12,sy,z+1.37],[ox,sy+.14,oz+.35],[ox,sy+.83,oz+.42],[ox,4.48,oz+.42],[ox-.14,5.12,oz+.42]],.344,20);
  join(ox,2.36,oz+.42,.347,'y','red');join(ox,4.51,oz+.42,.347,'y','red');
  tube('iron',[[x,sy,z-1.26],[x-.25,sy,z-1.54],[x-.78,sy-.17,z-1.62],[x-.93,.56,z-1.08]],.28,12);
  box('blue',x+.27,1.62,z-.43,.55,.29,.45,.11);
  box('dark',x+.63,1.63,z-.43,.19,.15,.25,.058);
  bar('copper',[x+.63,1.61,z-.49],[x+.75,2.66,z-.43],.052);
  bar('frame',[x-.16,2.71,oz+.42],[ox-.27,2.71,oz+.42],.105);
  const disk=new T.TorusGeometry(.23,.044,6,16);add(disk,'red',matrix([x-.20,2.71,oz+.42],[0,Math.PI/2,0]));
  for(const n of [-1,1])bar('red',[x-.17,2.71+n*.18,oz+.42],[x-.17,2.71,oz+.42+n*.18],.029,.029,6);
  box('warning',x+.38,1.682,z-.192,.088,.050,.022,.009);
  const hub=new T.Group();hub.position.set(x,sy,z-1.383);
  for(let n=0;n<6;n++){
   const h=n*Math.PI/3,b=new T.Mesh(bevelBox(.095,.167,.025,.02,1),mats.zinc);
   b.position.set(Math.sin(h)*.16,Math.cos(h)*.16,0);b.rotation.z=-h;hub.add(b);
  }
  root.add(hub);pumpRotors.push(hub);

 }
 const breakerLever=new T.Group();root.add(breakerLever);
 breakerLever.position.set(G.breaker.x-.665,1.36,G.breaker.z-.34);
 const matLever=mk(0x9b513b,.62,.24);
 const gLever=new T.Mesh(bevelBox(.095,.36,.106,.028,1),matLever);gLever.position.y=.13;breakerLever.add(gLever);
 const signal=new T.Mesh(bevelBox(.036,.096,.222,.014,1),mats.cut);signal.position.set(G.breaker.x-.707,1.63,G.breaker.z+.42);root.add(signal);
 for(const p of GALLERY_FIXTURES.filter(p=>['tableaux-amont','disjoncteur','armoire-sortie'].includes(p.id))){
  const {x,z}=p,d=p.hz*2,w=p.hx;
  box('wall',x,.13,z,2*w,.26,d,.08);
  box('iron',x,.24+p.id.includes('sortie')*.05+1.02,z,2*w,2.06,d-.06,.16);
  box('frame',x-w-.015,1.28,z,.18,1.94,d-.25,.083);
  box('zinc',x-w-.123,1.32,z,.076,1.71,d-.45,.049);
  for(const q of [-1,1]){
   box('iron',x-w-.19,1.34,z+q*d*.32,.085,1.34,.075,.021);
   box('dark',x-w-.19,.49,z+q*d*.32,.062,.109,.081,.017);
  }
  box('void',x-w-.172,1.67,z,.043,.315,d*.45,.072);
  for(let i=0;i<3;i++)box(i===0?'warning':'dark',x-w-.20,1.67,z+(i-1)*Math.min(.18,d*.11),.031,.076,.073,.012);
  for(let i=0;i<6;i++)box('dark',x-w-.178,.51+i*.075,z,.041,.046,d*.49,.011);
  tube('rubber',[[x,2.25,z],[x+.29,2.54,z],[x+.47,3.55,z],[x+.49,5.35,z]],.068,10);
 }
 for(const p of GALLERY_FIXTURES.filter(p=>['enrouleur','tourets'].includes(p.id))){
  const {x,z}=p,y=1.04;
  for(const s of [-1,1]){
   box('frame',x+s*.63,.17,z,.32,.34,1.69,.105);
   bar('iron',[x+s*.65,.25,z-.75],[x+s*.65,1.11,z],.072);
   bar('iron',[x+s*.65,.25,z+.75],[x+s*.65,1.11,z],.072);
   bar('iron',[x+s*.70,y,z],[x+s*.81,y,z],.728,.728,low?12:18);
   bar('red',[x+s*.838,y,z],[x+s*.919,y,z],.176,.176,10);
   join(x+s*.873,y,z,.169,'x','frame');
  }
  bar('dark',[x-.69,y,z],[x+.69,y,z],.52,.52,16);
  for(let i=0;i<(low?11:17);i++){
   const a=x-.62+i*(low?.115:.076);
   add(new T.TorusGeometry(.565,.052,6,low?16:22),'copper',matrix([a,y,z],[0,Math.PI/2,0]));
  }
  tube('rubber',[[x-.26,.59,z+.38],[x-.43,.32,z+.82],[x-.49,.11,z+1.03],[x+.20,.06,z+1.10]],.055,12);
 }
 const g=G.gate;
 for(const z of [G.front,g.z]){
  for(const s of [-1,1]){
   const width=4.36,x=G.x+s*4.35;
   box('wall',x,3.27,z,width,6.54,.99,.19);
   box('frame',G.x+s*2.31,2.46,z,1.11,4.93,1.27,.20);
   box('iron',G.x+s*2.24,2.35,z+.61,.48,4.7,.28,.16);
   box('warning',G.x+s*2.22,2.83,z+.80,.083,2.2,.047,.015);
  }
  box('frame',G.x,5.56,z,5.64,1.99,1.17,.23);
  box('iron',G.x,4.76,z+.58,3.86,.51,.31,.138);
 }
 box('wall',1.55,2.63,-67.23,4.45,5.29,.43,.17);
 box('iron',1.55,3.05,-67.48,3.73,3.89,.31,.14);
 box('lens',1.55,2.45,-67.266,2.1,.076,.059,.02);
 box('frame',3.31,.61,-65.1,.51,1.23,.58,.106);
 box('zinc',3.31,1.26,-65.1,.54,.21,.65,.088);
 box('warning',3.31,1.38,-65.10,.33,.041,.31,.02);
 for(const s of [-1,1]){
  box('wall',1.55+s*2.32,2.77,-26.91,.54,5.54,4.61,.14);
  box('wall',1.55+s*2.30,2.66,-64.80,.55,5.33,4.84,.13);
 }
 a=top;
 box('frame',G.x,6.68,-45.48,13.43,.77,34.53,.17);
 box('frame',1.55,5.68,-26.24,4.71,.56,4.62,.16);
 box('frame',1.55,5.38,-64.68,4.71,.56,5.61,.16);
 const lights=[];
 for(let i=0;i<8;i++){
   const z=-30.13-i*4.36;
   box('iron',G.x,6.31,z,13.25,.44,.55,.138);
   for(const s of [-1,1]){
    const x=G.x+s*1.39;
    box('frame',x,5.97,z,.38,.31,2.22,.11);
    box('zinc',x,5.79,z,.29,.093,1.99,.052);
    box('lens',x,5.734,z,.20,.041,1.75,.014);
   }
   if(i%2===0||!low){const p=new T.PointLight(0xc3ddf8,0,low?17:19,2);p.position.set(G.x,5.43,z);root.add(p);lights.push(p);}
 }
 a=leaf;
 for(let i=0;i<7;i++){
  box(i%3?'iron':'frame',g.x,.31+i*.591,g.z,g.w,.586,.76,.109);
  box('frame',g.x,.31+i*.591,g.z+.409,g.w-.2,.105,.13,.041);
 }
 for(const s of [-1,1])box('zinc',g.x+s*1.14,2.1,g.z+.449,.22,4.02,.224,.098);
 box('cut',g.x,2.1,g.z+.6,.53,.077,.039,.014);
 for(const [batch,parent] of [[body,root],[top,roof],[leaf,gateGroup]]){
  batch.build(parent);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 }
 const warm=new T.PointLight(0xffbf89,45,12,2);warm.position.set(6.10,2.08,-43.1);root.add(warm);
 const stepLight=new T.PointLight(0xffbb86,43,9,2);stepLight.position.set(1.7,3.5,-29.3);root.add(stepLight);
 return {ready:Promise.all(jobs),update(state,near,cutaway=false,time=0){
   root.visible=near;roof.visible=!cutaway;if(!near)return;
   gateGroup.position.y=state.galleryProgress*4.51;
   breakerLever.rotation.z=state.powerProgress*1.04;signal.material=state.powered?mats.live:mats.cut;
   mats.lens.emissiveIntensity=.08+state.powerProgress*1.76;
   for(const l of lights)l.intensity=8+state.powerProgress*(low?215:240);
   for(const [i,p] of pumpRotors.entries())p.rotation.z=state.powerProgress*time*(6.4+i*.7);
  },stats:()=>({batches:body.meshes.length+top.meshes.length+leaf.meshes.length,authoredPumps:3})};
}
