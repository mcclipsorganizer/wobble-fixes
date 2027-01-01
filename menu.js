/* The right-click menu, as clear glass with a bubble for each choice. Shift + right-click still opens the browser's own.
   Sites that have a menu of their own, such as Google Docs, keep theirs. */
{
const {el, sv, parts, root, host} = WF;
const css = new CSSStyleSheet();
css.replaceSync(`
.veil{position:fixed;inset:0;pointer-events:auto}
.menu{position:fixed;display:grid;gap:5px;padding:8px;width:max-content;max-width:290px;pointer-events:auto;cursor:default;user-select:none;-webkit-user-select:none;font:500 14px/1 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;color:#141414}
.menu.dark{color:#fff}
.menu>.pane{position:absolute;inset:0;border-radius:26px;background:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
.menu>.rim{position:absolute;inset:0;border-radius:26px;pointer-events:none;box-shadow:inset 0 2px 1.5px rgba(255,255,255,.95),inset 0 -1.5px 1.5px rgba(255,255,255,.7),inset 0 0 0 1px rgba(255,255,255,.35),inset 0 0 14px rgba(0,0,0,.1),0 0 0 1px rgba(90,90,90,.35),0 14px 34px -10px rgba(0,0,0,.45)}
.menu.dark>.rim{box-shadow:inset 0 1.5px 1px rgba(255,255,255,.6),inset 0 -1.5px 1.5px rgba(255,255,255,.3),inset 0 0 14px rgba(255,255,255,.08),0 0 0 1px rgba(255,255,255,.28),0 14px 34px -10px #000}
.row{display:flex;gap:5px;position:relative}
.menu button{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:10px;height:36px;padding:0 17px 0 13px;border-radius:18px;white-space:nowrap;background:rgba(255,255,255,.58);-webkit-backdrop-filter:blur(9px) saturate(1.5);backdrop-filter:blur(9px) saturate(1.5);box-shadow:inset 0 1.5px 1px rgba(255,255,255,.95),inset 0 -1px 1.5px rgba(255,255,255,.8),0 0 0 .75px rgba(0,0,0,.13),0 2px 5px -2px rgba(0,0,0,.25);transition:scale .32s cubic-bezier(.3,2.1,.5,1),background .12s}
.menu.dark button{background:rgba(45,45,45,.55);box-shadow:inset 0 1px 1px rgba(255,255,255,.5),inset 0 -1px 1.5px rgba(255,255,255,.18),0 0 0 .75px rgba(255,255,255,.2),0 2px 5px -2px #000}
.menu button.at{scale:1.035 1.07;background:rgba(255,255,255,.88);z-index:1}.menu.dark button.at{background:rgba(105,105,105,.75)}
.menu .row button{flex:1;justify-content:center;padding:0;min-width:52px}
.menu button span{overflow:hidden;text-overflow:ellipsis;line-height:1.3}.menu svg{flex:none}
@media (prefers-reduced-motion:reduce){.menu button{transition:none}}
`);
root.adoptedStyleSheets = [...root.adoptedStyleSheets, css];

const ART = {
  cut: 'M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  copy: 'M11 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2M5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2',
  paste: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6v4H9z',
  all: 'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 12h8',
  search: 'M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0M20.5 20.5 16 16',
  open: 'M14 4h6v6M20 4 11 13M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  save: 'M12 4v11M7 11l5 5 5-5M5 20h14', print: 'M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z',
  back: 'M19 12H5M11 6l-6 6 6 6', forward: 'M5 12h14M13 6l6 6-6 6', reload: 'M20 11a8 8 0 1 0-.6 4M20 4v7h-7'};
const icon = k => sv('svg', {width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, [sv('path', {d: ART[k]})]);

/* ---- what the choices do */
const ask = m => chrome.runtime.sendMessage(m).then(r => {if (r?.error) throw new Error(r.error); return r});
const run = c => {if (!document.execCommand(c)) throw new Error(c)};
const copyText = async t => {
  try {return await navigator.clipboard.writeText(t)} catch {/* pages without https have no clipboard of their own */}
  const stop = new AbortController(), o = {signal: stop.signal, capture: true}; let done = false;
  addEventListener('beforecopy', e => e.preventDefault(), o);
  addEventListener('copy', e => {e.stopImmediatePropagation(); e.preventDefault(); e.clipboardData.setData('text/plain', t); done = true}, o);
  document.execCommand('copy'); stop.abort(); if (!done) throw new Error('copy')};
/* the picture's own file; pictures from another site can only be fetched by the background part */
const file = async url => {
  if (/^(data|blob):/.test(url)) return (await fetch(url)).blob();
  const r = await ask({wf: 'picture', url}); return new Blob([Uint8Array.from(atob(r.data), c => c.charCodeAt(0))], {type: r.type})};
const png = async (img, url) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), out = () => new Promise((r, j) => c.toBlob(b => b ? r(b) : j(new Error('picture')), 'image/png'));
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  try {g.drawImage(img, 0, 0); return await out()} catch {/* from another site: use its file */}
  const b = await createImageBitmap(await file(url)); c.width = b.width; c.height = b.height; g.drawImage(b, 0, 0); return out()};
const save = async url => {
  const b = await file(url), a = el('a'), kind = (b.type.split('/')[1] || 'png').replace(/\+.*/, '').replace('jpeg', 'jpg');
  let name = ''; try {if (/^http|^file/.test(url)) name = decodeURIComponent(new URL(url).pathname.split('/').pop())} catch {}
  a.href = URL.createObjectURL(b); a.download = /\.\w{2,5}$/.test(name) ? name : (name || 'picture') + '.' + kind; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000)};

/* ---- which choices fit the thing under the pointer */
const TYPED = /^(text|search|url|tel|email|password|number)$/;
const choices = path => {
  const els = path.filter(n => n.nodeType == 1), rows = [];
  const box = els.find(n => n.tagName == 'TEXTAREA' || (n.tagName == 'INPUT' && TYPED.test(n.type)));
  let rich = box ? null : els.find(n => n.isContentEditable); while (rich?.parentElement?.isContentEditable) rich = rich.parentElement;
  const into = box || rich;
  if (into) {
    let now = document.activeElement; while (now?.shadowRoot?.activeElement) now = now.shadowRoot.activeElement;
    if (now != into && !(rich && now && rich.contains(now))) into.focus({preventScroll: true})}
  const f = box && WF.field(), secret = box?.type == 'password', locked = box && (box.readOnly || box.disabled);
  const text = box ? (f && f.e == box ? box.value.slice(f.a, f.b) : '') : getSelection().toString() || WF.picked() || '';
  /* email and number boxes do not say what is selected in them */
  const some = !!text.trim() || (box && !secret && /^(email|number)$/.test(box.type));
  const a = els.find(n => n.tagName == 'A' && n.href), url = a && (typeof a.href == 'string' ? a.href : a.href.baseVal), img = els.find(n => n.tagName == 'IMG' && n.naturalWidth), pic = img && (img.currentSrc || img.src);
  if (!into && url && /^(https?|file):/.test(url)) rows.push(['open', 'Open in new tab', () => ask({wf: 'open', url})]);
  if (!into && url && !/^javascript:/i.test(url)) rows.push(['link', /^mailto:/i.test(url) ? 'Copy email address' : 'Copy link', () => copyText(/^mailto:/i.test(url) ? decodeURIComponent(url.slice(7).split('?')[0]) : url)]);
  if (pic && !into) {
    if (isSecureContext) rows.push(['copy', 'Copy picture', () => navigator.clipboard.write([new ClipboardItem({'image/png': png(img, pic)})])]);
    rows.push(['save', 'Save picture', () => save(pic)]);
    if (/^https?:/.test(pic)) rows.push(['open', 'Open picture', () => ask({wf: 'open', url: pic})])}
  if (into && !locked && some) rows.push(['cut', 'Cut', () => run('cut')]);
  if (some) rows.push(['copy', 'Copy', () => run('copy')]);
  if (into && !locked) rows.push(['paste', 'Paste', () => run('paste')]);
  const words = text.trim().replace(/\s+/g, ' ');
  if (words && !secret) rows.push(['search', `Search “${words.length > 20 ? words.slice(0, 19).trim() + '…' : words}”`, () => ask({wf: 'search', text: words.slice(0, 1000)})]);
  if (into) rows.push(['all', 'Select all', () => run('selectAll')]);
  if (rows.length) return rows;
  rows.push([['back', 'Back', () => ask({wf: 'back'})], ['forward', 'Forward', () => ask({wf: 'forward'})], ['reload', 'Reload', () => ask({wf: 'reload'})]]);
  if (self == top) rows.push(['link', 'Copy page link', () => copyText(location.href)]);
  rows.push(['all', 'Select all', () => run('selectAll')], ['print', 'Print', () => print()]);
  return rows};

/* ---- the menu itself */
let menu = null, veil = null, keys = null, spot = [0, 0], depth = null;
const note = t => {
  const b = el('div', {class: 'bub', css: 'padding:9px 15px'}); b.textContent = t; WF.add(b);
  b.style.left = Math.max(8, Math.min(spot[0], innerWidth - b.offsetWidth - 8)) + 'px'; b.style.top = Math.max(8, Math.min(spot[1], innerHeight - b.offsetHeight - 8)) + 'px'; setTimeout(() => b.remove(), 2600)};
const shut = () => {
  if (!menu) return; const m = menu; menu = null; keys.abort(); veil.remove(); host.setAttribute('aria-hidden', 'true');
  const end = () => {m.remove(); if (!menu && depth != null) {host.style.setProperty('z-index', depth, 'important'); depth = null}};
  if (WF.calm() || !m.isConnected) return end();
  m.style.pointerEvents = 'none'; m.animate([{scale: '1'}, {scale: '1.03', offset: .3}, {scale: '.5', opacity: 0}], {duration: 150, easing: 'ease-in'}).finished.finally(end).catch(() => {})};
/* returns false when there is no room, so that the browser's menu comes up instead */
const open = (x, y, path) => {
  const rows = choices(path), dark = WF.isDark(path.find(n => n.nodeType == 1)), all = [];
  const make = ([k, name, act], bare) => {
    const b = el('button', {role: 'menuitem', ...(bare ? {'aria-label': name, title: name} : {})}, bare ? [icon(k)] : [icon(k), el('span', {}, [name])]);
    b.act = act; b.addEventListener('click', e => e.isTrusted && pick(b)); b.addEventListener('pointermove', () => aim(b)); all.push(b); return b};
  const pane = el('div', {class: 'pane'}), m = el('div', {class: dark ? 'menu dark' : 'menu', role: 'menu'}, [pane, el('div', {class: 'rim'}), ...rows.map(r => Array.isArray(r[0]) ? el('div', {class: 'row'}, r.map(q => make(q, true))) : make(r))]);
  let at = null; const aim = b => {if (at != b) {at?.classList.remove('at'); at = b; b?.classList.add('at')}};
  const pick = async b => {
    if (menu != m) return; let r; try {r = b.act()} catch (e) {r = Promise.reject(e)} /* right away, while the click still counts */
    shut(); try {await r} catch {const n = b.textContent || b.getAttribute('aria-label'); if (!/^(Back|Forward)$/.test(n)) note(n == 'Paste' ? 'Could not paste here. Try the keyboard' : /^Search/.test(n) ? 'Could not search' : `Could not do that here: ${n.toLowerCase()}`)}};
  const v = el('div', {class: 'veil'}); WF.add(v, path[0]); root.append(m);
  const w = m.offsetWidth, h = m.offsetHeight; if (w > innerWidth - 8 || h > innerHeight - 8) {v.remove(); m.remove(); return false}
  const flipX = x + w > innerWidth - 6, flipY = y + h > innerHeight - 6, left = Math.max(4, Math.min(flipX ? x - w : x, innerWidth - w - 4)), top = Math.max(4, Math.min(flipY ? y - h : y, innerHeight - h - 4));
  m.style.left = left + 'px'; m.style.top = top + 'px'; const r = m.getBoundingClientRect(); /* inside a moved pop-up, "fixed" starts elsewhere */
  if (Math.abs(r.left - left) + Math.abs(r.top - top) > 1) {m.style.left = 2 * left - r.left + 'px'; m.style.top = 2 * top - r.top + 'px'}
  m.style.transformOrigin = `${x - left}px ${y - top}px`;
  menu = m; veil = v; spot = [left, top]; host.removeAttribute('aria-hidden');
  if (WF.docs && depth == null) {depth = host.style.zIndex; host.style.setProperty('z-index', '2147483647', 'important')}
  const k = 26, d = `M${k} 0H${w - k}Q${w} 0 ${w} ${k}V${h - k}Q${w} ${h} ${w - k} ${h}H${k}Q0 ${h} 0 ${h - k}V${k}Q0 0 ${k} 0Z`; WF.bend(d, w, h, pane, 'menu', 'blur(1.2px) ');
  if (!WF.calm()) {
    m.animate([{scale: '.35'}, {scale: '1.06 1.03', offset: .45}, {scale: '.98 .99', offset: .72}, {scale: '1'}], {duration: 380, easing: 'ease-out'});
    all.forEach((b, i) => b.animate([{scale: '.6'}, {scale: '1.06', offset: .6}, {scale: '1'}], {duration: 300, delay: 30 + i * 22, fill: 'backwards', easing: 'ease-out'}))}
  /* the text box keeps its focus and its selection while the menu is used, and the page does not hear the clicks */
  for (const e of [m, v]) for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'auxclick', 'dblclick']) e.addEventListener(t, e => {e.stopPropagation(); if (t == 'mousedown') e.preventDefault()});
  m.addEventListener('pointerleave', () => aim(null));
  v.addEventListener('pointerdown', e => {v.gone = !e.button && !e.ctrlKey}); /* a left click is swallowed whole; another right-click opens the menu in its new place */
  v.addEventListener('mousedown', () => v.gone || shut()); v.addEventListener('click', shut); v.addEventListener('pointerup', () => v.gone && setTimeout(() => menu == m && shut(), 0));
  keys = new AbortController(); const o = {signal: keys.signal, capture: true};
  addEventListener('keydown', e => {
    if (/^(Shift|Control|Alt|Meta)$/.test(e.key)) return; const i = all.indexOf(at), n = all.length;
    const to = {ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i < 0 ? n - 1 : i - 1, ArrowLeft: i < 0 ? n - 1 : i - 1, Home: 0, End: n - 1}[e.key];
    if (to != null) aim(all[(to + n) % n]); else if (e.key == 'Enter' || e.key == ' ') {if (at && e.isTrusted) pick(at)} else if (e.key == 'Escape' || e.key == 'Tab') shut(); else return shut();
    e.preventDefault(); e.stopImmediatePropagation()}, o);
  for (const t of ['scroll', 'resize', 'blur', 'pagehide']) addEventListener(t, e => (t != 'blur' || e.target == window) && shut(), o);
  return true};

WF.menu = null;
parts['glass-menu'] = signal => {
  WF.flag('data-wf-menu', WF.docs);
  WF.menu = e => {
    if (!e.isTrusted || e.shiftKey || e.defaultPrevented) return;
    if (e.target == host) return e.preventDefault();
    shut(); const path = e.composedPath(), t = path[0]; if (/^(VIDEO|AUDIO|EMBED|OBJECT)$/.test(t.tagName)) return;
    if (open(e.clientX, e.clientY, path)) e.preventDefault()};
  /* goes last in line on every press, so that a site with its own menu gets to say so first */
  const late = e => WF.menu?.(e), again = () => {removeEventListener('contextmenu', late); addEventListener('contextmenu', late)};
  addEventListener('contextmenu', again, {signal, capture: true});
  signal.addEventListener('abort', () => {shut(); removeEventListener('contextmenu', late); WF.menu = null; WF.flag('data-wf-menu', false)})};
}
