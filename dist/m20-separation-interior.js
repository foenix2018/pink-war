export const SEPARATION_INTERIOR_URL=new URL('./assets/m20/separation-interieur.glb?v=blender-separation-interieur-1',import.meta.url).href;

// Asset anchored to the real 36 m separation room. Never conceal stock if the layout moves.
export function separationInteriorFits(room,walls,story){
 if(!room||room.id!=='sector-1'||room.w!==36||room.d!==36||room.h!==7)return false;
 const faces=walls.filter(w=>w.id.startsWith('wall-1-'));
 if(faces.length!==8||faces.some(w=>w.y!==room.height||w.h!==7))return false;
 const corners=[-11.5,11.5].flatMap(a=>[-18,18].flatMap(b=>[[a,b,13,.6],[b,a,.6,13]]));
 if(!corners.every(([x,z,w,d])=>faces.some(f=>f.x===room.x+x&&f.z===room.z+z&&f.w===w&&f.d===d)))return false;
 return [
  ['story-1-0','spool',-16,-5,2.7,2.7,2.5],
  ['story-1-1','pump',5,-16,3.8,2.7,2.8],
  ['story-1-2','breaker',16,5,2.5,2,3.4],
 ].every(([id,kind,x,z,w,d,h])=>story.some(p=>p.id===id&&p.kind===kind&&p.x===room.x+x&&p.y===room.height&&p.z===room.z+z&&p.w===w&&p.d===d&&p.h===h));
}
export function attachSeparationInterior(root,room,{walls,story,fallback,loader}){
 if(!separationInteriorFits(room,walls,story))return null;
 let stopped=false,loaded=null,disposeScene=null,ready=null;
 function start(){
  if(stopped)return Promise.resolve(false);
  if(ready)return ready;
  ready=Promise.resolve().then(()=>loader.loadAsync(SEPARATION_INTERIOR_URL)).then(({scene})=>{
   const geo=new Set(),mats=new Set(),tex=new Set();
   scene.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=true;o.castShadow=false;o.userData.noWorldShadow=true;geo.add(o.geometry);
    for(const m of [].concat(o.material||[])){mats.add(m);for(const q of Object.values(m))if(q?.isTexture)tex.add(q);}
   });
   const release=()=>{for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geo)g.dispose();};
   if(stopped||geo.size!==4){release();return false;}
   scene.position.set(room.x,room.height,room.z);scene.name='N20 • Intérieur de la Galerie de séparation / Blender';
   loaded=scene;disposeScene=release;root.add(loaded);for(const o of fallback)o.visible=false;
   return true;
  }).catch(()=>false);
  return ready;
 }
 return {start,update(camera){if(!ready&&camera?.position&&Math.hypot(camera.position.x-room.x,camera.position.z-room.z)<82)start();},
  loaded:()=>!!loaded,dispose(){
   stopped=true;loaded?.removeFromParent();loaded=null;disposeScene?.();disposeScene=null;
   for(const o of fallback)o.visible=true;
  }};
}
