// Planque-only companion; live encounters belong to ArenaGame, the local blue hologram is never in its roster.
import {createZozRefugePatrol} from './zoz-refuge-patrol.js?v=3';
import {selectCourtEncounter,FLOOR,inCourt,ZOZ_DOCK} from './zoz-cour.js?v=dock2';
import {createCompanionFlightAudio} from './companion-flight-audio.js';
import {createLE0FlightVisuals} from './le0-flight-visuals.js';
const asset=new URL('./assets/hideout/zoz-planque.glb.gz',import.meta.url),scale=.31,padTop=ZOZ_DOCK.top,padAsset=new URL('./assets/hideout/zoz-dock.glb.gz?v=borne-2',import.meta.url);
async function loadAsset(url=asset){const r=await fetch(url);if(!r.ok)throw Error('Modèle ZOZ-0 indisponible');let u=new Uint8Array(await r.arrayBuffer());
 if(u[0]===31&&u[1]===139){if(globalThis.DecompressionStream)u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());else u=(await import('./vendor/fflate.module.js')).gunzipSync(u);}
 const {GLTFLoader}=await import('./vendor/s19-gltf-loader.js');return(await new GLTFLoader().parseAsync(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength),'')).scene;}
function release(g){const geo=new Set(),mats=new Set();g?.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mats.add(m);});geo.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());}
export function createCourtyardSphere(T,{scene,game,layout,residents=[],doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},notice=()=>{}}){
 const courtPeople=residents.filter(p=>Math.abs((p.elevation??p.y??0)-FLOOR)<.5&&inCourt({...p,elevation:FLOOR}));
 const patrol=createZozRefugePatrol(layout,{residents,doorStates,doorBodies,openDoor}),s=patrol.state,root=new T.Group(),body=new T.Group(),anchor=new T.Group(),muzzle=new T.Object3D();
 root.userData.toujoursVu=true;root.name='ZOZ-0 / surveillance de la cour';body.name='ZOZ-0 / patrouille';body.position.set(s.x,s.y,s.z);anchor.position.y=-.716235*scale+.148;body.add(anchor,muzzle);root.add(body);scene.add(root);muzzle.position.set(.987414*scale,-.213185*scale,.762748*scale);
 const vapor=createLE0FlightVisuals(T,anchor),audio=createCompanionFlightAudio(),geo=new T.BufferGeometry(),mat=new T.LineBasicMaterial({color:0xff666d,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}),line=new T.Line(geo,mat),vertices=new T.BufferAttribute(new Float32Array(6),3);
 geo.setAttribute('position',vertices);line.frustumCulled=false;line.visible=false;line.name='ZOZ-0 / impulsion de jeu';root.add(line);
 const scanGeo=new T.BufferGeometry(),scanMat=new T.LineBasicMaterial({color:0xff313b,transparent:true,opacity:.50,depthWrite:false,toneMapped:false}),scanAttr=new T.BufferAttribute(new Float32Array(18),3),scanner=new T.LineSegments(scanGeo,scanMat);scanGeo.setAttribute('position',scanAttr);scanner.name='ZOZ-0 / inspection visuelle';scanner.visible=false;scanner.frustumCulled=false;root.add(scanner);
 let model=null,rotor=null,iris=null,dock=null,lastDockLap=0,dockTime=0,dockOffset=0,shut=0,t=0,cool=0,scan=0,encounter=null,flash=0,shots=0,drillShots=0,rounds=0,trial=null,holo=null,holoApi=null,holoMat=null,practiceLoad=false,age=0,disposed=false,loading=null,failure=false,tries=0,retry=0,visible=false;
 const temp=new T.Vector3(),probe={x:0,z:0,elevation:FLOOR,aimHeight:1.55};
 async function ensure(){if(loading||model||disposed||tries>=2||t<retry)return loading;tries++;loading=loadAsset().then(g=>{if(disposed){release(g);return;}rotor=g.getObjectByName('ZOZ_Turbine');iris=g.getObjectByName('ZOZ_Iris');if(!rotor||!iris){release(g);throw Error('ZOZ-0 incomplet');}model=g;g.scale.setScalar(scale);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});body.add(g);failure=false;
 void loadAsset(padAsset).then(pad=>{if(disposed){release(pad);return;}dock=pad;dock.name='ZOZ-0 / socle de la cour';dock.position.set(ZOZ_DOCK.x,FLOOR+.002,ZOZ_DOCK.z);dock.rotation.y=ZOZ_DOCK.yaw;root.add(dock);}).catch(e=>console.warn('Planque / socle ZOZ-0',e.message));}).catch(e=>{failure=true;retry=t+8;console.warn('Planque / ZOZ-0',e.message);}).finally(()=>{loading=null;});return loading;}
 function recall(){patrol.requestRecall();if(patrol.report().home)dockTime=Math.max(dockTime,9);notice('Rappel transmis à ZOZ-0. Retour à la borne par les passages du refuge.');}
 async function startDrill(){if(disposed||practiceLoad||trial)return false;if(!inCourt(s)||Math.abs(s.elevation-FLOOR)>.45||!patrol.report().home){recall();notice('ZOZ-0 rejoint sa borne. Relance l’exercice lorsqu’il est revenu.');return false;}practiceLoad=true;
 try{await ensure();if(!model||!inCourt(game.player))return false;
 if(!holoApi){const {installProbeS19V3}=await import('./probe-s19-v3.js');if(disposed)return false;holo=new T.Group();const pelvis=new T.Group();pelvis.position.y=.55;holo.add(pelvis);holo.name='Exercice de la cour / hologramme S-19';holo.visible=false;root.add(holo);holoApi=installProbeS19V3(holo,pelvis);
 if(!await holoApi?.ready||disposed){holo.removeFromParent();holo=holoApi=null;throw Error('Projection indisponible');}
 holoMat=new T.MeshBasicMaterial({color:0x42c7ff,transparent:true,opacity:.52,depthWrite:false,wireframe:false,toneMapped:false});holo.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.material=holoMat;}});}
 if(disposed||!inCourt(game.player))return false;
 const a=patrol.state,poss=[],drillWorld={player:game.player,enemies:[],blockedByShot:game.blockedByShot.bind(game)};for(let i=0;i<20;i++)for(const r of [2.4,3.8,5.1]){const angle=i*Math.PI/10,x=a.x+Math.sin(angle)*r,z=a.z+Math.cos(angle)*r;if(!patrol.fixedFree(x,z)||Math.hypot(game.player.x-x,game.player.z-z)<1.4)continue;Object.assign(probe,{x,z});if(!selectCourtEncounter(drillWorld,a,courtPeople,probe))continue;poss.push({x,z,score:Math.abs(Math.hypot(game.player.x-x,game.player.z-z)-4)+Math.abs(r-3.8)*.25});}
 if(!poss.length){notice('Projection occupée : laisse un peu de place à ZOZ-0.');return false;}poss.sort((a,b)=>a.score-b.score);Object.assign(probe,poss[0]);trial={...probe,hp:3};age=0;holo.position.set(probe.x,FLOOR+.84,probe.z);holo.visible=true;cool=.6;scan=0;notice('Exercice ZOZ-0 : projection S-19. Aucun intrus réel.');return true;
 }catch{notice('Exercice indisponible : la projection S-19 ne s’est pas chargée.');return false;}finally{practiceLoad=false;}}
 function stopDrill(done){if(!trial)return;trial=null;encounter=null;if(holo)holo.visible=false;if(done){rounds++;notice('Exercice terminé. ZOZ-0 reprend sa ronde.');}}
 function update(dt,{active=true,player=game.player,observer=player,wideView=false,camera=null,...snd}={}){
 dt=Math.min(.09,Math.max(0,Number(dt)||0));const close=wideView||Math.hypot(observer.x-s.x,observer.z-s.z)<34;
 audio.update({active:active&&close&&!!model&&!wideView&&shut<.8,listener:player,source:s,...snd});if(disposed||!active){scanner.visible=false;return;}t+=dt;
 if(close&&!model)void ensure();visible=!!model&&close;root.visible=visible;
 if(!model)return;if(trial){age+=dt;if(!inCourt(player)||age>28)stopDrill(false);else{holo.visible=true;holo.position.y=FLOOR+.84+.09*Math.sin(t*2);holo.rotation.y+=dt*.32;holoApi.animate(t);}}
 scan-=dt;cool-=dt;if(scan<=0){scan=.22;encounter=inCourt(s)&&Math.abs(s.elevation-FLOOR)<.5?selectCourtEncounter(game,s,courtPeople,trial):null;}
 const tgt=encounter?.entity,home=patrol.anchors[0],playerAtPad=inCourt(player)&&Math.hypot(player.x-home.x,player.z-home.z)<1.02;
 if(dock&&Math.hypot(home.x-ZOZ_DOCK.x,home.z-ZOZ_DOCK.z)<.01&&s.rounds>lastDockLap){lastDockLap=s.rounds;if(!playerAtPad&&!tgt&&!trial)dockTime=8;}
 if(tgt||trial||playerAtPad)dockTime=0;dockTime=Math.max(0,dockTime-dt);
 const restHeight=FLOOR+.002+padTop+scale*.838632+.003,range=1.48-(restHeight-FLOOR);
 dockOffset=Math.max(0,Math.min(range,dockOffset+(dockTime>1.8?dt*.84:-dt*.97)));
 patrol.update(dt,player,!!tgt||!!trial||practiceLoad||dockTime>0||dockOffset>.001);
 scanner.visible=visible&&s.scan>0&&!tgt&&!trial&&dockTime<=0&&dockOffset<.01;if(scanner.visible){for(let i=0;i<3;i++){const a=s.yaw+(i-1)*.30+Math.sin(t*5)*.23;scanAttr.setXYZ(i*2,s.x,s.y-.10,s.z);scanAttr.setXYZ(i*2+1,s.x+Math.sin(a)*.70,s.y-.73,s.z+Math.cos(a)*.70);}scanAttr.needsUpdate=true;scanMat.opacity=Math.min(.57,s.scan*.9);}
 if(dockOffset>0)s.y=Math.max(restHeight,s.y-dockOffset);const settled=dockOffset>range-.045;
 shut+=(Number(settled)-shut)*Math.min(1,dt*4);const mi=iris.morphTargetDictionary?.Closed;if(mi!==undefined)iris.morphTargetInfluences[mi]=shut;
 const desired=tgt?Math.atan2(tgt.x-s.x,tgt.z-s.z):s.yaw;const diff=Math.atan2(Math.sin(desired-body.rotation.y),Math.cos(desired-body.rotation.y));body.rotation.y+=diff*Math.min(1,dt*6.5);body.position.set(s.x,s.y,s.z);
 if(visible){rotor.rotation.y=(rotor.rotation.y+dt*17*(1-shut))%(Math.PI*2);vapor.update(dt,{visible:!settled,camera});}
 if(tgt&&dockOffset<.04&&cool<=0&&Math.abs(diff)<.20){const checked=selectCourtEncounter(game,s,courtPeople,trial);if(checked?.entity===tgt){cool=.92;flash=.16;muzzle.getWorldPosition(temp);vertices.setXYZ(0,temp.x,temp.y,temp.z);const at={x:tgt.x,y:tgt.elevation+(tgt.aimHeight||1),z:tgt.z};vertices.setXYZ(1,at.x,at.y,at.z);vertices.needsUpdate=true;
 if(checked.practice){drillShots++;if(--trial.hp<=0)stopDrill(true);}else{shots++;game.damageEnemy(tgt,12,at,'torso',1,{companion:true,x:s.x,z:s.z,elevation:FLOOR,weapon:'zoz-pulse'});}encounter=null;scan=0;}}
 flash=Math.max(0,flash-dt);line.visible=visible&&flash>0;mat.opacity=Math.min(1,flash*8); }
 function dispose(){disposed=true;audio.dispose();vapor.dispose();root.removeFromParent();geo.dispose();mat.dispose();scanGeo.dispose();scanMat.dispose();holoMat?.dispose();holo?.removeFromParent();release(model);release(dock);}
 return{update,startDrill,recall,report:()=>({...patrol.report(),exercises:rounds,practice:!!trial,loadingExercise:practiceLoad,state:dockTime>0?'recharge':patrol.state.phase}),dispose,snapshot:()=>({x:s.x,y:s.y,z:s.z,walked:+s.walked.toFixed(2),laps:s.rounds,loaded:!!model,failed:failure,visible,practice:!!trial,loadingExercise:practiceLoad,practiceShots:drillShots,completedExercises:rounds,shots,dock:!!dock,dockX:ZOZ_DOCK.x,dockZ:ZOZ_DOCK.z,shutter:+shut.toFixed(2),scans:s.scans,scanning:scanner.visible,zone:patrol.report().zone,visits:patrol.report().visits.length,state:trial?'exercice':encounter?'alerte':dockTime>0?'recharge':s.phase})};
}
