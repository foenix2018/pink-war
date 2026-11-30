import { roomAt } from './m01-extension-layout.js';

const asset = name => new URL(`./assets/audio/m01/${name}.flac`, import.meta.url).href;
const files = {
  cabinet: asset('electrical-cabinet'),
  printer: asset('registry-printer')
};
const cabinet = { x: -96.37, z: 50.4, room: 'technique', range: 12, gain: .15 };
const printer = { x: -16.85, z: -83.94, room: 'registres', range: 11, gain: .17 };
const decoded = new WeakMap();

function loadRecordings(ctx, fetchFile) {
  if (!decoded.has(ctx)) {
    const bank = {};
    decoded.set(ctx, bank);
    for (const [name, url] of Object.entries(files)) {
      bank[name] = Promise.resolve().then(async () => {
        const res = await fetchFile(url);
        if (!res.ok) return null;
        return ctx.decodeAudioData(await res.arrayBuffer());
      }).catch(() => null);
    }
  }
  return decoded.get(ctx);
}

function spatial(emitter, position, yaw) {
  if (!position) return null;
  const dx = emitter.x - position.x, dz = emitter.z - position.z;
  const distance = Math.hypot(dx, dz, position.elevation || 0);
  if (distance >= emitter.range || roomAt(position.x, position.z) !== emitter.room) return null;
  const gain = emitter.gain / (1 + (distance / 4) ** 2) * (1 - (distance / emitter.range) ** 3);
  const bearing = Math.atan2(dx, -dz);
  return { gain, pan: Math.sin(bearing - yaw) * Math.min(.78, distance * .25) };
}

export function createM01RecordedAudio(ctx, fetchFile = globalThis.fetch) {
  let motorBuffer, printerBuffer, motor, output, paper;
  const bank = loadRecordings(ctx, fetchFile);
  const ready = Promise.all([bank.cabinet, bank.printer]).then(([cabinet, printer]) => {
    motorBuffer = cabinet;
    printerBuffer = printer;
  });
  function makeVoice(buffer, loop) {
    const source = ctx.createBufferSource(), volume = ctx.createGain(), pan = ctx.createStereoPanner?.();
    source.buffer = buffer;
    source.loop = loop;
    volume.gain.value = 0;
    source.connect(volume);
    if (pan) volume.connect(pan);
    (pan || volume).connect(output);
    const voice = { source, volume, pan };
    source.onended = () => {
      source.disconnect();
      volume.disconnect();
      pan?.disconnect();
      if (paper === voice) paper = null;
    };
    source.start();
    return voice;
  }
  function mix(voice, space) {
    voice.volume.gain.setTargetAtTime(space.gain, ctx.currentTime, .045);
    voice.pan?.pan.setTargetAtTime(space.pan, ctx.currentTime, .08);
  }
  function stop(voice, immediate = false) {
    if (!voice) return;
    if (!immediate) voice.volume.gain.setTargetAtTime(0, ctx.currentTime, .025);
    voice.source.stop(ctx.currentTime + (immediate ? 0 : .10));
  }
  return {
    ready,
    update(destination, { position, yaw, stationPowered }) {
      output = destination;
      const space = stationPowered && spatial(cabinet, position, yaw);
      if (space && motorBuffer) {
        motor ||= makeVoice(motorBuffer, true);
        mix(motor, space);
      } else if (motor) {
        stop(motor);
        motor = null;
      }
      if (paper) {
        const listener = spatial(printer, position, yaw);
        if (listener) mix(paper, listener);
        else { stop(paper); paper = null; }
      }
    },
    print(position, yaw) {
      if (!output || !printerBuffer || paper) return false;
      const space = spatial(printer, position, yaw);
      if (!space) return false;
      paper = makeVoice(printerBuffer, false);
      mix(paper, space);
      return true;
    },
    pause(immediate = false) {
      stop(motor, immediate);
      stop(paper, immediate);
      motor = paper = output = null;
    }
  };
}
