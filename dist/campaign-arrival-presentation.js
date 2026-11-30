import {createElectricPortalSet} from './electric-portal.js';
import {createPortalLaserController} from './portal-laser-audio.js';
import {campaignPortalSites} from './campaign-arrivals.js';
export function createCampaignArrivalPresentation(T,scene,{renderer,low=false,getContext,getListener,getYaw,enabled}={}){
 const fx=createElectricPortalSet(T,scene,{height:3.5,poolSize:2,low,webgpu:!!renderer?.backend?.isWebGPUBackend});
 const audio=createPortalLaserController({getContext,getListener,getYaw,enabled});
 return {prepare:(renderer,camera)=>fx.prepare(renderer,camera),sync(game,clock,active=true){
  if(!game)return;const sites=active?campaignPortalSites(game):[];
  fx.sync(sites,game.time,clock);audio.sync(sites,game.time);
 },reset(){audio.reset();fx.reset();},dispose(){audio.reset();fx.dispose();}};
}
