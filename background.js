/* Right after an install or an update, start the fixes in the tabs that are already open. */
const FILES = ['fixes.js', 'glass.js', 'extras.js', 'content.js'];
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
