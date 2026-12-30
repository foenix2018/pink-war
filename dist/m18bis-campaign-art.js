import {createHelixTestimony} from './m18-helix-testimony.js?v=blender-synoptic-1';
import {buildM18Blender,PORTE,porteOuverture} from './m18-decor.js?v=safe-launch-2';
import {INTERACTIONS,EXPLORATION_LOGS} from './m18bis-campaign-layout.js?v=nav-v77';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import {automaticStage} from './campaign-zone-progression.js';
import {createLocalDefenseVisual} from './m18-pweis-render.js?v=1';

export function createM18BisCampaignArt(T,scene,{compact,characterId,loadHeroTexture,renderer=null,safe=false,canContinue=()=>true}){
 let art,door=0,opened=false,pweis=null;
 const unit=new T.Group();unit.name='18 bis / indicateurs diégétiques de campagne';scene.add(unit);
 const active=new T.MeshBasicMaterial({color:0xe98bba,toneMapped:false});
 const read=new T.MeshBasicMaterial({color:0x86b9c9,toneMapped:false});
 const done=new T.MeshBasicMaterial({color:0x5cae9a});
 const off=new T.MeshStandardMaterial({color:0x263645,roughness:.72});
 const dot=new T.BoxGeometry(.185,.050,.037);
 const map=new Map();
 for(const a of [...INTERACTIONS,...EXPLORATION_LOGS]){
  if(automaticStage(18,a.id))continue;
  const marker=new T.Mesh(dot,a.log?read:off);
  const yaw=a.yaw??0;marker.position.set(a.x+Math.sin(yaw)*.044,a.y+1.04,a.z+Math.cos(yaw)*.044);marker.rotation.y=yaw;
  marker.name=a.label;unit.add(marker);map.set(a.id,{marker,done:false,available:!!a.log});
 }
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,showcase:{x:-2.1,y:0,z:-5.2},loadHeroTexture});
 const testimony=createHelixTestimony(T,scene,{mark:{x:8.10,y:0,z:-110.95,yaw:.33},synoptic:{x:4.98,y:0,z:-114.18,yaw:1.55},serviceRacks:[],compact,edition:'18bis'});
 const rendered=buildM18Blender(T,scene,{compact,renderer,safe,canContinue});
 const visual=safe?rendered.then(()=>{if(!canContinue())throw Error('Démarrage N18 interrompu');return createLocalDefenseVisual(T,scene);}):createLocalDefenseVisual(T,scene);
 const ready=Promise.all([rendered,partner.ready,testimony.ready,visual]).then(([rendered,,,visual])=>{art=rendered;pweis=visual;});
 const apply=(s)=>{s.marker.material=s.done?done:s.available?active:off;};
 const reset=()=>{opened=false;door=0;art?.coreDoor?.(0);};
 return {ready,get pweisReady(){return !!pweis;},setPweis(s){pweis?.set(s);},disposePweis(){pweis?.dispose();},get root(){return art?.root;},prechauffer:options=>art?.prechauffer(options),get sun(){return art?.sun;},get sunDirection(){return art?.sunDirection;},partner,
  build(){},setDoor(){},setLine(){},adapt(){},setResonance(){},openPortal(){},reset,requestDoor(open){opened=!!open;},corePassable(){return opened&&porteOuverture(door)>=PORTE.demiPassage;},restoreDoor(){opened=true;door=1;art?.coreDoor?.(1);},
  markDone(id,on=true){const d=map.get(id);if(d){d.done=on;apply(d);}if(id==='s8-0')opened=on;},
  setAvailable(ids){for(const [id,s] of map){s.available=ids.includes(id);apply(s);}},
  update(t,dt,camera,p,{stage,hold,time=t}={}){if(!art)return;art.followSky(camera.position,camera);testimony.update({stage,hold,player:p,timestamp:time,reduced:compact});pweis?.update(t,p);door=Math.min(1,Math.max(0,door+(opened?1:-1)*dt*.42));art.coreDoor?.(door);partner.update(t,dt,camera,{pulse:0});},
  stats:()=>art?{...art.stats,revision:'m18bis-campaign-preview',campaignDoor:door,pweis:pweis?.stats()??{loaded:false},testimony:testimony.stats()}:null,
 };
}
