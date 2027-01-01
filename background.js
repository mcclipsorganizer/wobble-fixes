/* Right after an install or an update, start the fixes in the tabs that are already open. */
const FILES = ['fixes.js', 'glass.js', 'extras.js', 'menu.js', 'content.js'];
/* 1.1.0 and older cannot hand a page over to a newer copy: those tabs need a reload */
const old = () => document.adoptedStyleSheets.some(s => {try {return /data-wf-plain/.test(s.cssRules[0]?.cssText) && !/data-wf-field/.test([...s.cssRules].map(r => r.cssText).join())} catch {return false}});
chrome.runtime.onInstalled.addListener(async () => {
  for (const t of await chrome.tabs.query({url: ['http://*/*', 'https://*/*', 'file:///*']})) {
    if (t.discarded) continue;
    const target = {tabId: t.id};
    try {
      const [r] = await chrome.scripting.executeScript({target, func: old}); if (r?.result) continue;
      if (/^https:\/\/docs\.google\.com\/document\//.test(t.url)) await chrome.scripting.executeScript({target, files: ['docs.js'], world: 'MAIN'});
      await chrome.scripting.executeScript({target: {...target, allFrames: true}, files: FILES});
    } catch {/* a page that extensions may not touch */}}});

/* What the right-click menu cannot do from inside a page */
const jobs = {
  open: ({url}, tab) => {if (!/^(https?|file):/.test(url)) throw new Error('address'); return chrome.tabs.create({url, active: false, index: tab.index + 1, openerTabId: tab.id, windowId: tab.windowId})},
  search: ({text}) => chrome.search.query({text, disposition: 'NEW_TAB'}),
  back: (m, tab) => chrome.tabs.goBack(tab.id), forward: (m, tab) => chrome.tabs.goForward(tab.id), reload: (m, tab) => chrome.tabs.reload(tab.id),
  picture: async ({url}) => {
    const r = await fetch(url, {credentials: 'include'}), type = r.headers.get('content-type') || ''; if (!r.ok || !/^image\//.test(type)) throw new Error('picture');
    const b = new Uint8Array(await r.arrayBuffer()); if (b.length > 3e7) throw new Error('size');
    let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return {type, data: btoa(s)}}};
chrome.runtime.onMessage.addListener((m, from, reply) => {
  const job = Object.hasOwn(jobs, m?.wf ?? '') && jobs[m.wf]; if (!job || !from.tab) return;
  Promise.resolve().then(() => job(m, from.tab)).then(r => reply(m.wf == 'picture' ? r : {}), e => reply({error: String(e?.message || e)})); return true});
