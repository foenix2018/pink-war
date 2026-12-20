// Anticipa les modèles pendant l'approche et la charge des portails.
// Rien n'est ajouté au monde avant que la simulation ne rende l'unité visible.
function signature(e) { return [e.form, !!e.elite, !!e.ranged, !!e.boss].join(':'); }
export function createM03ArrivalModels({ create, dispose, interval = .12, limit = 8 }) {
  const ready = new Map(), attempted = new Set();
  let next = 0, built = 0, reused = 0, live = 0;
  function clear() {
    for (const {model} of ready.values()) dispose(model);
    ready.clear(); attempted.clear(); next = built = reused = live = 0;
  }
  function prepare(now, keys, describe) {
    for (const [key, {model}] of ready) if (!keys.has(key)) { ready.delete(key); dispose(model); }
    for (const key of attempted) if (!keys.has(key)) attempted.delete(key);
    if (now < next || ready.size >= limit) return;
    for (const key of keys) {
      if (attempted.has(key)) continue;
      attempted.add(key); next = now + interval;
      const spec = describe(key);
      if (spec) {
        const model = create(spec, false);
        if (model) { ready.set(key, {model, signature: signature(spec)}); built++; }
      }
      break;
    }
  }
  function take(e) {
    const key = e.m03ArrivalModelKey, cached = ready.get(key);
    if (cached) {
      ready.delete(key);
      if (cached.signature === signature(e)) { reused++; return cached.model; }
      dispose(cached.model);
    }
    live++;
    return create(e, true);
  }
  return { prepare, take, clear, stats: () => ({built,reused,live,ready:ready.size}) };
}
