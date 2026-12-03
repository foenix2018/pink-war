import {REFUGE_STAFF,REFUGE_DINING_CHAIRS} from './aegis-refuge-layout.js';

export const AEGIS_LIFE=Object.freeze({
 quotidien:Object.freeze({tag:'QUOTIDIEN',headline:'LE REFUGE EST OUVERT',line:'Repas au réfectoire · accueil au forum',tv:'Les services du refuge reprennent leur rythme.',color:'#a9e3ce'}),
 accueil:Object.freeze({tag:'ACCUEIL',headline:'ACCUEIL DES FAMILLES',line:'Boissons chaudes et couvertures au réfectoire',tv:'Le réfectoire accueille les nouveaux arrivants.',color:'#f4baa0'}),
 reparation:Object.freeze({tag:'RÉPARATION',headline:'RÉPARATIONS EN COURS',line:'Laissez le passage libre vers les ateliers',tv:'Les équipes remettent les ateliers en service.',color:'#e4cda0'}),
 veille:Object.freeze({tag:'VEILLE',headline:'UNE PLACE DE PLUS',line:'La table du réfectoire reste ouverte',tv:'Les habitants ont rallumé les lumières de la cour.',color:'#afd5e5'})
});
export function refugeLifePhase(completed=[]){
 return completed.includes(20)?'veille':completed.includes(17)?'reparation':completed.includes(12)?'accueil':'quotidien';
}
const floor=-4.6,variants=['M12_NEVE','M12_MILO','M12_SANA'];
const seat=id=>REFUGE_DINING_CHAIRS.find(c=>c.id===id);
export const AEGIS_EXTRA_SEATS=Object.freeze([
 {id:'dining-neve',chair:'repas-0-chair--1-1',variant:0,role:'meal',phases:['quotidien','accueil','reparation','veille']},
 {id:'dining-milo',chair:'repas-1-chair-1--1',variant:1,role:'meal',phases:['quotidien','accueil','veille']},
 {id:'dining-guest',chair:'repas-4-chair--1-1',variant:2,role:'meal',phases:['accueil','reparation']},
 {id:'lounge-neve',x:-22.98,y:floor,z:34.60,yaw:Math.PI,variant:0,role:'lounge',phases:['quotidien','accueil','veille']},
 {id:'lounge-milo',x:-14.9,y:floor,z:34.60,yaw:Math.PI,variant:1,role:'lounge',phases:['quotidien','veille']},
 {id:'court-talk',x:-6.55,y:floor,z:25.89,yaw:1.04,variant:1,role:'chat',phases:['quotidien','accueil','reparation','veille']},
 {id:'court-guest',x:-4.90,y:floor,z:27.07,yaw:-2.06,variant:2,role:'chat',phases:['accueil','veille']},
 {id:'court-repair',x:-9.33,y:floor,z:35.0,yaw:-1.50,variant:2,role:'repair',phases:['reparation']},
 {id:'forum-visitor',x:-14.58,y:floor,z:22.71,yaw:-1.66,variant:0,role:'brief',phases:['accueil','reparation','veille']}
].map(a=>{const b=a.chair&&seat(a.chair);return Object.freeze(b?{...a,x:b.x,y:b.y,z:b.z,yaw:b.side>0?Math.PI:0}:a);}));
const isSeated=r=>r==='meal'||r==='lounge';
export function refugeBodyCue(role,index,t,reduced=false,near=false){
 const r=reduced?0:Math.sin(t*.73+index*1.12),u=reduced?0:Math.sin(t*1.11+index*.47);
 const sitting=isSeated(role),active=role==='chat'||role==='brief'||role==='staff-briefing-officer';
 const eat=role==='meal'&&!reduced?Math.max(0,Math.sin(t*.42+index*1.93))**4:0;
 const cook=role.startsWith('staff-canteen');
 return {sitting,drop:sitting?(role==='lounge'?.242:.402):0,body:.065+r*.026,
  look:(near?.17:0)+r*.14,gesture:(active?.23:role==='repair'?.40:cook?.29:.086)+(active?u*.18:u*.11),
  eat,work:role==='repair'?.4+u*.16:0};
}

export function createRefugeLife(T,root,{low=false,fallback=[]}={}){
 const group=new T.Group();group.name='AEGIS / habitants et bulletin du refuge';root.add(group);
 const model=new T.Group();model.name='AEGIS / personnages du refuge';group.add(model);
 let phase='quotidien',rasterPhase='',disposed=false,loaded=false,count=0;
 const assets=new Set(),mats=new Set(),rigs=[];
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;
 const keys=['Pelvis','Chest','Head','UpperL','UpperR','ElbowL','ElbowR','ThighL','ThighR','KneeL','KneeR','FootL','FootR'];
 const mk=(c,r=.68,m=.35)=>{const a=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});mats.add(a);return a;};
 const brass=mk(0x91806b,.54,.50),dark=mk(0x28313a,.62,.49),ivory=mk(0xc9c0a3,.87,.025),bottle=mk(0x637b71,.78,.08),paper=mk(0xa6a692,.89,.02);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?8:14);
 assets.add(box);assets.add(cyl);
 function place(geo,mat,parent,x,y,z,w,h,d){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 let board;
 {
  const x=-16.72,z=13.24,yy=floor+1.96;
  place(box,dark,group,x,yy,z,2.95,1.19,.166);
  for(const s of [-1,1]){
   place(box,brass,group,x+s*1.46,yy,z+.086,.085,1.11,.073);
   place(box,brass,group,x,yy+s*.565,z+.086,2.89,.058,.068);
   for(const r of [-1,1])place(cyl,ivory,group,x+r*1.402,yy+s*.51,z+.128,.021,.025,.021).rotation.x=Math.PI/2;
  }
  const c=document.createElement('canvas');c.width=640;c.height=256;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;assets.add(map);
  const a=new T.MeshBasicMaterial({map,toneMapped:false});mats.add(a);
  const g=new T.PlaneGeometry(2.78,1.012);assets.add(g);place(g,a,group,x,yy,z+.13,1,1,1);
  board={ctx:c.getContext('2d'),map};
 }
 const repair=new T.Group(),triage=new T.Group();group.add(repair,triage);
 // Fixtures are wall-backed or sit on existing surfaces. Neither volume changes routes.
 for(const z of [34.62,35.42]){
  place(box,brass,repair,-10.67,floor+.37,z,.30,.71,.084);
  place(box,dark,repair,-10.65,floor+.72,z,.34,.11,.14);
 }
 place(box,dark,repair,-10.57,floor+.78,35.01,.56,.11,1.02);
 place(box,brass,repair,-10.60,floor+.87,35.03,.31,.16,.50);
 place(box,bottle,repair,-10.43,floor+.971,34.72,.19,.28,.16);
 place(box,ivory,triage,-22.80,floor+.544,32.78,.55,.031,.31);
 for(let i=0;i<3;i++)place(box,i%2?paper:ivory,triage,-22.56,floor+.563+i*.034,32.72,.41,.035,.28);
 // Place meal service around the centers of the existing tables, away from their seats.
 for(const [x,z] of [[13.4,21.5],[18.3,20.9],[23.25,21.5],[13.45,25.4],[23.35,25.4]]){
  place(cyl,ivory,group,x-.16,floor+.836,z,.151,.018,.151);
  place(cyl,bottle,group,x+.215,floor+.875,z+.081,.050,.111,.050);
  place(box,paper,group,x+.375,floor+.825,z-.115,.23,.012,.16);
 }
 // Open shelves with visibly assembled cookware, bolted into the kitchen back wall.
 for(const x of [13.32,16.58,20.92,24.07]){
  for(const yy of [floor+1.64,floor+2.35]){
   place(box,dark,group,x,yy,16.69,2.38,.074,.56);
   for(const a of [-1,1]){
    place(box,brass,group,x+a*.94,yy-.12,16.54,.09,.278,.27);
    place(box,ivory,group,x+a*.94,yy-.05,16.46,.071,.061,.16);
   }
  }
  for(const dx of [-.61,0,.61]){
   const y=floor+1.71;
   place(cyl,brass,group,x+dx,y+.14,16.64,.183,.29,.183);
   place(cyl,dark,group,x+dx,y+.287,16.64,.198,.087,.198);
   place(cyl,brass,group,x+dx,y+.334,16.64,.071,.043,.071);
   for(const a of [-1,1])place(box,dark,group,x+dx+a*.20,y+.211,16.64,.089,.057,.12);
   place(cyl,dx===0?bottle:ivory,group,x+dx,floor+2.535,16.64,.159,.322,.159);
  }
 }
 for(const x of [-21.38,-12.19]){
  place(box,dark,group,x,floor+1.72,13.245,1.43,.95,.141);
  place(box,paper,group,x,floor+1.72,13.333,1.25,.78,.027);
  for(let i=0;i<5;i++){
   const y=floor+1.50+i*.104;
   place(box,i%2?dark:bottle,group,x-.16+(i%3)*.06,y,13.353,.85-(i%3)*.16,.024,.016);
  }
 }
 const ready=import('./vendor/s19-gltf-loader.js').then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./assets/m12-resonance/civils-aegis.glb',import.meta.url).href))
 .then(glb=>{
  if(disposed){glb.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose?.();}});return;}
  glb.scene.traverse(o=>{if(o.isMesh){assets.add(o.geometry);mats.add(o.material);}});
  const people=REFUGE_STAFF.map((p,i)=>({...p,variant:i%variants.length,role:'staff-'+p.id,original:i})).concat(AEGIS_EXTRA_SEATS);
  for(const [i,p] of people.entries()){
   const id=variants[p.variant],body=glb.scene.getObjectByName(id)?.clone(true);
   if(!body)continue;
   const bones=Object.fromEntries(keys.map(k=>[k,body.getObjectByName(id+'_'+k)]));
   if(Object.values(bones).some(b=>!b))continue;
   body.name='AEGIS / '+p.id;model.add(body);
   const patch=mk(['#af9b74','#53868b','#95737d','#6d826f'][i%4],.9,.05);
   const band=place(box,patch,bones.UpperL,0,-.096,0,.139,.075,.143);band.rotation.z=.062;
   if(p.original!=null&&fallback[p.original]?.actor)fallback[p.original].actor.visible=false;
   rigs.push({p,i,body,bones,hip:bones.Pelvis.position.y});
  }
  loaded=rigs.length===people.length;
 }).catch(error=>console.warn('AEGIS / habitants détaillés indisponibles',error));
 function draw(){
  if(rasterPhase===phase)return;rasterPhase=phase;
  const data=AEGIS_LIFE[phase],c=board.ctx;
  c.fillStyle='#101b22';c.fillRect(0,0,640,256);
  c.strokeStyle=data.color;c.lineWidth=2;c.strokeRect(12,12,616,232);
  c.fillStyle=data.color;c.font='700 18px system-ui';c.fillText('AEGIS / FORUM · '+data.tag,30,51);
  c.fillStyle='#edf2e8';c.font='800 44px system-ui';c.fillText(data.headline,29,106,586);
  c.fillStyle='#bac8c5';c.font='600 23px system-ui';c.fillText(data.line,30,162,580);
  c.fillStyle=data.color;c.fillRect(29,190,581,2);
  c.font='600 17px system-ui';c.fillText('VIE DU REFUGE · RÉSEAU INTERNE',29,218);
  board.map.needsUpdate=true;
 }
 function update(t,player,complete=[]){
  phase=refugeLifePhase(complete);draw();count=0;
  repair.visible=phase==='reparation';triage.visible=phase==='accueil';
  for(const {p,i,body,bones:b,hip} of rigs){
   const current=!p.phases||p.phases.includes(phase);
   const distance=player?Math.hypot(p.x-player.x,p.z-player.z):0;
   body.visible=current&&(!player||(distance<(low?22:34)&&Math.abs((player.elevation??0)-p.y)<5.4));
   if(!body.visible)continue;count++;
   const c=refugeBodyCue(p.role,i,t,reduced,distance<2.4),flex=c.sitting?(p.role==='lounge'?1.10:1.32):0;
   body.position.set(p.x,p.y-.004,p.z);body.rotation.y=p.yaw;
   b.Pelvis.position.y=hip-c.drop;
   b.Chest.rotation.x=c.body+c.work*.27+(c.sitting?.09:0);b.Head.rotation.y=c.look;b.Head.rotation.x=(p.role==='lounge'?-.04:.04)+c.eat*.08;
   for(const [side,k] of [[-1,'L'],[1,'R']]){
    b['Upper'+k].rotation.x=-.19-c.gesture*(side<0?.58:1)-(side===1?c.eat*.48:0);
    b['Elbow'+k].rotation.x=-.34-c.gesture*.58-(side===1?c.eat*.83:0);
    b['Upper'+k].rotation.z=.085*side;
    b['Thigh'+k].rotation.x=-flex;b['Knee'+k].rotation.x=flex*(p.role==='lounge'?1.23:1.17);b['Foot'+k].rotation.x=-flex*.20;
   }
  }
 }
 update(0);
 return{ready,update,stats:()=>({phase,bulletin:AEGIS_LIFE[phase].headline,loaded,cast:rigs.length,visible:count,repair:repair.visible,triage:triage.visible}),
  dispose(){disposed=true;group.removeFromParent();for(const a of assets)a.dispose();for(const m of mats)m?.dispose?.();}};
}
