import {createContactShadows} from './contact-shadows.js';
import {watchShadows} from './shadow-options.js';

export function planBioContactShadows(tanks,fixtures){
 const cyl=tanks.filter(s=>s.id.startsWith('bio-pod-')).map(s=>({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.35,d:s.d*1.31}));
 const blocks=fixtures.filter(s=>['bio-pump','bio-pump-west'].includes(s.id)).map(s=>({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.29,d:s.d*1.24}));
 for(const s of fixtures.filter(s=>s.id==='v4-bio-3'))blocks.push({x:s.x,y:s.y+.024,z:s.z,w:s.w*1.22,d:s.d*1.43});
 for(const s of fixtures.filter(s=>['bio-console','bio-console-east'].includes(s.id))){
  blocks.push({x:s.x,y:s.y+.021,z:s.z,w:s.w*1.16,d:s.d*1.40});
  for(const a of [-1,1])for(const b of [-1,1])cyl.push({x:s.x+a*1.0,y:s.y+.025,z:s.z+b*.44,w:.43,d:.40});
 }
 return {cyl,blocks};
}

export function createM13BioShadows(T,root,tanks,fixtures){
 const plan=planBioContactShadows(tanks,fixtures);
 const pads=createContactShadows(T,root,plan.cyl.length,{opacity:.78,name:'Ombres de contact / cuves et pieds'});
 const furniture=createContactShadows(T,root,plan.blocks.length,{rectangular:true,opacity:.43,name:'Ombres de contact / postes et pompes'});
 for(const p of [pads,furniture]){p.mesh.userData.noWorldShadow=true;p.mesh.material.toneMapped=false;}
 const unwatch=watchShadows(on=>{if(on){pads.update(plan.cyl);furniture.update(plan.blocks);}});
 return {stats:()=>({patches:pads.mesh.count+furniture.mesh.count,shadowPasses:0}),dispose(){unwatch();pads.dispose();furniture.dispose();}};
}
