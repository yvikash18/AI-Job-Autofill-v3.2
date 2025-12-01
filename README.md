React popup scaffold for JobConnect Pro

This folder contains a minimal Vite + React app that can be used as a replacement popup for the Chrome extension.

Quick start

1. Install deps

```bash
cd react-popup
npm install
```

2. Dev server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

Integration notes

- After `npm run build`, copy the generated `dist` files into your Chrome extension as the popup (set `manifest.json` popup to point to the built `index.html`).
- The `autofill` helper uses `chrome.storage` and `chrome.scripting` to inject the autofill function into the active tab. That only works when running as an extension popup (not the dev server).
