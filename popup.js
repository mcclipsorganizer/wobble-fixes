const $ = i => document.getElementById(i), make = (t, o = {}, ...k) => {const e = Object.assign(document.createElement(t), o); e.append(...k); return e};
let state = WF.read(null), here = '', saveT;
const save = () => {clearTimeout(saveT); saveT = setTimeout(() => chrome.storage.sync.set({wf: state}), 60)};
/* two fixes only do something while the glass highlight is on */
let none = new Map();
const asleep = f => f.part && !state.on[f.part];
function show() {
  const n = WF.list.filter(f => state.on[f.id]).length, off = state.sites.includes(here);
  $('tally').textContent = off ? 'Off on this site' : `${n} of ${WF.list.length} on`;
  for (const f of WF.list) {const b = $('f-' + f.id); b.setAttribute('aria-checked', !!state.on[f.id]); b.setAttribute('aria-disabled', !!asleep(f)); const m = b.querySelector('em'); m.hidden = !none.has(f.id); m.textContent = none.get(f.id) || ''}
  $('site').setAttribute('aria-checked', !off); $('power').value = state.power}
let box;
for (const f of WF.fixes) {
  if (f.group) {box = make('div', {className: 'group'}); $('list').append(make('section', {}, make('h2', {textContent: f.group}), box)); continue}
  const b = make('button', {id: 'f-' + f.id, className: 'fix'}, make('span', {}, make('b', {textContent: f.name}), make('small', {textContent: f.desc}), make('em', {hidden: true})), make('i'));
  b.setAttribute('role', 'switch'); b.onclick = () => {if (asleep(f)) return; state.on[f.id] = !state.on[f.id]; show(); save()}; box.append(b)}
$('list').append(make('p', {id: 'none', hidden: true, textContent: 'No fix matches that.'}));
$('find').oninput = () => {const q = $('find').value.trim().toLowerCase(); let any = false;
  for (const s of document.querySelectorAll('section')) {let n = 0; for (const b of s.querySelectorAll('.fix')) {b.hidden = !(b.textContent + ' ' + s.firstChild.textContent).toLowerCase().includes(q); n += !b.hidden} s.hidden = !n; any ||= n > 0} $('none').hidden = any};
$('reset').onclick = () => {state = {...WF.read(null), sites: state.sites}; show(); save()};
$('power').oninput = e => {state.power = +e.target.value; save()};
$('site').onclick = () => {state.sites = state.sites.includes(here) ? state.sites.filter(s => s != here) : [...state.sites, here]; show(); save()};
addEventListener('pagehide', () => {if (saveT) chrome.storage.sync.set({wf: state})});
(async () => {
  state = WF.read((await chrome.storage.sync.get('wf')).wf); show();
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  try {const r = await chrome.tabs.sendMessage(tab.id, 'here?'); here = r.site; $('where').textContent = here; for (const id of r.none || []) none.set(id, 'Nothing for it on this page'); if (r.docs) {for (const id of WF.notDocs) none.set(id, 'Can’t work in Google Docs'); $('note').hidden = false; $('note').textContent = 'Google Docs paints its page as a picture. The fixes that can’t change it are labelled below.'}}
  catch {$('site').disabled = true; $('where').textContent = 'This page'; $('note').hidden = false; $('note').textContent = /^(https?|file):/.test(tab?.url || '') ? 'Reload this page to start the fixes here.' : 'Browsers do not let extensions change this page. Try it on a normal website.'}
  show()})();
