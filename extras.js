/* The scripted fixes. Each gets a signal: when it is switched off, everything it added goes away. */
{
const {el, sv, parts, root} = WF;
const css = (e, o) => {for (const k in o) e.style.setProperty(k, o[k])};
const words = t => (t.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
const say = n => n.toLocaleString() + (n == 1 ? ' word' : ' words');
const SPRING = [{scale: '1'}, {scale: '1.1 .84', offset: .18}, {scale: '.95 1.07', offset: .42}, {scale: '1.025 .98', offset: .66}, {scale: '1'}];
/* Google Docs listens to keys in a hidden box, and fills in the selected text when that box is asked to copy.
   The request below is answered into a scratch pad of its own: the clipboard is not touched. */
const docBox = () => {try {return document.querySelector('.docs-texteventtarget-iframe')?.contentDocument} catch {return null}};
let mute = false;
const docText = () => {
  const e = docBox()?.querySelector('[contenteditable=true]'); if (!e || mute) return '';
  const pad = new DataTransfer(); e.dispatchEvent(new ClipboardEvent('copy', {bubbles: true, cancelable: true, clipboardData: pad}));
  const t = pad.getData('text/plain'); if (!t) mute = true; /* copying is not allowed in this document: do not ask again */
  return t};
const wipe = (signal, ...es) => signal.addEventListener('abort', () => es.forEach(e => e.remove()));
const ready = (signal, f) => {document.readyState == 'loading' ? document.addEventListener('DOMContentLoaded', f, {signal}) : f(); addEventListener('load', f, {signal})};

parts['select-count'] = signal => {
  const b = el('div', {class: 'bub', css: 'padding:7px 13px;display:none'}); let t;
  const put = (n, x, y, above) => {b.textContent = say(n); b.style.display = 'block'; const h = b.offsetHeight, low = y + 14 + h > innerHeight || above != null; css(b, {left: Math.max(8, Math.min(x - b.offsetWidth / 2, innerWidth - b.offsetWidth - 12)) + 'px', top: Math.max(6, low ? (above ?? y - 30) - h - 12 : y + 14) + 'px'})};
  const go = () => {
    const f = WF.field();
    if (f) {
      const L = WF.fieldLines(f), n = words(f.e.value.slice(f.a, f.b)); if (!n || !L?.length) return b.style.display = 'none';
      WF.add(b, f.e); const o = WF.host.getBoundingClientRect(), r = L.at(-1); return put(n, r.r + o.left, r.b + o.top, f.e.tagName == 'TEXTAREA' || !L[0] ? L[0].t + o.top : null)}
    if (WF.docs && getSelection().isCollapsed) {
      const L = WF.docLines(), n = L.length ? words(docText()) : 0; if (!n) return b.style.display = 'none';
      WF.add(b); const o = WF.host.getBoundingClientRect(), r = L.at(-1); return put(n, r.r + o.left, r.b + o.top)}
    const s = getSelection(), n = s.isCollapsed || !s.rangeCount ? 0 : words(s.toString()); if (!n) return b.style.display = 'none';
    const rs = s.getRangeAt(0).getClientRects(), r = [...rs].reverse().find(r => r.width > 1 && r.bottom < innerHeight && r.top > 0); if (!r) return b.style.display = 'none';
    WF.add(b, s.anchorNode); b.textContent = say(n); b.style.display = 'block';
    const y = r.bottom + 14 + b.offsetHeight > innerHeight ? r.top - b.offsetHeight - 14 : r.bottom + 14;
    css(b, {left: Math.max(8, Math.min(r.right - b.offsetWidth / 2, innerWidth - b.offsetWidth - 12)) + 'px', top: y + 'px'})};
  const soon = () => {clearTimeout(t); t = setTimeout(go, WF.docs ? 260 : 90)};
  for (const x of ['selectionchange', 'select', 'focusout', 'wf-lines']) document.addEventListener(x, soon, {signal, capture: true}); addEventListener('scroll', () => {b.style.display = 'none'; soon()}, {signal, capture: true, passive: true}); wipe(signal, b)};

/* a link that is drawn as a button: a small block with a fill or an edge */
const pressy = a => {if (a.tagName != 'A') return false; const s = getComputedStyle(a); return s.display != 'inline' && parseFloat(s.paddingLeft) > 4 && a.offsetHeight < 80 && a.offsetWidth < 420 && (!/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || s.backgroundImage != 'none' || parseFloat(s.borderTopWidth) > 0)};
parts['bounce-click'] = signal => {const go = e => {
  /* on the press, so that it shows even when the button leads to another page; the keyboard only sends a click */
  if (WF.calm() || (e.type == 'click' ? e.detail : e.button)) return;
  const b = e.composedPath().find(n => n.nodeType == 1 && (pressy(n) || n.matches('button,[role=button],[role=menuitem],[role=tab],[role=listbox],input[type=button],input[type=submit],input[type=reset],summary,input[type=checkbox],input[type=radio]')));
  if (b && b.offsetWidth < 520 && b.offsetHeight < 160) b.animate(SPRING, {duration: 520, easing: 'ease-out'})};
  for (const x of ['pointerdown', 'click']) document.addEventListener(x, go, {signal, capture: true, passive: true})};

/* the typing line. It jumps straight to each new letter and only wobbles when a click puts it somewhere */
parts['glass-caret'] = signal => {
  const o = {signal, capture: true, passive: true}, WOBBLE = {duration: 460, easing: 'ease-out'}, JELLY = [{scale: '1'}, {scale: '2.1 .72', offset: .2}, {scale: '.8 1.16', offset: .45}, {scale: '1.2 .95', offset: .7}, {scale: '1'}];
  let clicked = -1e9;
  if (WF.docs) {
    /* Google Docs has a line of its own, which the style sheet turns to glass */
    addEventListener('pointerup', e => {if (!e.button && !WF.calm()) setTimeout(() => document.querySelectorAll('.kix-cursor:has(.kix-cursor-name:empty) .kix-cursor-caret').forEach(c => c.offsetHeight && c.animate(JELLY, WOBBLE)), 40)}, o); return}
  const c = el('div', {css: `position:absolute;width:5px;border-radius:3px;display:none;pointer-events:none;${WF.line}`}), clear = new WeakMap();
  let was = '', blink, asked = 0, box = null;
  const hide = () => {if (was) {c.style.display = 'none'; was = ''; blink?.cancel()} WF.flag('data-wf-caret', false)};
  const find = () => {
    let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; if (!e || !document.hasFocus()) return box = null;
    const area = e.tagName == 'TEXTAREA' || (e.tagName == 'INPUT' && /^(text|search|url|tel)$/.test(e.type)); if (area ? e.readOnly || e.disabled : !e.isContentEditable) return box = null;
    if (e != box) {
      /* editors that hide the browser's line and draw their own are left alone */
      box = e; WF.flag('data-wf-caret', false); const s = getComputedStyle(e), m = s.caretColor.match(/[\d.]+/g); clear.set(e, (m?.length == 4 && +m[3] < .1))}
    return clear.get(e) || e.offsetWidth < 12 || e.offsetHeight < 8 || +getComputedStyle(e).opacity < .1 ? null : {e, area}};
  const draw = () => {
    asked = 0; const f = find(); if (!f) return hide();
    if (f.area ? f.e.selectionStart != f.e.selectionEnd : !getSelection().isCollapsed) return hide();
    const p = f.area ? WF.fieldCaret(f.e) : WF.textCaret(f.e); if (!p) return hide();
    if (p.off) {c.style.display = 'none'; was = 'off'; return}
    if (!c.isConnected || !c.parentNode.host?.isConnected) WF.add(c, f.e); else WF.stage(f.e);
    const h = WF.host.getBoundingClientRect(), now = [p.x - h.left, p.t - h.top, p.b - p.t].map(v => v.toFixed(1)).join();
    WF.flag('data-wf-caret', true); if (now == was) return; was = now;
    const dark = WF.isDark(f.e);
    css(c, {display: 'block', left: p.x - h.left - 2.25 + 'px', top: p.t - h.top - 1 + 'px', height: p.b - p.t + 2 + 'px', 'box-shadow': dark ? 'inset 0 0 0 1px rgba(235,235,235,.95),0 0 4px rgba(255,255,255,.45)' : 'inset 0 0 0 1px rgba(70,70,70,.85),0 1px 3px rgba(0,0,0,.4)'});
    blink?.cancel(); if (WF.calm()) return;
    blink = c.animate([{opacity: 1}, {opacity: 1, offset: .5}, {opacity: .08, offset: .62}, {opacity: .08, offset: .88}, {opacity: 1}], {duration: 1100, delay: 500, iterations: Infinity});
    if (performance.now() - clicked < 250) {clicked = -1e9; c.animate(JELLY, WOBBLE)}};
  const soon = () => {if (!asked) asked = requestAnimationFrame(draw)};
  for (const x of ['selectionchange', 'input', 'focusin', 'focusout', 'select']) document.addEventListener(x, soon, o);
  for (const x of ['scroll', 'resize', 'focus', 'blur']) addEventListener(x, soon, o);
  addEventListener('pointerdown', e => {if (!e.button) {clicked = performance.now(); soon()}}, o);
  /* pages that move while the line stands still */
  const t = setInterval(() => {if (was && !document.hidden) soon()}, 300);
  signal.addEventListener('abort', () => {clearInterval(t); cancelAnimationFrame(asked); hide(); c.remove()}); soon()};

/* text boxes grow with their text, but never get narrower or shorter than the site made them */
parts['grow-fields'] = signal => {
  const had = new Map();
  const fit = e => {
    const t = e.composedPath()[0]; if (t?.tagName != 'TEXTAREA' || had.has(t) || !t.offsetWidth) return;
    const s = getComputedStyle(t), tall = Math.max(t.offsetHeight, innerHeight * .65); had.set(t, t.getAttribute('style'));
    for (const [k, v] of Object.entries({'min-width': s.width, 'max-width': '100%', 'min-height': s.height, 'max-height': tall + 'px', height: 'auto', 'field-sizing': 'content'})) t.style.setProperty(k, v, 'important')};
  for (const x of ['focusin', 'input']) document.addEventListener(x, fit, {signal, capture: true});
  signal.addEventListener('abort', () => {for (const [t, s] of had) s == null ? t.removeAttribute('style') : t.setAttribute('style', s)})};

const over = el('wobble-fixes', {'aria-hidden': 'true', css: 'all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none'}), glass = over.attachShadow({mode: 'closed'});
WF.over = over;
parts['click-drop'] = signal => addEventListener('pointerdown', e => {
  if (WF.calm() || e.button) return;
  const d = el('div', {css: `position:fixed;left:${e.clientX - 34}px;top:${e.clientY - 34}px;width:68px;height:68px;border-radius:50%;backdrop-filter:blur(1.5px) brightness(1.06);box-shadow:inset 0 2px 3px rgba(255,255,255,.95),inset 0 -2px 4px rgba(255,255,255,.6),inset 0 0 12px rgba(0,0,0,.18),0 0 0 1px rgba(110,110,110,.35),0 6px 16px -4px rgba(0,0,0,.3)`});
  /* in Google Docs the main layer sits under the toolbar, so drops get one of their own */
  if (WF.docs) {if (!over.isConnected) document.documentElement.append(over); glass.append(d)} else WF.add(d, e.target);
  d.animate([{scale: '.1', opacity: 1}, {scale: '1.1', opacity: .9, offset: .5}, {scale: '1.35', opacity: 0}], {duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)'}).finished.finally(() => d.remove()).catch(() => {})}, {signal, capture: true, passive: true});

/* the jelly word count from Wobble writer, for any big text box */
parts['type-bubble'] = signal => {
  const cup = el('canvas', {css: 'position:absolute;inset:0;width:100%;height:100%;border-radius:inherit'}), num = el('span', {css: 'position:relative'}), b = el('div', {class: 'bub', css: 'display:none;place-items:center;height:46px;padding:0 20px;font-size:15px;transform-origin:50% 100%;font-variant-numeric:tabular-nums'}, [cup, num]);
  const g = cup.getContext('2d'), N = 32, H = new Float32Array(N), V = new Float32Array(N), STEPS = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
  let box = null, was = 0, level = 0, flow = 0, want = 0, j = 0, jv = 0, l = 0, lv = 0, fizz = [], tick = 0, at = 0, t = 0;
  const text = e => 'value' in e ? e.value : e.innerText, big = e => e?.matches?.('textarea') || (e?.isContentEditable && e.offsetHeight > 34);
  const place = () => {if (WF.docs && !box) return css(b, {left: (innerWidth - b.offsetWidth) / 2 + 'px', top: innerHeight - 70 + 'px'}); if (!box) return; const r = box.getBoundingClientRect(); if (!box.isConnected || r.bottom < 0 || r.top > innerHeight) return b.style.visibility = 'hidden'; css(b, {visibility: 'visible', left: Math.max(8, Math.min(r.right, innerWidth) - b.offsetWidth - 14) + 'px', top: Math.min(innerHeight - 56, r.bottom + 8) + 'px'})};
  const draw = () => {
    const w = cup.clientWidth, h = cup.clientHeight, z = Math.min(3, devicePixelRatio || 1); if (!w) return;
    if (cup.width != Math.round(w * z) || cup.height != Math.round(h * z)) {cup.width = Math.round(w * z); cup.height = Math.round(h * z)}
    g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, w, h); if (level < .002) return;
    const top = i => Math.max(-2, h * (1 - level)) + H[i], X = i => i / (N - 1) * w, edge = () => {g.beginPath(); g.moveTo(0, top(0)); for (let i = 1; i < N; i++) g.quadraticCurveTo(X(i - 1), top(i - 1), (X(i - 1) + X(i)) / 2, (top(i - 1) + top(i)) / 2); g.lineTo(w, top(N - 1))};
    g.globalAlpha = .32; g.fillStyle = WF.accent; edge(); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.globalAlpha = .75; g.strokeStyle = WF.accent; g.lineWidth = 1.5; edge(); g.stroke();
    for (const f of fizz) {g.beginPath(); g.arc(f.x * w, f.y * h, f.r, 0, 7); g.globalAlpha = .6; g.fillStyle = '#fff'; g.fill()} g.globalAlpha = 1};
  const step = now => {
    const dt = 1 / 120; let left = Math.max(dt, Math.min(.05, (now - at) / 1000)); at = now;
    for (; left >= dt * .5; left -= dt) {
      flow += ((want - level) * 90 - flow * 9) * dt; level += flow * dt; jv += (-j * 300 - jv * 8.5) * dt; j += jv * dt; lv += (-l * 210 - lv * 7) * dt; l += lv * dt;
      for (let i = 0; i < N; i++) {const c = i / (N - 1) * 2 - 1; V[i] += ((H[Math.max(0, i - 1)] + H[Math.min(N - 1, i + 1)] - 2 * H[i]) * 1000 - H[i] * 70 - V[i] * 2.8 - jv * 280 * (Math.abs(c) * 2 - 1) - lv * 450 * c) * dt}
      for (let i = 0; i < N; i++) H[i] += V[i] * dt;
      fizz = fizz.filter(f => (f.y -= f.v * dt) > 1 - level)}
    let e = 0; for (let i = 0; i < N; i++) e = Math.max(e, Math.abs(H[i]), Math.abs(V[i]) * .08);
    const busy = fizz.length || e > .12 || Math.abs(want - level) > .002 || Math.abs(flow) > .004 || Math.abs(j) > .003 || Math.abs(jv) > .05 || Math.abs(l) > .003 || Math.abs(lv) > .05;
    if (!busy) {H.fill(0); V.fill(0); level = want; flow = j = jv = l = lv = 0}
    b.style.transform = busy ? `skewX(${l * 60}deg) scale(${1 + j},${1 - j * 1.25})` : ''; tick = busy ? requestAnimationFrame(step) : 0; draw()};
  const count = splash => {
    t = 0; if (!box && !WF.docs) return; const n = box ? words(text(box)) : typed(), goal = STEPS.find(s => s >= n) || Math.ceil(n / 1e4) * 1e4;
    b.style.display = n ? 'grid' : 'none'; if (!n) {was = 0; level = want = 0; return} num.textContent = say(n) + (box ? '' : ' typed'); place(); want = .07 + .93 * n / goal;
    if (splash && n > was && !WF.calm()) {jv = Math.min(7, jv + 4.5); lv += (Math.random() < .5 ? -1 : 1) * 1.5; const x = .15 + Math.random() * .7; for (let i = 0; i < 4; i++) fizz.push({x: x + (Math.random() - .5) * .2, y: 1, r: 1 + Math.random() * 2, v: .45 + Math.random() * .6})}
    was = n; if (WF.calm()) {level = want; return draw()} if (!tick) {at = performance.now(); tick = requestAnimationFrame(step)}};
  /* Google Docs: only the length of each word typed since the page opened is kept, never the letters */
  let sizes = [0]; const typed = () => sizes.filter(Boolean).length;
  const key = e => {
    if (e.metaKey || e.ctrlKey || e.altKey && e.key == 'Backspace') return;
    if (e.key == 'Backspace') {if (sizes.at(-1)) sizes[sizes.length - 1]--; else if (sizes.length > 1) sizes.pop(); else return}
    else if (e.key == 'Enter' || e.key == 'Tab' || (e.key.length == 1 && !/[\p{L}\p{N}'’\-]/u.test(e.key))) {if (sizes.at(-1)) sizes.push(0)}
    else if (e.key.length == 1) sizes[sizes.length - 1]++; else return;
    WF.add(b); if (!t) t = setTimeout(count, 90, true)};
  if (WF.docs) {let at; const find = () => {const d = docBox(); if (d && d != at) {at = d; d.addEventListener('keydown', key, {signal, capture: true, passive: true})}}; find(); const i = setInterval(find, 1500); signal.addEventListener('abort', () => clearInterval(i))}
  const enter = e => {const n = e.composedPath?.()[0] || e.target, x = n?.closest?.('textarea') || (n?.isContentEditable ? n.closest('[contenteditable]:not([contenteditable=false])') : null); if (!big(x)) return; box = x; was = words(text(x)); WF.add(b, x); count(false)};
  document.addEventListener('focusin', enter, {signal}); document.addEventListener('focusout', () => {box = null; b.style.display = 'none'}, {signal});
  document.addEventListener('input', e => {if (!box) enter(e); if (box && !t) t = setTimeout(count, 90, true)}, {signal, capture: true});
  addEventListener('scroll', place, {signal, capture: true, passive: true}); addEventListener('resize', place, {signal});
  if (document.activeElement) enter({target: document.activeElement});
  signal.addEventListener('abort', () => {cancelAnimationFrame(tick); clearTimeout(t); b.remove()})};

/* the thing that scrolls: usually the page, but apps such as Google Docs scroll a pane inside it */
let pane = null;
const scroller = () => {
  const s = document.scrollingElement || document.documentElement; if (!s || s.scrollHeight - s.clientHeight > 200) return s;
  if (WF.docs && !pane?.isConnected) pane = document.querySelector('.kix-appview-editor');
  return pane?.isConnected ? pane : s};
const seen = e => {const t = e.target; if (t.nodeType == 1 && t.clientWidth * t.clientHeight > innerWidth * innerHeight * .5) pane = t};
const far = () => {const s = scroller(); return s ? [s.scrollTop, s.scrollHeight - s.clientHeight] : [0, 0]};
parts['read-bar'] = signal => {
  const f = el('div', {css: `height:100%;width:100%;transform-origin:0 50%;border-radius:0 4px 4px 0;background:linear-gradient(rgba(255,255,255,.7),rgba(255,255,255,0) 55%,rgba(255,255,255,.3)),${WF.accent}`}), b = el('div', {css: 'position:fixed;left:0;top:0;width:100vw;height:6px'}, [f]);
  const go = () => {WF.add(b); const [y, m] = far(); b.style.display = m > 200 ? 'block' : 'none'; f.style.transform = `scaleX(${m ? Math.min(1, y / m) : 0})`};
  ready(signal, go); addEventListener('scroll', e => {seen(e); go()}, {signal, passive: true, capture: true}); addEventListener('resize', go, {signal}); wipe(signal, b)};
parts['to-top'] = signal => {
  const b = el('button', {class: 'bub', 'aria-label': 'Back to top', css: 'right:22px;bottom:22px;width:50px;height:50px;border:0;border-radius:50%;display:none;place-items:center;cursor:pointer;pointer-events:auto'}, [sv('svg', {width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, [sv('path', {d: 'M12 20V5M5 12l7-7 7 7'})])]);
  const go = () => {const show = far()[0] > innerHeight * 1.2; if (show == (b.style.display == 'grid')) return; WF.add(b); b.style.display = show ? 'grid' : 'none'; if (show && !WF.calm()) b.animate([{scale: '.4', opacity: 0}, {scale: '1.12', opacity: 1, offset: .5}, {scale: '1'}], 380)};
  b.onclick = () => {if (!WF.calm()) b.animate(SPRING, 480); scroller().scrollTo({top: 0, behavior: WF.calm() ? 'auto' : 'smooth'})};
  ready(signal, go); addEventListener('scroll', e => {seen(e); go()}, {signal, passive: true, capture: true}); wipe(signal, b)};

/* bars stuck to the top: wide, short, and fixed or sticky */
const barWatch = (signal, take, give) => {
  const got = new Map(); let t = 0;
  const go = () => {t = 0; for (const x of [.08, .5, .92]) for (const y of [6, 40]) for (const n of document.elementsFromPoint(innerWidth * x, y)) for (let e = n; e && e != document.body && e != document.documentElement; e = e.parentElement) {
    if (got.has(e) || e == WF.host) continue; const s = getComputedStyle(e); if (s.position != 'fixed' && s.position != 'sticky') continue;
    const r = e.getBoundingClientRect(); if (r.top > 60 || r.height < 24 || r.height > 170 || r.width < innerWidth * .6) continue; got.set(e, e.getAttribute('style')); take(e, s)}};
  const soon = () => {if (!t) t = setTimeout(go, 200)};
  ready(signal, go); addEventListener('scroll', soon, {signal, passive: true});
  signal.addEventListener('abort', () => {clearTimeout(t); for (const [e, s] of got) s == null ? e.removeAttribute('style') : e.style.cssText = s})};
parts['glass-bars'] = signal => barWatch(signal, (e, s) => {
  const m = s.backgroundColor.match(/[\d.]+/g), solid = m && /^rgb/.test(s.backgroundColor) && (m.length < 4 || +m[3] > .3), c = solid ? m : WF.isDark(e) ? [20, 20, 20] : [255, 255, 255];
  e.style.setProperty('background-color', `rgba(${c[0]},${c[1]},${c[2]},.62)`, 'important'); e.style.setProperty('backdrop-filter', 'blur(14px) saturate(1.7)', 'important'); e.style.setProperty('box-shadow', 'inset 0 -1.5px 1px rgba(255,255,255,.5),0 8px 24px -14px rgba(0,0,0,.45)', 'important')});
parts['free-bars'] = signal => barWatch(signal, (e, s) => e.style.setProperty('position', s.position == 'fixed' ? 'absolute' : 'relative', 'important'));

parts['zoom-pics'] = signal => {
  let big = null; const shut = () => {big?.remove(); big = null};
  document.addEventListener('dblclick', e => {
    const i = e.target; if (i?.tagName != 'IMG' || i.naturalWidth < 60) return; shut(); getSelection().removeAllRanges();
    const p = el('img', {src: i.currentSrc || i.src, alt: i.alt || '', css: 'max-width:92vw;max-height:90vh;min-width:min(60vw,480px);object-fit:contain;border-radius:22px;box-shadow:0 0 0 1px rgba(255,255,255,.6),0 30px 80px rgba(0,0,0,.5)'});
    big = el('div', {css: 'position:fixed;inset:0;display:grid;place-items:center;pointer-events:auto;cursor:zoom-out;background:rgba(20,20,20,.35);backdrop-filter:blur(18px) saturate(1.5)'}, [p]); big.onclick = shut; WF.add(big, i);
    if (!WF.calm()) {big.animate([{opacity: 0}, {opacity: 1}], 160); p.animate([{scale: '.7'}, {scale: '1.04', offset: .5}, {scale: '1'}], {duration: 420, easing: 'ease-out'})}}, {signal, capture: true});
  addEventListener('keydown', e => {if (big && e.key == 'Escape') {e.stopImmediatePropagation(); shut()}}, {signal, capture: true}); signal.addEventListener('abort', shut)};

parts.dark = signal => {
  const h = document.documentElement;
  if (self != top) {h.setAttribute('data-wf-frame', ''); signal.addEventListener('abort', () => h.removeAttribute('data-wf-frame')); return}
  const lit = c => {const m = c.match(/[\d.]+/g); return !m || !/^rgb/.test(c) || (m.length > 3 && +m[3] < .5) ? null : m[0] * .3 + m[1] * .59 + m[2] * .11};
  const go = () => {if (!document.body) return; const had = h.hasAttribute('data-wf-dark'); h.removeAttribute('data-wf-dark'); const v = lit(getComputedStyle(document.body).backgroundColor) ?? lit(getComputedStyle(h).backgroundColor) ?? (/\bdark\b/.test(getComputedStyle(h).colorScheme) && !/light/.test(getComputedStyle(h).colorScheme) ? 0 : 255); if (v > 110) h.setAttribute('data-wf-dark', ''); if (had != h.hasAttribute('data-wf-dark')) WF.redraw?.()};
  h.setAttribute('data-wf-dark', ''); ready(signal, go); const t = setTimeout(go, 2500); signal.addEventListener('abort', () => {clearTimeout(t); h.removeAttribute('data-wf-dark')})};
parts.warm = signal => {const b = el('div', {css: 'position:fixed;inset:0;background:rgba(255,140,30,.15)'}); ready(signal, () => b.isConnected || (WF.stage(), root.prepend(b))); wipe(signal, b)};

parts.ruler = signal => {
  const b = el('div', {css: 'position:fixed;left:-20px;right:-20px;height:104px;display:none;border-radius:26px;box-shadow:0 0 0 100vmax rgba(0,0,0,.2),inset 0 2px 1px rgba(255,255,255,.95),inset 0 -2px 1px rgba(255,255,255,.7),inset 0 0 0 1px rgba(110,110,110,.4),inset 0 0 16px rgba(0,0,0,.1)'});
  addEventListener('pointermove', e => {if (!b.isConnected) WF.stage(), root.prepend(b); css(b, {display: 'block', top: e.clientY - 52 + 'px'})}, {signal, passive: true, capture: true});
  document.addEventListener('mouseleave', () => b.style.display = 'none', {signal}); wipe(signal, b)};

parts['no-autoplay'] = signal => {
  let touched = -1e9; for (const x of ['pointerdown', 'keydown']) addEventListener(x, () => touched = performance.now(), {signal, capture: true, passive: true});
  const stop = m => {if (performance.now() - touched > 1500) m.pause()};
  document.addEventListener('play', e => stop(e.target), {signal, capture: true}); document.addEventListener('playing', e => {if (!e.target.wfOk) stop(e.target)}, {signal, capture: true});
  /* once somebody has started a video themselves it may carry on, for example after buffering */
  document.addEventListener('play', e => {if (performance.now() - touched <= 1500) e.target.wfOk = true}, {signal, capture: true});
  document.querySelectorAll('video,audio').forEach(m => m.paused || stop(m))};
parts['allow-copy'] = signal => {for (const x of ['copy', 'cut', 'contextmenu', 'selectstart']) addEventListener(x, e => {e.stopImmediatePropagation(); if (x == 'contextmenu') WF.menu?.(e)}, {signal, capture: true})};
}
