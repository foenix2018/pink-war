import {ROOMS,roomAt} from './m02-extension-layout.js';
import {createNatureAudio} from './nature-audio.js';
import {createM02WaterAudio} from './m02-water-audio.js';

const roomsById = new Map(ROOMS.map(room => [room.id, room]));
function source(id, gain, radius, power) {
  const room = roomsById.get(id);
  return {id, x:(room.x1+room.x2)/2, z:(room.z1+room.z2)/2, y:room.ceiling-.3, gain, r:radius, power};
}
export const M02_VENTS = Object.freeze([
  source('marche',.048,19,'enclave'), source('dispensaire',.075,14,'enclave'), source('radio',.066,13,'enclave'),
  source('tour',.076,20,'directoire'), source('coffre',.095,24,'directoire'), source('quai',.065,23,'directoire'),
]);

function shelterAt(player, room, obstacles, ear) {
  if (roomsById.get(room)?.ceiling > 0) return .94;
  return obstacles.some(box => box.y > ear+.4 && box.y < ear+10 && box.height < 1.6 &&
    Math.abs(player.x-box.x) < box.hx && Math.abs(player.z-box.z) < box.hz) ? .84 : 0;
}

export function m02Shelter(player, obstacles) {
  return shelterAt(player, roomAt(player.x,player.z), obstacles, (player.elevation||0)+1.55);
}

export function m02AcousticMix(player,yaw=0,{enclave=false,obstacles=[],trace=null}={}) {
  if (!player) return {shelter:0,gain:0,pan:0,id:null};
  const {x,z} = player, room = roomAt(x,z), ear = (player.elevation||0)+1.55;
  const shelter = shelterAt(player, room, obstacles, ear);
  const from = {x,y:ear,z};
  let nearest = null, gain = .001, pan = 0;
  for (const vent of M02_VENTS) {
    if (vent.power === 'enclave' && !enclave) continue;
    const dx = vent.x-x, dz = vent.z-z, distance = Math.hypot(dx,dz,vent.y-ear);
    if (distance >= vent.r) continue;
    const unoccluded = vent.gain * (1-distance/vent.r)**1.65;
    if (unoccluded <= gain) continue;
    const blocked = trace && obstacles.some(box => {
      if (box.walkableSurface || box.height < .3) return false;
      const hit = trace(from,vent,box);
      return hit !== null && hit > .015 && hit < .96;
    });
    const audible = unoccluded * (blocked ? .22 : room !== vent.id ? .48 : 1);
    if (audible <= gain) continue;
    nearest = vent.id;
    gain = audible;
    pan = .8 * (dx*Math.cos(yaw)-dz*Math.sin(yaw)) / (Math.hypot(dx,dz)||1);
  }
  return {shelter,id:nearest,gain:nearest ? gain : 0,pan};
}

export function createM02Acoustics(ctx, {compact=true} = {}) {
  const master = ctx.createGain();
  master.gain.value = .78;
  master.connect(ctx.destination);
  const nature = createNatureAudio(ctx,{ventilation:true});
  const water = createM02WaterAudio(ctx, undefined, {compact});
  let scan = 0, last = null, active = false;

  function mute() {
    if (!active) return;
    active = false;
    nature.mute();
    water.pause();
    scan = 0;
  }

  return {
    update(dt,{active:enabled,player,yaw,enclave,obstacles,trace}={}) {
      if (!enabled || ctx.state !== 'running') { mute(); return; }
      active = true;
      scan -= Math.max(0,dt||0);
      if (scan > 0) return;
      scan = .15;
      last = m02AcousticMix(player,yaw,{enclave,obstacles,trace});
      nature.update({destination:master,enabled:true,ventGain:last.gain,ventPan:last.pan,windGain:0,position:player,yaw,shelter:last.shelter});
      water.update(master,{position:player,yaw});
    },
    mute,
    dispose() { water.pause(true); nature.dispose(); master.disconnect(); active = false; },
    stats() { return {...nature.stats(),nearest:last?.id||null,gain:active ? last?.gain||0 : 0}; },
  };
}
