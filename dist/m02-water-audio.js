import { roomAt } from './m02-extension-layout.js';

const url = new URL('./assets/audio/m02/filter-water.m4a', import.meta.url).href;
const RANGE = 8;

export function createM02WaterAudio(ctx, fetchFile = globalThis.fetch, { compact = true } = {}) {
  let loading, buffer, voice;

  function pause(immediate = false) {
    if (!voice) return;
    const { source, gain } = voice;
    voice = null;
    if (!immediate) gain.gain.setTargetAtTime(0, ctx.currentTime, .032);
    source.stop(ctx.currentTime + (immediate ? 0 : .13));
  }

  return {
    update(output, { position, yaw = 0 }) {
      if (!position) { pause(); return; }
      const dx = 7.7 - position.x, dz = 84.3 - position.z;
      const distance = Math.hypot(dx, dz, position.elevation || 0);
      if (distance >= RANGE || roomAt(position.x, position.z) !== 'marche') { pause(); return; }
      if (!loading) {
        loading = Promise.resolve().then(async () => {
          const response = await fetchFile(url);
          if (response.ok) buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        }).catch(() => {});
      }
      if (!buffer) return;
      if (!voice) {
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        const spatial = !compact && ctx.createPanner?.();
        if (spatial) { spatial.panningModel = 'HRTF'; spatial.rolloffFactor = 0; }
        const pan = spatial ? null : ctx.createStereoPanner?.();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.value = 0;
        source.connect(gain);
        const stage = spatial || pan;
        if (stage) gain.connect(stage);
        (stage || gain).connect(output);
        source.onended = () => { source.disconnect(); gain.disconnect(); stage?.disconnect(); };
        source.start();
        voice = { source, gain, pan, spatial };
      }
      const right = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      const direction = right / Math.max(2, distance);
      const level = .19 * (1 - (distance / RANGE) ** 2) / (1 + (distance / 3.25) ** 2);
      voice.gain.gain.setTargetAtTime(level, ctx.currentTime, .08);
      voice.pan?.pan.setTargetAtTime(direction * .72, ctx.currentTime, .10);
      if (voice.spatial) {
        const { positionX, positionY, positionZ } = voice.spatial;
        positionX.setTargetAtTime(right, ctx.currentTime, .10);
        positionY.setTargetAtTime(.95 - ((position.elevation || 0) + 1.6), ctx.currentTime, .10);
        positionZ.setTargetAtTime(dz * Math.cos(yaw) + dx * Math.sin(yaw), ctx.currentTime, .10);
      }
    },
    pause
  };
}
