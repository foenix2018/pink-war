import {LINK_SHELL} from './m16-archive-link-plan.js';
import {ARCH_MODELS} from './m16-archive-models.js?v=m16-archives-coffre-1';

function geoFor(T,p){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.position,3));g.setIndex(p.index);g.computeVertexNormals();return g;
}
export function archiveGeometry(T,{geo,mats}){
 geo.archivePull=geoFor(T,ARCH_MODELS.pull);geo.archiveLamp=geoFor(T,ARCH_MODELS.lamp);
 const clone=(name,base,c)=>{mats[name]=mats[base].clone();mats[name].color.setHex(c);return mats[name];};
 clone('archiveLinkWall','concrete',0xacadb0);clone('archiveLiner','dark',0x6a6566);
 clone('archiveOak','walnut',0x754830);
 const card=mats.archivePaper=mats.paperFixture.clone();card.color.setHex(0xc8bc9e);
 const warm=mats.archivePlaster=clone('archivePlaster','archiveAlcove',0xc7b99f);warm.emissive.setHex(0x51391e);warm.emissiveIntensity=.20;
 return ()=>{geo.archivePull.dispose();geo.archiveLamp.dispose();for(const n of ['archiveLinkWall','archiveLiner','archiveOak','archivePaper','archivePlaster'])mats[n].dispose();};
}
export function dressArchiveRack(p,{box,inst,beam,light,compact}){
 if(!p.id.startsWith('archives-prop-'))return false;
 const {x,y,z,w,d,h}=p,dir=z<70?1:-1,back=z-dir*(d*.5-.07),front=z+dir*(d*.5-.15),middle=(back+front)*.5;
 const at=(u,yy,v,ww,hh,dd,m)=>box(x+u,y+yy,v,ww,hh,dd,m);
 // All steel legs and boards hold the actual shelves in the original aisle footprint.
 at(0,.108,middle,w-.045,.216,d-.12,'dark');
 at(0,h-.097,middle,w-.047,.18,d-.13,'archiveOak');
 at(0,h*.53,back,w-.15,h-.27,.093,'archivePlaster');
 for(const s of [-1,0,1]){
  const u=s*(w*.5-.095);
  at(u,1.51,middle,.137,2.38,d-.23,s?'archiveOak':'steel');
  at(u,1.51,front,.115,2.38,.13,'dark');
  at(u,.136,front,.18,.211,.21,'steel');
 }
 const labels=['archivePaper','archiveSage','bookcloth','archiveAcoustic'];
 for(const side of [-1,1]){
  const mid=side*w*.239;
  for(let i=0;i<5;i++){
   const h0=.32+i*.464,span=w*.5-.15;
   at(mid,h0,middle,span,.058,d-.34,'archiveOak');
   at(mid,h0-.021,front+dir*.035,span,.104,.089,'dark');
   const n=compact?5:7;
   for(let j=0;j<n;j++){
    const u=mid+(j/(n-1)-.5)*(span-.28),v=front-dir*(.06+i%2*.042);
    const thick=.121+(i+j)%3*.029,k=(2*i+j+side+4)%4,h1=.276+(i*3+j)%4*.031;
    at(u,h0+h1*.5+.032,v-dir*.123,thick,h1,.41,labels[k]);
    at(u,h0+.127,v+dir*.089,thick*.63,.036,.014,'archivePaper');
   }
   for(const j of [-1,1])at(mid+j*.54,h0+.016,front+dir*.041,.12,.038,.027,'steel');
  }
  for(const j of [-1,0,1]){
   const u=mid+j*.49;
   at(u,.22,front,.404,.239,.14,'archiveSage');
   inst('archivePull','steel',x+u-dir*.155,y+.216,front+dir*.078,.81,.76,.76,0,dir<0?Math.PI:0,0);
  }
  at(mid,2.656,front+dir*.035,1.48,.132,.16,'dark');
  at(mid,2.580,front+dir*.084,1.29,.047,.102,'warm');
  const source=light(x+mid,y+2.49,front+dir*.36,0xffcb99,53,6.6);
  source.localPriority=2.2;
 }
 return true;
}

export function buildArchivesConnector(T,{box,beam,light,inst,sign,compact}){
 const Y=12;
 const b=(m,x,y,z,w,h,d,yaw=0)=>box(x,y,z,w,h,d,m,yaw);
 const pipe=(m,a,c,d=.072)=>beam(a,c,d,m,'cyl');
 for(const p of LINK_SHELL)b('archiveLinkWall',p.x,p.y+p.h*.5,p.z,p.w,p.h,p.d);
 function fitting(x,z,yaw,nearArchive){
  inst('archiveLamp','archiveLiner',x,16.18,z,1.15,1,1,0,yaw,0);
  b(nearArchive?'warm':'blue',x,16.15,z,1.68,.041,.241,yaw);
  for(const s of [-1,1]){
   const u=x+Math.cos(yaw)*s*.71,v=z-Math.sin(yaw)*s*.71;
   b('steel',u,16.47,v,.071,.38,.081);
   b('dark',u,16.619,v,.26,.081,.21);
  }
  const lamp=light(x,15.92,z,nearArchive?0xffbe83:0xa8c8ed,nearArchive?121:97,10.8);
  lamp.localPriority=5.1;
 }
 fitting(-150.0,77.07,0,false);fitting(-150,71.07,0,false);
 for(const x of [-145.9,-141.5,-137.1,-132.7,-128.2,-124.9])fitting(x,70.0,Math.PI/2,x>-140);
 // Continuous rear conduit returns at elbow, with junctions and removable covers.
 for(const h of [3.38,3.63]){
  pipe('steel',[-154.02,Y+h,78.72],[-154.02,Y+h,66.09],.063);
  pipe('steel',[-154.02,Y+h,66.09],[-123.22,Y+h,66.09],.063);
 }
 for(const x of [-153,-150,-147,-144,-141,-138,-135,-132,-129,-126,-123.40]){
  const near=x>-141,z=66.07;
  b('archiveLiner',x,Y+.351,z,2.93,.682,.121);
  b(near?'archivePlaster':'maintenanceEnamel',x,Y+1.54,z,2.94,1.53,.125);
  b('dark',x,Y+2.21,z+.083,2.94,.104,.062);
  b('steel',x-1.42,Y+3.51,z+.09,.12,.49,.18);
  if((x+154)%6===1){
   b('steel',x,Y+2.87,z+.07,.49,.69,.19);
   b('dark',x,Y+2.87,z+.191,.377,.55,.050);
   pipe('dark',[x,Y+3.17,z+.12],[x,Y+3.56,z+.088],.044);
  }
 }
 for(const x of [-142.4,-136.9,-131.4,-125.9]){
  for(const s of [-1,1]){
   const z=70+s*3.98;
   b('archiveLiner',x,14.31,z,.25,4.54,.21);
   b('steel',x,12.21,z,.39,.39,.28);
   pipe('steel',[x,15.70,z],[x,16.39,70+s*3.06],.08);
  }
  b('archiveLiner',x,16.42,70,.23,.26,7.71);
 }
 // Covered thresholds and mechanically attached plaques facing arriving players.
 for(const z of [65.93,74.03]){
  b('archiveOak',-123.28,14.34,z,.38,4.55,.39);
  b('steel',-123.281,12.17,z,.47,.29,.49);
 }
 b('archiveOak',-123.30,16.17,70,.31,.64,8.48);
 // The transfer board sits on a real interior pier just beyond the threshold.
 const ax=-122.62;
 b('archiveOak',ax,14.20,61.86,.19,1.56,3.98);
 sign('REGISTRES PINK',ax+.109,14.57,61.86,3.57,.48,'#eed5b3',{yaw:Math.PI/2,sub:'FONDS FAMILIAUX / TABLE DE TRI',mounted:true});
 for(let i=0;i<5;i++){
  const z=60.33+i*.77,y=14.01+(i%2)*.072;
  b('archivePaper',ax+.101,y,z,.027,.41,.62);
  for(let k=0;k<4;k++)b(k===0?'archiveSage':'archiveAcoustic',ax+.118,y+.106-k*.071,z-.022,.014,.025,.42-k*.045);
 }
 const wl=light(ax+.52,14.91,61.86,0xffc798,44,5.9);wl.localPriority=2;
 // Finish is always on the same existing terrain; no new interactive station.
 return {walls:4,coldFixtures:3,warmFixtures:5,transferBoard:true};
}
