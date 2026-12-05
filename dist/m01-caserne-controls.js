// Caserne 07: two authored props fitted to the existing interactive anchors.
// The valve's fixed pipework and rotating wheel are separate merged assemblies.
import {Assembly, limb, matrix} from './geo.js';

function batch(T,root,low,name){
  const a=new Assembly();
  function add(g,m,p,rot){
    a.add(g,m,p?matrix(p,rot):null,!low);
    g.dispose();
  }
  function block(m,d,p,rot){
    add(new T.BoxGeometry(...d),m,p,rot);
  }
  function tube(m,p,r1,r2,h,rot){
    add(new T.CylinderGeometry(r2,r1,h,low?8:14),m,p,rot);
  }
  function strut(m,a,b,r1,r2=r1){
    add(limb(a,b,r1,r2,low?6:10),m);
  }
  function finish(){
    const meshes=a.build(root,{name});
    for(const i of a.items)i.geometry.dispose();
    a.items.length=0;
    for(const m of meshes)m.receiveShadow=!low;
    return meshes;
  }
  return {add,block,tube,strut,finish};
}

export function buildCaserneFuelValve(T,root,{M,low=false}){
  const fixed=batch(T,root,low,'AEGIS 07 / Corps de vanne et tuyauterie');
  const pipeZ=.215, centerY=1.10, axial=[Math.PI/2,0,0];
  fixed.tube(M.steel,[0,1.20,pipeZ],.044,.044,2.4);
  for(const yy of [.40,1.84]){
    fixed.block(M.dark,[.21,.105,.043],[0,yy,.066]);
    fixed.strut(M.steel,[0,yy,.075],[0,yy,pipeZ-.025],.023);
    fixed.tube(M.plate,[0,yy,pipeZ],.056,.056,.038);
  }
  fixed.tube(M.rust,[0,centerY,pipeZ],.113,.113,.27);
  for(const yy of [.94,1.26]){
    fixed.tube(M.plate,[0,yy,pipeZ],.110,.110,.037);
    for(let i=0;i<6;i++) {
      const t=i*Math.PI/3;
      fixed.tube(M.dark,[Math.cos(t)*.083,yy+.023,pipeZ+Math.sin(t)*.083],.011,.011,.018);
    }
  }
  fixed.tube(M.steel,[0,centerY,.388],.044,.037,.261,axial);
  fixed.tube(M.plate,[0,centerY,.439],.056,.056,.040,axial);
  fixed.block(M.yellow,[.122,.042,.006],[0,1.42,.105]);
  fixed.finish();

  const wheel=new T.Group();
  wheel.name='AEGIS 07 / Volant à trois rayons';
  wheel.position.set(0,centerY,.515);
  root.add(wheel);
  const rotate=batch(T,wheel,low,'AEGIS 07 / Couronne, rayons et moyeu');
  rotate.add(new T.TorusGeometry(.166,.019,low?6:8,low?18:28),M.red);
  for(let i=0;i<3;i++){
    const t=Math.PI*.5+i*Math.PI*2/3,c=Math.cos(t),s=Math.sin(t);
    rotate.strut(M.red,[c*.039,s*.039,.011],[c*.150,s*.150,0],.021,.014);
  }
  rotate.tube(M.dark,[0,0,.013],.044,.044,.040,axial);
  rotate.tube(M.steel,[0,0,.037],.024,.027,.014,axial);
  rotate.finish();
  return wheel;
}

export function buildCaserneRadio(T,root,{M,top,low=false}){
  const base=new T.Group();
  base.name='AEGIS 07 / Poste de veille, canal 07';
  base.position.set(0,top,-.238);
  root.add(base);
  const a=batch(T,base,low,'AEGIS 07 / Châssis du poste radio');
  // Section [profondeur, hauteur] : capot bas, façade inclinée, épaulement ventilé.
  const contour=[[-.217,.019],[.208,.019],[.214,.062],[.150,.260],
    [.100,.291],[-.186,.291],[-.217,.260]];
  function sideProfile(width,x,m){
    const s=new T.Shape();
    contour.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));
    s.closePath();
    a.add(new T.ExtrudeGeometry(s,{depth:width,bevelEnabled:false}),m,
      [x+width/2,0,0],[0,-Math.PI/2,0]);
  }
  sideProfile(.54,0,M.paintedMetal);
  for(const x of [-.282,.282]){
    sideProfile(.022,x,M.dark);
    for(const z of [-.155,.145])a.block(M.black,[.06,.024,.080],[x,.012,z]);
  }
  const theta=-Math.atan2(.064,.198);
  const face=[theta,0,0], axial=[Math.PI/2+theta,0,0];
  const front=(y,offset=0)=>.214-(y-.062)*.064/.198+offset;
  a.block(M.dark,[.253,.101,.012],[-.120,.193,front(.193,.009)],face);
  a.block(M.screenOff,[.224,.073,.006],[-.120,.193,front(.193,.017)],face);
  for(let j=0;j<7;j++){
    const y=.178+.005*(j%3);
    a.block(M.amber,[.010,.018+(.007*(j%3)),.004],[-.207+j*.027,y,front(y,.023)],face);
  }
  a.block(M.amber,[.102,.008,.004],[-.154,.214,front(.214,.023)],face);
  for(let j=0;j<6;j++){
    const y=.147+j*.011;
    a.block(M.black,[.116,.005,.009],[.117,y,front(y,.012)],face);
  }
  for(const [x,y,r] of [[.224,.200,.032],[.218,.111,.025]]){
    a.tube(M.steel,[x,y,front(y,.016)],r+.009,r+.009,.016,axial);
    a.tube(M.dark,[x,y,front(y,.032)],r,r*.90,.025,axial);
    a.block(M.white,[.008,.014,.006],[x,y+.010,front(y,.052)],face);
  }
  for(const x of [-.20,-.134,-.068])a.block(M.dark,[.041,.025,.014],[x,.098,front(.098,.014)],face);
  for(const z of [-.16,-.122,-.084,-.046])a.block(M.dark,[.26,.006,.010],[.015,.294,z]);
  a.tube(M.steel,[.205,.313,-.157],.026,.018,.061);
  a.strut(M.dark,[.205,.343,-.157],[.278,.722,-.196],.013,.005);
  a.finish();
  return base;
}

export function veilleLockerBay(row, action) {
  // The target is a single compartment on the room-facing side of the west row.
  if(row.hz<=row.hx||row.x+row.hx>=action.x||Math.abs(row.z-action.z)>=row.hz)return null;
  const count=Math.round(2*row.hz/.6), pitch=2*row.hz/count;
  const index=Math.min(count-1,Math.floor((action.z-row.z+row.hz)/pitch));
  return {index,pitch,x:row.x+row.hx,z:row.z-row.hz+(index+.5)*pitch,height:row.height};
}

export const VEILLE_LOCKER_OPEN=-1.42;
export function buildVeilleLocker(T,root,{M,bay,low=false,photoMaterial}){
  const {x,z,height:h,pitch}=bay;
  const wide=pitch-.067, half=wide*.5, hingeZ=z+half-.012;
  const a=batch(T,root,low,'AEGIS 07 / Niche du casier Veille');
  a.block(M.dark,[.034,h-.21,wide],[x-.74,h*.5,z]);
  for(const zEdge of [z-half,z+half]){
    a.block(M.plate,[.051,h-.12,.031],[x-.040,h*.5,zEdge]);
    a.block(M.paintedMetal,[.66,h-.20,.027],[x-.375,h*.5,zEdge]);
  }
  for(const y of [.13,1.30,h-.12])a.block(M.plate,[.70,.037,wide],[x-.383,y,z]);
  a.strut(M.steel,[x-.15,1.29,z-half+.018],[x-.15,1.29,z+half-.018],.013);
  // A printed frame is clipped to the inner back panel; nothing floats in the aisle.
  a.block(M.paper,[.012,.194,.151],[x-.705,1.505,z+.052],[.085,0,0]);
  if(photoMaterial)a.add(new T.PlaneGeometry(.136,.161),photoMaterial,[x-.697,1.519,z+.051],[.085,Math.PI/2,0]);
  a.block(M.steel,[.019,.031,.026],[x-.690,1.595,z+.054]);
  const top=.114, base=h-.181, mid=(top+base)/2;
  for(const y of [.31,h-.35])a.tube(M.steel,[x+.008,y,hingeZ],.021,.021,.106);
  a.finish();
  const pivot=new T.Group();
  pivot.name='AEGIS 07 / Porte du casier Veille';
  pivot.position.set(x+.009,0,hingeZ);
  root.add(pivot);
  const d=batch(T,pivot,low,'AEGIS 07 / Porte, renfort et poignée Veille');
  const u=-half+.012, tall=base-top;
  d.block(M.paintedMetal,[.029,tall,wide],[0,mid,u]);
  for(const edge of [u-half+.020,u+half-.020]){
    d.block(M.plate,[.032,tall-.045,.019],[-.016,mid,edge]);
  }
  for(const y of [.31,h-.35]){
    d.block(M.steel,[.034,.080,.072],[.005,y,-.021]);
  }
  for(let i=0;i<5;i++)d.block(M.dark,[.006,.010,wide*.55],[.018,base-.22-i*.031,u]);
  d.block(M.dark,[.018,.198,.071],[.019,.99,-wide+.071]);
  d.strut(M.steel,[.051,.91,-wide+.071],[.051,1.05,-wide+.071],.011);
  for(const y of [.91,1.05])d.strut(M.steel,[.021,y,-wide+.071],[.051,y,-wide+.071],.011);
  d.block(M.plate,[.010,.061,.163],[.019,1.56,u]);
  d.block(M.paper,[.005,.046,.138],[.026,1.56,u]);
  d.finish();
  return pivot;
}
