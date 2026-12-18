import {createM08BlenderRefit} from './m08-blender-refit.js?v=cockpit164';

export const BIO_SIDE_IDS=Object.freeze(['s13-bio-0','s13-bio-1']);
export const isBioSide267=o=>BIO_SIDE_IDS.some(id=>o.id===id||o.id.startsWith(id+'-'));
export function splitBioSides267(plan){
 const rooms=plan.rooms.filter(isBioSide267),walls=plan.walls.filter(isBioSide267);
 return {rooms,walls,doors:plan.doors.filter(isBioSide267),remainder:{...plan,doors:plan.doors.filter(p=>!isBioSide267(p)),walls:plan.walls.filter(p=>!isBioSide267(p)),rooms:plan.rooms.filter(p=>!isBioSide267(p))}};
}
export function sideRoomLight267(source,x,y,z){
 const p=source.bio267;
 return !!p&&Math.abs(x-p.x)<p.w/2-.15&&Math.abs(z-p.z)<p.d/2-.15&&y>p.y&&y<p.y+4.4;
}

export function createM13BioSide267(T,parent,M,rooms,{compact,light,steelTexture}){
 const root=new T.Group();root.name='N13 / Salles latérales du BIO-LAB';parent.add(root);
 const kit=createM08BlenderRefit(T,root,{low:compact,reuseGeometry:true,
  assetURL:name=>new URL('./assets/m13/refit267/'+name+'.glb.gz?v=267',import.meta.url),
  castShadow:()=>false,configureMaterial(m,profile){
   if(profile.luminous){m.emissiveIntensity=1.05;return;}
   m.map=steelTexture;if(!/Placage/.test(m.name)){m.normalMap=M.steel.normalMap;m.normalScale?.set(.15,.13);}m.roughness=.60;
   m.emissiveMap=steelTexture;m.emissive.setHex(0x9eaab6);m.emissiveIntensity=.08;
  }});
 for(const r of rooms){
  const l=light(r.x,r.y+3.68,r.z,r.id.endsWith('-1')?0xe5f2ff:0xc9e7ff,48,8);
  l.bio267=r;
 }
 const mounts=rooms.map(r=>({x:r.x,y:r.y,z:r.z,yaw:r.id.endsWith('-0')?Math.PI:0,scale:[r.w/5.6,1,r.d/4.8]}));
 const key='cassettes et luminaires latéraux';
 const ready=kit.set(key,{standard:'standard',compact:'compact',placements:mounts,limit:80000});
 return {ready,stats:()=>({...kit.stats()[key],roomLights:rooms.length,shared:mounts.length}),dispose(){kit.dispose();root.removeFromParent();}};
}
