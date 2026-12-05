import {compactFixedVertices} from './fixed-vertex-packing.js';
// Fixed, narrow room fittings placed on surveyed solid wall faces. They
// project less than the finishing brackets, never add gameplay colliders.
const P=(id,x,y,z,yaw,kind,variant=0,scale=1)=>({id,x,y,z,yaw,kind,variant,scale});
export const M04_ROOM_OBJECTS=[
 P('quai',23.79,1.45,82,-Math.PI/2,'dispatch',0),
 P('sas',-9.79,1.48,69,Math.PI/2,'inspect',1),
 P('cour',39.79,1.55,49,-Math.PI/2,'hydraulic',2),
 P('hangar',-91.79,1.62,22,Math.PI/2,'repair',1,1.22),
 P('atelier-sud',54,1.38,.21,0,'repair',0),
 P('atelier-couloir',66,1.53,26.21,0,'relay',1,.84),
 P('atelier-nord',65,1.48,55.79,Math.PI,'records',0),
 P('relais-est',91.79,1.52,33,-Math.PI/2,'relay',2),
 P('maintenance',-1.79,1.65,-36,Math.PI/2,'hydraulic',1,.83),
 P('anneau',-59.79,1.70,-70,Math.PI/2,'hydraulic',0,1.22),
 P('portique',-19.895,6.51,-91,Math.PI/2,'dispatch',2,.76)
];
export const M05_ROOM_OBJECTS=[
 P('rue',7.79,5.75,-90,-Math.PI/2,'dispatch',0),
 P('escalier',-3.09,2.13,-76,Math.PI/2,'inspect',1,.82),
 P('hall',15.79,1.45,-67,-Math.PI/2,'dispatch',1),
 P('local',22.4,1.53,-56.21,Math.PI,'relay',2),
 P('couloir1',-1.79,1.63,-39,Math.PI/2,'inspect',0,.82),
 P('secours',13.79,1.47,-36,-Math.PI/2,'aid',1),
 P('couloir2',28,1.64,-21.79,0,'dispatch',2,.82),
 P('halles',91.79,1.45,-21,-Math.PI/2,'records',0,1.18),
 P('couloirE',82.21,1.63,18,Math.PI/2,'inspect',1,.82),
 P('abri',95.79,1.42,14,-Math.PI/2,'aid',2),
 P('quai',93.79,1.48,40,-Math.PI/2,'dispatch',0,1.16),
 P('tunnel',-41,1.66,34.21,0,'repair',1,.80),
 P('ventilation',-23.79,1.75,41,Math.PI/2,'hydraulic',0,.86),
 P('pompes',-93.79,1.55,37,Math.PI/2,'hydraulic',2,1.19),
 P('couloirEcluse',-77.79,1.63,57,Math.PI/2,'inspect',2,.82),
 P('sas',-89.79,1.55,71,Math.PI/2,'hydraulic',0,1.10),
 P('voie',-49,1.64,68.21,0,'inspect',0,.86),
 P('chambre',-22,1.63,95.79,Math.PI,'relay',1,1.18),
 P('orme',35,1.53,95.79,Math.PI,'records',2,1.17),
 P('cabine',49.79,1.54,85,-Math.PI/2,'relay',0,.78)
];
export function attachIndustrialRoomObjects(T,root,plans,M,{low=false}={}){
 const models=[],owned=[],palette={shell:M.steel,edge:M.dark,panel:M.plate,paper:M.white,amber:M.yellow};
 const color=(key,value,g=0)=>{if(!palette[key]){const m=new T.MeshStandardMaterial({color:value,roughness:.71,metalness:.18,emissive:value,emissiveIntensity:g});owned.push(m);palette[key]=m;}};
 color('shell',0x667f87);color('edge',0x273c44);color('panel',0x42616b);color('paper',0xb7af8e);color('amber',0xb9844b);color('teal',0x6aada4,.16);color('ochre',0xb37f58,.09);
 const stats={rooms:0,props:0,triangles:0,byRoom:{}};
 for(const p of plans){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),buffers=new Map();
  const point=([x,y,z])=>[p.x+(x*c+z*s)*p.scale,p.y+y*p.scale,p.z+(-x*s+z*c)*p.scale];
  function tri(m,...pts){if(!buffers.has(m))buffers.set(m,[]);buffers.get(m).push(...pts.flatMap(point));}
  function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,a,c,d);}
  function case8(m,x,y,z,w,h,d){
   const b=Math.min(.058,w*.18,h*.20);
   const R=[[-w/2+b,-h/2],[w/2-b,-h/2],[w/2,-h/2+b],[w/2,h/2-b],[w/2-b,h/2],[-w/2+b,h/2],[-w/2,h/2-b],[-w/2,-h/2+b]];
   const rings=[-.5,.5].map(k=>R.map(([a,b])=>[x+a,y+b,z+k*d]));
   const [a,e]=rings;
   for(let i=0;i<8;i++){const j=(i+1)%8;quad(m,a[i],a[j],e[j],e[i]);}
   for(let j=1;j<7;j++){tri(m,e[0],e[j],e[j+1]);tri(m,a[0],a[j+1],a[j]);}
  }
  function cable(m,pts,r=.013){
   for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j],h=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=-(b[1]-a[1])/h*r,dy=(b[0]-a[0])/h*r;
    const ring=q=>[[q[0]+dx,q[1]+dy,q[2]],[q[0],q[1],q[2]+r],[q[0]-dx,q[1]-dy,q[2]],[q[0],q[1],q[2]-r]];
    const A=ring(a),B=ring(b);for(let i=0;i<4;i++){const n=(i+1)%4;quad(m,A[i],A[n],B[n],B[i]);}
   }
  }
  const cue=p.variant===2?'ochre':'teal';
  case8('shell',-.10,0,.026,1.31,.87,.067);
  case8('edge',-.58,0,.066,.094,.72,.035);
  case8('edge',.40,0,.066,.094,.72,.035);
  const x=-.19;
  switch(p.kind){
   case 'hydraulic':
    case8('edge',x,.10,.118,.51,.47,.12);case8('panel',x,.10,.182,.455,.410,.022);
    for(const q of [-1,1]){
     case8('paper',x+q*.118,.146,.204,.128,.129,.033);
     cable('edge',[[x+q*.118,.136,.227],[x+q*.118+q*.030,.175,.227]],.008);
    }
    cable('amber',[[-.44,-.16,.145],[-.47,-.28,.153],[-.39,-.34,.154],[.21,-.34,.145],[.34,-.23,.12]]);
    case8('edge',.34,-.19,.114,.23,.27,.12);
    break;
   case 'relay':
    case8('edge',x,.05,.106,.64,.50,.1);case8('panel',x,.05,.167,.575,.44,.03);
    for(let i=0;i<5;i++){case8(i%2?cue:'amber',-.42+i*.116,.11,.193,.054,.038,.019);case8('shell',-.42+i*.116,-.024,.19,.075,.09,.028);}
    cable('edge',[[.02,-.16,.14],[.04,-.29,.17],[.13,-.32,.17],[.30,-.20,.12]]);
    case8('panel',.32,-.13,.098,.29,.315,.086);
    break;
   case 'repair':
    case8('edge',-.24,.08,.105,.62,.49,.10);case8('paper',-.28,.15,.167,.39,.22,.022);
    for(let j=0;j<3;j++)case8(cue,-.32+j*.105,-.035,.174,.059,.067,.028);
    for(let j=0;j<3;j++)cable(j===1?'amber':'edge',[[.09+j*.10,.21-j*.022,.11],[.15+j*.10,.066,.17],[.09+j*.10,-.22,.13]],.022);
    break;
   case 'aid':
    case8('ochre',x,.065,.133,.45,.52,.176);case8('paper',x,.065,.23,.346,.42,.036);
    case8('ochre',x,.065,.251,.19,.044,.014);case8('ochre',x,.065,.251,.044,.19,.014);
    case8('edge',.28,-.038,.103,.31,.38,.096);
    for(let j=0;j<3;j++)case8(j===1?'paper':cue,.28,-.128+j*.08,.161,.232,.057,.032);
    break;
   case 'records':
    case8('edge',x,-.087,.122,.69,.38,.14);
    for(let j=0;j<5;j++)case8(j%3?'paper':'panel',-.443+j*.125,-.052+(j%3)*.035,.194,.082,.28+(j%3)*.023,.024);
    case8('shell',x,-.199,.217,.59,.049,.034);case8('amber',.31,.049,.134,.21,.45,.126);
    cable('edge',[[.26,.24,.21],[.25,.04,.217],[.31,-.17,.213]],.009);
    break;
   default: // Dispatch/inspection use separate dial and card holder above existing traffic.
    case8('edge',x,.07,.111,.52,.54,.127);case8('panel',x,.08,.181,.433,.464,.033);
    case8(cue,x,.163,.204,.322,.111,.021);
    for(let k=0;k<4;k++)case8('shell',x+(k-1.5)*.084,-.014,.204,.044,.067,.025);
    case8('paper',.27,.063,.109,.26,.38,.08);
    for(let k=0;k<3;k++)case8('edge',.27,.02+k*.064,.154,.174,.021,.016);
    cable('edge',[[.26,-.12,.15],[.29,-.23,.14],[.15,-.31,.13],[-.42,-.31,.11]],.013);
  }
  const props=Object.fromEntries(['hydraulic','relay','repair','aid','records','inspect','dispatch'].map(k=>[k,k==='aid'?3:4]))[p.kind];
  stats.props+=props;stats.rooms++;stats.byRoom[p.id]={props,batches:buffers.size};
  for(const [key,a] of buffers){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap((v,i)=>i%3===0?[(a[i]+a[i+2])*.68,a[i+1]*.78]:[]),2));
   g.computeVertexNormals();compactFixedVertices(T,g);g.computeBoundingSphere();const o=new T.Mesh(g,palette[key]);o.name='Objets / '+p.id+' / '+key;o.userData.noWorldShadow=true;o.receiveShadow=true;root.add(o);models.push(o);stats.triangles+=a.length/9;
  }
 }
 return {stats,dispose(){for(const o of models){o.removeFromParent();o.geometry.dispose();}for(const m of owned)m.dispose();}};
}
