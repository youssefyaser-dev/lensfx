export const image = (w, h, fill = [0, 0, 0, 255]) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) data.set(fill, i * 4); return { w, h, data }; };
export const clone = (im) => ({ w: im.w, h: im.h, data: new Uint8ClampedArray(im.data) });
export const px = (im, x, y) => { const cx = Math.min(im.w - 1, Math.max(0, x)), cy = Math.min(im.h - 1, Math.max(0, y)), i = (cy * im.w + cx) * 4; return [im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]]; };
const map = (im, f) => { const o = clone(im); for (let i = 0; i < o.data.length; i += 4) { const [r, g, b] = f(o.data[i], o.data[i + 1], o.data[i + 2]); o.data[i] = r; o.data[i + 1] = g; o.data[i + 2] = b; } return o; };
export const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export const grayscale = (im) => map(im, (r, g, b) => { const l = luma(r, g, b); return [l, l, l]; });
export const invert = (im) => map(im, (r, g, b) => [255 - r, 255 - g, 255 - b]);
export const sepia = (im) => map(im, (r, g, b) => [0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b]);
export const brightness = (im, d) => map(im, (r, g, b) => [r + d, g + d, b + d]);
export const contrast = (im, f) => map(im, (r, g, b) => [(r - 128) * f + 128, (g - 128) * f + 128, (b - 128) * f + 128]);
export const threshold = (im, t) => map(im, (r, g, b) => { const v = luma(r, g, b) >= t ? 255 : 0; return [v, v, v]; });
export function convolve(im, k) {
  const n = Math.sqrt(k.length), h = (n - 1) / 2, o = clone(im);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const acc = [0, 0, 0]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = px(im, x + i - h, y + j - h), w = k[j * n + i]; acc[0] += p[0] * w; acc[1] += p[1] * w; acc[2] += p[2] * w; } const o4 = (y * im.w + x) * 4; o.data[o4] = acc[0]; o.data[o4 + 1] = acc[1]; o.data[o4 + 2] = acc[2]; }
  return o;
}
export const KERNELS = { identity: [0, 0, 0, 0, 1, 0, 0, 0, 0], blur: Array(9).fill(1 / 9), sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0], emboss: [-2, -1, 0, -1, 1, 1, 0, 1, 2], edge: [-1, -1, -1, -1, 8, -1, -1, -1, -1] };
export function gaussian(sigma) { const r = Math.ceil(sigma * 2) , n = 2 * r + 1, k = []; let s = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i + j * j) / (2 * sigma * sigma)); k.push(v); s += v; } return k.map((v) => v / s); }
export function histogram(im) { const h = new Array(256).fill(0); for (let i = 0; i < im.data.length; i += 4) h[Math.round(luma(im.data[i], im.data[i + 1], im.data[i + 2]))]++; return h; }
export function equalize(im) {
  const h = histogram(im), total = im.w * im.h; let c = 0; const cdf = h.map((v) => (c += v)); const min = cdf.find((v) => v > 0);
  return map(im, (r, g, b) => { const l = Math.round(luma(r, g, b)), v = total === min ? l : Math.round(((cdf[l] - min) / (total - min)) * 255); return [v, v, v]; });
}
export const flipH = (im) => { const o = clone(im); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) o.data.set(px(im, im.w - 1 - x, y), (y * im.w + x) * 4); return o; };
export const rotate90 = (im) => { const o = image(im.h, im.w); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) o.data.set(px(im, x, y), (x * im.h + (im.h - 1 - y)) * 4); return o; };
export function scene(w = 320, h = 220) {
  const im = image(w, h), put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < w && y >= 0 && y < h) im.data.set([...c, 255], (y * w + x) * 4); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) put(x, y, [40 + 190 * (y / h), 90 + 100 * (y / h), 160 - 60 * (y / h)]);
  const cx = w * 0.72, cy = h * 0.32, r = h * 0.16;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) put(x, y, [250, 214, 120]);
  for (let x = 0; x < w; x++) { const top = h * 0.62 + Math.sin(x / 22) * 14 + Math.sin(x / 9) * 4; for (let y = Math.floor(top); y < h; y++) put(x, y, [34, 70 + (y - top) * 0.5, 62]); }
  for (let i = 0; i < 5; i++) { const bx = w * (0.1 + i * 0.16), bh = h * (0.18 + ((i * 37) % 50) / 220); for (let y = h * 0.62 - bh; y < h * 0.66; y++) for (let x = bx; x < bx + w * 0.08; x++) put(x, y, [28, 38, 52]); }
  return im;
}
