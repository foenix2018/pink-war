// Display-only LOD for authored small equipment. No physics or mission object
// is removed. Large architecture, targets and moving set pieces stay intact.
export const M20_DETAIL_RANGES=Object.freeze({
 signs:Object.freeze([46,56]), furniture:Object.freeze([70,84]),
 fittings:Object.freeze([60,74]),
});
export function m20DetailVisible(distanceSquared,visible,[near,far]){
 const limit=visible?far:near;
 return distanceSquared<=limit*limit;
}
export function createM20DetailBudget(T){
 const entries=[];
 const add=(node,kind,bounds)=>{
  const box=bounds??new T.Box3().setFromObject(node);
  if(!box.isEmpty())entries.push({node,box,range:M20_DETAIL_RANGES[kind]});
 };
 let cost=0;
 return {
  add,
  update(eye,{full=false}={}){
   cost=0;
   for(const {node,box,range} of entries){
    const p=eye.position;
    const dx=Math.max(box.min.x-p.x,0,p.x-box.max.x),dy=Math.max(box.min.y-p.y,0,p.y-box.max.y),dz=Math.max(box.min.z-p.z,0,p.z-box.max.z);
    const visible=full||m20DetailVisible(dx*dx+dy*dy+dz*dz,node.visible,range);
    if(node.visible!==visible)node.visible=visible;
    if(!visible)cost++;
   }
  },
  stats:()=>({groups:entries.length,culled:cost}),
 };
}
export function m20CompactProfile(profile,quality){
 return !profile.headset&&(quality==='low'||quality==='performance'||quality!=='high'&&(profile.phone||profile.economy));
}

// Lower only the 3D framebuffer; HUD, touch targets and XR keep native sizing.
export function m20CanvasProfile(profile,quality){
 if(!m20CompactProfile(profile,quality))return profile;
 if(profile.phone)return {...profile,pixelRatioCap:Math.min(profile.pixelRatioCap,.88),maxPixels:Math.min(profile.maxPixels,570000)};
 if(profile.economy)return {...profile,maxPixels:Math.min(profile.maxPixels,720000)};
 return profile;
}
