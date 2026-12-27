// The N20 published menu runs a self-contained V50 bundle. Update only
// locomotion/input anchors in its real entry, game loop and exterior route.
// Keep the original binary packs, checkpoints, dialogue and assets intact.
export function patchM20AnalogPad(files){
 const next={...files};
 function edit(key,from,to){
  const code=next[key];
  if(typeof code!=='string'||code.split(from).length!==2)throw Error('Convergence analog pad anchor: '+key);
  next[key]=code.replace(from,to);
 }
 const entry='v32-campaign-entry.mjs',engine='game-logic.js',valley='m20-vallee-v14.mjs',route='vallee-nocturne/trajet.mjs';
 edit(entry,'valley.tick(dt,{x,z,yaw,sprint,crouchToggle:','valley.tick(dt,{x,z,yaw,sprint,gamepadRunBlend:!finalWait&&ctrl.gamepadMoving&&!t.x&&!t.z?(ctrl.gamepadRunBlend||0):0,crouchToggle:');
 edit(entry,'gamepadMoving:ctrl.gamepadMoving,jump:','gamepadMoving:ctrl.gamepadMoving,gamepadRunBlend:ctrl.gamepadRunBlend,jump:');
 edit(entry,'const sprint=ctrl.sprint||t.sprint||sprintTouch;lastViewState={moving:Math.abs(x)+Math.abs(z)>.12,sprint,','const sprint=ctrl.sprint||t.sprint||sprintTouch;lastViewState={moving:Math.abs(x)+Math.abs(z)>.12,sprint:sprint||!!(ctrl.gamepadMoving&&!t.x&&!t.z&&ctrl.gamepadRunBlend>.55),');
 edit(entry,'jumpPressed:!finalWait&&!riding&&(ctrl.jumpPressed||jumpQueued)});','jumpPressed:!finalWait&&!riding&&(ctrl.jumpPressed||jumpQueued)});\n   lastViewState.sprint=!!game.movement?.sprint;');
 edit(engine,'const runBlend=input.gamepadMoving&&!input.touchMoving&&Number.isFinite(input.gamepadRunBlend)?clamp(input.gamepadRunBlend,0,1):0;','const analogPad=!!input.gamepadMoving&&!input.touchMoving&&!Number.isFinite(input.xrRunBlend);const padT=clamp((Math.abs(iz)-.43)/.48,0,1);const runBlend=analogPad&&!this.precisionAiming?(Number.isFinite(input.gamepadRunBlend)?clamp(input.gamepadRunBlend,0,1):padT*padT*(3-2*padT)):0;');
 edit(engine,'this.movement={sprint:!!input.sprint&&!coverMove,aiming:!!this.aimingPrecision,grounded:p.grounded};','const actualPadSpeed=Math.hypot(this.planarVelocity.x,this.planarVelocity.z);this.analogPadRunning=analogPad&&!this.precisionAiming&&!p.crouched&&!coverMove&&(this.analogPadRunning?actualPadSpeed>2.86&&runBlend>.10:actualPadSpeed>3.32&&runBlend>.40);const running=!!input.sprint||this.analogPadRunning;this.movement={sprint:running&&!coverMove,aiming:!!this.aimingPrecision,grounded:p.grounded};');
 edit(engine,'p.crouched?.65:input.sprint?1.7:1.0','p.crouched?.65:running?1.7:1.0');
 edit(engine,"p.crouched?'crouch':input.sprint?'sprint':'step'","p.crouched?'crouch':running?'sprint':'step'");
 edit(valley,'tick(dt,{x=0,z=0,yaw=0,sprint=false,crouchToggle=false,','tick(dt,{x=0,z=0,yaw=0,sprint=false,gamepadRunBlend=0,crouchToggle=false,');
 edit(valley,'use,sprint:sprint&&!p.crouched},dt,ground);','use,sprint:sprint&&!p.crouched,gamepadRunBlend:p.crouched?0:gamepadRunBlend},dt,ground);');
 edit(route,'const z=clamp(p.z+dz*(input.sprint?9.5:6)*t,148.12,345);','const blend=clamp(Number(input.gamepadRunBlend)||0,0,1);const z=clamp(p.z+dz*(input.sprint?9.5:6+2.3*blend)*t,148.12,345);');
 edit(route,'dx*(input.sprint?6:5)*t','dx*(input.sprint?6:5+blend)*t');
 return next;
}
