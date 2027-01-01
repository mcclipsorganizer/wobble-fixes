# Wobble fixes

A browser extension with 43 switches that change how every website looks and
behaves, starting with a highlight made of liquid glass.

## Install (Chrome, Brave, Edge and similar)

1. [Download the ZIP](https://github.com/mcclipsorganizer/wobble-fixes/releases/latest/download/wobble-fixes.zip) and unzip it.
2. Open `chrome://extensions` (in Brave, `brave://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the `wobble-fixes` folder.

Keep the folder where it is: the browser runs the extension from there. To get
a newer version, replace the folder and click the reload arrow on the
extensions page.

## What is where

- `fixes.js`: the list of 43 fixes, with the CSS for the simple ones
- `glass.js`: the liquid glass highlight
- `docs.js`: finds the highlighted lines in Google Docs, which paints its page as a picture
- `menu.js`: the right-click menu
- `extras.js`: the other scripted fixes
- `background.js`: starts the fixes in tabs that were already open, and opens tabs, searches and fetches pictures for the right-click menu
- `content.js`: turns fixes on and off in a page
- `popup.*`: the switches

Everything runs on your computer. Settings are saved with your browser profile,
and nothing you read, select or type is stored or sent anywhere. The one
exception is **Search** in the right-click menu, which sends the selected words
to your search engine. The clipboard is only read when you choose **Paste**.

This was made with AI.
