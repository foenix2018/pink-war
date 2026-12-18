import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';
const bank=Object.freeze([{x:81.98,y:12,z:-78.707,yaw:0},{x:79.38,y:12,z:-47.293,yaw:Math.PI}]);
const column=Object.freeze([{x:92.64,y:12,z:-78.707,yaw:0},{x:92.78,y:12,z:-47.293,yaw:Math.PI}]);
export const isBastionAnnexeFixture=o=>o.kind.startsWith('helix-annexe195-');
const solid=(kind,hx,hz,y,height,sites)=>sites.map(o=>Object.freeze({kind:'helix-annexe195-'+kind,x:o.x,z:o.z+Math.cos(o.yaw)*hz,y,hx,hz,height,surface:'metal'}));
export const HELIX_ANNEXE_FIXTURES=Object.freeze([...solid('maintenance',.880,.210,12,1.455,bank),...solid('observation',.448,.148,12,1.76,column)]);
export function attachBastionAnnexe195(T,root,{low,env,fetchImpl=globalThis.fetch}={}){
 const group=new T.Group();group.name='BASTION / Enveloppe et rives';root.add(group);
 const kit=createM08BlenderRefit(T,group,{low,env,reuseGeometry:true,fetchImpl,
  assetURL:name=>new URL('./assets/m10/refit195/'+name+'.glb.gz?v=195',import.meta.url),
  castShadow:m=>!low&&!m.transparent&&/acier|aluminium/i.test(m.name)});
 const set=(id,name,placements,limit)=>kit.set(id,{standard:name,compact:name+'-compact',placements,limit});
 const ready=Promise.all([set('shell','habillage-annexe-bastion-v195',undefined,520_000),
  set('maintenance','banque-maintenance-annexe-bastion-n10',bank,240_000),
  set('observation','colonne-observation-annexe-bastion-n10',column,240_000)]);
 const report=id=>kit.stats()[id]??{loaded:false};
 return {ready,get replacingShell(){return !!kit.handle('shell');},replacingFixture:o=>!!kit.handle(o.kind.replace('helix-annexe195-','')),
  stats:()=>({shell:report('shell'),fixtures:{loaded:report('maintenance').loaded&&report('observation').loaded,maintenance:report('maintenance'),observation:report('observation')}}),
  surface(concrete,metal){
   group.traverse(o=>{
    const m=o.material;if(!m?.normalScale)return;
    const stone=m.name.startsWith('mineral'),src=stone?concrete:/acier|aluminium/i.test(m.name)?metal:null;
    if(!src)return;
    if(stone)m.map??=src.map;
    m.normalMap??=src.normalMap;m.roughnessMap??=src.roughnessMap;m.normalScale.set(.21,.16);m.needsUpdate=true;
   });
  },dispose(){kit.dispose();group.removeFromParent();}
 };
}
