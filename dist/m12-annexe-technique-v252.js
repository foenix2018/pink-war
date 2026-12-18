import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
import {bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
export const ANNEXE_252=Object.freeze({x:151,z:39,index:5});
export function createApproachControl252(){
 let released=false,closed=false,active=false;
 return {
  setMission(id,done){
   if(id==='relais'){released=!!done;if(!released)active=false;}
   if(id==='evacuation'){closed=!!done;if(closed)active=false;}
  },
  context(p){return p&&released&&!closed&&p.z>=44.21&&Math.abs(p.elevation-4)<.85&&Math.hypot(p.x-123.35,p.z-43.92)<1.86
   ?(active?'Balises du quai · éteindre':'Balises du quai · allumer'):null;},
  toggle(p){if(!this.context(p))return null;active=!active;return active;},
  state:()=>closed?'closed':!released?'locked':active?'active':'ready'
 };
}
export function mountTechnicalAnnex252(T,parent,M,{compact,light,steelReady,lensReady,reflectionReady,reflectionMap}){
 const root=new T.Group();root.name='N12 / Annexe technique de balisage';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m12/refit252/'+name+'.glb.gz?v=252',import.meta.url),castShadow:()=>false});
 const key='annexe technique de balisage';let disposed=false,loaded=false;
 const control=createApproachControl252(),screens=[],sources=[];
 function sync(){
  const state=control.state(),on=state==='active';
  const color=on?0x70e2ff:state==='ready'?0xffc780:0x70818a;
  for(const m of screens){m.color.setHex(color);m.emissive.setHex(color);m.emissiveIntensity=on?1.27:state==='ready'?.70:.33;}
  if(sources.length){sources[0].intensity=on?66:34;sources[1].intensity=on?29:0;sources[2].intensity=on?35:0;}
 }
 const model=kit.set(key,{standard:'annexe-technique-v252',compact:'annexe-technique-v252-compact',limit:70_000});
 const ready=Promise.all([model,steelReady,lensReady,Promise.resolve().then(reflectionReady)]).then(([,steel,optics])=>{
  if(disposed)return false;const handle=kit.handle(key);if(!handle?.root)return false;
  handle.root.traverse(o=>{
   if(!o.isMesh)return;o.userData.noWorldShadow=true;const m=o.material;
   if(/Verre/.test(m.name)){
    m.transparent=true;m.opacity=.17;m.depthWrite=false;m.forceSinglePass=true;m.side=T.DoubleSide;
    m.envMap=reflectionMap?.()||null;m.envMapIntensity=compact?.25:.38;
   }else if(/Statut/.test(m.name)){
    m.map=M.steel.map;m.emissiveMap=m.map;screens.push(m);
   }else if(/Opaline/.test(m.name)){
    m.map=optics?.lens??null;m.emissiveMap=m.map;
   }else if(/Beton/.test(m.name)){
    const c=M.concrete;m.map=c.map;m.emissiveMap=c.map;m.normalMap=c.normalMap;m.roughnessMap=c.roughnessMap;m.normalScale?.set(.50,.40);
   }else{
    m.map=M.steel.map;m.normalMap=M.steel.normalMap;m.roughnessMap=M.steel.roughnessMap;
    bindBridgeSteel243(m,steel);m.side=T.DoubleSide;if(/Zinc/.test(m.name))m.emissiveIntensity=.33;
   }
   m.needsUpdate=true;
  });
  sources.push(light(148.46,10.43,40.55,0xffddb4,34,11.0));
  sources.push(light(123.4,5.6,45.55,0x82defc,0,8.0),light(127.1,5.6,49.5,0xa0e6ff,0,9.0));
  loaded=true;sync();return true;
 });
 return {ready,setMission(id,val){control.setMission(id,val);sync();},context(p){return loaded?control.context(p):null;},
  toggle(p){if(!loaded)return null;const result=control.toggle(p);sync();return result;},
  stats:()=>({...kit.stats()[key],loaded,fallback:!loaded,state:control.state(),lit:sources.slice(1).filter(s=>s.intensity>0).length}),dispose(){
   disposed=true;for(const s of sources)s.intensity=0;kit.dispose();root.removeFromParent();
  }};
}
