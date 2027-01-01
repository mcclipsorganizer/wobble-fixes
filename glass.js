/* A private layer above the page, and the liquid glass highlight drawn on it.
   Nothing here uses innerHTML or style attributes in markup, so strict sites still allow it. */
{
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, kids = []) => {const e = document.createElement(tag); for (const k in attrs) k == 'css' ? e.style.cssText = attrs[k] : e.setAttribute(k, attrs[k]); e.append(...kids); return e};
const sv = (tag, attrs = {}, kids = []) => {const e = document.createElementNS(NS, tag); for (const k in attrs) k == 'css' ? e.style.cssText = attrs[k] : e.setAttribute(k, attrs[k]); e.append(...kids); return e};
WF.el = el; WF.sv = sv;
WF.calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
WF.power = 50;

/* ---- the layer */
const host = el('wobble-fixes', {'aria-hidden': 'true'}), root = host.attachShadow({mode: 'closed'}), lenses = sv('defs');
host.style.cssText = 'all:initial!important;position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;z-index:2147483647!important;pointer-events:none!important;display:block!important';
const sheet = new CSSStyleSheet();
sheet.replaceSync(`
:host{color-scheme:light}
*{box-sizing:border-box}
#gel,#gel *{pointer-events:none}#gel i,#gel svg{position:absolute;overflow:visible}
.bub{position:fixed;font:500 14px/1.2 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;color:#161616;background:rgba(255,255,255,.62);-webkit-backdrop-filter:blur(10px) saturate(1.6);backdrop-filter:blur(10px) saturate(1.6);border-radius:20px;box-shadow:inset 0 1.5px 1px rgba(255,255,255,.95),inset 0 -1.5px 2px -.5px rgba(255,255,255,.9),0 0 0 .75px rgba(0,0,0,.12),0 8px 22px -8px rgba(0,0,0,.35)}
`);
root.adoptedStyleSheets = [sheet];
root.append(sv('svg', {width: 0, height: 0, css: 'position:absolute'}, [lenses]));
WF.root = root; WF.host = host;
/* an open dialog or full screen element covers everything else, so the layer moves inside it */
WF.stage = near => {
  const n = near && (near.nodeType == 1 ? near : near.parentElement);
  let home = document.fullscreenElement || document.documentElement;
  try {home = n?.closest('dialog:modal,:popover-open') || home} catch {}
  if (home && host.parentNode != home) home.append(host);
  return !!home;
};
WF.add = (e, near) => {WF.stage(near); root.append(e); return e};

/* ---- geometry: the selected lines, as boxes measured from the layer's corner */
const gel = el('div', {id: 'gel'});
const boxed = new Set(['inline', 'inline-block', 'inline-flex', 'contents', 'ruby']);
/* the parent, stepping out of a site's sealed (shadow) parts */
const up = e => e.parentElement || e.getRootNode().host || null;
function block(e) {while (e.parentElement && boxed.has(getComputedStyle(e).display)) e = e.parentElement; return e}
function stuck(e) {for (; e && e.nodeType == 1; e = up(e)) {const p = getComputedStyle(e).position; if (p == 'fixed' || p == 'sticky') return e} return null}
/* the part of a block that its scrolling parents let through */
function clip(b) {
  let L = -1e6, T = -1e6, R = 1e6, B = 1e6, e = b;
  for (; e && e != document.body && e != document.documentElement; e = up(e)) {
    const s = getComputedStyle(e);
    if (s.overflowX != 'visible' || s.overflowY != 'visible') {const r = e.getBoundingClientRect(); if (s.overflowX != 'visible') {L = Math.max(L, r.left - 10); R = Math.min(R, r.right + 10)} if (s.overflowY != 'visible') {T = Math.max(T, r.top); B = Math.min(B, r.bottom)}}
    if (s.position == 'fixed') break}
  return {L, T, R, B}}
function lines(g) {
  const top = g.commonAncestorContainer, out = [], o = host.getBoundingClientRect(), q = document.createRange(), info = new Map();
  const about = u => {if (!info.has(u)) {const b = u.getBoundingClientRect(), near = b.bottom > -300 && b.top < innerHeight + 300; info.set(u, near ? {c: clip(u), s: stuck(u)} : null)} return info.get(u)};
  const w = document.createTreeWalker(top, 4), blocks = new Map();
  let n = top.nodeType == 3 ? top : null;
  if (!n) {w.currentNode = g.startContainer.nodeType == 3 ? g.startContainer : (g.startContainer.childNodes[g.startOffset] || g.startContainer); n = w.currentNode.nodeType == 3 ? w.currentNode : w.nextNode()}
  let seen = 0;
  for (; n; n = top.nodeType == 3 ? null : w.nextNode()) {
    if (++seen > 20000) return null;
    if (!g.intersectsNode(n)) {if (n != g.startContainer && g.comparePoint(n, 0) > 0) break; continue}
    const p = n.parentElement;
    if (!p || !n.data.trim()) continue;
    if (!blocks.has(p)) blocks.set(p, block(p));
    const u = blocks.get(p), a = about(u);
    if (!a) continue;
    q.setStart(n, n == g.startContainer ? g.startOffset : 0); q.setEnd(n, n == g.endContainer ? g.endOffset : n.length);
    if (q.collapsed) continue;
    for (const r of q.getClientRects()) {
      if (r.width < .5 || r.height < 3 || r.bottom < -300 || r.top > innerHeight + 300) continue;
      const l = Math.max(r.left, a.c.L), R = Math.min(r.right, a.c.R), t = Math.max(r.top, a.c.T), b = Math.min(r.bottom, a.c.B);
      if (R - l < 1 || b - t < r.height * .6) continue;
      out.push({l: l - o.left, r: R - o.left, t: t - o.top, b: b - o.top, u, s: a.s})}
    if (out.length > 1500) return null}
  out.sort((a, b) => a.t - b.t || a.l - b.l);
  const L = [];
  for (const c of out) {
    let a = null;
    for (let i = L.length - 1; i >= 0 && i > L.length - 9; i--) {const d = L[i]; if (Math.min(d.b, c.b) - Math.max(d.t, c.t) > .5 * Math.min(d.b - d.t, c.b - c.t) && (d.u == c.u || (d.s == c.s && c.l - d.r < 14 && d.l - c.r < 14))) {a = d; break}}
    if (a) {a.l = Math.min(a.l, c.l); a.r = Math.max(a.r, c.r); a.t = Math.min(a.t, c.t); a.b = Math.max(a.b, c.b)} else L.push({...c})}
  /* lines that have slid under a stuck header or footer stay hidden with their text */
  return L.filter(c => {
    const x = (c.l + c.r) / 2 + o.left, y = (c.t + c.b) / 2 + o.top;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true;
    const e = c.u.getRootNode().elementFromPoint?.(x, y);
    if (!e || c.u.contains(e) || e.contains(c.u)) return true;
    const s = stuck(e); return !s || s.contains(c.u)})}
/* text boxes keep their text to themselves, so it is laid out again in a hidden copy and measured there */
const KINDS = /^(text|search|url|tel)$/, COPY = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'fontVariantCaps', 'fontVariantLigatures', 'fontVariantNumeric', 'fontFeatureSettings', 'fontVariationSettings', 'fontKerning', 'fontOpticalSizing', 'textRendering', 'letterSpacing', 'wordSpacing', 'lineHeight', 'textIndent', 'textTransform', 'tabSize', 'textAlign', 'direction', 'wordBreak', 'overflowWrap', 'lineBreak'];
const twin = el('div');
WF.field = () => {
  let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement;
  if (!e || !(e.tagName == 'TEXTAREA' || (e.tagName == 'INPUT' && KINDS.test(e.type)))) return null;
  const a = e.selectionStart, b = e.selectionEnd; return a < b ? {e, a, b} : null};
/* returns the copy, and how far it is from the real text */
const lay = e => {
  const r = e.getBoundingClientRect(), s = getComputedStyle(e), px = v => parseFloat(v) || 0, area = e.tagName == 'TEXTAREA', text = e.value;
  /* a box that is shown at another scale, or a very long text, keeps the plain highlight */
  if (Math.abs(r.width - e.offsetWidth) > 1.5 || text.length > 30000) return null;
  /* measured from the edges: browsers count the padding of small boxes and big ones differently */
  const bl = px(s.borderLeftWidth), bt = px(s.borderTopWidth), pads = px(s.paddingLeft) + px(s.paddingRight);
  const w = area ? e.clientWidth - pads : e.offsetWidth - bl - px(s.borderRightWidth) - pads, h = e.offsetHeight - bt - px(s.borderBottomWidth) - px(s.paddingTop) - px(s.paddingBottom);
  twin.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;margin:0;padding:0;border:0';
  for (const k of COPY) twin.style[k] = s[k];
  twin.style.width = w + 'px'; twin.style.whiteSpace = area ? s.whiteSpace : 'pre';
  /* the extra character gives a last empty line its height */
  const t = document.createTextNode(text + '\u200b'); twin.replaceChildren(t); root.append(twin); WF.stage(e);
  const z = twin.getBoundingClientRect(), o = host.getBoundingClientRect();
  const x = r.left + bl + px(s.paddingLeft) - e.scrollLeft - z.left, y = r.top + bt + px(s.paddingTop) - e.scrollTop + (area ? 0 : (h - z.height) / 2) - z.top;
  const c = clip(e), L = Math.max(c.L, r.left + 6), R = Math.min(c.R, r.right - 6), T = Math.max(c.T, r.top), B = Math.min(c.B, r.bottom);
  return {t, z, o, x, y, L, R, T, B}};
WF.fieldLines = ({e, a, b}) => {
  const m = lay(e); if (!m) return null;
  const {t, z, o, x, y, L, R, T, B} = m, g = document.createRange(), out = []; g.setStart(t, a); g.setEnd(t, b);
  for (const q of g.getClientRects()) {
    const l = Math.max(L, q.left + x), rr = Math.min(R, q.right + x), t0 = Math.max(T, q.top + y), b0 = Math.min(B, q.bottom + y);
    if (q.width < .5 || rr - l < 1 || b0 - t0 < q.height * .6) continue;
    const n = {l: l - o.left, r: rr - o.left, t: t0 - o.top, b: b0 - o.top, k: q.top - z.top, u: e}, p = out.find(p => Math.abs(p.k - n.k) < 3);
    /* the space at which a line wraps comes as a piece of its own */
    if (p) {p.l = Math.min(p.l, n.l); p.r = Math.max(p.r, n.r)} else out.push(n)}
  twin.remove(); return out};
/* where the typing line is, as {x, t, b} on the screen; null when that cannot be told */
WF.fieldCaret = e => {
  const m = lay(e); if (!m) return null;
  const i = e.selectionEnd, g = document.createRange(); g.setStart(m.t, i); g.setEnd(m.t, i + 1);
  const rtl = getComputedStyle(e).direction == 'rtl'; let q = [...g.getClientRects()].at(-1), after = false;
  /* nothing to measure after the last letter: take that letter's far side */
  if (!q && i) {g.setStart(m.t, i - 1); g.setEnd(m.t, i); q = [...g.getClientRects()].at(-1); after = true}
  twin.remove(); if (!q) return null;
  const x = (rtl != after ? q.right : q.left) + m.x, t = q.top + m.y, b = q.bottom + m.y;
  return x < m.L - 7 || x > m.R + 7 || (t + b) / 2 < m.T || (t + b) / 2 > m.B ? {off: true} : {x, t, b}};
WF.textCaret = e => {
  const s = getSelection(), n = s.focusNode; if (!n || !s.isCollapsed || !e.contains(n)) return null;
  let q = [...s.getRangeAt(0).getClientRects()].at(-1);
  if (!q && n.nodeType == 1) {const k = n.childNodes[s.focusOffset] || n.lastChild; if (k?.nodeName == 'BR') q = k.getClientRects()[0]}
  if (!q || q.height < 3) return null;
  const c = clip(n.nodeType == 1 ? n : n.parentElement), y = (q.top + q.bottom) / 2;
  return q.left < c.L || q.left > c.R || y < c.T || y > c.B ? {off: true} : {x: q.left, t: q.top, b: q.bottom}};
/* Google Docs: docs.js reports the lines that Docs would have painted blue */
const tiles = new Map();
WF.docs = self == top && location.hostname == 'docs.google.com' && /^\/document\//.test(location.pathname);
if (WF.docs) document.addEventListener('wf-lines', e => {let r; try {r = JSON.parse(e.detail)} catch {return} r.length ? tiles.set(e.target, r) : tiles.delete(e.target); if (on) {cancelAnimationFrame(asked); look()}});
function docLines() {
  const pane = document.querySelector('.kix-appview-editor'), o = host.getBoundingClientRect(), v = pane?.getBoundingClientRect(), out = [], L = [];
  if (!v) return L;
  for (const [c, rows] of tiles) {
    if (!c.isConnected) {tiles.delete(c); continue}
    const p = c.getBoundingClientRect(), k = p.width / c.width; if (!p.width) continue;
    for (const [x, y, w, h] of rows) {
      const l = Math.max(v.left, p.left + x * k), r = Math.min(v.right, p.left + (x + w) * k), t = p.top + y * k, b = t + h * k;
      if (r - l < 1 || b < v.top + 5 || t > v.bottom - 5) continue;
      out.push({l: l - o.left, r: r - o.left, t: Math.max(t, v.top) - o.top, b: Math.min(b, v.bottom) - o.top, k: t - v.top + pane.scrollTop, u: pane, near: true})}}
  out.sort((a, b) => a.t - b.t || a.l - b.l);
  for (const c of out) {
    const a = L.slice(-8).find(d => Math.min(d.b, c.b) - Math.max(d.t, c.t) > .5 * Math.min(d.b - d.t, c.b - c.t) && c.l - d.r < 6 && d.l - c.r < 6);
    if (a) {a.l = Math.min(a.l, c.l); a.r = Math.max(a.r, c.r); a.t = Math.min(a.t, c.t); a.b = Math.max(a.b, c.b)} else L.push(c)}
  /* empty lines in the middle of a selection would only be stray dots */
  return L.filter((c, i) => !i || i == L.length - 1 || c.r - c.l > 13)}
WF.docLines = docLines;
function drops(L) {
  const G = [];
  for (const c of L) {
    let g = null;
    for (let i = G.length - 1; i >= 0 && i > G.length - 6; i--) {const a = G[i][G[i].length - 1]; if (a.u == c.u && c.t >= a.t && c.t - a.b < (c.near ? 4 : 1.1 * (c.b - c.t)) && Math.min(a.r, c.r) - Math.max(a.l, c.l) > 26) {g = G[i]; break}}
    g ? g.push(c) : G.push([c])}
  const gap = (g, up) => {const e = up ? g[0] : g[g.length - 1], h = e.b - e.t; let m = Math.min(7, h * .25);
    for (const f of G) if (f != g) for (const c of f) if (Math.min(c.r, e.r) > Math.max(c.l, e.l)) {const d = up ? e.t - c.b : c.t - e.b; if (d > -2 && d / 2 < m) m = Math.max(0, d / 2)} return m};
  const pads = G.map(g => [gap(g, true), gap(g, false)]);
  G.forEach((g, j) => {
    g.forEach(c => {c.l -= 8; c.r += 8}); g[0].t -= pads[j][0]; g[g.length - 1].b += pads[j][1];
    for (let i = 1; i < g.length; i++) {const m = (g[i - 1].b + g[i].t) / 2; g[i - 1].b = g[i].t = m}
    for (let k = 0; k < 2; k++) for (let i = 1; i < g.length; i++) {const a = g[i - 1], c = g[i]; if (Math.abs(a.l - c.l) < 18) a.l = c.l = Math.min(a.l, c.l); if (Math.abs(a.r - c.r) < 18) a.r = c.r = Math.max(a.r, c.r)}});
  return G}
function outline(g, x, y) {
  let P = [];
  for (const c of g) P.push([c.r - x, c.t - y], [c.r - x, c.b - y]);
  for (const c of [...g].reverse()) P.push([c.l - x, c.b - y], [c.l - x, c.t - y]);
  P = P.filter((p, i) => {const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return !(a[0] == p[0] && p[0] == b[0]) && !(a[0] == p[0] && a[1] == p[1])});
  let d = '';
  P.forEach((p, i) => {
    const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(13, da / 2, db / 2);
    const f = (o, e) => [p[0] + (o[0] - p[0]) / e * k, p[1] + (o[1] - p[1]) / e * k].map(v => v.toFixed(1)).join(' ');
    d += (i ? 'L' : 'M') + f(a, da || 1) + 'Q' + p.map(v => v.toFixed(1)).join(' ') + ' ' + f(b, db || 1)});
  return d + 'Z'}

/* ---- the lens: a picture of which way each pixel leans, used to bend what is behind the rim */
let bends = /Chrome\//.test(navigator.userAgent);
document.addEventListener('securitypolicyviolation', e => {if (bends && /^data/.test(e.blockedURI) && /^img/.test(e.effectiveDirective)) {bends = false; for (const i of gel.querySelectorAll('i')) i.style.backdropFilter = ''}});
const scale = () => 34 * WF.power / 50;
function bend(d, w, h, box, id, first = '') {
  const stamp = performance.now(), k = w * h < 4e5 ? 1 : .5, W = Math.ceil(w * k), H = Math.ceil(h * k), c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.filter = `blur(${2.6 * k}px)`; g.scale(k, k); g.fill(new Path2D(d));
  const a = g.getImageData(0, 0, W, H).data, im = g.createImageData(W, H), o = im.data, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {const X = (at(x + 1, y) - at(x - 1, y)) * 1.6 * k, Y = (at(x, y + 1) - at(x, y - 1)) * 1.6 * k; o[i] = 128 + X; o[i + 1] = 128 + Y; o[i + 2] = Math.hypot(X, Y) * 2; o[i + 3] = 255}
  g.filter = 'none'; g.putImageData(im, 0, 0);
  const url = c.toDataURL(), pic = new Image(); pic.src = url;
  pic.decode().then(() => {
    if (!box.isConnected || box.lens > stamp || !bends) return;
    box.lens = stamp; w = box.offsetWidth; h = box.offsetHeight;
    const size = {x: 0, y: 0, width: w, height: h}, z = {scale: scale(), xChannelSelector: 'R', yChannelSelector: 'G'};
    const f = sv('filter', {id, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', ...size}, [
      sv('feImage', {href: url, ...size, preserveAspectRatio: 'none', result: 'm'}),
      sv('feGaussianBlur', {in: 'SourceGraphic', stdDeviation: 1, result: 's'}),
      sv('feDisplacementMap', {in: 's', in2: 'm', ...z, result: 'soft'}),
      sv('feDisplacementMap', {in: 'SourceGraphic', in2: 'm', ...z, result: 'sharp'}),
      sv('feColorMatrix', {in: 'm', values: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.5 0 -.1', result: 'rim'}),
      sv('feComposite', {in: 'soft', in2: 'rim', operator: 'in', result: 'edge'}),
      sv('feMerge', {}, [sv('feMergeNode', {in: 'sharp'}), sv('feMergeNode', {in: 'edge'})])]);
    const old = lenses.querySelector('#' + id); old ? old.replaceWith(f) : lenses.append(f);
    box.style.backdropFilter = `${first}url(#${id})`}).catch(() => {})}
WF.bend = (...a) => {if (bends && WF.is('glass-bend') && WF.power > 0) bend(...a)};

/* ---- springs: each line's four edges chase the selection; p squashes and puffs the drop */
let run = [], ticking = 0, at = 0, lensT, asked = 0, dark = false, held = false, on = false;
const EDGE = ['l', 'r', 't', 'b'];
function aim(G, live) {
  const old = run.flat(); let go = false;
  run = G.map(g => g.map(c => {
    const o = old.find(e => e.u == c.u && Math.abs(e.k - c.k) < 8), n = {u: c.u, k: c.k, to: c, p: o?.p || [0, 0]};
    if (o) for (const e of EDGE) {
      const d = c[e] - o.to[e]; n[e] = o[e]; if (!d) continue;
      if (!live) {n[e] = [c[e], 0]; continue}
      n[e] = [Math.max(c[e] - 60, Math.min(c[e] + 60, o[e][0])), o[e][1]]; if (e == 'l' || e == 'r') n.p = [n.p[0], Math.max(-160, n.p[1] - Math.abs(d) * 8)]}
    else {
      for (const e of EDGE) n[e] = [c[e], 0];
      if (live) {
        const by = old.find(e => e.u == c.u && Math.abs(e.k - c.k) < 90); n.p = [0, -120];
        if (by) by.k < c.k ? n.b = [c.t + 4, 0] : n.t = [c.b - 4, 0];
        else {const m = (c.l + c.r) / 2, q = Math.max(0, Math.min(60, (c.r - c.l) / 2 - 9)); n.l = [c.l + q, 0]; n.r = [c.r - q, 0]}}}
    return n}));
  for (const n of run.flat()) if (n.p[0] || n.p[1] || EDGE.some(e => n[e][0] != n.to[e])) go = true;
  if (go && !ticking) {at = performance.now(); ticking = requestAnimationFrame(swing)}
  pour(go)}
function swing(now) {
  let left = Math.max(.004, Math.min(.034, (now - at) / 1000)), busy = false; at = now;
  for (; left > 0; left -= .004) for (const n of run.flat()) for (const e of ['l', 'r', 't', 'b', 'p']) {
    const q = n[e], to = e == 'p' ? 0 : n.to[e]; if (q[0] == to && !q[1]) continue;
    q[1] += ((to - q[0]) * 420 - q[1] * 15) * .004; q[0] += q[1] * .004;
    if (Math.abs(q[0] - to) < .15 && Math.abs(q[1]) < 4) {q[0] = to; q[1] = 0} else busy = true}
  ticking = busy ? requestAnimationFrame(swing) : 0; pour(busy)}

function paint(i, d, w, h) {
  const ink = dark ? '#fff' : '#000', rim = dark ? ['#fff', '#777', '#666', '#d8d8d8'] : ['#bdbdbd', '#dedede', '#8c8c8c', '#b0b0b0'], P = (a, css) => sv('path', {d, ...a, ...(css ? {css} : {})});
  return [
    sv('defs', {}, [
      sv('clipPath', {id: 'in' + i}, [P({})]),
      sv('clipPath', {id: 'out' + i}, [sv('path', {'clip-rule': 'evenodd', d: `M-40-40H${w + 40}V${h + 40}H-40Z${d}`})]),
      sv('linearGradient', {id: 'rim' + i, x1: 0, y1: 0, x2: .35, y2: 1}, [0, .4, .75, 1].map((o, j) => sv('stop', {offset: o, 'stop-color': rim[j]}))),
      sv('linearGradient', {id: 'shine' + i, x2: 0, y2: 1}, [sv('stop', {'stop-color': '#fff', 'stop-opacity': .6}), sv('stop', {offset: 1, 'stop-color': '#fff', 'stop-opacity': 0})])]),
    sv('g', {'clip-path': `url(#out${i})`}, [P({transform: 'translate(0 4)', fill: '#000', opacity: .26}, 'filter:blur(5px)')]),
    sv('g', {'clip-path': `url(#in${i})`}, [
      P({fill: ink, opacity: dark ? .06 : .045}), P({fill: 'none', stroke: ink, 'stroke-width': 8, opacity: .17}, 'filter:blur(3px)'),
      sv('rect', {width: w, height: Math.min(15, h * .45), fill: `url(#shine${i})`, opacity: dark ? .22 : .55}),
      P({transform: 'translate(0 2)', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: dark ? .45 : .85}), P({transform: 'translate(0 -1.5)', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: dark ? .3 : .5})]),
    P({fill: 'none', stroke: `url(#rim${i})`, 'stroke-width': 1.3})]}
function pour(moving) {
  const shapes = run.map((g, i) => {
    const q = g.map(n => {const c = {}; for (const e of EDGE) c[e] = n[e][0]; return c}), z = q.length - 1, puff = n => Math.max(-1.5, Math.min(5, n.p[0]));
    for (let j = 1; j <= z; j++) q[j].t = q[j - 1].b = Math.max(q[j - 1].t + 4, q[j - 1].b);
    q[0].t -= puff(g[0]); q[z].b += puff(g[z]);
    for (const c of q) {if (c.b < c.t + 4) c.b = c.t + 4; if (c.r < c.l + 14) c.r = c.l + 14}
    for (let j = 1; j <= z; j++) q[j].t = q[j - 1].b;
    if (q[z].b < q[z].t + 4) q[z].b = q[z].t + 4;
    const x = Math.floor(Math.min(...q.map(c => c.l))), y = Math.floor(q[0].t), w = Math.ceil(Math.max(...q.map(c => c.r)) - x) + 1, h = Math.ceil(q[z].b - y) + 1;
    return {x, y, w, h, i, n: g.length, d: outline(q, x, y)}});
  while (gel.children.length > shapes.length) gel.lastChild.remove();
  const fresh = [], bent = bends && WF.is('glass-bend') && WF.power > 0;
  for (const q of shapes) {
    const {x, y, w, h, i, d} = q; let e = gel.children[i];
    if (!e) {e = el('div', {}, [el('i'), sv('svg')]); gel.append(e)}
    const key = [x, y, w, h, d, dark].join(), g = e.firstChild; q.g = g; q.key = key;
    if (e.key == key && !e.stale) continue;
    if (e.key != key) {
      e.key = key; e.stale = true;
      g.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;clip-path:path('${d}')` + (bent && g.lens && e.n == q.n ? `;backdrop-filter:url(#gel${i})` : '');
      if (e.n != q.n) g.lens = 0; e.n = q.n;
      const f = lenses.querySelector('#gel' + i); if (f && g.lens) for (const m of [f, f.firstElementChild]) {m.setAttribute('width', w); m.setAttribute('height', h)}
      const s = e.lastChild; s.style.cssText = `left:${x}px;top:${y}px`; s.setAttribute('width', w); s.setAttribute('height', h); s.replaceChildren(...paint(i, d, w, h))}
    fresh.push([q, e])}
  if (!bent) return;
  const lens = ([q, e]) => {if (q.w * q.h < 2e6 && q.i < 24 && e.isConnected && e.key == q.key) {e.bent = performance.now(); e.stale = false; bend(q.d, q.w, q.h, q.g, 'gel' + q.i)}};
  if (moving) for (const f of fresh) if (f[0].w * f[0].h < 9e4 && performance.now() - (f[1].bent || 0) > 70) lens(f);
  clearTimeout(lensT); if (fresh.length) lensT = setTimeout(() => fresh.forEach(f => f[1].stale && lens(f)), 60)}

/* is the text sitting on something dark? */
WF.isDark = e => {
  for (; e && e.nodeType == 1; e = up(e)) {const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .5) && !/^(color|ok|la)/.test(getComputedStyle(e).backgroundColor)) return m[0] * .3 + m[1] * .59 + m[2] * .11 < 118}
  return getComputedStyle(document.documentElement).colorScheme.trim() == 'dark'};
function clear() {gel.replaceChildren(); clearTimeout(lensT); cancelAnimationFrame(ticking); ticking = 0; run = []}
/* clicking away bursts the highlight into a few drops. Typing over it never does */
let press = {t: -1e9, had: false};
function leave() {
  if (gel.firstChild && press.had && performance.now() - press.t < 400 && WF.is('glass-pop') && !WF.calm()) {
    press.had = false;
    const o = host.getBoundingClientRect(), L = run.flat().map(n => n.to).filter(c => c.b + o.top > 0 && c.t + o.top < innerHeight), all = L.reduce((a, c) => a + c.r - c.l, 0), count = Math.min(16, Math.max(5, Math.round(all / 45)));
    for (let i = 0; i < count && all; i++) {
      let at = (i + .5) / count * all, c = L[0]; for (c of L) {if (at <= c.r - c.l) break; at -= c.r - c.l}
      const z = 8 + Math.random() * 12, x = c.l + at, y = (c.t + c.b) / 2, dx = (Math.random() - .5) * 70, up = -14 - Math.random() * 26;
      const d = el('div', {css: `position:absolute;left:${x - z / 2}px;top:${y - z / 2}px;width:${z}px;height:${z}px;border-radius:50%;pointer-events:none;backdrop-filter:blur(1px) brightness(1.05);box-shadow:inset 0 1.5px 2px rgba(255,255,255,.95),inset 0 -1.5px 3px rgba(255,255,255,.6),inset 0 0 6px rgba(${dark ? '255,255,255,.3' : '0,0,0,.18'}),0 0 0 1px rgba(${dark ? '220,220,220,.5' : '110,110,110,.4'}),0 4px 9px -3px rgba(0,0,0,.35)`});
      root.append(d);
      d.animate([{translate: '0 0', scale: '1.5 .8', opacity: 1}, {translate: `${dx * .6}px ${up}px`, scale: '1', opacity: 1, offset: .4, easing: 'ease-in'}, {translate: `${dx}px ${up + 46}px`, scale: '.35', opacity: 0}], {duration: 460 + Math.random() * 160, easing: 'ease-out'}).finished.finally(() => d.remove()).catch(() => {})}}
  clear()}
const flag = (k, v) => {const h = document.documentElement; if (h && h.hasAttribute(k) != v) h.toggleAttribute(k, v)}, plain = v => flag('data-wf-plain', v);
/* a selection inside a site's sealed (shadow) part, which the page itself only reports on request */
WF.roots = new Set();
function inside(s) {
  if (!WF.roots.size || !s.getComposedRanges) return null;
  const c = s.getComposedRanges({shadowRoots: [...WF.roots]})[0]; if (!c || c.collapsed) return null;
  const a = c.startContainer.getRootNode(); if (!(a instanceof ShadowRoot) || a != c.endContainer.getRootNode()) return null;
  const r = document.createRange(); r.setStart(c.startContainer, c.startOffset); r.setEnd(c.endContainer, c.endOffset); return r}
WF.picked = () => inside(getSelection())?.toString();
function look() {
  asked = 0; if (!on) return;
  const f = WF.field();
  if (f) {
    const L = WF.fieldLines(f), ok = !!L?.length; flag('data-wf-field', ok); flag('data-wf-in', false); plain(false);
    if (!ok || !WF.stage(f.e)) return clear();
    if (gel.parentNode != root) root.append(gel);
    dark = WF.isDark(f.e); return aim(drops(L), held && WF.is('glass-bounce') && !WF.calm())}
  flag('data-wf-field', false);
  const s = getSelection(), deep = inside(s); flag('data-wf-in', !!deep);
  if (WF.docs && (!s.rangeCount || s.isCollapsed)) {
    const L = docLines(); if (!L.length) return gel.firstChild && leave();
    WF.stage(); if (gel.parentNode != root) root.append(gel);
    dark = false; return aim(drops(L), held && WF.is('glass-bounce') && !WF.calm())}
  if (!deep && (!s.rangeCount || s.isCollapsed)) {if (gel.firstChild) leave(); return plain(false)}
  const r = deep || s.getRangeAt(0), a = deep ? r.startContainer : s.anchorNode, e = a.nodeType == 1 ? a : a.parentElement;
  if (!WF.stage(a) || !e) return;
  if (gel.parentNode != root) root.append(gel);
  const L = lines(r);
  /* too much to draw, or text this layer cannot measure: leave the browser's own highlight */
  plain(!L?.length); if (!L?.length) {flag('data-wf-in', false); return clear()}
  dark = WF.isDark(e); for (const c of L) c.k = c.t;
  aim(drops(L), held && WF.is('glass-bounce') && !WF.calm())}
WF.flag = flag;
const soon = () => {if (!asked) asked = requestAnimationFrame(look)};

WF.parts = {
  'glass-select': signal => {
    on = true;
    const o = {signal, capture: true, passive: true}, css = new CSSStyleSheet();
    /* text boxes this cannot measure, such as passwords, keep a soft grey highlight */
    css.replaceSync('html:not([data-wf-plain]) ::selection{background:transparent!important;color:currentColor!important}html:not([data-wf-plain]) :is(input,textarea)::selection{background:rgba(125,125,125,.34)!important}html[data-wf-field] :is(input,textarea)::selection,:host-context(html[data-wf-field]) :is(input,textarea)::selection,:host-context(html[data-wf-in]) ::selection{background:transparent!important;color:currentColor!important}');
    WF.glassSheet = css;
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, css];
    document.addEventListener('selectionchange', soon, o); addEventListener('scroll', () => gel.firstChild && soon(), o); addEventListener('resize', soon, o); for (const x of ['select', 'focusin', 'focusout', 'input']) document.addEventListener(x, soon, o);
    addEventListener('pointerdown', e => {held = true; press = {t: performance.now(), had: !e.button && !!gel.firstChild}; for (const n of e.composedPath()) if (n instanceof ShadowRoot) WF.roots.add(n)}, o); for (const x of ['pointerup', 'pointercancel', 'dragend', 'blur']) addEventListener(x, () => held = false, o);
    /* pressing on the highlight itself only lets go of it on release */
    addEventListener('pointerup', () => {if (press.had) press.t = performance.now()}, o);
    if (WF.docs) {
      /* under Docs' own menus, and above its page */
      host.style.setProperty('z-index', '23', 'important');
      const mark = () => document.documentElement?.setAttribute('data-wf-docs', ''); mark(); document.addEventListener('DOMContentLoaded', mark, {signal});
      signal.addEventListener('abort', () => document.documentElement.removeAttribute('data-wf-docs'));
      document.dispatchEvent(new CustomEvent('wf-ask'))}
    /* pages that shift while text is selected */
    const t = setInterval(() => {if (gel.firstChild && !held && !ticking && !document.hidden) soon()}, 400);
    signal.addEventListener('abort', () => {on = false; WF.glassSheet = null; clearInterval(t); clear(); plain(false); flag('data-wf-field', false); flag('data-wf-in', false); document.adoptedStyleSheets = document.adoptedStyleSheets.filter(x => x != css)});
    WF.redraw = () => {for (const e of gel.children) {e.key = ''; e.firstChild.lens = 0} soon()};
    soon()}
};
}
