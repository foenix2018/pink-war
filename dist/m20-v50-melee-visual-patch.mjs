// Convergence runs a packed original ArenaGame inside the normal level,
// while the display pools and player rig use the host modules. Add only
// the approved melee presentation handshake, preserving packed gameplay.
export function patchM20Melee(files){
 const next={...files},change=(name,old,value)=>{const src=next[name];if(typeof src!=='string'||src.split(old).length!==2)throw Error('Convergence melee visual anchor '+name);next[name]=src.replace(old,value);};
 const armor='armor-combat.js',entry='v32-campaign-entry.mjs',valley='m20-vallee-v14.mjs';
 const anchor="import {focusMelee} from 'pw/melee-camera.js';";
 change(armor,anchor,anchor+"\nimport {robotTargetSpheres} from 'pw/enemy-combat.js';\nimport {meleeBodyContact} from 'pw/melee-body-contact.js';");
 change(armor,"  game.event('melee', { hit: true, back, kind: spec.kind, id: best.id, ...at });",`  // Approved V4 presentation only: no extra shot or second damage event.
  const bodyImpact=meleeBodyContact(best,p,spec.kind,{
    spheres:!best.guard&&!best.defenceTurret&&best.form?robotTargetSpheres(best):[],
    finisher:!!game.meleeFinisher,shielded:!!(game.projectedShieldsEnabled&&best.shield>0),forward:{x:fx,z:fz}
  });
  game.event('melee', { hit: true, back, kind: spec.kind, id: best.id, ...at, ...(bodyImpact?{bodyImpact}:{}) });`);
 // Exterior uses its own original short-range strike. Keep the hit test,
 // damage and delay; mark its effect as melee rather than a laser flight.
 change(valley,"const hit=best||wall,pt={x:a.x+d.x*length,y:a.y+d.y*length,z:a.z+d.z*length},meta=shot||{};",
 "const hit=best||wall,pt={x:a.x+d.x*length,y:a.y+d.y*length,z:a.z+d.z*length},meta=shot||{},meleeVisual=meta.meleeVisual===true;");
 change(valley,"weapon:meta.weapon,power:meta.power||1,color:meta.color,trailStart:shot?plain(a):undefined,",
 "weapon:meleeVisual&&best?.probe?'m12':meta.weapon,power:meta.power||1,color:meta.color,trailStart:shot&&!meleeVisual?plain(a):undefined,meleeVisual,...(meleeVisual?{noDecal:true}:{}),");
 change(valley,"else if(shot){const speed=Math.max(70,", "else if(shot&&!meleeVisual){const speed=Math.max(70,");
 change(valley,"  }else{\n   laser.position.set(a.x+d.x*length*.5", "  }else if(!shot?.meleeVisual){\n   laser.position.set(a.x+d.x*length*.5");
 change(valley,"},melee(a,d){return api.shoot(a,d,0xfacee1,110,2.2);},tickCharges(game,dt){","},melee(a,d){return api.shoot(a,d,0xfacee1,110,2.2,{meleeVisual:true});},tickCharges(game,dt){");
 change(entry,"game.meleeReadyAt=game.time+.55;game.event('melee-start',{kind:'butt'});","game.meleeReadyAt=game.time+.55;game.presentationMelee={kind:'butt',at:game.time,id:(game.presentationMelee?.id||0)+1};game.event('melee-start',{kind:'butt'});");
 change(entry,"mission.start({...carry,ammo:[...game.ammo],weaponIndex:game.weaponIndex},{reuseEquipment:campaign});","game.presentationMelee=null;mission.start({...carry,ammo:[...game.ammo],weaponIndex:game.weaponIndex},{reuseEquipment:campaign});");
 return next;
}
