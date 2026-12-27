import {arrowGuidance} from './objective-arrow.js';
import {ROUTES,END} from './m19bis-layout.js?v=cretes-1';
import {FRONT_PATH,FRONT_EXIT} from './m19bis-front-plan.js';
import {RAIL_PANEL,RAIL_END} from './m19bis-rail-plan.js';
import {FORGE_CONSOLE,FORGE_EXIT} from './m19bis-forge-plan.js';
import {BASIN_VALVE,BASIN_OUT} from './m19bis-basin-plan.js';
import {TUNNEL_PANEL,TUNNEL_END} from './m19bis-tunnel-plan.js';
import {LIFT_CAR,LIFT_CONTROL,LIFT_END} from './m19bis-lift-plan.js';
import {DATA_CONTROL,DATA_END} from './m19bis-data-plan.js';
import {FACTORY_CONSOLE,FACTORY_EXIT} from './m19bis-factory-plan.js';
import {THRESHOLD} from './m19bis-threshold-plan.js';
import {SENTINEL_HALL} from './m19bis-sentinel-plan.js';
import {ORDRE_ROOM} from './m19bis-ordre-plan.js';

const route=(points,p,fallback)=>{const a=points.find(([,z])=>z<p.z-3);return a?{x:a[0],z:a[1]}:fallback;};
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
// Actual check-in triggers and panels from the playable route. Never point
// to the console behind a shut door, or announce 0 m during a defence/cycle.
export function m19GuideGoal(p,{phase,rail,forge,basin,tunnel,lift,archive,factory,hall,ordre,threshold,remaining=0,network=false}){
 switch(phase){
 case 'recon':{
  const path=p.x<-8?ROUTES[1].points:ROUTES[0].points;
  return route(path,p,END);
 }
 case 'front':return remaining?(p.z>-97?{x:1,z:-100}:null):route(FRONT_PATH,p,FRONT_EXIT);
 case 'rail':return rail.open?RAIL_END:rail.moving?null:RAIL_PANEL;
 case 'forge':return forge.safe?FORGE_EXIT:forge.started&&!forge.paused?null:FORGE_CONSOLE;
 case 'basin':return basin.open?BASIN_OUT:basin.started&&!basin.paused?null:BASIN_VALVE;
 case 'tunnel':return tunnel.open?TUNNEL_END:tunnel.started&&!tunnel.paused?null:TUNNEL_PANEL;
 case 'lift':return lift.complete?LIFT_END:lift.moving?null:gap(p,LIFT_CAR)>3.4?LIFT_CAR:LIFT_CONTROL;
 case 'data':return archive.readable?DATA_END:archive.pweis?(archive.working&&!archive.paused?null:archive.goal):archive.active?null:DATA_CONTROL;
 case 'factory':return factory.open?FACTORY_EXIT:factory.moving||factory.remaining&&p.x>=137?null:factory.remaining?{x:138,z:FACTORY_CONSOLE.z}:FACTORY_CONSOLE;
 case 'threshold':return threshold.clear?THRESHOLD.landing:threshold.opening?null:THRESHOLD.control;
 case 'hall':return hall.open?SENTINEL_HALL.landing:hall.opening?null:!hall.active?{x:SENTINEL_HALL.reveal+1,z:SENTINEL_HALL.z}:hall.remaining||network?null:SENTINEL_HALL.console;
 case 'ordre':return ordre.finished?ORDRE_ROOM.journal:ordre.active||ordre.access<.88?null:ORDRE_ROOM.relay;
 default:return null;
 }
}
export function m19HudGuide(p,yaw,state){return arrowGuidance(p,m19GuideGoal(p,state),yaw);}
