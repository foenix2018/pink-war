import {SERVICE_UPPER,SERVICE_STAIRS,SERVICE_UPPER_SLAB,SERVICE_UPPER_RAILS} from './m16-maintenance-vertical.js?v=m16-maint-2';
import {MAINTENANCE_Y as Y,SERVICE_BANKS,SERVICE_LININGS,SERVICE_PORTALS,SERVICE_LAMPS,SERVICE_GRATES,MAINTENANCE_LINK} from './m16-maintenance-plan.js?v=m16-maint-2';

export function renderM16Maintenance(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact}){
 const owned=[], keep=o=>(owned.push(o),o);
 const B=(m,x,y,z,w,h,d)=>box(x,Y+y,z,w,h,d,m);
 const mit=(m,a,b,s)=>beam([a[0],Y+a[1],a[2]],[b[0],Y+b[1],b[2]],s,m);
 const round=new T.BoxGeometry(1,1,1,3,3,3);
 const attr=round.attributes.position,v=new T.Vector3(),outer=new T.Vector3();
 for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i);outer.copy(v).clampScalar(-.44,.44);v.sub(outer).normalize().multiplyScalar(.06).add(outer);attr.setXYZ(i,v.x,v.y,v.z);}
 round.computeVertexNormals();geo.serviceBevel=keep(round);
 const R=(m,x,y,z,w,h,d)=>inst('serviceBevel',m,x,Y+y,z,w,h,d);
 const enamel=mats.steel.clone();enamel.color.setHex(0xe28da1);enamel.roughness=.78;enamel.metalness=.10;enamel.emissive.setHex(0x321321);enamel.emissiveIntensity=.20;mats.servicePink=keep(enamel);
 const zinc=mats.steel.clone();zinc.color.setHex(0xc3cbc2);zinc.roughness=.68;zinc.metalness=.35;zinc.emissive.setHex(0x34362f);zinc.emissiveIntensity=.16;mats.serviceZinc=keep(zinc);
 const dust=mats.dark.clone();dust.color.setHex(0x514b44);dust.roughness=.93;mats.serviceDust=keep(dust);
 const trim=mats.steel.clone();trim.color.setHex(0x9ca49a);trim.metalness=.35;trim.emissive.setHex(0x222727);trim.emissiveIntensity=.13;mats.serviceTrim=keep(trim);
 const shadowed=o=>{o.castShadow=!compact;o.receiveShadow=true;return o;};
 const pipes=[];
 function end(m,a,b,r,length){
  const A=new T.Vector3(a[0],Y+a[1],a[2]),Bv=new T.Vector3(b[0],Y+b[1],b[2]),u=Bv.clone().sub(A).normalize();
  const o=mesh(keep(new T.CylinderGeometry(r,r,length,compact?9:14)),mats[m],A.x,A.y,A.z);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u);shadowed(o);
 }
 function run(m,points,r,n){
  const pts=points.map(([x,y,z])=>new T.Vector3(x,Y+y,z));const path=new T.CurvePath();
  let prev=pts[0];
  for(let i=1;i<pts.length-1;i++){
   const k=pts[i],a=k.clone().lerp(prev,Math.min(.48,2.1*r/k.distanceTo(prev))),b=k.clone().lerp(pts[i+1],Math.min(.48,2.1*r/k.distanceTo(pts[i+1])));
   path.add(new T.LineCurve3(prev,a));path.add(new T.QuadraticBezierCurve3(a,k,b));prev=b;
  }
  path.add(new T.LineCurve3(prev,pts.at(-1)));
  const o=mesh(keep(new T.TubeGeometry(path,compact?Math.ceil(n*.65):n,r,compact?8:12,false)),mats[m],0,0,0);o.name='N16 / conduite de galerie';shadowed(o);pipes.push(o);
  end('dark',points[0],points[1],r*1.21,.18);end('serviceTrim',points.at(-1),points.at(-2),r*1.24,.15);
 }
 for(const o of MAINTENANCE_LINK)B('concrete',o.x,o.y-Y+o.h/2,o.z,o.w,o.h,o.d);
 for(const z of [-4.16,4.16]){
  B('serviceDust',-5.4,.15,z,36.57,.30,.18);
  for(const x of [-21.2,-16.2,-11.2,-6.2,-1.2,3.8,8.8,12.4]){
   B('serviceTrim',x,2.24,z,.27,4.46,.17);B('dark',x,.26,z,.40,.48,.26);
   if(x<12)B('serviceTrim',x,4.35,0,.19,.30,8.38);
  }
  run(z>0?'serviceZinc':'servicePink',[[-23.2,3.16,z],[-20.5,3.16,z],[-19.8,3.79,z],[9.2,3.79,z],[12.32,3.36,z]],z>0?.102:.15,34);
 }
 for(const [i,x] of [-20.82,-15.86,-10.84,-5.84,-.83,4.19,9.21].entries()){
  B('dark',x,4.16,0,.27,.25,1.64);B(i<2?'blue':'warm',x,4.023,0,.145,.030,1.38);
  light(x,15.92,0,i<2?0xa9d9fb:0xffc692,48,9.2);
 }
 for(const s of SERVICE_LININGS){
  B('concrete',s.x,s.h/2,s.z,s.w,s.h,s.d);
  for(const z of [-14.45,-10.65,-6.77,-4.06]){
   R('serviceDust',s.x,.21,z,.49,.42,.50);R('serviceTrim',s.x,3.08,z,.51,5.63,.18);
  }
  B('dark',s.x,.13,s.z,.42,.25,s.d-.045);
 }
 // Overhead I-beams and a service catwalk are physical profiles. All their visible supports return into the existing ceiling or a fixed lining.
 for(const z of SERVICE_PORTALS){
  const full=z<0,x0=full?24.42:14.0,x1=full?35.91:46.8,c=(x0+x1)/2,w=x1-x0;
  B('dark',c,5.21,z,w,.36,.15);B('serviceTrim',c,5.40,z,w,.095,.34);B('serviceTrim',c,5.024,z,w,.092,.34);
  for(const x of [full?25.04:22.3,full?35.36:39.2]){
   B('dark',x,5.61,z,.145,.43,.23);B('serviceTrim',x,5.81,z,.47,.12,.43);
   if(full)mit('serviceTrim',[x,5.16,z],[x+(x<30?-.52:.52),4.56,z],.085);
  }
 }
 const upper=SERVICE_UPPER,yDeck=upper.y-Y;
 for(const t of SERVICE_STAIRS){
  const y=t.y-Y+t.h/2;
  B('serviceTrim',t.x,y,t.z,t.w,t.h,t.d);
  B('serviceZinc',t.x,y+.034,t.z+t.d*.43,t.w-.07,.033,.062);
  B('dark',t.x,y-.026,t.z-t.d*.42,t.w,.081,.047);
 }
 for(const s of [-1,1]){
  const x=upper.x+s*(upper.w/2-.055), first=SERVICE_STAIRS[0],last=SERVICE_STAIRS.at(-1), y0=first.y+first.h-Y,y1=last.y+last.h-Y;
  for(const [dy,w] of [[-.078,.14],[.94,.07],[.48,.047]])mit(dy<0?'dark':'serviceZinc',[x,y0+dy,first.z],[x,y1+dy,last.z],w);
  for(let i=0;i<SERVICE_STAIRS.length;i+=3){
   const f=SERVICE_STAIRS[i];B('serviceTrim',x,f.y+f.h-Y+.45,f.z,.064,.95,.064);
   B('dark',x,f.y+f.h-Y+.032,f.z,.17,.041,.19);
  }
  B('serviceTrim',x,yDeck-.106,SERVICE_UPPER_SLAB.z,.235,.22,SERVICE_UPPER_SLAB.d);
 }
 for(const rail of SERVICE_UPPER_RAILS){
  const {x,z,w,h,d}=rail;
  for(const dy of [.53,.96])B('serviceZinc',x,yDeck+dy,z,w,.058,d);
  if(d>.15)for(let i=0;i<8;i++)B('serviceTrim',x,yDeck+.50,z-d*.475+i*d*.95/7,.065,1,.065);
  else B('serviceTrim',x,yDeck+.47,z,.058,.94,.068);
 }
 // Closed service deck with slatted drainage texture over its steel structure.
 B('dark',upper.x,yDeck-.062,SERVICE_UPPER_SLAB.z,upper.w,.095,SERVICE_UPPER_SLAB.d);
 for(let i=0,n=compact?43:91;i<n;i++)B('serviceTrim',upper.x,yDeck-.008,upper.z1+.12+i*(upper.z2-upper.z1-.24)/(n-1),upper.w-.09,.020,.048);
 for(const z of [-11.9,-8.92,-5.95,-2.61]){
  B('dark',35.56,yDeck-.16,z,.32,.38,.32);
  mit('serviceTrim',[35.69,yDeck-.82,z],[34.66,yDeck-.21,z],.086);
 }
 const ladder=upper.ladder;
 for(const side of [-1,1]){
  const x=ladder.x+side*.47;
  R('serviceZinc',x,(yDeck+.84)/2,ladder.z,.074,yDeck+.84,.078);
  for(const y of [.23,1.46,2.52])R('dark',x,y,ladder.z+.16,.17,.074,.344);
  B('yellowPaint',x,2.66,ladder.z-.046,.08,.28,.018);
 }
 for(let y=.26;y<yDeck;y+=.275)mit('serviceZinc',[ladder.x-.47,y,ladder.z],[ladder.x+.47,y,ladder.z],.046);
 sign('ÉCHELLE',ladder.x+.84,Y+1.86,ladder.z-.085,.51,.23,'#f3d9a8',{yaw:Math.PI,mounted:true});
 for(const z of [-46.35,-41.31,-36.27,-31.23,-26.19,-21.15,-16.11]){
  B('serviceTrim',30,4.52,z,9.95,.28,.24);
  for(const x of [25.16,34.84]){B('serviceTrim',x,2.31,z,.20,4.59,.30);B('dark',x,.26,z,.36,.52,.45);}
  R('serviceTrim',30,4.39,z+.80,.36,.18,1.63);B('warm',30,4.275,z+.80,.126,.037,1.32);
  light(30,Y+4.18,z+.80,0xe5c7a6,60,10.4);
 }
 run('servicePink',[[25.28,3.54,-15.10],[25.28,3.54,-21.86],[25.28,3.04,-22.79],[25.28,3.04,-39.8],[25.28,3.6,-40.87],[25.28,3.6,-48.76]],.125,58);
 for(const x of [27.17,27.80]){
  B('dark',x,5.48,-9.30,.11,.21,10.5);
  for(let j=0,n=compact?18:32;j<n;j++)B('serviceZinc',27.48,5.41,-14.47+j*10.31/(n-1),.63,.047,.046);
  for(const z of [-14.50,-10.65,-6.76,-3.96])B('dark',x,5.76,z,.102,.41,.109);
 }
 run('serviceZinc',[[24.77,1.12,-14.25],[24.77,3.97,-14.25],[24.77,3.97,-9.9],[24.77,5.18,-9.9],[24.77,5.18,-4.22]],.30,38);
 run('servicePink',[[25.05,1.15,-7.95],[25.05,3.38,-7.95],[25.05,3.38,-6.27],[25.05,4.32,-6.27],[25.05,4.32,-13.55],[27.83,4.32,-13.55],[27.83,5.64,-13.55]],.22,46);
 run('dark',[[35.45,1.26,-5.7],[35.45,3.65,-5.7],[35.45,3.65,-13.4],[35.45,5.8,-13.4]],.17,36);
 for(const [x,y,z,r] of [[24.77,3.97,-12.46,.30],[24.77,5.18,-7.51,.30],[25.05,4.32,-11.53,.22],[25.05,4.32,-8.68,.22],[35.45,3.65,-8.48,.17]]) {
  B('dark',x,y,z,.91,r*2+.34,.108);end('serviceTrim',[x,y,z],[x,y,z+1],r*1.21,.088);
  for(const q of [-1,1])R('serviceZinc',x+(x<30?-.28:.26),y+r*q,z+.08,.075,.075,.063);
 }
 // Recesses under individual metal cassette grates. No step or change to traversal.
 for(const {x,z,w,d} of SERVICE_GRATES){
  B('dark',x,.090,z,w,.017,d);
  for(const s of [-1,1]){
   B('serviceZinc',x+s*(w/2-.022),.106,z,.044,.036,d);
   B('serviceTrim',x,.104,z+s*(d/2-.028),w,.045,.056);
  }
  for(let j=0,n=compact?19:31;j<n;j++)B('serviceTrim',x-w*.46+j*w*.92/(n-1),.113,z,.021,.022,d-.08);
  for(const q of [-1,0,1])B('serviceZinc',x,.115,z+q*d*.266,w-.09,.020,.023);
  for(const s of [-1,1]){
   B('yellowPaint',x+s*(w/2+.24),.090,z,.043,.009,d+.11);
   B('serviceDust',x+s*(w/2+.24),.095,z+s*.24,.046,.006,.12);
  }
 }
 for(const p of SERVICE_BANKS){
  const {x,z,w,d,h,side,kind}=p,f=x+side*(w*.5-.045),vx=(a)=>f+side*a;
  for(const a of [-1,1])for(const b of [-1,1])R('dark',x+a*w*.33,.095,z+b*d*.40,.15,.19,.19);
  if(kind==='cabinet'||kind==='vents'){
   R('dark',x,h*.5+.035,z,w-.08,h-.15,d-.07);
   const count=kind==='cabinet'?3:4, width=(d-.08)/count;
   for(let i=0;i<count;i++){
    const zz=z+(i-(count-1)*.5)*width;
    R(i%2?'serviceTrim':'serviceZinc',f,h*.48,zz,.07,h-.34,width-.057);
    for(const down of [0,1])for(let n=0;n<6;n++)R('dark',vx(.043),.43+down*(h-.93)+n*.035,zz,.028,.019,width*.57);
    for(const u of [-1,1]){
     R('serviceTrim',vx(.048),h*.5+u*.58,zz-width*.42,.056,.14,.035);
     R('serviceTrim',vx(.042),h*.5+u*.83,zz+width*.39,.051,.041,.046);
    }
    R('dark',vx(.064),1.21,zz+width*.31,.07,.29,.05);
    if(i===1&&kind==='cabinet')sign('⚡',vx(.052),Y+1.72,zz,.34,.22,'#fde1a4',{yaw:Math.PI/2,sub:'',family:'restricted',mounted:true});
    else if(i%2===0){B('dark',vx(.045),1.66,zz,.035,.16,.33);B(i===0?'green':'warm',vx(.068),1.66,zz+.087,.022,.042,.063);}
   }
  }else if(kind==='bench'){
   R('serviceTrim',x,1.03,z,w,.12,d);R('serviceDust',x,1.105,z,w-.047,.055,d-.036);
   for(const a of [-1,1]){
    R('dark',x,.57,z+a*d*.36,w-.15,.89,.65);
    for(let i=0;i<4;i++){R('serviceTrim',f,.20+i*.19,z+a*d*.36,.065,.157,.56);R('serviceZinc',vx(.043),.23+i*.19,z+a*d*.36,.035,.036,.235);}
   }
   const back=x-w*.40;R('dark',back,1.47,z,.11,.62,d*.95);
   for(let j=0;j<20;j++)for(let i=0;i<5;i++)B('serviceTrim',back+.059,1.22+i*.099,z-1.6+j*.166,.013,.024,.024);
   for(const [j,z0] of [-7.83,-7.42,-7.16,-6.78].entries()){mit(j%2?'serviceZinc':'serviceTrim',[back+.078,1.29,z0],[back+.078,1.65-j*.044,z0+.065],.032);R(j%2?'dark':'servicePink',back+.105,1.30,z0,.063,.18,.062);}
   R('dark',x+.31,1.35,z+.80,.18,.43,.65);R('blue',x+.415,1.36,z+.80,.036,.317,.55);
   for(let i=0;i<7;i++)R('dark',x+.33,1.145,z+.20+i*.083,.19,.029,.056);
   R('dark',x+.12,1.18,z-.71,.29,.15,.46);
   B('warm',back+.12,1.86,z,.18,.042,d*.86);light(x+.69,Y+1.90,z,0xffcb99,33,5);
  }else{
   for(const a of [-.78,.09,.78]){end('serviceTrim',[x,.47,z+a],[x,1,z+a],.26,.37);end('servicePink',[x,.64,z+a],[x,1,z+a],.31,.085);R('dark',x,.83,z+a,.47,.28,.44);}
   run('serviceZinc',[[x,.58,z-1.23],[x,1.48,z-1.23],[x,1.48,z+1.23],[x,.58,z+1.23]],.125,24);
   for(const a of [-.72,.72]){end('dark',[f-.11,1.58,z+a],[f-.50,1.58,z+a],.14,.17);end('ceramic',[f-.17,1.58,z+a],[f-.50,1.58,z+a],.104,.050);}
  }
 }
 for(const [i,z] of SERVICE_LAMPS.entries()){
  const warm=i%3!==1,x=29.03+(i%2)*2.12;
  for(const s of [-1,1]){
   B('dark',x,5.55,z+s*.66,.12,.91,.12);B('serviceZinc',x,5.92,z+s*.66,.34,.10,.26);
   B('dark',x,5.06,z+s*.79,.39,.18,.18);
  }
  R('serviceTrim',x,5.10,z,.42,.24,1.85);
  R(warm?'warm':'blue',x,4.966,z,.133,.036,1.48);R('ceramic',x+.093,4.971,z,.063,.026,1.47);
  for(const s of [-1,1])B('serviceZinc',x+s*.15,4.993,z,.031,.071,1.73);
  light(x,Y+4.83,z,warm?0xffd0a2:0xb8dbf5,86,13);
 }
 for(const z of [-14.8,-4.01])for(const x of [24.76,35.63]){
  R('dark',x,1.14,z,.32,2.28,.19);
  for(let j=0;j<4;j++)B('yellowPaint',x,.33+j*.40,z+.108,.31,.16,.018);
 }
 return {dispose(){for(const o of owned)o.dispose();},stats:{banks:SERVICE_BANKS.length,trusses:SERVICE_PORTALS.length,grates:SERVICE_GRATES.length,conduits:pipes.length,lighting:SERVICE_LAMPS.length,steps:SERVICE_STAIRS.length,upper:yDeck,ladder:true}};
}
