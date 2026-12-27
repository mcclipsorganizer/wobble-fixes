/* The switchboard: turns fixes on and off as the popup changes them, without a reload. */
{
const top_ = self == top, running = new Map();
let state = WF.read(null);
const site = () => {try {const a = location.ancestorOrigins; return new URL(a.length ? a[a.length - 1] : location.href).hostname || 'files'} catch {return location.hostname}};
const here = site(), awake = () => !state.sites.includes(here);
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
  WF.redraw?.()}
const get = () => chrome.storage.sync.get('wf').then(s => {state = WF.read(s.wf); apply()}).catch(() => apply());
get();
chrome.storage.onChanged.addListener((c, area) => {if (area == 'sync' && c.wf) {state = WF.read(c.wf.newValue); apply()}});
/* some sites swap out every style sheet as they load */
document.addEventListener('DOMContentLoaded', keepSheets); addEventListener('load', keepSheets); setInterval(() => document.hidden || keepSheets(), 3000);
chrome.runtime.onMessage.addListener((m, from, reply) => {if (m == 'here?' && top_) reply({site: here, docs: WF.docs})});
}
