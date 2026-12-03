import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const assets = (await readdir("dist/assets")).map((name) => `/assets/${name}`);
const files = [
  ...assets,
  "/offline.html",
  "/icon.svg",
  "/manifest.webmanifest",
  ...[
    "icon-192.png",
    "icon-512.png",
    "maskable-512.png",
    "apple-touch-icon.png",
  ].map((name) => `/icons/${name}`),
];
const hash = createHash("sha256");
for (const path of files) hash.update(await readFile(`dist${path}`));
const version = hash.digest("hex").slice(0, 12);
await writeFile(
  "dist/sw.js",
  `
const CACHE = 'core-ai-assets-${version}';
const PUBLIC_ASSETS = ${JSON.stringify(files)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PUBLIC_ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('core-ai-assets-') && key !== CACHE).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.search && PUBLIC_ASSETS.includes(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(event.request)).then(cached => cached || fetch(event.request)));
  } else if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.open(CACHE).then(cache => cache.match('/offline.html'))));
  }
});
`,
);
console.log(
  `Generated asset-only service worker: ${files.length} public assets, version ${version}`,
);
