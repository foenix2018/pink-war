import { Assembly, bevelBox, limb, matrix, profile } from './geo.js';
import { PINK as P, PINK_DECKS } from './m20r-pink-plan.js';

export function buildPinkChamber(T,scene,{low=false}={}){
 const root=new T.Group(),roof=new T.Group(),leafRoot=new T.Group();
 root.name='CONVERGENCE / Chambre PINK';root.add(roof,leafRoot);scene.add(root);
 const mk=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:T.DoubleSide});
 const glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const M={floor:mk(0x8996a6,.79,.07),wall:mk(0x717e8d,.87,.04),iron:mk(0xa6b2be,.62,.31),
   graphite:mk(0x394550,.66,.29),shadow:mk(0x202838,.87,.12),alloy:mk(0xaeb6bf,.51,.49),
   ivory:mk(0xaaa79d,.81,.07),black:mk(0x2d313a,.91,.12),pad:mk(0x676772,.88,.04),
   brass:mk(0x99774e,.55,.31),pinktrim:mk(0x785061,.67,.29),bluetrim:mk(0x42647a,.62,.35),
   darkGlass:mk(0x274251,.37,.14),ivoryLamp:glow(0xf4e4d7),white:glow(0xd0e4fc),
   amber:glow(0xf6bb83),ok:glow(0x91dfaf)
 };
 const lit=(color)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.32,roughness:.36,metalness:.18});
 M.litPink=lit(0xf158a4);M.litBlue=lit(0x55adf5);
 const scale={floor:3.88,wall:5.22,iron:2.68},tex=new T.TextureLoader(),jobs=[];
 for(const [k,path,tags] of [['floor','cc0/concrete_floor',['diff','normal','rough']],['wall','ligne9/l9-concrete_wall_006',['diff','nor','rough']],['iron','ligne9/l9-metal_plate',['diff','nor','rough']]])
  tags.forEach((v,i)=>jobs.push(tex.loadAsync(new URL('./assets/'+path+'_'+v+'_512.jpg',import.meta.url).href).then(m=>{
   m.wrapS=m.wrapT=T.RepeatWrapping;if(i===0)m.colorSpace=T.SRGBColorSpace;
   M[k][['map','normalMap','roughnessMap'][i]]=m;M[k].normalScale.setScalar(low?.23:.43);M[k].needsUpdate=true;
  },()=>{})));
 const stat=new Assembly(),top=new Assembly(),leaf=new Assembly();let a=stat;
 function add(g,k,m=null){
  if(!M[k])throw Error('Matériau Chambre PINK absent : '+k);
  if(scale[k]){
   const b=g.index?g.toNonIndexed():g.clone();if(m)b.applyMatrix4(m);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2),d=scale[k];
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    uv[i*2]=(nx>ny&&nx>nz?z:x)/d;uv[i*2+1]=(ny>nx&&ny>nz?z:y)/d;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,M[k],null,false);b.dispose();
  }else a.add(g,M[k],m,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.075,rot=[0,0,0])=>add(bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1),k,matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?8:12)=>add(limb(s,t,r,r1,n),k);
 const tube=(k,points,r,n=13)=>{
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal'),n,r,low?7:10,false),k);
 };
 const contour=(k,points,x,y,z,w)=>add(profile(points,w,.03),k,matrix([x,y,z]));
 const ring=(k,x,y,z,r,w,arc=2*Math.PI)=>add(new T.TorusGeometry(r,w,low?6:9,low?27:42,arc),k,matrix([x,y,z],[-Math.PI/2,0,0]));
 const barrel=(k,x,y,z,r0,r1,h,n=low?12:22)=>bar(k,[x,y-h*.5,z],[x,y+h*.5,z],r0,r1,n);
 const suspendedLamp=(x,y,z,kind='white')=>{
   box('shadow',x,y+.184,z,.69,.34,2.52,.12);box('alloy',x,y+.045,z,.48,.156,2.32,.068);
   box(kind,x,y-.048,z,.33,.041,1.98,.016);
   for(const s of [-1,1])box('graphite',x,y+.05,z+s*1.04,.55,.22,.26,.043);
 };
 for(const p of PINK_DECKS){
  const w=p.x1-p.x0,l=p.z1-p.z0,x=(p.x0+p.x1)*.5,z=(p.z0+p.z1)*.5;
  box('floor',x,-.29,z,w,.58,l,.135);
  const c=Math.ceil(w/2.84),r=Math.ceil(l/3.07);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)
   box('floor',p.x0+(i+.5)*w/c,-.05,p.z0+(j+.5)*l/r,w/c-.031,.102,l/r-.033,.019);
 }
 // Flush guide tracks split the two controlled treatment areas without a
 // glowing interaction circle, and leave the centre circulation open.
 for(const s of [-1,1]){
  const x=P.x+s*2.35;
  box('shadow',x,.006,-143.25,.236,.028,30.28,.01);
  for(let i=0;i<(low?25:44);i++){
   const z=-128.76-i*(low?1.19:.664);
   box('alloy',x,.021,z,.194,.019,.082,.009);
  }
  box('graphite',P.x+s*4.86,.014,-143.25,.09,.021,30.1,.009);
 }
 for(const s of [-1,1]){
  const x=s>0?P.right-.02:P.left+.02;
  for(let i=0;i<7;i++){
   const z=-128.82-i*4.82;
   box('wall',x,4.35,z,.94,8.7,4.85,.19);
   box('graphite',x-s*.40,2.71,z,.28,4.14,4.18,.117);
   box('shadow',x-s*.55,3.54,z,.15,1.46,3.37,.14);
   box(i%2===0?'darkGlass':'iron',x-s*.65,3.54,z,.092,1.19,3.08,.099);
   for(const q of [-1,1]){
    box('alloy',x-s*.74,3.52,z+q*1.57,.14,1.32,.16,.056);
    box('graphite',x-s*.46,5.65,z+q*1.95,.42,3.36,.41,.122);
   }
   box('alloy',x-s*.74,2.86,z,.103,.119,3.21,.038);
   for(let j=0;j<5;j++)box('alloy',x-s*.706,2.79,z+(j-2)*.53,.042,.062,.28,.018);
  }
  for(const z of [-131.2,-138.7,-147.5,-153.4]){
   const k=x-s*.83;
   tube('black',[[k,2.97,z],[k,4.59,z],[k-s*.15,5.41,z+.58],[k-s*.46,5.93,z+1.6],[k-s*1.65,7.44,z+2.55]],.111,16);
   bar('alloy',[k-.03,4.77,z+.16],[k-s*.44,4.77,z+.16],.062);
  }
 }
 for(const [z,d] of [[P.front,.88],[P.gate.z,1.05]]){
  box('wall',-5.973,4.32,z,10.65,8.64,d,.25);
  box('wall',9.05,4.32,z,10.65,8.64,d,.25);
  box('graphite',P.x,6.68,z,4.55,3.86,d+.22,.31);
  for(const s of [-1,1]){
   box('iron',P.x+s*2.35,2.24,z+.15,.52,4.49,1.27,.155);
   box('white',P.x+s*2.297,2.21,z+.842,.083,2.20,.055,.018);
  }
 }
 for(const s of [-1,1]){
  box('wall',1.55+s*2.32,2.56,-123.22,.58,5.15,6.33,.14);
  box('wall',1.55+s*2.32,2.58,-162.48,.57,5.16,7.83,.15);
 }
 box('wall',1.55,2.54,-166.34,4.67,5.1,.44,.17);
 box('iron',1.55,2.49,-166.137,3.78,4.55,.27,.25);
 box('shadow',1.55,2.35,-165.965,3.64,4.19,.15,.23);
 box('white',1.55,2.91,-165.89,1.64,.077,.050,.016);
 const statusLights=[],coloredLights=[];
 for(const s of P.stations){
  const {x,z,side}=s,pink=side<0,l=pink?'litPink':'litBlue',trim=pink?'pinktrim':'bluetrim',lamp=pink?0xf46d9c:0x72b9ff;
  const r=pink?2.12:2.08;
  // Built-up footprint and measured layered rims, not an activation disc.
  box('graphite',x,.13,z,4.50,.26,5.48,.70);
  barrel('iron',x,.32,z,2.26,2.19,.27);barrel(trim,x,.487,z,2.18,2.13,.098);
  barrel('ivory',x,.562,z,2.13,2.03,.095);
  ring('alloy',x,.605,z,2.058,.061);
  ring(l,x,.468,z,2.195,.049,Math.PI*.78);
  const cap=5.11;
  barrel('graphite',x,cap+.21,z,r+.21,r-.09,.36);
  barrel('iron',x,cap-.045,z,r+.13,r+.14,.158);
  ring('alloy',x,cap-.199,z,r+.038,.096);
  ring(l,x,cap-.30,z,r-.14,.066);
  // Segmented glazing is held by uprights and overlapping sealed arcs.
  // A 110-degree service opening on the player side keeps the chair readable.
  const glass=new T.MeshPhysicalMaterial({color:lamp,roughness:.20,metalness:.085,clearcoat:.77,clearcoatRoughness:.22,
    transparent:true,opacity:.105,side:T.DoubleSide,depthWrite:false,emissive:lamp,emissiveIntensity:.07});
  for(let i=0;i<5;i++){
   const from=(i+.16)*Math.PI*2/8+.90,end=2*Math.PI/8*.92;
   const pane=new T.Mesh(new T.CylinderGeometry(r+.01,r+.01,3.91,low?7:10,1,true,from,end),glass);
   pane.position.set(x,2.77,z);pane.renderOrder=2;root.add(pane);
   const q=from+end+.045,px=x+Math.sin(q)*r,pz=z+Math.cos(q)*r;
   bar('graphite',[px,.63,pz],[px,4.86,pz],.139,.114);
   bar('alloy',[px,.72,pz],[px,4.68,pz],.066);
   for(const v of [.81,2.48,4.61])bar(trim,[px,v,pz],[px,v+.182,pz],.185,.169,9);
  }
  for(const u of [-1,1]){
   const bx=x+u*.88;
   tunnelPipe(bx,u);
   function tunnelPipe(bx,u){
    tube('black',[[bx,5.36,z],[bx,6.02,z-.14],[bx+u*.29,6.52,z-1.11],[bx+u*.86,6.68,z-2.7],[bx+u*.87,7.35,z-4.5]],.125,17);
    tube(trim,[[bx+u*.18,5.40,z],[bx+u*.20,6.10,z-.14],[bx+u*.45,6.49,z-1.11],[bx+u*.96,6.65,z-2.70],[bx+u*1.02,7.35,z-4.50]],.047,15);
    box('alloy',bx+u*.26,5.49,z,.33,.36,.33,.085);
   }
  }
  // Empty recliner carried by two pinned scissor links, headrest and armrests.
  box('shadow',x,.79,z,.97,.37,2.10,.17);
  for(const u of [-1,1]){
   const xx=x+u*.40;
   bar('alloy',[xx,.76,z-.63],[xx,1.39,z+.47],.101,.092);
   bar('alloy',[xx,.76,z+.64],[xx,1.39,z-.49],.096,.092);
   bar('graphite',[xx-.12,1.09,z],[xx+.12,1.09,z],.145,.145,10);
   bar(trim,[xx,1.37,z-.53],[xx+u*.12,1.78,z-.44],.051);
   box('alloy',xx+u*.13,1.78,z-.20,.15,.145,.69,.055);
   box('pad',xx+u*.13,1.878,z-.20,.14,.065,.66,.028);
  }
  box('iron',x,1.40,z+.24,1.02,.16,1.24,.15,[.06,0,0]);
  box('pad',x,1.54,z+.23,.91,.16,1.12,.15,[.06,0,0]);
  box('iron',x,1.684,z-.765,.91,.17,1.04,.175,[.51,0,0]);
  box('pad',x,1.79,z-.749,.81,.155,.98,.158,[.51,0,0]);
  box('ivory',x,2.00,z-1.16,.60,.21,.328,.13,[.51,0,0]);
  box('ivory',x,1.397,z+1.08,.86,.16,.745,.13,[-.27,0,0]);
  tube('black',[[x+side*.54,1.27,z-.42],[x+side*.68,1.12,z-.63],[x+side*.41,.71,z-.88],[x+side*.36,.51,z-1.20]],.05);
  box(l,x+.568,1.59,z+.11,.038,.071,.32,.013);
  const p=new T.PointLight(lamp,0,9.3,2);
  p.position.set(x,3.31,z+.19);root.add(p);coloredLights.push(p);
 }
 for(const [i,p] of [P.pinkConsole,P.blueConsole,P.release,{x:3.24,z:-164.1}].entries()){
   const x=p.x,z=p.z,key=i===0?'litPink':i===1?'litBlue':'amber';
   box('graphite',x,.145,z,1.22,.29,1.08,.144);
   bar('iron',[x+.16,.23,z+.18],[x-.12,1.11,z-.21],.205,.150,9);
   box('alloy',x,1.15,z,1.27,.32,1.07,.145,[.23,0,0]);
   box('shadow',x,1.31,z,1.08,.083,.82,.078,[.23,0,0]);
   box('darkGlass',x,1.351,z-.121,.92,.035,.43,.037,[.23,0,0]);
   for(let k=0;k<4;k++)box(key,x+.07,1.388,z-.26+k*.087,.54,.018,.041,.009,[.23,0,0]);
   for(let j=0;j<3;j++)box(j===0?key:'alloy',x-.28+j*.21,1.317,z+.354,.108,.024,.088,.015);
   tube('black',[[x+.35,.24,z],[x+.54,.11,z-.13],[x+.73,.087,z-.66],[x+.79,.087,z-1.09]],.055,10);
   const pilot=new T.Mesh(bevelBox(.26,.061,.061,.014,1),M.amber);pilot.position.set(x+.29,1.223,z+.564);root.add(pilot);statusLights.push(pilot);
 }
 for(const [x,z,id] of [[-9.17,-137.3,-1],[12.22,-138.8,1]]){
    box('alloy',x,1.19,z,1.90,.16,3.22,.18);
    for(const s of [-1,1]){
     box('graphite',x+s*.70,.56,z,.14,1.09,2.75,.063);
     box('iron',x+s*.66,.15,z,.30,.21,2.91,.094);
    }
    for(let i=0;i<4;i++){const u=z-.83+i*.5;
     box('graphite',x-id*.24,1.51,u,.48,.53,.42,.099);
     box('white',x-id*.49,1.56,u,.033,.076,.24,.018);
    }
    box('ivory',x,1.32,z+1.17,.54,.16,.43,.071);
 }
 for(const [x,z,k] of [[-7.35,-148.05,'litPink'],[10.39,-148.05,'litBlue']]){
  box('graphite',x,.24,z,1.70,.47,3.06,.16);
  box('iron',x,1.51,z,1.65,2.1,3.06,.22);
  for(let i=0;i<6;i++){
   box(i%2?'darkGlass':'shadow',x,1.51,z-1.151+i*.459,1.76,1.72,.35,.059);
   box(k,x-1.04,1.78,z-1.151+i*.459,.042,.150,.146,.035);
  }
 }
 const g=P.gate;
 a=top;
 box('graphite',1.55,9.13,-143.43,26.86,.79,35.18,.25);
 box('graphite',1.55,5.25,-123.27,4.95,.42,6.61,.14);
 box('graphite',1.55,5.27,-162.52,4.95,.39,7.80,.14);
 for(let i=0;i<5;i++){
  const z=-129.03-i*6.92;
  box('graphite',1.55,8.55,z,25.72,.81,.77,.24);
  for(const s of [-1,1]){
   const x=P.x+s*10.91;
   bar('iron',[x,5.01,z],[x-s*2.37,7.22,z],.297,.257,8);
   bar('iron',[x-s*2.37,7.22,z],[x-s*5.0,8.41,z],.252,.215,8);
   box('alloy',x-s*2.37,7.22,z,.79,.54,.71,.13);
   suspendedLamp(1.55+s*3.47,6.87,z,i<2?'white':'ivoryLamp');
   bar('graphite',[1.55+s*3.47,7.13,z],[1.55+s*3.47,8.74,z],.073);
  }
 }
 a=leaf;
 for(let j=0;j<7;j++){
   box(j%3?'iron':'graphite',g.x,.31+j*.607,g.z,g.w,.605,.83,.122);
   box('shadow',g.x,.31+j*.607,g.z+.437,g.w-.16,.11,.14,.031);
 }
 for(const s of [-1,1])box('alloy',g.x+s*1.12,2.15,g.z+.51,.231,4.19,.22,.12);
 box('amber',g.x,2.28,g.z+.58,.55,.096,.043,.015);
 for(const [batch,parent] of [[stat,root],[top,roof],[leaf,leafRoot]]){
  batch.build(parent);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 }
 const fill=[];
 for(const [x,y,z,c,intensity,r] of [[1.55,6.95,-134,0xc0d9fc,285,22],[1.55,6.65,-148.8,0xf4ddd1,200,20],[-7.6,4.35,-136.1,0xfcebd6,122,11]]){
   const o=new T.PointLight(c,intensity,r,2);o.position.set(x,y,z);root.add(o);fill.push(o);
 }
 return {ready:Promise.all(jobs),update(state,visible,cutaway=false,time=0){
  root.visible=visible;roof.visible=!cutaway;if(!visible)return;
  leafRoot.position.y=state.pinkGate*4.72;
  for(let i=0;i<2;i++){
   const p=i===0?state.pinkCharge:state.blueCharge,mat=i===0?M.litPink:M.litBlue;
   mat.emissiveIntensity=.33+p*(1.15+.09*Math.sin(time*1.69+i));coloredLights[i].intensity=36+p*153;
   statusLights[i].material=p>.98?M.ok:M.amber;
  }
  statusLights[2].material=state.pinkReady?M.ok:M.amber;
  statusLights[3].material=state.pinkOpen?M.ok:M.amber;
 },stats:()=>({batches:stat.meshes.length+top.meshes.length+leaf.meshes.length,emptyStations:2,localLights:coloredLights.length+fill.length})};
}
