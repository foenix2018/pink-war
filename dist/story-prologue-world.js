// Fond 3D du préquel : la scène de Vesper (m00-vesper-*) vit derrière le lecteur.
// Le lecteur reste entièrement utilisable sans elle : chargement différé, repli
// silencieux sur les illustrations, désactivation par ?prologue3d=0.
const SHOT_FOR_ENTRY = Object.freeze([0, 1, 1, 2, 3, 4, 3, 5, 5, 5]);

export function startPrologueWorld(host, {onLive} = {}) {
  const params = new URLSearchParams(location.search);
  const saveData = navigator.connection?.saveData === true;
  if (params.get('prologue3d') === '0' || saveData) return {setEntry() {}, dispose() {}, stats: () => ({backend: 'illustrations', visible: false})};

  let renderer = null;
  let entry = 0;
  let shotStart = performance.now();
  let frame = 0;
  let timer = 0;
  let disposed = false;
  let announced = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function loop(now) {
    if (disposed) return;
    frame = requestAnimationFrame(loop);
    if (!renderer || document.hidden) return;
    const shot = SHOT_FOR_ENTRY[Math.min(entry, SHOT_FOR_ENTRY.length - 1)];
    renderer.draw(shot, reduced.matches ? 0 : (now - shotStart) / 1000, false);
    if (!announced && renderer.stats().visible) {
      announced = true;
      onLive?.();
    }
  }

  async function boot() {
    try {
      const {initPrologueRenderer} = await import('./m00-vesper-renderer.js?v=prologue-3d');
      if (disposed) return;
      renderer = initPrologueRenderer(host);
      await renderer.start;
      if (disposed) renderer.dispose();
    } catch {
      renderer = null;
    }
  }

  // La scène démarre après le premier affichage du texte, jamais avant.
  timer = setTimeout(() => {
    boot();
    frame = requestAnimationFrame(loop);
  }, 450);

  return {
    setEntry(index) {
      if (SHOT_FOR_ENTRY[index] !== SHOT_FOR_ENTRY[entry]) shotStart = performance.now();
      entry = index;
    },
    stats: () => renderer?.stats() ?? {backend: 'illustrations', visible: false},
    dispose() {
      disposed = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      renderer?.dispose();
    }
  };
}
