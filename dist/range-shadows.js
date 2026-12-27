import {shadowsEnabled,watchShadowMode,shadowAppearance} from './shadow-options.js';
import {createProjectedShadows} from './projected-soft-shadows.js';
import {applyWorldShadows,createGroundOcclusion} from './world-shadows.js';
import {targetPosition} from './shooting-range.js';

// Four ceiling maps are an explicit visual-quality choice on phones.
export const rangeDynamicShadows=(profile,quality)=>profile.shadows&&(!profile.phone||quality==='high');

export function rangeShadowBudget({low=false}={}){
  // Four 512² maps occupy the same texel budget as one outdoor 1024² map.
  return {size:low?512:1024,hz:low?6:10,lights:4};
}

// Indoor fixtures, not an outdoor sun shining through the roof. Static maps
// are cached; only fixtures near a moving target/player need another pass.
const quant=value=>Math.round((Number(value)||0)*16);
// Signatures reflect renderable motion, not proximity alone. Between frames
// the plate's deployed or folded end pose remains identical.
function casterPoseKeys(lights,sim,time,playerCaster,armoryRevision){
 const targets=(sim.targets||[]).filter(t=>!t.hologram).map(t=>{
  const pos=targetPosition(t,time);
  const pose=t.hit?Math.min(1,Math.max(0,(time-(t.hitAt??time))/.62)):Math.min(1,Math.max(0,(time-t.born)/.45));
  return {x:pos.x,z:pos.z,key:[t.id,quant(pos.x),quant(pos.y),quant(pos.z),quant(t.radius),Number(!!t.hit),quant(pose)].join(':')};
 });
 if(playerCaster!==false&&sim.player){
  const p=sim.player;
  targets.push({x:p.x,z:p.z,key:['p',quant(p.x),quant(p.z),quant(p.elevation),quant(p.yaw),Number(!!p.crouched),Number(!!p.grounded)].join(':')});
 }
 return lights.map(lamp=>targets.filter(p=>Math.hypot(p.x-lamp.position.x,p.z-lamp.position.z)<15).map(t=>t.key).join('|')+(lamp.position.z>12?'@'+armoryRevision:''));
}

export function createRangeShadows(T,{root,lights,obstacles,low=false,casters=[]}){
  const budget=rangeShadowBudget({low}),occlusion=createGroundOcclusion(T,root,obstacles,{compact:low});
  const projections=createProjectedShadows(T,root,[{id:'travées éclairées',x1:-13.49,x2:13.49,z1:-64.5,z2:38.5,y:0}],casters,
   {lights:lights.map(l=>l.position),opacity:.16,maxReach:3.8,feather:.32,size:256,active:false});
  let active=false,dynamicAllowed=true,trackPoses=false,mapsActive=false,renderer=null,disposed=false,signature='',lastTime=-Infinity,passes=0;
  const history=new Map();
  for(const lamp of lights){
    lamp.castShadow=false;lamp.shadow.mapSize.set(budget.size,budget.size);
    lamp.shadow.camera.near=.15;lamp.shadow.camera.far=34;lamp.shadow.camera.updateProjectionMatrix();
    lamp.shadow.bias=-.00012;lamp.shadow.normalBias=.012;lamp.shadow.radius=2;lamp.shadow.intensity=.38;
    lamp.shadow.autoUpdate=false;history.set(lamp,{last:-Infinity,moving:false,initialized:false});
  }
  applyWorldShadows(root);
  function syncMaps(){
    const want=active&&shadowsEnabled()&&dynamicAllowed&&!renderer?.frameBudget?.stats?.()?.shadowsSuppressed;
    if(want!==mapsActive){
      mapsActive=want;
      for(const [lamp,state] of history){
        lamp.castShadow=want;
        if(want){state.last=-Infinity;state.initialized=false;state.pose=null;}
        else lamp.shadow.needsUpdate=false;
      }
    }
    projections.setActive(active&&!mapsActive);
    // Own the global shadow switch only while the stand is selected.
    if(active&&renderer)renderer.shadowMap.enabled=mapsActive;
  }
  function setActive(value,instance=renderer,{dynamic=dynamicAllowed,dirtyOnly=trackPoses}={}){
    if(disposed)return;
    if(instance!==renderer&&mapsActive){mapsActive=false;for(const lamp of lights)lamp.castShadow=false;}
    renderer=instance;active=!!value;dynamicAllowed=!!dynamic;trackPoses=!!dirtyOnly;
    occlusion.root.visible=active;syncMaps();
  }
  function update(time,sim={},force=false,{playerCaster=true,armoryRevision=''}={}){
    if(!active||disposed||!renderer)return;
    syncMaps();
    if(!mapsActive)return;
    const targets=(sim.targets||[]).filter(t=>!t.hologram),nextSignature=targets.map(t=>t.id).join(',');
    const changed=signature!==nextSignature;
    if(changed||time<lastTime||force){applyWorldShadows(root);signature=nextSignature;}
    const poses=trackPoses?casterPoseKeys(lights,sim,time,playerCaster,armoryRevision):null;
    for(const [index,lamp] of lights.entries()){
      const state=history.get(lamp),near=point=>Math.hypot(point.x-lamp.position.x,point.z-lamp.position.z)<13;
      const moving=!trackPoses&&(!!sim.player&&near(sim.player)||targets.some(t=>near(targetPosition(t,time))));
      const due=force||!state.initialized||time<state.last||(trackPoses
        ?state.pose!==poses[index]&&time-state.last>=1/budget.hz
        :(moving||state.moving)&&(changed||time-state.last>=1/budget.hz));
      if(due){lamp.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;state.last=time;state.initialized=true;state.pose=poses?.[index];passes++;}
      state.moving=moving;
    }
    lastTime=time;
  }
  const stopPreference=watchShadowMode(()=>{
   const {intensity,radius}=shadowAppearance();
   for(const lamp of lights){lamp.shadow.intensity=intensity*.91;lamp.shadow.radius=radius;}
   syncMaps();
  });
  return {setActive,update,occlusion,lights,budget,
    stats:()=>({...budget,active,mapsActive,passes,projections:projections.stats(),occlusion:occlusion.stats()}),
    dispose(){if(disposed)return;disposed=true;active=false;stopPreference();projections.dispose();occlusion.dispose();for(const lamp of lights){lamp.castShadow=false;lamp.shadow.dispose();}history.clear();}
  };
}
