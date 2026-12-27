/* The switchboard: turns fixes on and off as the popup changes them, without a reload. */
{
const top_ = self == top, running = new Map();
let state = WF.read(null);
const site = () => {try {const a = location.ancestorOrigins; return new URL(a.length ? a[a.length - 1] : location.href).hostname || 'files'} catch {return location.hostname}};
const here = site(), awake = () => !state.sites.includes(here);
/* a newer copy of the extension has started in this page: leave it to that one */
document.dispatchEvent(new CustomEvent('wf-bye'));
const gone = new AbortController(), mine = WF;
document.addEventListener('wf-bye', () => {gone.abort(); clearInterval(beat); for (const r of running.values()) r.stop.abort(); for (const r of [document, ...mine.roots]) r.adoptedStyleSheets = r.adoptedStyleSheets.filter(s => !ours.has(s)); running.clear(); mine.host.remove(); mine.over.remove()}, {signal: gone.signal});
const ours = new Set();
/* many sites build their buttons and menus in sealed (shadow) parts, which the page's own style sheets do not reach */
const dress = () => {
  if (!running.size && !ours.size) return;
  const now = [...running.values()].map(r => r.sheet).filter(Boolean); if (WF.glassSheet) now.push(WF.glassSheet); for (const s of now) ours.add(s);
  const seek = p => {for (const e of p.querySelectorAll('*')) if (e.shadowRoot && !WF.roots.has(e.shadowRoot)) {WF.roots.add(e.shadowRoot); seek(e.shadowRoot)}};
  seek(document); for (const r of [...WF.roots]) {
    if (!r.host.isConnected) {WF.roots.delete(r); continue}
    seek(r); const have = r.adoptedStyleSheets, want = [...have.filter(s => !ours.has(s)), ...now];
    if (have.length != want.length || have.some((s, i) => s != want[i])) try {r.adoptedStyleSheets = want} catch {}}};
WF.is = id => awake() && !!state.on[id];
const keepSheets = () => {const have = document.adoptedStyleSheets, gone = [...running.values()].filter(r => r.sheet && !have.includes(r.sheet)).map(r => r.sheet); if (gone.length) document.adoptedStyleSheets = [...have, ...gone]};
function apply() {
  WF.power = state.power;
  for (const f of WF.list) {
    const want = WF.is(f.id) && !(f.top && !top_), r = running.get(f.id);
    if (want && !r) {
      const stop = new AbortController(), now = {stop};
      if (f.css) {now.sheet = new CSSStyleSheet(); now.sheet.replaceSync(f.css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, now.sheet]}
      running.set(f.id, now);
      if (f.js) try {WF.parts[f.id](stop.signal)} catch (e) {console.warn('Wobble fixes:', f.id, e)}
    } else if (!want && r) {r.stop.abort(); if (r.sheet) document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s => s != r.sheet); running.delete(f.id)}}
  dress(); WF.redraw?.()}
const get = () => chrome.storage.sync.get('wf').then(s => {state = WF.read(s.wf); apply()}).catch(() => gone.signal.aborted || apply());
get();
chrome.storage.onChanged.addListener((c, area) => {if (!gone.signal.aborted && area == 'sync' && c.wf) {state = WF.read(c.wf.newValue); apply()}});
/* some sites swap out every style sheet as they load */
const tidy = () => {if (!gone.signal.aborted) {keepSheets(); dress()}};
document.addEventListener('DOMContentLoaded', tidy); addEventListener('load', tidy); const beat = setInterval(() => document.hidden || tidy(), 2000);
chrome.runtime.onMessage.addListener((m, from, reply) => {if (m == 'here?' && top_) reply({site: here, docs: WF.docs, none: Object.keys(WF.needs).filter(id => !(WF.docs && /^(type-bubble|glass-caret)$/.test(id)) && ![document, ...WF.roots].some(r => r.querySelector(WF.needs[id])))})});
}
