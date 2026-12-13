import {makeReconApron,makeReconJoints} from './m19bis-recon-apron.js?v=recon-sol-1';
import {hardwareDisplayMaterial} from './hardware-display.js';
import {campaignPolishedTrim} from './campaign-polished-trim.js';
import {Assembly,bevelBox,limb,matrix,profile} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {RECON_SAS as P} from './m19bis-recon-sas-plan.js';

export function renderReconSas(T,root,M,surfaces,height,{low=false}={}){
 const group=new T.Group();group.name='19bis / sas de reconnaissance';root.add(group);
 const batch=new Assembly(),base=height(P.x,P.z),z=P.z;
 const status=new T.MeshBasicMaterial({color:0xebb079,toneMapped:false});
 const add=(g,m,at=null,tile=0)=>{
  const t=at?matrix(at):null;
  if(tile){const mapped=metricUvs(g,t,tile);batch.add(mapped,m,null,false);mapped.dispose();}
  else batch.add(g,m,t,false);
  g.dispose();
 };
 const box=(m,x,y,zz,w,h,d,r=.055,tile=0)=>add(r<=.022?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,r,1),m,[x,y,zz],tile);
 const tube=(m,a,b,r)=>add(limb(a,b,r,r,low?5:7),m);
 const cast=surfaces.thresholdConcrete,plate=surfaces.plate;
 // Share the cast concrete maps. The edge fades onto the original rock/asphalt.
 const apronMat=cast.clone();apronMat.transparent=true;apronMat.depthWrite=false;apronMat.vertexColors=true;
 apronMat.color.setHex(0x9ca5af);apronMat.normalScale.setScalar(.40);
 const apron=new T.Mesh(makeReconApron(T,height,{low}),apronMat);
 apron.name='Reconnaissance / raccord béton';apron.receiveShadow=true;group.add(apron);
 const joints=['base','steel'].map(k=>{
  const o=new T.Mesh(makeReconJoints(T,height,k),k==='base'?M.dark:M.iron);
  o.name='Reconnaissance / '+(k==='base'?'fond des caniveaux':'grilles affleurantes');
  o.receiveShadow=true;group.add(o);return o;
 });
 // Concrete jambs carry a deep roof; guide rails stop short of the walking lane.
 for(const side of [-1,1]){
  const cx=P.x+side*P.jambOffset,ground=height(cx,z)-.26;
  const h=base+4.96-ground;
  box(cast,cx,ground+h/2,z,1.66,h,1.96,.14,3.8);
  box(M.dark,cx,ground+.59,z,1.77,1.18,2.01,.07);
  // Footing shoes buried in the existing jamb footprint, with visible ties.
  for(const s of [-1,1]){
   const yy=height(cx,z+s*.91);
   box(M.iron,cx,yy+.125,z+s*.94,1.61,.24,.14,.026);
   for(const u of [-.60,.60])tube(M.iron,[cx+u,yy+.13,z+s*.95],[cx+u,yy+.285,z+s*.95],.044);
  }
  const verge=cx+side*.64;
  tube(M.dark,[verge,ground+.60,z+.98],[verge,base+3.99,z+.98],.057);
  tube(M.dark,[verge,base+3.99,z+.98],[cx+side*.29,base+4.25,z+.94],.056);
  for(const dy of [1.01,2.54,3.54])box(M.iron,verge,base+dy,z+.99,.18,.072,.10,.01);
  for(const s of [-1,1]){
   const face=z+s*.99;
   box(plate,cx,base+2.55,face,1.28,3.03,.095,.019,2.4);
   box(M.dark,cx,base+2.02,face+s*.065,.87,.94,.096,.041);
   for(let i=0;i<5;i++)box(M.iron,cx,base+1.73+i*.136,face+s*.12,.72,.035,.04,.008);
   for(const a of [-1,1])for(const b of [-1,1])
    tube(M.iron,[cx+a*.51,base+2.55+b*1.35,face],[cx+a*.51,base+2.55+b*1.35,face+s*.09],.037);
  }
  const guide=P.x+side*(P.halfOpening+.11);
  for(const k of [-1,1])box(M.iron,guide+k*.058,base+2.4,z,.095,3.65,1.31,.021);
  box(M.dark,cx,base+4.66,z+.79,.51,.29,.26,.055);
  box(status,cx,base+4.66,z+.93,.24,.093,.027,.014);
  tube(M.iron,[cx,base+3.99,z+.76],[cx,base+4.46,z+.76],.049);
 }
 const w=2*(P.jambOffset+.87);
 // The roof is backed with ribs and a two-sided light channel, without a new light source per strip.
 box(cast,P.x,base+4.65,z,w,.73,1.94,.145,3.8);
 box(plate,P.x,base+4.24,z,w-.6,.12,1.66,.018,2.5);
 for(const side of [-1,1]){
  box(M.dark,P.x,base+4.68,z+side*.97,5.45,.29,.15,.035);
  for(let i=0;i<12;i++)box(M.iron,P.x-2.47+i*.449,base+4.68,z+side*1.06,.23,.09,.052,.016);
  box(M.blue,P.x,base+4.18,z+side*.52,4.4,.046,.069,.015);
 }
 for(const i of [-2,-1,0,1,2])box(M.iron,P.x+i*1.37,base+4.20,z,.115,.084,1.41,.016);
 const x=P.consoleX,y=height(x,z);
 // The original console footprint and objective remain in place. The cap has an angled face.
 box(M.dark,x,y+.10,z,.70,.2,.81,.051);
 box(plate,x,y+.60,z,.54,.91,.64,.06,2.2);
 const cap=profile([[-.40,0],[.32,0],[.35,.17],[-.37,.30]],.62,.026);
 add(cap,M.dark,[x,y+1.02,z]);
 const screen=bevelBox(.47,.026,.29,.008,1);screen.rotateX(.18);
 add(screen,M.dark,[x,y+1.263,z+.022]);
 const panelMat=hardwareDisplayMaterial(T,'relay'),panelGeo=new T.PlaneGeometry(.391,.215);
 const panel=new T.Mesh(panelGeo,panelMat);
 panel.name='Reconnaissance / écran diagnostic';panel.rotation.x=-Math.PI*.5+.18;
 panel.position.set(x,y+1.282,z+.026);group.add(panel);
 const bezel=campaignPolishedTrim(T,'instrument',{compact:low});
 for(const u of [-.213,.213]){
  const frame=bevelBox(.018,.014,.249,.004,1);frame.rotateX(.18);
  add(frame,bezel,[x+u,y+1.284,z+.026]);
 }
 for(const [a,b] of [[[x+.26,y+.24,z-.18],[x+.42,y+.22,z-.19]],[[x+.42,y+.22,z-.19],[P.x+P.jambOffset-.64,base+.52,z-.20]]])
  tube(M.dark,a,b,.046);
 batch.build(group);
 for(const item of batch.items)item.geometry.dispose();
 batch.items.length=0;
 return {
  sync(recon){status.color.setHex(recon?0xa9d9f6:0xebb079);},
  passReady(){for(const k of ['map','normalMap','roughnessMap'])apronMat[k]=cast[k];apronMat.needsUpdate=true;},
  disposePass(){for(const o of [apron,...joints,panel]){o.removeFromParent();o.geometry.dispose();}apronMat.dispose();panelMat.dispose();},
  stats:()=>({clearWidth:P.halfOpening*2,clearHeight:P.clearHeight,batches:batch.meshes.length,groundedApron:true,drains:4,instrument:true})
 };
}
