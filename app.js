import * as F from './src/filters.js';
const $ = (id) => document.getElementById(id);
const FILTERS = {
  original: (im) => im, grayscale: F.grayscale, sepia: F.sepia, invert: F.invert,
  brighten: (im, a) => F.brightness(im, (a - 50) * 2), contrast: (im, a) => F.contrast(im, a / 50),
  blur: (im, a) => F.convolve(im, F.gaussian(0.5 + a / 25)), sharpen: (im) => F.convolve(im, F.KERNELS.sharpen),
  emboss: (im) => F.convolve(im, F.KERNELS.emboss), edges: (im) => F.convolve(F.grayscale(im), F.KERNELS.edge),
  threshold: (im, a) => F.threshold(im, a * 2.55), equalize: F.equalize, flip: F.flipH,
};
const src = F.scene(320, 220); let cur = 'sepia';
const show = (cv, im) => cv.getContext('2d').putImageData(new ImageData(im.data, im.w, im.h), 0, 0);
function hist(im) {
  const h = F.histogram(im), max = Math.max(...h), c = $('hist').getContext('2d'); c.clearRect(0, 0, 640, 90);
  c.fillStyle = getComputedStyle(document.body).getPropertyValue('--ac'); h.forEach((v, i) => c.fillRect(i * 2.5, 90 - (v / max) * 86, 2, (v / max) * 86));
}
function draw() { const out = FILTERS[cur](src, +$('amt').value); show($('before'), src); show($('after'), out); hist(out);
  $('filters').innerHTML = Object.keys(FILTERS).map((k) => `<button class="${k === cur ? 'on' : ''}" data-f="${k}">${k}</button>`).join(''); }
$('filters').onclick = (e) => { const b = e.target.closest('button'); if (b) { cur = b.dataset.f; draw(); } };
$('amt').oninput = draw; $('reset').onclick = () => { cur = 'original'; $('amt').value = 50; draw(); };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; draw(); };
draw(); window.__ready = true;
window.__demo = (f) => { cur = f; draw(); };
