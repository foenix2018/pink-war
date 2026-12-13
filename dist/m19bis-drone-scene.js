import {createApproach} from './m19bis-approach.js?v=recon-sol-1';
import {START,END,ROUTES,COLLISIONS,CITADEL,height} from './m19bis-layout.js?v=socles-1';
import {FRONT_EXIT} from './m19bis-front-plan.js?v=recon-sol-1';
import {RAIL_PANEL,makeRailGate} from './m19bis-rail-plan.js';
import {FORGE_CONSOLE,FORGE_DECK,createForgeCycle} from './m19bis-forge-plan.js';
import {BASIN_VALVE,BASIN_DECK_Y,makeBasinHydraulics} from './m19bis-basin-plan.js';
import {TUNNEL_PANEL,TUNNEL_Y,makeTunnelVentilation} from './m19bis-tunnel-plan.js';
import {LIFT_CONTROL,LIFT_LOW,LIFT_HIGH,makeAscentLift} from './m19bis-lift-plan.js';
import {DATA_CONTROL,createDataArchive} from './m19bis-data-plan.js';
import {FACTORY_CONSOLE,createFactoryEncounter} from './m19bis-factory-plan.js';
import {THRESHOLD,createThresholdGate} from './m19bis-threshold-plan.js';
import {SENTINEL_HALL,createSentinelHall} from './m19bis-sentinel-plan.js';
import {ORDRE_ROOM,createOrdreVisit} from './m19bis-ordre-plan.js';
import {ORDRE_INSPECTION} from './m19-ordre-chamber.js';

const mark=(label,p,y=height(p.x,p.z),axis='z')=>({label,x:p.x,z:p.z,y,axis});
export const INTERACTIONS=Object.freeze([
 mark('Approche',END),mark('Première ligne',FRONT_EXIT),mark('Poste ferroviaire',RAIL_PANEL),
 mark('Forge',FORGE_CONSOLE,FORGE_DECK.y),mark('Bassin',BASIN_VALVE,BASIN_DECK_Y),mark('Galeries techniques',TUNNEL_PANEL,TUNNEL_Y),
 mark('Ascension',LIFT_CONTROL,LIFT_LOW),mark('Cathédrale numérique',DATA_CONTROL,LIFT_HIGH,'x'),mark('Naissance des machines',FACTORY_CONSOLE,LIFT_HIGH,'x'),
 mark('Dernier seuil',THRESHOLD.control,THRESHOLD.y,'x'),mark('Hall des sentinelles',SENTINEL_HALL.console,SENTINEL_HALL.y,'x'),mark('Salle d’ORDRE',ORDRE_ROOM.relay,ORDRE_ROOM.y,'x')
]);
export const groundSample=height, buildCollisions=()=>COLLISIONS, EXPLORATION=ROUTES, GUIDES=[];
export const overviewPose=[START.x+30,52,START.z+34,CITADEL.x,14,-94];
export const overheadPose=[104,310,-136,104,0,-136.01];
export const citadelPose=[CITADEL.x+76,37,CITADEL.z+113,CITADEL.x,52,CITADEL.z,62];
export function ordinalPose(){
 const {eye,target,fov}=ORDRE_INSPECTION,{projection,y}=ORDRE_ROOM;
 const world=([dx,dy,dz])=>[projection.x-dz,y+dy,projection.z+dx];
 return [...world(eye),...world(target),fov];
}
export function sectorPose(p){return p.axis==='x'
 ? [p.x-3,p.y+2.7,p.z,p.x+7,p.y+2,p.z]
 : [p.x,p.y+2.6,p.z+2.8,p.x,p.y+1.7,p.z-6];}
export function createDroneScene(T,scene,{low=false,webgpu=false}={}){
 const art=createApproach(T,scene,{low,webgpu}),rail=makeRailGate(height),forge=createForgeCycle(),basin=makeBasinHydraulics(),tunnel=makeTunnelVentilation(),lift=makeAscentLift(),data=createDataArchive(),factory=createFactoryEncounter(),threshold=createThresholdGate(true),hall=createSentinelHall(),ordre=createOrdreVisit(),empty={enemies:[]};
 hall.reset(true);ordre.reset(false,true);ordre.start();ordre.step(10.2,true);
 return {ready:art.ready,update(t,_dt,camera){
  const {x,z}=camera.position;
  art.showSkyline(!(x>32.6&&z<-326));
  art.update(t,t);art.rail.sync(rail);art.reconSas.sync(false);
  art.forge.update(t,forge.snapshot());art.basin.update(t,basin.snapshot(),z<-220);
  art.tunnel.update(t,tunnel.snapshot(),{near:z<-275});
  art.ascent.update(t,lift.snapshot(),z<-312);
  art.cathedral.update(t,data.snapshot(),{near:x>65&&z<-320});
  art.factory.update(t,factory.snapshot(empty),{near:x>128&&x<255&&z<-320});
  art.threshold.update(t,threshold,x>177&&z<-265);
  art.sentinel.update(t,hall.snapshot(empty),{near:x>269&&x<370&&z<-290&&z>-400});
  art.ordre.update(t,ordre.snapshot(),{near:x>326&&z<-290&&z>-400});
 },stats:art.stats};
}
