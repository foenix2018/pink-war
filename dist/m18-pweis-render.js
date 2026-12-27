import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {SOURCE,RELAY} from './m18-pweis-local.js?v=1';
export async function createLocalDefenseVisual(T,scene){
 let root=null;
 try{
  ({scene:root}=await new GLTFLoader().loadAsync(new URL('./assets/pweis/n18-safety-module.glb',import.meta.url).href));
  const module=root.getObjectByName('SafetyModule'),dock=root.getObjectByName('SourceDock'),receiver=root.getObjectByName('RelayReceiver'),board=root.getObjectByName('RelayBoard');
  const relays=['A','B','C'].map(c=>{
   const g=root.getObjectByName('Relay'+c),flip=root.getObjectByName('RelayFlip'+c);let lens=null;
   g?.traverse(o=>{if(o.isMesh&&o.material?.name?.includes('Relay status lens'))lens=o;});
   if(!g||!flip||!lens)return null;
   lens.material=lens.material.clone();return {g,flip,lens};
  });
  if(!module||!dock||!receiver||!board||relays.some(r=>!r))throw Error('Missing local relay prop parts');
  root.name='N18 / module PINK et isolateurs locaux / Blender';module.visible=dock.visible=receiver.visible=board.visible=false;scene.add(root);
  dock.position.set(SOURCE.x,SOURCE.y,SOURCE.z);dock.rotation.y=SOURCE.yaw;
  receiver.position.set(RELAY.x,RELAY.y,RELAY.z);
  board.position.set(RELAY.x,1.63,RELAY.z+.015);
  root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
  let state={enabled:false,state:'off',progress:0,cascade:0},visible=0,last=null;const red=new T.Color(0xff4653),amber=new T.Color(0xffb051),green=new T.Color(0x56ffae),color=new T.Color();
  return {
   set(s){if(s)state=s;},
   update(t,p){
    if(!p)return;
    const sourceNear=state.enabled&&Math.hypot(p.x-SOURCE.x,p.z-SOURCE.z)<20,relayNear=state.enabled&&Math.hypot(p.x-RELAY.x,p.z-RELAY.z)<20;
    dock.visible=sourceNear;receiver.visible=board.visible=relayNear;
    module.visible=false;
    if(sourceNear&&['seated','ready'].includes(state.state)){
     module.visible=true;module.rotation.set(0,SOURCE.yaw,0);
     module.position.set(SOURCE.x,SOURCE.y+.060+(state.state==='ready'?.022:0),SOURCE.z+(state.state==='ready'?.065:0));
    }else if(relayNear&&['inserting','inserted'].includes(state.state)){
     module.visible=true;module.rotation.set(Math.PI/2,0,0);
     module.position.set(RELAY.x,RELAY.y,RELAY.z+.25*(1-Math.min(1,state.progress*3))+.082);
    }
    const key=state.state+'|'+state.cascade;
    if(key!==last){last=key;relays.forEach((r,i)=>{
     color.copy(i<state.cascade?green:state.state==='inserting'&&i===state.cascade?amber:red);
     r.lens.material.color.copy(color);r.lens.material.emissive?.copy(color);r.lens.material.emissiveIntensity=i<state.cascade?1.6:1.05;
     r.flip.rotation.x=i<state.cascade?-.54:0;
    });}
    visible=Number(dock.visible)+Number(board.visible)+Number(receiver.visible)+Number(module.visible);
   },
   stats:()=>({loaded:true,state:state.state,cascade:state.cascade,visible,civilOnline:true,relays:3}),
   dispose(){scene.remove(root);root.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});}
  };
 }catch(e){if(root)scene.remove(root);console.warn('HELIX PWEIS module indisponible : trajet original',e.message);return null;}
}
