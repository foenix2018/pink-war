import { Assembly, bevelBox, limb, matrix } from './geo.js';
import { metricUvs } from './m19bis-front-materials.js';

export const ARCHIVE_FRONT_WALLS=Object.freeze(['wall-2-1--1-n','wall-2-1-1-n']);
export const archiveFrontWall=p=>ARCHIVE_FRONT_WALLS.includes(p.id);

export function archiveApproachPlan(walls){
 const frontage=walls.filter(archiveFrontWall).sort((a,b)=>a.x-b.x);
 if(frontage.length!==2)return null;
 const [left,right]=frontage;
 const gapLeft=left.x+left.w/2,gapRight=right.x-right.w/2;
 const x=(gapLeft+gapRight)/2,z=left.z;
 return {frontage,x,z,y:left.y,width:gapRight-gapLeft,from:z+37,to:z+.31,canals:[x-3.48,x+3.48],
  bays:frontage.flatMap(p=>[-1,0,1].map(n=>({x:p.x+n*4.05,z:p.z+.037,w:2.55,sill:p.y+1.91,height:5.62})))};
}

export function renderArchiveApproach(T,root,walls,mats,height,{compact=false,light}={}){
 const P=archiveApproachPlan(walls);
 if(!P)return {stats:{windows:0},dispose(){}};
 const group=new T.Group();group.name='M18 / accès et façade des Archives';root.add(group);
 const batches=new Assembly();
 const std=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const face=std(0xa6a7a5,.88,.04),shadow=std(0x3e454d,.83,.18),trim=std(0x566169,.62,.40);
 // The archival glazing is reflective but backed: the real stores remain
 // shielded from daylight and the original solid wall collision is retained.
 const window=std(0x465b68,.37,.27),afterHours=std(0x726249,.45,.17);
 afterHours.emissive.setHex(0x453526);afterHours.emissiveIntensity=1.03;
 const own={face,shadow,trim,window,afterHours};
 const measure={face:3.18,concrete:3.18,grate:1.55,apronFloor:3.0};
 function put(k,g,transform=null){
  const m=own[k]??mats[k];
  if(measure[k]){const uv=metricUvs(g,transform,measure[k]);batches.add(uv,m,null,false);uv.dispose();}
  else batches.add(g,m,transform,false);
  g.dispose();
 }
 const box=(k,x,y,z,w,h,d,r=.016)=>put(k,r?bevelBox(w,h,d,Math.min(r,Math.min(w,h,d)/3),1):new T.BoxGeometry(w,h,d),matrix([x,y,z]));
 const bar=(k,a,b,r)=>put(k,limb(a,b,r,r,compact?6:9));
 const {x,y,z}=P;
 let shoulderBays=0;
 for(const p of P.frontage){
   const windows=P.bays.filter(v=>Math.abs(v.x-p.x)<p.w/2);
   const from=p.x-p.w/2,to=p.x+p.w/2;
   let last=from;
   for(const [i,w] of windows.entries()){
     const min=w.x-w.w/2,max=w.x+w.w/2;
     box('face',(last+min)/2,y+4.0,z,min-last,8,.60,.028);
     box('face',w.x,y+.955,z,w.w,1.91,.60,.025);
     box('face',w.x,y+7.765,z,w.w,.47,.60,.021);
     // A genuine recess behind each pair of piers, rather than a glowing
     // rectangle attached to the front of a wall.
     box('shadow',w.x,w.sill+w.height*.5,z-.151,w.w,w.height,.277,.026);
     box('trim',w.x,w.sill+.070,z+.18,w.w,.098,.212,.027);
     box('trim',w.x,w.sill+w.height-.078,z+.173,w.w,.107,.253,.023);
     for(const side of [-1,1])box('trim',w.x+side*(w.w*.5-.056),w.sill+w.height*.5,z+.155,.097,w.height,.22,.025);
     for(let q=0;q<3;q++){
       const xx=w.x+(q-1)*.777;
       for(let j=0;j<4;j++)box((j===0&&i!==1)||(p.x>x&&i===2&&j===1)?'afterHours':'window',xx,w.sill+.741+j*1.36,z+.036,.738,1.316,.064,0);
       if(q<2)box('trim',xx+.386,w.sill+w.height*.5,z+.105,.060,w.height-.14,.139,.014);
     }
     for(const n of [1,2,3])box('trim',w.x,w.sill+.067+n*1.36,z+.104,w.w-.18,.057,.137,.011);
     last=max;
   }
   box('face',(last+to)/2,y+4,z,to-last,8,.60,.028);
   box('shadow',p.x,y+.163,z+.308,p.w,.326,.098,.028);
   box('trim',p.x,y+7.932,z+.27,p.w,.14,.275,.039);
 }
 for(const s of [-1,1]){
   const xx=x+s*5.40;
   box('face',xx,y+2.18,z+.341,.71,4.36,.55,.051);
   box('shadow',xx,y+.28,z+.503,.7,.52,.314,.048);
   const u=x+s*16.5;
   bar('copper',[u,y+7.77,z+.405],[u,y+.44,z+.412],.091);
   box('shadow',u,y+.24,z+.447,.33,.43,.38,.034);
   for(const h of [2.59,4.88,7.15])box('trim',u,y+h,z+.348,.289,.118,.24,.021);
   const h=x+s*4.20;
   box('trim',h,y+3.73,z+.507,.53,.144,.349,.029);
   box('warm',h,y+3.644,z+.599,.32,.034,.145,.007);
   light(h,y+3.31,z+.92,s<0?0xffdab1:0xf5ddb7,38,12);
 }
 box('shadow',x,y+6.11,z+.236,10.06,3.763,.42,.041);
 box('trim',x,y+4.22,z+.508,10.26,.322,.269,.041);
 box('face',x,y+7.77,z+.386,10.21,.40,.48,.052);
 // Culverts flank the existing asphalt. Nothing added above the lane.
 const d=(P.from-P.to)/10;
 for(let j=0;j<10;j++){
   const zz=P.to+(j+.5)*d;
   for(const xx of P.canals){
     const y0=height(xx,zz);
     box('apronFloor',xx,y0+.018,zz,1.14,.097,d-.028,0);
     if(j%2===1){
       box('shadow',xx,y0+.071,zz,.462,.021,.78,.015);
       for(let i=0;i<6;i++)box('trim',xx,y0+.083,zz+(i-2.5)*.11,.398,.015,.038,0);
     }
     shoulderBays++;
   }
 }
 for(let i=0;i<4;i++){
   const xx=x+(i-1.5)*1.213;
   box('apronFloor',xx,height(xx,z+1.56)+.033,z+1.56,1.19,.079,2.45,.011);
 }
 function fitMaps(){
  if(!mats.concrete.normalMap)return;
  face.normalMap=mats.concrete.normalMap;
  face.normalScale.setScalar(compact?.19:.25);
  face.needsUpdate=true;
 }
 batches.build(group);for(const q of batches.items)q.geometry.dispose();batches.items.length=0;
 return {fitMaps,stats:{windows:P.bays.length,depth:.263,shoulderBays,opening:P.width,batches:batches.meshes.length,triangles:batches.meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)},dispose(){
  group.removeFromParent();for(const m of batches.meshes)m.geometry.dispose();
  for(const m of Object.values(own))m.dispose();
 }};
}
