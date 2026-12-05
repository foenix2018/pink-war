import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';

// The room-scale assemblies sit on existing furnishings, or are slim wall
// fixtures matching the mechanical bays. No navigation or interaction hooks.
export const M04_WORK_AREAS=[
 ['sanitaire','linen',-12,.52,90,0,1.3,.33,'bench'],
 ['cour','manifold',39.79,.58,46.6,-Math.PI/2,1.47,.37,'wall'],
 ['hangar','reel',-65.4,.95,4.35,0,.62,.48,'workbench'],
 ['interconnexion','patch',66,.48,26.21,0,1.33,.35,'wall'],
];
export const M05_WORK_AREAS=[
 ['billetterie','tickets',11.2,.78,-71.845,0,1.26,.39,'wall'],
 ['secours','medical',11,.90,-32,0,1.15,.54,'table'],
 ['pompes','manifold',-93.845,.62,34.8,Math.PI/2,1.47,.37,'wall'],
 ['orme','records',32,1.10,84,0,1.75,.55,'desk'],
];

export function attachRoomWorkAreas(T,parent,plans,{low=false}={}){
 const make=(color,metalness=.1,roughness=.66)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const metal=make(0x637b80,.42), rubber=make(0x293d41), yellow=make(0xc2863c,.23),
  cream=make(0xb9b8a0), red=make(0xbb6551), paper=make(0xd0c3a2,.02,.88), green=make(0x55998b,.28);
 const s={areas:0,batches:0,triangles:0,items:[]};
 for(const [id,kind,X,Y,Z,yaw,hx,hz,support] of plans){
  const c=Math.cos(yaw),n=Math.sin(yaw),a=new Assembly(),at=(x,y,z)=>[X+x*c+z*n,Y+y,Z-x*n+z*c];
  const mats=new Map(), pts=(x,y,z)=>at(x,y,z);
  const g=(geo,m,p)=>{const amount=(geo.index?.count||geo.attributes.position.count)/3;mats.set(m,(mats.get(m)||0)+amount);a.add(geo,m,p,false);geo.dispose();};
  const b=(m,x,y,z,w,h,d,r=.02,rx=0)=>g((h<=.055||Math.min(w,h,d)<=.045)?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,Math.min(r,h*.32,d*.24),1),m,matrix(at(x,y,z),[rx,yaw,0]));
  const tube=(m,f,t,r,R=r)=>g(limb(pts(...f),pts(...t),r,R,low?7:10),m);
  const curve=(m,points,r,count=18)=>g(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...pts(...p)))),low?Math.ceil(count*.67):count,r,low?5:7,false),m);
  const barrel=(m,x,y,z,r,h)=>tube(m,[x,y,z],[x,y+h,z],r);
  const lip=(m,x,y,z,w,d)=>{b(m,x,y,z,w,.032,d);for(const q of [-1,1]){b(m,x+q*(w/2-.022),y+.04,z,.044,.069,d);b(m,x,y+.04,z+q*(d/2-.02),w-.05,.069,.04);}};
  const lamp=(x,z)=>{barrel(rubber,x,.018,z,.12,.028);tube(metal,[x,.045,z],[x,.48,z],.024);tube(metal,[x,.48,z],[x+.30,.63,z-.04],.023);tube(rubber,[x+.30,.63,z-.04],[x+.38,.56,z+.10],.082,.14);tube(cream,[x+.38,.56,z+.10],[x+.390,.549,z+.119],.135,.121);};
  switch(kind){
   case 'linen':
    // Quay: protected parcel and a fabric roll actually resting on the seat.
    lip(metal,-.54,.02,-.025,.79,.53); b(cream,-.55,.14,-.035,.63,.24,.42,.071);
    for(const q of [-1,1])b(rubber,-.55+q*.17,.262,-.035,.05,.024,.44);
    tube(green,[.23,.12,-.02],[1.02,.12,-.02],.113);
    for(const x of [.30,.91])tube(rubber,[x,.12,-.02],[x+.055,.12,-.02],.119);
    break;
   case 'reel':
    // Existing electrical bench: short cable drum, feet, hinged grip and free lead.
    for(const q of [-1,1]){
     g(profile([[-.20,0],[.20,0],[.15,.17],[.065,.27],[-.10,.26]],.05,.014),metal,matrix(at(.12+q*.22,0,.04)));
     tube(yellow,[.12+q*.21,.19,-.04],[.12+q*.255,.19,-.04],.168);
    }
    tube(rubber,[-.09,.19,-.04],[.33,.19,-.04],.095);
    for(let i=0;i<5;i++)tube(green,[-.055+i*.074,.19,-.04],[-.012+i*.074,.19,-.04],.103);
    curve(rubber,[[.28,.19,.04],[.35,.05,.09],[.43,.04,.21],[.29,.032,.35],[-.02,.023,.34]],.019);
    b(cream,-.083,.03,.34,.11,.056,.055);
    break;
   case 'manifold':
    // Wall brackets carry staggered metal routes, two pressure gauges and valve wheels.
    for(const x of [-1.22,-.46,.46,1.22])b(metal,x,.49,.044,.098,.85,.10);
    for(const [y,m] of [[.23,metal],[.60,green],[.92,metal]]){
     curve(m,[[-1.28,y-.08,.075],[-1.19,y,.19],[-.38,y,.19],[.48,y+.13,.19],[1.16,y+.13,.19],[1.28,y+.03,.07]],.042);
     for(const x of [-.90,.83])tube(rubber,[x-.052,y+(x>0?.13:0),.19],[x+.052,y+(x>0?.13:0),.19],.06);
    }
    for(const [x,y] of [[-.70,.60],[.63,.73]]){
     tube(yellow,[x,y,.17],[x,y,.28],.059);
     for(let j=0;j<8;j++){const h=j*Math.PI/4;const a=[x+.106*Math.sin(h),y+.106*Math.cos(h),.314],b=[x+.106*Math.sin(h+Math.PI/4),y+.106*Math.cos(h+Math.PI/4),.314];tube(red,a,b,.012);if(j%2===0)tube(red,[x,y,.314],a,.009);}
    }
    for(const x of [-.94,.96]){
     tube(metal,[x,1.03,.095],[x,1.03,.22],.10);tube(cream,[x,1.03,.219],[x,1.03,.23],.080);
     tube(rubber,[x,1.03,.234],[x+.041,1.069,.234],.008);
    }
    break;
   case 'patch':
    for(const x of [-1.12,-.47,.29,1.10]){
     b(metal,x,.58,.035,.16,1.15,.071); 
     for(const y of [.23,.58,.92])b(rubber,x,y,.095,.18,.17,.13);
    }
    for(let i=0;i<7;i++){
     const x=-1.1+i*.36,y=.18+(i%3)*.10;
     curve(i%3===0?yellow:i%3===1?green:rubber,[[x,.97,.12],[x,.86,.23],[x+.13,y,.26],[x+.26,y+.05,.25],[x+.28,.62,.15]],.023);
    }
    b(metal,0,.99,.102,2.52,.11,.21);for(let i=0;i<20;i++)b(cream,-1.13+i*.12,.97,.216,.035,.022,.018);
    break;
   case 'tickets':
    // Open sorting ledges and recovered ticket/card boxes, no screens.
    for(const x of [-1.08,-.32,.56,1.02])b(metal,x,.21,.045,.045,.44,.085);
    for(const [y,z] of [[.26,.185],[.65,.145]]){
     lip(metal,-.06,y,z,2.16,z*1.45);
     for(let j=0;j<6;j++){const x=-.91+j*.338;b(j%2?green:rubber,x,y+.105,z,.27,.15,.13,.025,-.13);b(paper,x,y+.181,z+.017,.213,.043,.095,.010,-.13);b(cream,x,y+.116,z+.072,.14,.026,.014);}
    }
    break;
   case 'medical':
    lip(metal,-.55,.018,-.015,.94,.70);
    for(let i=0;i<3;i++)b(i===1?green:cream,-.58,.075+i*.075,-.02,.74-i*.037,.082,.49-i*.014,.032);
    for(const [x,z,r,h] of [[.35,-.19,.075,.29],[.60,-.04,.081,.32],[.69,.23,.053,.18]]){
     barrel(cream,x,.014,z,r,h);barrel(red,x,h*.43,z,r+.005,.046);barrel(green,x,h+.013,z,r*.55,.039);
    }
    lip(rubber,.26,.025,.26,.35,.29); b(yellow,.25,.086,.25,.22,.115,.15,.030);
    break;
   case 'records':
    lamp(1.02,-.29);curve(rubber,[[1.04,.035,-.26],[1.42,.022,-.36],[1.62,.023,-.29],[1.66,.018,.02]],.015);
    lip(metal,-.84,.020,-.05,1.02,.70);
    for(let i=0;i<6;i++)b(i%2?cream:paper,-.83+i*.008,.061+i*.016,-.05+i*.012,.77,.018,.49,.006);
    lip(green,.19,.025,-.16,.60,.48);
    for(let i=0;i<4;i++){b(red,.035+i*.105,.117,-.14,.083,.15,.29,.012,-.19);b(cream,.035+i*.105,.16,.017,.066,.047,.03,.006,-.19);}
    break;
  }
  const group=new T.Group();group.name='PW / '+id+' / mobilier de service';parent.add(group);
  const meshes=a.build(group);const tris=[...mats.values()].reduce((v,w)=>v+w,0);
  s.areas++;s.batches+=meshes.length;s.triangles+=tris;s.items.push({id,kind,support,hx,hz,triangles:tris,batches:meshes.length});
 }
 return s;
}
