/* The 43 fixes. css: a style sheet. js: a part in glass.js, extras.js or menu.js. top: only the page itself, not frames in it. on: on from the start. */
var WF = {};
WF.accent = '#d6004f';
{
const GLOSS = 'linear-gradient(rgba(255,255,255,.6),rgba(255,255,255,.05) 48%,rgba(255,255,255,.25))';
const RIM = 'inset 0 1px .5px rgba(255,255,255,.9),inset 0 -1px 1px rgba(255,255,255,.4),inset 0 0 0 .75px rgba(120,120,120,.35),0 2px 5px -1px rgba(0,0,0,.25)';
const TEXT = ':where(p,li,td,dd,dt,blockquote,figcaption,h1,h2,h3,h4,h5,h6)';
const BTN = ':is(button,[role=button],input[type=button],input[type=submit],input[type=reset])';
/* links that sites dress up as buttons */
const LINK = 'a:is([class*=btn i],[class*=button i])';
const PICK = 'input:is([type=checkbox],[type=radio])';
/* the typing line: a thin drop of clear glass, with an edge dark enough to find */
WF.line = 'background:linear-gradient(100deg,rgba(255,255,255,.95),rgba(255,255,255,.3) 60%,rgba(255,255,255,.8));box-shadow:inset 0 0 0 1px rgba(70,70,70,.85),0 1px 3px rgba(0,0,0,.4)';
const CHAT = '#intercom-container,.intercom-lightweight-app,.intercom-launcher,#drift-widget-container,#drift-frame-controller,#launcher[title],iframe#launcher,iframe#webWidget,.crisp-client,#hubspot-messages-iframe-container,#tidio-chat,#fc_frame,#freshworks-container,#chat-widget-container,.zopim,.tawk-min-container,iframe[title="chat widget" i],.widget-visible:has(iframe[title*="chat" i]),#olark-wrapper,.gorgias-chat-key,#gorgias-chat-container,#podium-website-widget,#beacon-container,.fb_dialog';
const COOKIE = '#onetrust-consent-sdk,#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,.qc-cmp2-container,#didomi-host,.fc-consent-root,#usercentrics-root,#usercentrics-cmp-ui,.osano-cm-window,#cookie-law-info-bar,.cc-window,#truste-consent-track,.truste_overlay,.truste_box_overlay,div[id^=sp_message_container],#iubenda-cs-banner,.cky-consent-container,.cky-overlay,#cookiescript_injected,#cookiescript_injected_wrapper,.termly-styles-root,#cmpbox,#cmpbox2,#cookie-banner,#cookie-consent,#cookie-notice,.cookie-banner,.cookie-consent,.cookie-notice';

WF.fixes = [
{group: 'Highlighting'},
{id: 'glass-select', on: 1, js: 1, name: 'Liquid glass highlight', desc: 'Text you select turns into clear glass bubbles'},
{id: 'glass-bounce', on: 1, part: 'glass-select', name: 'Bouncy highlight', desc: 'The bubble springs as you drag'},
{id: 'glass-bend', on: 1, part: 'glass-select', name: 'Bent edges', desc: 'Letters bend at the rim of the bubble'},
{id: 'glass-pop', on: 1, part: 'glass-select', name: 'Highlight pop', desc: 'The bubble bursts into droplets when you click away'},
{id: 'glass-marks', on: 1, name: 'Glossy marked text', desc: 'Text a site has highlighted turns into glass strips',
 css: `mark{border-radius:.55em!important;padding:.08em .3em!important;margin:0 -.1em;-webkit-box-decoration-break:clone;box-decoration-break:clone;background-image:${GLOSS}!important;box-shadow:${RIM}!important}`},
{id: 'glass-links', on: 1, name: 'Glass links', desc: 'A link in text gets a bubble when you point at it',
 css: `${TEXT} a[href]:not(:has(img,svg,video,picture,div)):hover{border-radius:.5em;background-color:rgba(140,140,140,.14)!important;box-shadow:0 0 0 .22em rgba(140,140,140,.14),0 0 0 calc(.22em + 1px) rgba(255,255,255,.75),0 0 0 calc(.22em + 1.75px) rgba(120,120,120,.4),0 .3em .6em rgba(0,0,0,.2)!important;-webkit-box-decoration-break:clone;box-decoration-break:clone}`},
{id: 'select-count', js: 1, name: 'Count what you select', desc: 'Shows the number of words beside the highlight'},

{group: 'Buttons and boxes'},
{id: 'bounce-click', on: 1, js: 1, name: 'Bouncy buttons', desc: 'Buttons spring when you click them'},
{id: 'glass-menu', on: 1, js: 1, name: 'Glass right-click menu', desc: 'Cut, copy, paste and more. Hold Shift for the usual menu',
 css: `html[data-wf-menu] .goog-menu{background:rgba(255,255,255,.66)!important;backdrop-filter:blur(9px) saturate(1.5)!important;border:0!important;border-radius:20px!important;box-shadow:inset 0 2px 1.5px #fff,inset 0 -1.5px 1.5px rgba(255,255,255,.8),0 0 0 1px rgba(90,90,90,.3),0 14px 34px -10px rgba(0,0,0,.45)!important}html[data-wf-menu] .goog-menu .goog-menuitem{border-radius:14px!important;margin-inline:6px!important}html[data-wf-menu] .goog-menu .goog-menuitem-highlight{background:rgba(255,255,255,.9)!important;box-shadow:inset 0 1.5px 1px #fff,0 0 0 .75px rgba(0,0,0,.15),0 2px 5px -2px rgba(0,0,0,.3)!important}`},
{id: 'click-drop', js: 1, name: 'Click droplet', desc: 'A drop of glass ripples out from each click'},
{id: 'round-buttons', name: 'Pill buttons', desc: 'Rounds every button',
 css: `${BTN},${LINK}{border-radius:999px!important}`},
{id: 'glass-focus', on: 1, name: 'Glass outline', desc: 'A clearer ring when you move with the keyboard',
 css: `:focus-visible:not([role=menubar],[role=menu],[role=toolbar],[role=dialog],[role=application],[role=document]){outline:2.5px solid ${WF.accent}!important;outline-offset:3px!important;box-shadow:0 0 0 3px rgba(255,255,255,.85),0 4px 14px rgba(0,0,0,.25)!important}`},
{id: 'glass-checks', name: 'Glass checkboxes', desc: 'Bigger, glossy ticks and dots',
 css: `${PICK}{appearance:none!important;-webkit-appearance:none!important;box-sizing:border-box!important;position:relative;width:20px!important;height:20px!important;min-width:20px;border-radius:7px!important;border:1.75px solid #8a8a8a!important;background:${GLOSS},#ececec!important;vertical-align:-4px;cursor:pointer}
input[type=radio]{border-radius:50%!important}${PICK}:checked{border-color:${WF.accent}!important;background:linear-gradient(rgba(255,255,255,.35),transparent 55%),${WF.accent}!important}
input[type=checkbox]:checked::before{content:"";position:absolute;left:5.5px;top:1.5px;width:5px;height:10px;box-sizing:border-box;border:solid #fff;border-width:0 2.25px 2.25px 0;transform:rotate(42deg)}
input[type=radio]:checked::before{content:"";position:absolute;inset:4.25px;border-radius:50%;background:#fff}${PICK}:disabled{opacity:.5}`},
{id: 'liquid-sliders', on: 1, name: 'Liquid sliders', desc: 'Sliders become glass drops on a track',
 css: `input[type=range]{appearance:none!important;-webkit-appearance:none!important;height:24px;background:transparent!important}
input[type=range]::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:rgba(130,130,130,.32);box-shadow:inset 0 1px 3px rgba(0,0,0,.3)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:22px;margin-top:-6px;border:0;border-radius:11px;background:${GLOSS},#f1f1f1;box-shadow:${RIM},0 3px 8px rgba(0,0,0,.3)}`},
{id: 'liquid-progress', on: 1, name: 'Liquid progress bars', desc: 'Progress bars fill like a glass tube',
 css: `progress{appearance:none!important;-webkit-appearance:none!important;height:16px!important;border:0!important;border-radius:8px!important;overflow:hidden;background:rgba(130,130,130,.25)!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.3)}
progress::-webkit-progress-bar{background:transparent!important;border-radius:8px}progress::-webkit-progress-value{border-radius:8px;background:linear-gradient(rgba(255,255,255,.65),rgba(255,255,255,0) 50%,rgba(255,255,255,.25)),${WF.accent}!important}`},
{id: 'glass-caret', on: 1, js: 1, name: 'Liquid glass typing line', desc: 'The line that shows where you are typing turns to glass',
 css: `html[data-wf-caret] :is(input,textarea,[contenteditable],[contenteditable] *),:host-context(html[data-wf-caret]) :is(input,textarea){caret-color:transparent!important}
.kix-cursor:has(.kix-cursor-name:empty) .kix-cursor-caret{box-sizing:border-box!important;width:5px!important;margin-left:-1.5px!important;border:0!important;border-radius:3px!important;${WF.line.replace(/;|$/g, '!important;')}}`},
{id: 'round-fields', name: 'Rounder text boxes', desc: 'Softens the corners of boxes you type in',
 css: `input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=reset],[type=image],[type=color]),select{border-radius:14px!important}textarea{border-radius:18px!important}:where(input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=reset],[type=image],[type=color]),textarea){padding-inline:12px}`},
{id: 'grow-fields', js: 1, name: 'Growing text boxes', desc: 'Big text boxes get taller as you type'},
{id: 'type-bubble', js: 1, name: 'Liquid word bubble', desc: 'A jelly word count that fills as you write in big boxes'},

{group: 'Scrolling'},
{id: 'glass-scroll', on: 1, name: 'Glass scrollbars', desc: 'Scrollbars become slim glass pills',
 css: `html{scrollbar-color:auto!important;scrollbar-width:auto!important}::-webkit-scrollbar{width:14px;height:14px;background:transparent}::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:transparent}
::-webkit-scrollbar-thumb{border-radius:9px;border:3px solid transparent;background:linear-gradient(90deg,rgba(255,255,255,.55),rgba(255,255,255,0) 55%,rgba(255,255,255,.25)),rgba(125,125,125,.62);background-clip:padding-box}::-webkit-scrollbar-thumb:hover{background-color:rgba(105,105,105,.9)}`},
{id: 'smooth-scroll', name: 'Smooth jumps', desc: 'Links within a page glide instead of jumping',
 css: `@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth!important}}`},
{id: 'read-bar', js: 1, top: 1, name: 'Reading progress', desc: 'A liquid line along the top shows how far you are'},
{id: 'to-top', js: 1, top: 1, name: 'Back to top bubble', desc: 'Appears once you have scrolled down a while'},
{id: 'glass-bars', js: 1, top: 1, name: 'Glass top bars', desc: 'Bars stuck to the top turn see-through'},
{id: 'free-bars', js: 1, top: 1, name: 'Unstick top bars', desc: 'They scroll away with the page instead of following'},

{group: 'Pictures'},
{id: 'round-pics', name: 'Rounded pictures', desc: 'Softens the corners of every picture',
 css: `img,video{border-radius:min(16px,12%)!important}`},
{id: 'pop-pics', name: 'Pictures lift', desc: 'A picture rises a little when you point at it',
 css: `@media(prefers-reduced-motion:no-preference){img{transition:transform .45s cubic-bezier(.3,1.7,.5,1),box-shadow .3s!important}}img:hover{transform:scale(1.035)!important;box-shadow:0 14px 34px -12px rgba(0,0,0,.5)!important}`},
{id: 'zoom-pics', js: 1, name: 'Double-click to enlarge', desc: 'Opens a picture large; click or Esc closes it'},
{id: 'dim-pics', name: 'Softer pictures', desc: 'Dims bright pictures until you point at them',
 css: `img,video{opacity:.78}:is(img,video):hover{opacity:1}`},

{group: 'Light and colour'},
{id: 'dark', js: 1, name: 'Dark mode', desc: 'Darkens light sites and leaves dark ones alone',
 css: `html[data-wf-dark]{filter:invert(.91) hue-rotate(180deg)!important;background:#fff!important}html[data-wf-dark] :is(img,video,canvas,picture>img,iframe,embed,object),html[data-wf-frame] :is(img,video,canvas){filter:invert(1) hue-rotate(180deg)!important}html[data-wf-dark] canvas.kix-canvas-tile-content{filter:none!important}:host-context(html[data-wf-dark]) :is(img,video,canvas){filter:invert(1) hue-rotate(180deg)!important}`},
{id: 'warm', js: 1, top: 1, name: 'Warm evening light', desc: 'Lays an amber tint over the page'},

{group: 'Reading'},
{id: 'big-text', top: 1, name: 'Bigger everything', desc: 'Makes pages 15% larger', css: `body{zoom:1.15}`},
{id: 'round-font', name: 'Rounded font', desc: 'Friendly rounded letters for reading',
 css: `:where(p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,dd,dt,figcaption,label,article,main){font-family:ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,system-ui,sans-serif!important}`},
{id: 'line-space', name: 'Airier lines', desc: 'More room between lines of text',
 css: `p,li,dd,blockquote{line-height:1.85!important}`},
{id: 'short-lines', name: 'Shorter lines', desc: 'Stops paragraphs running across the whole screen',
 css: `:is(article,main,[role=main],body) p{max-width:68ch!important}`},
{id: 'underline', name: 'Underline links', desc: 'So links are easy to spot in text',
 css: `${TEXT} a[href]{text-decoration:underline!important;text-underline-offset:.18em!important;text-decoration-thickness:1.5px!important}`},
{id: 'ruler', js: 1, name: 'Reading glass', desc: 'A clear strip follows the pointer and dims the rest'},
{id: 'hide-sides', name: 'Hide sidebars', desc: 'Leaves just the main part of the page',
 css: `aside,[role=complementary]{display:none!important}`},

{group: 'Peace and quiet'},
{id: 'no-autoplay', js: 1, name: 'Stop autoplay', desc: 'Videos and sound wait until you click'},
{id: 'no-motion', name: 'Stop page animations', desc: 'Ends the moving parts sites add',
 css: `*,*::before,*::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0s!important}`},
{id: 'allow-copy', js: 1, name: 'Always allow copying', desc: 'Select, copy and right-click where a site blocks it',
 css: `:not(button,[role=button],input,textarea,select){-webkit-user-select:text!important;user-select:text!important}`},
{id: 'hide-chat', name: 'Hide chat bubbles', desc: 'Removes the common help chat pop-ups', css: `${CHAT}{display:none!important}`},
{id: 'hide-cookies', name: 'Hide cookie banners', desc: 'Hides the common ones without agreeing to anything',
 css: `${COOKIE}{display:none!important}:is(html,body):has(${COOKIE}){overflow:auto!important;position:static!important}`}
];
}
/* what a fix needs on the page; the popup says so when there is none of it */
WF.needs = {'glass-marks': 'mark', 'glass-links': ':is(p,li,td,dd,dt,blockquote,figcaption,h1,h2,h3,h4,h5,h6) a[href]', 'glass-checks': 'input:is([type=checkbox],[type=radio])', 'liquid-sliders': 'input[type=range]', 'liquid-progress': 'progress',
  'round-fields': 'input:not([type=hidden],[type=checkbox],[type=radio],[type=range]),textarea,select', 'grow-fields': 'textarea', 'glass-caret': 'input,textarea,[contenteditable]:not([contenteditable=false])', 'type-bubble': 'textarea,[contenteditable]:not([contenteditable=false])', 'round-pics': 'img,video', 'pop-pics': 'img', 'zoom-pics': 'img', 'dim-pics': 'img,video',
  'underline': ':is(p,li,td,dd,dt,blockquote,figcaption,h1,h2,h3,h4,h5,h6) a[href]', 'hide-sides': 'aside,[role=complementary]', 'no-autoplay': 'video,audio'};
/* Google Docs paints its page as a picture, so these have nothing to work on there */
WF.notDocs = ['glass-marks', 'glass-links', 'grow-fields', 'smooth-scroll', 'glass-bars', 'free-bars', 'round-pics', 'pop-pics', 'zoom-pics', 'dim-pics', 'round-font', 'line-space', 'short-lines', 'underline', 'no-autoplay'];
WF.list = WF.fixes.filter(f => f.id);
WF.start = Object.fromEntries(WF.list.map(f => [f.id, !!f.on]));
/* what is stored: {on:{id:true|false}, sites:[hosts switched off], power:0-100} */
WF.read = s => ({on: {...WF.start, ...(s && s.on)}, sites: (s && s.sites) || [], power: s && typeof s.power == 'number' ? s.power : 50});
