import {mettreAuRepos} from './sortie-memoire.js?v=3';
import {installZoneCSasSeal,nativeSealTriangleCount} from './aegis-native-door-seals.js?v=1';
import {ZC_DATA} from './aegis-zone-c-data.js?v=3';
import {ZC_STATIONS,zcPoint,zcLocal} from './aegis-zone-c-layout.js?v=3';
import {readBlenderAsset} from './goeland.js?v=1';
import {gardeRobe,jourDe} from './aegis-tenues.js';
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js?v=melee-1-rd-work';
const clamp=x=>Math.max(0,Math.min(1,x));
const LABEL='AEGIS / ZONE C';
export function createZoneCAirlock(outer){
 const states={outer:{open:0,requested:0},inner:{open:0,requested:0}},leaves=[];
 const pairs={outer:['RD_Door_A_L','RD_Door_A_R'],inner:['ZC_Door_Inner_L','ZC_Door_Inner_R']};
 const locate=(root,name)=>{let hit=null;root?.traverse(o=>{if(o.name===name||o.name.endsWith(name))hit=o;});return hit;};
 function bind(id,root){
  const found=pairs[id].map(name=>locate(root,name));if(found.some(v=>!v))return false;
  const arr=leaves.filter(l=>l.id===id);for(let i=0;i<2;i++){const l=arr[i];l.node=found[i];l.origin=found[i].position.x;}return true;
 }
 for(const id of ['outer','inner'])for(const sign of [-1,1]){
  const s=id==='outer'?0:8.5,b={id:'zc-'+id+'-'+sign,kind:'zc-sas-leaf',...zcPoint(-sign*.95,s),hx:.195,hz:.95,height:3.35,mantle:false,traversalFloor:true,passageDoor:true};
  leaves.push({id,sign,s,node:null,origin:0,b});
 }
 if(!bind('outer',outer))return null;
 let pending=null,prepared=false;
 function attach(root){if(!bind('inner',root))return false;prepared=true;return true;}
 function request(id,{ensure=false}={}){if(!prepared||!states[id])return false;const a=states[id],other=states[id==='outer'?'inner':'outer'];if(ensure&&(a.requested||pending===id))return true;if(a.requested||pending===id){a.requested=0;pending=null;return true;}pending=id;other.requested=0;return true;}
 function obstructed(id,p){if(!p)return false;const l=zcLocal(p),s=id==='outer'?0:8.5;return Math.abs(l.s-s)<.83&&Math.abs(l.u)<2.45&&l.h<3.45&&l.h+1.85>-.10;}
 function tick(dt,p,extraOccupants=[]){if(pending){const other=states[pending==='outer'?'inner':'outer'];other.requested=0;if(other.open<.0001){states[pending].requested=1;pending=null;}}
  for(const [id,a] of Object.entries(states)){if(a.open>a.requested&&[p,...extraOccupants].some(q=>obstructed(id,q)))continue;const step=Math.min(.2,Math.max(0,dt))/.95;a.open=clamp(a.open+Math.sign(a.requested-a.open)*Math.min(step,Math.abs(a.requested-a.open)));}
  for(const l of leaves){const offset=l.sign*1.94*states[l.id].open;if(l.node)l.node.position.x=l.origin+offset;l.b.z=zcPoint(-l.sign*.95-offset,l.s).z;}
 }
 function blockingDoor(p,g){if(!p||!g)return null;const a=zcLocal(p),b=zcLocal(g),dir=Math.sign(b.s-a.s);if(!dir||Math.abs(a.u)>2.7||Math.abs(a.h)>.7)return null;
  return ['outer','inner'].find(id=>{const s=id==='outer'?0:8.5;return states[id].open<.96&&dir*(s-a.s)>=-.1&&dir*(b.s-s)>-.06&&Math.abs(a.s-s)<1.55;})??null;
 }
 function snapshot(){return {outer:{...states.outer},inner:{...states.inner},pending,prepared};}
 return {attach,request,tick,blockingDoor,snapshot,colliders:leaves.map(l=>l.b)};
}
function disposeModel(model){const g=new Set(),m=new Set(),tex=new Set();model?.traverse(o=>{if(!o.isMesh)return;g.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(!mat)continue;m.add(mat);for(const v of Object.values(mat))if(v?.isTexture)tex.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());tex.forEach(x=>x.dispose());model?.removeFromParent();}
function updateSign(outer){let sign=null;outer.traverse(o=>{if(o.userData?.zoneSign==='zone-c')sign=o;});const c=sign?.material?.map?.image,ctx=c?.getContext?.('2d');if(!ctx)return;ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#f0f0e2';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+Math.round(c.height*.86)+'px system-ui';ctx.fillText('ZONE C / SAS',c.width/2,c.height*.51,c.width*.976);sign.material.map.needsUpdate=true;sign.name='AEGIS / ZONE C / SAS';}
const workerNames=['civ_work','civ_f07','civ_m05','civ_f03','civ_m09'];
// Le casque de chantier et sa visière grillagée (un carré sombre devant le visage) ne se portent pas au refuge.
export function sansVisiere(root){let n=0;root.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&/^civ_work_(?:helmet|opacity)$/i.test(o.material?.name||'')){o.visible=false;n++;}});return n;}
function createZoneCWorkers(T,root,{low,nav,tenues=null,now=()=>new Date()}){
 let actors=[],loading=null,disposed=false,minute=-1,status='repos';
 const stations=ZC_DATA.workers.filter(p=>p.id.startsWith('zc-grow'));const limit=low?3:5;
 const work=stations.filter((p,i)=>i%2===0).concat(stations.filter((p,i)=>i%2===1));
 const target=(post)=>zcPoint(post.u,post.s,post.h);
 function ensure(){if(loading||disposed)return loading;
  loading=Promise.all([loadHumanClips(),...workerNames.slice(0,limit).map(loadHumanBody)]).then(async([clips,...bodies])=>{if(disposed)return;const neufs=bodies.map((body,i)=>{const a=createHumanActor(workerNames[i],body,clips,{seed:48123+i});a.root.name=LABEL+' / habitant '+(i+1);a.setIntent({armed:false});sansVisiere(a.root);a.root.visible=false;root.add(a.root);return {a,post:work[i],p:target(work[i]),route:[],phase:null,yaw:0};});
  // Uniforme AEGIS pendant les cultures, tenue civile le reste de la journée.
  const travail=mode()==='cultures';await Promise.all(neufs.map((z,i)=>vetir(z,i,travail)));if(!disposed)actors=neufs;}).catch(e=>{loading=null;console.warn('Zone C / habitants non disponibles',e.message);});return loading;
 }
 const civil=i=>gardeRobe('zc-'+i,jourDe(now()));
 function vetir(z,i,travail){const r=civil(i);z.travail=travail;return tenues?tenues.habiller(z.a,travail?'uniforme':r.tenue,r).catch(e=>console.warn('Zone C / tenue',e?.message||e)):Promise.resolve();}
 const chambre=i=>{const p=ZC_DATA.workers.find(p=>p.id==='zc-baraque-1-0-room-'+(i%3+1)+'-resident');return p?{...target(p),x:target(p).x+(i>2?.55:0)}:null;};
 function mode(){const d=now(),min=d.getHours()*60+d.getMinutes();if(min===minute)return status;minute=min;status=min<360||min>=1320?'nuit':(min>=690&&min<840)||(min>=1140&&min<1200)?'repas':min>=360&&min<1140?'cultures':'repos';return status;}
 function destination(z,i,phase){
  if(phase==='cultures')return target(z.post);
  if(phase==='repas'||phase==='repos')return zcPoint(i%2?16.:10.5,16.9+(i%2?.87:-.87),0);
  // Off-duty rooms, within actual open entries (no fictitious outside spawn).
  return chambre(i)??target(z.post);
 }
 function tick(dt,t,p,visible){if(!visible||disposed){for(const z of actors){z.a.root.visible=false;z.a.setActive(false);}return;}if(!actors.length){void ensure();return;}
  const phase=mode();
  for(let i=0;i<actors.length;i++){const z=actors[i],a=z.a;
   const travail=phase==='cultures',changer=!!tenues&&z.phase!==null&&z.travail!==travail&&!!chambre(i);
   // Changement de service : il passe d'abord par sa chambre, s'y change, puis repart.
   if(changer){const c=chambre(i);if(!z.change){z.change=c;z.depuis=null;z.route=nav()?.path(z.p,c)??[];z.goal=c;}
    if(!z.route.length){z.depuis??=t;if(t-z.depuis>5&&!z.passe){z.passe=true;void vetir(z,i,travail);}if(t-z.depuis<0)z.depuis=t;}}
   else if(z.change&&t-z.depuis<8){/* il finit de s'habiller */}
   else if(z.phase!==phase||z.change){z.phase=phase;z.change=null;z.passe=false;const end=destination(z,i,phase);
    // Route along the actual walk grid. No walk through seedbeds or walls.
    z.route=Math.hypot(z.p.x-end.x,z.p.z-end.z)<.2?[]:(nav()?.path(z.p,end)??[]);z.goal=end;
   }
   let vx=0,vz=0,walking=false;
   while(z.route.length){const q=z.route[0],dx=q.x-z.p.x,dz=q.z-z.p.z,d=Math.hypot(dx,dz);if(d<.12){z.route.shift();continue;}const speed=Math.min(.88,d/Math.max(.001,dt));vx=speed*dx/d;vz=speed*dz/d;z.p={...z.p,x:z.p.x+vx*dt,z:z.p.z+vz*dt};walking=true;z.yaw=Math.atan2(-vx,-vz);break;}
   const q=zcPoint(z.post.targetU,z.post.targetS,z.post.targetH),active=phase==='cultures'&&!walking&&Math.hypot(z.p.x-zcPoint(z.post.u,z.post.s).x,z.p.z-zcPoint(z.post.u,z.post.s).z)<.85;
   if(active)z.yaw=Math.atan2(-(q.x-z.p.x),-(q.z-z.p.z));
   const distance=Math.hypot(p.x-z.p.x,p.z-z.p.z);if(distance>(low?22:34)||Math.abs((p.elevation??0)-z.p.y)>4){a.root.visible=false;a.setActive(false);continue;}
   a.root.visible=true;a.setActive(true);a.root.position.set(z.p.x,z.p.y-.004,z.p.z);a.root.rotation.set(0,z.yaw,0,'YXZ');
   const gesture=.5+.5*Math.sin(t*.72+i*1.8),look=active?new T.Vector3(q.x,q.y+.12,q.z):null;
   const act=active?{standingContact:true,tableL:{x:q.x,y:q.y,z:q.z+.13},tableR:{x:q.x,y:q.y+.04+.025*gesture,z:q.z-.13},contactL:.82,contactR:.88,torso:-.29-.07*gesture,headPitch:-.13,upperL:.03,upperR:.08,foreL:.12,foreR:.15,digitR:.35*gesture}:null;
   const sit=!walking&&(phase==='repas'||phase==='repos')&&z.goal&&Math.hypot(z.goal.x-z.p.x,z.goal.z-z.p.z)<.76;
   if(sit){const table=zcPoint(i%2?16.:10.5,16.9);z.yaw=Math.atan2(-(table.x-z.goal.x),-(table.z-z.goal.z));a.root.rotation.y=z.yaw;a.root.position.x=z.goal.x;a.root.position.z=z.goal.z;}
   a.setIntent({vx,vz,crouch:false,sit,sitDrop:.43,armed:false,look,refugeActivity:act});a.update(Math.min(.10,dt));
  }
 }
 return {tick,stats:()=>({ready:actors.length,visible:actors.filter(z=>z.a.root.visible).length,phase:status}),dispose(){disposed=true;for(const z of actors){z.a.root.removeFromParent();z.a.dispose();}actors=[];}};
}
export function createZoneC(T,{outer,low=false,nav=()=>null,load=readBlenderAsset,renderer=null,onStatus=()=>{},tenues=null,now=()=>new Date()}){
 const airlock=createZoneCAirlock(outer);if(!airlock)return null;
 installZoneCSasSeal(T,outer);
 const root=new T.Group();root.name=LABEL;root.position.set(ZC_DATA.origin.x,ZC_DATA.origin.y,ZC_DATA.origin.z);root.rotation.y=ZC_DATA.origin.yaw;root.userData.toujoursVu=true;root.userData.planqueVivant=true;root.visible=false;
 const peopleRoot=new T.Group();peopleRoot.name=LABEL+' / résidents';const lights=new T.Group();lights.name=LABEL+' / éclairage';root.add(lights);
 const lightList=[];for(const [u,s,h,color,power,radius]of [[0,5,3.8,0xffd5a1,30,8],[0,16,6.6,0xffe6c6,118,17],[-12,23,3.2,0xff76b2,100,14],[-15,40,4.6,0xff8fbd,100,15],[-9,48,4.7,0xf5b4df,95,13],[12,21,5.6,0xffd399,108,20],[13,36,5.8,0xffd399,115,16],[13,50,5.8,0xffd399,115,16],[0,57,6.6,0xe6f4ff,140,20],[-16,61,5.8,0xe1ecff,115,15]]){
  const l=new T.PointLight(color,power*1.65,radius,2);l.position.set(-u,h,s);l.visible=false;lights.add(l);lightList.push({l,u,s,h});}
 for(const row of [34.1,48.4])for(const h of [2.72,5.87])for(const u of [8.12,12.87,17.63]){const s=row+3.1,l=new T.PointLight(0xffcd85,54,7,2);l.position.set(-u,h,s);l.visible=false;lights.add(l);lightList.push({l,u,s,h});}
 const workers=createZoneCWorkers(T,peopleRoot,{low,nav,tenues,now});
 let model=null,loading=null,failure=false,disposed=false,bytes=0,triangles=0,animated=[],lastUpdate=0;
 // La copie GLB sur le processeur reste vivante : ni les feuilles du sas, ni les
 // positions des habitants, ni les matrices d'animation ne sont reconstruites.
 // Le chargeur glTF conserve les attributs et images; après un dispose GPU,
 // Three les renvoie automatiquement à l'identique au prochain dessin.
 let invisibleSince=null,gpuRest=null,gpuAsleep=false,gpuEvictions=0,retryAt=0,warmStamp=-Infinity;
 function releaseGPU(){if(!model||gpuAsleep)return;gpuRest=mettreAuRepos(model,renderer,gpuRest);gpuAsleep=true;gpuEvictions++;}
 function wakeGPU(t){
  gpuAsleep=false;if(!gpuRest)return;
  // Au seuil, restituer une texture par image avant les futurs dessins.
  // Les géométries et textures visibles se réallouent de toute façon au rendu.
  if(t===warmStamp)return;warmStamp=t;
  if(!gpuRest.reprendre(renderer,1))gpuRest=null;
 }

 function ensure(){if(model)return Promise.resolve(true);if(loading)return loading;failure=false;
  loading=load(new URL('./assets/aegis-zone-c/zone-c'+(low?'-compact':'')+'.glb.gz?v=3',import.meta.url)).then(({root:asset,byteLength})=>{
   if(disposed){disposeModel(asset);return false;}
   let count=0;asset.traverse(o=>{if(o.isMesh){count+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.castShadow=false;o.receiveShadow=!low;o.userData.noWorldShadow=true;}});
   if(count!==(low?356330:481345)||!airlock.attach(asset)){disposeModel(asset);throw Error('Paquet Zone C non conforme');}
   count+=nativeSealTriangleCount(installZoneCSasSeal(T,asset,{inner:true}));
   animated=ZC_DATA.animated.map(d=>({d,node:asset.getObjectByName(d.name)||asset.getObjectByName(d.name.replace('+','_'))}));if(animated.some(a=>!a.node)){disposeModel(asset);throw Error('Animation Zone C manquante');}
   model=asset;bytes=byteLength;triangles=count;root.add(asset);invisibleSince=null;retryAt=0;updateSign(outer);onStatus('Zone C · installation prête');return true;
  }).catch(e=>{failure=true;console.warn('Zone C / sas reste fermé',e.message);onStatus('Zone C non chargée. Sas sécurisé ; réessaie.');return false;}).finally(()=>{loading=null;});return loading;
 }
 async function control(id){const st=ZC_STATIONS.find(q=>q.id===id);if(!st)return false;if(!model){onStatus('Zone C · chargement du refuge agricole…');if(!await ensure())return false;}return airlock.request(st.zcDoor);}
 function update(dt,t,p,camera,wide=false){if(!p)return;const q=zcLocal(p),v=camera?zcLocal(camera):q,s=airlock.snapshot();
  const inView=wide||(q.s>-5&&q.s<69&&Math.abs(q.u)<26)||(v.s>-5&&v.s<69&&Math.abs(v.u)<26);
  // Reprise d'une sauvegarde dans C : les portes et le décor doivent exister
  // même si aucune commande d'ouverture n'a été exécutée dans cette session.
  if(!model&&!loading&&q.s>0&&q.s<69&&Math.abs(q.u)<26&&t>=retryAt){retryAt=t+5;void ensure();}
  root.visible=!!model&&inView;peopleRoot.visible=root.visible;
  if(!root.visible){
   for(const x of lightList)x.l.visible=false;workers.tick(dt,t,p,false);
   if(low&&renderer?.isWebGLRenderer&&model){
    // Même test spatial que l'occultation existante, pour ne jamais effacer
    // le décor vu de l'autre côté d'une porte ouverte. Pas de changement de sas.
    if(invisibleSince==null||t<invisibleSince)invisibleSince=t;
    if(t-invisibleSince>=6)releaseGPU();
   }
   return;
  }
  invisibleSince=null;wakeGPU(t);
  const nearest=lightList.map(x=>({x,d:Math.hypot(x.u-q.u,x.s-q.s,(x.h-q.h-1.6)*.8)})).sort((a,b)=>a.d-b.d);const chosen=new Set(nearest.slice(0,low?5:7).filter(x=>x.d<24).map(x=>x.x));for(const x of lightList)x.l.visible=chosen.has(x);
  for(const {d,node}of animated){if(d.type==='fan')node.rotation.z=t*d.speed;else if(d.type==='mist'){const phase=(t+d.phase)%18;node.visible=phase<5.6;if(node.visible)node.position.y=-.12*(phase%1.0);}}
  const step=Math.min(.10,Math.max(0,t-lastUpdate||dt));lastUpdate=t;workers.tick(step,t,p,q.s>10.2&&q.s<65);
 }
 function isolated(p,camera,wide){if(wide||!model||!p||!camera)return false;const a=zcLocal(p),b=zcLocal(camera),s=airlock.snapshot();return a.s>10.5&&b.s>9.6&&a.s<66.4&&b.s<68&&Math.abs(a.u)<22.4&&Math.abs(b.u)<25&&(s.inner.open<=.004||s.outer.open<=.004);}
 return {root,peopleRoot,airlock,control,update,isolated,ensure,stats:()=>({loaded:!!model,loading:!!loading,failed:failure,bytes,triangles,visible:root.visible,airlock:airlock.snapshot(),workers:workers.stats(),animations:animated.length,gpu:{repos:gpuAsleep,evictions:gpuEvictions,texturesRestantes:gpuRest?.file?.length??0},lights:lightList.filter(x=>x.l.visible).length}),dispose(){disposed=true;workers.dispose();disposeModel(model);root.removeFromParent();peopleRoot.removeFromParent();}};
}
