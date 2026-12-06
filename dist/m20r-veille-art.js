import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';
import {VEILLE as V,VEILLE_DECKS,VEILLE_SOLIDS} from './m20r-veille-plan.js';

export function buildVeille(T,scene,{low=false}={}){
 const root=new T.Group(),roof=new T.Group(),door=new T.Group();
 scene.add(root);root.name='CONVERGENCE / Salle de veille';root.add(roof,door);
 const std=(color,roughness,metalness=0,more)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...more});
 const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const M={
  concrete:std(0x756b62,.83,.03),floor:std(0x6d6154,.43,.12),iron:std(0x777e84,.63,.40),
  coal:std(0x333139,.63,.24),black:std(0x252326,.79,.06),wood:std(0x7d492a,.58,.04),
  grain:std(0x5e3a23,.68,.02),bronze:std(0x8e6e45,.53,.42),silver:std(0xa6a198,.43,.42),
  paper:std(0xd0baa1,.95),cotton:std(0x66515e,.87),paint:std(0x8e754a,.72,.08),
  leaf:std(0x4d5429,.78),fern:std(0x717447,.79),stem:std(0x585334,.82),soil:std(0x342d25,.96),petal:std(0xbc7b80,.72),
  glass:std(0xe4dacc,.2,.13,{transparent:true,opacity:.115,depthWrite:false}),amber:lit(0xffcc89),
  pink:lit(0xff87b6),blue:lit(0x72c7ff),cool:lit(0xb9cbd0)
 };
 for(const k of ['concrete','coal','black','wood']){M[k].emissive.setHex(0x281e17);M[k].emissiveIntensity=.20;}
 const scale={concrete:3.47,floor:3.05,iron:2.55};
 const loader=new T.TextureLoader(),jobs=[];
 for(const [k,path,tags] of [
  ['concrete','ligne9/l9-concrete_wall_006',['diff','nor','rough']],
  ['floor','cc0/concrete_floor',['diff','normal','rough']],
  ['iron','ligne9/l9-metal_plate',['diff','nor','rough']]
 ])tags.forEach((v,i)=>jobs.push(loader.loadAsync(new URL('./assets/'+path+'_'+v+'_512.jpg',import.meta.url).href).then(m=>{
  if(i===0)m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;
  M[k][['map','normalMap','roughnessMap'][i]]=m;M[k].normalScale.setScalar(low?.27:.49);M[k].needsUpdate=true;
 },()=>{})));
 const stat=new Assembly(),top=new Assembly(),leaf=new Assembly(),glazing=new Assembly();let a=stat;
 function add(k,g,xf){
  const sc=scale[k];
  if(sc){
   const b=g.index?g.toNonIndexed():g.clone();if(xf)b.applyMatrix4(xf);
   const p=b.attributes.position,n=b.attributes.normal,uv=new Float32Array(p.count*2);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
    uv[2*i]=(nx>ny&&nx>nz?z:x)/sc;uv[2*i+1]=(ny>nx&&ny>nz?z:y)/sc;
   }
   b.setAttribute('uv',new T.BufferAttribute(uv,2));a.add(b,M[k],null,false);b.dispose();
  }else (k==='glass'?glazing:a).add(g,M[k],xf,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.054,rot=[0,0,0])=>add(k,r<.006?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,Math.min(r,w/3,h/3,d/3),1),matrix([x,y,z],rot));
 const bar=(k,s,t,r,r1=r,n=low?7:10)=>add(k,limb(s,t,r,r1,n),null);
 const tube=(k,pts,r)=>add(k,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),13,r,low?6:8,false),null);
 const cut=(k,pts,x,y,z,w)=>add(k,profile(pts,w,.02),matrix([x,y,z]));
 const bolt=(x,y,z)=>bar('bronze',[x,y,z],[x,y,z+.03],.031,.031,6);
 const lights=[];
 function light(c,l,x,y,z,d){const t=new T.PointLight(c,l,d,2);t.position.set(x,y,z);root.add(t);lights.push(t);}
 function plate(x,y,z,text,sub,w,h,color='#dcd0bc'){
  const c=document.createElement('canvas');c.width=512;c.height=144;
  const g=c.getContext('2d');g.fillStyle='#242123';g.fillRect(0,0,512,144);
  g.strokeStyle='#7d6855';g.lineWidth=5;g.strokeRect(4,4,504,136);
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='600 55px Georgia';g.fillText(text,256,57);
  g.font='600 24px sans-serif';g.fillStyle='#c9b9a2';g.fillText(sub,256,109);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,color:0xe9e0d9}));mesh.position.set(x,y,z);root.add(mesh);
 }
 function lamp(x,y,z){
  box('bronze',x,y,z, .26,.91,.26,.056);box('coal',x,y,z+.14,.169,.79,.10,.045);
  box('amber',x,y,z+.20,.101,.66,.032,.016);
  for(const s of [-1,1])box('silver',x,y+s*.36,z+.153,.227,.072,.16,.026);
 }
 for(const d of VEILLE_DECKS){
  const w=d.x1-d.x0,l=d.z1-d.z0,x=(d.x0+d.x1)*.5,z=(d.z0+d.z1)*.5;
  box('floor',x,-.27,z,w,.54,l,.13);
  const c=Math.ceil(w/2.42),r=Math.ceil(l/2.56);
  for(let i=0;i<c;i++)for(let j=0;j<r;j++)
   box('floor',d.x0+(i+.5)*w/c,-.05,d.z0+(j+.5)*l/r,w/c-.029,.102,l/r-.035,.013);
 }
 for(let i=0;i<6;i++){
  const z=-220-i*2.83;
  box('black',1.55,.006,z,.58,.017,2.7,.009);
  for(let j=0;j<26;j++)box('coal',1.55,.017,z-1.26+j*.10,.54,.017,.041,.004);
  for(const x of [1.26,1.84])box('iron',x,.014,z,.046,.026,2.7,.004);
 }
 for(const s of VEILLE_SOLIDS){
  const corridor=s.id.startsWith('liaison')||s.id.startsWith('sas')||s.id.startsWith('butée');
  const h=corridor?4.7:V.h,longX=s.hx>s.hz;
  const n=Math.ceil(Math.max(s.hx,s.hz)*2/3.2);
  for(let j=0;j<n;j++){
   const k=(j+.5)/n*2-1;
   box('concrete',s.x+(longX?k*s.hx:0),h*.5,s.z+(longX?0:k*s.hz),
       s.hx*2/(longX?n:1)+.004,h,s.hz*2/(longX?1:n)+.004,.074);
  }
  if(!corridor)box('coal',s.x,.21,s.z,s.hx*2+.10,.42,s.hz*2+.10,.025);
 }
 a=top;
 box('coal',1.55,V.h,-228.77,18.9,.26,20.74,.116);
 box('coal',1.55,4.76,-215.85,4.66,.25,5.08,.115);
 box('coal',8.38,4.77,-242.60,4.31,.27,7.36,.096);
 for(let i=0;i<5;i++){
  const z=-219.33-i*4.64;
  box('iron',1.55,5.23,z,18.55,.48,.66,.087);
  for(const s of [-1,1])cut('coal',[[0,0],[s*1.6,1.2],[0,1.2]],1.55-s*9.17,4.13,z,.44);
 }
 for(const x of [-5.46,8.48]){
  bar('coal',[x,5.10,-219.3],[x,5.10,-238.8],.12);
  bar('iron',[x+.24,5.08,-219.3],[x+.24,5.08,-238.8],.075);
  for(let i=0;i<5;i++)box('iron',x,5.32,-221-i*4.02,.52,.52,.13,.048);
 }
 for(let i=0;i<2;i++){
  const z=-221.9-i*6.22;
  box('coal',1.55,5.15,z,.55,.26,2.05,.075);
  box('amber',1.55,4.993,z,.40,.06,1.74,.02);
 }
 a=stat;
 for(const x of [-7.64,-3.75,1.55,6.91]){
  box('iron',x,2.82,-238.85,.41,5.56,.64,.097);
  box('black',x,2.82,-238.46,.11,4.98,.09,.032);
  box('bronze',x,.53,-238.60,.55,.76,.62,.055);
 }
 for(const x of [-5.1,1.55,6.91]){
  box('iron',x,.55,-237.75,.65,1.10,.60,.065);
  box('bronze',x,1.08,-237.75,.76,.12,.67,.031);
  box('black',x,1.37,-237.75,.42,.45,.43,.055);
  box('amber',x,1.38,-237.52,.316,.329,.037,.026);
  for(const s of [-1,1])box('bronze',x+s*.186,1.38,-237.51,.045,.39,.066,.013);
 }
 for(const [x,p] of [[-7.4,1],[10.5,-1]])for(const z of [-221.63,-231.36]){
  box('iron',x,2.65,z,.56,4.98,.49,.088);
  lamp(x+p*.01,2.65,z+.26);
 }
 light(0xffd0a1,57,1.55,4.72,-227.56,16);
 light(0xffbe87,38,-6.49,2.87,-230.44,12);
 light(0xffbb7a,42,9.58,2.79,-230.34,12);
 light(0xffd49f,24,1.55,1.59,-237.15,9);
 light(0xb5c4db,25,1.55,3.8,-215.05,9);
 function bench(x,z){
  for(const s of [-1,1]){
   const p=x+s*1.75;
   cut('iron',[[-.12,0],[.12,0],[.19,.47],[.103,.62],[.081,.87],[-.13,.87],[-.21,.53]],p,0,z,.62);
   box('coal',p,.054,z,.32,.11,.80,.036);
   bar('bronze',[p,.60,z+.31],[p,.84,z+.32],.042);
   bar('bronze',[p,.64,z-.31],[p,.84,z-.29],.042);
   bar('wood',[p,.83,z-.32],[p,.83,z+.37],.067,.064);
   for(const w of [-1,1])bolt(p,.105,z+w*.33);
  }
  for(const dz of [-.26,-.085,.09,.264]){
   box('wood',x,.532,z+dz,3.69,.105,.15,.035);
   box('grain',x,.589,z+dz+.033,3.56,.013,.012,.004);
  }
  for(let i=0;i<3;i++){
   box(i===1?'grain':'wood',x,.729+i*.17,z+.275+i*.034,3.67,.147,.096,.041,[-.17,0,0]);
   for(const p of [-1.6,0,1.6])bolt(x+p,.73+i*.17,z+.311+i*.034);
  }
 }
 for(const m of V.monuments)bench(m.x,-227.65);
 function palm(x,y,z,height,phase){
  for(let i=0;i<(low?7:10);i++){
   const a=phase+i*2.39996,h=height*(.73-(i%3)*.153),dx=Math.sin(a)*h,dz=Math.cos(a)*h;
   const tr=(t,v=0)=>[x+dx*t+Math.cos(a)*v,y+h*(1.55*t-.81*t*t),z+dz*t-Math.sin(a)*v];
   const p=[tr(0),tr(.35),tr(.7),tr(1)];
   tube('stem',p,.016);
   const vertices=[];
   const push=(...vs)=>vs.forEach(v=>vertices.push(...v));
   for(let j=1;j<=6;j++){
    const t=j/7,w=(1-t)*h*.22;
    for(const s of [-1,1]){
     const start=tr(t-.044),tip=tr(t+.16,w*s),mid=tr(t+.057,w*s*.62),end=tr(t+.027);
     mid[1]+=.024;push(start,tip,mid,mid,tip,end);
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
   add(i%3===0?'fern':'leaf',g,null);
  }
 }
 for(let i=0;i<3;i++){
  const z=-224.88-i*2.29;
  box('concrete',9.39,.42,z,2.00,.84,2.23,.093);box('soil',9.39,.863,z,1.86,.045,2.12,.025);
  for(const x of [8.44,10.36])box('iron',x,.86,z,.121,.113,2.25,.04);
  palm(9.08,.88,z+.35,.79,i);palm(9.88,.88,z-.47,.93,i+1.5);
 }
 for(const x of [8.37,10.4])bar('bronze',[x,1.18,-230.69],[x,1.18,-223.72],.041);
 for(let i=0;i<7;i++)bar('iron',[8.38,.67,-223.77-i*1.15],[8.38,1.2,-223.77-i*1.15],.045,.04);
 // Hanging leaves follow the exposed water line and stay out of reach.
 for(const x of [-6.91,9.96])for(let i=0;i<3;i++){
  const z=-234.56-i*.69, y=5.28, drop=.64+i*.31;
  tube('stem',[[x,y,z],[x+.15,y-drop*.36,z+.066],[x-.085,y-drop*.75,z],[x+.04,y-drop,z+.09]],.017);
  for(let j=0;j<7;j++){
   const t=j/7,dx=j%2===0?.12:-.14;
   const xx=x+Math.sin(j*.72)*.11,yy=y-t*drop,zz=z+Math.sin(j*1.3)*.06;
   cut(j%3===0?'fern':'leaf',[[0,0],[dx*.7,.044],[dx,-.024],[dx*.61,-.080]],xx,yy,zz,.009);
  }
 }
 function book(x,y,z,cover,rot=0){
  box('paper',x,y,z,.39,.055,.29,.018,[0,rot,0]);
  for(const dy of [-.034,.035])box(cover,x,y+dy,z,.411,.018,.318,.009,[0,rot,0]);
  box(cover,x-.202*Math.cos(rot),y,z+.202*Math.sin(rot),.047,.082,.314,.017,[0,rot,0]);
 }
 box('iron',-6.46,.48,-229.12,1.70,.96,2.36,.091);box('bronze',-6.46,1.03,-229.12,1.78,.14,2.43,.066);
 for(let i=0;i<3;i++)book(-6.19,1.12+i*.077,-228.72,'cotton',i*.11);
 const lampBase=[-7.04,1.18,-229.98],lampJoint=[-7.05,1.68,-229.95],lampTip=[-6.55,1.78,-229.85];
 bar('iron',[-7.04,1.11,-229.98],lampBase,.17,.12);
 bar('bronze',lampBase,lampJoint,.042);bar('bronze',lampJoint,lampTip,.043);
 bar('black',[-6.55,1.73,-229.85],[-6.55,1.875,-229.85],.23,.074,14);
 bar('amber',[-6.55,1.721,-229.85],[-6.55,1.729,-229.85],.197,.191,13);
 box('iron',-6.43,.79,-236.44,1.37,1.58,1.28,.074);
 box('coal',-6.43,2.11,-236.94,1.34,1.16,.22,.077);
 for(const y of [1.63,2.11,2.59]){
  box('wood',-6.43,y,-236.47,1.42,.105,1.14,.033);
  for(let i=0;i<4;i++)box(i%2===0?'paper':'cotton',-6.90+i*.22,y+.18,-236.55,.113,.28,.19,.018,[0,0,i===3?.24:0]);
 }
 for(const [i,m] of V.monuments.entries()){
  const {x,z}=m,mode=i?'blue':'pink';
  box('iron',x,.47,z,3.24,.94,1.36,.113);
  box(i?'coal':'bronze',x,.94,z,3.28,.154,1.39,.067);
  for(const d of [-1,1]){
   box('coal',x+d*.76,.49,z+.668,1.43,.62,.081,.065);
   box('silver',x+d*.75,.67,z+.724,.38,.037,.029,.010);
   for(const v of [-1,1])bolt(x+d*.76+v*.63,.27,z+.715);
  }
  plate(x,1.05,z+.738,m.name,m.id,1.25,.35,i?'#c5e0e9':'#f1d0d5');
  for(const dx of [-1,1]){
   for(const dz of [-1,1])box('bronze',x+dx*1.527,2.12,z+dz*.636,.083,2.18,.093,.027);
   box('glass',x+dx*1.505,2.08,z,.018,2.11,1.247,.006);
  }
  box('glass',x,2.125,z+.627,3.01,2.09,.018,.006);
  box('glass',x,3.167,z,3.00,.019,1.24,.006);
  box('bronze',x,3.185,z+.621,3.17,.102,.136,.04);
  box(mode,x,3.113,z+.462,2.74,.031,.067,.017);
  box('coal',x,1.06,z,3.043,.08,1.18,.033);
  tube(i?'iron':'coal',[[x,3.23,z-.65],[x,3.55,z-.93],[x+.09,4.06,z-.93],[x+.17,5.09,z-.93]],.047);
  // A rear wash is fed by a second strip on the back of each vitrine.
  box('bronze',x,3.185,z-.607,3.15,.095,.13,.04);
  box(mode,x,3.132,z-.603,2.70,.032,.066,.016);
  light(i?0x55bfff:0xef6c9e,27,x,3.32,z-.71,6.2);
  box('wood',x-.75,1.143,z-.15,.72,.088,.37,.025,[0,.09,0]);
  box('bronze',x-.75,1.35,z-.23,.56,.37,.041,.049,[-.29,0,0]);
  box(i?'iron':'paper',x-.75,1.35,z-.202,.47,.283,.015,.022,[-.29,0,0]);
  for(let n=0;n<3;n++)box('coal',x-.75,1.296+n*.057,z-.183,.34-(n%2)*.07,.009,.008,.003,[-.29,0,0]);
  if(i===0){
   book(x+.10,1.16,z+.13,'cotton',-.24);
   bar('bronze',[x+.884,1.085,z-.106],[x+.884,1.245,z-.106],.165,.134,14);
   bar('glass',[x+.884,1.245,z-.106],[x+.884,1.47,z-.106],.09,.064,14);
   for(let k=0;k<3;k++){
    const tip=[x+.92+(k-1)*.15,1.94+(k%2)*.24,z-.09+k*.07];
    tube('stem',[[x+.884,1.25,z-.107],[x+.875,1.57,z-.118],tip],.013);
    for(let j=0;j<5;j++){
     const a=j*6.283/5;
     bar('petal',[tip[0],tip[1],tip[2]],[tip[0]+Math.cos(a)*.09,tip[1]+.045,tip[2]+Math.sin(a)*.09],.029,.056,8);
    }
   }
  }else{
   box('bronze',x+.82,1.15,z+.04,.76,.133,.45,.062);
   for(const s of [-1,1])bar('iron',[x+.82+s*.284,1.20,z+.04],[x+.82+s*.284,1.61,z+.04],.048,.04);
   bar('iron',[x+.49,1.59,z+.04],[x+1.15,1.59,z+.04],.066,.066,14);
   for(let j=0;j<4;j++)bar('silver',[x+.61+j*.135,1.59,z+.04],[x+.655+j*.135,1.59,z+.04],.091,.081,14);
   book(x+.04,1.16,z+.176,'coal',.24);
  }
 }
 const G=V.gate;
 for(const s of [-1,1]){
  const x=G.x+s*2.04;
  box('iron',x,2.27,G.z,.38,4.55,.61,.077);box('bronze',x,2.04,G.z+.32,.105,3.38,.078,.042);
 }
 box('iron',G.x,4.47,G.z,4.03,.53,.85,.105);
 plate(G.x,4.48,G.z+.436,'DERNIÈRE LIGNE','ACCÈS TECHNIQUE',1.46,.35);
 a=leaf;
 box('coal',G.x,2.09,G.z,3.76,4.18,.45,.134);
 for(const s of [-1,1])cut('iron',[[s*.14,.25],[s*1.63,.65],[s*1.68,3.35],[s*.14,3.84]],G.x,0,G.z+.218,.128);
 box('bronze',G.x,2.29,G.z+.306,.57,.086,.038,.023);
 a=stat;
 box('iron',V.release.x,1.22,V.release.z,.42,.84,.64,.083);
 box('bronze',V.release.x-.229,1.361,V.release.z,.06,.427,.43,.034);
 box('cool',V.release.x-.262,1.51,V.release.z,.028,.082,.24,.016);
 const lever=new T.Group();root.add(lever);lever.position.set(V.release.x-.257,1.19,V.release.z);
 const leverMat=M.black;
 const handle=new T.Mesh(bevelBox(.13,.21,.096,.027,1),leverMat);handle.position.set(-.062,.081,0);lever.add(handle);
 lever.rotation.z=.42;
 box('iron',9.99,.64,V.finish.z,.60,1.26,.78,.073);
 box('bronze',9.99,1.28,V.finish.z,.63,.11,.83,.032,[0,0,-.17]);
 box('cool',9.88,1.35,V.finish.z,.33,.041,.291,.018,[0,0,-.17]);
 light(0xd5dce1,35,8.37,3.87,-242,10);
 const batches=[];
 for(const [assembly,parent] of [[stat,root],[top,roof],[leaf,door],[glazing,root]]){
  batches.push(...assembly.build(parent));
  for(const item of assembly.items)item.geometry.dispose();assembly.items.length=0;
 }
 return {ready:Promise.all(jobs),update(state,visible,cutaway=false){
  root.visible=visible;roof.visible=!cutaway;if(!visible)return;
  door.position.y=state.veilleGate*5.31;lever.rotation.z=.42-state.veilleGate*1.48;
 },stats:()=>({batches:batches.length,monuments:V.monuments.length,lights:lights.length,triangles:batches.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)})};
}
