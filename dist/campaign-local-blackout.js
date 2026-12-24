const areas=Object.freeze({
 3:Object.freeze({id:'reserve-depot',x0:18.75,x1:38.75,z0:-37.63,z1:-26.55,y:.134,height:6.65}),
 11:Object.freeze({id:'vigie-hors-tension',x0:-50.15,x1:-43.37,z0:-5.34,z1:.73,y:12,height:4.15,power:'surveillance'})
});
export function localBlackoutZone(level,player,powerCut=false,last=null){
 const a=areas[level];
 if(!a||!player||!Number.isFinite(player.elevation)||(a.power&&!powerCut))return null;
 const lag=last===a.id ? .14 : 0;
 const {x,z,elevation}=player;
 return x>=a.x0-lag&&x<=a.x1+lag&&z>=a.z0-lag&&z<=a.z1+lag&&
  elevation>=a.y-.32&&elevation<=a.y+a.height?a.id:null;
}

export function blackoutConceals(level,player,powerCut,last,lampMode){
 return lampMode!=='on'&&localBlackoutZone(level,player,powerCut,last)!==null;
}

export function wantsLocalLamp(mode,autoOn,inBlackout){
 return mode==='on'||mode==='auto'&&autoOn&&!inBlackout;
}

// Un décor cuit dans Blender garde sa lumière dans ses textures : pendant la coupure, il n'en reste que la lueur du ciel et des blocs de secours.
const NUIT_CUITE=.30;
export function createLocalBlackout(T){
 const black=new T.Scene();black.name='Coupure locale · vue sans éclairage';black.background=new T.Color(0);
 const blackSky=new T.Color(0x020405),lowFog=new T.FogExp2(0x020405,.054);
 let last=null;
 return {
  get zone(){return last;},
  update(level,player,powerCut){const next=localBlackoutZone(level,player,powerCut,last),changed=last!==next;last=next;return changed;},
  render(renderer,scene,camera,manualLamp,lit){
   function draw(target){return renderer.renderAsync?renderer.renderAsync(target,camera):renderer.render(target,camera);}
   if(!last)return draw(scene);
   if(!lit)return draw(black);
   // Apply a render-only blackout. Updates, saves, enemies, lights outside and
   // alternate views see their original state immediately after that frame.
   const lights=[],poweredMaterials=new Map();
   scene.traverseVisible(o=>{
    if(o.isLight&&o!==manualLamp&&o.intensity>0){lights.push([o,o.intensity]);o.intensity=0;}
    if(!o.isMesh||!o.material)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
     if(!m||poweredMaterials.has(m))continue;
     const e=m.emissiveIntensity,reflection=m.envMap?m.envMapIntensity:undefined,cuite=m.lightMap?m.lightMapIntensity:undefined;
     if(!(e>0&&m.emissive&&(m.emissive.r||m.emissive.g||m.emissive.b)||reflection>0||cuite>0))continue;
     poweredMaterials.set(m,[e,reflection,cuite]);
     if(e!==undefined)m.emissiveIntensity=0;
     if(reflection!==undefined)m.envMapIntensity=0;
     if(cuite!==undefined)m.lightMapIntensity=cuite*NUIT_CUITE;
    }
   });
   const oldBg=scene.background,oldFog=scene.fog,oldEnv=scene.environmentIntensity;
   scene.background=blackSky;scene.fog=lowFog;scene.environmentIntensity=0;
   const restore=()=>{
    scene.background=oldBg;scene.fog=oldFog;scene.environmentIntensity=oldEnv;
    for(const [o,intensity] of lights)o.intensity=intensity;
    for(const [m,[e,reflection,cuite]] of poweredMaterials){
     if(e!==undefined)m.emissiveIntensity=e;
     if(reflection!==undefined)m.envMapIntensity=reflection;
     if(cuite!==undefined)m.lightMapIntensity=cuite;
    }
   };
   try{
    const pending=draw(scene);
    if(pending&&typeof pending.then==='function')return Promise.resolve(pending).finally(restore);
    restore();return pending;
   }catch(error){restore();throw error;}
  }
 };
}
