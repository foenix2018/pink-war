import {PREQUEL} from './prequel-story.js?v=archive-aegis';

const byId = id => document.getElementById('prequel-' + id);
const heading = byId('title');
const reader = byId('reader');
const text = byId('text');
const figure = byId('figure');
const image = byId('image');
const back = byId('back');
const reveal = byId('reveal');
const next = byId('next');
const detail = byId('detail');
const detailImage = byId('detail-image');
const chapterMenu = './index.html?screen=chapters';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let illustration = false;
let typingFrame = 0;
let finishTyping = null;
let finishImage = null;

function clearTyping() {
  cancelAnimationFrame(typingFrame);
  typingFrame = 0;
  finishTyping = null;
}

function type(paragraphs, animate) {
  text.replaceChildren();
  const silent = document.createElement('div');
  silent.className = 'prequel-sr';
  const visible = document.createElement('div');
  visible.setAttribute('aria-hidden', 'true');
  text.append(silent, visible);
  const runs = paragraphs.map(paragraph => {
    const accessible = document.createElement('p');
    accessible.textContent = paragraph;
    silent.append(accessible);
    const line = document.createElement('p');
    const ink = document.createTextNode('');
    const caret = document.createElement('span');
    const pending = document.createElement('span');
    pending.className = 'prequel-pending';
    pending.textContent = paragraph;
    line.append(ink, caret, pending);
    visible.append(line);
    return {paragraph, ink, caret, pending};
  });

  function showAll() {
    clearTyping();
    for (const {paragraph, ink, caret, pending} of runs) {
      ink.data = paragraph;
      caret.className = '';
      pending.textContent = '';
    }
    reveal.disabled = true;
  }
  finishTyping = showAll;
  if (!animate || reducedMotion.matches) {
    showAll();
    return;
  }

  let row = 0;
  let letters = 0;
  let elapsed = 0;
  let previous = performance.now();
  reveal.disabled = false;
  function tick(now) {
    if (!document.hidden) elapsed += Math.min(60, now - previous);
    previous = now;
    const run = runs[row];
    const count = Math.min(run.paragraph.length, Math.floor(elapsed / 16));
    if (letters !== count) {
      letters = count;
      run.ink.data = run.paragraph.slice(0, count);
      run.pending.textContent = run.paragraph.slice(count);
    }
    if (count === run.paragraph.length) {
      run.caret.className = '';
      elapsed = 0;
      letters = 0;
      row++;
      if (row === runs.length) {
        showAll();
        return;
      }
    }
    runs[row].caret.className = 'prequel-cursor';
    typingFrame = requestAnimationFrame(tick);
  }
  typingFrame = requestAnimationFrame(tick);
}

function show({animate = true, focus = true} = {}) {
  clearTyping();
  finishImage?.();
  finishImage = null;
  const entry = PREQUEL[index];
  byId('count').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(PREQUEL.length).padStart(2, '0');
  byId('source').textContent = illustration ? 'Illustration' : entry.source;
  byId('date').textContent = entry.date;
  heading.textContent = entry.title;
  back.disabled = index === 0 && !illustration;
  reveal.hidden = illustration;
  next.textContent = illustration && index === PREQUEL.length - 1 ? 'Retour aux chapitres' : 'Suivant →';
  text.hidden = illustration;
  figure.hidden = !illustration;
  detail.hidden = !illustration || !entry.detail;
  detail.open = false;
  detailImage.removeAttribute('src');
  if (!detail.hidden) {
    byId('detail-title').textContent = entry.detail.title;
    byId('detail-context').textContent = entry.detail.caption;
    detailImage.alt = entry.detail.alt;
  }
  if (illustration) {
    const caption = byId('caption');
    const unavailable = () => {
      image.hidden = true;
      caption.textContent = entry.caption + ' · Illustration indisponible.';
    };
    image.addEventListener('error', unavailable, {once: true});
    finishImage = () => image.removeEventListener('error', unavailable);
    image.alt = entry.alt;
    image.hidden = false;
    caption.textContent = entry.caption;
    image.src = entry.image;
  } else {
    type(entry.paragraphs, animate);
    const preload = new Image();
    preload.src = entry.image;
  }
  window.scrollTo(0, 0);
  if (focus) heading.focus({preventScroll:true});
}

function forward() {
  if (!illustration) illustration = true;
  else if (index === PREQUEL.length - 1) {
    location.assign(chapterMenu);
    return;
  } else {
    illustration = false;
    index++;
  }
  show();
}

function backward() {
  if (illustration) illustration = false;
  else if (index > 0) {
    illustration = true;
    index--;
  } else return;
  show({animate:false});
}

detail.addEventListener('toggle', () => {
  const entry = PREQUEL[index];
  if (detail.open && !detail.hidden && entry.detail) detailImage.src = entry.detail.image;
});
back.addEventListener('click', backward);
next.addEventListener('click', forward);
reveal.addEventListener('click', () => finishTyping?.());
reducedMotion.addEventListener?.('change', () => { if (reducedMotion.matches) finishTyping?.(); });
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    if (event.key === 'ArrowRight') forward();
    else backward();
  }
});
reader.dataset.ready = 'true';
show({focus:false});
