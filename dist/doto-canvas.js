// The Canvas 2D face loads independently of the page's stylesheets, including
// for screens painted before the HUD is mounted.
// Convergence (niveau 20) embarque ses modules et les charge depuis une adresse « blob: », où un chemin relatif est refusé :
// la police se cherche alors depuis la page.
const base = import.meta.url.startsWith('blob:') || import.meta.url.startsWith('data:') ? globalThis.document?.baseURI : import.meta.url;
const url = new URL('./fonts/doto-latin.woff2', base).href;
const faces = new WeakMap();
export const DOTO_CANVAS = '"Doto Screens", system-ui, sans-serif';

export function loadDoto(doc = globalThis.document) {
 if (!doc?.fonts || typeof globalThis.FontFace !== 'function') return Promise.resolve(false);
 if (!faces.has(doc)) {
  const face = new FontFace('Doto Screens', 'url("' + url + '") format("woff2")', { weight: '100 900' });
  doc.fonts.add(face);
  faces.set(doc, face.load().then(() => true, () => {
   doc.fonts.delete(face);
   return false;
  }));
 }
 return faces.get(doc);
}

export function refreshDoto(paint, doc = globalThis.document) {
 return loadDoto(doc).then(loaded => { if (loaded) paint(); });
}

if (globalThis.document) void loadDoto();
