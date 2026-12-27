/* Google Docs paints its text and its highlight into a picture, so the page itself never says what is selected.
   This runs beside Docs' own code and notes where each highlighted line is painted. While the glass highlight is
   on, it leaves that colour out. It only sees boxes: it does not look at the text. */
if (!window[Symbol.for('wf-docs')]) {
Object.defineProperty(window, Symbol.for('wf-docs'), {value: 1});
const P = CanvasRenderingContext2D.prototype, C = HTMLCanvasElement.prototype, fill = P.fillRect, wipe = P.clearRect, all = new Map(), late = new Set();
const mine = c => c instanceof HTMLCanvasElement && c.classList.contains('kix-canvas-tile-content');
/* Docs' own highlight: blue, or grey while a menu or another window is in use. Other people's have other colours */
const near = (m, c) => c.every((v, i) => Math.abs(m[i] - v) < (i == 3 ? .13 : 20));
const blue = s => {if (typeof s != 'string' || !s.startsWith('rgba(')) return false; const m = s.match(/[\d.]+/g).map(Number); return near(m, [78, 143, 248, .5]) || near(m, [143, 143, 143, .34])};
const box = (g, x, y, w, h) => {const m = g.getTransform(), X = m.a * x + m.e, Y = m.d * y + m.f; return [Math.min(X, X + m.a * w), Math.min(Y, Y + m.d * h), Math.abs(m.a * w), Math.abs(m.d * h)]};
const tell = c => c.dispatchEvent(new CustomEvent('wf-lines', {bubbles: true, detail: JSON.stringify(all.get(c) || [])}));
const flush = () => {for (const c of late) tell(c); late.clear(); for (const c of all.keys()) if (!c.isConnected) all.delete(c)};
const later = c => {if (!late.size) queueMicrotask(flush); late.add(c)};
const hit = (a, b) => a[0] < b[0] + b[2] - .5 && b[0] < a[0] + a[2] - .5 && a[1] < b[1] + b[3] - .5 && b[1] < a[1] + a[3] - .5;
P.clearRect = function (x, y, w, h) {
  const had = all.get(this.canvas);
  if (had?.length) {const b = box(this, x, y, w, h), left = had.filter(r => !hit(r, b)); if (left.length != had.length) {all.set(this.canvas, left); later(this.canvas)}}
  return wipe.apply(this, arguments)};
P.fillRect = function (x, y, w, h) {
  const c = this.canvas;
  if (blue(this.fillStyle) && mine(c)) {
    const b = box(this, x, y, w, h).map(v => Math.round(v * 10) / 10), had = all.get(c) || [];
    if (hit(b, [0, 0, c.width, c.height]) && !had.some(r => r.join() == b.join())) {all.set(c, [...had, b]); later(c)}
    if (document.documentElement.hasAttribute('data-wf-docs')) return}
  return fill.apply(this, arguments)};
/* giving a canvas a size also empties it */
for (const k of ['width', 'height']) {
  const d = Object.getOwnPropertyDescriptor(C, k);
  Object.defineProperty(C, k, {...d, set(v) {if (all.get(this)?.length) {all.set(this, []); later(this)} d.set.call(this, v)}})}
document.addEventListener('wf-ask', () => {for (const c of all.keys()) tell(c)});
}
