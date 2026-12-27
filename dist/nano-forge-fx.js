import {gatherVisualPose,reducedInteractionMotion} from './interaction-motion.js';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {createNanoSalvageArt} from './nano-salvage-art.js?v=butin-sol-2';
// Shared WebGPU/WebGL geometry: bounded instancing and no extra lights.
export function createNanoForgeFX(T,{scene,camera,getWeapon=()=>null,workshopAvailable=true,dropScale=1}={}){
 const root=new T.Group();root.name='Nanofabrication · plans et récupération';scene.add(root);
 const steel=new T.MeshStandardMaterial({color:0x384953,metalness:.72,roughness:.45});
 const edge=new T.MeshStandardMaterial({color:0x81959f,metalness:.8,roughness:.31});
 const glow=new T.MeshBasicMaterial({color:0x8df4d4,toneMapped:false});
 const particleGeometry=new T.IcosahedronGeometry(1,0),swarm=new T.InstancedMesh(particleGeometry,glow,96);
 const salvage=createNanoSalvageArt(T,root,{dropScale});
 swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);swarm.frustumCulled=false;swarm.count=0;root.add(swarm);
 const baseGeometry=new T.CylinderGeometry(.23,.28,.07,12),stemGeometry=new T.CylinderGeometry(.045,.07,.23,10),caseGeometry=new T.CylinderGeometry(.36,.36,.055,6).rotateX(Math.PI/2),screenGeometry=new T.PlaneGeometry(.4,.46),ringGeometry=new T.TorusGeometry(.09,.008,5,20);
 const reduced=reducedInteractionMotion(),plans=new Map(),bursts=[],dummy=new T.Object3D(),center=new T.Vector3();let lastMessageUntil=0,collectValue=0,craftUntil=-100,craftSuit=false;
 const doc=globalThis.document,notice=doc?.createElement('aside');
 if(notice){notice.className='pw-nano-notice';notice.hidden=true;notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.innerHTML='<strong></strong><small></small><button type="button">Atelier nano →</button>';notice.querySelector('button').hidden=!workshopAvailable;notice.querySelector('button').onpointerdown=e=>e.stopPropagation();notice.querySelector('button').onclick=e=>{e.stopPropagation();doc.dispatchEvent(new CustomEvent('pw-open-nanoforge'));notice.hidden=true;};doc.body.append(notice);}
 function message(title,detail='',duration=5){if(!notice)return;notice.querySelector('strong').textContent=title;notice.querySelector('small').textContent=detail;notice.hidden=!!doc.querySelector('.pw-gear-open');lastMessageUntil=performance.now()+duration*1000;}
 function tablet(plan){
  const group=new T.Group();group.name=plan.name;group.position.set(plan.x,plan.y,plan.z);group.add(new T.Mesh(baseGeometry,steel));group.children[0].position.y=.045;
  const stem=new T.Mesh(stemGeometry,edge);stem.position.y=.18;group.add(stem);
  const panel=new T.Group();panel.position.y=.43;panel.rotation.x=-.55;group.add(panel);
  const body=new T.Mesh(caseGeometry,steel);body.scale.set(.85,1,1);panel.add(body);
  const ring=new T.Mesh(ringGeometry,glow);ring.position.set(0,-.21,.032);panel.add(ring);
  let texture=null;if(doc){const canvas=doc.createElement('canvas');canvas.width=256;canvas.height=320;const c=canvas.getContext('2d');
   const paint=()=>{
   c.fillStyle='#0a273c';c.fillRect(0,0,256,320);c.strokeStyle='#52bbc9';c.lineWidth=1;
   for(let i=16;i<256;i+=24){c.beginPath();c.moveTo(i,0);c.lineTo(i,320);c.stroke();}for(let i=8;i<320;i+=24){c.beginPath();c.moveTo(0,i);c.lineTo(256,i);c.stroke();}
   c.strokeStyle='#c2fff0';c.lineWidth=3;c.strokeRect(12,12,232,296);c.beginPath();c.moveTo(40,165);c.lineTo(76,117);c.lineTo(170,117);c.lineTo(216,155);c.lineTo(154,194);c.lineTo(78,194);c.closePath();c.stroke();
   for(const [x,y] of [[76,117],[170,117],[154,194],[78,194]]){c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.stroke();}
   const label=plan.kind==='archive'?['ARCHIVE','DOCUMENT À LIRE']:plan.research?['PLAN NOX','PIÈCE POUR NOX']:['PLAN NANO','SCHÉMA RÉCUPÉRABLE'];c.font='bold 23px '+DOTO_CANVAS;c.fillStyle='#dafff6';c.textAlign='center';c.fillText(label[0],128,55);c.font='650 16px '+DOTO_CANVAS;c.fillText(label[1],128,265);
   };
   paint();
   texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   void refreshDoto(()=>{if(plans.get(plan.id)===group){paint();texture.needsUpdate=true;}});
  }
  const material=new T.MeshBasicMaterial({map:texture,color:0xb6fff0,toneMapped:false,side:T.DoubleSide}),screen=new T.Mesh(screenGeometry,material);screen.position.z=.032;panel.add(screen);group.userData.dispose=()=>{material.dispose();texture?.dispose();};root.add(group);plans.set(plan.id,group);return group;
 }
 function instance(mesh,index,x,y,z,sx,sy,sz,angle=0){dummy.position.set(x,y,z);dummy.rotation.set(angle,.7*angle,.3*angle);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();mesh.setMatrixAt(index,dummy.matrix);}
 return{
  handle(e){
   if(e.type==='nano-plan'){message(e.companion+' · '+e.name,e.story+(workshopAvailable?' · Portrait du compagnon → Atelier nano.':' · Plan conservé pour le prochain chapitre de combat.'),8);if(notice)notice.querySelector('button').hidden=!workshopAvailable;}
   else if(e.type==='research-found'){message(e.companion+' · '+(e.kind==='archive'?'Archive':'Plan pour '+({ghju:'GHJU',lylu:'LYLU'}[e.for]||'NOX'))+' · '+e.title,e.kind!=='archive'&&e.for&&e.for!=='nox'?(e.effectText+' '+(e.note||'')).trim():'Rangé au dossier de recherche · Planque → établi de NOX.',8);}
   else if(e.type==='nano-secured'&&e.bossReward){collectValue=0;message('+'+e.value+' nanoparticules · '+e.bossReward.name,'Prime de boss '+(e.saved===false?'en attente de sauvegarde.':'en réserve · '+e.balance+' NP.'),6);}
   else if(e.type==='nano-secured'||e.type==='nano-collected'){if(performance.now()>lastMessageUntil)collectValue=0;collectValue+=e.value;message('+'+collectValue+' nanoparticules','Réserve : '+e.balance+' NP · '+(e.saved===false?'sauvegarde en attente.':'butin mis en réserve.'),3);}
   else if(e.type==='nano-gathered'){if(bursts.length>=4)bursts.shift();bursts.push({x:e.x,y:e.y,z:e.z,until:0,age:0});}
   else if(e.type==='nano-crafted'){craftUntil=1.8;craftSuit=!!e.suitStage;message(e.companion+' · '+e.name,'Les nanoparticules réassemblent ton équipement.',5);}
   else if(e.type==='nano-error')message('Fabrication suspendue',e.message,7);
  },
  update(game,dt){
   const n=game?.nano;root.visible=!!n&&['playing','paused'].includes(game.state);if(notice&&!notice.hidden&&(!root.visible||performance.now()>lastMessageUntil||doc.querySelector('.pw-gear-open')))notice.hidden=true;if(!root.visible)return;
   const active=game.state==='playing';dt=active?dt:0;
   const ids=new Set(n.plans.map(p=>p.id));for(const [id,g]of plans)if(!ids.has(id)){g.userData.dispose();g.removeFromParent();plans.delete(id);}
   for(const plan of n.plans){const g=plans.get(plan.id)||tablet(plan);g.visible=Math.hypot(plan.x-game.player.x,plan.z-game.player.z)<55;}
   salvage.update(n.drops,game.time,game.player);
   const at=craftSuit?null:getWeapon();if(at?.getWorldPosition)at.getWorldPosition(center);else center.set(game.player.x,(game.player.elevation||0)+1.1,game.player.z);
   craftUntil-=dt;swarm.count=0;
   if(craftUntil>0)for(let i=0;i<(reduced?18:64);i++){const u=i/(reduced?18:64),a=i*2.399+(reduced?0:game.time)*4.2,r=(craftSuit?.34:.18)+.1*Math.sin(a*1.3),s=.004+.006*Math.sin(Math.PI*Math.min(1,craftUntil/1.8));instance(swarm,swarm.count++,center.x+Math.cos(a)*r,center.y+(u-.5)*(craftSuit?1.5:.48),center.z+Math.sin(a)*r,s,s,s);}
   for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.age+=dt;if(b.age>.65){bursts.splice(i,1);continue;}const pose=gatherVisualPose(b.age,{reduced}),u=pose.travel;for(let j=0;j<(reduced?3:8);j++){const a=j*.785+pose.spin,s=pose.scale;instance(swarm,swarm.count++,b.x*(1-u)+game.player.x*u+Math.cos(a)*pose.scatter,b.y*(1-u)+((game.player.elevation||0)+1.1)*u,b.z*(1-u)+game.player.z*u+Math.sin(a)*pose.scatter,s,s,s);}}
   swarm.instanceMatrix.needsUpdate=true;
  },
  stats(){return{plans:plans.size,shards:salvage.count(),fragments:salvage.fragmentCount(),nanites:swarm.count,maxDraws:salvage.draws()+(swarm.count>0?1:0)+plans.size*5};},
  dispose(){salvage.dispose();swarm.dispose();for(const g of plans.values())g.userData.dispose();plans.clear();root.removeFromParent();notice?.remove();for(const r of [steel,edge,glow,particleGeometry,baseGeometry,stemGeometry,caseGeometry,screenGeometry,ringGeometry])r.dispose();}
 };
}
