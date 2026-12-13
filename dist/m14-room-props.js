import {campaignPolishedTrim} from './campaign-polished-trim.js';
import {hardwareDisplayAtlas,hardwareAtlasUV} from './hardware-display.js';
import {compactFixedVertices} from './fixed-vertex-packing.js';
const types={
 access:['screening'],admin:['register','dispatch'],lab:['optics','samples'],data:['vault','index'],
 locks:['patch','compute'],pink:['controlcore'],arena:['aid'],transfer:['relay','mapping'],evac:['service']
};
export function planM14Furniture(plan){
 return plan.furniture.filter(p=>types[p.room]&&p.kind!=='cover').map(p=>{
  const no=Number(p.id.split('-').at(-2)),type=types[p.room][no],door=plan.doors.filter(d=>d.room===p.room).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  const face=!door?0:door.axis==='z'?Math.sign(door.x-p.x)*Math.PI/2:door.z<p.z?Math.PI:0;
  return {...p,type,renderHeight:type==='dispatch'?1.17:p.h>1.3?p.h:p.h*.93,face,door:[door?.x,door?.z],front:Math.abs(Math.sin(face))>.5?p.d:p.w,depth:Math.abs(Math.sin(face))>.5?p.w:p.d};
 }).filter(p=>p.type);
}
export function furnitureParts(p){
 const a=[],put=(shape,x,y,z,w,h,d,m,tilt=0)=>a.push({shape,x,y,z,w,h,d,m,tilt});
 const b=(...v)=>put('box',...v),screen=(style,axis,...v)=>{b(...v);Object.assign(a.at(-1),{display:style,displayAxis:axis});},cut=(...v)=>put('pwRoomChamfer',...v),r=(x,y,z,rr,h,m)=>put('cyl',x,y,z,rr,h,rr,m);
 const shelf=(y)=>b(0,y,-.035,.89,.032,.88,'steel');
 const feet=()=>{for(const q of [-1,1])for(const v of [-1,1])cut(q*.37,.075,v*.34,.13,.15,.13,'rubber');};
 const drop=p.detail&&['optics','samples'].includes(p.type)?.16:0;
 const panel=(m='steel')=>{feet();shelf(.935-drop);for(const q of [-1,1]){cut(q*.39,.51-drop/2,-.08,.12,.87-drop,.79,m);b(q*.37,.105,+.23,.16,.055,.33,'steel');}b(0,.35,-.3,.73,.11,.08,'dark');};
 const tray=(x,y,z,m='paint')=>{cut(x,y,z,.32,.052,.28,m);b(x,y+.039,z-.115,.32,.04,.025,'steel');for(const q of [-1,1])b(x+q*.151,y+.039,z,.022,.04,.23,'steel');};
 const console=(x,z,m='dark',t='blue')=>{
  cut(x,.949,z,.47,.074,.29,['relay','mapping'].includes(p.type)?'polished-instrument':m,-.30);
  screen(p.type==='relay'?'relay':p.type==='screening'?'defense':'console','y',x,.967,z+.028,.34,.017,.106,t,-.30);
  for(const q of [-1,0,1])b(x+q*.083,.947,z+.104,.042,.016,.028,'ceramic',-.30);
 };
 if(p.type==='clinical'){
  for(const q of [-1,1])for(const v of [-1,1]){cut(q*.31,.072,v*.32,.14,.12,.17,'steel');r(q*.31,.027,v*.32,.052,.054,'rubber');}
  for(const q of [-1,1]){cut(q*.31,.29,0,.085,.38,.72,'dark');b(q*.31,.40,0,.087,.11,.73,'steel');}
  cut(0,.61,0,.86,.12,.85,'steel');cut(0,.695,.095,.79,.092,.60,'fabric');cut(0,.743,-.261,.76,.14,.22,'ceramic',-.14);
  for(const q of [-1,1]){r(q*.43,.745,-.18,.018,.20,'steel');r(q*.43,.745,.23,.018,.20,'steel');b(q*.43,.826,.027,.037,.036,.47,'steel');}
  cut(-.31,.671,-.35,.156,.036,.13,'steel');r(-.31,.759,-.35,.033,.179,'polished-hygienic');
  cut(-.31,.91,-.35,.20,.14,.11,'polished-hygienic');screen('medical','z',-.31,.911,-.287,.155,.091,.012,p.tint||'blue');
 }else if(['register','vault','index','patch','compute','controlcore'].includes(p.type)){
  feet();for(const q of [-1,1])cut(q*.435,.51,-.015,.095,.93,.92,p.type==='controlcore'?'steel':'dark');
  cut(0,.98,-.015,.96,.04,.92,'steel');b(0,.52,-.43,.88,.89,.07,'polymer');
  for(const y of [.15,.38,.62,.86])shelf(y);
  if(p.type==='register'||p.type==='index'){
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=-.35+i*.172,y=.238+j*.235,h=.10+((j*7+i*3)%5)*.019,z=.095+((i%3)-1)*.025;
    cut(x,y-.07+h/2,z,.136,h,.47,['fabric','ceramic','rust','paint','gold'][(i+j*2)%5],0);
    b(x,y-.07+h*.71,z+.237,.102,.018,.013,i===2?'gold':'white');
   }
   if(p.type==='index'){for(const q of [-1,1])tray(q*.22,.90,.05,q===1?'rust':'paint');}
  }else if(p.type==='vault'){
   for(let j=0;j<3;j++)for(const q of [-1,1]){
    cut(q*.22,.258+j*.236,.025,.365,.168,.75,j===1?'dark':'paint');b(q*.22,.28+j*.236,.405,.21,.035,.02,'ceramic');
    for(const z of [-1,1])b(q*.22+z*.127,.227+j*.236,.415,.04,.035,.025,'gold');
   }
  }else{
   const k=p.type==='patch'?6:p.type==='compute'?4:5;
   for(let i=0;i<k;i++){const y=.204+i*.588/k;cut(0,y,.09,.75,.062,.61,p.type==='controlcore'?'steel':'dark');
    for(const q of [-1,0,1])b(q*.158,y,.405,.064,.023,.024,p.tint||(p.type==='controlcore'?'pink':i===k-1?'green':'blue'));
    b(-.339,y,.413,.041,.044,.035,'gold');b(.339,y,.413,.041,.044,.035,'gold');
   }
   for(const q of [-1,1]){r(q*.34,.55,-.25,.04,.74,p.type==='patch'?'copper':'steel');r(q*.34,.82,-.25,.068,.035,'gold');}
   if(p.type==='compute')for(let i=0;i<5;i++)b(-.24+i*.12,.91,.35,.035,.09,.035,'concrete');
  }
 }else{
  panel(['relay','aid','service'].includes(p.type)?'dark':'steel');
  if(p.type==='optics'||p.type==='samples'){
   const tall=p.type==='optics';cut(0,.917,0,.96,.053,.91,'ceramic');tray(.27,.957,.15,'paint');
   for(let i=0;i<4;i++){r(.14+i*.073,.992,.15,.026,.008,'glass');}
   if(tall){r(-.26,.950,-.15,.12,.036,'dark');r(-.26,.966,-.18,.05,.058,'polished-machined');r(-.26,.981,-.106,.037,.026,'dark');b(-.26,.977,-.14,.074,.023,.10,'copper',-.40);}
   else{for(const q of [-1,1]){cut(q*.24,.956,-.25,.30,.043,.19,'polymer');b(q*.24,.976,-.25,.24,.018,.14,'glass');}}
  }else if(p.type==='dispatch'||p.type==='mapping'){
   tray(-.23,.964,.19,'fabric');cut(-.19,.965,-.12,.25,.04,.22,'ceramic',.10);console(.22,-.13,'dark',p.tint||(p.type==='mapping'?'green':'blue'));b(.25,.545,-.06,.40,.55,.49,'paint');
   if(p.type==='dispatch'){
    for(const q of [-1,1])cut(q*.40,1.30,-.34,.08,.72,.10,'steel');
    b(0,1.60,-.33,.81,.048,.29,'steel');b(0,1.38,-.33,.73,.033,.23,'steel');
    for(let i=0;i<5;i++)cut(-.29+i*.14,1.46,-.30,.111,.14,.21,['fabric','ceramic','rust','paint','gold'][i]);
   }
  }else if(p.type==='aid'){
   cut(-.20,.906,0,.51,.148,.71,'white');b(-.20,.980,.08,.23,.014,.033,'redPaint');b(-.20,.980,.08,.042,.014,.16,'redPaint');
   tray(.28,.957,.10,'dark');r(.27,.989,.15,.045,.02,'ceramic');r(.30,.989,.05,.043,.02,'fabric');
  }else{
   const kit=p.tint||(p.type==='screening'?'warm':p.type==='relay'?'blue':'green');console(.17,-.135,'dark',kit);
   cut(-.23,.953,.13,.32,.042,.23,p.type==='screening'?'paint':'rust');
   for(let i=0;i<3;i++)b(-.32+i*.091,.983,.125,.043,.024,.056,(p.tint==='violet'&&i===1)?'copper':'ceramic');
   for (const q of [-1,1])cut(q*.35,.421,-.02,.16,.58,.47,p.type==='service'?'yellowPaint':'dark');
  }
 }
 // Purpose-specific objects are composed at contact height, independently of the furniture frame.
 if(p.detail==='oxygen'){
  for(const q of [-1,1]){r(q*.095,.34,.23,.08,.28,'ceramic');r(q*.095,.491,.23,.040,.021,'copper');}
  b(0,.27,.325,.35,.048,.045,'steel');b(0,.186,.23,.34,.052,.23,'dark');
 }else if(p.detail==='monitor'){
  b(-.31,.882,-.275,.122,.016,.018,'pink');
 }else if(p.detail==='sterile'&&p.type==='clinical'){
  cut(.065,.761,.21,.33,.041,.19,'white');b(.065,.784,.21,.24,.012,.16,'ceramic');
 }else if(p.h>1.3&&p.type!=='dispatch'){
  if(p.detail==='cooler'||p.detail==='filter'){
   for(const q of [-1,1])for(let i=0;i<4;i++)b(q*.254,.277+i*.10,.435,.145,.035,.057,p.detail==='cooler'?'copper':'fabric');
  }else if(p.detail==='optical'||p.detail==='fuses'){
   for(const q of [-1,1])r(q*.133,.73,.265,.042,.14,p.detail==='optical'?'glass':'ceramic');
   b(0,.646,.27,.39,.045,.19,'dark');
  }else if(p.detail==='banks'){
   for(let i=0;i<4;i++)cut(-.29+i*.194,.862,.22,.155,.05,.22,'paint');
  }else if(p.detail==='patchscreen'){
   cut(0,.899,.15,.55,.084,.32,'dark');screen('data','y',0,.945,.15,.41,.013,.21,p.tint||'blue');
  }else if(p.detail==='shipping'){
   cut(0,.914,0,.54,.07,.45,'fabric');b(0,.954,.01,.42,.015,.29,'ceramic');
  }else if(p.detail==='seal'){
   for(const q of [-1,1])b(q*.224,.352,.431,.11,.041,.030,'rust');
  }
 }else if(p.detail==='distillation'){
  r(-.34,.961,.112,.069,.069,'glass');r(-.34,.995,.112,.027,.01,'ceramic');
 }else if(p.detail==='microplates'){
  b(-.18,.952,.135,.32,.020,.20,'dark');
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)r(-.27+i*.061,.969,.085+j*.09,.019,.016,'glass');
 }else if(p.detail==='transillumination'){
  cut(-.23,.958,.14,.27,.032,.24,'dark');b(-.23,.976,.14,.19,.012,.16,'white');
 }else if(p.detail==='radio'||p.detail==='thermal'||p.detail==='filter'){
  cut(-.29,.949,-.12,.28,.05,.25,'dark');
  for(let i=0;i<3;i++)r(-.371+i*.081,.982,-.153,.027,.024,p.detail==='thermal'?'copper':'steel');
 }else if(p.detail==='fuses'||p.detail==='spares'||p.detail==='sterile'){
  tray(-.325,.950,-.15,p.detail==='sterile'?'ceramic':'paint');
  for(let i=0;i<3;i++)r(-.425+i*.082,.985,-.14,.032,.017,p.detail==='fuses'?'copper':'dark');
 }else if(p.detail==='isolator'||p.detail==='chart'||p.detail==='badges'){
  cut(-.28,.949,-.23,.30,.043,.19,p.detail==='isolator'?'yellowPaint':'fabric');
  b(-.28,.976,-.23,.23,.013,.13,p.detail==='isolator'?'rubber':'ceramic');
 }
 if(drop){
  for(const part of a)if(part.y>.89)part.y-=drop;
  // Room-specific instruments have an actual raised stand on the lower bench.
  if(p.detail==='distillation'){
   r(-.22,.858,-.23,.061,.118,'polished-machined');r(-.22,.939,-.23,.065,.044,'glass');
   r(-.22,.974,-.23,.028,.022,'copper');cut(-.14,.957,-.23,.14,.026,.057,'steel');
   r(-.09,.891,-.23,.037,.119,'glass');r(-.09,.953,-.23,.043,.031,'steel');
  }else if(p.detail==='microplates'){
   cut(.19,.869,-.21,.36,.076,.25,'ceramic');b(.19,.920,-.21,.28,.015,.19,'glass');
   for(const q of [-1,1])r(.19+q*.080,.934,-.21,.027,.014,'dark');
  }else if(p.detail==='sterile'){
   for(const q of [-1,1])cut(q*.14,.861,-.29,.033,.135,.049,'steel');
   cut(0,.935,-.29,.34,.048,.22,'ceramic');
   b(0,.869,-.408,.25,.081,.013,'glass');
  }else if(p.detail==='transillumination'){
   cut(-.23,.859,-.182,.235,.153,.089,'steel');cut(-.23,.927,-.152,.35,.055,.22,'dark',-.20);
   b(-.23,.946,-.132,.27,.013,.155,'white',-.20);
  }
 }
 return a;
}
export function renderM14Furniture(T,plan,kit){return renderFurnitureList(T,planM14Furniture(plan),kit);}
export function renderFurnitureList(T,list,{geo,mats,mesh}){
 const s=new T.Shape(),outline=[[-.5,-.35],[-.35,-.5],[.35,-.5],[.5,-.35],[.5,.35],[.35,.5],[-.35,.5],[-.5,.35]];
 outline.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 const chamfer=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});chamfer.translate(0,0,-.5);
 const standard=new T.MeshStandardMaterial({name:'Mobilier / émail, bois et acier patinés',vertexColors:true,roughness:.72,metalness:.18});
 const indicator=new T.MeshBasicMaterial({name:'Mobilier / plaques lumineuses',vertexColors:true,toneMapped:false});
 const atlas=hardwareDisplayAtlas(T),displayMaterial=atlas?new T.MeshBasicMaterial({name:'Mobilier / faces informatiques JANUS',map:atlas,vertexColors:true,toneMapped:false}):null;
 const trimKinds=['instrument','hygienic','machined'];
 const emit=new Set(['blue','pink','warm','green','violet','red']);
 const byRoom={},objects=[],sectors=new Map(),pose=new T.Object3D(),normalMatrix=new T.Matrix3(),point=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color();
 let triangles=0,inputBatches=0;
 const flush=(key,b)=>{
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',b.P,3],['normal',b.N,3],['uv',b.U,2],['color',b.C,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  compactFixedVertices(T,g);g.computeBoundingSphere();
  const finish=b.i>=3?campaignPolishedTrim(T,trimKinds[b.i-3],{compact:true}):b.i===2?displayMaterial:b.i===1?indicator:standard;
  const o=mesh(g,finish,...b.origin);o.name='Mobilier fixe / '+key;o.receiveShadow=b.i===0||b.i>=3;o.userData.noWorldShadow=true;objects.push(o);
 };
 for(const p of list){const sn=Math.sin(p.face),cs=Math.cos(p.face);
  const items=furnitureParts(p);byRoom[p.id]=items.length;
  const buffers=Array.from({length:6},()=>({P:[],N:[],U:[],C:[]}));
  for(const a of items){
   const u=a.x*p.front,v=a.z*p.depth,g=a.shape==='pwRoomChamfer'?chamfer:geo[a.shape];
   const pA=g.attributes.position,nA=g.attributes.normal,uA=g.attributes.uv,idx=g.index;
   pose.position.set(u*cs+v*sn,a.y*p.renderHeight,-u*sn+v*cs);
   pose.rotation.set(a.tilt,p.face,0);pose.scale.set(a.w*p.front,a.h*p.renderHeight,a.d*p.depth);pose.updateMatrix();
   normalMatrix.getNormalMatrix(pose.matrix);
   const role=a.m.startsWith('polished-')?trimKinds.indexOf(a.m.slice(9)):-1;
   const computer=!!(atlas&&a.display),glowing=!computer&&emit.has(a.m);
   tint.copy((computer?mats.dark:mats[a.m])?.color||mats.steel.color);
   if(glowing)tint.multiplyScalar(.72);
   for(let j=0;j<(idx?.count||pA.count);j++){
    const k=idx?idx.getX(j):j;
    const screenFace=computer&&(a.displayAxis==='y'?nA.getY(k)>.95:nA.getZ(k)>.95);
    const {P,N,U,C}=buffers[screenFace?2:role>=0?3+role:Number(glowing)];
    point.fromBufferAttribute(pA,k).applyMatrix4(pose.matrix);normal.fromBufferAttribute(nA,k).applyMatrix3(normalMatrix).normalize();
    P.push(point.x,point.y,point.z);N.push(normal.x,normal.y,normal.z);
    const uv=[uA?.getX(k)||0,uA?.getY(k)||0];
    U.push(...(screenFace?hardwareAtlasUV(a.display,...uv):uv));
    C.push(...(screenFace||role>=0?[1,1,1]:[tint.r,tint.g,tint.b]));
   }
  }
  for(const [i,{P,N,U,C}] of buffers.entries())if(P.length){
   // Only the pre-authored, immobile furniture in this builder. Keep each
   // storey and small spatial sector independently culled, and never merge lit plaques with matte parts.
   const cell=[Math.floor(p.x/24),Math.floor(p.y/4),Math.floor(p.z/24)],key=[...cell,i].join(':');
   let bucket=sectors.get(key);
   if(bucket&&bucket.P.length+P.length>66000){flush(key,bucket);bucket=null;}
   if(!bucket){bucket={P:[],N:[],U:[],C:[],origin:cell.map((x,j)=>x*(j===1?4:24)),i};sectors.set(key,bucket);}
   const ox=p.x-bucket.origin[0],oy=p.y-bucket.origin[1],oz=p.z-bucket.origin[2];
   for(let j=0;j<P.length;j+=3)bucket.P.push(P[j]+ox,P[j+1]+oy,P[j+2]+oz);
   for(const v of N)bucket.N.push(v);for(const v of U)bucket.U.push(v);for(const v of C)bucket.C.push(v);
   inputBatches++;triangles+=P.length/9;
  }
 }
 for(const [key,bucket] of sectors)flush(key,bucket);
 chamfer.dispose();
 return {covered:list.length,byRoom,triangles,inputBatches,batches:objects.length,savedDraws:inputBatches-objects.length,dispose(){for(const o of objects){o.removeFromParent();o.geometry.dispose();}standard.dispose();indicator.dispose();displayMaterial?.dispose();}};
}
